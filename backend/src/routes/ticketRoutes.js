const express = require("express")
const Ticket = require("../models/Ticket")
const DailySequence = require("../models/DailySequence")
const businessHours = require("../middlewares/businessHours")

const router = express.Router()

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

module.exports = router
