const express = require("express")
const Ticket = require("../models/Ticket")
const authMiddleware = require("../middlewares/authMiddleware")

const router = express.Router()

function getDateFilter(period = "daily", dateParam) {
    const now = new Date()

    if (period === "monthly") {
        // Aceita YYYY-MM (ex: 2026-12) ou YYMM (ex: 2612)
        if (dateParam && /^\d{4}-\d{2}$/.test(dateParam)) {
            const [year, month] = dateParam.split("-")
            const prefix = `${year.slice(-2)}${month}`
            return { dateKey: { $regex: `^${prefix}` } }
        }
        if (dateParam && /^\d{4}$/.test(dateParam)) {
            return { dateKey: { $regex: `^${dateParam}` } }
        }
        if (dateParam) {
            return null
        }

        const yy = String(now.getFullYear()).slice(-2)
        const mm = String(now.getMonth() + 1).padStart(2, "0")
        return { dateKey: { $regex: `^${yy}${mm}` } }
    }

    // Padrão diário: aceita YYYY-MM-DD (ex: 2026-12-02) ou YYMMDD (ex: 261202)
    if (dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
        const [year, month, day] = dateParam.split("-")
        return { dateKey: `${year.slice(-2)}${month}${day}` }
    }
    if (dateParam && /^\d{6}$/.test(dateParam)) {
        return { dateKey: dateParam }
    }
    if (dateParam) {
        return null
    }

    const yy = String(now.getFullYear()).slice(-2)
    const mm = String(now.getMonth() + 1).padStart(2, "0")
    const dd = String(now.getDate()).padStart(2, "0")
    return { dateKey: `${yy}${mm}${dd}` }
}

function calcAverageMinutes(secondsList) {
    if (secondsList.length === 0) return 0
    const total = secondsList.reduce((acc, value) => acc + value, 0)
    return Number((total / secondsList.length / 60).toFixed(2))
}

// Resumo diário ou mensal: quantitativos, TM e desempenho
router.get("/summary", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "GESTOR") {
            return res.status(403).json({ error: "Acesso restrito ao gestor" })
        }

        const { period = "daily", date } = req.query
        if (!["daily", "monthly"].includes(period)) {
            return res.status(400).json({ error: "Período inválido. Use daily ou monthly" })
        }

        const filter = getDateFilter(period, date)
        if (!filter) {
            return res.status(400).json({ error: "Formato de data inválido" })
        }

        const tickets = await Ticket.find(filter).populate("attendantId", "name")

        const issuedByType = { SP: 0, SE: 0, SG: 0 }
        const attendedByType = { SP: 0, SE: 0, SG: 0 }
        const durationsAll = []
        const durationsByType = { SP: [], SE: [], SG: [] }
        const attendantStats = {}

        let totalAttended = 0
        let noShowCount = 0

        for (const ticket of tickets) {
            issuedByType[ticket.type] = (issuedByType[ticket.type] || 0) + 1

            if (ticket.status === "NAO_COMPARECEU") {
                noShowCount += 1
            }

            if (ticket.status === "ATENDIDA") {
                totalAttended += 1
                attendedByType[ticket.type] = (attendedByType[ticket.type] || 0) + 1

                if (typeof ticket.serviceDurationSeconds === "number") {
                    durationsAll.push(ticket.serviceDurationSeconds)
                    durationsByType[ticket.type].push(ticket.serviceDurationSeconds)
                }

                if (ticket.attendantId) {
                    const id = ticket.attendantId._id.toString()
                    if (!attendantStats[id]) {
                        attendantStats[id] = {
                            attendantName: ticket.attendantId.name,
                            attendedCount: 0,
                            durations: []
                        }
                    }
                    attendantStats[id].attendedCount += 1
                    if (typeof ticket.serviceDurationSeconds === "number") {
                        attendantStats[id].durations.push(ticket.serviceDurationSeconds)
                    }
                }
            }
        }

        const totalIssued = tickets.length
        const abandonmentRatePercent = totalIssued > 0
            ? Number(((noShowCount / totalIssued) * 100).toFixed(2))
            : 0

        const performanceByAttendant = Object.values(attendantStats).map((item) => ({
            attendantName: item.attendantName,
            attendedCount: item.attendedCount,
            averageMinutes: calcAverageMinutes(item.durations)
        }))

        return res.status(200).json({
            period,
            totalIssued,
            totalAttended,
            issuedByType,
            attendedByType,
            noShowCount,
            abandonmentRatePercent,
            averageServiceMinutes: {
                overall: calcAverageMinutes(durationsAll),
                SP: calcAverageMinutes(durationsByType.SP),
                SE: calcAverageMinutes(durationsByType.SE),
                SG: calcAverageMinutes(durationsByType.SG),
                targets: { SP: 15, SE: 2, SG: 5 }
            },
            performanceByAttendant
        })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

// Relatório detalhado das senhas (campos de atendimento em branco se não atendida)
router.get("/detailed", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "GESTOR") {
            return res.status(403).json({ error: "Acesso restrito ao gestor" })
        }

        const { period = "daily", date } = req.query
        if (!["daily", "monthly"].includes(period)) {
            return res.status(400).json({ error: "Período inválido. Use daily ou monthly" })
        }

        const filter = getDateFilter(period, date)
        if (!filter) {
            return res.status(400).json({ error: "Formato de data inválido" })
        }

        const tickets = await Ticket.find(filter)
            .sort({ issuedAt: 1 })
            .populate("counterId", "number")

        const items = tickets.map((ticket) => {
            const wasAttended = ticket.status === "ATENDIDA"
            return {
                code: ticket.code,
                type: ticket.type,
                status: ticket.status,
                issuedAt: ticket.issuedAt,
                serviceAt: wasAttended ? ticket.serviceStartedAt : null,
                counterNumber: wasAttended && ticket.counterId ? ticket.counterId.number : null
            }
        })

        return res.status(200).json({ period, items })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

// Relatório de auditoria (chamadas, início e finalização)
router.get("/audit", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "GESTOR") {
            return res.status(403).json({ error: "Acesso restrito ao gestor" })
        }

        const { period = "daily", date } = req.query
        if (!["daily", "monthly"].includes(period)) {
            return res.status(400).json({ error: "Período inválido. Use daily ou monthly" })
        }

        const filter = getDateFilter(period, date)
        if (!filter) {
            return res.status(400).json({ error: "Formato de data inválido" })
        }

        const tickets = await Ticket.find({
            ...filter,
            firstCalledAt: { $ne: null }
        })
            .sort({ firstCalledAt: 1 })
            .populate("attendantId", "name")
            .populate("counterId", "number")

        const items = tickets.map((ticket) => ({
            attendant: ticket.attendantId ? ticket.attendantId.name : null,
            counterNumber: ticket.counterId ? ticket.counterId.number : null,
            code: ticket.code,
            status: ticket.status,
            firstCalledAt: ticket.firstCalledAt,
            secondCalledAt: ticket.secondCalledAt,
            serviceStartedAt: ticket.serviceStartedAt,
            serviceFinishedAt: ticket.serviceFinishedAt
        }))

        return res.status(200).json({ period, items })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

module.exports = router
