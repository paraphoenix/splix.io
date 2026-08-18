import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());

const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const GRID_SIZE = 40;
const EMPTY = 0;

// Game State
let grid = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(EMPTY));
let players = {}; // socketId -> playerData

const COLORS = [
  { fill: "#2ed573", trail: "#7bed9f" },
  { fill: "#ff4757", trail: "#ff6b81" },
  { fill: "#1e90ff", trail: "#70a1ff" },
  { fill: "#ffa502", trail: "#eccc68" },
  { fill: "#9b59b6", trail: "#be2edd" }
];

let colorIndex = 0;

function getRandomPos() {
  return Math.floor(Math.random() * (GRID_SIZE - 10)) + 5;
}

function clearTerritory(numericId) {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (grid[r][c] === numericId) {
        grid[r][c] = EMPTY;
      }
    }
  }
}

function killPlayer(p) {
  p.alive = false;
  clearTerritory(p.id);
  io.to(p.socketId).emit("gameOver", { score: p.score });
}

function fillTerritory(p) {
  p.trail.forEach((pt) => { grid[pt.y][pt.x] = p.id; });

  let visited = Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(false));
  let queue = [];

  for (let i = 0; i < GRID_SIZE; i++) {
    queue.push({ x: i, y: 0 }, { x: i, y: GRID_SIZE - 1 }, { x: 0, y: i }, { x: GRID_SIZE - 1, y: i });
  }

  while (queue.length) {
    const { x, y } = queue.pop();
    if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) continue;
    if (visited[y][x] || grid[y][x] === p.id) continue;

    visited[y][x] = true;
    queue.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
  }

  let count = 0;
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      if (!visited[r][c]) grid[r][c] = p.id;
      if (grid[r][c] === p.id) count++;
    }
  }
  p.score = count;
}

io.on("connection", (socket) => {
  console.log(`Player connected: ${socket.id}`);

  const numericId = Math.floor(Math.random() * 200) + 1;
  const color = COLORS[colorIndex % COLORS.length];
  colorIndex++;

  const startX = getRandomPos();
  const startY = getRandomPos();

  // Create initial 3x3 territory
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      let gx = startX + c;
      let gy = startY + r;
      if (gx >= 0 && gx < GRID_SIZE && gy >= 0 && gy < GRID_SIZE) {
        grid[gy][gx] = numericId;
      }
    }
  }

  players[socket.id] = {
    id: numericId,
    socketId: socket.id,
    x: startX,
    y: startY,
    dx: 0,
    dy: 0,
    nextDx: 0,
    nextDy: 0,
    trail: [],
    alive: true,
    color: color.fill,
    trailColor: color.trail,
    score: 9
  };

  socket.emit("init", { id: socket.id, numericId, gridSize: GRID_SIZE });

  socket.on("input", (dir) => {
    const p = players[socket.id];
    if (!p || !p.alive) return;

    if (dir === "UP" && p.dy !== 1) { p.nextDx = 0; p.nextDy = -1; }
    if (dir === "DOWN" && p.dy !== -1) { p.nextDx = 0; p.nextDy = 1; }
    if (dir === "LEFT" && p.dx !== 1) { p.nextDx = -1; p.nextDy = 0; }
    if (dir === "RIGHT" && p.dx !== -1) { p.nextDx = 1; p.nextDy = 0; }
  });

  socket.on("disconnect", () => {
    console.log(`Player disconnected: ${socket.id}`);
    const p = players[socket.id];
    if (p) {
      clearTerritory(p.id);
      delete players[socket.id];
    }
  });
});

// Server Game Loop (120ms tick rate)
setInterval(() => {
  Object.values(players).forEach((p) => {
    if (!p.alive) return;

    p.dx = p.nextDx;
    p.dy = p.nextDy;

    if (p.dx === 0 && p.dy === 0) return;

    const nextX = p.x + p.dx;
    const nextY = p.y + p.dy;

    // Wall hit
    if (nextX < 0 || nextX >= GRID_SIZE || nextY < 0 || nextY >= GRID_SIZE) {
      killPlayer(p);
      return;
    }

    // Own trail hit
    if (p.trail.some((pt) => pt.x === nextX && pt.y === nextY)) {
      killPlayer(p);
      return;
    }

    // Opponent trail hit
    Object.values(players).forEach((other) => {
      if (other.socketId !== p.socketId && other.alive) {
        if (other.trail.some((pt) => pt.x === nextX && pt.y === nextY)) {
          killPlayer(other);
        }
      }
    });

    p.x = nextX;
    p.y = nextY;

    if (grid[p.y][p.x] !== p.id) {
      p.trail.push({ x: p.x, y: p.y });
    } else if (p.trail.length > 0) {
      p.trail.push({ x: p.x, y: p.y });
      fillTerritory(p);
      p.trail = [];
    }
  });

  io.emit("gameState", { grid, players });
}, 120);

// Bound explicitly to '0.0.0.0' for Tailscale / LAN access
const PORT = 4000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`Splix server running on port ${PORT} (listening on 0.0.0.0)`);
});