const test = require("node:test")
const assert = require("node:assert/strict")
const http = require("node:http")
const express = require("express")
const jwt = require("jsonwebtoken")
const mongoose = require("mongoose")

const Ticket = require("../src/models/Ticket")
const Counter = require("../src/models/Counter")
const User = require("../src/models/User")
const DailySequence = require("../src/models/DailySequence")
const QueueState = require("../src/models/QueueState")
const ticketRoutes = require("../src/routes/ticketRoutes")
const panelRoutes = require("../src/routes/panelRoutes")
const reportRoutes = require("../src/routes/reportRoutes")
const userRoutes = require("../src/routes/userRoutes")
const { discardPendingTickets } = require("../src/jobs/endOfDayJob")

// Gera ObjectIds hexadecimais válidos de 24 caracteres
let idSeq = 1
function nextObjectId() {
    const hex = String(idSeq++).padStart(24, "0")
    return hex
}

function getTodayKey(date = new Date()) {
    const yy = String(date.getFullYear()).slice(-2)
    const mm = String(date.getMonth() + 1).padStart(2, "0")
    const dd = String(date.getDate()).padStart(2, "0")
    return `${yy}${mm}${dd}`
}

function matchesFilter(doc, filter = {}) {
    for (const [key, cond] of Object.entries(filter)) {
        const val = doc[key]
        if (cond && typeof cond === "object" && !Array.isArray(cond) && !(cond instanceof Date)) {
            if ("$in" in cond && !cond.$in.includes(val)) return false
            if ("$ne" in cond && val === cond.$ne) return false
            if ("$lt" in cond && !(val < cond.$lt)) return false
            if ("$regex" in cond && !new RegExp(cond.$regex).test(String(val || ""))) return false
        } else {
            if (String(val) !== String(cond)) return false
        }
    }
    return true
}

function createQuery(resolveFn) {
    const state = { sortSpec: null, limitVal: null, populates: [] }
    const query = {
        sort(spec) {
            state.sortSpec = spec
            return query
        },
        limit(n) {
            state.limitVal = n
            return query
        },
        populate(field) {
            state.populates.push(field)
            return query
        },
        then(onFulfilled, onRejected) {
            return Promise.resolve(resolveFn(state)).then(onFulfilled, onRejected)
        }
    }
    return query
}

