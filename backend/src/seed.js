const dotenv = require("dotenv")
const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")
const User = require("./models/User")
const Counter = require("./models/Counter")

dotenv.config()

async function runSeed() {
    try {
        if (!process.env.MONGO_URI) {
            console.error("Defina MONGO_URI no arquivo backend/.env antes de rodar o seed.")
            process.exit(1)
        }

        await mongoose.connect(process.env.MONGO_URI)
        console.log("Conectado ao MongoDB para seed...")

        const existingGestor = await User.findOne({ role: "GESTOR" })
        if (!existingGestor) {
            const passwordHash = await bcrypt.hash("123456", 10)
            await User.create({
                name: "Gestor Geral",
                email: "gestor@nassautickets.com",
                passwordHash,
                role: "GESTOR"
            })
            console.log("Gestor criado: gestor@nassautickets.com (senha: 123456)")
        } else {
            console.log("Gestor já existe:", existingGestor.email)
        }

        const existingAttendant = await User.findOne({ email: "atendente@nassautickets.com" })
        if (!existingAttendant) {
            const passwordHash = await bcrypt.hash("123456", 10)
            await User.create({
                name: "Atendente 1",
                email: "atendente@nassautickets.com",
                passwordHash,
                role: "ATENDENTE"
            })
            console.log("Atendente criado: atendente@nassautickets.com (senha: 123456)")
        } else {
            console.log("Atendente já existe:", existingAttendant.email)
        }

        for (const number of [1, 2, 3]) {
            const exists = await Counter.findOne({ number })
            if (!exists) {
                await Counter.create({ number })
                console.log(`Guichê ${number} criado.`)
            }
        }

        console.log("Seed finalizado com sucesso.")
    } catch (error) {
        console.error("Erro ao executar seed:", error.message)
        process.exitCode = 1
    } finally {
        await mongoose.disconnect()
    }
}

runSeed()
