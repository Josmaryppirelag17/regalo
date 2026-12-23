import { useEffect, useState } from 'react';
import { Gift, Heart, Lock, PenLine, RotateCcw, Sparkles, X } from 'lucide-react';
import { soundEngine } from '../lib/soundEngine';

type LedMode = 'twinkle' | 'chase' | 'steady';

interface LetterContent {
  recipient: string;
  greeting: string;
  body: string;
  closing: string;
  sender: string;
}

const DEFAULT_LETTER: LetterContent = {
  recipient: 'Mi persona favorita',
  greeting: 'Querida estrella de diciembre,',
  body: `Esta Navidad quise regalarte algo distinto a lo de siempre: un pequeño rincón lleno de nieve, luces doradas y música hecha solo para detener el tiempo un instante contigo.

Gracias por tu risa que abriga más que cualquier bufanda, por la calma bonita que dejas donde pasas y por convertir los días sencillos en recuerdos que siempre quiero guardar.

Ojalá este nuevo año llegue cargado de sueños cumplidos, noches tranquilas bajo un cielo despejado y motivos hermosos para celebrar la vida. Que nunca te falte magia, ternura ni luz propia.`,
  closing: 'Con todo mi cariño, esta Navidad y siempre,',
  sender: 'Alguien que te quiere mucho',
};

const STORAGE_KEY = 'navidad_contigo_letter_v1';

const LED_COLORS = ['#ffe38d', '#ff526f', '#fffdf9', '#f6ba57'];

