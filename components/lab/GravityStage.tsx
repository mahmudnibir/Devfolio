import React, { useEffect, useRef, useState, useCallback } from 'react';
import Matter from 'matter-js';
import { ArrowDown, ArrowUp, RotateCcw, Orbit, Shuffle } from 'lucide-react';
import { useLab, GravityMode } from '../../contexts/LabContext';

interface TrackedBody {
  body: Matter.Body;
  cloneEl: HTMLDivElement;
  sourceEl: HTMLElement;
  originX: number;
  originY: number;
  width: number;
  height: number;
}

const MAX_BODIES = 32;

const CANDIDATE_SELECTORS = [
  'header a',
  '#hero h1',
  '#hero h2',
  '#hero h3',
  '#hero p',
  '#hero a',
  '#hero .rounded-full.border-2',
  '#about p',
  '#about img',
  '#about .border-dashed',
  '[data-xray-component="ProjectCard"]',
  '#projects .max-w-3xl',
  '#projects button',
  '#experience .mb-10',
  '#skills .rounded-full',
  '#testimonials .rounded-lg',
  '#blog article',
  '#blog button',
  '#contact form',
  '#contact a',
  'footer a',
  'footer p',
].join(', ');

function collectVisibleCandidates(): HTMLElement[] {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const raw = Array.from(document.querySelectorAll<HTMLElement>(CANDIDATE_SELECTORS));

  const filtered = raw.filter((el) => {
    if (el.closest('[data-lab-ui="true"]') || el.closest('[data-xray-ui="true"]')) return false;
    if (el.offsetParent === null) return false;

    const rect = el.getBoundingClientRect();
    if (rect.width < 32 || rect.height < 22) return false;
    if (rect.width > vw * 0.92 || rect.height > vh * 0.72) return false;
    // Must be meaningfully inside the current viewport
    if (rect.bottom < 12 || rect.top > vh - 12 || rect.right < 12 || rect.left > vw - 12) return false;
    return true;
  });

  // Avoid selecting both a parent and its nested children
  const picked: HTMLElement[] = [];
  for (const el of filtered) {
    const insidePicked = picked.some((p) => p.contains(el));
    const containsPicked = picked.some((p) => el.contains(p));
    if (insidePicked) continue;
    if (containsPicked) continue;
    picked.push(el);
    if (picked.length >= MAX_BODIES) break;
  }

  return picked;
}

