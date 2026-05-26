const rooms = {};
const ownerTimers = {};
const {
    getYDoc,
} = require(
    "../yjs/yjsStore"
);
const disconnectTimers = {};

const socketHandler = (io) => {

    io.on(
        "connection",
        (socket) => {

            console.log(
                "User Connected:",
                socket.id
            );


            // JOIN ROOM

            socket.on(
                "join-room",
                ({
                    roomId,
                    userId,
                    username,
                }) => {

                    console.log(
                        "JOIN EVENT RECEIVED:",
                        roomId,
                        userId,
                        username
                    );

                    // CREATE ROOM
                    if (!rooms[roomId]) {

                        rooms[roomId] = {

                            ownerId:
                                userId,

                            maxUsers:
                                4,

                            users: [],

                            locked:
                                false,
                            yDoc:
                                getYDoc(roomId),
                        };
                    }

                    const room =
                        rooms[roomId];

                    const yScene =
                        room.yDoc.getArray(
                            "scene"
                        );

                    // ROOM LOCKED
                    if (room.locked) {

                        socket.emit(
                            "room-locked"
                        );

                        return;
                    }

                    // FIND EXISTING USER
                    const existingUser =
                        room.users.find(
                            (user) =>
                                user.userId ===
                                userId
                        );

                    // USER RECONNECTED
                    if (existingUser) {

                        console.log(
                            username,
                            "reconnected"
                        );

                        existingUser.socketId =
                            socket.id;

                        // CANCEL DISCONNECT TIMER
                        if (
                            disconnectTimers[
                            userId
                            ]
                        ) {

                            clearTimeout(
                                disconnectTimers[
                                userId
                                ]
                            );

                            delete disconnectTimers[
                                userId
                            ];
                        }

                        // OWNER RECONNECTED
                        if (
                            String(room.ownerId) ===
                            String(userId)
                        ) {

                            io.to(roomId).emit(
                                "owner-changed",
                                {
                                    ownerId:
                                        userId,
                                }
                            );

                            console.log(
                                "Owner restored"
                            );
                        }


                    } else {

                        // ROOM FULL
                        if (
                            room.users.length >=
                            room.maxUsers
                        ) {

                            socket.emit(
                                "room-full"
                            );

                            return;
                        }

                        // NEW USER
                        room.users.push({
                            socketId:
                                socket.id,

                            userId,

                            username,
                        });

                        console.log(
                            username,
                            "joined",
                            roomId
                        );
                    }

                    socket.join(
                        roomId
                    );

                    // SEND EXISTING SCENE
                    socket.emit(
                        "load-scene",
                        yScene.toArray()
                    );

                    // SEND ROOM STATE
                    io.to(roomId).emit(
                        "room-users",
                        {
                            users:
                                room.users,

                            ownerId:
                                room.ownerId,

                            locked:
                                room.locked,

                            maxUsers:
                                room.maxUsers,
                        }
                    );

                    console.log(
                        "ROOM USERS:",
                        room.users
                    );

                    // ROOM LOCK STATUS
                    socket.emit(
                        "room-lock-status",
                        {
                            locked:
                                room.locked,
                        }
                    );

                    // USER JOINED
                    socket.to(
                        roomId
                    ).emit(
                        "user-joined",
                        {
                            userId,
                            username,
                        }
                    );
                }
            );


            // TOGGLE ROOM LOCK

            socket.on(
                "toggle-room-lock",
                ({
                    roomId,
                    userId,
                }) => {

                    const room =
                        rooms[roomId];

                    if (!room)
                        return;

                    // ONLY OWNER
                    if (
                        String(
                            room.ownerId
                        ) !==
                        String(
                            userId
                        )
                    ) {
                        return;
                    }

                    room.locked =
                        !room.locked;

                    console.log(
                        `Room ${roomId} locked:`,
                        room.locked
                    );

                    io.to(roomId).emit(
                        "room-lock-status",
                        {
                            locked:
                                room.locked,
                        }
                    );
                }
            );



            // KICK USER

            socket.on(
                "kick-user",
                ({
                    roomId,
                    targetUserId,
                    ownerId,
                }) => {

                    const room =
                        rooms[roomId];

                    if (!room)
                        return;

                    // ONLY OWNER CAN KICK
                    if (
                        room.ownerId !== ownerId
                    ) {
                        return;
                    }

                    // FIND TARGET USER
                    const targetUser =
                        room.users.find(
                            (u) =>
                                u.userId ===
                                targetUserId
                        );

                    if (!targetUser)
                        return;

                    // REMOVE USER
                    room.users =
                        room.users.filter(
                            (u) =>
                                u.userId !==
                                targetUserId
                        );

                    // FORCE TARGET SOCKET OUT
                    io.to(
                        targetUser.socketId
                    ).emit(
                        "kicked-from-room"
                    );

                    // REMOVE SOCKET FROM ROOM
                    const targetSocket =
                        io.sockets.sockets.get(
                            targetUser.socketId
                        );

                    if (targetSocket) {

                        targetSocket.leave(
                            roomId
                        );
                    }

                    // UPDATE ROOM USERS
                    io.to(roomId).emit(
                        "room-users",
                        {
                            users:
                                room.users,

                            ownerId:
                                room.ownerId,

                            locked:
                                room.locked,
                        }
                    );
                }
            );

            // DRAW ACTION

           socket.on(
    "draw-action",
    (data) => {

        const {
            roomId,
            action,
        } = data;

        const room =
            rooms[roomId];

        if (!room)
            return;

        const yScene =
            room.yDoc.getArray(
                "scene"
            );

        // SAVE ACTION
        yScene.push([
            action
        ]);

        // BROADCAST
        socket.to(roomId).emit(
            "draw-action",
            action
        );
    }
);
            // LEAVE ROOM

            socket.on(
                "leave-room",
                ({
                    roomId,
                    userId,
                }) => {

                    const room =
                        rooms[roomId];

                    if (!room)
                        return;

                    room.users =
                        room.users.filter(
                            (user) =>
                                user.userId !==
                                userId
                        );

                    console.log(
                        `${userId} left ${roomId}`
                    );

                    // OWNER TRANSFER
                    if (
                        String(
                            room.ownerId
                        ) ===
                        String(
                            userId
                        )
                    ) {

                        if (
                            room.users.length > 0
                        ) {

                            room.ownerId =
                                room.users[0]
                                    .userId;

                            console.log(
                                "NEW OWNER:",
                                room.ownerId
                            );

                        } else {

                            delete rooms[
                                roomId
                            ];

                            console.log(
                                "Room deleted:",
                                roomId
                            );

                            return;
                        }
                    }

                    io.to(roomId).emit(
                        "room-users",
                        {
                            users:
                                room.users,

                            ownerId:
                                room.ownerId,

                            locked:
                                room.locked,

                            maxUsers:
                                room.maxUsers,
                        }
                    );

                    socket.leave(
                        roomId
                    );
                }
            );

            // DISCONNECT

            socket.on(
                "disconnect",
                () => {

                    console.log(
                        "Disconnected:",
                        socket.id
                    );

                    for (const roomId in rooms) {

                        const room =
                            rooms[roomId];

                        const disconnectedUser =
                            room.users.find(
                                (user) =>
                                    user.socketId ===
                                    socket.id
                            );

                        if (!disconnectedUser)
                            continue;

                        console.log(
                            disconnectedUser.username,
                            "temporarily disconnected"
                        );

                        // WAIT BEFORE REMOVING
                        disconnectTimers[
                            disconnectedUser.userId
                        ] = setTimeout(() => {

                            console.log(
                                disconnectedUser.username,
                                "removed after timeout"
                            );

                            room.users =
                                room.users.filter(
                                    (user) =>
                                        user.userId !==
                                        disconnectedUser.userId
                                );

                            // OWNER TRANSFER
                            // OWNER LEFT
                            if (
                                String(
                                    room.ownerId
                                ) ===
                                String(
                                    disconnectedUser.userId
                                )
                            ) {

                                console.log(
                                    "Owner removed after timeout"
                                );

                                // TRANSFER OWNERSHIP
                                if (
                                    room.users.length > 0
                                ) {

                                    const newOwner =
                                        room.users[0];

                                    room.ownerId =
                                        newOwner.userId;

                                    console.log(
                                        "NEW OWNER:",
                                        room.ownerId
                                    );

                                    io.to(roomId).emit(
                                        "owner-changed",
                                        {
                                            ownerId:
                                                newOwner.userId,
                                        }
                                    );

                                } else {

                                    delete rooms[
                                        roomId
                                    ];

                                    console.log(
                                        "Room deleted:",
                                        roomId
                                    );

                                    return;
                                }
                            }

                            io.to(roomId).emit(
                                "room-users",
                                {
                                    users:
                                        room.users,

                                    ownerId:
                                        room.ownerId,

                                    locked:
                                        room.locked,

                                    maxUsers:
                                        room.maxUsers,
                                }
                            );

                        }, 5000);
                    }
                }
            );
        }
    );
};

module.exports =
    socketHandler;