// Banco em memória para exercitar as rotas reais sem alterar o banco de produção
function installInMemoryStore() {
    const store = {
        tickets: [],
        counters: [],
        sequences: [],
        queueStates: [],
        users: new Map(),
        artificialDelayMs: 0
    }

    const originals = {
        DailySequence_findOneAndUpdate: DailySequence.findOneAndUpdate,
        Ticket_create: Ticket.create,
        Ticket_findOne: Ticket.findOne,
        Ticket_findOneAndUpdate: Ticket.findOneAndUpdate,
        Ticket_findById: Ticket.findById,
        Ticket_find: Ticket.find,
        Ticket_updateMany: Ticket.updateMany,
        Counter_findOne: Counter.findOne,
        QueueState_findOne: QueueState.findOne,
        QueueState_findOneAndUpdate: QueueState.findOneAndUpdate
    }

    function hydrateTicket(raw) {
        if (!raw) return null
        const doc = {
            ...raw,
            statusHistory: [...(raw.statusHistory || [])],
            async save() {
                const idx = store.tickets.findIndex((t) => t._id === doc._id)
                if (idx >= 0) {
                    store.tickets[idx] = { ...doc, statusHistory: [...doc.statusHistory] }
                }
                return doc
            }
        }
        return doc
    }

    function applyPopulate(doc, populates) {
        if (!doc) return doc
        const copy = { ...doc }
        for (const field of populates) {
            if (field === "counterId" && copy.counterId) {
                const counter = store.counters.find((c) => c._id === String(copy.counterId))
                copy.counterId = counter ? { _id: counter._id, number: counter.number } : null
            }
            if (field === "attendantId" && copy.attendantId) {
                const user = store.users.get(String(copy.attendantId))
                copy.attendantId = user ? { _id: user._id, name: user.name } : null
            }
        }
        return copy
    }

    DailySequence.findOneAndUpdate = async (filter, update) => {
        let entry = store.sequences.find(
            (s) => s.dateKey === filter.dateKey && s.type === filter.type
        )
        if (!entry) {
            entry = { dateKey: filter.dateKey, type: filter.type, seq: 0 }
            store.sequences.push(entry)
        }
        entry.seq += update.$inc.seq
        return { ...entry }
    }

    Ticket.create = async (data) => {
        const doc = {
            _id: nextObjectId(),
            code: data.code,
            dateKey: data.dateKey,
            type: data.type,
            sequence: data.sequence,
            status: data.status || "AGUARDANDO",
            statusHistory: data.statusHistory || [],
            callCount: 0,
            isLastCall: false,
            attendantId: null,
            counterId: null,
            issuedAt: data.issuedAt || new Date(),
            firstCalledAt: null,
            secondCalledAt: null,
            lastCalledAt: null,
            serviceStartedAt: null,
            serviceFinishedAt: null,
            serviceDurationSeconds: null
        }
        store.tickets.push(doc)
        return hydrateTicket(doc)
    }

    Ticket.findOne = (filter) =>
        createQuery(({ populates }) => {
            const found = store.tickets.find((t) => matchesFilter(t, filter))
            return found ? applyPopulate(hydrateTicket(found), populates) : null
        })

    Ticket.findOneAndUpdate = async (filter, update, opts = {}) => {
        if (store.artificialDelayMs > 0) {
            await new Promise((r) => setTimeout(r, store.artificialDelayMs))
        }
        let matches = store.tickets.filter((t) => matchesFilter(t, filter))
        if (opts.sort && opts.sort.issuedAt) {
            matches = matches.sort((a, b) => (a.issuedAt - b.issuedAt) * opts.sort.issuedAt)
        }
        const target = matches[0]
        if (!target) return null

        if (update.$set) Object.assign(target, update.$set)
        if (update.$push) {
            for (const [k, v] of Object.entries(update.$push)) {
                target[k].push(v)
            }
        }
        return hydrateTicket(target)
    }

    Ticket.findById = async (id) => {
        const found = store.tickets.find((t) => t._id === String(id))
        return hydrateTicket(found)
    }

    Ticket.find = (filter) =>
        createQuery(({ sortSpec, limitVal, populates }) => {
            let list = store.tickets.filter((t) => matchesFilter(t, filter))
            if (sortSpec) {
                const [field, dir] = Object.entries(sortSpec)[0]
                list = [...list].sort((a, b) => {
                    const av = a[field] instanceof Date ? a[field].getTime() : a[field]
                    const bv = b[field] instanceof Date ? b[field].getTime() : b[field]
                    return (av - bv) * dir
                })
            }
            if (typeof limitVal === "number") {
                list = list.slice(0, limitVal)
            }
            return list.map((item) => applyPopulate(item, populates))
        })

    Ticket.updateMany = async (filter, update) => {
        let modifiedCount = 0
        for (const t of store.tickets) {
            if (matchesFilter(t, filter)) {
                if (update.$set) Object.assign(t, update.$set)
                if (update.$push) {
                    for (const [k, v] of Object.entries(update.$push)) {
                        t[k].push(v)
                    }
                }
                modifiedCount += 1
            }
        }
        return { modifiedCount }
    }

    Counter.findOne = async (filter) => {
        return store.counters.find((c) => matchesFilter(c, filter)) || null
    }

    QueueState.findOne = async (filter) => {
        return store.queueStates.find((q) => q.dateKey === filter.dateKey) || null
    }

    QueueState.findOneAndUpdate = async (filter, update) => {
        let qs = store.queueStates.find((q) => q.dateKey === filter.dateKey)
        if (!qs) {
            qs = { dateKey: filter.dateKey, lastCalledGroup: "NONE" }
            store.queueStates.push(qs)
        }
        Object.assign(qs, update)
        return { ...qs }
    }

    return {
        store,
        reset() {
            store.tickets = []
            store.sequences = []
            store.queueStates = []
            store.artificialDelayMs = 0
        },
        restore() {
            DailySequence.findOneAndUpdate = originals.DailySequence_findOneAndUpdate
            Ticket.create = originals.Ticket_create
            Ticket.findOne = originals.Ticket_findOne
            Ticket.findOneAndUpdate = originals.Ticket_findOneAndUpdate
            Ticket.findById = originals.Ticket_findById
            Ticket.find = originals.Ticket_find
            Ticket.updateMany = originals.Ticket_updateMany
            Counter.findOne = originals.Counter_findOne
            QueueState.findOne = originals.QueueState_findOne
            QueueState.findOneAndUpdate = originals.QueueState_findOneAndUpdate
        }
    }
}

