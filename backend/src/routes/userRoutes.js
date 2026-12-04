const express = require("express")
const bcrypt = require("bcryptjs")
const validator = require("validator")
const User = require("../models/User")
const authMiddleware = require("../middlewares/authMiddleware")

const router = express.Router()

router.get("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "GESTOR") {
            return res.status(403).json({ error: "Acesso restrito ao gestor" })
        }

        const users = await User.find().select("-passwordHash").sort({ createdAt: -1 })
        return res.status(200).json(users)
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

router.post("/", authMiddleware, async (req, res) => {
    try {
        if (req.user.role !== "GESTOR") {
            return res.status(403).json({ error: "Acesso restrito ao gestor" })
        }

        const { name, email, password, role } = req.body

        if (!name || validator.isEmpty(String(name).trim())) {
            return res.status(400).json({ error: "Nome não pode ser vazio" })
        }

        if (!email || !validator.isEmail(String(email))) {
            return res.status(400).json({ error: "Formato de email inválido" })
        }

        if (!password || !validator.isLength(String(password), { min: 6 })) {
            return res.status(400).json({ error: "Senha tem que ter 6 ou mais caracteres" })
        }

        const userRole = role || "ATENDENTE"
        if (!["ATENDENTE", "GESTOR"].includes(userRole)) {
            return res.status(400).json({ error: "Perfil inválido" })
        }

        const normalizedEmail = String(email).toLowerCase().trim()
        const existingUser = await User.findOne({ email: normalizedEmail })
        if (existingUser) {
            return res.status(400).json({ error: "O email já está em uso" })
        }

        if (userRole === "GESTOR") {
            const existingGestor = await User.findOne({ role: "GESTOR" })
            if (existingGestor) {
                return res.status(409).json({ error: "Já existe um gestor cadastrado no sistema" })
            }
        }

        const passwordHash = await bcrypt.hash(String(password), 10)
        const user = await User.create({
            name: String(name).trim(),
            email: normalizedEmail,
            passwordHash,
            role: userRole
        })

        return res.status(201).json({
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            active: user.active
        })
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

        const { name, email, password, active } = req.body
        const dataToUpdate = {}

        if (name !== undefined) {
            if (validator.isEmpty(String(name).trim())) {
                return res.status(400).json({ error: "Nome não pode ser vazio" })
            }
            dataToUpdate.name = String(name).trim()
        }

        if (email !== undefined) {
            if (!validator.isEmail(String(email))) {
                return res.status(400).json({ error: "Formato de email inválido" })
            }
            const normalizedEmail = String(email).toLowerCase().trim()
            const existingUser = await User.findOne({
                email: normalizedEmail,
                _id: { $ne: req.params.id }
            })
            if (existingUser) {
                return res.status(400).json({ error: "O email já está em uso" })
            }
            dataToUpdate.email = normalizedEmail
        }

        if (password !== undefined) {
            if (!validator.isLength(String(password), { min: 6 })) {
                return res.status(400).json({ error: "Senha tem que ter 6 ou mais caracteres" })
            }
            dataToUpdate.passwordHash = await bcrypt.hash(String(password), 10)
        }

        if (active !== undefined) {
            dataToUpdate.active = Boolean(active)
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.params.id,
            dataToUpdate,
            { new: true }
        ).select("-passwordHash")

        if (!updatedUser) {
            return res.status(404).json({ error: "Usuário não encontrado" })
        }

        return res.status(200).json(updatedUser)
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

module.exports = router
