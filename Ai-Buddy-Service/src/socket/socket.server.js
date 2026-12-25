const { Server } = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");

const SocketServer = (httpserver) => {

    const io = new Server(httpserver);

    io.use((socket, next) => {

        try {

            const cookies = socket.handshake.headers.cookie;

            if (!cookies) {
                return next(new Error("Cookies not found"));
            }

            const parsedCookies = cookie.parseCookie(cookies);

            const token = parsedCookies.token;

            if (!token || typeof token !== "string") {
                return next(new Error("Token not found or invalid"));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            socket.user = decoded;

            next();

        } catch (error) {

            console.error(error.message);

            return next(new Error("Token invalid"));
        }
    });

    io.on("connection", (socket) => {
        console.log("socket connection setup");
    });

    return io;
};

module.exports = SocketServer;