function LedStringBorder({ mode }: { mode: LedMode }) {
  const horizCount = 18;
  const vertCount = 12;

  const bulbStyle = (index: number, color: string) => {
    const common = {
      backgroundColor: color,
      boxShadow: `0 0 8px 2px ${color}, 0 0 18px 4px ${color}88`,
    };
    if (mode === 'steady') {
      return { ...common, opacity: 0.96 };
    }
    if (mode === 'chase') {
      return {
        ...common,
        animation: `led-chase 1.8s ease-in-out ${(index % 4) * 0.45}s infinite`,
      };
    }
    return {
      ...common,
      animation: `${index % 2 === 0 ? 'led-twinkle-a' : 'led-twinkle-b'} ${1.6 + (index % 5) * 0.25}s ease-in-out ${(index % 6) * 0.18}s infinite`,
    };
  };

  return (
    <div aria-hidden="true" className="pointer-events-none absolute -inset-3 z-20 sm:-inset-4">
      {/* Subtle dark green/gold braided wire frame */}
      <div className="absolute inset-2 rounded-[20px] border border-[#2b4d37]/80 shadow-[0_0_24px_rgba(212,175,55,0.12)]" />

      {/* Top LED Strand */}
      <div className="absolute top-0 right-5 left-5 flex items-center justify-between sm:right-6 sm:left-6">
        {Array.from({ length: horizCount }).map((_, i) => {
          const color = LED_COLORS[i % LED_COLORS.length];
          return (
            <div key={`t-${i}`} className={`${i % 2 === 1 ? 'hidden sm:flex' : 'flex'} flex-col items-center`}>
              <div className="h-1.5 w-1.5 rounded-t-[2px] bg-[#213b2a] sm:h-2 sm:w-2" />
              <div className="h-3 w-2 rounded-full sm:h-3.5 sm:w-2.5" style={bulbStyle(i, color)} />
            </div>
          );
        })}
      </div>

      {/* Bottom LED Strand */}
      <div className="absolute right-5 bottom-0 left-5 flex items-center justify-between sm:right-6 sm:left-6">
        {Array.from({ length: horizCount }).map((_, i) => {
          const color = LED_COLORS[(i + 2) % LED_COLORS.length];
          return (
            <div key={`b-${i}`} className={`${i % 2 === 1 ? 'hidden sm:flex' : 'flex'} flex-col-reverse items-center`}>
              <div className="h-1.5 w-1.5 rounded-b-[2px] bg-[#213b2a] sm:h-2 sm:w-2" />
              <div className="h-3 w-2 rounded-full sm:h-3.5 sm:w-2.5" style={bulbStyle(i + 1, color)} />
            </div>
          );
        })}
      </div>

      {/* Left LED Strand */}
      <div className="absolute top-7 bottom-7 left-0 flex flex-col items-center justify-between sm:top-8 sm:bottom-8">
        {Array.from({ length: vertCount }).map((_, i) => {
          const color = LED_COLORS[(i + 1) % LED_COLORS.length];
          return (
            <div key={`l-${i}`} className={`${i % 2 === 1 ? 'hidden sm:flex' : 'flex'} items-center`}>
              <div className="h-1.5 w-1.5 rounded-l-[2px] bg-[#213b2a] sm:h-2 sm:w-2" />
              <div className="h-2 w-3 rounded-full sm:h-2.5 sm:w-3.5" style={bulbStyle(i + 2, color)} />
            </div>
          );
        })}
      </div>

      {/* Right LED Strand */}
      <div className="absolute top-7 right-0 bottom-7 flex flex-col items-center justify-between sm:top-8 sm:bottom-8">
        {Array.from({ length: vertCount }).map((_, i) => {
          const color = LED_COLORS[(i + 3) % LED_COLORS.length];
          return (
            <div key={`r-${i}`} className={`${i % 2 === 1 ? 'hidden sm:flex' : 'flex'} flex-row-reverse items-center`}>
              <div className="h-1.5 w-1.5 rounded-r-[2px] bg-[#213b2a] sm:h-2 sm:w-2" />
              <div className="h-2 w-3 rounded-full sm:h-2.5 sm:w-3.5" style={bulbStyle(i + 3, color)} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface GiftBoxAndLetterProps {
  unlocked: boolean;
  completedSteps: number;
  cursorX: number;
  cursorY: number;
  onOpenGift: () => void;
  onReplayFireworks: () => void;
  onJumpToPreludes: () => void;
  onUnlockDirect: () => void;
}

export function GiftBoxAndLetter({
  unlocked,
  completedSteps,
  cursorX,
  cursorY,
  onOpenGift,
  onReplayFireworks,
  onJumpToPreludes,
  onUnlockDirect,
}: GiftBoxAndLetterProps) {
  const [ledMode, setLedMode] = useState<LedMode>('twinkle');
  const [stage, setStage] = useState<'closed' | 'opening' | 'open'>('closed');
  const [editing, setEditing] = useState(false);
  const [letter, setLetter] = useState<LetterContent>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved) as LetterContent;
    } catch {
      // Ignore storage access errors
    }
    return DEFAULT_LETTER;
  });

  const [draft, setDraft] = useState<LetterContent>(letter);

  useEffect(() => {
    setDraft(letter);
  }, [letter]);

  const handleGiftClick = () => {
    if (!unlocked) {
      soundEngine.playChime([392, 349.23], 0.08, 0.14);
      return;
    }
    if (stage !== 'closed') return;
    setStage('opening');
    soundEngine.playGiftOpen();
    onOpenGift();
    window.setTimeout(() => {
      setStage('open');
    }, 820);
  };

  const handleCloseBox = () => {
    setStage('closed');
    setEditing(false);
  };

  const handleSaveLetter = (e: React.FormEvent) => {
    e.preventDefault();
    setLetter(draft);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    } catch {
      // Ignore storage errors
    }
    setEditing(false);
    soundEngine.playChime([587.33, 739.99, 880], 0.06, 0.15);
  };

  const handleRestoreDefault = () => {
    setDraft(DEFAULT_LETTER);
    setLetter(DEFAULT_LETTER);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <section
      id="carta-regalo"
      className="velvet-stage relative w-full overflow-hidden py-16 sm:py-28"
    >
      {/* Ambient soft warm radial bokeh behind the LED frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl sm:h-[680px] sm:w-[680px]"
        style={{
          background:
            'radial-gradient(circle, rgba(243, 220, 152, 0.25) 0%, rgba(196, 30, 58, 0.22) 48%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-4xl px-5 sm:px-10">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <p className="text-xs font-medium tracking-[0.22em] text-[#f3dc98] uppercase">
            Gran Final · Tu Regalo
          </p>
          <h2 className="font-display gold-foil-text mt-3 text-[clamp(1.9rem,6vw,3.4rem)] leading-tight font-medium">
            La caja de regalo y tu carta
          </h2>
          <p className="font-editorial mt-3 text-lg leading-relaxed text-[#f8f2e7]/85 sm:mt-4 sm:text-xl">
            Rodeada de luces navideñas parpadeantes, guarda un mensaje especial y una lluvia de fuegos artificiales al abrirla.
          </p>
        </div>

        {/* LED-FRAMED SECTION CONTAINER */}
        <div className="relative mx-1 sm:mx-0">
          <LedStringBorder mode={ledMode} />

          <div className="relative z-10 rounded-2xl border border-[#d4af37]/35 bg-[#230309]/92 px-4 py-8 shadow-[0_24px_70px_rgba(0,0,0,0.55)] backdrop-blur-sm sm:px-12 sm:py-14">
            {/* LED Controls Bar */}
            <div className="mb-8 flex flex-col gap-3 border-b border-[#d4af37]/20 pb-4 sm:mb-10 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-center text-xs tracking-[0.16em] text-[#f3dc98]/90 uppercase sm:text-left">
                Luces LED navideñas
              </p>
              <div className="grid grid-cols-3 gap-1 bg-[#360711] p-1 sm:flex sm:items-center">
                {(
                  [
                    { id: 'twinkle', label: 'Parpadeo' },
                    { id: 'chase', label: 'Cascada' },
                    { id: 'steady', label: 'Cálida' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setLedMode(item.id);
                      soundEngine.playBellNote(783.99);
                    }}
                    className={`min-h-[38px] cursor-pointer px-2 py-1 text-xs font-medium transition-colors sm:min-h-0 sm:px-3 whitespace-nowrap shrink-0 ${
                      ledMode === item.id
                        ? 'bg-[#d4af37] text-[#230309]'
                        : 'text-[#f8f2e7]/75 hover:text-[#fffdf9]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* STAGE 1 & 2: GIFT BOX */}
            {stage !== 'open' && (
              <div className="flex flex-col items-center py-6 text-center">
                {/* Interactive 3D-tilting Gift Box */}
                <button
                  onClick={handleGiftClick}
                  aria-label={unlocked ? 'Abrir caja de regalo' : 'Caja de regalo aún cerrada'}
                  className="group relative flex h-56 w-56 cursor-pointer items-center justify-center active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#f3dc98] sm:h-64 sm:w-64"
                  style={{
                    transform: `perspective(800px) rotateY(${cursorX * 12}deg) rotateX(${cursorY * -8}deg)`,
                    transition: 'transform 220ms ease-out',
                  }}
                >
                  {/* Ambient radial glow beneath box */}
                  <div
                    aria-hidden="true"
                    className="absolute bottom-2 h-10 w-44 rounded-full bg-[#d4af37]/30 blur-xl transition-transform duration-300 group-hover:scale-110 sm:w-52"
                  />

                  <div className="relative flex scale-90 flex-col items-center sm:scale-100">
                    {/* Gift Box Lid & Ribbon Bow */}
                    <div
                      className={`relative z-20 flex flex-col items-center ${
                        stage === 'opening' ? 'animate-lid-lift' : 'transition-transform duration-300 group-hover:-translate-y-2'
                      }`}
                    >
                      {/* Satin Ivory & Gold Bow */}
                      <svg width="118" height="44" viewBox="0 0 118 44" className="-mb-2 drop-shadow-md">
                        <path
                          d="M59 34 C42 6, 8 4, 18 28 C23 40, 48 38, 59 34 Z"
                          fill="#f6e09c"
                          stroke="#c89b2c"
                          strokeWidth="1.5"
                        />
                        <path
                          d="M59 34 C76 6, 110 4, 100 28 C95 40, 70 38, 59 34 Z"
                          fill="#f6e09c"
                          stroke="#c89b2c"
                          strokeWidth="1.5"
                        />
                        <circle cx="59" cy="32" r="9" fill="#d4af37" stroke="#fffdf9" strokeWidth="1.5" />
                      </svg>

                      {/* Lid Body */}
                      <div className="relative h-12 w-52 rounded-sm border border-[#f3dc98]/55 bg-gradient-to-b from-[#b52038] to-[#871226] shadow-lg">
                        <div className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 bg-gradient-to-r from-[#c89b2c] via-[#f6e09c] to-[#c89b2c]" />
                      </div>
                    </div>

                    {/* Gift Box Base */}
                    <div className="relative -mt-1 flex h-36 w-44 items-center justify-center rounded-b-sm border-x border-b border-[#f3dc98]/40 bg-gradient-to-b from-[#9b1b30] via-[#7c1224] to-[#560a18] shadow-[0_24px_50px_rgba(0,0,0,0.55)]">
                      {/* Vertical gold satin ribbon */}
                      <div className="absolute inset-y-0 left-1/2 w-8 -translate-x-1/2 bg-gradient-to-r from-[#c89b2c] via-[#f6e09c] to-[#c89b2c]" />
                      {/* Horizontal ivory & gold band */}
                      <div className="absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 bg-gradient-to-b from-[#fffdf9] via-[#f3dc98] to-[#e5ca7e] opacity-90" />
                      {/* Wax Seal / Lock emblem */}
                      <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#fffdf9]/70 bg-[#6b0d1e] shadow-md">
                        {unlocked ? (
                          <Gift className="h-5 w-5 text-[#f3dc98]" />
                        ) : (
                          <Lock className="h-4 w-4 text-[#f3dc98]" />
                        )}
                      </div>
                    </div>
                  </div>
                </button>

                {unlocked ? (
                  <>
                    <h3 className="font-display mt-6 text-2xl text-[#fffdf9] sm:text-3xl">
                      Para: {letter.recipient}
                    </h3>
                    <p className="font-editorial mt-2 max-w-md text-xl text-[#f3dc98] italic">
                      Haz clic en la caja de regalo para desatar el listón, encender los fuegos artificiales y desplegar tu carta.
                    </p>
                    <button
                      onClick={handleGiftClick}
                      className="mt-7 inline-flex cursor-pointer items-center gap-2 border border-[#f3dc98] bg-[#d4af37] px-8 py-3.5 text-xs font-semibold tracking-[0.16em] text-[#230309] uppercase transition-all hover:bg-[#f3dc98]"
                    >
                      <Sparkles className="h-4 w-4" />
                      <span>Abrir mi regalo</span>
                    </button>
                  </>
                ) : (
                  <>
                    <h3 className="font-display mt-6 text-2xl text-[#fffdf9]">
                      El sello se abre al completar los 4 preludios
                    </h3>
                    <p className="mt-2 max-w-md text-sm text-[#f8f2e7]/75 tabular-nums">
                      Llevas {completedSteps} de 4 juegos previos completados.
                    </p>
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
                      <button
                        onClick={onJumpToPreludes}
                        className="cursor-pointer border border-[#d4af37] bg-[#5c0b1b] px-6 py-2.5 text-xs font-medium tracking-[0.14em] text-[#fffdf9] uppercase transition-colors hover:bg-[#821227]"
                      >
                        Completar preludios
                      </button>
                      <button
                        onClick={onUnlockDirect}
                        className="cursor-pointer border-b border-[#f3dc98]/50 pb-0.5 text-xs text-[#f3dc98] transition-colors hover:text-[#fffdf9]"
                      >
                        Abrir caja de todos modos
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* STAGE 3: UNFOLDED PERSONALIZED LETTER */}
            {stage === 'open' && (
              <div className="animate-letter-unfold">
                <div className="paper-texture relative mx-auto max-w-2xl border border-[#d4af37]/70 p-6 text-[#3b0a14] shadow-[0_24px_60px_rgba(0,0,0,0.4)] sm:p-12">
                  {/* Delicate gold inner border */}
                  <div className="pointer-events-none absolute inset-2.5 border border-[#d4af37]/40 sm:inset-3" />

                  {/* Corner flourish SVGs */}
                  {[
                    'top-2 left-2',
                    'top-2 right-2 rotate-90',
                    'bottom-2 right-2 rotate-180',
                    'bottom-2 left-2 -rotate-90',
                  ].map((pos, idx) => (
                    <svg
                      key={idx}
                      viewBox="0 0 28 28"
                      className={`pointer-events-none absolute h-6 w-6 text-[#c89b2c] ${pos}`}
                      fill="none"
                    >
                      <path d="M2 24 V6 Q2 2 6 2 H24" stroke="currentColor" strokeWidth="1.2" />
                      <circle cx="8" cy="8" r="1.6" fill="currentColor" />
                    </svg>
                  ))}

                  <div className="relative z-10">
                    <div className="flex items-center justify-between border-b border-[#e4d6c2] pb-4 text-xs tracking-[0.2em] text-[#9b1b30] uppercase">
                      <span>25 de Diciembre</span>
                      <span>Para {letter.recipient}</span>
                    </div>

                    <h3 className="font-display mt-7 text-2xl font-medium text-[#3b0a14] sm:text-3xl">
                      {letter.greeting}
                    </h3>

                    <div className="font-editorial mt-5 space-y-4 text-xl leading-[1.68] whitespace-pre-line text-[#4a1c26]">
                      {letter.body}
                    </div>

                    <div className="mt-9 flex flex-col items-end text-right">
                      <p className="font-editorial text-lg text-[#6e3440] italic">
                        {letter.closing}
                      </p>
                      <p className="font-display mt-1 text-2xl font-medium text-[#9b1b30]">
                        {letter.sender}
                      </p>
                      <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#9b1b30] text-[#f3dc98] shadow-sm">
                        <Heart className="h-4 w-4 fill-current" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions below letter */}
                <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                  <button
                    onClick={onReplayFireworks}
                    className="inline-flex cursor-pointer items-center gap-2 bg-[#d4af37] px-6 py-2.5 text-xs font-semibold tracking-[0.14em] text-[#230309] uppercase transition-colors hover:bg-[#f3dc98]"
                  >
                    <Sparkles className="h-4 w-4" />
                    <span>Más fuegos artificiales</span>
                  </button>
                  <button
                    onClick={() => setEditing((v) => !v)}
                    className="inline-flex cursor-pointer items-center gap-2 border border-[#d4af37]/50 px-5 py-2.5 text-xs font-medium tracking-[0.14em] text-[#fffdf9] uppercase transition-colors hover:border-[#f3dc98] hover:text-[#f3dc98]"
                  >
                    <PenLine className="h-3.5 w-3.5" />
                    <span>Personalizar carta</span>
                  </button>
                  <button
                    onClick={handleCloseBox}
                    className="inline-flex cursor-pointer items-center gap-1.5 px-4 py-2.5 text-xs text-[#f8f2e7]/75 transition-colors hover:text-[#fffdf9]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Cerrar caja</span>
                  </button>
                </div>

                {/* Optional Inline Letter Personalization Form */}
                {editing && (
                  <form
                    onSubmit={handleSaveLetter}
                    className="mx-auto mt-8 max-w-2xl border border-[#d4af37]/35 bg-[#31050f] p-6 text-left"
                  >
                    <div className="mb-4 flex items-center justify-between">
                      <h4 className="font-display text-xl text-[#f3dc98]">
                        Personalizar tu dedicatoria
                      </h4>
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="cursor-pointer text-[#f8f2e7]/70 hover:text-[#fffdf9]"
                        aria-label="Cerrar editor"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <label className="block text-xs text-[#f3dc98]">
                        Nombre de ella (destinataria)
                        <input
                          type="text"
                          value={draft.recipient}
                          onChange={(e) => setDraft({ ...draft, recipient: e.target.value })}
                          className="mt-1.5 w-full border border-[#d4af37]/30 bg-[#1e0308] px-3 py-2.5 text-base text-[#fffdf9] focus:border-[#f3dc98] focus:outline-none sm:py-2 sm:text-sm"
                        />
                      </label>
                      <label className="block text-xs text-[#f3dc98]">
                        Tu firma (remitente)
                        <input
                          type="text"
                          value={draft.sender}
                          onChange={(e) => setDraft({ ...draft, sender: e.target.value })}
                          className="mt-1.5 w-full border border-[#d4af37]/30 bg-[#1e0308] px-3 py-2.5 text-base text-[#fffdf9] focus:border-[#f3dc98] focus:outline-none sm:py-2 sm:text-sm"
                        />
                      </label>
                    </div>

                    <label className="mt-4 block text-xs text-[#f3dc98]">
                      Saludo inicial
                      <input
                        type="text"
                        value={draft.greeting}
                        onChange={(e) => setDraft({ ...draft, greeting: e.target.value })}
                        className="mt-1.5 w-full border border-[#d4af37]/30 bg-[#1e0308] px-3 py-2.5 text-base text-[#fffdf9] focus:border-[#f3dc98] focus:outline-none sm:py-2 sm:text-sm"
                      />
                    </label>

                    <label className="mt-4 block text-xs text-[#f3dc98]">
                      Mensaje de la carta
                      <textarea
                        rows={5}
                        value={draft.body}
                        onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                        className="mt-1.5 w-full border border-[#d4af37]/30 bg-[#1e0308] px-3 py-2.5 text-base leading-relaxed text-[#fffdf9] focus:border-[#f3dc98] focus:outline-none sm:py-2 sm:text-sm"
                      />
                    </label>

                    <label className="mt-4 block text-xs text-[#f3dc98]">
                      Despedida
                      <input
                        type="text"
                        value={draft.closing}
                        onChange={(e) => setDraft({ ...draft, closing: e.target.value })}
                        className="mt-1.5 w-full border border-[#d4af37]/30 bg-[#1e0308] px-3 py-2.5 text-base text-[#fffdf9] focus:border-[#f3dc98] focus:outline-none sm:py-2 sm:text-sm"
                      />
                    </label>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={handleRestoreDefault}
                        className="cursor-pointer text-xs text-[#f8f2e7]/70 underline-offset-4 hover:text-[#f3dc98] hover:underline"
                      >
                        Restaurar carta original
                      </button>
                      <button
                        type="submit"
                        className="cursor-pointer bg-[#d4af37] px-6 py-2 text-xs font-semibold tracking-[0.14em] text-[#230309] uppercase transition-colors hover:bg-[#f3dc98]"
                      >
                        Guardar carta
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