const GravityStage: React.FC = () => {
  const { gravityActive, gravityMode, shakeTick, stopGravity, setGravityMode, triggerShake } = useLab();

  const [isRendered, setIsRendered] = useState(false);
  const [bodyCount, setBodyCount] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<Matter.Engine | null>(null);
  const itemsRef = useRef<TrackedBody[]>([]);
  const rafRef = useRef<number | null>(null);
  const restoringRef = useRef(false);
  const restoreTimerRef = useRef<number | null>(null);
  const dragRef = useRef<{
    body: Matter.Body | null;
    constraint: Matter.Constraint | null;
    lastX: number;
    lastY: number;
    lastTime: number;
    vx: number;
    vy: number;
  }>({ body: null, constraint: null, lastX: 0, lastY: 0, lastTime: 0, vx: 0, vy: 0 });

  // Cleanup physics engine & ghost sources completely
  const cleanupStage = useCallback(() => {
    if (restoreTimerRef.current !== null) {
      window.clearTimeout(restoreTimerRef.current);
      restoreTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    itemsRef.current.forEach(({ sourceEl, cloneEl }) => {
      sourceEl.classList.remove('gravity-ghost-source');
      cloneEl.remove();
    });
    itemsRef.current = [];

    if (engineRef.current) {
      Matter.World.clear(engineRef.current.world, false);
      Matter.Engine.clear(engineRef.current);
      engineRef.current = null;
    }

    document.body.style.overflow = '';
    restoringRef.current = false;
    setBodyCount(0);
    setIsRendered(false);
  }, []);

  // Mount & start Matter.js physics when gravityActive turns ON; smoothly restore when OFF
  useEffect(() => {
    if (gravityActive) {
      if (restoreTimerRef.current !== null) {
        window.clearTimeout(restoreTimerRef.current);
        restoreTimerRef.current = null;
      }
      restoringRef.current = false;
      setIsRendered(true);
      return;
    }

    if (isRendered && !restoringRef.current) {
      restoringRef.current = true;
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      itemsRef.current.forEach(({ cloneEl, originX, originY }) => {
        cloneEl.style.transition = 'transform 420ms cubic-bezier(0.16, 1, 0.3, 1)';
        cloneEl.style.transform = `translate3d(${originX}px, ${originY}px, 0) rotate(0deg)`;
      });
      restoreTimerRef.current = window.setTimeout(() => {
        cleanupStage();
      }, 450);
    }
  }, [gravityActive, isRendered, cleanupStage]);

  // Initialize engine once stage div is mounted
  useEffect(() => {
    if (!gravityActive || !isRendered || !stageRef.current || engineRef.current) return;

    const stage = stageRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const candidates = collectVisibleCandidates();

    if (candidates.length === 0) {
      setBodyCount(0);
      return;
    }

    document.body.style.overflow = 'hidden';

    const engine = Matter.Engine.create({
      gravity: { x: 0, y: gravityMode === 'zero' ? 0 : gravityMode === 'invert' ? -0.85 : 1.05 },
    });
    engineRef.current = engine;

    const wallThickness = 120;
    const walls = [
      // Floor
      Matter.Bodies.rectangle(vw / 2, vh + wallThickness / 2 - 2, vw + wallThickness * 2, wallThickness, {
        isStatic: true,
        restitution: 0.45,
        friction: 0.7,
      }),
      // Ceiling
      Matter.Bodies.rectangle(vw / 2, -wallThickness / 2, vw + wallThickness * 2, wallThickness, {
        isStatic: true,
        restitution: 0.5,
      }),
      // Left wall
      Matter.Bodies.rectangle(-wallThickness / 2, vh / 2, wallThickness, vh * 2, {
        isStatic: true,
        restitution: 0.6,
      }),
      // Right wall
      Matter.Bodies.rectangle(vw + wallThickness / 2, vh / 2, wallThickness, vh * 2, {
        isStatic: true,
        restitution: 0.6,
      }),
    ];
    Matter.World.add(engine.world, walls);

    const tracked: TrackedBody[] = [];

    candidates.forEach((sourceEl) => {
      const rect = sourceEl.getBoundingClientRect();
      const computed = window.getComputedStyle(sourceEl);

      // Build wrapper div for the cloned physics element
      const cloneWrap = document.createElement('div');
      cloneWrap.style.position = 'fixed';
      cloneWrap.style.left = '0';
      cloneWrap.style.top = '0';
      cloneWrap.style.width = `${rect.width}px`;
      cloneWrap.style.height = `${rect.height}px`;
      cloneWrap.style.margin = '0';
      cloneWrap.style.boxSizing = 'border-box';
      cloneWrap.style.transformOrigin = 'center center';
      cloneWrap.style.willChange = 'transform';
      cloneWrap.style.cursor = 'grab';
      cloneWrap.style.userSelect = 'none';
      cloneWrap.style.touchAction = 'none';
      cloneWrap.style.pointerEvents = 'auto';
      cloneWrap.style.transform = `translate3d(${rect.left}px, ${rect.top}px, 0) rotate(0deg)`;

      // Clone visual content cleanly
      const clonedNode = sourceEl.cloneNode(true) as HTMLElement;
      clonedNode.style.width = '100%';
      clonedNode.style.height = '100%';
      clonedNode.style.margin = '0';
      clonedNode.style.opacity = '1';
      clonedNode.style.transform = 'none';
      clonedNode.style.animation = 'none';
      clonedNode.style.pointerEvents = 'none';
      if (sourceEl.tagName === 'H1' || sourceEl.tagName === 'H2' || sourceEl.tagName === 'H3' || sourceEl.tagName === 'P') {
        cloneWrap.style.color = computed.color;
        cloneWrap.style.fontFamily = computed.fontFamily;
        cloneWrap.style.fontSize = computed.fontSize;
        cloneWrap.style.fontWeight = computed.fontWeight;
        cloneWrap.style.lineHeight = computed.lineHeight;
      }

      // Soft visual backing for transparent text-only items so collisions read crisply
      if (computed.backgroundColor === 'rgba(0, 0, 0, 0)' || computed.backgroundColor === 'transparent') {
        cloneWrap.style.borderRadius = '6px';
      }

      cloneWrap.appendChild(clonedNode);
      stage.appendChild(cloneWrap);

      // Leave a ghost silhouette in the original layout slot
      sourceEl.classList.add('gravity-ghost-source');

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const body = Matter.Bodies.rectangle(centerX, centerY, Math.max(24, rect.width), Math.max(20, rect.height), {
        restitution: 0.54,
        friction: 0.32,
        frictionAir: gravityMode === 'zero' ? 0.008 : 0.015,
        density: 0.0018,
        chamfer: { radius: 4 },
      });

      // Tiny lively nudge on activation so elements don't drop like stiff bricks
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.09);
      Matter.Body.setVelocity(body, {
        x: (Math.random() - 0.5) * (gravityMode === 'zero' ? 3.5 : 1.8),
        y: gravityMode === 'zero' ? (Math.random() - 0.5) * 3.5 : -Math.random() * 1.6,
      });

      Matter.World.add(engine.world, body);

      // Attach pointer drag directly to this clone
      const onPointerDown = (e: PointerEvent) => {
        e.preventDefault();
        e.stopPropagation();
        const constraint = Matter.Constraint.create({
          pointA: { x: e.clientX, y: e.clientY },
          bodyB: body,
          pointB: { x: e.clientX - body.position.x, y: e.clientY - body.position.y },
          stiffness: 0.22,
          damping: 0.12,
          length: 0,
        });
        Matter.World.add(engine.world, constraint);
        cloneWrap.style.cursor = 'grabbing';
        dragRef.current = {
          body,
          constraint,
          lastX: e.clientX,
          lastY: e.clientY,
          lastTime: performance.now(),
          vx: 0,
          vy: 0,
        };
      };

      cloneWrap.addEventListener('pointerdown', onPointerDown);

      tracked.push({
        body,
        cloneEl: cloneWrap,
        sourceEl,
        originX: rect.left,
        originY: rect.top,
        width: rect.width,
        height: rect.height,
      });
    });

    itemsRef.current = tracked;
    setBodyCount(tracked.length);

    const onPointerMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag.constraint) return;
      const now = performance.now();
      const dt = Math.max(8, now - drag.lastTime);
      drag.vx = ((e.clientX - drag.lastX) / dt) * 16;
      drag.vy = ((e.clientY - drag.lastY) / dt) * 16;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
      drag.lastTime = now;
      drag.constraint.pointA = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = () => {
      const drag = dragRef.current;
      if (!drag.constraint || !drag.body) return;
      Matter.World.remove(engine.world, drag.constraint);
      // Apply fling velocity capped gently for satisfying physics
      Matter.Body.setVelocity(drag.body, {
        x: Math.max(-28, Math.min(28, drag.vx)),
        y: Math.max(-28, Math.min(28, drag.vy)),
      });
      const item = itemsRef.current.find((t) => t.body === drag.body);
      if (item) item.cloneEl.style.cursor = 'grab';
      dragRef.current = { body: null, constraint: null, lastX: 0, lastY: 0, lastTime: 0, vx: 0, vy: 0 };
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);

    let lastFrame = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(32, now - lastFrame);
      lastFrame = now;
      Matter.Engine.update(engine, delta);

      for (const item of itemsRef.current) {
        const x = item.body.position.x - item.width / 2;
        const y = item.body.position.y - item.height / 2;
        item.cloneEl.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${item.body.angle.toFixed(4)}rad)`;
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [gravityActive, isRendered]); // gravityMode handled in dedicated effect below

  // Dynamically update gravity direction without resetting bodies
  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (gravityMode === 'normal') {
      engine.gravity.y = 1.05;
      itemsRef.current.forEach(({ body }) => {
        body.frictionAir = 0.015;
      });
    } else if (gravityMode === 'zero') {
      engine.gravity.y = 0;
      itemsRef.current.forEach(({ body }) => {
        body.frictionAir = 0.006;
        Matter.Body.setVelocity(body, {
          x: body.velocity.x + (Math.random() - 0.5) * 4,
          y: body.velocity.y - (1.5 + Math.random() * 2.5),
        });
      });
    } else {
      engine.gravity.y = -0.85;
      itemsRef.current.forEach(({ body }) => {
        body.frictionAir = 0.015;
      });
    }
  }, [gravityMode]);

  // Shake impulse button
  useEffect(() => {
    if (shakeTick === 0 || !engineRef.current) return;
    itemsRef.current.forEach(({ body }) => {
      const mag = 0.03 + Math.random() * 0.05;
      Matter.Body.applyForce(body, body.position, {
        x: (Math.random() - 0.5) * mag * body.mass,
        y: -(0.025 + Math.random() * 0.045) * body.mass,
      });
      Matter.Body.setAngularVelocity(body, (Math.random() - 0.5) * 0.22);
    });
  }, [shakeTick]);

  // Safety cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupStage();
    };
  }, [cleanupStage]);

  if (!isRendered) return null;

  const modes: { id: GravityMode; label: string; icon: React.ReactNode }[] = [
    { id: 'normal', label: 'Gravity', icon: <ArrowDown className="w-3.5 h-3.5" /> },
    { id: 'zero', label: 'Zero-G', icon: <Orbit className="w-3.5 h-3.5" /> },
    { id: 'invert', label: 'Invert', icon: <ArrowUp className="w-3.5 h-3.5" /> },
  ];

  return (
    <div data-lab-ui="true" data-xray-ui="true">
      {/* Interactive cloned bodies layer */}
      <div
        ref={stageRef}
        className="fixed inset-0 z-[58] pointer-events-none overflow-hidden"
        aria-label="Zero-Gravity Physics Stage"
      />

      {/* Unified Bottom-Center Gravity Controls (replaces Lab Dock while active) */}
      <div
        data-lab-dock="true"
        className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[75] flex items-center gap-1 p-1.5 rounded-xl bg-stone-950/95 border border-stone-700 text-stone-100 max-w-[calc(100vw-2rem)]"
        role="toolbar"
        aria-label="Zero-Gravity Physics Controls"
      >
        <span className="hidden md:inline-flex items-center font-xray-mono text-[11px] text-amber-400 px-2.5 h-10 whitespace-nowrap">
          {bodyCount} items
        </span>
        <span className="hidden md:block w-px h-5 bg-stone-700" aria-hidden="true" />
        <div className="flex items-center gap-1">
          {modes.map((m) => (
            <button
              data-lab-control="true"
              data-xray-control="true"
              key={m.id}
              onClick={() => setGravityMode(m.id)}
              className={`inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-lg border text-xs font-medium transition-colors active:scale-[0.98] whitespace-nowrap ${
                gravityMode === m.id
                  ? 'bg-amber-500 text-stone-950 border-amber-400'
                  : 'border-transparent text-stone-300 hover:bg-stone-800 hover:text-white'
              }`}
              aria-pressed={gravityMode === m.id}
            >
              {m.icon}
              <span className="hidden sm:inline">{m.label}</span>
            </button>
          ))}
        </div>
        <span className="w-px h-5 bg-stone-700 mx-0.5" aria-hidden="true" />
        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={triggerShake}
          className="inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-lg border border-transparent text-xs font-medium text-stone-300 hover:bg-stone-800 hover:text-white transition-colors active:scale-[0.98] whitespace-nowrap"
          title="Shake all items"
        >
          <Shuffle className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Shake</span>
        </button>
        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={stopGravity}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-lg text-xs font-semibold bg-stone-100 hover:bg-white text-stone-950 transition-colors active:scale-[0.98] whitespace-nowrap"
          title="Restore layout (Esc)"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restore</span>
        </button>
      </div>
    </div>
  );
};

export default GravityStage;
