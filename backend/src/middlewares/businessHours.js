function businessHours(req, res, next) {
    if (process.env.IGNORE_BUSINESS_HOURS === "true") {
        return next()
    }

    const hour = new Date().getHours()
    if (hour < 7 || hour >= 17) {
        return res.status(403).json({
            error: "Atendimento disponível apenas das 7h às 17h"
        })
    }

    return next()
}

module.exports = businessHours