let server
let baseUrl
let memoryDb
let attendant1Token
let attendant2Token
let gestorToken
let counter1Id
let counter2Id

function makeToken(user) {
    return jwt.sign(user, process.env.JWT_SECRET, { expiresIn: "1h" })
}

async function apiRequest(path, { method = "GET", body, token } = {}) {
    const headers = {}
    if (body !== undefined) headers["Content-Type"] = "application/json"
    if (token) headers.Authorization = `Bearer ${token}`

    const res = await fetch(`${baseUrl}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined
    })
    const data = await res.json().catch(() => null)
    return { status: res.status, data }
}

test.before(async () => {
    process.env.JWT_SECRET = process.env.JWT_SECRET || "qa_test_secret_nassau"
    process.env.IGNORE_BUSINESS_HOURS = "true"

    memoryDb = installInMemoryStore()

    const attendant1 = { id: nextObjectId(), _id: null, name: "Atendente 1", email: "a1@test.com", role: "ATENDENTE" }
    attendant1._id = attendant1.id
    const attendant2 = { id: nextObjectId(), _id: null, name: "Atendente 2", email: "a2@test.com", role: "ATENDENTE" }
    attendant2._id = attendant2.id
    const gestor = { id: nextObjectId(), _id: null, name: "Gestor Geral", email: "gestor@test.com", role: "GESTOR" }
    gestor._id = gestor.id

    memoryDb.store.users.set(attendant1.id, attendant1)
    memoryDb.store.users.set(attendant2.id, attendant2)
    memoryDb.store.users.set(gestor.id, gestor)

    counter1Id = nextObjectId()
    counter2Id = nextObjectId()
    memoryDb.store.counters.push(
        { _id: counter1Id, number: 1, active: true },
        { _id: counter2Id, number: 2, active: true }
    )

    attendant1Token = makeToken({ id: attendant1.id, name: attendant1.name, email: attendant1.email, role: attendant1.role })
    attendant2Token = makeToken({ id: attendant2.id, name: attendant2.name, email: attendant2.email, role: attendant2.role })
    gestorToken = makeToken({ id: gestor.id, name: gestor.name, email: gestor.email, role: gestor.role })

    const app = express()
    app.use(express.json())
    app.use("/tickets", ticketRoutes)
    app.use("/panel", panelRoutes)
    app.use("/reports", reportRoutes)
    app.use("/users", userRoutes)

    await new Promise((resolve) => {
        server = http.createServer(app).listen(0, "127.0.0.1", () => {
            const addr = server.address()
            baseUrl = `http://127.0.0.1:${addr.port}`
            resolve()
        })
    })
})

test.after(async () => {
    memoryDb.restore()
    if (server) {
        await new Promise((resolve) => server.close(resolve))
    }
})

test.beforeEach(() => {
    memoryDb.reset()
    process.env.IGNORE_BUSINESS_HOURS = "true"
})

test("CT-01/RN11: Emite senhas no padrão YYMMDD-PPSQ com sequência independente por tipo", async () => {
    const todayKey = getTodayKey()

    const sp1 = await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    const sp2 = await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    const se1 = await apiRequest("/tickets", { method: "POST", body: { type: "SE" } })
    const sg1 = await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })

    assert.equal(sp1.status, 201)
    assert.equal(sp1.data.code, `${todayKey}-SP001`)
    assert.equal(sp2.data.code, `${todayKey}-SP002`)
    assert.equal(se1.data.code, `${todayKey}-SE001`)
    assert.equal(sg1.data.code, `${todayKey}-SG001`)

    // Garante regex exato YYMMDD-PPSQ (6 dígitos + '-' + 2 letras + 3 dígitos)
    for (const res of [sp1, sp2, se1, sg1]) {
        assert.match(res.data.code, /^\d{6}-(SP|SE|SG)\d{3}$/)
    }

    // Valida reinício diário da sequência ao simular dia anterior
    await DailySequence.findOneAndUpdate({ dateKey: "260101", type: "SP" }, { $inc: { seq: 1 } })
    const yesterdaySeq = await DailySequence.findOneAndUpdate({ dateKey: "260101", type: "SP" }, { $inc: { seq: 1 } })
    assert.equal(yesterdaySeq.seq, 2)
    const sp3 = await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    assert.equal(sp3.data.code, `${todayKey}-SP003`)
})

