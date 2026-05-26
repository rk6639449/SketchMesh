require("dotenv").config();

const http =
  require("http");

const {
  Server,
} = require(
  "socket.io"
);

const socketHandler =
  require(
    "../shared/sockets/socketHandler"
  );

const express = require("express");
const cors = require("cors");
const roomRoutes = require(
  "../shared/routes/roomRoutes"
);

const authRoutes =
require("../shared/routes/authRoutes");
const testRoutes =
require(
"../shared/routes/testRoutes"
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
  res.send("Server 1 Running");
});

const server =
  http.createServer(
    app
  );

const io =
  new Server(server, {
    cors: {
      origin:
        "http://localhost:5173",
      methods: [
        "GET",
        "POST",
      ],
    },
  });



socketHandler(io);

server.listen(
  process.env.PORT1,
  () => {
    console.log(
      `Server1 running on ${process.env.PORT1}`
    );
  }
);