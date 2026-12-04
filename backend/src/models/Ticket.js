const mongoose = require("mongoose")

const ticketSchema = new mongoose.Schema(
    {
        code: {
            type: String,
            required: true,
            unique: true
        },
        dateKey: {
            type: String,
            required: true,
            index: true
        },
        type: {
            type: String,
            enum: ["SP", "SE", "SG"],
            required: true
        },
        sequence: {
            type: Number,
            required: true
        },
        status: {
            type: String,
            enum: [
                "EMITIDA",
                "AGUARDANDO",
                "CHAMADA",
                "CHAMADA_NOVAMENTE",
                "EM_ATENDIMENTO",
                "ATENDIDA",
                "NAO_COMPARECEU",
                "DESCARTADA"
            ],
            default: "AGUARDANDO"
        },
        statusHistory: [
            {
                status: { type: String, required: true },
                at: { type: Date, default: Date.now }
            }
        ],
        callCount: {
            type: Number,
            default: 0
        },
        isLastCall: {
            type: Boolean,
            default: false
        },
        attendantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },
        counterId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Counter",
            default: null
        },
        issuedAt: {
            type: Date,
            default: Date.now
        },
        firstCalledAt: {
            type: Date,
            default: null
        },
        secondCalledAt: {
            type: Date,
            default: null
        },
        lastCalledAt: {
            type: Date,
            default: null
        },
        serviceStartedAt: {
            type: Date,
            default: null
        },
        serviceFinishedAt: {
            type: Date,
            default: null
        },
        serviceDurationSeconds: {
            type: Number,
            default: null
        }
    },
    { timestamps: true }
)

module.exports = mongoose.model("Ticket", ticketSchema)