test("CT-02/RN02-RN04: Respeita ciclo [SP] -> [SE|SG] -> [SP] -> [SE|SG] e fallback quando fila está vazia", async () => {
    // Emite 2 SP, 1 SE, 2 SG
    await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })
    await apiRequest("/tickets", { method: "POST", body: { type: "SE" } })
    await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })

    const expectedOrder = ["SP", "SE", "SP", "SG", "SG"]
    const actualOrder = []

    for (let i = 0; i < expectedOrder.length; i++) {
        const call = await apiRequest("/tickets/call-next", {
            method: "POST",
            token: attendant1Token,
            body: { counterId: counter1Id }
        })
        assert.equal(call.status, 200)
        const ticket = call.data.ticket
        actualOrder.push(ticket.type)

        // Conclui para liberar o atendente para a próxima chamada
        await apiRequest(`/tickets/${ticket._id}/start`, { method: "POST", token: attendant1Token })
        await apiRequest(`/tickets/${ticket._id}/finish`, { method: "POST", token: attendant1Token })
    }

    assert.deepEqual(actualOrder, expectedOrder)

    // Fila vazia deve retornar 404
    const empty = await apiRequest("/tickets/call-next", {
        method: "POST",
        token: attendant1Token,
        body: { counterId: counter1Id }
    })
    assert.equal(empty.status, 404)
})

test("CT-03/CT-04: Máquina de estados completa (EMITIDA -> AGUARDANDO -> CHAMADA -> CHAMADA_NOVAMENTE -> EM_ATENDIMENTO -> ATENDIDA e NAO_COMPARECEU)", async () => {
    // Caminho 1: Fluxo feliz passando por 2ª chamada até ATENDIDA
    const t1 = await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    assert.equal(t1.data.status, "AGUARDANDO")

    const stored1 = await Ticket.findById(t1.data.id)
    assert.deepEqual(
        stored1.statusHistory.map((h) => h.status),
        ["EMITIDA", "AGUARDANDO"]
    )

    // Não pode finalizar nem marcar não compareceu direto
    const call1 = await apiRequest("/tickets/call-next", {
        method: "POST",
        token: attendant1Token,
        body: { counterId: counter1Id }
    })
    assert.equal(call1.data.ticket.status, "CHAMADA")

    const earlyNoShow = await apiRequest(`/tickets/${t1.data.id}/no-show`, {
        method: "POST",
        token: attendant1Token
    })
    assert.equal(earlyNoShow.status, 409)

    const earlyFinish = await apiRequest(`/tickets/${t1.data.id}/finish`, {
        method: "POST",
        token: attendant1Token
    })
    assert.equal(earlyFinish.status, 409)

    // 2ª chamada (CHAMADA_NOVAMENTE + Última chamada)
    const recall1 = await apiRequest(`/tickets/${t1.data.id}/recall`, {
        method: "POST",
        token: attendant1Token
    })
    assert.equal(recall1.status, 200)
    assert.equal(recall1.data.ticket.status, "CHAMADA_NOVAMENTE")
    assert.equal(recall1.data.ticket.isLastCall, true)
    assert.equal(recall1.data.ticket.callCount, 2)

    // Bloqueia 3ª tentativa de chamada
    const thirdCall = await apiRequest(`/tickets/${t1.data.id}/recall`, {
        method: "POST",
        token: attendant1Token
    })
    assert.equal(thirdCall.status, 409)

    // Inicia e finaliza atendimento
    const started1 = await apiRequest(`/tickets/${t1.data.id}/start`, {
        method: "POST",
        token: attendant1Token
    })
    assert.equal(started1.status, 200)
    assert.equal(started1.data.ticket.status, "EM_ATENDIMENTO")

    const finished1 = await apiRequest(`/tickets/${t1.data.id}/finish`, {
        method: "POST",
        token: attendant1Token
    })
    assert.equal(finished1.status, 200)
    assert.equal(finished1.data.ticket.status, "ATENDIDA")

    const storedAfter1 = await Ticket.findById(t1.data.id)
    assert.deepEqual(
        storedAfter1.statusHistory.map((h) => h.status),
        ["EMITIDA", "AGUARDANDO", "CHAMADA", "CHAMADA_NOVAMENTE", "EM_ATENDIMENTO", "ATENDIDA"]
    )

    // Caminho 2: Abandono (NAO_COMPARECEU após 2 chamadas)
    const t2 = await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })
    await apiRequest("/tickets/call-next", {
        method: "POST",
        token: attendant1Token,
        body: { counterId: counter1Id }
    })
    await apiRequest(`/tickets/${t2.data.id}/recall`, { method: "POST", token: attendant1Token })
    const noShow2 = await apiRequest(`/tickets/${t2.data.id}/no-show`, {
        method: "POST",
        token: attendant1Token
    })
    assert.equal(noShow2.status, 200)
    assert.equal(noShow2.data.ticket.status, "NAO_COMPARECEU")
})

