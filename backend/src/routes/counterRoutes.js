const express = require("express")
const validator = require("validator")
const Counter = require("../models/Counter")
const authMiddleware = require("../middlewares/authMiddleware")

const router = express.Router()

router.get("/", authMiddleware, async (req, res) => {
    try {
        const counters = await Counter.find().sort({ number: 1 })
        return res.status(200).json(counters)
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

router.post("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "GESTOR") {
            return res.status(403).json({ error: "Acesso restrito ao gestor" })
        }

        const { number } = req.body
        const parsedNumber = Number(number)

        if (!Number.isInteger(parsedNumber) || parsedNumber <= 0) {
            return res.status(400).json({ error: "Número do guichê deve ser um inteiro positivo" })
        }

        const existingCounter = await Counter.findOne({ number: parsedNumber })
        if (existingCounter) {
            return res.status(409).json({ error: "Guichê já cadastrado" })
        }

        const counter = await Counter.create({ number: parsedNumber })
        return res.status(201).json(counter)
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

router.patch("/:id", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "GESTOR") {
            return res.status(403).json({ error: "Acesso restrito ao gestor" })
        }

        if (!validator.isMongoId(req.params.id)) {
            return res.status(400).json({ error: "ID inválido" })
        }

        const { number, active } = req.body
        const dataToUpdate = {}

        if (number !== undefined) {
            const parsedNumber = Number(number)
            if (!Number.isInteger(parsedNumber) || parsedNumber <= 0) {
                return res.status(400).json({ error: "Número do guichê deve ser um inteiro positivo" })
            }

            const existingCounter = await Counter.findOne({
                number: parsedNumber,
                _id: { $ne: req.params.id }
            })
            if (existingCounter) {
                return res.status(409).json({ error: "Guichê já cadastrado" })
            }

            dataToUpdate.number = parsedNumber
        }

        if (active !== undefined) {
            dataToUpdate.active = Boolean(active)
        }

        const updatedCounter = await Counter.findByIdAndUpdate(
            req.params.id,
            dataToUpdate,
            { new: true }
        )

        if (!updatedCounter) {
            return res.status(404).json({ error: "Guichê não encontrado" })
        }

        return res.status(200).json(updatedCounter)
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

module.exports = router
