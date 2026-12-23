/* =====================================================================
 * Navidad Contigo — JavaScript puro (sin TypeScript ni frameworks)
 * ===================================================================== */

(function () {
  'use strict';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* -------------------------------------------------------------------
   * 1. MOTOR DE SONIDO NAVIDEÑO (Web Audio API)
   * ------------------------------------------------------------------- */
  const AMBIENT_MELODY = [
    { freq: 392.0, dur: 0.6, delay: 0.0 },
    { freq: 440.0, dur: 0.25, delay: 0.62 },
    { freq: 392.0, dur: 0.45, delay: 0.9 },
    { freq: 329.63, dur: 1.0, delay: 1.38 },
    { freq: 392.0, dur: 0.6, delay: 2.55 },
    { freq: 440.0, dur: 0.25, delay: 3.17 },
    { freq: 392.0, dur: 0.45, delay: 3.45 },
    { freq: 329.63, dur: 1.0, delay: 3.93 },
    { freq: 587.33, dur: 0.85, delay: 5.1 },
    { freq: 587.33, dur: 0.45, delay: 5.98 },
    { freq: 493.88, dur: 1.15, delay: 6.46 },
    { freq: 523.25, dur: 0.85, delay: 7.75 },
    { freq: 523.25, dur: 0.45, delay: 8.63 },
    { freq: 392.0, dur: 1.15, delay: 9.1 },
    { freq: 440.0, dur: 0.75, delay: 10.45 },
    { freq: 440.0, dur: 0.4, delay: 11.22 },
    { freq: 523.25, dur: 0.55, delay: 11.65 },
    { freq: 493.88, dur: 0.35, delay: 12.22 },
    { freq: 440.0, dur: 0.45, delay: 12.6 },
    { freq: 392.0, dur: 1.05, delay: 13.08 },
    { freq: 440.0, dur: 0.5, delay: 14.3 },
    { freq: 392.0, dur: 0.45, delay: 14.82 },
    { freq: 329.63, dur: 1.25, delay: 15.3 },
  ];

  const sound = {
    ctx: null,
    master: null,
    enabled: false,
    timer: null,
    lastFlowerMs: 0,

    ensure() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.28;
        this.master.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    },

    tone(freq, start, dur, vol = 0.14) {
      if (!this.ctx || !this.master) return;
      const osc = this.ctx.createOscillator();
      const over = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const og = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 2, start);
      og.gain.setValueAtTime(0.18, start);
      g.gain.setValueAtTime(0.0001, start);
      g.gain.exponentialRampToValueAtTime(vol, start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, start + dur + 0.7);
      osc.connect(g);
      over.connect(og);
      og.connect(g);
      g.connect(this.master);
      osc.start(start);
      over.start(start);
      osc.stop(start + dur + 0.8);
      over.stop(start + dur + 0.8);
    },

    setEnabled(next) {
      this.enabled = next;
      updateSoundButtonUI();
      if (next) {
        this.ensure();
        this.startLoop();
        this.chime([523.25, 659.25, 783.99], 0.08, 0.22);
      } else {
        this.stopLoop();
      }
    },

    toggle() {
      this.setEnabled(!this.enabled);
    },

    startLoop() {
      this.stopLoop();
      const playPhrase = () => {
        if (!this.enabled) return;
        const ctx = this.ensure();
        if (!ctx) return;
        const base = ctx.currentTime + 0.12;
        AMBIENT_MELODY.forEach((n) => {
          this.tone(n.freq * 1.5, base + n.delay, n.dur, 0.085);
        });
      };
      playPhrase();
      this.timer = window.setInterval(playPhrase, 17800);
    },

    stopLoop() {
      if (this.timer !== null) {
        window.clearInterval(this.timer);
        this.timer = null;
      }
    },

    bell(freq) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      this.tone(freq, ctx.currentTime, 0.65, 0.28);
    },

    chime(freqs, step = 0.09, vol = 0.18) {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx) return;
      const now = ctx.currentTime;
      freqs.forEach((f, i) => this.tone(f, now + i * step, 0.7, vol));
    },

    flower(ratio) {
      if (!this.enabled) return;
      const now = performance.now();
      if (now - this.lastFlowerMs < 120) return;
      this.lastFlowerMs = now;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66];
      const idx = Math.min(notes.length - 1, Math.floor(ratio * notes.length));
      const ctx = this.ensure();
      if (!ctx) return;
      this.tone(notes[idx], ctx.currentTime, 0.35, 0.1);
    },

    sleigh() {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const now = ctx.currentTime;
      for (let i = 0; i < 6; i++) {
        const t = now + i * 0.055;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(2400 + Math.random() * 1400, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.09, t + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
        osc.connect(g);
        g.connect(this.master);
        osc.start(t);
        osc.stop(t + 0.2);
      }
    },

    fanfare() {
      if (!this.enabled) return;
      this.chime([523.25, 659.25, 783.99, 1046.5], 0.1, 0.22);
    },

    giftOpen() {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const size = Math.floor(ctx.sampleRate * 0.45);
      const buf = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < size; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / size);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1800;
      filter.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.18, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      noise.start();
      this.chime([587.33, 739.99, 880.0, 1174.66, 1479.98], 0.085, 0.2);
    },

    firework() {
      if (!this.enabled) return;
      const ctx = this.ensure();
      if (!ctx || !this.master) return;
      const now = ctx.currentTime;
      const size = Math.floor(ctx.sampleRate * 0.55);
      const buf = ctx.createBuffer(1, size, ctx.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < size; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / size, 2.2);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900 + Math.random() * 500, now);
      filter.frequency.exponentialRampToValueAtTime(140, now + 0.5);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
      noise.connect(filter);
      filter.connect(g);
      g.connect(this.master);
      noise.start(now);
      for (let i = 0; i < 3; i++) {
        this.tone(1400 + Math.random() * 900, now + 0.08 + i * 0.06, 0.14, 0.045);
      }
    },
  };

  const soundToggleBtn = document.getElementById('sound-toggle');
  const iconSoundOff = document.getElementById('icon-sound-off');
  const iconSoundOn = document.getElementById('icon-sound-on');
  const soundLabel = document.getElementById('sound-label');

  function updateSoundButtonUI() {
    if (sound.enabled) {
      iconSoundOff.classList.add('hidden');
      iconSoundOn.classList.remove('hidden');
      soundLabel.textContent = 'Sonido activo';
      soundToggleBtn.setAttribute('aria-label', 'Silenciar sonido navideño');
      soundToggleBtn.setAttribute('title', 'Silenciar música navideña');
    } else {
      iconSoundOff.classList.remove('hidden');
      iconSoundOn.classList.add('hidden');
      soundLabel.textContent = 'Activar música';
      soundToggleBtn.setAttribute('aria-label', 'Activar sonido navideño');
      soundToggleBtn.setAttribute('title', 'Activar música navideña');
    }
  }

  soundToggleBtn.addEventListener('click', () => sound.toggle());

  /* -------------------------------------------------------------------
   * 2. NIEVE GLOBAL + FUEGOS ARTIFICIALES (Canvas)
   * ------------------------------------------------------------------- */
  const fxCanvas = document.getElementById('fx-canvas');
  const fxCtx = fxCanvas.getContext('2d');
  const FW_PALETTE = ['#f6df91', '#d4af37', '#fffdf9', '#e0435b', '#ffccd5', '#ffd166'];

  let cursorX = 0;
  let cursorY = 0;
  let scrollY = window.scrollY || 0;
  let heavySnow = false;
  let fxWidth = window.innerWidth;
  let fxHeight = window.innerHeight;
  const rockets = [];
  const particles = [];

  function resizeFx() {
    fxWidth = window.innerWidth;
    fxHeight = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    fxCanvas.width = Math.floor(fxWidth * dpr);
    fxCanvas.height = Math.floor(fxHeight * dpr);
    fxCanvas.style.width = `${fxWidth}px`;
    fxCanvas.style.height = `${fxHeight}px`;
    fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeFx();
  window.addEventListener('resize', resizeFx);

  const MAX_FLAKES = 155;
  const flakes = Array.from({ length: MAX_FLAKES }, () => {
    const depth = 0.35 + Math.random() * 0.95;
    return {
      x: Math.random() * fxWidth,
      y: Math.random() * fxHeight,
      r: (1 + Math.random() * 2.6) * depth,
      vy: (0.45 + Math.random() * 1.15) * depth,
      vx: (Math.random() - 0.5) * 0.5,
      op: 0.28 + Math.random() * 0.62,
      depth,
      phase: Math.random() * Math.PI * 2,
      star: Math.random() > 0.88,
    };
  });

  function spawnBurst(x, y) {
    const cA = FW_PALETTE[Math.floor(Math.random() * FW_PALETTE.length)];
    const cB = FW_PALETTE[Math.floor(Math.random() * FW_PALETTE.length)];
    const count = 64 + Math.floor(Math.random() * 32);
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
      const spd = 1.6 + Math.random() * 4.8;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        alpha: 1,
        decay: 0.011 + Math.random() * 0.012,
        color: i % 3 === 0 ? '#fffdf9' : i % 2 === 0 ? cA : cB,
        size: 1.8 + Math.random() * 2.4,
        grav: 0.045 + Math.random() * 0.025,
        tw: Math.random() > 0.45,
      });
    }
    for (let j = 0; j < 20; j++) {
      const a = (Math.PI * 2 * j) / 20;
      particles.push({
        x,
        y,
        vx: Math.cos(a) * 1.4,
        vy: Math.sin(a) * 1.4,
        alpha: 1,
        decay: 0.02,
        color: '#fff4d2',
        size: 2.2,
        grav: 0.02,
        tw: true,
      });
    }
    sound.firework();
  }

  function launchRocket(tx, ty) {
    rockets.push({
      x: tx != null ? tx : fxWidth * (0.14 + Math.random() * 0.72),
      y: fxHeight + 12,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -(9.5 + Math.random() * 3.8),
      targetY: ty != null ? ty : fxHeight * (0.14 + Math.random() * 0.34),
      trail: [],
    });
  }

  function launchFireworksShow(rounds = 8) {
    for (let i = 0; i < rounds; i++) {
      window.setTimeout(() => {
        const x = fxWidth * (0.16 + ((i * 0.19) % 0.68) + (Math.random() - 0.5) * 0.12);
        const y = fxHeight * (0.15 + Math.random() * 0.32);
        launchRocket(x, y);
        if (i % 3 === 0) {
          launchRocket(fxWidth * (0.2 + Math.random() * 0.6), fxHeight * (0.2 + Math.random() * 0.25));
        }
      }, i * 380);
    }
  }

  let fxTime = 0;
  function tickFx() {
    fxTime += 0.016;
    fxCtx.clearRect(0, 0, fxWidth, fxHeight);
    const active = heavySnow ? MAX_FLAKES : 95;
    const wind = cursorX * 1.15 + Math.sin(fxTime * 0.35) * 0.25;

    for (let i = 0; i < active; i++) {
      const f = flakes[i];
      if (!prefersReduced) {
        const mult = heavySnow ? 1.48 : 1;
        f.y += f.vy * mult;
        f.x += (f.vx + wind * f.depth * 0.65) * mult;
        if (f.y > fxHeight + 12) { f.y = -12; f.x = Math.random() * fxWidth; }
        if (f.x > fxWidth + 16) f.x = -16;
        if (f.x < -16) f.x = fxWidth + 16;
      }
      const alpha = f.op * (0.8 + 0.2 * Math.sin(fxTime * 2.2 + f.phase));
      if (f.star) {
        fxCtx.save();
        fxCtx.translate(f.x, f.y);
        fxCtx.strokeStyle = `rgba(246, 223, 145, ${alpha * 0.9})`;
        fxCtx.lineWidth = 0.9;
        fxCtx.beginPath();
        for (let k = 0; k < 4; k++) {
          const ang = (Math.PI / 2) * k;
          fxCtx.moveTo(0, 0);
          fxCtx.lineTo(Math.cos(ang) * f.r * 1.8, Math.sin(ang) * f.r * 1.8);
        }
        fxCtx.stroke();
        fxCtx.fillStyle = `rgba(255, 251, 240, ${alpha})`;
        fxCtx.beginPath();
        fxCtx.arc(0, 0, f.r * 0.45, 0, Math.PI * 2);
        fxCtx.fill();
        fxCtx.restore();
      } else {
        fxCtx.beginPath();
        fxCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        fxCtx.fillStyle = `rgba(255, 253, 249, ${alpha})`;
        fxCtx.fill();
      }
    }

    for (let i = rockets.length - 1; i >= 0; i--) {
      const r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 9) r.trail.shift();
      r.x += r.vx;
      r.y += r.vy;
      r.vy += 0.11;
      for (let t = 0; t < r.trail.length; t++) {
        const pt = r.trail[t];
        const ratio = (t + 1) / r.trail.length;
        fxCtx.beginPath();
        fxCtx.arc(pt.x, pt.y, 1.5 * ratio, 0, Math.PI * 2);
        fxCtx.fillStyle = `rgba(246, 223, 145, ${ratio * 0.7})`;
        fxCtx.fill();
      }
      fxCtx.beginPath();
      fxCtx.arc(r.x, r.y, 2.4, 0, Math.PI * 2);
      fxCtx.fillStyle = '#fffdf9';
      fxCtx.fill();
      if (r.y <= r.targetY || r.vy >= -1.2) {
        spawnBurst(r.x, r.y);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.972;
      p.vy = p.vy * 0.972 + p.grav;
      p.alpha -= p.decay;
      if (p.alpha <= 0.02) { particles.splice(i, 1); continue; }
      const a = p.tw ? p.alpha * (0.65 + 0.35 * Math.sin(fxTime * 24 + i)) : p.alpha;
      fxCtx.save();
      fxCtx.globalAlpha = Math.max(0, Math.min(1, a));
      fxCtx.shadowBlur = 10;
      fxCtx.shadowColor = p.color;
      fxCtx.fillStyle = p.color;
      fxCtx.beginPath();
      fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fxCtx.fill();
      fxCtx.restore();
    }

    window.requestAnimationFrame(tickFx);
  }
  window.requestAnimationFrame(tickFx);

  /* -------------------------------------------------------------------
   * 3. PARALLAX DE CURSOR Y SCROLL + ESTRELLAS DEL HERO
   * ------------------------------------------------------------------- */
  const heroBgWrap = document.getElementById('hero-bg-wrap');
  const heroGlow = document.getElementById('hero-glow');
  const heroContent = document.getElementById('hero-content');
  const heroSleighTrack = document.getElementById('hero-sleigh-track');
  const heroStarsEl = document.getElementById('hero-stars');
  const winterHills = document.getElementById('winter-hills');
  const winterFlakes = document.getElementById('winter-flakes');
  const santaCard = document.getElementById('santa-card');
  const snowmanCard = document.getElementById('snowman-card');
  const floralPhotoCard = document.getElementById('floral-photo-card');
  const giftBoxBtn = document.getElementById('btn-gift-box');

  const STAR_SPECS = [
    { x: '11%', y: '18%', s: 17, d: '0s', p: 1.4 },
    { x: '24%', y: '14%', s: 10, d: '1.1s', p: 0.9 },
    { x: '37%', y: '24%', s: 14, d: '0.5s', p: 1.2 },
    { x: '68%', y: '16%', s: 18, d: '1.8s', p: 1.6 },
    { x: '81%', y: '26%', s: 12, d: '0.8s', p: 1.1 },
    { x: '89%', y: '14%', s: 15, d: '2.1s', p: 1.5 },
    { x: '16%', y: '44%', s: 12, d: '1.4s', p: 0.8 },
    { x: '84%', y: '48%', s: 14, d: '0.4s', p: 1.3 },
  ];

  const starEls = STAR_SPECS.map((st) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.classList.add('hero-star');
    svg.style.left = st.x;
    svg.style.top = st.y;
    svg.style.width = `${st.s}px`;
    svg.style.height = `${st.s}px`;
    svg.style.animationDelay = st.d;
    svg.innerHTML = '<path fill="currentColor" d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" />';
    heroStarsEl.appendChild(svg);
    return { el: svg, p: st.p };
  });

  function applyParallax() {
    const clamped = Math.min(scrollY, 900);
    heroBgWrap.style.transform = `translate3d(${cursorX * -18}px, ${cursorY * -14 + clamped * 0.28}px, 0) scale(1.06)`;
    heroGlow.style.transform = `translate3d(${cursorX * 95}px, ${cursorY * 65}px, 0)`;
    heroContent.style.transform = `translate3d(${cursorX * 14}px, ${cursorY * 10 - clamped * 0.1}px, 0)`;
    heroSleighTrack.style.transform = `translate3d(0, ${cursorY * -12 + clamped * 0.14}px, 0)`;
    starEls.forEach(({ el, p }) => {
      el.style.transform = `translate3d(${cursorX * -26 * p}px, ${cursorY * -20 * p}px, 0)`;
    });
    winterHills.style.transform = `translate3d(${cursorX * -22}px, ${cursorY * -8}px, 0)`;
    winterFlakes.style.transform = `translate3d(${cursorX * 16}px, ${cursorY * 12}px, 0)`;
    santaCard.style.transform = `translate3d(${cursorX * 12}px, ${cursorY * 7}px, 0)`;
    snowmanCard.style.transform = `translate3d(${cursorX * -12}px, ${cursorY * 8}px, 0)`;
    floralPhotoCard.style.transform = `translate3d(${cursorX * -8}px, ${cursorY * -6}px, 0)`;
    giftBoxBtn.style.transform = `perspective(800px) rotateY(${cursorX * 12}deg) rotateX(${cursorY * -8}deg)`;
  }

  window.addEventListener(
    'mousemove',
    (e) => {
      cursorX = (e.clientX / window.innerWidth) * 2 - 1;
      cursorY = (e.clientY / window.innerHeight) * 2 - 1;
      applyParallax();
    },
    { passive: true }
  );
  window.addEventListener(
    'scroll',
    () => {
      scrollY = window.scrollY || 0;
      applyParallax();
    },
    { passive: true }
  );

  // Respaldo elegante si falla alguna imagen
  const heroBgImg = document.getElementById('hero-bg-img');
  heroBgImg.addEventListener('error', () => {
    heroBgImg.classList.add('hidden');
  });

  /* -------------------------------------------------------------------
   * 4. CONTADOR REGRESIVO AL 25 DE DICIEMBRE
   * ------------------------------------------------------------------- */
  const cdRunning = document.getElementById('countdown-running');
  const cdArrived = document.getElementById('countdown-arrived');
  const cdDays = document.getElementById('cd-days');
  const cdHours = document.getElementById('cd-hours');
  const cdMinutes = document.getElementById('cd-minutes');
  const cdSeconds = document.getElementById('cd-seconds');

  const gcdDays = document.getElementById('gcd-days');
  const gcdHours = document.getElementById('gcd-hours');
  const gcdMinutes = document.getElementById('gcd-minutes');
  const gcdSeconds = document.getElementById('gcd-seconds');

  let isChristmasUnlocked = false;
  let wasGiftLockedByTime = false;
  let onGiftTimeChange = () => {};

  function updateCountdown() {
    const now = new Date();
    // La carta se desbloquea desde el 25 de diciembre a las 00:00:00 hasta terminar diciembre
    const arrived = now.getMonth() === 11 && now.getDate() >= 25;

    if (arrived) {
      cdRunning.classList.add('hidden');
      cdArrived.classList.remove('hidden');
      const transitioning = !isChristmasUnlocked && wasGiftLockedByTime;
      isChristmasUnlocked = true;
      onGiftTimeChange();
      if (transitioning) {
        if (sound.enabled) sound.fanfare();
        if (!prefersReduced) launchFireworksShow(5);
      }
      return;
    }

    const target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
    const diff = Math.max(0, target.getTime() - now.getTime());
    if (diff <= 0) {
      cdRunning.classList.add('hidden');
      cdArrived.classList.remove('hidden');
      const transitioning = !isChristmasUnlocked && wasGiftLockedByTime;
      isChristmasUnlocked = true;
      onGiftTimeChange();
      if (transitioning) {
        if (sound.enabled) sound.fanfare();
        if (!prefersReduced) launchFireworksShow(5);
      }
      return;
    }

    wasGiftLockedByTime = true;
    isChristmasUnlocked = false;
    cdRunning.classList.remove('hidden');
    cdArrived.classList.add('hidden');

    const pad = (n) => String(n).padStart(2, '0');
    const dd = pad(Math.floor(diff / 86400000));
    const hh = pad(Math.floor((diff / 3600000) % 24));
    const mm = pad(Math.floor((diff / 60000) % 60));
    const ss = pad(Math.floor((diff / 1000) % 60));

    cdDays.textContent = dd;
    cdHours.textContent = hh;
    cdMinutes.textContent = mm;
    cdSeconds.textContent = ss;

    if (gcdDays) gcdDays.textContent = dd;
    if (gcdHours) gcdHours.textContent = hh;
    if (gcdMinutes) gcdMinutes.textContent = mm;
    if (gcdSeconds) gcdSeconds.textContent = ss;

    onGiftTimeChange();
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  document.getElementById('btn-begin').addEventListener('click', () => {
    if (!sound.enabled) sound.setEnabled(true);
    document.getElementById('escena-invierno').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* -------------------------------------------------------------------
   * 5. SANTA CLAUS & MUÑECO DE NIEVE
   * ------------------------------------------------------------------- */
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
  let santaCount = 0;
  let snowmanCount = 0;

  const svgSanta = document.getElementById('svg-santa');
  const santaNoteEl = document.getElementById('santa-note');
  const santaCountEl = document.getElementById('santa-count');

  document.getElementById('btn-santa').addEventListener('click', () => {
    sound.sleigh();
    svgSanta.classList.remove('is-cheering');
    void svgSanta.offsetWidth;
    svgSanta.classList.add('is-cheering');
    santaCount += 1;
    santaNoteEl.textContent = santaNotes[santaCount % santaNotes.length];
    santaCountEl.textContent = `Saludos · ${santaCount}`;
    santaCountEl.classList.remove('hidden');
    window.setTimeout(() => svgSanta.classList.remove('is-cheering'), 700);
  });

  const svgSnowman = document.getElementById('svg-snowman');
  const snowmanNoteEl = document.getElementById('snowman-note');
  const snowmanCountEl = document.getElementById('snowman-count');

  document.getElementById('btn-snowman').addEventListener('click', () => {
    sound.chime([659.25, 783.99, 1046.5], 0.06, 0.16);
    svgSnowman.classList.remove('is-cheering');
    void svgSnowman.offsetWidth;
    svgSnowman.classList.add('is-cheering');
    snowmanCount += 1;
    snowmanNoteEl.textContent = snowmanNotes[snowmanCount % snowmanNotes.length];
    snowmanCountEl.textContent = `Brincos · ${snowmanCount}`;
    snowmanCountEl.classList.remove('hidden');
    window.setTimeout(() => svgSnowman.classList.remove('is-cheering'), 700);
  });

  /* -------------------------------------------------------------------
   * 6. RAMO DE FLORES 2D INTERACTIVO (Canvas)
   * ------------------------------------------------------------------- */
  const bouquetCanvas = document.getElementById('bouquet-canvas');
  const bCtx = bouquetCanvas.getContext('2d');
  const bouquetStage = document.getElementById('bouquet-stage');
  const bloomPercentEl = document.getElementById('bloom-percent');
  const bouquetHintEl = document.getElementById('bouquet-hint');
  const bouquetButtons = document.querySelectorAll('[data-bouquet]');

  let bouquetStyle = 'poinsettia';
  let bloom = 0.24;
  let bInteracting = false;
  let bPointer = { x: 0.5, y: 0.5, active: false };
  const bSparkles = [];
  const bPetals = [];

  function setBloomUI() {
    const pct = Math.round(bloom * 100);
    bloomPercentEl.textContent = `Floración · ${pct}%`;
    if (pct >= 95) {
      bouquetHintEl.textContent = 'Ramo completo · Sigue tocando para liberar pétalos dorados';
      bouquetHintEl.classList.add('bouquet-hint--done');
    } else {
      bouquetHintEl.textContent = '✦ Toca o desliza sobre el ramo para abrir las flores';
      bouquetHintEl.classList.remove('bouquet-hint--done');
    }
  }

  function resizeBouquet() {
    const w = bouquetStage.clientWidth;
    const h = bouquetStage.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    bouquetCanvas.width = Math.max(1, Math.floor(w * dpr));
    bouquetCanvas.height = Math.max(1, Math.floor(h * dpr));
    bouquetCanvas.style.width = `${w}px`;
    bouquetCanvas.style.height = `${h}px`;
    bCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeBouquet();
  window.addEventListener('resize', resizeBouquet);

  function emitBouquetTrail(nx, ny) {
    const x = nx * bouquetStage.clientWidth;
    const y = ny * bouquetStage.clientHeight;
    bSparkles.push({
      x: x + (Math.random() - 0.5) * 26,
      y: y + (Math.random() - 0.5) * 26,
      vx: (Math.random() - 0.5) * 0.9,
      vy: -0.6 - Math.random() * 1.1,
      life: 1,
      size: 2 + Math.random() * 3.5,
      color: Math.random() > 0.45 ? '#f6df91' : '#fffdf9',
    });
    if (Math.random() > 0.72) {
      bPetals.push({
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
  }

  function drawLeaf(x, y, ang, len, wid, cA, cB, alpha) {
    if (alpha <= 0.01) return;
    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(ang);
    bCtx.globalAlpha = alpha;
    const g = bCtx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, cA);
    g.addColorStop(1, cB);
    bCtx.beginPath();
    bCtx.moveTo(0, 0);
    bCtx.quadraticCurveTo(len * 0.45, -wid, len, 0);
    bCtx.quadraticCurveTo(len * 0.45, wid, 0, 0);
    bCtx.fillStyle = g;
    bCtx.fill();
    bCtx.beginPath();
    bCtx.moveTo(2, 0);
    bCtx.lineTo(len * 0.85, 0);
    bCtx.strokeStyle = 'rgba(255,244,210,0.25)';
    bCtx.lineWidth = 1;
    bCtx.stroke();
    bCtx.restore();
  }

  function drawPine(x, y, ang, len, p) {
    if (p <= 0.02) return;
    const al = len * p;
    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(ang);
    bCtx.beginPath();
    bCtx.moveTo(0, 0);
    bCtx.lineTo(al, 0);
    bCtx.strokeStyle = '#385c47';
    bCtx.lineWidth = 2;
    bCtx.stroke();
    const steps = Math.floor(al / 7);
    for (let i = 1; i <= steps; i++) {
      const px = i * 7;
      const nLen = (1 - (i / Math.max(1, steps)) * 0.35) * 16;
      bCtx.strokeStyle = i % 3 === 0 ? 'rgba(232,240,234,0.72)' : '#2d533e';
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.moveTo(px, 0);
      bCtx.lineTo(px + 6, -nLen);
      bCtx.moveTo(px, 0);
      bCtx.lineTo(px + 6, nLen);
      bCtx.stroke();
    }
    bCtx.restore();
  }

  function drawPoinsettia(x, y, r, bl, sway) {
    if (bl <= 0.01) return;
    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(sway);
    const s = Math.min(1, bl * 1.15);
    for (let i = 0; i < 6; i++) {
      drawLeaf(0, 0, (Math.PI * 2 * i) / 6 - Math.PI / 2, r * s, r * 0.36 * s, '#7a0f22', '#c41e3a', Math.min(1, bl * 1.3));
    }
    const inner = Math.max(0, (bl - 0.18) / 0.82);
    if (inner > 0.02) {
      for (let i = 0; i < 6; i++) {
        drawLeaf(0, 0, (Math.PI * 2 * i) / 6 - Math.PI / 2 + Math.PI / 6, r * 0.68 * inner, r * 0.28 * inner, '#a51c30', '#e84862', inner);
      }
    }
    const c = Math.max(0, (bl - 0.3) / 0.7);
    if (c > 0.02) {
      const g = bCtx.createRadialGradient(0, 0, 1, 0, 0, r * 0.28);
      g.addColorStop(0, 'rgba(246,223,145,0.75)');
      g.addColorStop(1, 'rgba(212,175,55,0)');
      bCtx.fillStyle = g;
      bCtx.beginPath();
      bCtx.arc(0, 0, r * 0.28 * c, 0, Math.PI * 2);
      bCtx.fill();
      for (let i = 0; i < 7; i++) {
        const a = (Math.PI * 2 * i) / 7;
        const dist = i === 0 ? 0 : r * 0.12 * c;
        bCtx.beginPath();
        bCtx.arc(Math.cos(a) * dist, Math.sin(a) * dist, Math.max(2, r * 0.055 * c), 0, Math.PI * 2);
        bCtx.fillStyle = i % 2 === 0 ? '#f6df91' : '#d4af37';
        bCtx.fill();
      }
    }
    bCtx.restore();
  }

  function drawRose(x, y, r, bl, pal, sway) {
    if (bl <= 0.01) return;
    bCtx.save();
    bCtx.translate(x, y);
    bCtx.rotate(sway);
    [
      { n: 6, r: 0.96, o: 0.1, c: pal.outer, t: 0 },
      { n: 5, r: 0.72, o: 0.55, c: pal.mid, t: 0.2 },
      { n: 5, r: 0.48, o: 1.0, c: pal.inner, t: 0.36 },
    ].forEach((ly) => {
      const p = Math.max(0, Math.min(1, (bl - ly.t) / (1 - ly.t)));
      if (p <= 0.02) return;
      bCtx.globalAlpha = Math.min(1, p * 1.15);
      for (let i = 0; i < ly.n; i++) {
        const a = (Math.PI * 2 * i) / ly.n + ly.o;
        const d = r * ly.r * 0.48 * p;
        const pr = r * ly.r * 0.44 * p;
        bCtx.save();
        bCtx.translate(Math.cos(a) * d, Math.sin(a) * d);
        bCtx.rotate(a);
        bCtx.beginPath();
        bCtx.ellipse(0, 0, pr * 0.85, pr * 1.12, 0, 0, Math.PI * 2);
        bCtx.fillStyle = ly.c;
        bCtx.fill();
        bCtx.strokeStyle = 'rgba(212,175,55,0.28)';
        bCtx.lineWidth = 0.8;
        bCtx.stroke();
        bCtx.restore();
      }
    });
    const cp = Math.max(0, (bl - 0.5) / 0.5);
    if (cp > 0.02) {
      bCtx.globalAlpha = cp;
      bCtx.beginPath();
      bCtx.arc(0, 0, r * 0.2 * cp, 0, Math.PI * 2);
      bCtx.fillStyle = pal.core;
      bCtx.fill();
    }
    bCtx.restore();
  }

  function drawBerries(x, y, p) {
    if (p <= 0.05) return;
    bCtx.save();
    bCtx.translate(x, y);
    [
      [0, 0, 5],
      [8, 5, 4.5],
      [-7, 6, 4.2],
    ].forEach(([dx, dy, rad]) => {
      const r = rad * p;
      bCtx.beginPath();
      bCtx.arc(dx, dy, r, 0, Math.PI * 2);
      bCtx.fillStyle = '#c41e3a';
      bCtx.fill();
      bCtx.beginPath();
      bCtx.arc(dx - r * 0.3, dy - r * 0.3, r * 0.3, 0, Math.PI * 2);
      bCtx.fillStyle = 'rgba(255,253,249,0.72)';
      bCtx.fill();
    });
    bCtx.restore();
  }

  function drawBow(cx, cy, scale, p) {
    if (p <= 0.04) return;
    bCtx.save();
    bCtx.translate(cx, cy);
    bCtx.scale(scale * p, scale * p);
    const g = bCtx.createLinearGradient(-40, -10, 40, 20);
    g.addColorStop(0, '#c89b2c');
    g.addColorStop(0.5, '#f6e09c');
    g.addColorStop(1, '#b6891f');
    bCtx.fillStyle = g;
    bCtx.beginPath();
    bCtx.moveTo(-6, 6);
    bCtx.quadraticCurveTo(-24, 34, -44, 58);
    bCtx.lineTo(-30, 62);
    bCtx.quadraticCurveTo(-12, 36, 0, 12);
    bCtx.fill();
    bCtx.beginPath();
    bCtx.moveTo(6, 6);
    bCtx.quadraticCurveTo(24, 34, 44, 58);
    bCtx.lineTo(30, 62);
    bCtx.quadraticCurveTo(12, 36, 0, 12);
    bCtx.fill();
    bCtx.strokeStyle = 'rgba(138,98,18,0.35)';
    bCtx.lineWidth = 1;
    bCtx.beginPath();
    bCtx.moveTo(0, 0);
    bCtx.bezierCurveTo(-26, -34, -68, -12, -48, 12);
    bCtx.bezierCurveTo(-34, 24, -10, 10, 0, 2);
    bCtx.fill();
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, 0);
    bCtx.bezierCurveTo(26, -34, 68, -12, 48, 12);
    bCtx.bezierCurveTo(34, 24, 10, 10, 0, 2);
    bCtx.fill();
    bCtx.stroke();
    bCtx.beginPath();
    bCtx.ellipse(0, 2, 12, 10, 0, 0, Math.PI * 2);
    bCtx.fillStyle = '#d4af37';
    bCtx.fill();
    bCtx.strokeStyle = '#fff4cf';
    bCtx.stroke();
    bCtx.restore();
  }

  let bTime = 0;
  function tickBouquet() {
    bTime += 0.02;
    const w = bouquetStage.clientWidth;
    const h = bouquetStage.clientHeight;
    bCtx.clearRect(0, 0, w, h);

    if (bInteracting && bloom < 1) {
      bloom = Math.min(1, bloom + 0.008);
      setBloomUI();
    }

    const cx = w / 2;
    const cy = h * 0.44;
    const u = Math.min(w, h);
    const sway = Math.sin(bTime * 1.1) * 0.025 + (bPointer.active ? (bPointer.x - 0.5) * 0.08 : 0);

    const aura = bCtx.createRadialGradient(cx, cy, u * 0.06, cx, cy, u * 0.52);
    aura.addColorStop(0, `rgba(243,220,152,${0.12 + bloom * 0.12})`);
    aura.addColorStop(0.55, `rgba(155,27,48,${0.12 + bloom * 0.1})`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    bCtx.fillStyle = aura;
    bCtx.fillRect(0, 0, w, h);

    const ivoryRose = { outer: '#e8dcc8', mid: '#f8f2e7', inner: '#fffdf9', core: '#f3dc98' };
    const goldRose = { outer: '#efd8a2', mid: '#f8ecc9', inner: '#fff9e6', core: '#c41e3a' };
    const redRose = { outer: '#8c1428', mid: '#b8213a', inner: '#e04660', core: '#f6df91' };

    if (bouquetStyle === 'wreath') {
      const wr = u * 0.3;
      const wcy = h * 0.48;
      bCtx.save();
      bCtx.translate(cx, wcy);
      bCtx.rotate(sway * 0.4);
      for (let i = 0; i < 16; i++) {
        const a = (Math.PI * 2 * i) / 16;
        drawPine(Math.cos(a) * wr, Math.sin(a) * wr, a + Math.PI * 0.42, u * 0.16, Math.min(1, bloom * 1.4));
      }
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 + 0.3;
        drawBerries(Math.cos(a) * wr * 0.96, Math.sin(a) * wr * 0.96, Math.max(0, (bloom - 0.3) / 0.7));
      }
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI * 2 * i) / 6 - Math.PI / 2;
        const fx = Math.cos(a) * wr;
        const fy = Math.sin(a) * wr;
        if (i % 2 === 0) {
          drawPoinsettia(fx, fy, u * 0.125, Math.max(0, (bloom - 0.1) / 0.9), Math.sin(bTime + i) * 0.05);
        } else {
          drawRose(fx, fy, u * 0.1, Math.max(0, (bloom - 0.2) / 0.8), ivoryRose, Math.cos(bTime + i) * 0.04);
        }
      }
      drawBow(0, wr * 0.96, u / 380, Math.max(0, (bloom - 0.35) / 0.65));
      bCtx.restore();
    } else {
      const bowY = h * 0.73;
      const sp = Math.min(1, bloom * 1.45);
      const stems = [
        [cx - u * 0.22, cy + u * 0.04],
        [cx - u * 0.11, cy - u * 0.08],
        [cx, cy - u * 0.03],
        [cx + u * 0.11, cy - u * 0.08],
        [cx + u * 0.22, cy + u * 0.04],
      ];
      bCtx.save();
      bCtx.lineCap = 'round';
      stems.forEach(([tx, ty], i) => {
        bCtx.beginPath();
        bCtx.moveTo(cx + (i - 2) * 3.5, bowY + u * 0.15 * sp);
        bCtx.quadraticCurveTo(cx + (tx - cx) * 0.35, bowY - u * 0.06, cx + (tx - cx) * sp, bowY + (ty - bowY) * sp);
        bCtx.strokeStyle = i % 2 === 0 ? '#355c44' : '#4a7059';
        bCtx.lineWidth = Math.max(2.2, u * 0.009);
        bCtx.stroke();
      });
      bCtx.restore();

      const sprig = Math.max(0, (bloom - 0.06) / 0.94);
      drawPine(cx, cy + u * 0.02, -Math.PI * 0.8 + sway, u * 0.34, sprig);
      drawPine(cx, cy + u * 0.02, -Math.PI * 0.2 + sway, u * 0.34, sprig);
      drawPine(cx, cy - u * 0.03, -Math.PI * 0.62 + sway, u * 0.28, sprig);
      drawPine(cx, cy - u * 0.03, -Math.PI * 0.38 + sway, u * 0.28, sprig);

      const lf = Math.min(1, bloom * 1.2);
      drawLeaf(cx - u * 0.14, cy + u * 0.1, Math.PI * 0.82, u * 0.14, u * 0.055, '#2b4f3a', '#537b63', lf);
      drawLeaf(cx + u * 0.14, cy + u * 0.1, Math.PI * 0.18, u * 0.14, u * 0.055, '#2b4f3a', '#537b63', lf);
      drawBerries(cx - u * 0.2, cy - u * 0.09, Math.max(0, (bloom - 0.28) / 0.72));
      drawBerries(cx + u * 0.2, cy - u * 0.09, Math.max(0, (bloom - 0.32) / 0.68));

      if (bouquetStyle === 'poinsettia') {
        drawRose(cx - u * 0.21, cy + u * 0.02, u * 0.125, Math.max(0, (bloom - 0.15) / 0.85), ivoryRose, sway * 0.9);
        drawRose(cx + u * 0.21, cy + u * 0.02, u * 0.125, Math.max(0, (bloom - 0.18) / 0.82), ivoryRose, -sway * 0.8);
        drawRose(cx - u * 0.12, cy - u * 0.14, u * 0.095, Math.max(0, (bloom - 0.26) / 0.74), goldRose, sway);
        drawRose(cx + u * 0.12, cy - u * 0.14, u * 0.095, Math.max(0, (bloom - 0.3) / 0.7), goldRose, -sway);
        drawPoinsettia(cx, cy - u * 0.01, u * 0.21, bloom, sway);
      } else {
        drawRose(cx - u * 0.18, cy + u * 0.01, u * 0.135, Math.max(0, (bloom - 0.12) / 0.88), redRose, sway);
        drawRose(cx + u * 0.18, cy + u * 0.01, u * 0.135, Math.max(0, (bloom - 0.15) / 0.85), redRose, -sway);
        drawRose(cx - u * 0.11, cy + u * 0.14, u * 0.105, Math.max(0, (bloom - 0.28) / 0.72), ivoryRose, sway * 0.7);
        drawRose(cx + u * 0.11, cy + u * 0.14, u * 0.105, Math.max(0, (bloom - 0.32) / 0.68), ivoryRose, -sway * 0.7);
        drawRose(cx, cy - u * 0.07, u * 0.165, bloom, goldRose, sway * 0.8);
      }
      drawBow(cx, bowY, u / 380, Math.max(0, (bloom - 0.2) / 0.8));
    }

    for (let i = bSparkles.length - 1; i >= 0; i--) {
      const sp = bSparkles[i];
      sp.x += sp.vx;
      sp.y += sp.vy;
      sp.life -= 0.022;
      if (sp.life <= 0) { bSparkles.splice(i, 1); continue; }
      bCtx.save();
      bCtx.globalAlpha = sp.life;
      bCtx.fillStyle = sp.color;
      bCtx.shadowBlur = 10;
      bCtx.shadowColor = sp.color;
      bCtx.beginPath();
      bCtx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }

    for (let i = bPetals.length - 1; i >= 0; i--) {
      const pt = bPetals[i];
      pt.x += pt.vx + Math.sin(bTime * 2 + i) * 0.4;
      pt.y += pt.vy;
      pt.rot += pt.vrot;
      pt.life -= 0.012;
      if (pt.life <= 0) { bPetals.splice(i, 1); continue; }
      bCtx.save();
      bCtx.translate(pt.x, pt.y);
      bCtx.rotate(pt.rot);
      bCtx.globalAlpha = pt.life * 0.9;
      bCtx.fillStyle = pt.color;
      bCtx.beginPath();
      bCtx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
      bCtx.fill();
      bCtx.restore();
    }

    window.requestAnimationFrame(tickBouquet);
  }
  window.requestAnimationFrame(tickBouquet);

  bouquetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      bouquetStyle = btn.getAttribute('data-bouquet');
      bouquetButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      bloom = 0.14;
      setBloomUI();
      sound.chime([523.25, 659.25, 783.99], 0.06, 0.14);
    });
  });

  document.getElementById('btn-bloom-replay').addEventListener('click', () => {
    bloom = 0.05;
    bSparkles.length = 0;
    bPetals.length = 0;
    setBloomUI();
    sound.flower(0.4);
  });

  bouquetStage.addEventListener('pointermove', (e) => {
    const rect = bouquetStage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    bPointer = { x: nx, y: ny, active: true };
    bInteracting = true;
    if (bloom < 1) {
      bloom = Math.min(1, bloom + 0.03);
      setBloomUI();
    }
    emitBouquetTrail(nx, ny);
    sound.flower(bloom);
  });
  bouquetStage.addEventListener('pointerleave', () => {
    bPointer.active = false;
    bInteracting = false;
  });

  function tapBloom() {
    bloom = Math.min(1, bloom + 0.34);
    if (bloom > 0.96) bloom = 1;
    setBloomUI();
    for (let i = 0; i < 6; i++) {
      emitBouquetTrail(0.35 + Math.random() * 0.3, 0.28 + Math.random() * 0.3);
    }
    sound.chime([587.33, 739.99, 880, 1174.66], 0.05, 0.15);
  }
  bouquetStage.addEventListener('click', tapBloom);
  bouquetStage.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      tapBloom();
    }
  });

  /* -------------------------------------------------------------------
   * 7. CUATRO PRELUDIOS SECUENCIALES (Uno por uno)
   * ------------------------------------------------------------------- */
  const STEP_LABELS = ['Esferas de Melodía', 'Bola de Nieve', 'Deseos en el Árbol', 'Estrella Guía'];
  let completedSteps = 0;
  let activePrelude = 0;
  let giftUnlockedDirect = false;

  const stepsRail = document.getElementById('steps-rail');
  const preludeCard = document.getElementById('prelude-card');

  const BELLS = [
    { id: 0, note: 'Mi', freq: 659.25, color: '#9b1b30' },
    { id: 1, note: 'Sol', freq: 783.99, color: '#d4af37' },
    { id: 2, note: 'Do', freq: 523.25, color: '#b5243c' },
    { id: 3, note: 'Re', freq: 587.33, color: '#c89b2c' },
    { id: 4, note: 'La', freq: 880.0, color: '#7d1527' },
  ];
  const MELODY_TARGET = [0, 0, 1, 2];

  const WISHES = [
    { id: 0, x: 100, y: 78, title: 'Alegría Serena', text: 'Que cada mañana del nuevo año te regale motivos suaves para sonreír.' },
    { id: 1, x: 74, y: 122, title: 'Luz Propia', text: 'Que nunca olvides lo especial que es tu forma de iluminar cualquier lugar.' },
    { id: 2, x: 126, y: 132, title: 'Abrazos que Abrigan', text: 'Que el frío de diciembre solo sea una excusa para estar cerca de quien quieres.' },
  ];

  const CONSTELLATION = [
    { id: 1, x: 50, y: 14 },
    { id: 2, x: 76, y: 74 },
    { id: 3, x: 20, y: 38 },
    { id: 4, x: 80, y: 38 },
    { id: 5, x: 24, y: 74 },
  ];

  function completePrelude(idx) {
    completedSteps = Math.max(completedSteps, idx + 1);
    if (completedSteps < 4) activePrelude = completedSteps;
    renderStepsRail();
    renderPreludeCard();
    updateGiftLockUI();
  }

  function renderStepsRail() {
    stepsRail.innerHTML = '';
    STEP_LABELS.forEach((label, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const unlocked = idx <= completedSteps;
      const done = idx < completedSteps;
      const current = completedSteps < 4 && idx === activePrelude;
      btn.disabled = !unlocked;
      btn.className = 'step-tab' + (done ? ' is-done' : current ? ' is-current' : '');
      btn.innerHTML = done
        ? `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg><span>${label}</span>`
        : `<span>${idx + 1}.</span><span>${label}</span>`;
      btn.addEventListener('click', () => {
        if (unlocked && completedSteps < 4) {
          activePrelude = idx;
          renderStepsRail();
          renderPreludeCard();
        }
      });
      stepsRail.appendChild(btn);
    });
  }

  function renderPreludeCard() {
    preludeCard.innerHTML = '';
    const wrap = document.createElement('div');
    wrap.className = 'prelude-stage-anim';

    if (completedSteps >= 4) {
      wrap.innerHTML = `
        <div class="gadget-center" style="padding:1.25rem 0;">
          <div class="prelude-done-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </div>
          <h3 class="section-title section-title--dark" style="margin-top:1.2rem;font-size:1.9rem;">¡Los cuatro preludios están completos!</h3>
          <p class="gadget-desc" style="margin-top:0.7rem;">Tu caja de regalo iluminada ya está lista. Baja al final para abrirla y ver los fuegos artificiales.</p>
          <div class="btn-row">
            <button id="btn-jump-gift" class="btn-primary-ruby" type="button">Ir a mi caja de regalo</button>
            <button id="btn-reset-preludes" class="btn-skip" type="button">Volver a jugar</button>
          </div>
        </div>`;
      preludeCard.appendChild(wrap);
      document.getElementById('btn-jump-gift').addEventListener('click', () => {
        document.getElementById('carta-regalo').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      document.getElementById('btn-reset-preludes').addEventListener('click', () => {
        completedSteps = 0;
        activePrelude = 0;
        giftUnlockedDirect = false;
        renderStepsRail();
        renderPreludeCard();
        updateGiftLockUI();
      });
      return;
    }

    const meta = document.createElement('div');
    meta.className = 'prelude-top-meta';
    meta.innerHTML = `<span>Preludio ${activePrelude + 1} de 4</span><span>${STEP_LABELS[activePrelude]}</span>`;
    wrap.appendChild(meta);

    const body = document.createElement('div');
    body.className = 'gadget-center';
    wrap.appendChild(body);

    if (activePrelude === 0) renderMelodyGadget(body);
    else if (activePrelude === 1) renderSnowglobeGadget(body);
    else if (activePrelude === 2) renderWishesGadget(body);
    else renderConstellationGadget(body);

    const foot = document.createElement('div');
    foot.className = 'prelude-footer';
    const skip = document.createElement('button');
    skip.type = 'button';
    skip.className = 'btn-skip';
    skip.innerHTML = `<span>${activePrelude < 3 ? 'Siguiente preludio' : 'Desbloquear regalo'} ›</span>`;
    skip.addEventListener('click', () => completePrelude(activePrelude));
    foot.appendChild(skip);
    wrap.appendChild(foot);

    preludeCard.appendChild(wrap);
  }

  function renderMelodyGadget(root) {
    let progress = 0;
    let solved = false;
    root.innerHTML = `
      <p class="gadget-desc">Toca las campanas en orden para despertar la melodía de Navidad: <span class="gadget-accent">Mi · Mi · Sol · Do</span></p>
      <button id="melody-demo" class="link-underline" type="button">Escuchar melodía guía</button>
      <div id="bells-row" class="bells-row"></div>
      <p id="melody-status" class="gadget-status">Notas 0 / ${MELODY_TARGET.length}</p>
      <p id="melody-feedback" class="gadget-feedback"></p>`;

    const row = root.querySelector('#bells-row');
    const status = root.querySelector('#melody-status');
    const fb = root.querySelector('#melody-feedback');
    const btns = [];

    function syncHints() {
      btns.forEach((b, id) => {
        const isHint = !solved && id === MELODY_TARGET[progress];
        b.classList.toggle('is-hint', isHint);
        const tag = b.querySelector('.bell-hint-tag');
        tag.classList.toggle('hidden', !isHint);
      });
      status.textContent = `Notas ${progress} / ${MELODY_TARGET.length}`;
    }

    function ring(id) {
      sound.bell(BELLS[id].freq);
      const b = btns[id];
      b.classList.remove('is-lit');
      void b.offsetWidth;
      b.classList.add('is-lit');
      window.setTimeout(() => b.classList.remove('is-lit'), 360);
    }

    BELLS.forEach((bell) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bell-btn';
      b.innerHTML = `
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="${bell.color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
        </svg>
        <span class="bell-note-label">${bell.note}</span>
        <span class="bell-hint-tag hidden">Tocar</span>`;
      b.addEventListener('click', () => {
        if (solved) return;
        ring(bell.id);
        if (bell.id === MELODY_TARGET[progress]) {
          fb.textContent = '';
          progress += 1;
          syncHints();
          if (progress === MELODY_TARGET.length) {
            solved = true;
            fb.className = 'gadget-feedback gadget-feedback--gold';
            fb.textContent = '¡Hermosa melodía! Desbloqueando el siguiente preludio…';
            sound.fanfare();
            window.setTimeout(() => completePrelude(0), 700);
          }
        } else {
          progress = 0;
          fb.className = 'gadget-feedback';
          fb.textContent = 'Casi… sigue la campana iluminada para completar la melodía.';
          syncHints();
        }
      });
      btns.push(b);
      row.appendChild(b);
    });

    root.querySelector('#melody-demo').addEventListener('click', () => {
      fb.textContent = '';
      MELODY_TARGET.forEach((id, i) => window.setTimeout(() => ring(id), i * 480));
    });
    syncHints();
  }

  function renderSnowglobeGadget(root) {
    let energy = 0;
    let solved = false;
    let lastMove = 0;

    root.innerHTML = `
      <p class="gadget-desc">Agita la bola de nieve pasando el dedo o cursor de lado a lado, o pulsando el botón, hasta llenarla de magia dorada.</p>
      <div id="globe-el" class="snowglobe" role="button" tabindex="0" aria-label="Agitar la bola de nieve navideña">
        <div id="globe-flakes"></div>
        <svg class="snowglobe-scene" viewBox="0 0 200 120">
          <path d="M0,95 Q100,66 200,95 L200,120 L0,120 Z" fill="#fffdf9"/>
          <path d="M46,84 L58,50 L70,84 Z" fill="#2d4c3b"/>
          <path d="M132,84 L144,46 L156,84 Z" fill="#2d4c3b"/>
          <rect x="78" y="64" width="44" height="28" fill="#f8f2e7"/>
          <path d="M72,66 L100,44 L128,66 Z" fill="#9b1b30"/>
          <rect x="95" y="75" width="10" height="17" fill="#9b1b30"/>
          <rect x="83" y="71" width="7" height="7" fill="#f3dc98"/>
          <rect x="110" y="71" width="7" height="7" fill="#f3dc98"/>
        </svg>
        <div class="snowglobe-glint"></div>
      </div>
      <div class="snowglobe-base"></div>
      <div class="progress-wrap">
        <div class="progress-labels"><span>Magia en el cristal</span><span id="globe-pct">0%</span></div>
        <div class="progress-track"><div id="globe-bar" class="progress-fill"></div></div>
      </div>
      <button id="btn-shake-globe" class="btn-outline-dark" type="button">Agitar bola de nieve</button>`;

    const globe = root.querySelector('#globe-el');
    const flakeLayer = root.querySelector('#globe-flakes');
    const pctEl = root.querySelector('#globe-pct');
    const barEl = root.querySelector('#globe-bar');
    const shakeBtn = root.querySelector('#btn-shake-globe');

    const gFlakes = Array.from({ length: 38 }, (_, i) => {
      const el = document.createElement('span');
      el.className = 'snowglobe-flake';
      const sz = 2 + Math.random() * 3.5;
      const y = 12 + Math.random() * 68;
      el.style.left = `${10 + Math.random() * 80}%`;
      el.style.top = `${74 + (i % 6) * 2}%`;
      el.style.width = `${sz}px`;
      el.style.height = `${sz}px`;
      el.style.backgroundColor = Math.random() > 0.6 ? '#f3dc98' : '#fffdf9';
      el.style.opacity = '0.45';
      flakeLayer.appendChild(el);
      return { el, y };
    });

    function addShake(amt) {
      if (solved) return;
      globe.classList.add('is-shaking');
      sound.flower(energy / 100);
      energy = Math.min(100, energy + amt);
      pctEl.textContent = `${energy}%`;
      barEl.style.width = `${energy}%`;
      gFlakes.forEach((f) => {
        f.el.style.top = `${((f.y + energy * 1.4) % 78) + 8}%`;
        f.el.style.opacity = '0.95';
      });
      window.setTimeout(() => globe.classList.remove('is-shaking'), 380);
      if (energy >= 100) {
        solved = true;
        shakeBtn.disabled = true;
        shakeBtn.textContent = '¡Llena de nieve mágica!';
        sound.fanfare();
        window.setTimeout(() => completePrelude(1), 750);
      }
    }

    globe.addEventListener('pointermove', () => {
      const now = performance.now();
      if (now - lastMove > 65) { lastMove = now; addShake(6); }
    });
    globe.addEventListener('click', () => addShake(22));
    globe.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); addShake(24); }
    });
    shakeBtn.addEventListener('click', () => addShake(25));
  }

  function renderWishesGadget(root) {
    const lit = new Set();
    root.innerHTML = `
      <p class="gadget-desc">Toca las tres esferas doradas del pino para encenderlas y descubrir tres deseos escritos para ti.</p>
      <div class="wishes-tree-box">
        <svg id="wishes-svg" viewBox="0 0 200 215" width="100%" height="100%">
          <path id="tree-top-star" d="M100 10 L105 24 L120 24 L108 32 L112 46 L100 37 L88 46 L92 32 L80 24 L95 24 Z" fill="#e0cfb3"/>
          <path d="M100 36 L60 94 L140 94 Z" fill="#9b1b30"/>
          <path d="M100 72 L46 138 L154 138 Z" fill="#7c1526"/>
          <path d="M100 110 L32 182 L168 182 Z" fill="#5e0d1b"/>
          <rect x="88" y="182" width="24" height="22" fill="#8a6212"/>
        </svg>
      </div>
      <p id="wishes-status" class="gadget-status">Deseos encendidos · 0 / 3</p>
      <p id="wishes-msg" class="wish-message-box">Toca los círculos blancos con «+» sobre el árbol.</p>`;

    const svg = root.querySelector('#wishes-svg');
    const star = root.querySelector('#tree-top-star');
    const status = root.querySelector('#wishes-status');
    const msg = root.querySelector('#wishes-msg');

    WISHES.forEach((w) => {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.classList.add('wish-ornament');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', `Encender deseo ${w.title}`);
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', w.x);
      circle.setAttribute('cy', w.y);
      circle.setAttribute('r', '11');
      circle.setAttribute('fill', '#fffdf9');
      circle.setAttribute('stroke', '#d4af37');
      circle.setAttribute('stroke-width', '2.4');
      const plus = document.createElementNS('http://www.w3.org/2000/svg', 'text');
      plus.setAttribute('x', w.x);
      plus.setAttribute('y', w.y + 4);
      plus.setAttribute('text-anchor', 'middle');
      plus.setAttribute('font-size', '11');
      plus.setAttribute('fill', '#9b1b30');
      plus.setAttribute('font-weight', '600');
      plus.textContent = '+';
      g.appendChild(circle);
      g.appendChild(plus);
      g.addEventListener('click', () => {
        if (lit.has(w.id)) return;
        lit.add(w.id);
        const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        halo.setAttribute('cx', w.x);
        halo.setAttribute('cy', w.y);
        halo.setAttribute('r', '18');
        halo.setAttribute('fill', '#f6df91');
        halo.setAttribute('opacity', '0.38');
        g.insertBefore(halo, circle);
        circle.setAttribute('fill', '#f6df91');
        plus.remove();
        msg.textContent = `“${w.title}: ${w.text}”`;
        status.textContent = `Deseos encendidos · ${lit.size} / 3`;
        sound.bell(659.25 + w.id * 110);
        if (lit.size === 3) {
          star.setAttribute('fill', '#d4af37');
          sound.fanfare();
          window.setTimeout(() => completePrelude(2), 1100);
        }
      });
      svg.appendChild(g);
    });
  }

  function renderConstellationGadget(root) {
    let step = 0;
    let solved = false;
    root.innerHTML = `
      <p class="gadget-desc">Une las 5 estrellas en orden para trazar la Estrella Guía y desbloquear la caja de regalo.</p>
      <div class="constellation-box">
        <svg id="const-svg" viewBox="0 0 100 92" width="100%" height="100%">
          <g id="const-lines"></g>
          <g id="const-nodes"></g>
        </svg>
      </div>
      <p id="const-status" class="gadget-status">Siguiente estrella · 1 de 5</p>`;

    const linesLayer = root.querySelector('#const-lines');
    const nodesLayer = root.querySelector('#const-nodes');
    const status = root.querySelector('#const-status');

    function redraw() {
      linesLayer.innerHTML = '';
      for (let i = 1; i < step; i++) {
        const a = CONSTELLATION[i - 1];
        const b = CONSTELLATION[i];
        const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y);
        ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
        ln.setAttribute('stroke', '#f3dc98');
        ln.setAttribute('stroke-width', '0.9');
        linesLayer.appendChild(ln);
      }
      if (solved) {
        const a = CONSTELLATION[4];
        const b = CONSTELLATION[0];
        const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        ln.setAttribute('x1', a.x); ln.setAttribute('y1', a.y);
        ln.setAttribute('x2', b.x); ln.setAttribute('y2', b.y);
        ln.setAttribute('stroke', '#f6df91');
        ln.setAttribute('stroke-width', '1.2');
        linesLayer.appendChild(ln);
      }

      nodesLayer.innerHTML = '';
      CONSTELLATION.forEach((pt) => {
        const done = pt.id <= step;
        const isNext = pt.id === step + 1;
        const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        g.classList.add('constellation-star');
        g.setAttribute('role', 'button');
        g.setAttribute('aria-label', `Estrella número ${pt.id}`);
        if (done || isNext) {
          const halo = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
          halo.setAttribute('cx', pt.x); halo.setAttribute('cy', pt.y);
          halo.setAttribute('r', isNext ? '7.5' : '5.5');
          halo.setAttribute('fill', '#f6df91');
          halo.setAttribute('opacity', isNext ? '0.35' : '0.22');
          g.appendChild(halo);
        }
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', pt.x); c.setAttribute('cy', pt.y);
        c.setAttribute('r', isNext ? '4.4' : '3.8');
        c.setAttribute('fill', done ? '#f6df91' : isNext ? '#fffdf9' : '#6c2432');
        c.setAttribute('stroke', '#d4af37');
        c.setAttribute('stroke-width', '0.8');
        const txt = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        txt.setAttribute('x', pt.x); txt.setAttribute('y', pt.y + 1.4);
        txt.setAttribute('text-anchor', 'middle');
        txt.setAttribute('font-size', '3.8');
        txt.setAttribute('fill', done || isNext ? '#2b040c' : '#f3dc98');
        txt.setAttribute('font-weight', '700');
        txt.textContent = String(pt.id);
        g.appendChild(c);
        g.appendChild(txt);
        g.addEventListener('click', () => {
          if (solved || pt.id !== step + 1) return;
          sound.bell(523.25 + pt.id * 115);
          step += 1;
          if (step === CONSTELLATION.length) {
            solved = true;
            status.textContent = 'Estrella Guía completa · Caja desbloqueada';
            sound.fanfare();
            window.setTimeout(() => completePrelude(3), 850);
          } else {
            status.textContent = `Siguiente estrella · ${step + 1} de 5`;
          }
          redraw();
        });
        nodesLayer.appendChild(g);
      });
    }
    redraw();
  }

  /* -------------------------------------------------------------------
   * 8. LUCES LED, CAJA DE REGALO Y CARTA PERSONALIZADA
   * ------------------------------------------------------------------- */
  const LED_COLORS = ['#ffe38d', '#ff526f', '#fffdf9', '#f6ba57'];
  let ledMode = 'twinkle';
  const ledTop = document.getElementById('led-top');
  const ledBottom = document.getElementById('led-bottom');
  const ledLeft = document.getElementById('led-left');
  const ledRight = document.getElementById('led-right');
  const ledButtons = document.querySelectorAll('[data-led]');

  function buildLedStrand(container, count, orient, colorOffset) {
    container.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const color = LED_COLORS[(i + colorOffset) % LED_COLORS.length];
      const node = document.createElement('div');
      node.className = `led-node led-node--${orient}` + (i % 2 === 1 ? ' led-node--mobile-hide' : '');
      const isHoriz = orient === 'top' || orient === 'bottom';
      const cap = document.createElement('div');
      cap.className = isHoriz ? 'led-cap-h' : 'led-cap-v';
      const bulb = document.createElement('div');
      bulb.className = isHoriz ? 'led-bulb-h' : 'led-bulb-v';
      bulb.style.backgroundColor = color;
      bulb.style.boxShadow = `inset 0 0 3px #fffdf9, 0 0 10px 3px ${color}, 0 0 22px 6px ${color}99`;
      if (ledMode === 'steady') {
        bulb.style.opacity = '0.96';
        bulb.style.animation = 'none';
      } else if (ledMode === 'chase') {
        bulb.style.animation = `led-chase 1.4s ease-in-out ${(i % 4) * 0.35}s infinite`;
      } else {
        const anim = i % 2 === 0 ? 'led-twinkle-a' : 'led-twinkle-b';
        bulb.style.animation = `${anim} ${0.95 + (i % 4) * 0.18}s ease-in-out ${(i % 5) * 0.12}s infinite`;
      }
      node.appendChild(cap);
      node.appendChild(bulb);
      container.appendChild(node);
    }
  }

  function renderLedBorder() {
    buildLedStrand(ledTop, 18, 'top', 0);
    buildLedStrand(ledBottom, 18, 'bottom', 2);
    buildLedStrand(ledLeft, 12, 'left', 1);
    buildLedStrand(ledRight, 12, 'right', 3);
  }
  renderLedBorder();

  ledButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      ledMode = btn.getAttribute('data-led');
      ledButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      sound.bell(783.99);
      renderLedBorder();
    });
  });

  const DEFAULT_LETTER = {
    recipient: 'la ingeniera de mi vida',
    greeting: 'Para la ingeniera de mi vida:',
    body:
      'Esta Navidad quise regalarte algo distinto a lo de siempre: es la primera vez que te doy un regalo en esta fecha, y quería que fuera algo hecho solo para ti. Por eso creé este pequeño rincón lleno de nieve, luces doradas y música, para detener el tiempo un instante y celebrar nuestra primera Navidad juntos.\n\n' +
      'Aunque nos conocemos desde hace poco, llegaste de la manera más bonita para darle color a mis días y convertirte en mi luz.\n\n' +
      'Gracias por tu risa, que abriga más que cualquier bufanda, por la calma que dejas donde pasas y por hacerme tan feliz en cada momento sencillo que compartimos. Sin darme cuenta, cada día contigo se ha vuelto un recuerdo que siempre quiero guardar.\n\n' +
      'Ojalá este nuevo año llegue cargado de sueños cumplidos, noches tranquilas bajo un cielo despejado y motivos hermosos para celebrar la vida. Que nunca te falte magia, ternura ni esa luz propia que, hoy por hoy, ilumina también la mía.\n\n' +
      'Ojalá este año sea el comienzo de nuestra historia de amor y que pasemos muchas Navidades juntos.',
    closing: 'Feliz primera Navidad juntos.',
    sender: 'De parte de tu Angel.',
  };

  const letter = { ...DEFAULT_LETTER };
  let boxStage = 'closed';

  const giftSeal = document.getElementById('gift-seal');
  const giftCountdownLockEl = document.getElementById('gift-countdown-lock');
  const giftLockPreludesStatus = document.getElementById('gift-lock-preludes-status');
  const giftLockedCopy = document.getElementById('gift-locked-copy');
  const giftUnlockedCopy = document.getElementById('gift-unlocked-copy');
  const giftProgressText = document.getElementById('gift-progress-text');
  const giftRecipientTitle = document.getElementById('gift-recipient-title');
  const giftLidWrap = document.getElementById('gift-lid-wrap');
  const giftStageEl = document.getElementById('gift-stage');
  const letterStageEl = document.getElementById('letter-stage');

  function renderLetterText() {
    giftRecipientTitle.textContent = 'Para: La ingeniera de mi vida';
    document.getElementById('letter-header-to').textContent = `Para ${letter.recipient}`;
    document.getElementById('letter-greeting').textContent = letter.greeting;
    document.getElementById('letter-body').textContent = letter.body;
    document.getElementById('letter-closing').textContent = letter.closing;
    document.getElementById('letter-sender').textContent = letter.sender;
  }

  function isGiftUnlocked() {
    return isChristmasUnlocked && (completedSteps >= 4 || giftUnlockedDirect);
  }

  function updateGiftLockUI() {
    if (!isChristmasUnlocked) {
      giftCountdownLockEl.classList.remove('hidden');
      giftStageEl.classList.add('hidden');
      letterStageEl.classList.add('hidden');
      if (giftLockPreludesStatus) {
        giftLockPreludesStatus.textContent =
          completedSteps >= 4
            ? 'Ya completaste los 4 preludios · Solo espera a que el reloj llegue a cero.'
            : 'Se desbloqueará automáticamente el 25 de diciembre a las 12:00 a. m.';
      }
      return;
    }

    giftCountdownLockEl.classList.add('hidden');
    if (boxStage === 'open') {
      giftStageEl.classList.add('hidden');
      letterStageEl.classList.remove('hidden');
    } else {
      giftStageEl.classList.remove('hidden');
      letterStageEl.classList.add('hidden');
    }

    const unlocked = isGiftUnlocked();
    giftProgressText.textContent = `Llevas ${completedSteps} de 4 juegos previos completados.`;
    giftLockedCopy.classList.toggle('hidden', unlocked);
    giftUnlockedCopy.classList.toggle('hidden', !unlocked);
    giftSeal.innerHTML = unlocked
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  }

  onGiftTimeChange = updateGiftLockUI;

  function openGiftBox() {
    if (!isChristmasUnlocked) return;
    if (!isGiftUnlocked()) {
      sound.chime([392, 349.23], 0.08, 0.14);
      return;
    }
    if (boxStage !== 'closed') return;
    boxStage = 'opening';
    giftLidWrap.classList.add('is-opening');
    sound.giftOpen();
    heavySnow = true;
    launchFireworksShow(10);
    window.setTimeout(() => {
      boxStage = 'open';
      giftStageEl.classList.add('hidden');
      letterStageEl.classList.remove('hidden');
      renderLetterText();
    }, 820);
  }

  giftBoxBtn.addEventListener('click', openGiftBox);
  document.getElementById('btn-open-gift').addEventListener('click', openGiftBox);

  document.getElementById('btn-go-preludes').addEventListener('click', () => {
    document.getElementById('preludios').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  document.getElementById('btn-unlock-direct').addEventListener('click', () => {
    if (!isChristmasUnlocked) return;
    giftUnlockedDirect = true;
    sound.fanfare();
    updateGiftLockUI();
  });

  document.getElementById('btn-more-fireworks').addEventListener('click', () => launchFireworksShow(8));

  document.getElementById('btn-toggle-reply').addEventListener('click', () => {
    const form = document.getElementById('reply-form');
    form.scrollIntoView({ behavior: 'smooth', block: 'center' });
    document.getElementById('reply-message').focus();
  });

  document.getElementById('btn-close-box').addEventListener('click', () => {
    boxStage = 'closed';
    giftLidWrap.classList.remove('is-opening');
    letterStageEl.classList.add('hidden');
    giftStageEl.classList.remove('hidden');
  });

  /* -------------------------------------------------------------------
   * 9. ESQUELETO: ENVIAR CARTA DE RESPUESTA POR CORREO (/api/send-email)
   * ------------------------------------------------------------------- */
  const REPLY_DRAFT_KEY = 'navidad_contigo_reply_draft_v1';
  const replyForm = document.getElementById('reply-form');
  const replyName = document.getElementById('reply-name');
  const replyMessage = document.getElementById('reply-message');
  const replyFeedback = document.getElementById('reply-feedback');
  const btnSendReply = document.getElementById('btn-send-reply');
  const moodButtons = document.querySelectorAll('.mood-btn');
  let selectedMood = 'Me encantó muchísimo';

  moodButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedMood = btn.getAttribute('data-mood') || '';
      moodButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
      sound.bell(783.99);
    });
  });

  try {
    const draftRaw = window.localStorage.getItem(REPLY_DRAFT_KEY);
    if (draftRaw) {
      const draft = JSON.parse(draftRaw);
      if (draft.name) replyName.value = draft.name;
      if (draft.message) replyMessage.value = draft.message;
    }
  } catch {
    // Sin acceso a localStorage
  }

  function saveReplyDraft() {
    try {
      window.localStorage.setItem(
        REPLY_DRAFT_KEY,
        JSON.stringify({ name: replyName.value, message: replyMessage.value })
      );
    } catch {
      // Sin acceso a localStorage
    }
  }
  replyName.addEventListener('input', saveReplyDraft);
  replyMessage.addEventListener('input', saveReplyDraft);

  replyForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = replyMessage.value.trim();
    const name = replyName.value.trim();
    if (!message) {
      replyFeedback.classList.add('is-error');
      replyFeedback.textContent = 'Escribe un mensajito antes de enviarlo.';
      return;
    }

    replyFeedback.classList.remove('is-error');
    replyFeedback.textContent = 'Enviando tu carta con cariño…';
    btnSendReply.disabled = true;

    try {
      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, mood: selectedMood, message }),
      });

      let data = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }

      if (res.ok && data.ok) {
        sound.fanfare();
        if (data.configured === false) {
          replyFeedback.textContent =
            'Carta guardada en modo vista previa. Cuando configures RESEND_API_KEY y EMAIL_TO en Vercel, llegará directo al correo electrónico.';
        } else {
          replyFeedback.textContent = '¡Tu carta llegó al correo! Gracias por escribirme.';
          replyMessage.value = '';
          try { window.localStorage.removeItem(REPLY_DRAFT_KEY); } catch { /* noop */ }
        }
      } else {
        replyFeedback.classList.add('is-error');
        replyFeedback.textContent =
          data.error || 'Aún no está conectado el envío de correo en este entorno. Tu borrador quedó guardado.';
      }
    } catch {
      replyFeedback.classList.add('is-error');
      replyFeedback.textContent =
        'Tu borrador quedó guardado. Conecta /api/send-email en Vercel para recibirlo por correo.';
    } finally {
      btnSendReply.disabled = false;
    }
  });

  /* -------------------------------------------------------------------
   * 10. 20 RAZONES POR LAS QUE ME ENAMORÉ DE TI
   * ------------------------------------------------------------------- */
  const REASONS = [
    'Porque desde el primer momento sentí que encajábamos como si nos conociéramos de toda la vida.',
    'Por esa sonrisa tuya que me desarma por completo y me roba el corazón en un segundo.',
    'Porque contigo todo fluye tan natural que hasta el silencio se siente bonito.',
    'Porque coincidir contigo en tantos gustos, planes y pensamientos parece obra del destino.',
    'Porque llegaste hace poco, pero ya sientes como mi lugar favorito en el mundo.',
    'Por la magia de descubrir que los dos soñamos con el mismo tipo de amor y de futuro.',
    'Porque eres la ingeniera de mi vida, la única capaz de armar y dar sentido a todos mis días.',
    'Porque cuando te miro, siento una paz que no había encontrado en ningún otro lugar.',
    'Por tu forma tan dulce de ser, que convierte lo más sencillo en mi recuerdo favorito.',
    'Porque me encanta cómo nos entendemos casi sin necesidad de decir una palabra.',
    'Porque incluso a través de tus lentes, tu mirada es capaz de iluminar mi día entero.',
    'Porque eres esa coincidencia hermosa que uno le pide a la vida sin saber si de verdad existe.',
    'Por lo increíblemente bien que nos complementamos, en las risas, en las locuras y en la calma.',
    'Porque me haces sentir que puedo ser yo mismo contigo, sin filtros ni miedos.',
    'Porque haces que mi corazón lata diferente desde que llegaste a darle color a mi vida.',
    'Porque no hay nada más bonito que saber que quiero compartir contigo mi "primera vez en todo".',
    'Por las ganas tan grandes que me das de cuidarte, valorarte y hacerte feliz todos los días.',
    'Porque esta primera Navidad juntos es apenas el inicio de la historia de amor que quiero vivir contigo.',
    'Porque cuanto más te conozco, más motivos encuentro para enamorarme de ti.',
    'Porque en ti encontré no solo a alguien que me gusta, sino a la mujer con la que quiero caminar toda la vida.',
  ];

  let reasonIndex = 0;
  let reasonsViewAll = false;
  const reasonsCounterEl = document.getElementById('reasons-counter');
  const reasonNumberEl = document.getElementById('reason-number');
  const reasonTextEl = document.getElementById('reason-text');
  const reasonFillEl = document.getElementById('reason-progress-fill');
  const reasonCardEl = document.getElementById('reason-active-card');
  const reasonsDeckEl = document.getElementById('reasons-deck');
  const reasonsGridEl = document.getElementById('reasons-grid');
  const btnToggleReasons = document.getElementById('btn-toggle-reasons-view');

  function renderActiveReason() {
    const num = String(reasonIndex + 1).padStart(2, '0');
    reasonsCounterEl.textContent = `Razón ${num} de ${REASONS.length}`;
    reasonNumberEl.textContent = num;
    reasonTextEl.textContent = `“${REASONS[reasonIndex]}”`;
    reasonFillEl.style.width = `${((reasonIndex + 1) / REASONS.length) * 100}%`;
    reasonCardEl.style.animation = 'none';
    void reasonCardEl.offsetWidth;
    reasonCardEl.style.animation = '';
  }

  function renderReasonsGrid() {
    reasonsGridEl.innerHTML = '';
    REASONS.forEach((text, i) => {
      const card = document.createElement('article');
      card.className = 'reason-mini-card';
      const num = document.createElement('span');
      num.className = 'reason-mini-num';
      num.textContent = String(i + 1).padStart(2, '0');
      const p = document.createElement('p');
      p.className = 'reason-mini-text';
      p.textContent = text;
      card.appendChild(num);
      card.appendChild(p);
      reasonsGridEl.appendChild(card);
    });
  }

  document.getElementById('btn-reason-prev').addEventListener('click', () => {
    reasonIndex = (reasonIndex - 1 + REASONS.length) % REASONS.length;
    sound.flower(reasonIndex / REASONS.length);
    renderActiveReason();
  });

  document.getElementById('btn-reason-next').addEventListener('click', () => {
    reasonIndex = (reasonIndex + 1) % REASONS.length;
    sound.flower(reasonIndex / REASONS.length);
    renderActiveReason();
  });

  document.getElementById('btn-reason-random').addEventListener('click', () => {
    let next = reasonIndex;
    while (next === reasonIndex) {
      next = Math.floor(Math.random() * REASONS.length);
    }
    reasonIndex = next;
    sound.chime([587.33, 739.99, 880], 0.05, 0.14);
    renderActiveReason();
  });

  btnToggleReasons.addEventListener('click', () => {
    reasonsViewAll = !reasonsViewAll;
    reasonsDeckEl.classList.toggle('hidden', reasonsViewAll);
    reasonsGridEl.classList.toggle('hidden', !reasonsViewAll);
    btnToggleReasons.textContent = reasonsViewAll ? 'Ver una por una' : 'Ver las 20 juntas';
  });

  /* -------------------------------------------------------------------
   * 11. HOJA DE RUTA DE METAS PARA EL PRÓXIMO AÑO
   * ------------------------------------------------------------------- */
  const NEXT_YEAR = new Date().getFullYear() + 1;
  const GOALS_STORAGE_KEY = 'navidad_contigo_roadmap_v2';
  const SEASON_META = [
    { id: 'inicio', title: 'I · Comienzos', months: 'Enero – Marzo' },
    { id: 'crecer', title: 'II · Crecer juntos', months: 'Abril – Junio' },
    { id: 'aventuras', title: 'III · Aventuras', months: 'Julio – Septiembre' },
    { id: 'cierre', title: 'IV · Lo que construimos', months: 'Octubre – Diciembre' },
  ];
  const INITIAL_GOALS = [
    {
      id: 'r1',
      season: 'inicio',
      title: 'Descubrir un lugar nuevo cada mes',
      desc: 'Una cafetería escondida, una librería o una esquina tranquila que todavía no conozcamos y que se vuelva nuestra.',
    },
    {
      id: 'r2',
      season: 'inicio',
      title: 'Armar la banda sonora de los dos',
      desc: 'Ir sumando en una lista cada canción que nos recuerde al otro para escucharla cuando queramos sonreír.',
    },
    {
      id: 'r3',
      season: 'crecer',
      title: 'Aprender algo completamente nuevo contigo',
      desc: 'Desde un plato difícil hasta bailar sin vergüenza en la sala: que sea nuestro pequeño proyecto compartido.',
    },
    {
      id: 'r4',
      season: 'crecer',
      title: 'Regalarnos un domingo entero sin pantallas',
      desc: 'Cero prisas, cero pendientes y cero reloj: solo conversación honesta, risas largas y calma juntos.',
    },
    {
      id: 'r5',
      season: 'crecer',
      title: 'Celebrar cada triunfo tuyo en grande',
      desc: 'Acompañarte en tus días difíciles y festejar cada meta personal que cumplas como si fuera fiesta nuestra.',
    },
    {
      id: 'r6',
      season: 'aventuras',
      title: 'Escaparnos un fin de semana sin plan rígido',
      desc: 'Elegir un destino cercano, llevar solo lo esencial y dejarnos sorprender por lo que aparezca en el camino.',
    },
    {
      id: 'r7',
      season: 'aventuras',
      title: 'Ver un amanecer o atardecer inolvidable',
      desc: 'No por la foto perfecta, sino por quedarnos en silencio sabiendo que no querríamos estar con nadie más.',
    },
    {
      id: 'r8',
      season: 'cierre',
      title: 'Escribirnos una carta para abrir en diciembre',
      desc: 'Guardar hoy en papel lo que sentimos y descubrir al final del año cuánto más bonito creció lo nuestro.',
    },
    {
      id: 'r9',
      season: 'cierre',
      title: 'Volver a leer esta página la próxima Navidad',
      desc: 'Sentarnos juntos con las luces encendidas y contar cuántas de estas promesas ya se convirtieron en recuerdos.',
    },
  ];

  const goalsYearLabel = document.getElementById('goals-year-label');
  const goalsLedgerEl = document.getElementById('goals-ledger');
  const goalsCounterEl = document.getElementById('goals-counter');
  const goalsProgressFillEl = document.getElementById('goals-progress-fill');
  const btnGoalsToggleAll = document.getElementById('btn-goals-toggle-done');
  const goalSeasonTabs = document.querySelectorAll('#goals-season-tabs .roadmap-tab');
  const goalFormEl = document.getElementById('goal-form');
  const goalInputEl = document.getElementById('goal-input');
  const goalFeedbackEl = document.getElementById('goal-feedback');

  let activeSeasonFilter = 'all';

  if (goalsYearLabel) goalsYearLabel.textContent = String(NEXT_YEAR);

  function loadGoalsState() {
    const fallback = { checkedIds: [], customGoals: [] };
    try {
      const raw = window.localStorage.getItem(GOALS_STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return {
        checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds.filter((id) => typeof id === 'string') : [],
        customGoals: Array.isArray(parsed.customGoals)
          ? parsed.customGoals
              .filter((g) => g && typeof g.id === 'string' && typeof g.title === 'string')
              .slice(0, 12)
          : [],
      };
    } catch {
      return fallback;
    }
  }

  let goalsState = loadGoalsState();

  function saveGoalsState() {
    try {
      window.localStorage.setItem(GOALS_STORAGE_KEY, JSON.stringify(goalsState));
    } catch {
      // Sin acceso a localStorage
    }
  }

  function getAllGoals() {
    return [
      ...INITIAL_GOALS.map((g) => ({ ...g, isCustom: false })),
      ...goalsState.customGoals.map((g) => ({
        ...g,
        season: g.season || 'cierre',
        desc: g.desc || `Una promesa que añadiste para vivir juntos en ${NEXT_YEAR}.`,
        isCustom: true,
      })),
    ];
  }

  function createGoalRow(goal, numberLabel, isChecked, onToggle, onRemove) {
    const row = document.createElement('article');
    row.className = 'roadmap-row' + (isChecked ? ' is-sealed' : '');
    row.setAttribute('role', 'listitem');

    const num = document.createElement('span');
    num.className = 'roadmap-num';
    num.textContent = numberLabel;

    const content = document.createElement('div');
    content.className = 'roadmap-content';

    const title = document.createElement('h4');
    title.className = 'roadmap-item-title';
    title.textContent = goal.title;
    content.appendChild(title);

    const desc = document.createElement('p');
    desc.className = 'roadmap-item-desc';
    desc.textContent = goal.desc;
    content.appendChild(desc);

    if (goal.isCustom) {
      const note = document.createElement('p');
      note.className = 'roadmap-item-note';
      note.textContent = 'Promesa añadida por ti';
      content.appendChild(note);
    }

    const controls = document.createElement('div');
    controls.className = 'roadmap-controls';

    const sealBtn = document.createElement('button');
    sealBtn.type = 'button';
    sealBtn.className = 'roadmap-seal-btn';
    sealBtn.setAttribute('aria-pressed', String(isChecked));

    const ring = document.createElement('span');
    ring.className = 'roadmap-seal-ring';
    ring.setAttribute('aria-hidden', 'true');
    ring.textContent = isChecked ? '✓' : '✦';

    const label = document.createElement('span');
    label.textContent = isChecked ? 'Sellada' : 'Sellar';

    sealBtn.appendChild(ring);
    sealBtn.appendChild(label);
    sealBtn.addEventListener('click', onToggle);
    controls.appendChild(sealBtn);

    if (goal.isCustom && onRemove) {
      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'roadmap-remove-btn';
      removeBtn.setAttribute('aria-label', `Eliminar meta: ${goal.title}`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', onRemove);
      controls.appendChild(removeBtn);
    }

    row.appendChild(num);
    row.appendChild(content);
    row.appendChild(controls);
    return row;
  }

  function renderGoals() {
    if (!goalsLedgerEl) return;
    const allGoals = getAllGoals();
    const checkedSet = new Set(goalsState.checkedIds);
    const doneCount = allGoals.filter((g) => checkedSet.has(g.id)).length;
    const total = allGoals.length;
    const allDone = total > 0 && doneCount === total;

    if (goalsCounterEl) {
      goalsCounterEl.textContent = allDone
        ? `¡Las ${total} promesas selladas para ${NEXT_YEAR}!`
        : `${doneCount} de ${total} promesas selladas`;
    }
    if (goalsProgressFillEl) {
      goalsProgressFillEl.style.width = total > 0 ? `${(doneCount / total) * 100}%` : '0%';
    }
    if (btnGoalsToggleAll) {
      btnGoalsToggleAll.textContent = allDone ? 'Quitar sellos' : 'Sellar todas';
    }

    goalsLedgerEl.innerHTML = '';

    const indexMap = new Map();
    allGoals.forEach((g, idx) => indexMap.set(g.id, idx + 1));

    const seasonsToRender =
      activeSeasonFilter === 'all'
        ? SEASON_META
        : SEASON_META.filter((s) => s.id === activeSeasonFilter);

    let renderedAny = false;

    seasonsToRender.forEach((season) => {
      const items = allGoals.filter((g) => g.season === season.id);
      if (items.length === 0) return;
      renderedAny = true;

      const heading = document.createElement('div');
      heading.className = 'roadmap-season-heading';
      const st = document.createElement('h3');
      st.className = 'roadmap-season-title';
      st.textContent = season.title;
      const sm = document.createElement('span');
      sm.className = 'roadmap-season-months';
      sm.textContent = season.months;
      heading.appendChild(st);
      heading.appendChild(sm);
      goalsLedgerEl.appendChild(heading);

      items.forEach((goal) => {
        const globalNum = indexMap.get(goal.id) || 1;
        const isChecked = checkedSet.has(goal.id);
        const row = createGoalRow(
          goal,
          String(globalNum).padStart(2, '0'),
          isChecked,
          () => {
            const wasAllDone = getAllGoals().every((g) => goalsState.checkedIds.includes(g.id));
            if (goalsState.checkedIds.includes(goal.id)) {
              goalsState.checkedIds = goalsState.checkedIds.filter((id) => id !== goal.id);
            } else {
              goalsState.checkedIds.push(goal.id);
              sound.flower(Math.min(1, globalNum / total));
            }
            saveGoalsState();
            renderGoals();
            const nowAllDone = getAllGoals().every((g) => goalsState.checkedIds.includes(g.id));
            if (!wasAllDone && nowAllDone && !prefersReduced) {
              sound.chime([523.25, 659.25, 783.99, 1046.5], 0.08, 0.16);
              launchFireworksShow(3);
            }
          },
          () => {
            goalsState.customGoals = goalsState.customGoals.filter((g) => g.id !== goal.id);
            goalsState.checkedIds = goalsState.checkedIds.filter((id) => id !== goal.id);
            saveGoalsState();
            renderGoals();
          }
        );
        goalsLedgerEl.appendChild(row);
      });
    });

    if (!renderedAny) {
      const empty = document.createElement('p');
      empty.className = 'roadmap-empty';
      empty.textContent = 'Todavía no hay metas en esta estación. ¡Añade la primera abajo!';
      goalsLedgerEl.appendChild(empty);
    }
  }

  goalSeasonTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeSeasonFilter = tab.getAttribute('data-season') || 'all';
      goalSeasonTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      renderGoals();
    });
  });

  if (btnGoalsToggleAll) {
    btnGoalsToggleAll.addEventListener('click', () => {
      const allGoals = getAllGoals();
      const allDone = allGoals.length > 0 && allGoals.every((g) => goalsState.checkedIds.includes(g.id));
      if (allDone) {
        goalsState.checkedIds = [];
      } else {
        goalsState.checkedIds = allGoals.map((g) => g.id);
        sound.chime([523.25, 659.25, 783.99, 1046.5], 0.07, 0.15);
        if (!prefersReduced) launchFireworksShow(2);
      }
      saveGoalsState();
      renderGoals();
    });
  }

  if (goalFormEl && goalInputEl) {
    goalFormEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const clean = goalInputEl.value.trim().slice(0, 120);
      if (!clean) return;
      if (goalsState.customGoals.length >= 12) {
        if (goalFeedbackEl) goalFeedbackEl.textContent = 'Ya añadiste 12 promesas propias. Quita una si quieres escribir otra.';
        return;
      }
      const targetSeason = activeSeasonFilter === 'all' ? 'cierre' : activeSeasonFilter;
      const newId = `mc_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`;
      goalsState.customGoals.push({ id: newId, title: clean, season: targetSeason });
      goalsState.checkedIds.push(newId);
      saveGoalsState();
      goalInputEl.value = '';
      if (goalFeedbackEl) goalFeedbackEl.textContent = `¡Promesa añadida y sellada en nuestro mapa de ${NEXT_YEAR}!`;
      sound.chime([587.33, 739.99, 880], 0.06, 0.14);
      renderGoals();
    });
  }

  // Inicialización
  setBloomUI();
  renderActiveReason();
  renderReasonsGrid();
  renderGoals();
  renderStepsRail();
  renderPreludeCard();
  renderLetterText();
  updateGiftLockUI();
  applyParallax();
})();
