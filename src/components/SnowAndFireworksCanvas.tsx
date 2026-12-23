import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { soundEngine } from '../lib/soundEngine';

export interface FireworksHandle {
  launchShow: (rounds?: number) => void;
  burstAt: (normX: number, normY: number) => void;
}

interface Snowflake {
  x: number;
  y: number;
  r: number;
  speedY: number;
  driftX: number;
  opacity: number;
  depth: number;
  twinklePhase: number;
  isStar: boolean;
}

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: Array<{ x: number; y: number }>;
}

interface FireworkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  twinkle: boolean;
}

const PALETTE = [
  '#f6df91', // Champagne gold
  '#d4af37', // Rich gold
  '#fffdf9', // Snow ivory
  '#e0435b', // Ruby rose
  '#ffccd5', // Soft blush pearl
  '#ffd166', // Warm amber
];

interface SnowAndFireworksCanvasProps {
  cursorX: number; // -1 to 1
  heavySnow: boolean;
}

export const SnowAndFireworksCanvas = forwardRef<FireworksHandle, SnowAndFireworksCanvasProps>(
  function SnowAndFireworksCanvas({ cursorX, heavySnow }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const cursorXRef = useRef(cursorX);
    const heavyRef = useRef(heavySnow);

    const rocketsRef = useRef<FireworkRocket[]>([]);
    const particlesRef = useRef<FireworkParticle[]>([]);
    const timeoutsRef = useRef<number[]>([]);

    useEffect(() => {
      cursorXRef.current = cursorX;
    }, [cursorX]);

    useEffect(() => {
      heavyRef.current = heavySnow;
    }, [heavySnow]);

    const spawnBurst = (x: number, y: number) => {
      const colorA = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const colorB = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const count = 64 + Math.floor(Math.random() * 32);

      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const speed = 1.6 + Math.random() * 4.8;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.012,
          color: i % 3 === 0 ? '#fffdf9' : i % 2 === 0 ? colorA : colorB,
          size: 1.8 + Math.random() * 2.4,
          gravity: 0.045 + Math.random() * 0.025,
          twinkle: Math.random() > 0.45,
        });
      }

      // Inner shimmering ring
      for (let j = 0; j < 20; j++) {
        const angle = (Math.PI * 2 * j) / 20;
        particlesRef.current.push({
          x,
          y,
          vx: Math.cos(angle) * 1.4,
          vy: Math.sin(angle) * 1.4,
          alpha: 1,
          decay: 0.02,
          color: '#fff4d2',
          size: 2.2,
          gravity: 0.02,
          twinkle: true,
        });
      }

      soundEngine.playFireworkBurst();
    };

    const launchRocket = (targetX?: number, targetY?: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const x = targetX ?? w * (0.14 + Math.random() * 0.72);
      const tY = targetY ?? h * (0.14 + Math.random() * 0.34);
      rocketsRef.current.push({
        x,
        y: h + 12,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(9.5 + Math.random() * 3.8),
        targetY: tY,
        color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
        trail: [],
      });
    };

    useImperativeHandle(ref, () => ({
      launchShow(rounds = 8) {
        const w = window.innerWidth;
        const h = window.innerHeight;
        for (let i = 0; i < rounds; i++) {
          const timer = window.setTimeout(() => {
            const x = w * (0.16 + ((i * 0.19) % 0.68) + (Math.random() - 0.5) * 0.12);
            const y = h * (0.15 + Math.random() * 0.32);
            launchRocket(x, y);
            if (i % 3 === 0) {
              launchRocket(w * (0.2 + Math.random() * 0.6), h * (0.2 + Math.random() * 0.25));
            }
          }, i * 380);
          timeoutsRef.current.push(timer);
        }
      },
      burstAt(normX: number, normY: number) {
        spawnBurst(window.innerWidth * normX, window.innerHeight * normY);
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize);

      const maxFlakes = 155;
      const flakes: Snowflake[] = Array.from({ length: maxFlakes }, () => {
        const depth = 0.35 + Math.random() * 0.95;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: (1.0 + Math.random() * 2.6) * depth,
          speedY: (0.45 + Math.random() * 1.15) * depth,
          driftX: (Math.random() - 0.5) * 0.5,
          opacity: 0.28 + Math.random() * 0.62,
          depth,
          twinklePhase: Math.random() * Math.PI * 2,
          isStar: Math.random() > 0.88,
        };
      });

      let rafId = 0;
      let time = 0;

      const drawStarFlake = (x: number, y: number, r: number, alpha: number) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = `rgba(255, 251, 240, ${alpha})`;
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const angle = (Math.PI / 2) * i;
          ctx.moveTo(0, 0);
          ctx.lineTo(Math.cos(angle) * r * 1.8, Math.sin(angle) * r * 1.8);
        }
        ctx.strokeStyle = `rgba(246, 223, 145, ${alpha * 0.9})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      const tick = () => {
        time += 0.016;
        ctx.clearRect(0, 0, width, height);

        const activeCount = heavyRef.current ? maxFlakes : 95;
        const wind = cursorXRef.current * 1.15 + Math.sin(time * 0.35) * 0.25;

        // Draw falling snow
        for (let i = 0; i < activeCount; i++) {
          const f = flakes[i];
          if (!prefersReduced) {
            const speedMult = heavyRef.current ? 1.48 : 1;
            f.y += f.speedY * speedMult;
            f.x += (f.driftX + wind * f.depth * 0.65) * speedMult;

            if (f.y > height + 12) {
              f.y = -12;
              f.x = Math.random() * width;
            }
            if (f.x > width + 16) f.x = -16;
            if (f.x < -16) f.x = width + 16;
          }

          const pulse = 0.8 + 0.2 * Math.sin(time * 2.2 + f.twinklePhase);
          const alpha = f.opacity * pulse;

          if (f.isStar) {
            drawStarFlake(f.x, f.y, f.r, alpha);
          } else {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(255, 253, 249, ${alpha})`;
            ctx.fill();
          }
        }

        // Draw firework rockets
        const rockets = rocketsRef.current;
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 9) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy += 0.11;

          // Trail glow
          for (let t = 0; t < r.trail.length; t++) {
            const pt = r.trail[t];
            const ratio = (t + 1) / r.trail.length;
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 1.5 * ratio, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(246, 223, 145, ${ratio * 0.7})`;
            ctx.fill();
          }

          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
          ctx.fillStyle = '#fffdf9';
          ctx.fill();

          if (r.y <= r.targetY || r.vy >= -1.2) {
            spawnBurst(r.x, r.y);
            rockets.splice(i, 1);
          }
        }

        // Draw firework particles
        const particles = particlesRef.current;
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= 0.972;
          p.vy = p.vy * 0.972 + p.gravity;
          p.alpha -= p.decay;

          if (p.alpha <= 0.02) {
            particles.splice(i, 1);
            continue;
          }

          const twinkleAlpha = p.twinkle
            ? p.alpha * (0.65 + 0.35 * Math.sin(time * 24 + i))
            : p.alpha;

          ctx.save();
          ctx.globalAlpha = Math.max(0, Math.min(1, twinkleAlpha));
          ctx.shadowBlur = 10;
          ctx.shadowColor = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.restore();
        }

        rafId = window.requestAnimationFrame(tick);
      };

      rafId = window.requestAnimationFrame(tick);

      return () => {
        window.cancelAnimationFrame(rafId);
        window.removeEventListener('resize', resize);
        timeoutsRef.current.forEach((id) => window.clearTimeout(id));
        timeoutsRef.current = [];
      };
    }, []);

    return (
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-40"
      />
    );
  }
);
