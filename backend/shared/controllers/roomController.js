const Room = require("../models/Room");

// CREATE ROOM
const createRoom = async (
  req,
  res
) => {
  try {
    const { userId } =
      req.body;

    const roomId =
      Math.random()
        .toString(36)
        .substring(2, 8);

    const room =
      await Room.create({
        roomId,
        owner: userId,
        participants: [
          userId,
        ],
      });

    res.status(201).json({
      message:
        "Room created successfully",
      room,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to create room",
    });
  }
};

// JOIN ROOM
const joinRoom = async (
  req,
  res
) => {
  try {
    const {
      roomId,
      userId,
    } = req.body;

    const room =
      await Room.findOne({
        roomId,
      });

    if (!room) {
      return res
        .status(404)
        .json({
          message:
            "Room not found",
        });
    }

    if (
      room.participants.includes(
        userId
      )
    ) {
      return res.json({
        message:
          "Already joined",
        room,
      });
    }

    room.participants.push(
      userId
    );

    await room.save();

    res.status(200).json({
      message:
        "Joined room successfully",
      room,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to join room",
    });
  }
};

// LEAVE ROOM
const leaveRoom = async (
  req,
  res
) => {
  try {
    const {
      roomId,
      userId,
    } = req.body;

    const room =
      await Room.findOne({
        roomId,
      });

    if (!room) {
      return res
        .status(404)
        .json({
          message:
            "Room not found",
        });
    }

    room.participants =
      room.participants.filter(
        (participant) =>
          participant.toString() !==
          userId
      );

    await room.save();

    res.status(200).json({
      message:
        "Left room successfully",
      room,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Failed to leave room",
    });
  }
};
// GET ROOM DETAILS
const getRoomDetails =
  async (req, res) => {
    try {
      const { roomId } =
        req.params;

      const room =
        await Room.findOne({
          roomId,
        }).populate(
          "participants",
          "name email"
        );

      if (!room) {
        return res
          .status(404)
          .json({
            message:
              "Room not found",
          });
      }

      res.status(200).json({
        message:
          "Room fetched successfully",
        room,
      });
    } catch (error) {
      console.error(error);

      res.status(500).json({
        message:
          "Failed to fetch room",
      });
    }
  };
module.exports = {
  createRoom,
  joinRoom,
  leaveRoom,
  getRoomDetails,
};