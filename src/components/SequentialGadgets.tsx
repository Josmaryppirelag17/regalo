import { useEffect, useRef, useState } from 'react';
import { Bell, Check, ChevronRight, RotateCcw, Sparkles, Star } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';

interface SequentialGadgetsProps {
  completedSteps: number; // 0..4
  onStepComplete: (stepIndex: number) => void; // 1..4
  onJumpToGift: () => void;
  onResetAll: () => void;
}

const STEP_LABELS = [
  'Esferas de Melodía',
  'Bola de Nieve',
  'Deseos en el Árbol',
  'Estrella Guía',
];

/* -------------------------------------------------------------
 * GADGET 1: Esferas de Melodía (4-note gentle Christmas chime)
 * ------------------------------------------------------------- */
const BELLS = [
  { id: 0, note: 'Mi', freq: 659.25, color: '#9b1b30' },
  { id: 1, note: 'Sol', freq: 783.99, color: '#d4af37' },
  { id: 2, note: 'Do', freq: 523.25, color: '#b5243c' },
  { id: 3, note: 'Re', freq: 587.33, color: '#c89b2c' },
  { id: 4, note: 'La', freq: 880.0, color: '#7d1527' },
];
const MELODY_TARGET = [0, 0, 1, 2]; // Mi - Mi - Sol - Do (gentle festive motif)

