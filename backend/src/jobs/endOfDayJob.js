const mongoose = require("mongoose")
const Ticket = require("../models/Ticket")

function getDateKey(date = new Date()) {
    const yy = String(date.getFullYear()).slice(-2)
    const mm = String(date.getMonth() + 1).padStart(2, "0")
    const dd = String(date.getDate()).padStart(2, "0")
    return `${yy}${mm}${dd}`
}

async function discardPendingTickets() {
    if (mongoose.connection.readyState !== 1) return
    if (process.env.IGNORE_BUSINESS_HOURS === "true") return

    const now = new Date()
    const todayKey = getDateKey(now)
    const isAfterHours = now.getHours() >= 17

    const filter = isAfterHours
        ? { status: "AGUARDANDO" }
        : { status: "AGUARDANDO", dateKey: { $lt: todayKey } }

    const result = await Ticket.updateMany(filter, {
        $set: { status: "DESCARTADA" },
        $push: { statusHistory: { status: "DESCARTADA", at: now } }
    })

    if (result.modifiedCount > 0) {
        console.log(`Fim do expediente: ${result.modifiedCount} senha(s) descartada(s).`)
    }
}

function startEndOfDayJob() {
    // Verifica a cada 1 minuto se há senhas aguardando após o fim do expediente
    setInterval(() => {
        discardPendingTickets().catch((err) => {
            console.error("Erro ao descartar senhas do fim de expediente:", err.message)
        })
    }, 60 * 1000)
}

module.exports = {
    discardPendingTickets,
    startEndOfDayJob
}
