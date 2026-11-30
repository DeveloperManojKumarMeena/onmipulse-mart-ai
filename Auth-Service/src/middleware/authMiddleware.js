const jwt = require("jsonwebtoken")


const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies.token
        if (!token) {
            return res.status(401).json({
                message: "token not aveleble"
            })
        }
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.user = decoded;


        next()

    } catch (error) {

        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
}

module.exports = { authMiddleware }