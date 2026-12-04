const mongoose = require("mongoose")

const queueStateSchema = new mongoose.Schema({
    dateKey: {
        type: String,
        required: true,
        unique: true
    },
    lastCalledGroup: {
        type: String,
        enum: ["NONE", "SP", "NON_SP"],
        default: "NONE"
    }
})

module.exports = mongoose.model("QueueState", queueStateSchema)
