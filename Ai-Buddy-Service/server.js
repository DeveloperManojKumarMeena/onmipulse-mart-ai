const app = require('./src/app');
const http = require('http');
const connectDB = require('./src/db/db');
const SocketServer = require('./src/socket/socket.server');


connectDB();
const httpserver = http.createServer(app);
const io = SocketServer(httpserver)



httpserver.listen(3005, () => {
  console.log('Server is running on port 3005');
});