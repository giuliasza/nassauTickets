const express = require("express")
const cors = require("cors")
const dotenv = require("dotenv")
const connectDatabase = require("./src/config/database")

dotenv.config()

const app = express()
app.use(cors())
app.use(express.json())

app.get("/", (req, res) => {
    res.status(200).json({ message: "API nassauTickets online" })
})

const PORT = process.env.PORT || 3000

connectDatabase()

app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`)
})

module.exports = app
