const app = require('./src/app');
const http = require('http');
const { Server } = require("socket.io");
const connectDB = require('./src/db/db');


const server = http.createServer(app);
const io = new Server(server);

connectDB();

io.on('connection', (socket) => {
  console.log('A user connected');
});

server.listen(3005, () => {
  console.log('Server is running on port 3005');
});