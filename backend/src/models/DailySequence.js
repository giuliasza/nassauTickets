const mongoose = require("mongoose")

const dailySequenceSchema = new mongoose.Schema({
    dateKey: {
        type: String,
        required: true
    },
    type: {
        type: String,
        enum: ["SP", "SE", "SG"],
        required: true
    },
    seq: {
        type: Number,
        default: 0
    }
})

// Garante um contador único por dia e por tipo de senha
dailySequenceSchema.index({ dateKey: 1, type: 1 }, { unique: true })

module.exports = mongoose.model("DailySequence", dailySequenceSchema)
