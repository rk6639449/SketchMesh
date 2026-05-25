import {
    useEffect,
    useState,
    useRef,
} from "react";

import InfiniteCanvas
    from "../canvas/InfiniteCanvas";

import {
    useParams,
    useNavigate,
} from "react-router-dom";

import socket
    from "../services/socket";

import {
    Users,
    Wifi,
    LogOut,
    Copy,
    Check,
} from "lucide-react";

export default function RoomPage() {

    const { roomId } =
        useParams();

    const navigate =
        useNavigate();

    // CURRENT USER
    let currentUser = null;

    try {

        currentUser =
            JSON.parse(
                localStorage.getItem(
                    "user"
                )
            );

    } catch (err) {

        console.error(
            "Invalid user data"
        );
    }

    // STATES
    const [participants,
        setParticipants] =
        useState([]);

    const [copied,
        setCopied] =
        useState(false);

    const [onlineUsers,
        setOnlineUsers] =
        useState(0);

    const [ownerId,
        setOwnerId] =
        useState(null);

    const [roomLocked,
        setRoomLocked] =
        useState(false);

    const hasJoined =
        useRef(false);

    const canvasRef =
        useRef(null);

    // OWNER CHECK
    const isOwner =
        String(
            currentUser?._id
        ) ===
        String(
            ownerId
        );

    // SOCKET EFFECT
    useEffect(() => {

        if (hasJoined.current)
            return;

        hasJoined.current = true;

        // INVALID ROOM
        if (!roomId) {

            navigate(
                "/dashboard"
            );

            return;
        }

        // NOT LOGGED IN
        if (!currentUser?._id) {

            navigate(
                "/login"
            );

            return;
        }

        console.log(
            "Socket connected:",
            socket.connected
        );

        // CONNECT EVENT
        socket.on(
            "connect",
            () => {

                console.log(
                    "Socket Connected ID:",
                    socket.id
                );
            }
        );

        if (!socket.connected) {

            socket.connect();
        }

        // JOIN ROOM
        socket.emit(
            "join-room",
            {
                roomId,
                userId:
                    currentUser._id,
                username:
                    currentUser.name ||
                    "Guest",
            }
        );

        // USER JOINED
        socket.on(
            "user-joined",
            (data) => {

                console.log(
                    "Another user joined:",
                    data
                );
            }
        );

        // ROOM USERS
        socket.on(
            "room-users",
            (data) => {

                const users =
                    Array.isArray(
                        data?.users
                    )
                        ? data.users
                        : [];

                setParticipants(
                    users
                );

                setOnlineUsers(
                    users.length
                );

                setOwnerId(
                    data?.ownerId ||
                    null
                );

                setRoomLocked(
                    data?.locked ||
                    false
                );
            }
        );

        // ROOM LOCK STATUS
        socket.on(
            "room-lock-status",
            (data) => {

                setRoomLocked(
                    data.locked
                );
            }
        );

        // ROOM LOCKED
        socket.on(
            "room-locked",
            () => {

                alert(
                    "Room is locked"
                );

                navigate(
                    "/dashboard"
                );
            }
        );

        // ROOM FULL
        socket.on(
            "room-full",
            () => {

                alert(
                    "Room is full"
                );

                navigate(
                    "/dashboard"
                );
            }
        );
        socket.on(
            "kicked-from-room",
            () => {

                alert(
                    "You were kicked from the room"
                );

                navigate(
                    "/dashboard"
                );
            }
        );

        // CLEANUP
        return () => {

            socket.off(
                "connect"
            );

            socket.off(
                "user-joined"
            );

            socket.off(
                "room-users"
            );

            socket.off(
                "room-lock-status"
            );

            socket.off(
                "room-locked"
            );

            socket.off(
                "room-full"
            );

            hasJoined.current =
                false;

            socket.off(
                "kicked-from-room"
            );
        };

    }, [
        roomId,
        navigate,
    ]);

    // COPY ROOM ID
    const copyRoomId =
        async () => {

            try {

                await navigator
                    .clipboard
                    .writeText(
                        roomId
                    );

                setCopied(
                    true
                );

                setTimeout(
                    () => {

                        setCopied(
                            false
                        );

                    },
                    2000
                );

            } catch (err) {

                console.error(
                    "Copy failed:",
                    err
                );
            }
        };

    // LEAVE ROOM
    const leaveRoom =
        () => {

            socket.emit(
                "leave-room",
                {
                    roomId,
                    userId:
                        currentUser?._id,
                }
            );

            navigate(
                "/dashboard"
            );
        };
    const [activeTool,
        setActiveTool] =
        useState("pen");
    return (

        <div className="h-screen bg-slate-950 text-white flex flex-col">

            {/* TOP BAR */}
            <div className="h-16 border-b border-slate-800 px-6 flex items-center justify-between bg-slate-900">

                <div className="flex items-center gap-4">

                    <h1 className="text-xl font-bold">
                        Techie Picasso
                    </h1>

                    <div className="bg-slate-800 px-4 py-2 rounded-lg flex items-center gap-2">

                        <span className="text-sm text-slate-300">
                            Room:
                        </span>

                        <span className="font-mono text-violet-400">
                            {roomId}
                        </span>

                        <button
                            onClick={
                                copyRoomId
                            }
                        >
                            {copied ? (
                                <Check
                                    size={18}
                                    className="text-green-400"
                                />
                            ) : (
                                <Copy
                                    size={18}
                                />
                            )}
                        </button>
                    </div>

                    <button
                        className="
        bg-green-600
        hover:bg-green-700
        px-4
        py-2
        rounded-lg
    "
                        onClick={() =>
                            canvasRef.current
                                ?.downloadImage()
                        }
                    >
                        Save Image
                    </button>
                </div>

                <div className="flex items-center gap-4">

                    {/* CONNECTION STATUS */}
                    <div className="flex items-center gap-2 text-green-400">

                        <Wifi
                            size={18}
                        />

                        <span>
                            Connected
                        </span>

                    </div>

                    {/* LOCK BUTTON */}
                    {isOwner && (
                        <button
                            className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded-lg"
                            onClick={() =>
                                socket.emit(
                                    "toggle-room-lock",
                                    {
                                        roomId,
                                        userId:
                                            currentUser._id,
                                    }
                                )
                            }
                        >
                            {roomLocked
                                ? "Unlock 🔓"
                                : "Lock 🔒"}
                        </button>
                    )}

                    {/* LEAVE BUTTON */}
                    <button
                        className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg flex items-center gap-2"
                        onClick={
                            leaveRoom
                        }
                    >
                        <LogOut
                            size={18}
                        />

                        Leave
                    </button>
                </div>
            </div>

            {/* MAIN SECTION */}
            <div className="flex flex-1 overflow-hidden">

                {/* LEFT TOOLBAR */}
                {/* LEFT TOOLBAR */}
                <div
                    className="
        w-20
        bg-slate-900
        border-r
        border-slate-800
        flex
        flex-col
        items-center
        py-4
        gap-4
    "
                >

                    {/* PEN */}
                    <button
                        onClick={() =>
                            setActiveTool("pen")
                        }
                        className={`
            p-3
            rounded-lg
            transition
            ${activeTool === "pen"
                                ? "bg-violet-600"
                                : "bg-slate-800 hover:bg-violet-600"
                            }
        `}
                    >
                        ✏️
                    </button>

                    {/* ERASER */}
                    <button
                        onClick={() =>
                            setActiveTool("eraser")
                        }
                        className={`
            p-3
            rounded-lg
            transition
            ${activeTool === "eraser"
                                ? "bg-violet-600"
                                : "bg-slate-800 hover:bg-violet-600"
                            }
        `}
                    >
                        🧹
                    </button>

                    {/* RECTANGLE */}
                    <button
                        onClick={() =>
                            setActiveTool("rectangle")
                        }
                        className={`
            p-3
            rounded-lg
            transition
            ${activeTool === "rectangle"
                                ? "bg-violet-600"
                                : "bg-slate-800 hover:bg-violet-600"
                            }
        `}
                    >
                        ⬜
                    </button>

                    {/* CIRCLE */}
                    <button
                        onClick={() =>
                            setActiveTool("circle")
                        }
                        className={`
            p-3
            rounded-lg
            transition
            ${activeTool === "circle"
                                ? "bg-violet-600"
                                : "bg-slate-800 hover:bg-violet-600"
                            }
        `}
                    >
                        ⭕
                    </button>

                </div>

                {/* CANVAS */}
                <InfiniteCanvas activeTool={
                    activeTool} roomId={roomId} ref={canvasRef}
                />

                {/* RIGHT SIDEBAR */}
                <div className="w-72 bg-slate-900 border-l border-slate-800 p-4">

                    <div className="flex items-center justify-between mb-4">

                        <div className="flex items-center gap-2">

                            <Users
                                size={20}
                            />

                            <h2 className="font-semibold">
                                Participants
                            </h2>

                        </div>

                        <span className="bg-violet-600 px-2 py-1 rounded text-sm">

                            {
                                onlineUsers
                            }

                        </span>
                    </div>

                    <div className="space-y-3">

                        {participants.map(
                            (
                                user
                            ) => (

                                <div
                                    key={
                                        user.userId
                                    }
                                    className="bg-slate-800 p-3 rounded-lg flex items-center justify-between"
                                >

                                    <span>

                                        {user.username ||
                                            "Anonymous"}

                                        {String(
                                            user.userId
                                        ) ===
                                            String(
                                                ownerId
                                            ) && (

                                                <span className="ml-2">
                                                    👑
                                                </span>
                                            )}
                                    </span>

                                    <div className="flex items-center gap-2">

                                        <span className="text-green-400 text-sm">
                                            Online
                                        </span>

                                        {isOwner &&
                                            String(
                                                user.userId
                                            ) !==
                                            String(
                                                currentUser._id
                                            ) && (

                                                <button
                                                    className="
                    bg-red-500
                    hover:bg-red-600
                    px-2
                    py-1
                    rounded
                    text-xs
                "
                                                    onClick={() => {

                                                        socket.emit(
                                                            "kick-user",
                                                            {
                                                                roomId,

                                                                targetUserId:
                                                                    user.userId,

                                                                ownerId:
                                                                    currentUser._id,
                                                            }
                                                        );
                                                    }}
                                                >
                                                    Kick
                                                </button>
                                            )}
                                    </div>
                                </div>
                            )
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}