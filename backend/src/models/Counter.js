const mongoose = require("mongoose")

const counterSchema = new mongoose.Schema(
    {
        number: {
            type: Number,
            required: true,
            unique: true
        },
        active: {
            type: Boolean,
            default: true
        }
    },
    { timestamps: true }
)

module.exports = mongoose.model("Counter", counterSchema)
