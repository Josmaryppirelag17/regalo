import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';

interface FloralBouquet2DProps {
  cursorX: number;
  cursorY: number;
}

type BouquetStyle = 'poinsettia' | 'roses' | 'wreath';

interface SparkleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface PetalSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  life: number;
  size: number;
  color: string;
}

const STYLES: Array<{ id: BouquetStyle; label: string }> = [
  { id: 'poinsettia', label: 'Nochebuena' },
  { id: 'roses', label: 'Rosas de Invierno' },
  { id: 'wreath', label: 'Corona' },
];

function drawLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  width: number,
  colorA: string,
  colorB: string,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;

  const grad = ctx.createLinearGradient(0, 0, length, 0);
  grad.addColorStop(0, colorA);
  grad.addColorStop(1, colorB);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.45, -width, length, 0);
  ctx.quadraticCurveTo(length * 0.45, width, 0, 0);
  ctx.fillStyle = grad;
  ctx.fill();

  // Delicate center vein
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(length * 0.85, 0);
  ctx.strokeStyle = 'rgba(255, 244, 210, 0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

function drawPineSprig(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  length: number,
  progress: number
) {
  if (progress <= 0.02) return;
  const actualLen = length * progress;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Branch stem
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(actualLen, 0);
  ctx.strokeStyle = '#385c47';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Frosted needles
  const steps = Math.floor(actualLen / 7);
  for (let i = 1; i <= steps; i++) {
    const px = i * 7;
    const t = i / Math.max(1, steps);
    const nLen = (1 - t * 0.35) * 16;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(232, 240, 234, 0.72)' : '#2d533e';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px + 6, -nLen);
    ctx.moveTo(px, 0);
    ctx.lineTo(px + 6, nLen);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPoinsettia(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  bloom: number,
  sway: number
) {
  if (bloom <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);

  // Outer crimson bracts
  const outerCount = 6;
  const outerScale = Math.min(1, bloom * 1.15);
  for (let i = 0; i < outerCount; i++) {
    const a = (Math.PI * 2 * i) / outerCount - Math.PI / 2;
    drawLeaf(
      ctx,
      0,
      0,
      a,
      radius * outerScale,
      radius * 0.36 * outerScale,
      '#7a0f22',
      '#c41e3a',
      Math.min(1, bloom * 1.3)
    );
  }

  // Inner bright ruby bracts
  const innerBloom = Math.max(0, (bloom - 0.18) / 0.82);
  if (innerBloom > 0.02) {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI * 2 * i) / 6 - Math.PI / 2 + Math.PI / 6;
      drawLeaf(
        ctx,
        0,
        0,
        a,
        radius * 0.68 * innerBloom,
        radius * 0.28 * innerBloom,
        '#a51c30',
        '#e84862',
        innerBloom
      );
    }
  }

  // Glowing golden cyathia center
  const centerBloom = Math.max(0, (bloom - 0.3) / 0.7);
  if (centerBloom > 0.02) {
    const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, radius * 0.28);
    glow.addColorStop(0, 'rgba(246, 223, 145, 0.75)');
    glow.addColorStop(1, 'rgba(212, 175, 55, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.28 * centerBloom, 0, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 7; i++) {
      const a = (Math.PI * 2 * i) / 7;
      const dist = i === 0 ? 0 : radius * 0.12 * centerBloom;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, Math.max(2, radius * 0.055 * centerBloom), 0, Math.PI * 2);
      ctx.fillStyle = i % 2 === 0 ? '#f6df91' : '#d4af37';
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawRose(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  bloom: number,
  palette: { outer: string; mid: string; inner: string; core: string },
  sway: number
) {
  if (bloom <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);

  const layers = [
    { count: 6, r: 0.96, offset: 0.1, color: palette.outer, threshold: 0.0 },
    { count: 5, r: 0.72, offset: 0.55, color: palette.mid, threshold: 0.2 },
    { count: 5, r: 0.48, offset: 1.0, color: palette.inner, threshold: 0.36 },
  ];

  layers.forEach((layer) => {
    const p = Math.max(0, Math.min(1, (bloom - layer.threshold) / (1 - layer.threshold)));
    if (p <= 0.02) return;
    ctx.globalAlpha = Math.min(1, p * 1.15);

    for (let i = 0; i < layer.count; i++) {
      const a = (Math.PI * 2 * i) / layer.count + layer.offset;
      const dist = radius * layer.r * 0.48 * p;
      const pr = radius * layer.r * 0.44 * p;
      ctx.save();
      ctx.translate(Math.cos(a) * dist, Math.sin(a) * dist);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(0, 0, pr * 0.85, pr * 1.12, 0, 0, Math.PI * 2);
      ctx.fillStyle = layer.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.28)';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }
  });

  // Soft swirling bud core
  const coreP = Math.max(0, (bloom - 0.5) / 0.5);
  if (coreP > 0.02) {
    ctx.globalAlpha = coreP;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.2 * coreP, 0, Math.PI * 2);
    ctx.fillStyle = palette.core;
    ctx.fill();
  }

  ctx.restore();
}

