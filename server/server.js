require("dotenv").config();

const connectDB = require("./config/db");
const app = require("./app");
const port = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  app.listen(port, () => {
    console.log(`ServiceConnect API listening on port ${port}.`);
  });
};

startServer().catch((error) => {
  console.error("Unable to start ServiceConnect API:", error.message);
  process.exit(1);
});
