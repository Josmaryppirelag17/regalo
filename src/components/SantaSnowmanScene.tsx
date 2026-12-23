import { useState } from 'react';
import { soundEngine } from '../lib/soundEngine';

interface SantaSnowmanSceneProps {
  cursorX: number;
  cursorY: number;
}

export function SantaSnowmanScene({ cursorX, cursorY }: SantaSnowmanSceneProps) {
  const [santaCheer, setSantaCheer] = useState(false);
  const [snowmanHop, setSnowmanHop] = useState(false);
  const [santaCount, setSantaCount] = useState(0);
  const [snowmanCount, setSnowmanCount] = useState(0);

  const handleSantaClick = () => {
    soundEngine.playSleighBells();
    setSantaCheer(false);
    requestAnimationFrame(() => setSantaCheer(true));
    setSantaCount((c) => c + 1);
    window.setTimeout(() => setSantaCheer(false), 750);
  };

  const handleSnowmanClick = () => {
    soundEngine.playChime([659.25, 783.99, 1046.5], 0.06, 0.16);
    setSnowmanHop(false);
    requestAnimationFrame(() => setSnowmanHop(true));
    setSnowmanCount((c) => c + 1);
    window.setTimeout(() => setSnowmanHop(false), 750);
  };

  const santaNotes = [
    'Toca a Santa para escuchar los cascabeles del trineo.',
    '¡Jo, jo, jo! Santa guardó un deseo dorado para ti.',
    'El trineo está casi listo para despegar rumbo al 25 de diciembre.',
  ];

  const snowmanNotes = [
    'Saluda al muñeco de nieve y hazlo brincar entre copos.',
    'Él cuida que la nieve caiga suave sobre tu carta.',
    'Su bufanda roja se agita con cada risa tuya.',
  ];

  return (
    <section
      id="escena-invierno"
      className="relative w-full overflow-hidden bg-[#f8f2e7] py-16 text-[#3b0a14] sm:py-28"
    >
      {/* Subtle Parallax Pine Hills backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-44 opacity-80 transition-transform duration-300 ease-out sm:h-56"
        style={{
          transform: `translate3d(${cursorX * -22}px, ${cursorY * -8}px, 0)`,
        }}
      >
        <svg viewBox="0 0 1440 240" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0,120 Q280,45 580,115 T1160,95 T1440,130 L1440,240 L0,240 Z"
            fill="#efe4d2"
          />
          <path
            d="M0,165 Q360,115 740,165 T1440,145 L1440,240 L0,240 Z"
            fill="#fffdf9"
          />
        </svg>
      </div>

      {/* Delicate floating gold snowflakes in background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          transform: `translate3d(${cursorX * 16}px, ${cursorY * 12}px, 0)`,
        }}
      >
        {[
          { left: '8%', top: '18%' },
          { left: '48%', top: '12%' },
          { left: '91%', top: '22%' },
          { left: '22%', top: '76%' },
          { left: '78%', top: '74%' },
        ].map((pos, i) => (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className="absolute h-5 w-5 text-[#c89b2c]"
            style={{
              left: pos.left,
              top: pos.top,
              animation: `float-slow ${4 + i * 0.6}s ease-in-out infinite`,
            }}
          >
            <path
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              d="M12 2v20M2 12h20M4.9 4.9l14.2 14.2M19.1 4.9L4.9 19.1"
            />
          </svg>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-medium tracking-[0.22em] text-[#9b1b30] uppercase">
            Capítulo 01 · Postal del Norte
          </p>
          <h2 className="font-display mt-3 text-[clamp(1.85rem,5vw,3.1rem)] leading-tight font-medium text-[#3b0a14]">
            Los guardianes de esta noche blanca
          </h2>
          <p className="font-editorial mt-3 text-lg leading-relaxed text-[#5e2a34] sm:mt-4 sm:text-xl">
            Toca a nuestros dos protagonistas para despertar los cascabeles y ver sus saludos navideños.
          </p>
        </div>

        {/* Interactive Santa & Snowman Split Stage */}
        <div className="mt-12 grid grid-cols-1 items-end gap-12 sm:mt-16 md:grid-cols-2 lg:gap-16">
          {/* Santa Claus Cardless Interactive Stage */}
          <div
            className="flex flex-col items-center text-center transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${cursorX * 14}px, ${cursorY * 8}px, 0)`,
            }}
          >
            <button
              onClick={handleSantaClick}
              aria-label="Saludar a Santa Claus"
              className="group relative flex h-60 w-56 cursor-pointer items-end justify-center active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#9b1b30] sm:h-72 sm:w-64"
            >
              {/* Soft ground shadow */}
              <div className="absolute bottom-2 h-5 w-44 rounded-full bg-[#3b0a14]/12 blur-sm transition-transform duration-200 group-hover:scale-105" />

              {/* Santa SVG */}
              <svg
                viewBox="0 0 220 250"
                className="relative z-10 h-68 w-56 transition-transform duration-200 group-hover:scale-[1.03]"
                style={
                  santaCheer
                    ? { animation: 'happy-bounce 0.65s cubic-bezier(0.16, 1, 0.3, 1)' }
                    : { animation: 'gentle-bob 4.4s ease-in-out infinite' }
                }
              >
                {/* Boots */}
                <ellipse cx="86" cy="232" rx="18" ry="10" fill="#2b040c" />
                <ellipse cx="134" cy="232" rx="18" ry="10" fill="#2b040c" />
                {/* Waving Left Arm */}
                <g
                  style={{
                    transformOrigin: '68px 136px',
                    animation: 'santa-wave 2.6s ease-in-out infinite',
                  }}
                >
                  <path
                    d="M68 136 C44 128, 34 108, 38 92"
                    stroke="#a51c30"
                    strokeWidth="20"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="38" cy="90" r="10" fill="#fffdf9" />
                  <circle cx="36" cy="80" r="9" fill="#c41e3a" />
                </g>
                {/* Lantern Right Arm */}
                <g>
                  <path
                    d="M152 136 C176 144, 180 162, 174 172"
                    stroke="#a51c30"
                    strokeWidth="20"
                    strokeLinecap="round"
                    fill="none"
                  />
                  <circle cx="174" cy="172" r="9.5" fill="#fffdf9" />
                  {/* Glowing Gold Lantern */}
                  <g transform="translate(160, 178)">
                    <circle cx="14" cy="20" r="24" fill="#f3dc98" opacity="0.28" />
                    <path d="M9 6 L19 6 L21 28 L7 28 Z" fill="#f6e09c" stroke="#b68b24" strokeWidth="2" />
                    <path d="M6 6 L22 6 M5 28 L23 28 M14 1 L14 6" stroke="#8a6212" strokeWidth="2.2" strokeLinecap="round" />
                  </g>
                </g>
                {/* Ruby Velvet Coat */}
                <path
                  d="M62 224 C56 164, 70 116, 110 116 C150 116, 164 164, 158 224 Z"
                  fill="#a51c30"
                />
                {/* Ivory Fur Trim */}
                <rect x="57" y="212" width="106" height="16" rx="8" fill="#fffdf9" />
                <rect x="102" y="122" width="16" height="94" rx="6" fill="#fffdf9" />
                {/* Gold Belt & Buckle */}
                <rect x="61" y="170" width="98" height="13" rx="3" fill="#2b040c" />
                <rect x="97" y="166" width="26" height="21" rx="4" fill="#d4af37" />
                <rect x="103" y="171" width="14" height="11" rx="2" fill="#2b040c" />
                {/* Face */}
                <circle cx="110" cy="92" r="30" fill="#fae1cf" />
                {/* Rosy Cheeks */}
                <circle cx="94" cy="96" r="5" fill="#e58c8a" opacity="0.55" />
                <circle cx="126" cy="96" r="5" fill="#e58c8a" opacity="0.55" />
                {/* Eyes */}
                <circle cx="99" cy="86" r="3.2" fill="#2b040c" />
                <circle cx="121" cy="86" r="3.2" fill="#2b040c" />
                <circle cx="100" cy="85" r="1" fill="#fffdf9" />
                <circle cx="122" cy="85" r="1" fill="#fffdf9" />
                {/* Fluffy Beard & Mustache */}
                <path
                  d="M78 96 C78 134, 96 148, 110 148 C124 148, 142 134, 142 96 C132 104, 122 104, 110 100 C98 104, 88 104, 78 96 Z"
                  fill="#fffdf9"
                />
                <circle cx="110" cy="96" r="5.5" fill="#e3a792" />
                {/* Santa Hat */}
                <path
                  d="M78 76 C84 36, 128 24, 156 54 C146 58, 138 66, 136 74 Z"
                  fill="#a51c30"
                />
                <rect x="75" y="68" width="70" height="15" rx="7.5" fill="#fffdf9" />
                <circle cx="158" cy="54" r="9" fill="#fffdf9" />
              </svg>
            </button>

            <h3 className="font-display mt-6 text-2xl font-medium text-[#3b0a14]">Santa Claus</h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5e2a34]">
              {santaNotes[santaCount % santaNotes.length]}
            </p>
            {santaCount > 0 && (
              <p className="mt-1.5 text-xs tracking-[0.14em] text-[#9b1b30] uppercase">
                Saludos · {santaCount}
              </p>
            )}
          </div>

          {/* Snowman Cardless Interactive Stage */}
          <div
            className="flex flex-col items-center text-center transition-transform duration-300 ease-out"
            style={{
              transform: `translate3d(${cursorX * -14}px, ${cursorY * 10}px, 0)`,
            }}
          >
            <button
              onClick={handleSnowmanClick}
              aria-label="Saludar al muñeco de nieve"
              className="group relative flex h-60 w-56 cursor-pointer items-end justify-center active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[#9b1b30] sm:h-72 sm:w-64"
            >
              {/* Soft ground shadow */}
              <div className="absolute bottom-2 h-5 w-44 rounded-full bg-[#3b0a14]/12 blur-sm transition-transform duration-200 group-hover:scale-105" />

              {/* Snowman SVG */}
              <svg
                viewBox="0 0 220 250"
                className="relative z-10 h-68 w-56 transition-transform duration-200 group-hover:scale-[1.03]"
                style={
                  snowmanHop
                    ? { animation: 'happy-bounce 0.65s cubic-bezier(0.16, 1, 0.3, 1)' }
                    : { animation: 'gentle-bob 4.8s ease-in-out 0.6s infinite' }
                }
              >
                {/* Twig Arms */}
                <g
                  style={{
                    transformOrigin: '78px 138px',
                    animation: 'snowman-wave 3.1s ease-in-out infinite',
                  }}
                >
                  <path
                    d="M78 138 L34 114 M48 122 L38 104 M44 119 L29 124"
                    stroke="#6b4423"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </g>
                <g>
                  <path
                    d="M142 138 L184 118 M170 125 L178 106 M174 123 L190 128"
                    stroke="#6b4423"
                    strokeWidth="5"
                    strokeLinecap="round"
                  />
                </g>
                {/* Bottom Snow Sphere */}
                <circle cx="110" cy="192" r="46" fill="#fffdf9" stroke="#e8dcc9" strokeWidth="2" />
                {/* Middle Snow Sphere */}
                <circle cx="110" cy="136" r="34" fill="#fffdf9" stroke="#e8dcc9" strokeWidth="2" />
                {/* Gold Buttons */}
                <circle cx="110" cy="128" r="4.2" fill="#d4af37" />
                <circle cx="110" cy="144" r="4.2" fill="#d4af37" />
                <circle cx="110" cy="176" r="4.5" fill="#d4af37" />
                <circle cx="110" cy="194" r="4.5" fill="#d4af37" />
                {/* Burgundy Knit Scarf */}
                <g
                  style={{
                    transformOrigin: '128px 112px',
                    animation: 'scarf-flutter 3s ease-in-out infinite',
                  }}
                >
                  <path d="M124 108 L146 154 L132 160 L114 112 Z" fill="#9b1b30" />
                  <path d="M132 154 L144 149" stroke="#f3dc98" strokeWidth="3" strokeLinecap="round" />
                </g>
                <rect x="81" y="102" width="58" height="14" rx="7" fill="#a51c30" />
                {/* Head */}
                <circle cx="110" cy="82" r="26" fill="#fffdf9" stroke="#e8dcc9" strokeWidth="2" />
                {/* Rosy Cheeks & Smile */}
                <circle cx="96" cy="87" r="4.5" fill="#e58c8a" opacity="0.5" />
                <circle cx="124" cy="87" r="4.5" fill="#e58c8a" opacity="0.5" />
                <circle cx="101" cy="77" r="2.8" fill="#2b040c" />
                <circle cx="119" cy="77" r="2.8" fill="#2b040c" />
                {/* Carrot Nose */}
                <path d="M110 81 L130 85 L110 89 Z" fill="#d9772c" />
                <path
                  d="M100 94 Q110 100 120 94"
                  stroke="#2b040c"
                  strokeWidth="2"
                  strokeLinecap="round"
                  fill="none"
                />
                {/* Top Hat with Gold Ribbon & Holly */}
                <rect x="80" y="55" width="60" height="7" rx="3.5" fill="#2b040c" />
                <rect x="90" y="24" width="40" height="33" rx="3" fill="#2b040c" />
                <rect x="90" y="45" width="40" height="7" fill="#d4af37" />
                <circle cx="124" cy="48" r="3.5" fill="#c41e3a" />
                <circle cx="128" cy="51" r="2.5" fill="#c41e3a" />
              </svg>
            </button>

            <h3 className="font-display mt-6 text-2xl font-medium text-[#3b0a14]">
              Muñeco de Nieve
            </h3>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#5e2a34]">
              {snowmanNotes[snowmanCount % snowmanNotes.length]}
            </p>
            {snowmanCount > 0 && (
              <p className="mt-1.5 text-xs tracking-[0.14em] text-[#9b1b30] uppercase">
                Brincos · {snowmanCount}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bottom fade transitioning into the deep velvet flowers band */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 bottom-0 left-0 h-20 bg-gradient-to-b from-transparent to-[#2b040c]"
      />
    </section>
  );
}