test("CT-05/RNF05: Concorrência — 2 atendentes chamando simultaneamente nunca recebem a mesma senha", async () => {
    await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    await apiRequest("/tickets", { method: "POST", body: { type: "SE" } })

    // Simula latência de banco para forçar disputa simultânea
    memoryDb.store.artificialDelayMs = 25

    const [resA, resB] = await Promise.all([
        apiRequest("/tickets/call-next", {
            method: "POST",
            token: attendant1Token,
            body: { counterId: counter1Id }
        }),
        apiRequest("/tickets/call-next", {
            method: "POST",
            token: attendant2Token,
            body: { counterId: counter2Id }
        })
    ])

    assert.equal(resA.status, 200)
    assert.equal(resB.status, 200)
    assert.notEqual(resA.data.ticket._id, resB.data.ticket._id)
    assert.notEqual(resA.data.ticket.code, resB.data.ticket.code)

    // A ordenação [SP] -> [SE] deve ter sido preservada mesmo sob concorrência
    const types = [resA.data.ticket.type, resB.data.ticket.type].sort()
    assert.deepEqual(types, ["SE", "SP"])
})

test("CT-06/RF11-RF12: Painel retorna exclusivamente as 5 últimas chamadas e oculta senhas em AGUARDANDO", async () => {
    // Emite 7 senhas, chama 6 e deixa 1 aguardando
    for (let i = 0; i < 7; i++) {
        await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })
    }

    const calledCodes = []
    for (let i = 0; i < 6; i++) {
        const c = await apiRequest("/tickets/call-next", {
            method: "POST",
            token: attendant1Token,
            body: { counterId: counter1Id }
        })
        calledCodes.push(c.data.ticket.code)
        // Pequeno intervalo para garantir ordenação distinta por lastCalledAt
        await new Promise((r) => setTimeout(r, 5))
        await apiRequest(`/tickets/${c.data.ticket._id}/start`, { method: "POST", token: attendant1Token })
        await apiRequest(`/tickets/${c.data.ticket._id}/finish`, { method: "POST", token: attendant1Token })
    }

    const panel = await apiRequest("/panel/latest")
    assert.equal(panel.status, 200)
    assert.equal(panel.data.latest.length, 5)
    // A 7ª senha (AGUARDANDO) e a 1ª senha chamada não podem estar nas 5 últimas
    const returnedCodes = panel.data.latest.map((item) => item.code)
    assert.equal(returnedCodes.includes(calledCodes[0]), false)
    assert.equal(returnedCodes[0], calledCodes[5])
})

test("CT-07/RN07-RN08: Horário de expediente (07h-17h) e descarte de senhas antigas", async () => {
    const hour = new Date().getHours()
    process.env.IGNORE_BUSINESS_HOURS = "false"

    const res = await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })
    if (hour < 7 || hour >= 17) {
        assert.equal(res.status, 403)
    } else {
        assert.equal(res.status, 201)
    }

    // Simula senha em AGUARDANDO de dia anterior sendo descartada pelo endOfDayJob
    process.env.IGNORE_BUSINESS_HOURS = "true"
    const t = await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })
    const doc = memoryDb.store.tickets.find((x) => x._id === t.data.id)
    doc.dateKey = "200101"

    process.env.IGNORE_BUSINESS_HOURS = "false"
    const prevDescriptor = Object.getOwnPropertyDescriptor(mongoose.connection, "readyState")
    Object.defineProperty(mongoose.connection, "readyState", { configurable: true, value: 1 })
    try {
        await discardPendingTickets()
    } finally {
        if (prevDescriptor) {
            Object.defineProperty(mongoose.connection, "readyState", prevDescriptor)
        } else {
            delete mongoose.connection.readyState
        }
    }
    assert.equal(doc.status, "DESCARTADA")
})

