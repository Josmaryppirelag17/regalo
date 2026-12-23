import { useEffect, useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ParallaxHeroProps {
  cursorX: number;
  cursorY: number;
  scrollY: number;
  onBeginJourney: () => void;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isChristmasDay: boolean;
}

function getChristmasCountdown(): TimeLeft {
  const now = new Date();
  const year = now.getFullYear();
  const isTodayChristmas = now.getMonth() === 11 && now.getDate() === 25;

  if (isTodayChristmas) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isChristmasDay: true };
  }

  let target = new Date(year, 11, 25, 0, 0, 0);
  if (now.getTime() > target.getTime()) {
    target = new Date(year + 1, 11, 25, 0, 0, 0);
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isChristmasDay: false };
}

const GOLD_STARS = [
  { x: '11%', y: '18%', s: 10, d: '0s', p: 1.4 },
  { x: '24%', y: '14%', s: 6, d: '1.1s', p: 0.9 },
  { x: '37%', y: '24%', s: 8, d: '0.5s', p: 1.2 },
  { x: '68%', y: '16%', s: 11, d: '1.8s', p: 1.6 },
  { x: '81%', y: '26%', s: 7, d: '0.8s', p: 1.1 },
  { x: '89%', y: '14%', s: 9, d: '2.1s', p: 1.5 },
  { x: '16%', y: '44%', s: 7, d: '1.4s', p: 0.8 },
  { x: '84%', y: '48%', s: 8, d: '0.4s', p: 1.3 },
];

