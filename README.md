#  Techie Picasso

Techie Picasso is a realtime collaborative infinite whiteboard platform where multiple users can draw together inside shared rooms.

The platform supports realtime collaborative drawing, room ownership, moderation controls, infinite canvas interactions, and CRDT-backed synchronization using Yjs.

---

#  Features

##  Realtime Collaboration
- Multiple users can draw simultaneously on the same canvas
- Live drawing synchronization using WebSockets
- Late joiners automatically receive existing canvas state
- Realtime room participant updates

---

##  Room System
- Create and join rooms using room IDs
- Maximum room capacity of 4 users
- Room ownership system
- Owner can:
  - Lock/unlock room
  - Kick participants
- Automatic owner absence handling with reconnect timer

---

##  Drawing Tools
- Pen Tool
- Eraser Tool
- Rectangle Tool
- Circle Tool

---

##  Infinite Canvas
- Canvas panning
- Zoom in / zoom out
- Infinite workspace interaction

---

##  Optimization
- Throttled websocket synchronization
- Reduced unnecessary realtime updates

---

##  CRDT Based Synchronization
- Yjs based collaborative state management
- Shared Y.Doc per room
- Shared Y.Array scene architecture
- CRDT-driven rendering pipeline

---

##  Export
- Save whiteboard as image

---

#  Tech Stack

## Frontend
- React
- Tailwind CSS
- Socket.IO Client
- HTML5 Canvas API
- Yjs

---

## Backend
- Node.js
- Express.js
- Socket.IO
- MongoDB
- JWT Authentication

---

## Realtime Communication
- WebSockets using Socket.IO
- CRDT synchronization using Yjs

---

#  System Architecture

The application follows a realtime collaborative architecture based on WebSockets and CRDT synchronization.

---

## High Level Architecture

```text
Frontend Canvas
       ↓
Drawing Tools
       ↓
Yjs Shared Scene State
       ↓
Socket.IO Synchronization
       ↓
Backend Room Management
       ↓
Other Connected Clients
```

---

#  Rendering Pipeline

The canvas uses a retained rendering architecture.

Instead of directly drawing permanently on canvas, drawing actions are stored inside a shared scene state.

## Rendering Flow

```text
User Action
    ↓
Y.Array (CRDT State)
    ↓
React Scene State
    ↓
renderScene()
    ↓
Canvas Rendering
```

This architecture makes:
- collaboration easier
- synchronization cleaner
- late joiner sync possible
- scene persistence manageable

---

#  Yjs Integration

The project uses Yjs for CRDT-based collaborative synchronization.

## Implemented Yjs Features
- Shared Y.Doc per room
- Shared Y.Array for scene storage
- CRDT-backed scene rendering
- Collaborative scene synchronization

## Yjs Scene Structure

```js
const yScene =
    ydoc.getArray("scene");
```

All drawing actions are stored inside this shared collaborative array.

---

#  Project Structure

```text
techie_picasso/
│
├── frontend/
│   │
│   ├── src/
│   │   ├── canvas/
│   │   │   ├── tools/
│   │   │   │   ├── PenTool.jsx
│   │   │   │   ├── EraserTool.jsx
│   │   │   │   ├── RectangleTool.jsx
│   │   │   │   └── CircleTool.jsx
│   │   │   │
│   │   │   ├── renderer/
│   │   │   │   └── renderScene.js
│   │   │   │
│   │   │   └── InfiniteCanvas.jsx
│   │   │
│   │   ├── pages/
│   │   │   └── RoomPage.jsx
│   │   │
│   │   └── services/
│   │       └── socket.js
│   │
│   └── package.json
│
├── backend/
│   │
│   ├── shared/
│   │   ├── sockets/
│   │   │   └── socketHandler.js
│   │   │
│   │   ├── routes/
│   │   ├── config/
│   │   └── yjs/
│   │       └── yjsStore.js
│   │
│   ├── server1.js
│   └── package.json
│
└── README.md
```

---

#  Authentication

The application supports:
- User registration
- User login
- JWT authentication
- Protected room access

Authentication routes use standard HTTP requests while realtime collaboration uses WebSockets.

---

#  Realtime Workflow

## Collaboration Flow

```text
User Draws
    ↓
Canvas Tool Generates Action
    ↓
Action Stored in Yjs Scene
    ↓
Socket Event Broadcast
    ↓
Other Clients Receive Action
    ↓
Shared Scene Updates
    ↓
Canvas Re-renders
```

---

# Throttling

To reduce excessive websocket communication, realtime drawing updates are throttled using lodash throttle.

This improves:
- performance
- bandwidth usage
- smoother UX
- reduced server load

---

#  Room Ownership System

Each room has a dedicated owner.

## Owner Privileges
- Kick users
- Lock/unlock room
- Manage session

## Owner Absence Handling
If the owner disconnects:
- reconnect timer starts
- ownership is preserved if they reconnect
- ownership transfers only after timeout

---

#  Setup Instructions

# 1. Clone Repository

```bash
git clone <repository-url>
```

---

# 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on:
```text
http://localhost:5173
```

---

# 3. Backend Setup

```bash
cd backend
npm install
npm run dev
```

Backend runs on:
```text
http://localhost:5001
```

---

#  Environment Variables

Create a `.env` file inside backend directory.

```env
PORT=5000

MONGO_URI=your_mongodb_connection

JWT_SECRET=your_secret_key
```

---

#  API Endpoints

## Authentication

### Register
```http
POST /api/auth/register
```

### Login
```http
POST /api/auth/login
```

---

## Room

### Create Room
```http
POST /api/room/create
```

### Join Room
```http
POST /api/room/join
```

---

#  Screenshots

## Login Interface

![alt text](image-1.png)

---

## Dashboard
![alt text](image-2.png)

---

## Drawing Arena
![alt text](image-3.png) 


---

#  Future Improvements

- Redis based distributed synchronization
- Multi-server scaling
- Cursor awareness system
- Pin / sticker support
- Hosted deployment
- Email verification
- Undo / Redo system

---

#  Demo



The demo video demonstrates:
- authentication
- room creation
- realtime collaboration
- infinite canvas
- ownership controls
- CRDT synchronization
- export functionality

---

#  Learning Outcomes

This project helped explore:
- realtime systems
- collaborative architectures
- CRDTs
- canvas rendering systems
- websocket communication
- modular frontend design
- state synchronization

---

#  Acknowledgements

- Yjs
- Socket.IO
- React
- MongoDB
- Express.js