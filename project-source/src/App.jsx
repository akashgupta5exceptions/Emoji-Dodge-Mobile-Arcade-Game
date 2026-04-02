import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

const EMOJIS = ["😈", "💥", "😵‍💫", "👾", "🤖", "🧨", "🪐", "💣", "⚡️", "🔥"];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function App() {
  const [phase, setPhase] = useState("home"); // home | playing | gameover
  const [score, setScore] = useState(0);
  const [playerX, setPlayerX] = useState(0.5);
  const [arenaSize, setArenaSize] = useState({ width: 0, height: 0 });
  const [, setTick] = useState(0);

  const arenaRef = useRef(null);
  const obstaclesRef = useRef([]);
  const lastTimeRef = useRef(0);
  const spawnTimerRef = useRef(0);
  const gameTimeRef = useRef(0);
  const pointerDownRef = useRef(false);

  const playerSize = 52;
  const obstacleSize = 44;

  useEffect(() => {
    const arena = arenaRef.current;
    if (!arena) return;

    const observer = new ResizeObserver(() => {
      const rect = arena.getBoundingClientRect();
      setArenaSize({ width: rect.width, height: rect.height });
    });

    observer.observe(arena);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;

    let animationFrame = 0;
    const loop = (time) => {
      if (!lastTimeRef.current) lastTimeRef.current = time;
      const dt = Math.min(40, time - lastTimeRef.current) / 1000;
      lastTimeRef.current = time;

      gameTimeRef.current += dt;
      setScore(Math.floor(gameTimeRef.current * 10));

      const difficulty = 1 + gameTimeRef.current / 12;
      const fallSpeed = 160 * difficulty;
      const spawnRate = Math.max(0.3, 1.1 - gameTimeRef.current / 20);

      spawnTimerRef.current += dt;
      if (spawnTimerRef.current >= spawnRate) {
        spawnTimerRef.current = 0;
        spawnObstacle();
      }

      updateObstacles(dt, fallSpeed);
      if (checkCollision()) {
        endGame();
        return;
      }

      setTick((value) => value + 1);
      animationFrame = requestAnimationFrame(loop);
    };

    animationFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrame);
  }, [phase, arenaSize.width, arenaSize.height, playerX]);

  useEffect(() => {
    const handleKey = (event) => {
      if (phase !== "playing") return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

      const step = 0.08;
      setPlayerX((value) =>
        clamp(value + (event.key === "ArrowLeft" ? -step : step), 0, 1)
      );
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [phase]);

  const spawnObstacle = () => {
    if (arenaSize.width === 0) return;
    const x = Math.random() * (arenaSize.width - obstacleSize) + obstacleSize / 2;
    const emoji = EMOJIS[Math.floor(Math.random() * EMOJIS.length)];

    obstaclesRef.current.push({
      id: `${Date.now()}-${Math.random()}`,
      x,
      y: -obstacleSize,
      emoji,
    });
  };

  const updateObstacles = (dt, speed) => {
    obstaclesRef.current = obstaclesRef.current
      .map((obstacle) => ({
        ...obstacle,
        y: obstacle.y + speed * dt,
      }))
      .filter((obstacle) => obstacle.y < arenaSize.height + obstacleSize * 2);
  };

  const checkCollision = () => {
    const playerCenterX = playerX * arenaSize.width;
    const playerY = arenaSize.height - playerSize - 24;

    return obstaclesRef.current.some((obstacle) => {
      const dx = Math.abs(obstacle.x - playerCenterX);
      const dy = Math.abs(obstacle.y - playerY);
      return dx < (playerSize + obstacleSize) * 0.45 && dy < (playerSize + obstacleSize) * 0.45;
    });
  };

  const startGame = () => {
    obstaclesRef.current = [];
    setScore(0);
    gameTimeRef.current = 0;
    spawnTimerRef.current = 0;
    lastTimeRef.current = 0;
    setPlayerX(0.5);
    setPhase("playing");
  };

  const endGame = () => {
    setPhase("gameover");
  };

  const handlePointerDown = (event) => {
    if (phase !== "playing") return;
    pointerDownRef.current = true;
    updatePlayerFromEvent(event);
  };

  const handlePointerMove = (event) => {
    if (!pointerDownRef.current) return;
    updatePlayerFromEvent(event);
  };

  const handlePointerUp = () => {
    pointerDownRef.current = false;
  };

  const updatePlayerFromEvent = (event) => {
    if (!arenaRef.current) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const relativeX = (event.clientX - rect.left) / rect.width;
    setPlayerX(clamp(relativeX, 0, 1));
  };

  const playerStyle = useMemo(() => {
    const left = playerX * arenaSize.width - playerSize / 2;
    return {
      transform: `translate3d(${left}px, 0, 0)`,
      width: playerSize,
      height: playerSize,
    };
  }, [playerX, arenaSize.width]);

  return (
    <div className="app">
      <div className="shell">
        <header className="hero">
          <div>
            <p className="eyebrow">AI-Assisted Challenge</p>
            <h1>Emoji Dodge</h1>
            <p className="subtitle">Dodge the chaos. Survive the emoji storm.</p>
          </div>
          <div className="score-panel">
            <span className="label">Score</span>
            <span className="value">{score}</span>
          </div>
        </header>

        <main
          ref={arenaRef}
          className={`arena phase-${phase}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        >
          {phase !== "playing" && (
            <div className="overlay">
              {phase === "home" && (
                <div className="card">
                  <h2>Ready?</h2>
                  <p>Move the hero across the bottom to avoid the falling emojis.</p>
                  <button type="button" onClick={startGame}>
                    Start Game
                  </button>
                </div>
              )}
              {phase === "gameover" && (
                <div className="card">
                  <h2>Game Over</h2>
                  <p>Final Score: {score}</p>
                  <button type="button" onClick={startGame}>
                    Play Again
                  </button>
                </div>
              )}
            </div>
          )}

          {phase === "playing" && (
            <div className="hint">Drag anywhere to move. Arrow keys work too.</div>
          )}

          <div className="player" style={playerStyle}>
            🙂
          </div>

          {obstaclesRef.current.map((obstacle) => (
            <div
              key={obstacle.id}
              className="obstacle"
              style={{
                transform: `translate3d(${obstacle.x - obstacleSize / 2}px, ${obstacle.y}px, 0)`,
                width: obstacleSize,
                height: obstacleSize,
              }}
            >
              {obstacle.emoji}
            </div>
          ))}
        </main>

        <footer className="footer">
          <div>
            <strong>Tip:</strong> The longer you survive, the faster emojis fall.
          </div>
        </footer>
      </div>
    </div>
  );
}
