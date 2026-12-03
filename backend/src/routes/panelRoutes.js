const express = require("express")
const Ticket = require("../models/Ticket")

const router = express.Router()

// Retorna apenas as 5 últimas senhas chamadas (nunca exibe a próxima da fila)
router.get("/latest", async (req, res) => {
    try {
        const tickets = await Ticket.find({ lastCalledAt: { $ne: null } })
            .sort({ lastCalledAt: -1 })
            .limit(5)
            .populate("counterId", "number")

        const latest = tickets.map((ticket) => ({
            id: ticket._id,
            code: ticket.code,
            type: ticket.type,
            status: ticket.status,
            counterNumber: ticket.counterId ? ticket.counterId.number : null,
            isLastCall: ticket.isLastCall,
            callCount: ticket.callCount,
            lastCalledAt: ticket.lastCalledAt
        }))

        return res.status(200).json({ latest })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

module.exports = router
