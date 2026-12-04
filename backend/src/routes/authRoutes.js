const express = require("express")
const bcrypt = require("bcryptjs")
const validator = require("validator")
const jwt = require("jsonwebtoken")
const User = require("../models/User")
const authMiddleware = require("../middlewares/authMiddleware")

const router = express.Router()

router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body

        const isEmailValid = validator.isEmail(String(email || ""))
        const isPasswordEmpty = !password || validator.isEmpty(String(password))

        if (!isEmailValid || isPasswordEmpty) {
            return res.status(400).json({ error: "Email ou senha inválidos" })
        }

        const user = await User.findOne({ email: String(email).toLowerCase().trim() })
        if (!user || !user.active) {
            return res.status(401).json({ error: "Email ou senha inválidos" })
        }

        const isPasswordValid = await bcrypt.compare(String(password), user.passwordHash)
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Email ou senha inválidos" })
        }

        const payload = {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "8h"
        })

        return res.status(200).json({ token, user: payload })
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select("-passwordHash")
        if (!user || !user.active) {
            return res.status(404).json({ error: "Usuário não encontrado" })
        }

        return res.status(200).json(user)
    } catch (error) {
        return res.status(500).json({ error: "Erro no servidor" })
    }
})

module.exports = router
