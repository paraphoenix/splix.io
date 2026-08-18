import React, { useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";

const CELL_SIZE = 15;
const MINIMAP_SIZE = 120; // Width & height of the minimap in pixels

export default function SplixCanvas() {
  const canvasRef = useRef(null);

  // Game state stored in refs for direct access inside requestAnimationFrame
  const gameStateRef = useRef({ grid: [], players: {} });
  const mySocketIdRef = useRef(null);

  // React state for HUD / Overlay elements
  const [myId, setMyId] = useState(null);
  const [playerList, setPlayerList] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [finalScore, setFinalScore] = useState(0);

  useEffect(() => {
    // Dynamically connect to port 4000 on whatever host/IP opened the page (works for localhost, Tailscale, or LAN)
    const serverHost = window.location.hostname || "localhost";
    const socket = io(`http://${serverHost}:4000`);

    // Receive initialization data from server
    socket.on("init", (data) => {
      mySocketIdRef.current = data.id;
      setMyId(data.id);
      setIsGameOver(false);
    });

    // Receive global game state ticks
    socket.on("gameState", (data) => {
      gameStateRef.current = data;

      // Update player list for the leaderboard (sorted by score descending)
      const sortedPlayers = Object.values(data.players || {})
        .filter((p) => p.alive)
        .sort((a, b) => b.score - a.score);

      setPlayerList(sortedPlayers);
    });

    // Handle game over
    socket.on("gameOver", (data) => {
      setIsGameOver(true);
      setFinalScore(data.score || 0);
    });

    // Keyboard controls listener
    const handleKeyDown = (e) => {
      let dir = null;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") dir = "UP";
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") dir = "DOWN";
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") dir = "LEFT";
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") dir = "RIGHT";

      if (dir) {
        socket.emit("input", dir);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    // Canvas Render Loop
    let animationFrameId;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext("2d");

      const { grid, players } = gameStateRef.current;
      const gridHeight = grid ? grid.length : 40;
      const gridWidth = grid && grid[0] ? grid[0].length : 40;

      // Clear Canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // --- MAIN BOARD ---
      // Background Grid
      ctx.fillStyle = "#1e1e24";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = "#2a2a32";
      ctx.lineWidth = 1;
      for (let r = 0; r <= gridHeight; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * CELL_SIZE);
        ctx.lineTo(gridWidth * CELL_SIZE, r * CELL_SIZE);
        ctx.stroke();
      }
      for (let c = 0; c <= gridWidth; c++) {
        ctx.beginPath();
        ctx.moveTo(c * CELL_SIZE, 0);
        ctx.lineTo(c * CELL_SIZE, gridHeight * CELL_SIZE);
        ctx.stroke();
      }

      // Map numeric territory IDs to player colors
      const colorMap = {};
      Object.values(players || {}).forEach((p) => {
        colorMap[p.id] = { fill: p.color, trail: p.trailColor };
      });

      // Draw Territory Blocks
      if (grid) {
        for (let r = 0; r < gridHeight; r++) {
          for (let c = 0; c < gridWidth; c++) {
            const cellVal = grid[r][c];
            if (cellVal !== 0 && colorMap[cellVal]) {
              ctx.fillStyle = colorMap[cellVal].fill;
              ctx.fillRect(c * CELL_SIZE, r * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            }
          }
        }
      }

      // Draw Player Trails & Heads
      Object.values(players || {}).forEach((p) => {
        if (!p.alive) return;

        // Active Trail
        ctx.fillStyle = p.trailColor || "#ffffff";
        p.trail.forEach((pt) => {
          ctx.fillRect(pt.x * CELL_SIZE, pt.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        });

        // Player Head
        ctx.fillStyle = p.color || "#ffffff";
        ctx.fillRect(p.x * CELL_SIZE, p.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);

        // Highlight player head border
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x * CELL_SIZE, p.y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      });

      // --- MINIMAP ---
      const miniCellWidth = MINIMAP_SIZE / gridWidth;
      const miniCellHeight = MINIMAP_SIZE / gridHeight;
      const miniX = canvas.width - MINIMAP_SIZE - 10;
      const miniY = canvas.height - MINIMAP_SIZE - 10;

      // Minimap Background & Border
      ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
      ctx.fillRect(miniX, miniY, MINIMAP_SIZE, MINIMAP_SIZE);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
      ctx.lineWidth = 2;
      ctx.strokeRect(miniX, miniY, MINIMAP_SIZE, MINIMAP_SIZE);

      // Minimap Territories
      if (grid) {
        for (let r = 0; r < gridHeight; r++) {
          for (let c = 0; c < gridWidth; c++) {
            const cellVal = grid[r][c];
            if (cellVal !== 0 && colorMap[cellVal]) {
              ctx.fillStyle = colorMap[cellVal].fill;
              ctx.fillRect(
                miniX + c * miniCellWidth,
                miniY + r * miniCellHeight,
                miniCellWidth,
                miniCellHeight
              );
            }
          }
        }
      }

      // Minimap Player Dots
      Object.values(players || {}).forEach((p) => {
        if (!p.alive) return;
        ctx.fillStyle = p.socketId === mySocketIdRef.current ? "#ffffff" : p.color;
        const dotSize = p.socketId === mySocketIdRef.current ? 4 : 3;
        ctx.fillRect(
          miniX + p.x * miniCellWidth - dotSize / 2,
          miniY + p.y * miniCellHeight - dotSize / 2,
          dotSize,
          dotSize
        );
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    // Cleanup on unmount
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      cancelAnimationFrame(animationFrameId);
      socket.disconnect();
    };
  }, []);

  return (
    <div style={{ display: "flex", justifyContent: "center", gap: "20px", padding: "20px", fontFamily: "sans-serif" }}>
      {/* Game Canvas Container */}
      <div style={{ position: "relative" }}>
        <canvas
          ref={canvasRef}
          width={600}
          height={600}
          style={{ border: "2px solid #fff", borderRadius: "4px", backgroundColor: "#1e1e24" }}
        />

        {/* Game Over Screen Overlay */}
        {isGameOver && (
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: "100%",
              backgroundColor: "rgba(0, 0, 0, 0.85)",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff"
            }}
          >
            <h1 style={{ fontSize: "36px", marginBottom: "10px", color: "#ff4757" }}>GAME OVER</h1>
            <p style={{ fontSize: "20px", marginBottom: "20px" }}>Final Score: {finalScore} blocks</p>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: "10px 20px",
                fontSize: "16px",
                fontWeight: "bold",
                backgroundColor: "#2ed573",
                color: "#fff",
                border: "none",
                borderRadius: "5px",
                cursor: "pointer"
              }}
            >
              Play Again
            </button>
          </div>
        )}
      </div>

      {/* Leaderboard Panel */}
      <div
        style={{
          width: "220px",
          backgroundColor: "#1e1e24",
          border: "2px solid #fff",
          borderRadius: "4px",
          padding: "15px",
          color: "#fff",
          height: "570px"
        }}
      >
        <h2 style={{ fontSize: "18px", marginTop: 0, marginBottom: "15px", textAlign: "center", borderBottom: "1px solid #444", paddingBottom: "10px" }}>
          Leaderboard
        </h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {playerList.map((p, index) => {
            const isMe = p.socketId === myId;
            return (
              <div
                key={p.socketId}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "6px 10px",
                  borderRadius: "4px",
                  backgroundColor: isMe ? "rgba(255, 255, 255, 0.15)" : "transparent",
                  borderLeft: `5px solid ${p.color}`
                }}
              >
                <span style={{ fontWeight: isMe ? "bold" : "normal" }}>
                  #{index + 1} {isMe ? "You" : `Player ${p.id}`}
                </span>
                <span style={{ fontWeight: "bold" }}>{p.score}</span>
              </div>
            );
          })}
          {playerList.length === 0 && (
            <p style={{ textAlign: "center", color: "#888", fontSize: "14px" }}>No players online</p>
          )}
        </div>
      </div>
    </div>
  );
}