test("CT-10/RF19-RF20-RNF03: Segurança — autenticação JWT e unicidade do perfil GESTOR", async () => {
    // Rota protegida sem token deve retornar 401
    const unauth = await apiRequest("/tickets/active")
    assert.equal(unauth.status, 401)

    // Atendente comum não pode listar/criar usuários (403)
    const forbidden = await apiRequest("/users", { token: attendant1Token })
    assert.equal(forbidden.status, 403)

    // Gestor não pode cadastrar um segundo GESTOR (409)
    const origFindOne = User.findOne
    User.findOne = async (filter) => {
        if (filter.role === "GESTOR") return { _id: nextObjectId(), role: "GESTOR" }
        return null
    }
    try {
        const secondGestor = await apiRequest("/users", {
            method: "POST",
            token: gestorToken,
            body: {
                name: "Segundo Gestor",
                email: "gestor2@test.com",
                password: "password123",
                role: "GESTOR"
            }
        })
        assert.equal(secondGestor.status, 409)
    } finally {
        User.findOne = origFindOne
    }
})

test("CT-08/CT-09/RF21-RF27: Relatórios gerenciais, detalhado (em branco se não atendida) e auditoria", async () => {
    // Cria 1 atendida e 1 não compareceu
    const t1 = await apiRequest("/tickets", { method: "POST", body: { type: "SP" } })
    await apiRequest("/tickets/call-next", { method: "POST", token: attendant1Token, body: { counterId: counter1Id } })
    await apiRequest(`/tickets/${t1.data.id}/start`, { method: "POST", token: attendant1Token })
    await apiRequest(`/tickets/${t1.data.id}/finish`, { method: "POST", token: attendant1Token })

    const t2 = await apiRequest("/tickets", { method: "POST", body: { type: "SG" } })
    await apiRequest("/tickets/call-next", { method: "POST", token: attendant2Token, body: { counterId: counter2Id } })
    await apiRequest(`/tickets/${t2.data.id}/recall`, { method: "POST", token: attendant2Token })
    await apiRequest(`/tickets/${t2.data.id}/no-show`, { method: "POST", token: attendant2Token })

    // Atendente comum não pode acessar relatórios (403)
    const forbidden = await apiRequest("/reports/summary?period=daily", { token: attendant1Token })
    assert.equal(forbidden.status, 403)

    const summary = await apiRequest("/reports/summary?period=daily", { token: gestorToken })
    assert.equal(summary.status, 200)
    assert.equal(summary.data.totalIssued, 2)
    assert.equal(summary.data.totalAttended, 1)
    assert.equal(summary.data.noShowCount, 1)
    assert.equal(summary.data.abandonmentRatePercent, 50)

    const detailed = await apiRequest("/reports/detailed?period=daily", { token: gestorToken })
    assert.equal(detailed.status, 200)
    const attendedRow = detailed.data.items.find((i) => i.code === t1.data.code)
    const noShowRow = detailed.data.items.find((i) => i.code === t2.data.code)
    assert.ok(attendedRow.serviceAt)
    assert.equal(attendedRow.counterNumber, 1)
    assert.equal(noShowRow.serviceAt, null)
    assert.equal(noShowRow.counterNumber, null)

    const audit = await apiRequest("/reports/audit?period=daily", { token: gestorToken })
    assert.equal(audit.status, 200)
    assert.equal(audit.data.items.length, 2)
    const auditNoShow = audit.data.items.find((i) => i.code === t2.data.code)
    assert.equal(auditNoShow.attendant, "Atendente 2")
    assert.equal(auditNoShow.counterNumber, 2)
    assert.ok(auditNoShow.firstCalledAt)
    assert.ok(auditNoShow.secondCalledAt)
    assert.equal(auditNoShow.serviceStartedAt, null)
    assert.equal(auditNoShow.serviceFinishedAt, null)
})