function drawBerries(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  progress: number
) {
  if (progress <= 0.05) return;
  const pts = [
    { dx: 0, dy: 0, r: 5 },
    { dx: 8, dy: 5, r: 4.5 },
    { dx: -7, dy: 6, r: 4.2 },
  ];
  ctx.save();
  ctx.translate(x, y);
  pts.forEach((b) => {
    const r = b.r * progress;
    ctx.beginPath();
    ctx.arc(b.dx, b.dy, r, 0, Math.PI * 2);
    ctx.fillStyle = '#c41e3a';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.dx - r * 0.3, b.dy - r * 0.3, r * 0.3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 253, 249, 0.72)';
    ctx.fill();
  });
  ctx.restore();
}

function drawRibbonBow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  progress: number
) {
  if (progress <= 0.04) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * progress, scale * progress);

  const grad = ctx.createLinearGradient(-40, -10, 40, 20);
  grad.addColorStop(0, '#c89b2c');
  grad.addColorStop(0.5, '#f6e09c');
  grad.addColorStop(1, '#b6891f');

  // Tails
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.quadraticCurveTo(-24, 34, -44, 58);
  ctx.lineTo(-30, 62);
  ctx.quadraticCurveTo(-12, 36, 0, 12);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(6, 6);
  ctx.quadraticCurveTo(24, 34, 44, 58);
  ctx.lineTo(30, 62);
  ctx.quadraticCurveTo(12, 36, 0, 12);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Left & Right loops
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-26, -34, -68, -12, -48, 12);
  ctx.bezierCurveTo(-34, 24, -10, 10, 0, 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(138, 98, 18, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(26, -34, 68, -12, 48, 12);
  ctx.bezierCurveTo(34, 24, 10, 10, 0, 2);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.stroke();

  // Knot
  ctx.beginPath();
  ctx.ellipse(0, 2, 12, 10, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#d4af37';
  ctx.fill();
  ctx.strokeStyle = '#fff4cf';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

export function FloralBouquet2D({ cursorX, cursorY }: FloralBouquet2DProps) {
  const [style, setStyle] = useState<BouquetStyle>('poinsettia');
  const [bloomPercent, setBloomPercent] = useState(24);
  const [imgFailed, setImgFailed] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const styleRef = useRef<BouquetStyle>('poinsettia');
  const bloomRef = useRef(0.24);
  const isInteractingRef = useRef(false);
  const pointerRef = useRef({ x: 0.5, y: 0.5, active: false });
  const sparklesRef = useRef<SparkleParticle[]>([]);
  const petalsRef = useRef<PetalSpark[]>([]);

  const emitTrail = (nx: number, ny: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const x = nx * canvas.clientWidth;
    const y = ny * canvas.clientHeight;
    sparklesRef.current.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y + (Math.random() - 0.5) * 26,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.6 - Math.random() * 1.1,
      life: 1,
      maxLife: 1,
      size: 2 + Math.random() * 3.5,
      color: Math.random() > 0.45 ? '#f6df91' : '#fffdf9',
    });

    if (Math.random() > 0.72) {
      petalsRef.current.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 1.8,
        vy: 0.8 + Math.random() * 1.4,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.08,
        life: 1,
        size: 5 + Math.random() * 5,
        color: Math.random() > 0.5 ? '#c41e3a' : '#fff4e6',
      });
    }
  };

  const handleStyleChange = (next: BouquetStyle) => {
    setStyle(next);
    styleRef.current = next;
    bloomRef.current = 0.14;
    setBloomPercent(14);
    soundEngine.playChime([523.25, 659.25, 783.99], 0.06, 0.14);
  };

  const handleReplay = () => {
    bloomRef.current = 0.05;
    setBloomPercent(5);
    sparklesRef.current = [];
    petalsRef.current = [];
    soundEngine.playFlowerChime(0.4);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    pointerRef.current = { x: nx, y: ny, active: true };
    isInteractingRef.current = true;

    if (bloomRef.current < 1) {
      bloomRef.current = Math.min(1, bloomRef.current + 0.03);
      setBloomPercent(Math.round(bloomRef.current * 100));
    }
    emitTrail(nx, ny);
    soundEngine.playFlowerChime(bloomRef.current);
  };

  const handlePointerLeave = () => {
    pointerRef.current.active = false;
    isInteractingRef.current = false;
  };

  const handleTapBloom = () => {
    bloomRef.current = Math.min(1, bloomRef.current + 0.34);
    if (bloomRef.current > 0.96) bloomRef.current = 1;
    setBloomPercent(Math.round(bloomRef.current * 100));
    for (let i = 0; i < 6; i++) {
      emitTrail(0.35 + Math.random() * 0.3, 0.28 + Math.random() * 0.3);
    }
    soundEngine.playChime([587.33, 739.99, 880, 1174.66], 0.05, 0.15);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let time = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const drawBouquet = (w: number, h: number, bloom: number) => {
      const cx = w / 2;
      const cy = h * 0.44;
      const unit = Math.min(w, h);
      const sway =
        Math.sin(time * 1.1) * 0.025 +
        (pointerRef.current.active ? (pointerRef.current.x - 0.5) * 0.08 : 0);

      // Soft warm radial backdrop behind bouquet
      const aura = ctx.createRadialGradient(cx, cy, unit * 0.06, cx, cy, unit * 0.52);
      aura.addColorStop(0, `rgba(243, 220, 152, ${0.12 + bloom * 0.12})`);
      aura.addColorStop(0.55, `rgba(155, 27, 48, ${0.12 + bloom * 0.1})`);
      aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = aura;
      ctx.fillRect(0, 0, w, h);

      const s = styleRef.current;

      if (s === 'wreath') {
        const wr = unit * 0.3;
        const wcy = h * 0.48;
        const pineP = Math.min(1, bloom * 1.4);

        // Evergreen wreath base ring
        ctx.save();
        ctx.translate(cx, wcy);
        ctx.rotate(sway * 0.4);

        for (let i = 0; i < 16; i++) {
          const a = (Math.PI * 2 * i) / 16;
          const lx = Math.cos(a) * wr;
          const ly = Math.sin(a) * wr;
          drawPineSprig(ctx, lx, ly, a + Math.PI * 0.42, unit * 0.16, pineP);
        }

        // Berries around wreath
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6 + 0.3;
          drawBerries(
            ctx,
            Math.cos(a) * (wr * 0.96),
            Math.sin(a) * (wr * 0.96),
            Math.max(0, (bloom - 0.3) / 0.7)
          );
        }

        // Alternate poinsettias & white roses around wreath
        for (let i = 0; i < 6; i++) {
          const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
          const fx = Math.cos(a) * wr;
          const fy = Math.sin(a) * wr;
          if (i % 2 === 0) {
            drawPoinsettia(ctx, fx, fy, unit * 0.125, Math.max(0, (bloom - 0.1) / 0.9), Math.sin(time + i) * 0.05);
          } else {
            drawRose(
              ctx,
              fx,
              fy,
              unit * 0.1,
              Math.max(0, (bloom - 0.2) / 0.8),
              { outer: '#e8dcc8', mid: '#f8f2e7', inner: '#fffdf9', core: '#f3dc98' },
              Math.cos(time + i) * 0.04
            );
          }
        }

        // Satin gold bow at top/bottom of wreath
        drawRibbonBow(ctx, 0, wr * 0.96, unit / 380, Math.max(0, (bloom - 0.35) / 0.65));
        ctx.restore();
        return;
      }

      // Bouquet stems converging cleanly into ribbon bow
      const bowY = h * 0.73;
      const stemProgress = Math.min(1, bloom * 1.45);
      const stems = [
        { tx: cx - unit * 0.22, ty: cy + unit * 0.04 },
        { tx: cx - unit * 0.11, ty: cy - unit * 0.08 },
        { tx: cx, ty: cy - unit * 0.03 },
        { tx: cx + unit * 0.11, ty: cy - unit * 0.08 },
        { tx: cx + unit * 0.22, ty: cy + unit * 0.04 },
      ];

      ctx.save();
      ctx.lineCap = 'round';
      stems.forEach((st, idx) => {
        const endX = cx + (st.tx - cx) * stemProgress;
        const endY = bowY + (st.ty - bowY) * stemProgress;
        ctx.beginPath();
        ctx.moveTo(cx + (idx - 2) * 3.5, bowY + unit * 0.15 * stemProgress);
        ctx.quadraticCurveTo(cx + (st.tx - cx) * 0.35, bowY - unit * 0.06, endX, endY);
        ctx.strokeStyle = idx % 2 === 0 ? '#355c44' : '#4a7059';
        ctx.lineWidth = Math.max(2.2, unit * 0.009);
        ctx.stroke();
      });
      ctx.restore();

      // Frosted pine sprigs fanning behind flowers
      const sprigP = Math.max(0, (bloom - 0.06) / 0.94);
      drawPineSprig(ctx, cx, cy + unit * 0.02, -Math.PI * 0.8 + sway, unit * 0.34, sprigP);
      drawPineSprig(ctx, cx, cy + unit * 0.02, -Math.PI * 0.2 + sway, unit * 0.34, sprigP);
      drawPineSprig(ctx, cx, cy - unit * 0.03, -Math.PI * 0.62 + sway, unit * 0.28, sprigP);
      drawPineSprig(ctx, cx, cy - unit * 0.03, -Math.PI * 0.38 + sway, unit * 0.28, sprigP);

      // Decorative eucalyptus leaves
      const leafP = Math.min(1, bloom * 1.2);
      drawLeaf(ctx, cx - unit * 0.14, cy + unit * 0.1, Math.PI * 0.82, unit * 0.14, unit * 0.055, '#2b4f3a', '#537b63', leafP);
      drawLeaf(ctx, cx + unit * 0.14, cy + unit * 0.1, Math.PI * 0.18, unit * 0.14, unit * 0.055, '#2b4f3a', '#537b63', leafP);

      // Holly berry clusters
      drawBerries(ctx, cx - unit * 0.2, cy - unit * 0.09, Math.max(0, (bloom - 0.28) / 0.72));
      drawBerries(ctx, cx + unit * 0.2, cy - unit * 0.09, Math.max(0, (bloom - 0.32) / 0.68));

      // Main 2D Flower Composition
      if (s === 'poinsettia') {
        drawRose(
          ctx,
          cx - unit * 0.21,
          cy + unit * 0.02,
          unit * 0.125,
          Math.max(0, (bloom - 0.15) / 0.85),
          { outer: '#e8dcc8', mid: '#f8f2e7', inner: '#fffdf9', core: '#f3dc98' },
          sway * 0.9
        );
        drawRose(
          ctx,
          cx + unit * 0.21,
          cy + unit * 0.02,
          unit * 0.125,
          Math.max(0, (bloom - 0.18) / 0.82),
          { outer: '#e8dcc8', mid: '#f8f2e7', inner: '#fffdf9', core: '#f3dc98' },
          -sway * 0.8
        );
        drawRose(
          ctx,
          cx - unit * 0.12,
          cy - unit * 0.14,
          unit * 0.095,
          Math.max(0, (bloom - 0.26) / 0.74),
          { outer: '#efd8a2', mid: '#f8ecc9', inner: '#fff9e6', core: '#c41e3a' },
          sway
        );
        drawRose(
          ctx,
          cx + unit * 0.12,
          cy - unit * 0.14,
          unit * 0.095,
          Math.max(0, (bloom - 0.3) / 0.7),
          { outer: '#efd8a2', mid: '#f8ecc9', inner: '#fff9e6', core: '#c41e3a' },
          -sway
        );
        drawPoinsettia(ctx, cx, cy - unit * 0.01, unit * 0.21, bloom, sway);
      } else {
        // Winter Roses Trio with Crimson Centerpiece
        drawRose(
          ctx,
          cx - unit * 0.18,
          cy + unit * 0.01,
          unit * 0.135,
          Math.max(0, (bloom - 0.12) / 0.88),
          { outer: '#8c1428', mid: '#b8213a', inner: '#e04660', core: '#f6df91' },
          sway
        );
        drawRose(
          ctx,
          cx + unit * 0.18,
          cy + unit * 0.01,
          unit * 0.135,
          Math.max(0, (bloom - 0.15) / 0.85),
          { outer: '#8c1428', mid: '#b8213a', inner: '#e04660', core: '#f6df91' },
          -sway
        );
        drawRose(
          ctx,
          cx - unit * 0.11,
          cy + unit * 0.14,
          unit * 0.105,
          Math.max(0, (bloom - 0.28) / 0.72),
          { outer: '#e8dcc8', mid: '#f7f0e4', inner: '#fffdf9', core: '#f3dc98' },
          sway * 0.7
        );
        drawRose(
          ctx,
          cx + unit * 0.11,
          cy + unit * 0.14,
          unit * 0.105,
          Math.max(0, (bloom - 0.32) / 0.68),
          { outer: '#e8dcc8', mid: '#f7f0e4', inner: '#fffdf9', core: '#f3dc98' },
          -sway * 0.7
        );
        drawRose(
          ctx,
          cx,
          cy - unit * 0.07,
          unit * 0.165,
          bloom,
          { outer: '#e8d49c', mid: '#f7ebd0', inner: '#fffdf9', core: '#c41e3a' },
          sway * 0.8
        );
      }

      // Satin Gold Ribbon Bow gathering stems
      drawRibbonBow(ctx, cx, bowY, unit / 380, Math.max(0, (bloom - 0.2) / 0.8));
    };

    const tick = () => {
      time += 0.02;
      const parent = canvas.parentElement;
      if (!parent) return;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (isInteractingRef.current && bloomRef.current < 1) {
        bloomRef.current = Math.min(1, bloomRef.current + 0.008);
        setBloomPercent(Math.round(bloomRef.current * 100));
      }

      drawBouquet(w, h, bloomRef.current);

      // Draw gentle drifting sparkle trail
      const sparkles = sparklesRef.current;
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.life -= 0.022;
        if (sp.life <= 0) {
          sparkles.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = sp.life;
        ctx.fillStyle = sp.color;
        ctx.shadowBlur = 10;
        ctx.shadowColor = sp.color;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw falling 2D rose petals
      const petals = petalsRef.current;
      for (let i = petals.length - 1; i >= 0; i--) {
        const pt = petals[i];
        pt.x += pt.vx + Math.sin(time * 2 + i) * 0.4;
        pt.y += pt.vy;
        pt.rot += pt.vrot;
        pt.life -= 0.012;
        if (pt.life <= 0) {
          petals.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        ctx.globalAlpha = pt.life * 0.9;
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <section
      id="ramo-flores"
      className="velvet-stage relative w-full overflow-hidden py-16 sm:py-28"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#f3dc98] uppercase">
            Capítulo 02 · Jardín de Invierno
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.85rem,5vw,3.1rem)] leading-tight font-medium text-[#fffdf9]">
            Un ramo que florece con tu toque
          </h2>
          <p className="font-editorial mt-3 text-lg leading-relaxed text-[#f8f2e7]/85 sm:mt-4 sm:text-xl">
            Desliza tu dedo o pasa el cursor sobre el lienzo para abrir en 2D las flores de nochebuena, rosas blancas y su listón dorado.
          </p>
        </div>

        {/* Responsive 2-Column Editorial Layout */}
        <div className="mt-10 grid grid-cols-1 items-stretch gap-6 sm:mt-14 sm:gap-8 lg:grid-cols-12">
          {/* Botanical Editorial Photo */}
          <div
            className="relative overflow-hidden border border-[#d4af37]/25 bg-[#3b0612] lg:col-span-4 transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${cursorX * -8}px, ${cursorY * -6}px, 0)`,
            }}
          >
            {!imgFailed ? (
              <img
                src="/src/assets/images/botanical_poinsettia_gold_1798033259017.jpg"
                alt="Flores de nochebuena rojas, rosas blancas y listón dorado"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-60 w-full object-cover sm:h-72 lg:h-full"
              />
            ) : (
              <div className="flex h-60 w-full items-center justify-center bg-[#4a0715] p-8 text-center lg:h-full">
                <p className="font-editorial text-2xl text-[#f3dc98] italic">
                  Nochebuena y rosas blancas
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#24030a]/90 via-[#24030a]/45 to-transparent p-5 sm:p-6">
              <p className="font-editorial text-lg text-[#fffdf9] italic sm:text-xl">
                “Para iluminar tus días como un ramo recién cortado en diciembre.”
              </p>
            </div>
          </div>

          {/* Interactive 2D Flower Bouquet Stage */}
          <div className="flex flex-col border border-[#d4af37]/30 bg-[#1d0308]/85 lg:col-span-8">
            {/* Responsive Controls Bar */}
            <div className="flex flex-col gap-3 border-b border-[#d4af37]/20 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-3.5">
              <div className="grid grid-cols-3 gap-1 bg-[#2e050d] p-1 sm:flex sm:items-center">
                {STYLES.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => handleStyleChange(s.id)}
                    className={`min-h-[40px] cursor-pointer px-2 py-1.5 text-[11px] font-medium transition-colors sm:min-h-0 sm:px-3 sm:text-xs whitespace-nowrap shrink-0 ${
                      style === s.id
                        ? 'bg-[#d4af37] text-[#24030a]'
                        : 'text-[#f8f2e7]/80 hover:text-[#fffdf9]'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-4 text-xs text-[#f3dc98] sm:justify-end">
                <span className="tabular-nums">Floración · {bloomPercent}%</span>
                <button
                  onClick={handleReplay}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-[#f8f2e7]/80 transition-colors hover:text-[#f3dc98] sm:min-h-0 whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Repetir</span>
                </button>
              </div>
            </div>

            {/* Interactive 2D Canvas */}
            <div
              onPointerMove={handlePointerMove}
              onPointerLeave={handlePointerLeave}
              onClick={handleTapBloom}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleTapBloom();
                }
              }}
              aria-label="Ramo interactivo de flores 2D. Toca o desliza para hacerlo florecer."
              className="relative h-[320px] w-full cursor-pointer touch-pan-y select-none sm:h-[420px]"
            >
              <canvas ref={canvasRef} className="block h-full w-full" />

              {bloomPercent < 95 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4 text-center">
                  <p className="inline-flex items-center gap-1.5 font-editorial text-base text-[#f3dc98] italic sm:text-lg">
                    <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    <span>Toca o desliza sobre el ramo para abrir las flores</span>
                  </p>
                </div>
              )}
              {bloomPercent >= 95 && (
                <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-4 text-center">
                  <p className="text-[11px] tracking-[0.16em] text-[#f3dc98]/85 uppercase sm:text-xs">
                    Ramo completo · Sigue tocando para liberar pétalos dorados
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