function MelodyGadget({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);
  const [activeBell, setActiveBell] = useState<number | null>(null);
  const [wrongMsg, setWrongMsg] = useState('');
  const [solved, setSolved] = useState(false);

  const playDemo = () => {
    setWrongMsg('');
    MELODY_TARGET.forEach((bellId, i) => {
      window.setTimeout(() => {
        setActiveBell(bellId);
        soundEngine.playBellNote(BELLS[bellId].freq);
        window.setTimeout(() => setActiveBell(null), 320);
      }, i * 480);
    });
  };

  const handleTap = (id: number) => {
    if (solved) return;
    setActiveBell(id);
    soundEngine.playBellNote(BELLS[id].freq);
    window.setTimeout(() => setActiveBell(null), 320);

    if (id === MELODY_TARGET[progress]) {
      setWrongMsg('');
      const next = progress + 1;
      setProgress(next);
      if (next === MELODY_TARGET.length) {
        setSolved(true);
        soundEngine.playUnlockFanfare();
        window.setTimeout(onComplete, 700);
      }
    } else {
      setWrongMsg('Casi… sigue la campana iluminada para completar la melodía.');
      setProgress(0);
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="font-editorial max-w-lg text-xl text-[#5e2a34]">
        Toca las campanas en orden para despertar la melodía de Navidad:
        <span className="ml-1.5 font-semibold text-[#9b1b30]">Mi · Mi · Sol · Do</span>
      </p>

      <button
        onClick={playDemo}
        className="mt-4 cursor-pointer border-b border-[#d4af37] pb-0.5 text-xs font-medium tracking-[0.14em] text-[#8a6212] uppercase transition-colors hover:text-[#3b0a14]"
      >
        Escuchar melodía guía
      </button>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3 sm:mt-10 sm:gap-6">
        {BELLS.map((bell) => {
          const isNextHint = !solved && bell.id === MELODY_TARGET[progress];
          const isLit = activeBell === bell.id;
          return (
            <button
              key={bell.id}
              onClick={() => handleTap(bell.id)}
              className={`group flex h-20 w-[76px] cursor-pointer flex-col items-center justify-center border transition-all duration-200 active:scale-95 sm:h-28 sm:w-24 ${
                isLit
                  ? 'animate-bell-swing scale-105 border-[#d4af37] bg-[#fff4d2]'
                  : isNextHint
                    ? 'border-[#d4af37] bg-[#fffdf9] shadow-[0_0_24px_rgba(212,175,55,0.28)]'
                    : 'border-[#e4d6c2] bg-[#fffdf9] hover:border-[#c89b2c]'
              }`}
            >
              <Bell
                className="h-6 w-6 transition-transform duration-200 group-hover:rotate-6 sm:h-7 sm:w-7"
                style={{ color: bell.color }}
              />
              <span className="mt-1.5 font-display text-sm text-[#3b0a14] sm:mt-2 sm:text-base">{bell.note}</span>
              {isNextHint && (
                <span className="mt-0.5 text-[10px] tracking-[0.12em] text-[#8a6212] uppercase sm:mt-1 sm:tracking-[0.14em]">
                  Tocar
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Note progress dots (minimal text) */}
      <div className="mt-8 flex items-center gap-3 text-xs tracking-[0.18em] text-[#8a6212] uppercase">
        <span>Notas</span>
        <span className="tabular-nums text-[#3b0a14]">
          {progress} / {MELODY_TARGET.length}
        </span>
      </div>

      {wrongMsg && <p className="mt-3 text-xs text-[#9b1b30]">{wrongMsg}</p>}
      {solved && (
        <p className="mt-3 font-editorial text-lg text-[#8a6212] italic">
          ¡Hermosa melodía! Desbloqueando el siguiente preludio…
        </p>
      )}
    </div>
  );
}

/* -------------------------------------------------------------
 * GADGET 2: Bola de Nieve Interactiva (Shake or swipe!)
 * ------------------------------------------------------------- */
function SnowglobeGadget({ onComplete }: { onComplete: () => void }) {
  const [energy, setEnergy] = useState(0);
  const [shaking, setShaking] = useState(false);
  const [solved, setSolved] = useState(false);
  const lastMoveRef = useRef(0);
  const flakesRef = useRef(
    Array.from({ length: 42 }, () => ({
      x: 10 + Math.random() * 80,
      y: 12 + Math.random() * 68,
      size: 2 + Math.random() * 3.5,
      gold: Math.random() > 0.6,
      speed: 0.7 + Math.random() * 1.4,
    }))
  );

  const addShake = (amount: number) => {
    if (solved) return;
    setShaking(true);
    soundEngine.playFlowerChime(energy / 100);
    setEnergy((prev) => {
      const next = Math.min(100, prev + amount);
      if (next >= 100) {
        setSolved(true);
        soundEngine.playUnlockFanfare();
        window.setTimeout(onComplete, 750);
      }
      return next;
    });
    window.setTimeout(() => setShaking(false), 380);
  };

  const handlePointerMove = () => {
    const now = performance.now();
    if (now - lastMoveRef.current > 65) {
      lastMoveRef.current = now;
      addShake(6);
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="font-editorial max-w-lg text-xl text-[#5e2a34]">
        Agita la bola de nieve pasando el cursor de lado a lado o pulsando el botón hasta llenarla de magia dorada.
      </p>

      <div
        onPointerMove={handlePointerMove}
        onClick={() => addShake(22)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            addShake(24);
          }
        }}
        aria-label="Agitar la bola de nieve navideña"
        className={`relative mt-7 flex h-48 w-48 cursor-grab touch-pan-y items-center justify-center rounded-full border-2 border-[#d4af37]/70 bg-gradient-to-b from-[#4a0715] via-[#6e1024] to-[#2b040c] shadow-[inset_0_0_32px_rgba(255,253,249,0.22),0_18px_40px_rgba(59,10,20,0.2)] transition-transform select-none active:cursor-grabbing sm:mt-8 sm:h-60 sm:w-60 ${
          shaking ? 'animate-globe-shake' : ''
        }`}
      >
        {/* Swirling inner snowflakes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
          {flakesRef.current.map((fl, idx) => (
            <span
              key={idx}
              className="absolute rounded-full transition-all duration-300"
              style={{
                left: `${fl.x}%`,
                top: `${shaking || energy > 35 ? ((fl.y + energy * 1.4) % 78) + 8 : 74 + (idx % 6) * 2}%`,
                width: `${fl.size}px`,
                height: `${fl.size}px`,
                backgroundColor: fl.gold ? '#f3dc98' : '#fffdf9',
                opacity: shaking ? 0.95 : 0.45 + (energy / 100) * 0.5,
              }}
            />
          ))}

          {/* Tiny snowy cabin & pines */}
          <svg viewBox="0 0 200 120" className="absolute inset-x-0 bottom-0 h-32 w-full">
            <path d="M0,95 Q100,66 200,95 L200,120 L0,120 Z" fill="#fffdf9" />
            {/* Pines */}
            <path d="M46,84 L58,50 L70,84 Z" fill="#2d4c3b" />
            <path d="M132,84 L144,46 L156,84 Z" fill="#2d4c3b" />
            {/* Cozy Ivory & Ruby House */}
            <rect x="78" y="64" width="44" height="28" fill="#f8f2e7" />
            <path d="M72,66 L100,44 L128,66 Z" fill="#9b1b30" />
            <rect x="95" y="75" width="10" height="17" fill="#9b1b30" />
            <rect x="83" y="71" width="7" height="7" fill="#f3dc98" />
            <rect x="110" y="71" width="7" height="7" fill="#f3dc98" />
          </svg>
        </div>

        {/* Glass reflection highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-5 left-7 h-16 w-8 -rotate-25 rounded-full bg-white/18 blur-[2px]"
        />
      </div>

      {/* Ornate pedestal base */}
      <div className="-mt-3 h-6 w-32 rounded-t-sm border-b-4 border-[#b6891f] bg-gradient-to-r from-[#5c0b1b] via-[#8c162c] to-[#5c0b1b] sm:h-7 sm:w-40" />

      {/* Progress Line */}
      <div className="mt-6 w-full max-w-xs sm:mt-7">
        <div className="flex items-center justify-between text-xs tracking-[0.14em] text-[#5e2a34] uppercase">
          <span>Magia en el cristal</span>
          <span className="tabular-nums text-[#9b1b30]">{energy}%</span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden bg-[#e8dcc9]">
          <div
            className="h-full bg-gradient-to-r from-[#9b1b30] to-[#d4af37] transition-all duration-200"
            style={{ width: `${energy}%` }}
          />
        </div>
      </div>

      <button
        onClick={() => addShake(25)}
        disabled={solved}
        className="mt-6 min-h-[44px] cursor-pointer border border-[#9b1b30]/40 bg-[#fffdf9] px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-[#3b0a14] uppercase transition-colors hover:border-[#9b1b30] hover:bg-[#9b1b30] hover:text-[#fffdf9] active:scale-95 disabled:opacity-50"
      >
        {solved ? '¡Llena de nieve mágica!' : 'Agitar bola de nieve'}
      </button>
    </div>
  );
}

/* -------------------------------------------------------------
 * GADGET 3: Deseos en el Árbol (Light 3 gold ornaments)
 * ------------------------------------------------------------- */
const WISHES = [
  {
    id: 0,
    x: 100,
    y: 78,
    title: 'Alegría Serena',
    text: 'Que cada mañana del nuevo año te regale motivos suaves para sonreír.',
  },
  {
    id: 1,
    x: 74,
    y: 122,
    title: 'Luz Propia',
    text: 'Que nunca olvides lo especial que es tu forma de iluminar cualquier lugar.',
  },
  {
    id: 2,
    x: 126,
    y: 132,
    title: 'Abrazos que Abrigan',
    text: 'Que el frío de diciembre solo sea una excusa para estar cerca de quien quieres.',
  },
];

function WishesTreeGadget({ onComplete }: { onComplete: () => void }) {
  const [litIds, setLitIds] = useState<number[]>([]);
  const [latestWish, setLatestWish] = useState<string | null>(null);

  const handleLight = (wish: (typeof WISHES)[number]) => {
    if (litIds.includes(wish.id)) return;
    const next = [...litIds, wish.id];
    setLitIds(next);
    setLatestWish(`${wish.title}: ${wish.text}`);
    soundEngine.playBellNote(659.25 + wish.id * 110);

    if (next.length === WISHES.length) {
      soundEngine.playUnlockFanfare();
      window.setTimeout(onComplete, 1200);
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="font-editorial max-w-lg text-xl text-[#5e2a34]">
        Toca las tres esferas doradas del pino para encenderlas y descubrir tres deseos escritos para ti.
      </p>

      <div className="relative mt-6 h-60 w-56">
        <svg viewBox="0 0 200 215" className="h-full w-full">
          {/* Top Star */}
          <path
            d="M100 10 L105 24 L120 24 L108 32 L112 46 L100 37 L88 46 L92 32 L80 24 L95 24 Z"
            fill={litIds.length === 3 ? '#d4af37' : '#e0cfb3'}
          />
          {/* Minimal White & Gold Tree Tiers */}
          <path d="M100 36 L60 94 L140 94 Z" fill="#9b1b30" />
          <path d="M100 72 L46 138 L154 138 Z" fill="#7c1526" />
          <path d="M100 110 L32 182 L168 182 Z" fill="#5e0d1b" />
          {/* Trunk */}
          <rect x="88" y="182" width="24" height="22" fill="#8a6212" />

          {/* Interactive Ornaments */}
          {WISHES.map((w) => {
            const isLit = litIds.includes(w.id);
            return (
              <g
                key={w.id}
                onClick={() => handleLight(w)}
                className="cursor-pointer"
                role="button"
                aria-label={`Encender deseo ${w.title}`}
              >
                {isLit && <circle cx={w.x} cy={w.y} r="18" fill="#f6df91" opacity="0.38" />}
                <circle
                  cx={w.x}
                  cy={w.y}
                  r="11"
                  fill={isLit ? '#f6df91' : '#fffdf9'}
                  stroke="#d4af37"
                  strokeWidth="2.4"
                />
                {!isLit && (
                  <text
                    x={w.x}
                    y={w.y + 4}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#9b1b30"
                    fontWeight="600"
                  >
                    +
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mt-2 text-xs tracking-[0.18em] text-[#8a6212] uppercase tabular-nums">
        Deseos encendidos · {litIds.length} / {WISHES.length}
      </p>

      <div className="mt-4 min-h-[3.2rem] max-w-md px-4">
        {latestWish ? (
          <p className="font-editorial text-lg leading-snug text-[#3b0a14] italic">
            “{latestWish}”
          </p>
        ) : (
          <p className="text-xs text-[#7c535a]">
            Toca los círculos blancos con «+» sobre el árbol.
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------
 * GADGET 4: Estrella Guía (Trace the 5-star constellation key)
 * ------------------------------------------------------------- */
const CONSTELLATION = [
  { id: 1, x: 50, y: 14 },
  { id: 2, x: 76, y: 74 },
  { id: 3, x: 20, y: 38 },
  { id: 4, x: 80, y: 38 },
  { id: 5, x: 24, y: 74 },
];

function ConstellationKeyGadget({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0); // 0..5 connected
  const [solved, setSolved] = useState(false);

  const handleStarClick = (id: number) => {
    if (solved) return;
    if (id === step + 1) {
      soundEngine.playBellNote(523.25 + id * 115);
      const next = step + 1;
      setStep(next);
      if (next === CONSTELLATION.length) {
        setSolved(true);
        soundEngine.playUnlockFanfare();
        window.setTimeout(onComplete, 900);
      }
    }
  };

  return (
    <div className="flex flex-col items-center text-center">
      <p className="font-editorial max-w-lg text-xl text-[#5e2a34]">
        Une las 5 estrellas en orden para trazar la Estrella Guía y desbloquear la caja de regalo.
      </p>

      <div className="relative mt-6 h-60 w-full max-w-sm border border-[#d4af37]/30 bg-gradient-to-b from-[#2b040c] to-[#460714]">
        <svg viewBox="0 0 100 92" className="h-full w-full">
          {/* Lines already drawn */}
          {CONSTELLATION.slice(0, step).map((pt, idx) => {
            if (idx === 0) return null;
            const prev = CONSTELLATION[idx - 1];
            return (
              <line
                key={idx}
                x1={prev.x}
                y1={prev.y}
                x2={pt.x}
                y2={pt.y}
                stroke="#f3dc98"
                strokeWidth="0.9"
              />
            );
          })}
          {solved && (
            <line
              x1={CONSTELLATION[4].x}
              y1={CONSTELLATION[4].y}
              x2={CONSTELLATION[0].x}
              y2={CONSTELLATION[0].y}
              stroke="#f6df91"
              strokeWidth="1.2"
            />
          )}

          {/* Star nodes */}
          {CONSTELLATION.map((pt) => {
            const done = pt.id <= step;
            const isNext = pt.id === step + 1;
            return (
              <g
                key={pt.id}
                onClick={() => handleStarClick(pt.id)}
                className="cursor-pointer"
                role="button"
                aria-label={`Estrella número ${pt.id}`}
              >
                {(done || isNext) && (
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isNext ? 7.5 : 5.5}
                    fill="#f6df91"
                    opacity={isNext ? 0.35 : 0.22}
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isNext ? 4.4 : 3.8}
                  fill={done ? '#f6df91' : isNext ? '#fffdf9' : '#6c2432'}
                  stroke="#d4af37"
                  strokeWidth="0.8"
                />
                <text
                  x={pt.x}
                  y={pt.y + 1.4}
                  textAnchor="middle"
                  fontSize="3.8"
                  fill={done || isNext ? '#2b040c' : '#f3dc98'}
                  fontWeight="700"
                >
                  {pt.id}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="mt-4 text-xs tracking-[0.18em] text-[#8a6212] uppercase tabular-nums">
        {solved
          ? 'Estrella Guía completa · Caja desbloqueada'
          : `Siguiente estrella · ${step + 1} de 5`}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------
 * MAIN SEQUENTIAL WRAPPER: Renders ONE gadget at a time
 * ------------------------------------------------------------- */
export function SequentialGadgets({
  completedSteps,
  onStepComplete,
  onJumpToGift,
  onResetAll,
}: SequentialGadgetsProps) {
  const [activeIndex, setActiveIndex] = useState(Math.min(completedSteps, 3));
  const allDone = completedSteps >= 4;

  // Auto-advance view one by one whenever a prelude step is completed
  useEffect(() => {
    if (completedSteps < 4) {
      setActiveIndex(completedSteps);
    }
  }, [completedSteps]);

  const handleCompleteCurrent = (stepIdx: number) => {
    onStepComplete(stepIdx + 1);
  };

  return (
    <section
      id="preludios"
      className="relative w-full bg-[#f8f2e7] py-16 text-[#3b0a14] sm:py-28"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#9b1b30] uppercase">
            Capítulo 03 · Juegos Previos
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.85rem,5vw,3.1rem)] leading-tight font-medium text-[#3b0a14]">
            Cuatro pequeños preludios antes de la carta
          </h2>
          <p className="font-editorial mt-3 text-lg leading-relaxed text-[#5e2a34] sm:mt-4 sm:text-xl">
            Cada detalle aparece uno por uno como una llave mágica hacia la caja de regalo final.
          </p>
        </div>

        {/* Clean Unboxed Typographic Step Progress Rail */}
        <div className="mt-10 grid grid-cols-2 gap-x-2 gap-y-2 border-y border-[#d8c7ad] py-3 sm:mt-12 sm:grid-cols-4 sm:gap-x-4 sm:py-4">
          {STEP_LABELS.map((label, idx) => {
            const unlocked = idx <= completedSteps;
            const isDone = idx < completedSteps;
            const isCurrent = !allDone && idx === activeIndex;
            return (
              <button
                key={label}
                disabled={!unlocked}
                onClick={() => unlocked && setActiveIndex(idx)}
                className={`flex min-h-[38px] items-center justify-center gap-1.5 px-1 py-1 text-[11px] font-medium transition-colors sm:min-h-0 sm:gap-2 sm:text-xs whitespace-nowrap shrink-0 ${
                  isDone
                    ? 'cursor-pointer text-[#8a6212]'
                    : isCurrent
                      ? 'cursor-pointer text-[#9b1b30] underline underline-offset-4 sm:underline-offset-8'
                      : 'cursor-not-allowed text-[#a28a8e]'
                }`}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5 shrink-0 text-[#8a6212]" />
                ) : (
                  <span className="tabular-nums">{idx + 1}.</span>
                )}
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </div>

        {/* Single Active Prelude Stage */}
        <div className="mt-8 border border-[#d8c7ad] bg-[#fffdf9] px-4 py-8 shadow-[0_14px_40px_rgba(59,10,20,0.06)] sm:mt-10 sm:px-12 sm:py-12">
          {!allDone ? (
            <div key={activeIndex} className="animate-gadget-enter">
              <div className="mb-8 flex items-center justify-between text-xs tracking-[0.16em] text-[#8a6212] uppercase">
                <span className="tabular-nums">Preludio {activeIndex + 1} de 4</span>
                <span>{STEP_LABELS[activeIndex]}</span>
              </div>

              {activeIndex === 0 && (
                <MelodyGadget onComplete={() => handleCompleteCurrent(0)} />
              )}
              {activeIndex === 1 && (
                <SnowglobeGadget onComplete={() => handleCompleteCurrent(1)} />
              )}
              {activeIndex === 2 && (
                <WishesTreeGadget onComplete={() => handleCompleteCurrent(2)} />
              )}
              {activeIndex === 3 && (
                <ConstellationKeyGadget onComplete={() => handleCompleteCurrent(3)} />
              )}

              {/* Subtle Skip Escape Hatch so no one ever feels stuck */}
              <div className="mt-10 flex justify-end border-t border-[#efe4d2] pt-5">
                <button
                  onClick={() => handleCompleteCurrent(activeIndex)}
                  className="inline-flex cursor-pointer items-center gap-1 text-xs text-[#7c535a] transition-colors hover:text-[#9b1b30]"
                >
                  <span>{activeIndex < 3 ? 'Siguiente preludio' : 'Desbloquear regalo'}</span>
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="animate-gadget-enter flex flex-col items-center py-6 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border border-[#d4af37] bg-[#fff8e6]">
                <Star className="h-6 w-6 fill-[#d4af37] text-[#d4af37]" />
              </div>
              <h3 className="font-display mt-5 text-3xl font-medium text-[#3b0a14]">
                ¡Los cuatro preludios están completos!
              </h3>
              <p className="font-editorial mt-3 max-w-md text-xl text-[#5e2a34]">
                Tu caja de regalo iluminada ya está lista. Baja al final para abrirla y ver los fuegos artificiales.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={onJumpToGift}
                  className="inline-flex cursor-pointer items-center gap-2 bg-[#9b1b30] px-7 py-3 text-xs font-medium tracking-[0.14em] text-[#fffdf9] uppercase transition-colors hover:bg-[#7c1526]"
                >
                  <Sparkles className="h-4 w-4 text-[#f3dc98]" />
                  <span>Ir a mi caja de regalo</span>
                </button>
                <button
                  onClick={onResetAll}
                  className="inline-flex cursor-pointer items-center gap-1.5 px-4 py-3 text-xs text-[#7c535a] transition-colors hover:text-[#3b0a14]"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Volver a jugar</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
