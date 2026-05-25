const express =
  require("express");

const router =
  express.Router();

const {
  createRoom,
  joinRoom,
  leaveRoom,
   getRoomDetails,
} = require(
  "../controllers/roomController"
);

// CREATE ROOM
router.post(
  "/create",
  createRoom
);

// JOIN ROOM
router.post(
  "/join",
  joinRoom
);

// LEAVE ROOM
router.post(
  "/leave",
  leaveRoom
);

router.get(
  "/:roomId",
  getRoomDetails
);

module.exports =
  router;