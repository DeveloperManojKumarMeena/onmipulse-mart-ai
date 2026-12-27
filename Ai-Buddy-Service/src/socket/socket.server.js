const { Server } = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const agent = require("../agent/agent");

const SocketServer = (httpserver) => {
    const io = new Server(httpserver, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:5173", // अपने फ्रंटएंड के अनुसार बदलें
            credentials: true,
        },
    });

    io.use((socket, next) => {
        try {
            const cookies = socket.handshake.headers.cookie;

            if (!cookies) {
                return next(new Error("Cookies not found"));
            }

            // cookie पैकेज में सही फ़ंक्शन name 'parse' है


            console.log(cookies)
            const parsedCookies = cookie.parseCookie(cookies);
            const token = parsedCookies.token;

            if (!token || typeof token !== "string") {
                return next(new Error("Token not found or invalid"));
            }

            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            socket.user = decoded;
            socket.token = token;

            next();
        } catch (error) {
            console.error("Socket Auth Error:", error.message);
            return next(new Error("Token invalid"));
        }
    });

    io.on("connection", (socket) => {
        console.log("Socket connected successfully:", socket.id);

        socket.on("message", async (data) => {
            try {
                console.log("1. Message Received:", data);
                console.log("2. Agent Starting...");

                // stream() की जगह invoke() का इस्तेमाल करें ताकि सीधे messages मिल सकें
                const agentResponse = await agent.invoke(
                    {
                        messages: [
                            {
                                role: "user",
                                content: typeof data === "string" ? data : JSON.stringify(data),
                            },
                        ],
                    },
                    {
                        configurable: {
                            token: socket.token,
                        },
                    }
                );

                console.log("3. Agent Completed!");

                const lastMessage =
                    agentResponse.messages[agentResponse.messages.length - 1];

                socket.emit("message", lastMessage.content);
                console.log("4. Response Sent!");
            } catch (error) {
                console.error("Agent Error:", error);
                socket.emit("message", "Sorry, कुछ गड़बड़ हो गई। कृपया दोबारा कोशिश करें।");
            }
        });
    });

    return io;
};

module.exports = SocketServer;