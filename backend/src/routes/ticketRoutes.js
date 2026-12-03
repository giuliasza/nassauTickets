const express = require("express")
const validator = require("validator")
const Ticket = require("../models/Ticket")
const Counter = require("../models/Counter")
const DailySequence = require("../models/DailySequence")
const QueueState = require("../models/QueueState")
const authMiddleware = require("../middlewares/authMiddleware")
const businessHours = require("../middlewares/businessHours")

const router = express.Router()

// Trava simples em memória para evitar condição de corrida quando 2+ atendentes chamam ao mesmo tempo
let queueLock = Promise.resolve()

function runWithQueueLock(fn) {
    const next = queueLock.then(fn, fn)
    queueLock = next.catch(() => {})
    return next
}

function getDateKey(date = new Date()) {
    const yy = String(date.getFullYear()).slice(-2)
    const mm = String(date.getMonth() + 1).padStart(2, "0")
    const dd = String(date.getDate()).padStart(2, "0")
    return `${yy}${mm}${dd}`
}

// Emissão anônima de senha pelo Totem (Agente Cliente)
router.post("/", businessHours, async (req, res) => {
    try {
        const { type } = req.body

        if (!["SP", "SE", "SG"].includes(type)) {
            return res.status(400).json({ error: "Tipo de senha inválido. Use SP, SE ou SG" })
        }

        const now = new Date()
        const dateKey = getDateKey(now)

        const counter = await DailySequence.findOneAndUpdate(
            { dateKey, type },
            { $inc: { seq: 1 } },
            { new: true, upsert: true }
        )

        const sequenceStr = String(counter.seq).padStart(3, "0")
        const code = `${dateKey}-${type}${sequenceStr}`

        const ticket = await Ticket.create({
            code,
            dateKey,
            type,
            sequence: counter.seq,
            status: "AGUARDANDO",
            statusHistory: [
                { status: "EMITIDA", at: now },
                { status: "AGUARDANDO", at: now }
            ],
            issuedAt: now
        })

        return res.status(201).json({
            id: ticket._id,
            code: ticket.code,
            type: ticket.type,
            status: ticket.status,
            issuedAt: ticket.issuedAt
        })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

// Recupera o atendimento em aberto do atendente logado (útil ao atualizar a página)
router.get("/active", authMiddleware, async (req, res) => {
    try {
        const ticket = await Ticket.findOne({
            attendantId: req.user.id,
            status: { $in: ["CHAMADA", "CHAMADA_NOVAMENTE", "EM_ATENDIMENTO"] }
        }).populate("counterId", "number")

        return res.status(200).json({ ticket: ticket || null })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

// Chama a próxima senha seguindo [SP] -> [SE|SG] -> [SP] -> [SE|SG]
router.post("/call-next", authMiddleware, businessHours, async (req, res) => {
    try {
        const { counterId } = req.body

        if (!counterId || !validator.isMongoId(String(counterId))) {
            return res.status(400).json({ error: "Guichê inválido" })
        }

        const counter = await Counter.findOne({ _id: counterId, active: true })
        if (!counter) {
            return res.status(404).json({ error: "Guichê não encontrado ou inativo" })
        }

        const openTicket = await Ticket.findOne({
            attendantId: req.user.id,
            status: { $in: ["CHAMADA", "CHAMADA_NOVAMENTE", "EM_ATENDIMENTO"] }
        })

        if (openTicket) {
            return res.status(409).json({
                error: "Você já possui uma senha em aberto. Finalize ou marque como não compareceu antes de chamar outra."
            })
        }

        const result = await runWithQueueLock(async () => {
            const now = new Date()
            const dateKey = getDateKey(now)

            const queueState = await QueueState.findOne({ dateKey })
            const lastGroup = queueState ? queueState.lastCalledGroup : "NONE"

            const priorityOrder =
                lastGroup === "SP" ? ["SE", "SG", "SP"] : ["SP", "SE", "SG"]

            let calledTicket = null

            for (const type of priorityOrder) {
                calledTicket = await Ticket.findOneAndUpdate(
                    { dateKey, type, status: "AGUARDANDO" },
                    {
                        $set: {
                            status: "CHAMADA",
                            attendantId: req.user.id,
                            counterId: counter._id,
                            callCount: 1,
                            isLastCall: false,
                            firstCalledAt: now,
                            lastCalledAt: now
                        },
                        $push: {
                            statusHistory: { status: "CHAMADA", at: now }
                        }
                    },
                    { sort: { issuedAt: 1 }, new: true }
                )

                if (calledTicket) {
                    break
                }
            }

            if (!calledTicket) {
                return null
            }

            await QueueState.findOneAndUpdate(
                { dateKey },
                { lastCalledGroup: calledTicket.type === "SP" ? "SP" : "NON_SP" },
                { upsert: true }
            )

            return calledTicket
        })

        if (!result) {
            return res.status(404).json({ error: "Não há senhas aguardando na fila" })
        }

        return res.status(200).json({
            ticket: result,
            counterNumber: counter.number
        })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

module.exports = router