export function ParallaxHero({ cursorX, cursorY, scrollY, onBeginJourney }: ParallaxHeroProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getChristmasCountdown());
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeLeft(getChristmasCountdown());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const pad = (n: number) => String(n).padStart(2, '0');
  const clampedScroll = Math.min(scrollY, 900);

  return (
    <section className="relative flex min-h-[100svh] w-full flex-col items-center justify-center overflow-hidden bg-[#2b040c]">
      {/* Parallax Background Photo */}
      <div
        className="pointer-events-none absolute -inset-10 transition-transform duration-300 ease-out"
        style={{
          transform: `translate3d(${cursorX * -18}px, ${cursorY * -14 + clampedScroll * 0.28}px, 0) scale(1.06)`,
        }}
      >
        {!imgFailed ? (
          <img
            src="/src/assets/images/hero_christmas_evening_1798033257833.jpg"
            alt="Noche navideña con árboles nevados y luces doradas"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-bottom"
          />
        ) : (
          <div className="velvet-stage h-full w-full" />
        )}
        <div className="absolute inset-0 bg-gradient-to-b from-[#2b040c]/65 via-[#3d0611]/40 to-[#24030a]/90" />
      </div>

      {/* Subtle golden glow halo following cursor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[340px] w-[340px] rounded-full opacity-40 blur-3xl transition-transform duration-500 ease-out sm:h-[520px] sm:w-[520px]"
        style={{
          background:
            'radial-gradient(circle, rgba(243, 220, 152, 0.34) 0%, rgba(196, 30, 58, 0.16) 45%, transparent 72%)',
          transform: `translate3d(${cursorX * 95}px, ${cursorY * 65}px, 0)`,
        }}
      />

      {/* Twinkling Gold Stars Layer */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {GOLD_STARS.map((star, idx) => (
          <svg
            key={idx}
            viewBox="0 0 24 24"
            className="absolute text-[#f3dc98]"
            style={{
              left: star.x,
              top: star.y,
              width: `${star.s * 1.7}px`,
              height: `${star.s * 1.7}px`,
              animation: `twinkle-star 3.6s ease-in-out ${star.d} infinite`,
              transform: `translate3d(${cursorX * -26 * star.p}px, ${cursorY * -20 * star.p}px, 0)`,
            }}
          >
            <path
              fill="currentColor"
              d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z"
            />
          </svg>
        ))}
      </div>

      {/* Animated Santa Sleigh flying gently across the moonlit sky */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[14%] left-0 w-full overflow-hidden sm:top-[18%]"
        style={{
          transform: `translate3d(0, ${cursorY * -12 + clampedScroll * 0.14}px, 0)`,
        }}
      >
        <div className="animate-sleigh inline-flex items-end opacity-85">
          <svg
            width="230"
            height="58"
            viewBox="0 0 230 58"
            className="w-[165px] drop-shadow-[0_0_12px_rgba(243,220,152,0.55)] sm:w-[230px]"
            fill="none"
          >
            {/* Golden stardust trail */}
            <circle cx="10" cy="40" r="1.6" fill="#f3dc98" opacity="0.5" />
            <circle cx="24" cy="36" r="1.2" fill="#fffdf9" opacity="0.65" />
            <circle cx="38" cy="42" r="1.8" fill="#f3dc98" opacity="0.7" />
            {/* Sleigh runner & body */}
            <path
              d="M46 43 C62 47, 88 47, 102 38 C105 36, 107 32, 104 31 C100 30, 99 35, 95 36 L60 36 C56 36, 54 31, 51 28 L49 38 C45 38, 43 41, 46 43 Z"
              fill="#f3dc98"
            />
            <path d="M52 29 L62 24 L82 26 L92 34 L57 34 Z" fill="#f6e6b4" />
            {/* Santa silhouette inside sleigh */}
            <circle cx="71" cy="19" r="5" fill="#fffdf9" />
            <path d="M66 16 L71 8 L77 16 Z" fill="#d9425a" />
            <circle cx="71" cy="7.5" r="1.8" fill="#fffdf9" />
            <path d="M63 30 C64 23, 76 23, 78 30 Z" fill="#d9425a" />
            {/* Golden reins */}
            <path
              d="M94 31 Q116 26 135 28 M152 28 Q168 25 182 27"
              stroke="#f3dc98"
              strokeWidth="0.9"
              opacity="0.7"
            />
            {/* Reindeer 1 */}
            <g transform="translate(124, 15)">
              <ellipse cx="14" cy="16" rx="9" ry="5" fill="#f3dc98" />
              <path d="M21 13 L25 6 L29 8 L25 15 Z" fill="#f3dc98" />
              <path d="M25 6 L23 1 M27 6 L30 1" stroke="#f3dc98" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M9 20 L6 28 M13 20 L13 28 M19 19 L23 26 M21 19 L26 24" stroke="#f3dc98" strokeWidth="1.5" strokeLinecap="round" />
            </g>
            {/* Reindeer 2 (lead) */}
            <g transform="translate(174, 12)">
              <ellipse cx="14" cy="16" rx="9" ry="5" fill="#fff4cf" />
              <path d="M21 13 L25 6 L29 8 L25 15 Z" fill="#fff4cf" />
              <path d="M25 6 L23 1 M27 6 L30 1" stroke="#fff4cf" strokeWidth="1.2" strokeLinecap="round" />
              <circle cx="30" cy="8.5" r="2" fill="#e63950" />
              <path d="M9 20 L6 28 M13 20 L13 28 M19 19 L23 26 M21 19 L26 24" stroke="#fff4cf" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </svg>
        </div>
      </div>

      {/* Center Editorial Content */}
      <div
        className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-5 pt-20 pb-20 text-center transition-transform duration-300 ease-out sm:px-6 sm:pt-16"
        style={{
          transform: `translate3d(${cursorX * 14}px, ${cursorY * 10 - clampedScroll * 0.1}px, 0)`,
        }}
      >
        <p className="font-editorial text-sm tracking-[0.2em] text-[#f3dc98] uppercase sm:text-xl sm:tracking-[0.22em]">
          Edición Especial · 25 de Diciembre
        </p>

        <div className="my-4 h-px w-20 bg-gradient-to-r from-transparent via-[#d4af37] to-transparent sm:my-5 sm:w-24" />

        <h1 className="font-display gold-foil-text text-[clamp(2.4rem,9vw,5.4rem)] leading-[1.08] font-medium tracking-tight">
          Para Ti, esta Navidad
        </h1>

        <p className="font-editorial mt-4 max-w-xl text-lg leading-relaxed text-[#f8f2e7]/92 italic sm:mt-5 sm:text-2xl">
          Un pequeño universo de nieve, flores, música y sorpresas guardado en una caja de regalo.
        </p>

        {/* Live Christmas Countdown */}
        <div className="mt-9 w-full max-w-2xl border-y border-[#d4af37]/30 px-2 py-5 backdrop-blur-[2px] sm:mt-12 sm:py-6">
          {timeLeft.isChristmasDay ? (
            <div className="py-2">
              <p className="font-display text-3xl text-[#f3dc98] sm:text-4xl">
                ¡Feliz Navidad!
              </p>
              <p className="mt-2 text-sm text-[#fffdf9]/80">
                El día mágico ya llegó. Disfruta cada sorpresa preparada para ti.
              </p>
            </div>
          ) : (
            <>
              <p className="mb-3 text-[11px] tracking-[0.18em] text-[#f3dc98]/85 uppercase sm:mb-4 sm:text-xs sm:tracking-[0.22em]">
                Cuenta regresiva para Navidad
              </p>
              <div className="grid grid-cols-4 gap-2 sm:gap-8">
                {[
                  { value: pad(timeLeft.days), label: 'Días' },
                  { value: pad(timeLeft.hours), label: 'Horas' },
                  { value: pad(timeLeft.minutes), label: 'Min' },
                  { value: pad(timeLeft.seconds), label: 'Seg' },
                ].map((unit) => (
                  <div key={unit.label} className="flex flex-col items-center">
                    <span className="font-display tabular-nums text-[clamp(1.75rem,7.5vw,3.5rem)] leading-none text-[#fffdf9]">
                      {unit.value}
                    </span>
                    <span className="mt-1.5 text-[10px] tracking-[0.12em] text-[#f3dc98]/80 uppercase sm:mt-2 sm:text-xs sm:tracking-[0.14em]">
                      {unit.label}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <button
          onClick={onBeginJourney}
          className="group mt-9 inline-flex min-h-[48px] w-full max-w-[290px] items-center justify-center gap-2.5 border border-[#d4af37]/70 bg-[#5c0b1b]/75 px-7 py-3.5 text-xs font-medium tracking-[0.14em] text-[#fffdf9] uppercase transition-all duration-200 hover:border-[#f3dc98] hover:bg-[#821227] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f3dc98] whitespace-nowrap sm:mt-10 sm:w-auto sm:max-w-none sm:text-sm cursor-pointer"
        >
          <span>Comenzar el recorrido</span>
          <ChevronDown className="h-4 w-4 text-[#f3dc98] transition-transform duration-200 group-hover:translate-y-0.5" />
        </button>
      </div>

      {/* Bottom fade transitioning cleanly to the alabaster snow-drift chapter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-24 bg-gradient-to-b from-transparent via-[#24030a]/60 to-[#f8f2e7] sm:h-28"
      />
    </section>
  );
}
