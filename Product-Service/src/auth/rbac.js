const jwt = require("jsonwebtoken");
const RedisClient = require('../db/redis');

function createAuthMiddleware(roles = ["user"]) {

    return async function authMiddleware(req, res, next) {

        const token = req.cookies?.token ||
            req.headers?.authorization?.split(" ")[1];

        if (!token) {
            return res.status(401).json({
                message: "Unauthorized: No token provided"
            });
        }

        const isBlacklisted = await RedisClient.exists(`blacklist:${token}`);
        
        if (isBlacklisted) {
            return res.status(401).json({
                message: "Token has been revoked"
            });
        }

        let decoded;

        try {

            decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

        } catch (error) {

            return res.status(401).json({
                message: "Invalid or expired token"
            });

        }

        if (!roles.includes(decoded.role)) {
            return res.status(403).json({
                message: "Forbidden: Access denied"
            });
        }

        req.user = decoded;

        next();

    };

}

module.exports = createAuthMiddleware;