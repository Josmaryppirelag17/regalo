import { useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import {
  SnowAndFireworksCanvas,
  type FireworksHandle,
} from './components/SnowAndFireworksCanvas';
import { ParallaxHero } from './components/ParallaxHero';
import { SantaSnowmanScene } from './components/SantaSnowmanScene';
import { FloralBouquet2D } from './components/FloralBouquet2D';
import { SequentialGadgets } from './components/SequentialGadgets';
import { GiftBoxAndLetter } from './components/GiftBoxAndLetter';
import { soundEngine } from './lib/soundEngine';

export default function App() {
  const [cursor, setCursor] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [completedSteps, setCompletedSteps] = useState(0);
  const [giftUnlockedDirect, setGiftUnlockedDirect] = useState(false);
  const [heavySnow, setHeavySnow] = useState(false);

  const fireworksRef = useRef<FireworksHandle | null>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setCursor({ x: nx, y: ny });
    };

    const handleScroll = () => {
      setScrollY(window.scrollY || 0);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('scroll', handleScroll);
      soundEngine.setEnabled(false);
    };
  }, []);

  const toggleSound = () => {
    const next = soundEngine.toggle();
    setSoundOn(next);
  };

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenGift = () => {
    setHeavySnow(true);
    fireworksRef.current?.launchShow(10);
  };

  const handleReplayFireworks = () => {
    fireworksRef.current?.launchShow(8);
  };

  const handleStepComplete = (nextCount: number) => {
    setCompletedSteps((prev) => Math.max(prev, nextCount));
  };

  const isGiftUnlocked = completedSteps >= 4 || giftUnlockedDirect;

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#2a040c] text-[#fffdf9]">
      {/* Global Snow & Fireworks Canvas Overlay */}
      <SnowAndFireworksCanvas ref={fireworksRef} cursorX={cursor.x} heavySnow={heavySnow} />

      {/* Minimal Floating Sound Toggle (No Top Menu Bar per user request) */}
      <button
        onClick={toggleSound}
        aria-label={soundOn ? 'Silenciar sonido navideño' : 'Activar sonido navideño'}
        title={soundOn ? 'Silenciar música navideña' : 'Activar música navideña'}
        className="fixed top-3.5 right-3.5 z-50 inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-2 border border-[#d4af37]/55 bg-[#2a040c]/80 px-3 py-2 text-xs font-medium text-[#f3dc98] backdrop-blur-sm transition-colors hover:border-[#f3dc98] hover:bg-[#4a0715] active:scale-95 sm:top-5 sm:right-5 sm:px-3.5"
      >
        {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        <span className="hidden sm:inline whitespace-nowrap shrink-0">
          {soundOn ? 'Sonido activo' : 'Activar música'}
        </span>
      </button>

      {/* Linear Seamless Parallax Experience */}
      <main className="relative w-full">
        <ParallaxHero
          cursorX={cursor.x}
          cursorY={cursor.y}
          scrollY={scrollY}
          onBeginJourney={() => {
            // Gently invite audio on first intentional interaction if not yet enabled
            if (!soundOn) {
              soundEngine.setEnabled(true);
              setSoundOn(true);
            }
            scrollToSection('escena-invierno');
          }}
        />

        <SantaSnowmanScene cursorX={cursor.x} cursorY={cursor.y} />

        <FloralBouquet2D cursorX={cursor.x} cursorY={cursor.y} />

        <SequentialGadgets
          completedSteps={completedSteps}
          onStepComplete={handleStepComplete}
          onJumpToGift={() => scrollToSection('carta-regalo')}
          onResetAll={() => {
            setCompletedSteps(0);
            setGiftUnlockedDirect(false);
          }}
        />

        <GiftBoxAndLetter
          unlocked={isGiftUnlocked}
          completedSteps={completedSteps}
          cursorX={cursor.x}
          cursorY={cursor.y}
          onOpenGift={handleOpenGift}
          onReplayFireworks={handleReplayFireworks}
          onJumpToPreludes={() => scrollToSection('preludios')}
          onUnlockDirect={() => {
            setGiftUnlockedDirect(true);
            soundEngine.playUnlockFanfare();
          }}
        />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="relative z-10 border-t border-[#d4af37]/20 bg-[#1c0207] py-8 text-center text-xs text-[#f8f2e7]/65">
        <p className="font-editorial text-base text-[#f3dc98] italic">
          Hecho con cariño para esta Navidad
        </p>
        <p className="mt-1 tracking-[0.12em] uppercase">25 de Diciembre</p>
      </footer>
    </div>
  );
}
