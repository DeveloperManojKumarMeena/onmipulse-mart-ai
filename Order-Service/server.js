const app = require("./src/app");
const { connectToRabbitMq } = require("./src/broker/broker");
const connectToDb = require("./src/db/db");


 connectToDb()
 connectToRabbitMq()

app.listen(3003, () => {
  console.log("Server is running on port 3003");
});

