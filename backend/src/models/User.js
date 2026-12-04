const mongoose = require("mongoose")

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },
        passwordHash: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: ["ATENDENTE", "GESTOR"],
            default: "ATENDENTE"
        },
        active: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
)

// Garante no banco que exista no máximo um usuário com perfil GESTOR
userSchema.index(
    { role: 1 },
    { unique: true, partialFilterExpression: { role: "GESTOR" } }
)

module.exports = mongoose.model("User", userSchema)
