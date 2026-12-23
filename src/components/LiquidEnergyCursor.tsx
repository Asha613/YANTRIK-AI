import React, { useEffect, useRef, useState } from 'react';

type CursorMode = 'default' | 'pointer' | '3d' | 'inspect';

interface TrailParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

interface LiquidEnergyCursorProps {
  enabled?: boolean;
}

/**
 * YANTRIK LIQUID ENERGY CURSOR
 * Desktop-only custom spring cursor with electric-blue core, deformable liquid ring,
 * cyan particle trail, 3D inspection reticle, and image inspection state.
 * Automatically disabled on touch devices and respects prefers-reduced-motion.
 */
export const LiquidEnergyCursor: React.FC<LiquidEnergyCursorProps> = ({ enabled = true }) => {
  const [active, setActive] = useState(false);
  const [mode, setMode] = useState<CursorMode>('default');
  const [pressed, setPressed] = useState(false);

  const coreRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled) {
      document.body.classList.remove('yantrik-custom-cursor');
      setActive(false);
      return;
    }
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!finePointer || reduceMotion) {
      document.body.classList.remove('yantrik-custom-cursor');
      setActive(false);
      return;
    }

    document.body.classList.add('yantrik-custom-cursor');
    setActive(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let ringX = targetX;
    let ringY = targetY;
    let velX = 0;
    let velY = 0;
    let currentMode: CursorMode = 'default';
    let lastParticleX = targetX;
    let lastParticleY = targetY;
    const particles: TrailParticle[] = [];

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');

    const resizeCanvas = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();

    const detectMode = (el: EventTarget | null): CursorMode => {
      if (!(el instanceof Element)) return 'default';
      if (el.closest('[data-cursor="3d"]')) return '3d';
      if (el.closest('[data-cursor="inspect"], img')) return 'inspect';
      if (el.closest('button, a, select, input[type="range"], input[type="checkbox"], [role="button"]')) return 'pointer';
      return 'default';
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetX = e.clientX;
      targetY = e.clientY;
      const nextMode = detectMode(e.target);
      if (nextMode !== currentMode) {
        currentMode = nextMode;
        setMode(nextMode);
      }

      const dx = targetX - lastParticleX;
      const dy = targetY - lastParticleY;
      const dist = Math.hypot(dx, dy);
      if (dist > 6 && particles.length < 40) {
        particles.push({
          x: targetX,
          y: targetY,
          vx: (Math.random() - 0.5) * 0.45 - dx * 0.015,
          vy: (Math.random() - 0.5) * 0.45 - dy * 0.015,
          life: 1,
          size: Math.min(4.2, 1.8 + dist * 0.04),
        });
        lastParticleX = targetX;
        lastParticleY = targetY;
      }
    };

    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);
    const onLeave = () => {
      if (coreRef.current) coreRef.current.style.opacity = '0';
      if (ringRef.current) ringRef.current.style.opacity = '0';
    };
    const onEnter = () => {
      if (coreRef.current) coreRef.current.style.opacity = '1';
      if (ringRef.current) ringRef.current.style.opacity = '1';
    };

    window.addEventListener('resize', resizeCanvas);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    document.addEventListener('mouseenter', onEnter);

    let rafId = 0;
    const tick = () => {
      // Smooth spring-lagged ring physics
      const dx = targetX - ringX;
      const dy = targetY - ringY;
      velX = velX * 0.65 + dx * 0.22;
      velY = velY * 0.65 + dy * 0.22;
      ringX += velX;
      ringY += velY;

      const speed = Math.hypot(velX, velY);
      const angle = Math.atan2(velY, velX) * (180 / Math.PI);
      const stretchX = currentMode === '3d' ? 1 : Math.min(1.42, 1 + speed * 0.018);
      const squashY = currentMode === '3d' ? 1 : Math.max(0.76, 1 - speed * 0.009);

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform =
          `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%) rotate(${angle.toFixed(1)}deg) scale(${stretchX.toFixed(3)}, ${squashY.toFixed(3)})`;
      }

      // Render cyan liquid particle wave trail on lightweight 2D canvas
      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.life -= 0.042;
          if (p.life <= 0) {
            particles.splice(i, 1);
            continue;
          }
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(33, 212, 253, ${(p.life * 0.55).toFixed(3)})`;
          ctx.fill();
        }
      }

      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      document.body.classList.remove('yantrik-custom-cursor');
      window.removeEventListener('resize', resizeCanvas);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.removeEventListener('mouseleave', onLeave);
      document.removeEventListener('mouseenter', onEnter);
    };
  }, [enabled]);

  if (!active) return null;

  const ringClass =
    mode === '3d'
      ? 'w-14 h-14 border border-[#21D4FD] rounded-full shadow-[0_0_24px_rgba(33,212,253,0.45)]'
      : mode === 'inspect'
      ? 'w-12 h-12 border-2 border-[#8CEBFF] rounded-md shadow-[0_0_20px_rgba(8,123,255,0.4)]'
      : mode === 'pointer'
      ? 'w-11 h-11 border-2 border-[#21D4FD] rounded-full bg-[#087BFF]/15 shadow-[0_0_24px_rgba(8,123,255,0.4)]'
      : 'w-9 h-9 border border-[#21D4FD]/75 rounded-full shadow-[0_0_16px_rgba(8,123,255,0.3)]';

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full" />

      {/* Trailing deformable liquid energy ring */}
      <div
        ref={ringRef}
        className={`fixed top-0 left-0 flex items-center justify-center transition-[width,height,border-radius,background-color] duration-150 ${ringClass}`}
        style={{ willChange: 'transform' }}
      >
        {mode === '3d' && (
          <svg viewBox="0 0 56 56" className="w-full h-full animate-[spin_6s_linear_infinite]">
            <line x1="28" y1="2" x2="28" y2="10" stroke="#8CEBFF" strokeWidth="1.5" />
            <line x1="28" y1="46" x2="28" y2="54" stroke="#8CEBFF" strokeWidth="1.5" />
            <line x1="2" y1="28" x2="10" y2="28" stroke="#8CEBFF" strokeWidth="1.5" />
            <line x1="46" y1="28" x2="54" y2="28" stroke="#8CEBFF" strokeWidth="1.5" />
          </svg>
        )}
        {mode === 'inspect' && (
          <span className="text-[9px] font-mono uppercase tracking-wider text-[#8CEBFF]">SCAN</span>
        )}
      </div>

      {/* Central electric-blue core */}
      <div
        ref={coreRef}
        className={`fixed top-0 left-0 rounded-full transition-[width,height] duration-100 ${
          pressed ? 'w-1.5 h-1.5 bg-[#8CEBFF]' : 'w-2.5 h-2.5 bg-[#087BFF]'
        } shadow-[0_0_12px_#21D4FD]`}
        style={{ willChange: 'transform' }}
      />
    </div>
  );
};
