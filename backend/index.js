const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const connectDatabase = require("./src/config/database")
const { startEndOfDayJob } = require("./src/jobs/endOfDayJob")
const authRoutes = require("./src/routes/authRoutes")
const userRoutes = require("./src/routes/userRoutes")
const counterRoutes = require("./src/routes/counterRoutes")
const ticketRoutes = require("./src/routes/ticketRoutes")
const panelRoutes = require("./src/routes/panelRoutes")
const reportRoutes = require("./src/routes/reportRoutes")

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.get("/", (req, res) => {
    res.status(200).json({ message: "API nassauTickets online" })
})

app.use("/auth", authRoutes)
app.use("/users", userRoutes)
app.use("/counters", counterRoutes)
app.use("/tickets", ticketRoutes)
app.use("/panel", panelRoutes)
app.use("/reports", reportRoutes)

const PORT = process.env.PORT || 3000

connectDatabase()
startEndOfDayJob()

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`)
})

module.exports = app
