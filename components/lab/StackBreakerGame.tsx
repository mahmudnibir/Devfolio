import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { X, RotateCcw, Play, Gamepad2, Trophy } from 'lucide-react';
import { DataContext } from '../../contexts/DataContext';
import { useLab } from '../../contexts/LabContext';
import { useSound } from '../../contexts/SoundContext';

const CANVAS_W = 560;
const CANVAS_H = 380;
const PADDLE_W = 92;
const PADDLE_H = 12;
const BALL_R = 7;
const ROWS = 4;
const COLS = 5;
const BRICK_GAP = 8;
const BRICK_PAD_X = 20;
const BRICK_TOP = 46;
const BRICK_H = 26;
const BRICK_W = Math.floor((CANVAS_W - BRICK_PAD_X * 2 - BRICK_GAP * (COLS - 1)) / COLS);
const HIGH_SCORE_KEY = 'nibir-arcade-highscore-v1';

const ROW_COLORS = ['#f59e0b', '#2a8c62', '#38bdf8', '#fb7185'];

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  alive: boolean;
  label: string;
  color: string;
}

const StackBreakerGame: React.FC = () => {
  const { arcadeOpen, closeArcade } = useLab();
  const { data } = useContext(DataContext);
  const { play, unlock } = useSound();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [phase, setPhase] = useState<'ready' | 'playing' | 'won' | 'gameover'>('ready');
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [level, setLevel] = useState(1);

  const stateRef = useRef({
    paddleX: (CANVAS_W - PADDLE_W) / 2,
    ballX: CANVAS_W / 2,
    ballY: CANVAS_H - 54,
    dx: 3.4,
    dy: -3.8,
    bricks: [] as Brick[],
    score: 0,
    lives: 3,
    level: 1,
    phase: 'ready' as 'ready' | 'playing' | 'won' | 'gameover',
    keys: { left: false, right: false },
  });

  // Collect real skill/tech labels from the portfolio for bricks
  const labels = useMemo(() => {
    const unique = Array.from(
      new Set([
        ...data.skills.map((s) => s.name),
        ...data.projects.flatMap((p) => p.tags),
        'React',
        'Node.js',
        'TypeScript',
        'AWS',
        'MongoDB',
        'Docker',
      ])
    ).filter((s) => s.length <= 12);
    return unique.length >= ROWS * COLS
      ? unique
      : [...unique, 'CSS', 'HTML', 'REST', 'SQL', 'Vite', 'Git', 'Jest', 'GraphQL'];
  }, [data]);

  const buildBricks = () => {
    const list: Brick[] = [];
    let idx = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        list.push({
          x: BRICK_PAD_X + c * (BRICK_W + BRICK_GAP),
          y: BRICK_TOP + r * (BRICK_H + BRICK_GAP),
          w: BRICK_W,
          h: BRICK_H,
          alive: true,
          label: labels[idx % labels.length],
          color: ROW_COLORS[r % ROW_COLORS.length],
        });
        idx++;
      }
    }
    return list;
  };

  useEffect(() => {
    try {
      const saved = Number(window.localStorage.getItem(HIGH_SCORE_KEY) || '0');
      if (Number.isFinite(saved) && saved > 0) setBestScore(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const saveHighScore = (val: number) => {
    setBestScore((prev) => {
      if (val <= prev) return prev;
      try {
        window.localStorage.setItem(HIGH_SCORE_KEY, String(val));
      } catch {
        // ignore storage errors
      }
      return val;
    });
  };

  const resetGame = (startImmediately = false, nextLevel = 1, carryScore = 0) => {
    const speedBoost = 1 + (nextLevel - 1) * 0.14;
    const s = stateRef.current;
    s.paddleX = (CANVAS_W - PADDLE_W) / 2;
    s.ballX = CANVAS_W / 2;
    s.ballY = CANVAS_H - 54;
    s.dx = (Math.random() > 0.5 ? 1 : -1) * 3.4 * speedBoost;
    s.dy = -3.8 * speedBoost;
    s.bricks = buildBricks();
    s.score = carryScore;
    s.lives = nextLevel === 1 ? 3 : Math.min(3, s.lives + 1);
    s.level = nextLevel;
    s.phase = startImmediately ? 'playing' : 'ready';

    setScore(s.score);
    setLives(s.lives);
    setLevel(s.level);
    setPhase(s.phase);
  };

  // Initialize bricks whenever modal opens
  useEffect(() => {
    if (!arcadeOpen) return;
    resetGame(false, 1, 0);
  }, [arcadeOpen]);

  // Main animation loop + keyboard handlers
  useEffect(() => {
    if (!arcadeOpen) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        stateRef.current.keys.left = true;
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        stateRef.current.keys.right = true;
      } else if (e.key === ' ' && stateRef.current.phase === 'ready') {
        e.preventDefault();
        play('switch');
        stateRef.current.phase = 'playing';
        setPhase('playing');
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') {
        stateRef.current.keys.left = false;
      } else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') {
        stateRef.current.keys.right = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let rafId = 0;

    const draw = () => {
      const s = stateRef.current;

      // Update paddle from keyboard
      const paddleSpeed = 7;
      if (s.keys.left) s.paddleX = Math.max(8, s.paddleX - paddleSpeed);
      if (s.keys.right) s.paddleX = Math.min(CANVAS_W - PADDLE_W - 8, s.paddleX + paddleSpeed);

      if (s.phase === 'ready') {
        s.ballX = s.paddleX + PADDLE_W / 2;
        s.ballY = CANVAS_H - 36;
      } else if (s.phase === 'playing') {
        s.ballX += s.dx;
        s.ballY += s.dy;

        // Wall bounces
        if (s.ballX - BALL_R <= 0) {
          s.ballX = BALL_R;
          s.dx = Math.abs(s.dx);
        } else if (s.ballX + BALL_R >= CANVAS_W) {
          s.ballX = CANVAS_W - BALL_R;
          s.dx = -Math.abs(s.dx);
        }
        if (s.ballY - BALL_R <= 0) {
          s.ballY = BALL_R;
          s.dy = Math.abs(s.dy);
        }

        // Paddle collision
        const paddleY = CANVAS_H - 28;
        if (
          s.dy > 0 &&
          s.ballY + BALL_R >= paddleY &&
          s.ballY - BALL_R <= paddleY + PADDLE_H &&
          s.ballX >= s.paddleX - 4 &&
          s.ballX <= s.paddleX + PADDLE_W + 4
        ) {
          const hitOffset = (s.ballX - (s.paddleX + PADDLE_W / 2)) / (PADDLE_W / 2);
          const speed = Math.hypot(s.dx, s.dy);
          const angle = hitOffset * (Math.PI / 3);
          s.dx = Math.sin(angle) * speed;
          s.dy = -Math.abs(Math.cos(angle) * speed);
          s.ballY = paddleY - BALL_R;
          play('click');
        }

        // Brick collisions
        for (let i = 0; i < s.bricks.length; i++) {
          const b = s.bricks[i];
          if (!b.alive) continue;
          if (
            s.ballX + BALL_R >= b.x &&
            s.ballX - BALL_R <= b.x + b.w &&
            s.ballY + BALL_R >= b.y &&
            s.ballY - BALL_R <= b.y + b.h
          ) {
            b.alive = false;
            s.dy = -s.dy;
            s.score += 25;
            setScore(s.score);
            saveHighScore(s.score);
            play('drop');
            if (s.score >= 250) {
              unlock('arcade');
            }
            break;
          }
        }

        // Check stage cleared
        if (s.bricks.every((b) => !b.alive)) {
          s.phase = 'won';
          setPhase('won');
          unlock('arcade');
          play('unlock');
        }

        // Bottom miss
        if (s.ballY - BALL_R > CANVAS_H) {
          s.lives -= 1;
          setLives(s.lives);
          if (s.lives <= 0) {
            s.phase = 'gameover';
            setPhase('gameover');
            play('switch');
          } else {
            s.phase = 'ready';
            setPhase('ready');
            const speedBoost = 1 + (s.level - 1) * 0.14;
            s.dx = (Math.random() > 0.5 ? 1 : -1) * 3.4 * speedBoost;
            s.dy = -3.8 * speedBoost;
          }
        }
      }

      // Render crisp 16-bit background grid
      ctx.fillStyle = '#141122';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.strokeStyle = 'rgba(245, 158, 11, 0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < CANVAS_W; gx += 20) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, CANVAS_H);
        ctx.stroke();
      }
      for (let gy = 0; gy < CANVAS_H; gy += 20) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(CANVAS_W, gy);
        ctx.stroke();
      }

      // Bricks with real tech-stack labels
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold 10px "JetBrains Mono", monospace';
      for (let i = 0; i < s.bricks.length; i++) {
        const b = s.bricks[i];
        if (!b.alive) continue;
        // Hard pixel shadow
        ctx.fillStyle = '#090710';
        ctx.fillRect(b.x + 3, b.y + 3, b.w, b.h);
        // Brick fill
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x, b.y, b.w, b.h);
        // Top highlight edge
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fillRect(b.x, b.y, b.w, 3);
        // Border
        ctx.strokeStyle = '#141122';
        ctx.lineWidth = 2;
        ctx.strokeRect(b.x, b.y, b.w, b.h);
        // Label
        ctx.fillStyle = '#141122';
        ctx.fillText(b.label.slice(0, 10), b.x + b.w / 2, b.y + b.h / 2 + 1);
      }

      // Paddle
      const paddleY = CANVAS_H - 28;
      ctx.fillStyle = '#090710';
      ctx.fillRect(s.paddleX + 3, paddleY + 3, PADDLE_W, PADDLE_H);
      ctx.fillStyle = '#faf4e6';
      ctx.fillRect(s.paddleX, paddleY, PADDLE_W, PADDLE_H);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(s.paddleX + 10, paddleY + 2, PADDLE_W - 20, PADDLE_H - 4);

      // Ball (square pixel ball)
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(s.ballX - BALL_R, s.ballY - BALL_R, BALL_R * 2, BALL_R * 2);
      ctx.strokeStyle = '#141122';
      ctx.lineWidth = 2;
      ctx.strokeRect(s.ballX - BALL_R, s.ballY - BALL_R, BALL_R * 2, BALL_R * 2);

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [arcadeOpen, play, unlock]);

  const movePaddleToClientX = (clientX: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_W / rect.width;
    const x = (clientX - rect.left) * scaleX - PADDLE_W / 2;
    stateRef.current.paddleX = Math.max(8, Math.min(CANVAS_W - PADDLE_W - 8, x));
  };

  if (!arcadeOpen) return null;

  return (
    <div
      data-lab-ui="true"
      data-xray-ui="true"
      className="fixed inset-0 z-[82] flex items-center justify-center p-3 sm:p-6 bg-stone-950/80 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Stack Breaker Cartridge Mini-Game"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          play('click');
          closeArcade();
        }
      }}
    >
      <div
        data-lab-popover="true"
        className="w-full max-w-[608px] rounded-xl bg-stone-950 border-2 border-amber-400 p-4 text-stone-100"
        style={{ boxShadow: '6px 6px 0px #090710' }}
      >
        {/* Cartridge Header */}
        <div className="flex items-center justify-between gap-3 pb-3 mb-3 border-b border-stone-800">
          <div className="flex items-center gap-2 min-w-0">
            <Gamepad2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-sm font-bold text-white whitespace-nowrap">
              Stack Breaker
            </span>
            <span className="font-xray-mono text-[10px] px-1.5 py-0.5 bg-stone-800 border border-stone-700 text-amber-300 whitespace-nowrap">
              LVL {level}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-xray-mono text-xs text-stone-300 tabular-nums whitespace-nowrap">
              Score <strong className="text-amber-400">{score}</strong>
            </span>
            <span className="hidden sm:inline-flex items-center gap-1 font-xray-mono text-xs text-stone-400 tabular-nums whitespace-nowrap">
              <Trophy className="w-3 h-3 text-amber-400" />
              {bestScore}
            </span>
            <button
              type="button"
              data-lab-control="true"
              data-xray-control="true"
              onClick={() => {
                play('click');
                closeArcade();
              }}
              aria-label="Close Stack Breaker"
              className="w-8 h-8 inline-flex items-center justify-center rounded-md border border-stone-700 text-stone-300 hover:text-white hover:bg-stone-800 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Playable Canvas */}
        <div className="relative w-full border-2 border-stone-700 bg-[#141122] overflow-hidden">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className="w-full h-auto block cursor-none touch-none"
            onMouseMove={(e) => movePaddleToClientX(e.clientX)}
            onTouchMove={(e) => {
              if (e.touches[0]) movePaddleToClientX(e.touches[0].clientX);
            }}
            onClick={() => {
              if (stateRef.current.phase === 'ready') {
                play('switch');
                stateRef.current.phase = 'playing';
                setPhase('playing');
              }
            }}
          />

          {phase === 'ready' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/55 text-center p-4">
              <p className="font-xray-mono text-xs text-amber-300 mb-3">
                Break every tech stack brick
              </p>
              <button
                type="button"
                data-lab-control="true"
                data-xray-control="true"
                onClick={() => {
                  play('switch');
                  stateRef.current.phase = 'playing';
                  setPhase('playing');
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-stone-950 border-2 border-stone-950 text-xs font-bold whitespace-nowrap active:scale-[0.98]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Cartridge</span>
              </button>
              <p className="font-xray-mono text-[10px] text-stone-300 mt-3">
                Move with Mouse, Touch, or ← → · Press Space to launch
              </p>
            </div>
          )}

          {phase === 'won' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/75 text-center p-4">
              <div className="font-xray-mono text-xs text-emerald-400 mb-1">Stage Cleared!</div>
              <div className="text-xl font-bold text-white mb-4">Score: {score}</div>
              <button
                type="button"
                data-lab-control="true"
                data-xray-control="true"
                onClick={() => {
                  play('switch');
                  resetGame(true, level + 1, score);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-400 hover:bg-emerald-300 text-stone-950 border-2 border-stone-950 text-xs font-bold whitespace-nowrap active:scale-[0.98]"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Next Level</span>
              </button>
            </div>
          )}

          {phase === 'gameover' && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-stone-950/80 text-center p-4">
              <div className="font-xray-mono text-xs text-amber-400 mb-1">Game Over</div>
              <div className="text-xl font-bold text-white mb-4">Final Score: {score}</div>
              <button
                type="button"
                data-lab-control="true"
                data-xray-control="true"
                onClick={() => {
                  play('switch');
                  resetGame(true, 1, 0);
                }}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-300 text-stone-950 border-2 border-stone-950 text-xs font-bold whitespace-nowrap active:scale-[0.98]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Play Again</span>
              </button>
            </div>
          )}
        </div>

        {/* Footer Strip */}
        <div className="mt-3 flex items-center justify-between text-[11px] font-xray-mono text-stone-400">
          <span>
            Lives:{' '}
            <span className="text-amber-400 tracking-widest">
              {'■'.repeat(lives)}
              {'□'.repeat(Math.max(0, 3 - lives))}
            </span>
          </span>
          <button
            type="button"
            data-lab-control="true"
            data-xray-control="true"
            onClick={() => {
              play('click');
              resetGame(false, 1, 0);
            }}
            className="inline-flex items-center gap-1.5 text-stone-300 hover:text-amber-300 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StackBreakerGame;
