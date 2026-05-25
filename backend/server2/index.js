require("dotenv").config();

const express = require("express");
const cors = require("cors");

const authRoutes =
require("../shared/routes/authRoutes");
const testRoutes =
require(
"../shared/routes/testRoutes"
);
const roomRoutes = require(
  "../shared/routes/roomRoutes"
);
const connectDB =
require("../shared/config/db");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// AUTH ROUTES
app.use(
  "/api/auth",
  authRoutes
);
app.use(
  "/api/room",
  roomRoutes
);
app.use(
"/api/test",
testRoutes
);
app.get("/", (req, res) => {
  res.send("Server 2 Running");
});

app.listen(
  process.env.PORT2,
  () => {
    console.log(
      `Server2 running on ${process.env.PORT2}`
    );
  }
);