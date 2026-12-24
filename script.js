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
    document.getElementById('nota-inicial').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  /* -------------------------------------------------------------------
   * 5. SIGNIFICADO DEL RAMO (VISIBLE AL PASAR EL MOUSE)
   * ------------------------------------------------------------------- */
  const BOUQUET_MEANINGS = {
    poinsettia: {
      title: 'Nochebuena · Alegría y buen deseo',
      text: 'Simboliza volver a empezar con ilusión cada diciembre y llenar de calor a quien más quieres.',
    },
    roses: {
      title: 'Rosas de Invierno · Paz y cariño sincero',
      text: 'Unen la calma de la rosa blanca con la ternura de la rosa roja: quererte sin prisas y cuidar tu sonrisa.',
    },
    wreath: {
      title: 'Corona de acebo, pino y lavanda · Constancia y calma',
      text: 'Lo que se mantiene vivo incluso en invierno: acompañarnos con confianza en cada estación que venga.',
    },
  };

  const bouquetMeaningBar = document.getElementById('bouquet-meaning-bar');
  const bouquetMeaningTitle = document.getElementById('bouquet-meaning-title');
  const bouquetMeaningText = document.getElementById('bouquet-meaning-text');

  function updateBouquetMeaning(style) {
    const info = BOUQUET_MEANINGS[style] || BOUQUET_MEANINGS.poinsettia;
    if (bouquetMeaningTitle) bouquetMeaningTitle.textContent = info.title;
    if (bouquetMeaningText) bouquetMeaningText.textContent = info.text;
  }

  function showBouquetMeaning(visible) {
    if (bouquetMeaningBar) bouquetMeaningBar.classList.toggle('is-visible', visible);
  }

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

  function selectBouquetByStyle(style) {
    bouquetStyle = style;
    bouquetButtons.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-bouquet') === style));
    bloom = 0.18;
    setBloomUI();
    updateBouquetMeaning(style);
    sound.chime([523.25, 659.25, 783.99], 0.06, 0.14);
  }

  bouquetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const style = btn.getAttribute('data-bouquet');
      selectBouquetByStyle(style);
    });
  });

  document.getElementById('btn-bloom-replay').addEventListener('click', () => {
    bloom = 0.05;
    bSparkles.length = 0;
    bPetals.length = 0;
    setBloomUI();
    sound.flower(0.4);
  });

  bouquetStage.addEventListener('pointerenter', () => {
    showBouquetMeaning(true);
  });
  bouquetStage.addEventListener('pointermove', (e) => {
    const rect = bouquetStage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    bPointer = { x: nx, y: ny, active: true };
    bInteracting = true;
    showBouquetMeaning(true);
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
    showBouquetMeaning(false);
  });
  bouquetStage.addEventListener('focus', () => showBouquetMeaning(true));
  bouquetStage.addEventListener('blur', () => showBouquetMeaning(false));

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
  const SCRATCH_KEY = 'navidad_contigo_reasons_scratched_v1';

  function loadScratchedSet() {
    try {
      const raw = window.localStorage.getItem(SCRATCH_KEY);
      if (!raw) return new Set();
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return new Set();
      return new Set(parsed.filter((n) => Number.isInteger(n) && n >= 0 && n < REASONS.length));
    } catch {
      return new Set();
    }
  }

  const scratchedReasons = loadScratchedSet();
  let scratchedOrder = [...scratchedReasons].reverse();
  let autoAdvanceTimer = null;

  function clearAutoAdvance() {
    if (autoAdvanceTimer) {
      window.clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
    if (reasonCardEl) reasonCardEl.classList.remove('is-advancing');
  }

  function saveScratchedSet() {
    try {
      window.localStorage.setItem(SCRATCH_KEY, JSON.stringify([...scratchedReasons]));
    } catch {
      // Sin acceso a localStorage
    }
  }

  const reasonsCounterEl = document.getElementById('reasons-counter');
  const reasonNumberEl = document.getElementById('reason-number');
  const reasonTextEl = document.getElementById('reason-text');
  const reasonRevealedTagEl = document.getElementById('reason-revealed-tag');
  const reasonCardEl = document.getElementById('reason-active-card');
  const scratchCanvas = document.getElementById('reason-scratch-canvas');
  const scratchCtx = scratchCanvas ? scratchCanvas.getContext('2d') : null;
  const scratchPercentEl = document.getElementById('scratch-percent');
  const btnReasonReveal = document.getElementById('btn-reason-reveal');
  const btnReasonRescratch = document.getElementById('btn-reason-rescratch');
  const reasonsNumberRailEl = document.getElementById('reasons-number-rail');
  const reasonsDeckEl = document.getElementById('reasons-deck');
  const reasonsGridEl = document.getElementById('reasons-grid');
  const btnToggleReasons = document.getElementById('btn-toggle-reasons-view');
  const scratchedArchiveEl = document.getElementById('scratched-archive');
  const scratchedArchiveTitleEl = document.getElementById('scratched-archive-title');
  const scratchedArchiveListEl = document.getElementById('scratched-archive-list');
  const btnResetScratched = document.getElementById('btn-reset-scratched');

  let isScratching = false;
  let lastScratchPt = null;
  let scratchMoveCount = 0;

  function drawScratchFoil(numLabel) {
    if (!scratchCanvas || !scratchCtx || !reasonCardEl) return;
    const rect = reasonCardEl.getBoundingClientRect();
    const w = Math.max(260, Math.round(rect.width || reasonCardEl.offsetWidth || 640));
    const h = Math.max(230, Math.round(rect.height || reasonCardEl.offsetHeight || 240));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    scratchCanvas.width = Math.round(w * dpr);
    scratchCanvas.height = Math.round(h * dpr);
    scratchCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    scratchCtx.globalCompositeOperation = 'source-over';

    // Metallic champagne-to-bronze gradient
    const grad = scratchCtx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c89b32');
    grad.addColorStop(0.28, '#f0d78e');
    grad.addColorStop(0.55, '#d4af37');
    grad.addColorStop(0.82, '#f5e1a2');
    grad.addColorStop(1, '#b6891f');
    scratchCtx.fillStyle = grad;
    scratchCtx.fillRect(0, 0, w, h);

    // Subtle brushed foil texture
    scratchCtx.fillStyle = 'rgba(255, 253, 249, 0.14)';
    for (let y = 0; y < h; y += 6) {
      scratchCtx.fillRect(0, y, w, 1);
    }
    scratchCtx.fillStyle = 'rgba(92, 60, 8, 0.08)';
    for (let x = 0; x < w; x += 28) {
      scratchCtx.fillRect(x, 0, 1, h);
    }

    // Inner double gold hairline frame
    scratchCtx.strokeStyle = 'rgba(59, 10, 20, 0.28)';
    scratchCtx.lineWidth = 1.25;
    scratchCtx.strokeRect(14, 14, w - 28, h - 28);
    scratchCtx.strokeStyle = 'rgba(255, 253, 249, 0.48)';
    scratchCtx.lineWidth = 1;
    scratchCtx.strokeRect(19, 19, w - 38, h - 38);

    // Ticket typography
    scratchCtx.fillStyle = '#3b0a14';
    scratchCtx.textAlign = 'center';
    scratchCtx.textBaseline = 'middle';
    scratchCtx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
    scratchCtx.fillText(`RASPADITO · RAZÓN ${numLabel}`, w / 2, h / 2 - 28);

    scratchCtx.font = 'italic 600 28px "Playfair Display", Georgia, serif';
    scratchCtx.fillText('Raspa aquí', w / 2, h / 2 + 4);

    scratchCtx.fillStyle = 'rgba(59, 10, 20, 0.72)';
    scratchCtx.font = '500 13px "Plus Jakarta Sans", system-ui, sans-serif';
    scratchCtx.fillText('Desliza tu dedo o cursor para descubrirla', w / 2, h / 2 + 38);
  }

  function computeScratchedRatio() {
    if (!scratchCanvas || !scratchCtx) return 0;
    const w = scratchCanvas.width;
    const h = scratchCanvas.height;
    if (!w || !h) return 0;
    const img = scratchCtx.getImageData(0, 0, w, h).data;
    const step = 32;
    let total = 0;
    let cleared = 0;
    for (let i = 3; i < img.length; i += 4 * step) {
      total += 1;
      if (img[i] < 128) cleared += 1;
    }
    return total ? cleared / total : 0;
  }

  function renderScratchedArchive() {
    if (!scratchedArchiveEl || !scratchedArchiveListEl) return;
    if (scratchedOrder.length === 0) {
      scratchedArchiveEl.classList.add('hidden');
      scratchedArchiveListEl.innerHTML = '';
      return;
    }
    scratchedArchiveEl.classList.remove('hidden');
    if (scratchedArchiveTitleEl) {
      scratchedArchiveTitleEl.textContent =
        scratchedOrder.length === REASONS.length
          ? `¡Descubriste las ${REASONS.length} razones!`
          : `Razones que ya descubriste · ${scratchedOrder.length} de ${REASONS.length}`;
    }
    scratchedArchiveListEl.innerHTML = '';
    scratchedOrder.forEach((idx, pos) => {
      const card = document.createElement('article');
      card.className = 'scratched-archive-card' + (pos === 0 ? ' is-latest' : '');
      const num = document.createElement('span');
      num.className = 'scratched-archive-num';
      num.textContent = String(idx + 1).padStart(2, '0');
      const p = document.createElement('p');
      p.className = 'scratched-archive-text';
      p.textContent = `“${REASONS[idx]}”`;
      card.appendChild(num);
      card.appendChild(p);
      scratchedArchiveListEl.appendChild(card);
    });
  }

  function findNextUnscratchedIndex(fromIdx) {
    for (let offset = 1; offset <= REASONS.length; offset++) {
      const candidate = (fromIdx + offset) % REASONS.length;
      if (!scratchedReasons.has(candidate)) return candidate;
    }
    return -1;
  }

  function revealActiveReason(silent = false) {
    const already = scratchedReasons.has(reasonIndex);
    const revealedIdx = reasonIndex;
    scratchedReasons.add(revealedIdx);
    scratchedOrder = [revealedIdx, ...scratchedOrder.filter((i) => i !== revealedIdx)];
    saveScratchedSet();
    reasonCardEl.classList.add('is-revealed');
    if (reasonRevealedTagEl) reasonRevealedTagEl.classList.remove('hidden');
    if (btnReasonReveal) btnReasonReveal.classList.add('hidden');
    if (btnReasonRescratch) btnReasonRescratch.classList.remove('hidden');
    updateReasonsCounter();
    renderReasonsNumberRail();
    renderReasonsGrid();
    renderScratchedArchive();

    const nextUnscratched = findNextUnscratchedIndex(revealedIdx);
    if (!already && !silent) {
      sound.chime([587.33, 739.99, 880, 1174.66], 0.055, 0.14);
      if (scratchedReasons.size === REASONS.length && !prefersReduced) {
        launchFireworksShow(3);
      }
    }

    clearAutoAdvance();
    if (!already && nextUnscratched !== -1) {
      if (scratchPercentEl) scratchPercentEl.textContent = '¡Descubierta! Guardando abajo y pasando a la siguiente…';
      autoAdvanceTimer = window.setTimeout(() => {
        reasonCardEl.classList.add('is-advancing');
        autoAdvanceTimer = window.setTimeout(() => {
          reasonIndex = nextUnscratched;
          reasonCardEl.classList.remove('is-advancing');
          renderActiveReason();
        }, prefersReduced ? 60 : 260);
      }, prefersReduced ? 180 : 1050);
    } else if (scratchPercentEl) {
      scratchPercentEl.textContent =
        nextUnscratched === -1 ? '¡Todas las 20 razones descubiertas!' : 'Razón descubierta';
    }
  }

  function updateReasonsCounter() {
    const num = String(reasonIndex + 1).padStart(2, '0');
    reasonsCounterEl.textContent = `Razón ${num} de ${REASONS.length} · ${scratchedReasons.size} descubiertas`;
  }

  function renderReasonsNumberRail() {
    if (!reasonsNumberRailEl) return;
    reasonsNumberRailEl.innerHTML = '';
    REASONS.forEach((_, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'reason-dot-btn';
      if (scratchedReasons.has(idx)) btn.classList.add('is-revealed');
      if (idx === reasonIndex) btn.classList.add('is-current');
      btn.textContent = String(idx + 1).padStart(2, '0');
      btn.setAttribute(
        'aria-label',
        scratchedReasons.has(idx) ? `Ver razón ${idx + 1} (descubierta)` : `Ir al raspadito ${idx + 1}`
      );
      btn.addEventListener('click', () => {
        clearAutoAdvance();
        reasonIndex = idx;
        renderActiveReason();
      });
      reasonsNumberRailEl.appendChild(btn);
    });
  }

  function renderActiveReason() {
    const num = String(reasonIndex + 1).padStart(2, '0');
    const isRevealed = scratchedReasons.has(reasonIndex);
    updateReasonsCounter();
    reasonNumberEl.textContent = num;
    reasonTextEl.textContent = `“${REASONS[reasonIndex]}”`;
    reasonCardEl.classList.toggle('is-revealed', isRevealed);
    if (reasonRevealedTagEl) reasonRevealedTagEl.classList.toggle('hidden', !isRevealed);
    if (btnReasonReveal) btnReasonReveal.classList.toggle('hidden', isRevealed);
    if (btnReasonRescratch) btnReasonRescratch.classList.toggle('hidden', !isRevealed);
    if (scratchPercentEl) {
      scratchPercentEl.textContent = isRevealed
        ? 'Razón descubierta'
        : 'Desliza sobre el papel dorado para raspar';
    }
    scratchMoveCount = 0;
    if (!isRevealed) {
      drawScratchFoil(num);
    }
    renderReasonsNumberRail();
    renderScratchedArchive();
  }

  function renderReasonsGrid() {
    reasonsGridEl.innerHTML = '';
    REASONS.forEach((text, i) => {
      const unlocked = scratchedReasons.has(i);
      const card = document.createElement('article');
      card.className = 'reason-mini-card' + (unlocked ? '' : ' is-locked');
      const num = document.createElement('span');
      num.className = 'reason-mini-num';
      num.textContent = String(i + 1).padStart(2, '0');
      const p = document.createElement('p');
      p.className = 'reason-mini-text';
      p.textContent = unlocked ? text : 'Toca para abrir y raspar esta razón';
      card.appendChild(num);
      card.appendChild(p);
      if (!unlocked) {
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');
        const openIt = () => {
          reasonIndex = i;
          reasonsViewAll = false;
          reasonsDeckEl.classList.remove('hidden');
          reasonsGridEl.classList.add('hidden');
          btnToggleReasons.textContent = 'Ver las 20 juntas';
          renderActiveReason();
        };
        card.addEventListener('click', openIt);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openIt();
          }
        });
      }
      reasonsGridEl.appendChild(card);
    });
  }

  if (scratchCanvas && scratchCtx) {
    const getPos = (e) => {
      const rect = scratchCanvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const eraseAt = (pt) => {
      if (scratchedReasons.has(reasonIndex)) return;
      scratchCtx.globalCompositeOperation = 'destination-out';
      scratchCtx.lineCap = 'round';
      scratchCtx.lineJoin = 'round';
      scratchCtx.lineWidth = 44;
      scratchCtx.beginPath();
      if (lastScratchPt) {
        scratchCtx.moveTo(lastScratchPt.x, lastScratchPt.y);
        scratchCtx.lineTo(pt.x, pt.y);
        scratchCtx.stroke();
      }
      scratchCtx.beginPath();
      scratchCtx.arc(pt.x, pt.y, 22, 0, Math.PI * 2);
      scratchCtx.fill();
      lastScratchPt = pt;

      scratchMoveCount += 1;
      if (scratchMoveCount % 6 === 0) {
        const ratio = computeScratchedRatio();
        const pct = Math.min(100, Math.round(ratio * 100));
        if (scratchPercentEl) scratchPercentEl.textContent = `Raspado · ${pct}%`;
        if (ratio >= 0.42) {
          revealActiveReason(false);
        }
      }
    };

    scratchCanvas.addEventListener('pointerdown', (e) => {
      if (scratchedReasons.has(reasonIndex)) return;
      isScratching = true;
      lastScratchPt = null;
      if (scratchCanvas.setPointerCapture) {
        try { scratchCanvas.setPointerCapture(e.pointerId); } catch {}
      }
      eraseAt(getPos(e));
    });

    scratchCanvas.addEventListener('pointermove', (e) => {
      if (!isScratching) return;
      eraseAt(getPos(e));
    });

    const stopScratch = () => {
      if (!isScratching) return;
      isScratching = false;
      lastScratchPt = null;
      if (!scratchedReasons.has(reasonIndex)) {
        const ratio = computeScratchedRatio();
        if (ratio >= 0.42) {
          revealActiveReason(false);
        } else if (scratchPercentEl) {
          scratchPercentEl.textContent = `Raspado · ${Math.min(100, Math.round(ratio * 100))}%`;
        }
      }
    };

    scratchCanvas.addEventListener('pointerup', stopScratch);
    scratchCanvas.addEventListener('pointercancel', stopScratch);
    window.addEventListener('resize', () => {
      if (!reasonsViewAll && !scratchedReasons.has(reasonIndex)) {
        drawScratchFoil(String(reasonIndex + 1).padStart(2, '0'));
      }
    });
  }

  if (btnReasonReveal) {
    btnReasonReveal.addEventListener('click', () => revealActiveReason(false));
  }
  if (btnReasonRescratch) {
    btnReasonRescratch.addEventListener('click', () => {
      clearAutoAdvance();
      scratchedReasons.delete(reasonIndex);
      scratchedOrder = scratchedOrder.filter((i) => i !== reasonIndex);
      saveScratchedSet();
      renderActiveReason();
      renderReasonsGrid();
    });
  }

  if (btnResetScratched) {
    btnResetScratched.addEventListener('click', () => {
      clearAutoAdvance();
      scratchedReasons.clear();
      scratchedOrder = [];
      reasonIndex = 0;
      saveScratchedSet();
      renderActiveReason();
      renderReasonsGrid();
    });
  }

  document.getElementById('btn-reason-prev').addEventListener('click', () => {
    clearAutoAdvance();
    reasonIndex = (reasonIndex - 1 + REASONS.length) % REASONS.length;
    sound.flower(reasonIndex / REASONS.length);
    renderActiveReason();
  });

  document.getElementById('btn-reason-next').addEventListener('click', () => {
    clearAutoAdvance();
    reasonIndex = (reasonIndex + 1) % REASONS.length;
    sound.flower(reasonIndex / REASONS.length);
    renderActiveReason();
  });

  document.getElementById('btn-reason-random').addEventListener('click', () => {
    clearAutoAdvance();
    let next = reasonIndex;
    const unrevealed = REASONS.map((_, i) => i).filter((i) => !scratchedReasons.has(i) && i !== reasonIndex);
    if (unrevealed.length > 0) {
      next = unrevealed[Math.floor(Math.random() * unrevealed.length)];
    } else {
      while (next === reasonIndex) {
        next = Math.floor(Math.random() * REASONS.length);
      }
    }
    reasonIndex = next;
    sound.chime([587.33, 739.99, 880], 0.05, 0.14);
    renderActiveReason();
  });

  btnToggleReasons.addEventListener('click', () => {
    clearAutoAdvance();
    reasonsViewAll = !reasonsViewAll;
    reasonsDeckEl.classList.toggle('hidden', reasonsViewAll);
    reasonsGridEl.classList.toggle('hidden', !reasonsViewAll);
    btnToggleReasons.textContent = reasonsViewAll ? 'Volver al raspadito' : 'Ver las 20 juntas';
    if (!reasonsViewAll && !scratchedReasons.has(reasonIndex)) {
      drawScratchFoil(String(reasonIndex + 1).padStart(2, '0'));
    }
  });

  /* -------------------------------------------------------------------
   * 10B. BOLA DE NIEVE NAVIDEÑA (DOS MUÑECOS SALUDANDO)
   * ------------------------------------------------------------------- */
  const snowGlobeStage = document.getElementById('snow-globe-stage');
  const snowGlobeCanvas = document.getElementById('snow-globe-canvas');
  const snowGlobeCaption = document.getElementById('snow-globe-caption');
  const snowGlobePhraseEl = document.getElementById('snow-globe-phrase');

  if (snowGlobeStage && snowGlobeCanvas) {
    const LOVE_PHRASES = [
      '«Contigo hasta el frío se siente bonito.»',
      '«Mi lugar favorito este diciembre es donde estés tú.»',
      '«Coincidir contigo ha sido mi mejor regalo de Navidad.»',
      '«Qué suerte la mía de encontrarte en este camino.»',
      '«Tu sonrisa ilumina más que todas las luces de diciembre.»',
      '«Ojalá cada Navidad desde ahora nos encuentre juntos.»',
      '«Me encanta cómo haces que lo sencillo se vuelva especial.»',
      '«Gracias por llegar a mi vida y llenarla de calma.»',
      '«De todos los deseos de este año, tú eres el más bonito.»',
      '«Quiero coleccionar mil inviernos más a tu lado.»',
    ];
    let lovePhraseIdx = 0;
    let phraseTimer = null;
    let phraseSwapTimer = null;

    function showNextLovePhrase() {
      if (!snowGlobePhraseEl) return;
      const phrase = LOVE_PHRASES[lovePhraseIdx % LOVE_PHRASES.length];
      lovePhraseIdx = (lovePhraseIdx + 1) % LOVE_PHRASES.length;
      if (phraseSwapTimer !== null) {
        window.clearTimeout(phraseSwapTimer);
        phraseSwapTimer = null;
      }
      if (snowGlobePhraseEl.classList.contains('is-visible')) {
        snowGlobePhraseEl.classList.remove('is-visible');
        phraseSwapTimer = window.setTimeout(() => {
          snowGlobePhraseEl.textContent = phrase;
          snowGlobePhraseEl.classList.add('is-visible');
        }, 220);
      } else {
        snowGlobePhraseEl.textContent = phrase;
        void snowGlobePhraseEl.offsetWidth;
        snowGlobePhraseEl.classList.add('is-visible');
      }
    }

    function startPhraseCycle() {
      showNextLovePhrase();
      if (phraseTimer !== null) window.clearInterval(phraseTimer);
      phraseTimer = window.setInterval(showNextLovePhrase, 3600);
    }

    function stopPhraseCycle() {
      if (phraseTimer !== null) {
        window.clearInterval(phraseTimer);
        phraseTimer = null;
      }
      if (phraseSwapTimer !== null) {
        window.clearTimeout(phraseSwapTimer);
        phraseSwapTimer = null;
      }
      if (snowGlobePhraseEl) {
        snowGlobePhraseEl.classList.remove('is-visible');
      }
    }

    const gCtx = snowGlobeCanvas.getContext('2d');
    const gState = {
      hover: false,
      energy: 0, // 0 idle -> 1 active hover/shake
      shake: 0,
      px: 0.5,
      py: 0.45,
      vx: 0,
      vy: 0,
      lastMoveX: 0.5,
      lastMoveY: 0.45,
      lastChimeMs: 0,
      time: 0,
      w: 0,
      h: 0,
    };

    const gStars = Array.from({ length: 28 }, (_, i) => ({
      angle: ((i * 137.5) % 360) * (Math.PI / 180),
      dist: 0.25 + ((i * 29) % 62) / 100,
      r: 0.8 + (i % 3) * 0.55,
      phase: i * 0.9,
      speed: 0.9 + (i % 4) * 0.35,
    }));

    const gFlakes = Array.from({ length: 92 }, (_, i) => {
      const layer = i < 36 ? 0 : i < 72 ? 1 : 2;
      return {
        x: Math.random() * 2 - 1,
        y: Math.random() * 2 - 1,
        r: layer === 0 ? 1.1 + Math.random() * 1.1 : layer === 1 ? 1.9 + Math.random() * 1.4 : 2.8 + Math.random() * 1.5,
        vy: layer === 0 ? 0.0016 + Math.random() * 0.0011 : layer === 1 ? 0.0028 + Math.random() * 0.0014 : 0.0042 + Math.random() * 0.0018,
        drift: (Math.random() - 0.5) * 0.0022,
        swayFreq: 0.55 + Math.random() * 0.9,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: layer === 0 ? 0.48 + Math.random() * 0.28 : layer === 1 ? 0.72 + Math.random() * 0.2 : 0.88 + Math.random() * 0.12,
        layer,
        sx: 0,
        sy: 0,
      };
    });

    const gSparkles = Array.from({ length: 7 }, (_, i) => ({
      offsetX: (Math.random() - 0.5) * 0.28,
      progress: i / 7,
      speed: 0.14 + Math.random() * 0.08,
      size: 3.5 + Math.random() * 2.5,
    }));

    function resizeSnowGlobe() {
      const rect = snowGlobeStage.getBoundingClientRect();
      const w = Math.max(220, Math.round(rect.width || 360));
      const h = Math.max(240, Math.round(rect.height || 382));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      gState.w = w;
      gState.h = h;
      snowGlobeCanvas.width = Math.round(w * dpr);
      snowGlobeCanvas.height = Math.round(h * dpr);
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function triggerGlobeShake() {
      gState.shake = 1;
      gState.energy = 1;
      snowGlobeStage.classList.remove('is-shaking');
      void snowGlobeStage.offsetWidth;
      snowGlobeStage.classList.add('is-shaking');
      gFlakes.forEach((f) => {
        f.sx += (Math.random() - 0.5) * 0.026;
        f.sy -= 0.008 + Math.random() * 0.018;
      });
      const now = performance.now();
      if (now - gState.lastChimeMs > 600) {
        gState.lastChimeMs = now;
        sound.sleigh();
      }
      showNextLovePhrase();
      if (snowGlobeCaption) {
        snowGlobeCaption.textContent = 'Toca de nuevo para leer otra frase';
      }
    }

    const updateGlobePointer = (e) => {
      const rect = snowGlobeStage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      gState.vx = (nx - gState.lastMoveX) * 0.42;
      gState.vy = (ny - gState.lastMoveY) * 0.42;
      gState.lastMoveX = nx;
      gState.lastMoveY = ny;
      gState.px = nx;
      gState.py = ny;
    };

    snowGlobeStage.addEventListener('pointerenter', (e) => {
      gState.hover = true;
      updateGlobePointer(e);
      const now = performance.now();
      if (now - gState.lastChimeMs > 900) {
        gState.lastChimeMs = now;
        sound.chime([783.99, 1046.5], 0.06, 0.08);
      }
      startPhraseCycle();
      if (snowGlobeCaption) {
        snowGlobeCaption.textContent = 'Mantén el mouse o toca para ver otra frase';
      }
    });

    snowGlobeStage.addEventListener('pointermove', (e) => {
      gState.hover = true;
      updateGlobePointer(e);
    });

    snowGlobeStage.addEventListener('pointerleave', () => {
      gState.hover = false;
      gState.vx = 0;
      gState.vy = 0;
      stopPhraseCycle();
      if (snowGlobeCaption) {
        snowGlobeCaption.textContent = 'Pasa el mouse sobre la bola para leer una frase · Toca para agitar la nieve';
      }
    });

    snowGlobeStage.addEventListener('click', triggerGlobeShake);
    snowGlobeStage.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        triggerGlobeShake();
      }
    });
    snowGlobeStage.addEventListener('animationend', () => {
      snowGlobeStage.classList.remove('is-shaking');
    });

    window.addEventListener('resize', resizeSnowGlobe);
    resizeSnowGlobe();

    function drawPineTree(cx, baseY, height, width, tint) {
      gCtx.save();
      gCtx.fillStyle = tint;
      for (let tier = 0; tier < 3; tier++) {
        const ty = baseY - tier * height * 0.25;
        const th = height * (0.46 - tier * 0.06);
        const tw = width * (1 - tier * 0.22);
        gCtx.beginPath();
        gCtx.moveTo(cx, ty - th);
        gCtx.quadraticCurveTo(cx + tw * 0.22, ty - th * 0.35, cx + tw * 0.52, ty);
        gCtx.quadraticCurveTo(cx, ty - th * 0.14, cx - tw * 0.52, ty);
        gCtx.quadraticCurveTo(cx - tw * 0.22, ty - th * 0.35, cx, ty - th);
        gCtx.closePath();
        gCtx.fill();

        // Soft snow cap on each branch tier
        gCtx.fillStyle = 'rgba(255, 253, 249, 0.72)';
        gCtx.beginPath();
        gCtx.moveTo(cx, ty - th);
        gCtx.quadraticCurveTo(cx + tw * 0.18, ty - th * 0.58, cx + tw * 0.3, ty - th * 0.38);
        gCtx.quadraticCurveTo(cx, ty - th * 0.52, cx - tw * 0.3, ty - th * 0.38);
        gCtx.quadraticCurveTo(cx - tw * 0.18, ty - th * 0.58, cx, ty - th);
        gCtx.closePath();
        gCtx.fill();
        gCtx.fillStyle = tint;
      }
      gCtx.restore();
    }

    function drawSnowball(cx, cy, r) {
      const grad = gCtx.createRadialGradient(
        cx - r * 0.32,
        cy - r * 0.34,
        r * 0.1,
        cx,
        cy,
        r
      );
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.62, '#f7f4f0');
      grad.addColorStop(1, '#d3d9e6');
      gCtx.fillStyle = grad;
      gCtx.beginPath();
      gCtx.arc(cx, cy, r, 0, Math.PI * 2);
      gCtx.fill();
    }

    function drawHeart(x, y, size, alpha) {
      gCtx.save();
      gCtx.translate(x, y);
      gCtx.scale(size / 10, size / 10);
      gCtx.globalAlpha = alpha;
      gCtx.fillStyle = '#f3dc98';
      gCtx.beginPath();
      gCtx.moveTo(0, 3);
      gCtx.bezierCurveTo(-5, -2, -5.5, -7, -2.5, -7);
      gCtx.bezierCurveTo(-0.8, -7, 0, -5.4, 0, -4.4);
      gCtx.bezierCurveTo(0, -5.4, 0.8, -7, 2.5, -7);
      gCtx.bezierCurveTo(5.5, -7, 5, -2, 0, 3);
      gCtx.closePath();
      gCtx.fill();
      gCtx.restore();
    }

    function drawSnowmanHim(x, baseY, s, t, energy) {
      const hop = Math.abs(Math.sin(t * (2.6 + energy * 3.8))) * energy * 5.2 * s;
      const sway = Math.sin(t * (1.7 + energy * 2.1)) * (0.025 + energy * 0.055);
      const y0 = baseY - hop;

      gCtx.save();
      // Ground shadow
      gCtx.fillStyle = 'rgba(72, 62, 88, 0.24)';
      gCtx.beginPath();
      gCtx.ellipse(x, baseY + 2 * s, 26 * s * (1 - hop * 0.01), 6.5 * s, 0, 0, Math.PI * 2);
      gCtx.fill();

      gCtx.translate(x, y0);
      gCtx.rotate(sway);

      const rBot = 24 * s;
      const rMid = 18 * s;
      const rHead = 13.5 * s;
      const cyBot = -rBot + 2 * s;
      const cyMid = cyBot - rBot * 0.82 - rMid * 0.72;
      const cyHead = cyMid - rMid * 0.85 - rHead * 0.72;

      // Left arm (outer waving arm — positive rotates clockwise = upward!)
      const waveFreq = 3.2 + energy * 5.4;
      const waveAngle = 0.22 + Math.sin(t * waveFreq) * (0.24 + energy * 0.36);
      gCtx.save();
      gCtx.translate(-rMid * 0.78, cyMid - rMid * 0.22);
      gCtx.rotate(waveAngle);
      gCtx.strokeStyle = '#5c3b28';
      gCtx.lineWidth = 3.2 * s;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(0, 0);
      gCtx.quadraticCurveTo(-12 * s, -9 * s, -22 * s, -18 * s);
      gCtx.stroke();
      // Twig fingers waving
      gCtx.lineWidth = 2.1 * s;
      gCtx.beginPath();
      gCtx.moveTo(-17 * s, -13 * s);
      gCtx.lineTo(-22 * s, -24 * s);
      gCtx.moveTo(-19 * s, -15 * s);
      gCtx.lineTo(-29 * s, -19 * s);
      gCtx.stroke();
      gCtx.restore();

      // Right arm (warmly angled upward toward her)
      const innerWave = -0.18 + Math.sin(t * 2.1 + 0.6) * (0.08 + energy * 0.14);
      gCtx.save();
      gCtx.translate(rMid * 0.78, cyMid - rMid * 0.12);
      gCtx.rotate(innerWave);
      gCtx.strokeStyle = '#5c3b28';
      gCtx.lineWidth = 2.9 * s;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(0, 0);
      gCtx.quadraticCurveTo(9 * s, -3 * s, 16 * s, -8 * s);
      gCtx.stroke();
      gCtx.lineWidth = 1.9 * s;
      gCtx.beginPath();
      gCtx.moveTo(12 * s, -5 * s);
      gCtx.lineTo(18 * s, -13 * s);
      gCtx.stroke();
      gCtx.restore();

      // Body balls
      drawSnowball(0, cyBot, rBot);
      drawSnowball(0, cyMid, rMid);

      // Coal buttons
      gCtx.fillStyle = '#24171c';
      [-5 * s, 4 * s, 12.5 * s].forEach((by) => {
        gCtx.beginPath();
        gCtx.arc(2 * s, cyMid + by, 2.3 * s, 0, Math.PI * 2);
        gCtx.fill();
      });

      // Scarf tail fluttering in breeze
      const scarfLift = Math.sin(t * (2.6 + energy * 4.5)) * (2.5 + energy * 5) * s;
      gCtx.save();
      gCtx.strokeStyle = '#9b1b30';
      gCtx.lineCap = 'round';
      gCtx.lineWidth = 7.2 * s;
      gCtx.beginPath();
      gCtx.moveTo(-6 * s, cyMid - rMid * 0.78);
      gCtx.quadraticCurveTo(-15 * s, cyMid - rMid * 0.15 + scarfLift * 0.4, -18 * s, cyMid + 8 * s + scarfLift);
      gCtx.stroke();
      // Gold stripe near scarf tip
      gCtx.strokeStyle = '#f3dc98';
      gCtx.lineWidth = 1.6 * s;
      gCtx.beginPath();
      gCtx.moveTo(-19.5 * s, cyMid + 4.5 * s + scarfLift * 0.85);
      gCtx.lineTo(-14.2 * s, cyMid + 4.5 * s + scarfLift * 0.85);
      gCtx.stroke();
      gCtx.restore();

      // Scarf neck wrap
      gCtx.fillStyle = '#9b1b30';
      gCtx.beginPath();
      gCtx.roundRect(-rMid * 0.76, cyMid - rMid * 1.05, rMid * 1.52, 7.6 * s, 4 * s);
      gCtx.fill();
      gCtx.fillStyle = '#b9263e';
      gCtx.beginPath();
      gCtx.roundRect(-rMid * 0.68, cyMid - rMid * 1.02, rMid * 1.36, 2.6 * s, 2 * s);
      gCtx.fill();

      // Head
      drawSnowball(0, cyHead, rHead);

      // Rosy cheeks
      gCtx.fillStyle = 'rgba(217, 94, 112, 0.34)';
      gCtx.beginPath();
      gCtx.ellipse(-5.2 * s, cyHead + 2.4 * s, 3.1 * s, 1.8 * s, 0, 0, Math.PI * 2);
      gCtx.ellipse(7.2 * s, cyHead + 1.8 * s, 2.8 * s, 1.7 * s, 0, 0, Math.PI * 2);
      gCtx.fill();

      // Eyes (slight playful turn toward her)
      gCtx.fillStyle = '#24171c';
      const blink = Math.sin(t * 0.9) > 0.985;
      if (blink) {
        gCtx.strokeStyle = '#24171c';
        gCtx.lineWidth = 1.5 * s;
        gCtx.beginPath();
        gCtx.moveTo(-4.8 * s, cyHead - 2.6 * s);
        gCtx.lineTo(-1.8 * s, cyHead - 2.6 * s);
        gCtx.moveTo(4.1 * s, cyHead - 2.8 * s);
        gCtx.lineTo(7.1 * s, cyHead - 2.8 * s);
        gCtx.stroke();
      } else {
        gCtx.beginPath();
        gCtx.arc(-3.2 * s, cyHead - 2.8 * s, 1.9 * s, 0, Math.PI * 2);
        gCtx.arc(5.4 * s, cyHead - 3.0 * s, 1.9 * s, 0, Math.PI * 2);
        gCtx.fill();
        gCtx.fillStyle = '#ffffff';
        gCtx.beginPath();
        gCtx.arc(-3.7 * s, cyHead - 3.4 * s, 0.65 * s, 0, Math.PI * 2);
        gCtx.arc(4.9 * s, cyHead - 3.6 * s, 0.65 * s, 0, Math.PI * 2);
        gCtx.fill();
      }

      // Carrot nose
      gCtx.fillStyle = '#e07a32';
      gCtx.beginPath();
      gCtx.moveTo(1.8 * s, cyHead - 0.6 * s);
      gCtx.lineTo(10.8 * s, cyHead + 1.0 * s);
      gCtx.lineTo(1.8 * s, cyHead + 2.7 * s);
      gCtx.closePath();
      gCtx.fill();

      // Smiling coal pebbles
      gCtx.fillStyle = '#24171c';
      [
        [-3.6, 5.2],
        [-1.1, 6.9],
        [1.9, 7.2],
        [4.7, 6.4],
        [6.8, 4.7],
      ].forEach(([mx, my]) => {
        gCtx.beginPath();
        gCtx.arc(mx * s, cyHead + my * s, 1.05 * s, 0, Math.PI * 2);
        gCtx.fill();
      });

      // Top hat
      gCtx.save();
      gCtx.translate(0, cyHead - rHead * 0.72);
      gCtx.rotate(-0.08);
      // Brim
      gCtx.fillStyle = '#23191d';
      gCtx.beginPath();
      gCtx.ellipse(0, 0, 17.5 * s, 4.2 * s, 0, 0, Math.PI * 2);
      gCtx.fill();
      // Crown
      gCtx.fillStyle = '#2a1f24';
      gCtx.beginPath();
      gCtx.roundRect(-11 * s, -22 * s, 22 * s, 22 * s, [3 * s, 3 * s, 0, 0]);
      gCtx.fill();
      // Crown subtle sheen
      gCtx.fillStyle = 'rgba(255,255,255,0.08)';
      gCtx.fillRect(-7.5 * s, -20 * s, 3.8 * s, 18 * s);
      // Crimson hat band
      gCtx.fillStyle = '#9b1b30';
      gCtx.fillRect(-11 * s, -6.5 * s, 22 * s, 5 * s);
      // Holly sprig on hat band
      gCtx.fillStyle = '#2d5c3e';
      gCtx.beginPath();
      gCtx.ellipse(-8.5 * s, -5.5 * s, 4.2 * s, 2.1 * s, -0.5, 0, Math.PI * 2);
      gCtx.ellipse(-3.5 * s, -7.2 * s, 4.0 * s, 2.0 * s, 0.45, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.fillStyle = '#e03c55';
      gCtx.beginPath();
      gCtx.arc(-6.2 * s, -4.6 * s, 1.8 * s, 0, Math.PI * 2);
      gCtx.arc(-4.2 * s, -3.5 * s, 1.5 * s, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.restore();

      gCtx.restore();
    }

    function drawSnowmanHer(x, baseY, s, t, energy) {
      const hop = Math.abs(Math.sin(t * (2.8 + energy * 3.9) + 1.1)) * energy * 5.8 * s;
      const sway = Math.sin(t * (1.85 + energy * 2.2) + 1.4) * (0.025 + energy * 0.06);
      const y0 = baseY - hop;

      gCtx.save();
      // Ground shadow
      gCtx.fillStyle = 'rgba(72, 62, 88, 0.24)';
      gCtx.beginPath();
      gCtx.ellipse(x, baseY + 2 * s, 24 * s * (1 - hop * 0.01), 6 * s, 0, 0, Math.PI * 2);
      gCtx.fill();

      gCtx.translate(x, y0);
      gCtx.rotate(sway);

      const rBot = 22.5 * s;
      const rMid = 16.5 * s;
      const rHead = 12.8 * s;
      const cyBot = -rBot + 2 * s;
      const cyMid = cyBot - rBot * 0.82 - rMid * 0.72;
      const cyHead = cyMid - rMid * 0.85 - rHead * 0.72;

      // Left arm (warmly angled upward toward him)
      const innerWave = 0.18 + Math.sin(t * 2.2 + 1.9) * (0.08 + energy * 0.14);
      gCtx.save();
      gCtx.translate(-rMid * 0.76, cyMid - rMid * 0.12);
      gCtx.rotate(innerWave);
      gCtx.strokeStyle = '#63402c';
      gCtx.lineWidth = 2.6 * s;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(0, 0);
      gCtx.quadraticCurveTo(-8 * s, -3 * s, -15 * s, -8 * s);
      gCtx.stroke();
      gCtx.lineWidth = 1.7 * s;
      gCtx.beginPath();
      gCtx.moveTo(-11 * s, -5 * s);
      gCtx.lineTo(-17 * s, -13 * s);
      gCtx.stroke();
      gCtx.restore();

      // Right arm (outer waving arm — negative rotates counter-clockwise = upward!)
      const waveFreq = 3.4 + energy * 5.6;
      const waveAngle = -0.22 + Math.sin(t * waveFreq + 0.7) * (0.24 + energy * 0.36);
      gCtx.save();
      gCtx.translate(rMid * 0.76, cyMid - rMid * 0.22);
      gCtx.rotate(waveAngle);
      gCtx.strokeStyle = '#63402c';
      gCtx.lineWidth = 2.9 * s;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.moveTo(0, 0);
      gCtx.quadraticCurveTo(11 * s, -9 * s, 21 * s, -18 * s);
      gCtx.stroke();
      gCtx.lineWidth = 1.9 * s;
      gCtx.beginPath();
      gCtx.moveTo(16 * s, -13 * s);
      gCtx.lineTo(22 * s, -24 * s);
      gCtx.moveTo(18 * s, -15 * s);
      gCtx.lineTo(28 * s, -19 * s);
      gCtx.stroke();
      gCtx.restore();

      // Body balls
      drawSnowball(0, cyBot, rBot);
      drawSnowball(0, cyMid, rMid);

      // Tiny gold-rimmed ruby buttons
      [-4.5 * s, 4 * s, 12 * s].forEach((by) => {
        gCtx.fillStyle = '#d4af37';
        gCtx.beginPath();
        gCtx.arc(-1.8 * s, cyMid + by, 2.5 * s, 0, Math.PI * 2);
        gCtx.fill();
        gCtx.fillStyle = '#b9263e';
        gCtx.beginPath();
        gCtx.arc(-1.8 * s, cyMid + by, 1.5 * s, 0, Math.PI * 2);
        gCtx.fill();
      });

      // Flowing champagne & crimson scarf tail
      const scarfLift = Math.sin(t * (2.8 + energy * 4.6) + 1.1) * (2.5 + energy * 5.2) * s;
      gCtx.save();
      gCtx.strokeStyle = '#f3dc98';
      gCtx.lineCap = 'round';
      gCtx.lineWidth = 6.8 * s;
      gCtx.beginPath();
      gCtx.moveTo(5.5 * s, cyMid - rMid * 0.78);
      gCtx.quadraticCurveTo(14 * s, cyMid - rMid * 0.1 + scarfLift * 0.4, 17 * s, cyMid + 9 * s + scarfLift);
      gCtx.stroke();
      gCtx.strokeStyle = '#9b1b30';
      gCtx.lineWidth = 1.6 * s;
      gCtx.beginPath();
      gCtx.moveTo(13.5 * s, cyMid + 5.5 * s + scarfLift * 0.85);
      gCtx.lineTo(18.8 * s, cyMid + 5.5 * s + scarfLift * 0.85);
      gCtx.stroke();
      gCtx.restore();

      // Scarf wrap + sweet bow
      gCtx.fillStyle = '#f3dc98';
      gCtx.beginPath();
      gCtx.roundRect(-rMid * 0.76, cyMid - rMid * 1.05, rMid * 1.52, 7.2 * s, 4 * s);
      gCtx.fill();
      // Little crimson bow at front
      gCtx.fillStyle = '#b9263e';
      gCtx.beginPath();
      gCtx.ellipse(1.5 * s, cyMid - rMid * 0.72, 4.2 * s, 2.6 * s, -0.35, 0, Math.PI * 2);
      gCtx.ellipse(7.2 * s, cyMid - rMid * 0.72, 4.2 * s, 2.6 * s, 0.35, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.fillStyle = '#f6e09c';
      gCtx.beginPath();
      gCtx.arc(4.3 * s, cyMid - rMid * 0.72, 1.8 * s, 0, Math.PI * 2);
      gCtx.fill();

      // Head
      drawSnowball(0, cyHead, rHead);

      // Rosy cheeks
      gCtx.fillStyle = 'rgba(222, 92, 120, 0.42)';
      gCtx.beginPath();
      gCtx.ellipse(-6.8 * s, cyHead + 2.0 * s, 3.1 * s, 1.9 * s, 0, 0, Math.PI * 2);
      gCtx.ellipse(5.0 * s, cyHead + 2.4 * s, 3.1 * s, 1.9 * s, 0, 0, Math.PI * 2);
      gCtx.fill();

      // Eyes with delicate eyelashes
      const blink = Math.sin(t * 0.85 + 2.2) > 0.985;
      gCtx.strokeStyle = '#24171c';
      gCtx.lineWidth = 1.3 * s;
      gCtx.lineCap = 'round';
      if (blink) {
        gCtx.beginPath();
        gCtx.moveTo(-6.6 * s, cyHead - 2.6 * s);
        gCtx.lineTo(-3.6 * s, cyHead - 2.6 * s);
        gCtx.moveTo(1.7 * s, cyHead - 2.5 * s);
        gCtx.lineTo(4.7 * s, cyHead - 2.5 * s);
        gCtx.stroke();
      } else {
        gCtx.fillStyle = '#24171c';
        gCtx.beginPath();
        gCtx.arc(-5.1 * s, cyHead - 2.8 * s, 1.85 * s, 0, Math.PI * 2);
        gCtx.arc(3.2 * s, cyHead - 2.6 * s, 1.85 * s, 0, Math.PI * 2);
        gCtx.fill();
        gCtx.fillStyle = '#ffffff';
        gCtx.beginPath();
        gCtx.arc(-5.5 * s, cyHead - 3.4 * s, 0.62 * s, 0, Math.PI * 2);
        gCtx.arc(2.8 * s, cyHead - 3.2 * s, 0.62 * s, 0, Math.PI * 2);
        gCtx.fill();
        // Eyelashes
        gCtx.beginPath();
        gCtx.moveTo(-6.6 * s, cyHead - 3.8 * s);
        gCtx.lineTo(-8.2 * s, cyHead - 5.1 * s);
        gCtx.moveTo(4.6 * s, cyHead - 3.6 * s);
        gCtx.lineTo(6.3 * s, cyHead - 4.9 * s);
        gCtx.stroke();
      }

      // Cute carrot nose pointing slightly left
      gCtx.fillStyle = '#e07a32';
      gCtx.beginPath();
      gCtx.moveTo(-1.8 * s, cyHead - 0.5 * s);
      gCtx.lineTo(-10.0 * s, cyHead + 1.0 * s);
      gCtx.lineTo(-1.8 * s, cyHead + 2.5 * s);
      gCtx.closePath();
      gCtx.fill();

      // Sweet smile
      gCtx.strokeStyle = '#24171c';
      gCtx.lineWidth = 1.45 * s;
      gCtx.beginPath();
      gCtx.arc(-1.1 * s, cyHead + 3.0 * s, 4.4 * s, 0.18 * Math.PI, 0.82 * Math.PI);
      gCtx.stroke();

      // Cozy crimson knit beanie with fluffy ivory brim & pom-pom
      gCtx.save();
      gCtx.translate(0, cyHead - rHead * 0.62);
      gCtx.rotate(0.09);
      gCtx.fillStyle = '#b1223a';
      gCtx.beginPath();
      gCtx.arc(0, 0, 12.2 * s, Math.PI, 0, false);
      gCtx.lineTo(12.2 * s, 1.5 * s);
      gCtx.lineTo(-12.2 * s, 1.5 * s);
      gCtx.closePath();
      gCtx.fill();
      // Subtle highlight on beanie
      gCtx.fillStyle = 'rgba(255, 224, 210, 0.18)';
      gCtx.beginPath();
      gCtx.ellipse(-4.5 * s, -5.5 * s, 4.2 * s, 2.2 * s, -0.5, 0, Math.PI * 2);
      gCtx.fill();
      // Ivory fluffy cuff
      gCtx.fillStyle = '#fffdf9';
      gCtx.beginPath();
      gCtx.roundRect(-13.8 * s, -2.5 * s, 27.6 * s, 6.4 * s, 3.2 * s);
      gCtx.fill();
      gCtx.strokeStyle = 'rgba(200, 185, 165, 0.45)';
      gCtx.lineWidth = 1 * s;
      gCtx.stroke();
      // Pom-pom
      gCtx.fillStyle = '#fffdf9';
      gCtx.beginPath();
      gCtx.arc(0, -13.8 * s, 4.8 * s, 0, Math.PI * 2);
      gCtx.fill();
      // Gold bow pinned at the side
      gCtx.fillStyle = '#d4af37';
      gCtx.beginPath();
      gCtx.ellipse(-8.5 * s, -0.5 * s, 3.4 * s, 2.1 * s, -0.4, 0, Math.PI * 2);
      gCtx.ellipse(-4.2 * s, -1.6 * s, 3.4 * s, 2.1 * s, 0.4, 0, Math.PI * 2);
      gCtx.fill();
      gCtx.restore();

      gCtx.restore();
    }

    function drawSnowGlobe() {
      const w = gState.w;
      const h = gState.h;
      gCtx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const r = Math.min(w * 0.41, h * 0.382);
      const cy = r + h * 0.068;
      const s = r / 128;

      // Grounded shadow beneath pedestal
      const shadowGrad = gCtx.createRadialGradient(cx, cy + r * 1.16, r * 0.08, cx, cy + r * 1.16, r * 0.85);
      shadowGrad.addColorStop(0, 'rgba(59, 10, 20, 0.28)');
      shadowGrad.addColorStop(0.65, 'rgba(59, 10, 20, 0.08)');
      shadowGrad.addColorStop(1, 'rgba(59, 10, 20, 0)');
      gCtx.fillStyle = shadowGrad;
      gCtx.beginPath();
      gCtx.ellipse(cx, cy + r * 1.17, r * 0.82, r * 0.14, 0, 0, Math.PI * 2);
      gCtx.fill();

      // Subtle warm outer aura when hovered
      if (gState.energy > 0.02) {
        const aura = gCtx.createRadialGradient(cx, cy, r * 0.65, cx, cy, r * 1.18);
        aura.addColorStop(0, `rgba(212, 175, 55, ${0.18 * gState.energy})`);
        aura.addColorStop(1, 'rgba(212, 175, 55, 0)');
        gCtx.fillStyle = aura;
        gCtx.beginPath();
        gCtx.arc(cx, cy, r * 1.18, 0, Math.PI * 2);
        gCtx.fill();
      }

      // === INSIDE GLASS DOME ===
      gCtx.save();
      gCtx.beginPath();
      gCtx.arc(cx, cy, r, 0, Math.PI * 2);
      gCtx.clip();

      // Deep velvety winter twilight sky
      const sky = gCtx.createLinearGradient(cx, cy - r, cx, cy + r * 0.65);
      sky.addColorStop(0, '#180711');
      sky.addColorStop(0.45, '#2d1124');
      sky.addColorStop(0.78, '#4e2537');
      sky.addColorStop(1, '#7a4b54');
      gCtx.fillStyle = sky;
      gCtx.fillRect(cx - r, cy - r, r * 2, r * 2);

      // Soft warm moon & halo
      const moonX = cx - r * 0.42;
      const moonY = cy - r * 0.46;
      const moonHalo = gCtx.createRadialGradient(moonX, moonY, r * 0.03, moonX, moonY, r * 0.34);
      moonHalo.addColorStop(0, 'rgba(255, 244, 207, 0.55)');
      moonHalo.addColorStop(0.45, 'rgba(243, 220, 152, 0.14)');
      moonHalo.addColorStop(1, 'rgba(243, 220, 152, 0)');
      gCtx.fillStyle = moonHalo;
      gCtx.beginPath();
      gCtx.arc(moonX, moonY, r * 0.34, 0, Math.PI * 2);
      gCtx.fill();

      gCtx.fillStyle = '#fff4cf';
      gCtx.beginPath();
      gCtx.arc(moonX, moonY, r * 0.1, 0, Math.PI * 2);
      gCtx.fill();

      // Twinkling golden stars
      gStars.forEach((st) => {
        const sx = cx + Math.cos(st.angle) * st.dist * r;
        const sy = cy - r * 0.18 + Math.sin(st.angle) * st.dist * r * 0.72;
        if (sy > cy + r * 0.25) return;
        const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(gState.time * st.speed + st.phase));
        gCtx.fillStyle = `rgba(255, 244, 207, ${tw * 0.85})`;
        gCtx.beginPath();
        gCtx.arc(sx, sy, st.r * s, 0, Math.PI * 2);
        gCtx.fill();
      });

      // Back snow flakes (behind trees & snowmen for depth)
      gFlakes.forEach((f) => {
        if (f.layer !== 0) return;
        const fx = cx + f.x * r;
        const fy = cy + f.y * r;
        gCtx.fillStyle = `rgba(255, 253, 249, ${f.alpha})`;
        gCtx.beginPath();
        gCtx.arc(fx, fy, f.r * s, 0, Math.PI * 2);
        gCtx.fill();
      });

      // Distant snowy hills
      gCtx.fillStyle = '#d8dee9';
      gCtx.beginPath();
      gCtx.moveTo(cx - r * 1.1, cy + r * 0.45);
      gCtx.quadraticCurveTo(cx - r * 0.35, cy + r * 0.16, cx + r * 0.22, cy + r * 0.36);
      gCtx.quadraticCurveTo(cx + r * 0.72, cy + r * 0.18, cx + r * 1.1, cy + r * 0.44);
      gCtx.lineTo(cx + r * 1.1, cy + r * 1.1);
      gCtx.lineTo(cx - r * 1.1, cy + r * 1.1);
      gCtx.closePath();
      gCtx.fill();

      // Pine trees flanking the couple
      drawPineTree(cx - r * 0.68, cy + r * 0.42, 62 * s, 38 * s, '#234036');
      drawPineTree(cx - r * 0.47, cy + r * 0.37, 46 * s, 30 * s, '#2c4f41');
      drawPineTree(cx + r * 0.66, cy + r * 0.42, 60 * s, 36 * s, '#234036');
      drawPineTree(cx + r * 0.47, cy + r * 0.36, 42 * s, 26 * s, '#2c4f41');

      // Foreground soft ivory snow floor
      const floorGrad = gCtx.createLinearGradient(cx, cy + r * 0.36, cx, cy + r);
      floorGrad.addColorStop(0, '#fffdf9');
      floorGrad.addColorStop(0.55, '#eef1f6');
      floorGrad.addColorStop(1, '#cfd6e3');
      gCtx.fillStyle = floorGrad;
      gCtx.beginPath();
      gCtx.moveTo(cx - r * 1.1, cy + r * 0.48);
      gCtx.quadraticCurveTo(cx, cy + r * 0.31, cx + r * 1.1, cy + r * 0.48);
      gCtx.lineTo(cx + r * 1.1, cy + r * 1.1);
      gCtx.lineTo(cx - r * 1.1, cy + r * 1.1);
      gCtx.closePath();
      gCtx.fill();

      // Two waving snowmen (Him on left, Her on right)
      drawSnowmanHim(cx - 32 * s, cy + r * 0.56, s * 1.04, gState.time, gState.energy);
      drawSnowmanHer(cx + 32 * s, cy + r * 0.57, s * 1.0, gState.time, gState.energy);

      // Floating warm golden mini-hearts rising gently between them when hovered
      if (gState.energy > 0.08) {
        gSparkles.forEach((sp) => {
          const prog = (sp.progress + gState.time * sp.speed) % 1;
          const hx = cx + sp.offsetX * r + Math.sin(prog * Math.PI * 2) * 8 * s;
          const hy = cy + r * 0.22 - prog * r * 0.56;
          const alpha = Math.sin(prog * Math.PI) * gState.energy * 0.9;
          drawHeart(hx, hy, sp.size * s, alpha);
        });
      }

      // Mid & foreground snowflakes inside the dome
      gFlakes.forEach((f) => {
        if (f.layer === 0) return;
        const fx = cx + f.x * r;
        const fy = cy + f.y * r;
        gCtx.fillStyle = `rgba(255, 253, 249, ${f.alpha})`;
        gCtx.beginPath();
        gCtx.arc(fx, fy, f.r * s, 0, Math.PI * 2);
        gCtx.fill();
      });

      // Subtle inner glass edge shading for spherical depth
      const innerRim = gCtx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r);
      innerRim.addColorStop(0, 'rgba(255,255,255,0)');
      innerRim.addColorStop(0.84, 'rgba(28, 8, 18, 0.14)');
      innerRim.addColorStop(1, 'rgba(255, 244, 207, 0.34)');
      gCtx.fillStyle = innerRim;
      gCtx.beginPath();
      gCtx.arc(cx, cy, r, 0, Math.PI * 2);
      gCtx.fill();

      // Blown-glass specular reflection arc (top left)
      gCtx.strokeStyle = 'rgba(255, 255, 255, 0.42)';
      gCtx.lineWidth = 7 * s;
      gCtx.lineCap = 'round';
      gCtx.beginPath();
      gCtx.arc(cx, cy, r * 0.87, Math.PI * 1.12, Math.PI * 1.44);
      gCtx.stroke();

      gCtx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
      gCtx.lineWidth = 3 * s;
      gCtx.beginPath();
      gCtx.arc(cx, cy, r * 0.87, Math.PI * 1.5, Math.PI * 1.55);
      gCtx.stroke();

      // Subtle warm bounce reflection bottom right
      gCtx.strokeStyle = 'rgba(243, 220, 152, 0.28)';
      gCtx.lineWidth = 3 * s;
      gCtx.beginPath();
      gCtx.arc(cx, cy, r * 0.89, Math.PI * 0.12, Math.PI * 0.3);
      gCtx.stroke();

      gCtx.restore();

      // Crisp outer glass outline
      gCtx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
      gCtx.lineWidth = 1.8;
      gCtx.beginPath();
      gCtx.arc(cx, cy, r, 0, Math.PI * 2);
      gCtx.stroke();

      // === SCULPTED PEDESTAL BASE ===
      const neckY = cy + r * 0.78;
      const baseTopW = r * 1.18;
      const baseBotW = r * 1.44;
      const baseH = r * 0.38;

      // Brass-gold collar rim right beneath the glass
      const collarGrad = gCtx.createLinearGradient(cx - baseTopW / 2, neckY, cx + baseTopW / 2, neckY);
      collarGrad.addColorStop(0, '#9c731d');
      collarGrad.addColorStop(0.28, '#f3dc98');
      collarGrad.addColorStop(0.55, '#c99b2e');
      collarGrad.addColorStop(0.82, '#f6e6b4');
      collarGrad.addColorStop(1, '#8c6514');
      gCtx.fillStyle = collarGrad;
      gCtx.beginPath();
      gCtx.roundRect(cx - baseTopW / 2, neckY, baseTopW, 12 * s, 5 * s);
      gCtx.fill();

      // Stepped deep crimson-mahogany pedestal body
      const woodGrad = gCtx.createLinearGradient(cx - baseBotW / 2, neckY, cx + baseBotW / 2, neckY);
      woodGrad.addColorStop(0, '#2a070f');
      woodGrad.addColorStop(0.32, '#621524');
      woodGrad.addColorStop(0.55, '#470d19');
      woodGrad.addColorStop(0.82, '#731a2c');
      woodGrad.addColorStop(1, '#26050c');
      gCtx.fillStyle = woodGrad;
      gCtx.beginPath();
      gCtx.moveTo(cx - baseTopW / 2 + 3 * s, neckY + 10 * s);
      gCtx.lineTo(cx + baseTopW / 2 - 3 * s, neckY + 10 * s);
      gCtx.quadraticCurveTo(cx + baseBotW / 2, neckY + baseH * 0.65, cx + baseBotW / 2, neckY + baseH);
      gCtx.lineTo(cx - baseBotW / 2, neckY + baseH);
      gCtx.quadraticCurveTo(cx - baseBotW / 2, neckY + baseH * 0.65, cx - baseTopW / 2 + 3 * s, neckY + 10 * s);
      gCtx.closePath();
      gCtx.fill();

      // Subtle bottom brass trim
      gCtx.fillStyle = collarGrad;
      gCtx.beginPath();
      gCtx.roundRect(cx - baseBotW / 2 - 2 * s, neckY + baseH - 4 * s, baseBotW + 4 * s, 6.5 * s, 3.5 * s);
      gCtx.fill();

      // Engraved golden plaque centered on base
      const plaqueW = r * 0.86;
      const plaqueH = 20 * s;
      const plaqueY = neckY + 18 * s;
      const plaqueGrad = gCtx.createLinearGradient(cx - plaqueW / 2, plaqueY, cx + plaqueW / 2, plaqueY);
      plaqueGrad.addColorStop(0, '#c29427');
      plaqueGrad.addColorStop(0.45, '#f6e4a8');
      plaqueGrad.addColorStop(1, '#b6891f');
      gCtx.fillStyle = plaqueGrad;
      gCtx.beginPath();
      gCtx.roundRect(cx - plaqueW / 2, plaqueY, plaqueW, plaqueH, 4 * s);
      gCtx.fill();
      gCtx.strokeStyle = 'rgba(70, 38, 12, 0.35)';
      gCtx.lineWidth = 1;
      gCtx.stroke();

      gCtx.fillStyle = '#3b0a14';
      gCtx.font = `italic 600 ${Math.round(11.5 * s)}px "Cormorant Garamond", Georgia, serif`;
      gCtx.textAlign = 'center';
      gCtx.textBaseline = 'middle';
      gCtx.fillText('Feliz Navidad', cx, plaqueY + plaqueH / 2 + 0.5);
    }

    function stepSnowFlakes() {
      const boost = 1 + gState.energy * 0.55;
      const windX = gState.hover ? gState.vx * 0.24 : 0;
      const windY = gState.hover ? gState.vy * 0.14 : 0;

      gFlakes.forEach((f) => {
        // Gentle slow swirl around globe center when hovered/shaken
        if (gState.energy > 0.05) {
          const swirl = gState.energy * 0.0032 * (0.65 + f.layer * 0.3);
          f.sx += (-f.y * swirl + windX * (0.45 + f.layer * 0.25)) * 0.14;
          f.sy += (f.x * swirl * 0.5 + windY * (0.3 + f.layer * 0.2)) * 0.14;
        }
        f.sx *= 0.96;
        f.sy *= 0.96;

        f.x += f.drift + Math.sin(gState.time * f.swayFreq + f.swayPhase) * 0.0012 * boost + f.sx;
        f.y += f.vy * boost + f.sy;

        // Keep snowflakes cycling smoothly inside the dome
        if (f.y > 0.62) {
          f.y = -0.96 - Math.random() * 0.1;
          f.x = (Math.random() * 2 - 1) * 0.85;
          f.sx = 0;
          f.sy = 0;
        } else if (f.y < -1.08) {
          f.y = -0.92;
        }
        if (f.x > 1.05) f.x = -1.02;
        if (f.x < -1.05) f.x = 1.02;
      });
      gState.vx *= 0.88;
      gState.vy *= 0.88;
    }

    let lastFrameMs = performance.now();
    function tickSnowGlobe(now) {
      const dt = Math.min(0.05, (now - lastFrameMs) / 1000 || 0.016);
      lastFrameMs = now;
      gState.time += prefersReduced ? dt * 0.25 : dt * 0.55;

      const targetEnergy = gState.hover || gState.shake > 0.05 ? 1 : 0;
      gState.energy += (targetEnergy - gState.energy) * (gState.hover ? 0.06 : 0.022);
      gState.shake = Math.max(0, gState.shake - dt * 0.55);

      stepSnowFlakes();
      drawSnowGlobe();
      window.requestAnimationFrame(tickSnowGlobe);
    }

    window.requestAnimationFrame(tickSnowGlobe);
  }

  /* -------------------------------------------------------------------
   * 11. SIETE METAS PARA CUMPLIR JUNTOS
   * ------------------------------------------------------------------- */
  const NEXT_YEAR = new Date().getFullYear() + 1;
  const PLANS_TOGETHER = [
    {
      num: '01',
      title: 'Nuestro primer gran logro celebrado en pareja',
      line: 'Apoyarnos en nuestros proyectos y metas personales/profesionales de 2027 y celebrar cada triunfo como de los dos.',
    },
    {
      num: '02',
      title: 'Nuestra primera experiencia totalmente nueva',
      line: 'Atrevernos a hacer algo que ninguno haya intentado antes, solo por la emoción de vivirlo juntos.',
    },
    {
      num: '03',
      title: 'Nuestra primera noche mágica sin pantallas',
      line: 'Elegir un día especial en el 2027 para apagar los teléfonos y disfrutar de una cena o velada entera solo para nosotros.',
    },
    {
      num: '04',
      title: 'Nuestra primera receta inventada juntos',
      line: 'Poner nuestra música favorita, entrar a la cocina sin un plan perfecto y reírnos mientras creamos algo delicioso.',
    },
    {
      num: '05',
      title: 'Nuestro primer amanecer o atardecer inolvidable del año',
      line: 'Detener el tiempo bajo un cielo despejado para admirarlo en silencio y agradecer por habernos encontrado.',
    },
    {
      num: '06',
      title: 'Nuestro primer álbum de recuerdos 2027',
      line: 'Guardar al menos una foto especial cada mes para poder ver, al terminar el año, todo lo que crecimos y vivimos juntos.',
    },
    {
      num: '07',
      title: 'Nuestra segunda Navidad juntos (diciembre 2027)',
      line: 'Llegar al próximo diciembre, mirar atrás hacia este momento y sonreír por todas las primeras veces que logramos cumplir.',
    },
  ];

  const goalsYearLabel = document.getElementById('goals-year-label');
  const plansListEl = document.getElementById('plans-list');
  if (goalsYearLabel) goalsYearLabel.textContent = String(NEXT_YEAR);

  function renderPlans() {
    if (!plansListEl) return;
    plansListEl.innerHTML = '';
    PLANS_TOGETHER.forEach((plan, idx) => {
      const li = document.createElement('li');
      li.className = 'plan-moment';
      li.setAttribute('tabindex', '0');

      const num = document.createElement('span');
      num.className = 'plan-roman';
      num.textContent = plan.num;

      const title = document.createElement('h3');
      title.className = 'plan-title';
      title.textContent = plan.title;

      const line = document.createElement('p');
      line.className = 'plan-line';
      line.textContent = plan.line;

      li.appendChild(num);
      li.appendChild(title);
      li.appendChild(line);

      const lightUp = () => {
        plansListEl.querySelectorAll('.plan-moment').forEach((el) => el.classList.remove('is-lit'));
        li.classList.add('is-lit');
        sound.flower(Math.min(1, (idx + 1) / PLANS_TOGETHER.length));
      };
      li.addEventListener('click', lightUp);
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          lightUp();
        }
      });

      plansListEl.appendChild(li);
    });
  }

  /* -------------------------------------------------------------------
   * 12. CAPÍTULO 04: REPRODUCTOR MUSICAL EN LA PÁGINA (SPOTIFY + AUDIO)
   *
   * Para cargar tu playlist real de Spotify automáticamente:
   *  - Opción A: Configura SPOTIFY_PLAYLIST_ID (y opcionalmente
   *    SPOTIFY_CLIENT_ID / SPOTIFY_CLIENT_SECRET) en Settings > Secrets.
   *  - Opción B: Pega aquí el enlace o ID de tu playlist pública.
   * ------------------------------------------------------------------- */
  const SPOTIFY_PLAYLIST_ID = '7lWqErXK3PTJDvPeUAaEm5';
  const SPOTIFY_ID_RE = /^[a-zA-Z0-9]{10,32}$/;

  const BUILTIN_TRACKS = [
    {
      id: 'builtin-1',
      name: 'Noche de Paz',
      artists: 'Cajita de música · Instrumental',
      album: 'Especial de Navidad',
      image: '',
      durationMs: 26000,
      kind: 'synth',
      notes: [
        [392.0, 0.0, 0.72], [440.0, 0.75, 0.25], [392.0, 1.05, 0.55], [329.63, 1.65, 1.15],
        [392.0, 2.95, 0.72], [440.0, 3.7, 0.25], [392.0, 4.0, 0.55], [329.63, 4.6, 1.15],
        [587.33, 5.95, 0.95], [587.33, 6.95, 0.5], [493.88, 7.5, 1.25],
        [523.25, 8.95, 0.95], [523.25, 9.95, 0.5], [392.0, 10.5, 1.25],
        [440.0, 11.95, 0.85], [440.0, 12.85, 0.45], [523.25, 13.35, 0.65], [493.88, 14.05, 0.4],
        [440.0, 14.5, 0.55], [392.0, 15.1, 1.1], [440.0, 16.3, 0.55], [392.0, 16.9, 0.5],
        [329.63, 17.45, 1.35],
        [587.33, 19.0, 0.8], [587.33, 19.85, 0.45], [698.46, 20.35, 0.6], [587.33, 21.0, 0.45],
        [493.88, 21.5, 0.95], [523.25, 22.5, 1.1], [659.25, 23.7, 1.6],
      ],
    },
    {
      id: 'builtin-2',
      name: 'Campanas de Invierno',
      artists: 'Cajita de música · Instrumental',
      album: 'Especial de Navidad',
      image: '',
      durationMs: 22000,
      kind: 'synth',
      notes: [
        [659.25, 0.0, 0.42], [659.25, 0.48, 0.42], [659.25, 0.96, 0.85],
        [659.25, 1.95, 0.42], [659.25, 2.43, 0.42], [659.25, 2.91, 0.85],
        [659.25, 3.9, 0.42], [783.99, 4.38, 0.42], [523.25, 4.86, 0.62], [587.33, 5.54, 0.3], [659.25, 5.9, 1.25],
        [698.46, 7.35, 0.42], [698.46, 7.83, 0.42], [698.46, 8.31, 0.62], [698.46, 8.98, 0.32],
        [698.46, 9.35, 0.42], [659.25, 9.83, 0.42], [659.25, 10.31, 0.42], [659.25, 10.78, 0.25],
        [659.25, 11.08, 0.42], [587.33, 11.55, 0.42], [587.33, 12.03, 0.42], [659.25, 12.51, 0.42],
        [587.33, 12.99, 0.8], [783.99, 13.88, 1.15],
        [659.25, 15.25, 0.45], [783.99, 15.75, 0.45], [523.25, 16.25, 0.68], [587.33, 16.98, 0.35],
        [659.25, 17.4, 1.05], [783.99, 18.6, 0.5], [698.46, 19.15, 0.5], [587.33, 19.7, 0.6], [523.25, 20.35, 1.5],
      ],
    },
    {
      id: 'builtin-3',
      name: 'Brillo de Diciembre',
      artists: 'Cajita de música · Instrumental',
      album: 'Especial de Navidad',
      image: '',
      durationMs: 24000,
      kind: 'synth',
      notes: [
        [523.25, 0.0, 0.7], [659.25, 0.75, 0.55], [783.99, 1.35, 0.85], [659.25, 2.25, 0.65],
        [587.33, 3.0, 0.7], [698.46, 3.75, 0.55], [880.0, 4.35, 0.85], [698.46, 5.25, 0.65],
        [659.25, 6.0, 0.7], [783.99, 6.75, 0.55], [1046.5, 7.35, 1.1], [880.0, 8.55, 0.55],
        [783.99, 9.2, 0.85], [659.25, 10.1, 0.65], [587.33, 10.85, 1.25],
        [523.25, 12.4, 0.7], [587.33, 13.15, 0.55], [659.25, 13.75, 0.85], [783.99, 14.65, 0.65],
        [880.0, 15.4, 0.7], [783.99, 16.15, 0.55], [659.25, 16.75, 0.85], [587.33, 17.65, 0.65],
        [523.25, 18.4, 0.75], [659.25, 19.2, 0.6], [783.99, 19.85, 0.8], [1046.5, 20.75, 1.9],
      ],
    },
    {
      id: 'builtin-4',
      name: 'Nuestro Diciembre',
      artists: 'Cajita de música · Instrumental',
      album: 'Especial de Navidad',
      image: '',
      durationMs: 24000,
      kind: 'synth',
      notes: [
        [392.0, 0.0, 0.85], [493.88, 0.9, 0.6], [587.33, 1.55, 0.9], [783.99, 2.5, 1.0],
        [659.25, 3.6, 0.7], [587.33, 4.35, 0.65], [493.88, 5.05, 1.15],
        [440.0, 6.4, 0.7], [523.25, 7.15, 0.65], [659.25, 7.85, 0.95], [587.33, 8.9, 1.1],
        [523.25, 10.15, 0.7], [493.88, 10.9, 0.65], [392.0, 11.6, 1.35],
        [587.33, 13.2, 0.75], [659.25, 14.0, 0.65], [783.99, 14.7, 0.95], [880.0, 15.75, 0.75],
        [783.99, 16.6, 0.65], [659.25, 17.3, 0.9], [587.33, 18.3, 0.85],
        [523.25, 19.3, 0.75], [493.88, 20.1, 0.65], [392.0, 20.85, 2.0],
      ],
    },
  ];

  const pArtwork = document.getElementById('player-artwork');
  const pPlaylistCover = document.getElementById('player-playlist-cover');
  const pArtworkFallback = document.getElementById('player-artwork-fallback');
  const pPlaylistName = document.getElementById('player-playlist-name');
  const pPlaylistDesc = document.getElementById('player-playlist-desc');
  const pPlaylistLink = document.getElementById('player-playlist-link');
  const pStatus = document.getElementById('player-status');
  const pTitle = document.getElementById('player-title');
  const pArtist = document.getElementById('player-artist');
  const pSeek = document.getElementById('player-seek');
  const pCurTime = document.getElementById('player-current-time');
  const pDurTime = document.getElementById('player-duration');
  const pShuffleBtn = document.getElementById('btn-player-shuffle');
  const pPrevBtn = document.getElementById('btn-player-prev');
  const pPlayBtn = document.getElementById('btn-player-play');
  const pPlayIcon = document.getElementById('icon-player-play');
  const pPauseIcon = document.getElementById('icon-player-pause');
  const pNextBtn = document.getElementById('btn-player-next');
  const pRepeatBtn = document.getElementById('btn-player-repeat');
  const pMuteBtn = document.getElementById('btn-player-mute');
  const pVolOn = document.getElementById('icon-vol-on');
  const pVolOff = document.getElementById('icon-vol-off');
  const pVolume = document.getElementById('player-volume');
  const pSpotifyLink = document.getElementById('player-spotify-link');
  const pEmbedWrap = document.getElementById('spotify-embed-wrap');
  const pEmbedFrame = document.getElementById('spotify-embed-frame');
  const pQueueTitle = document.getElementById('player-queue-title');
  const pQueueCount = document.getElementById('player-queue-count');
  const pQueue = document.getElementById('player-queue');

  if (pPlayBtn && pQueue) {
    const audioEl = new Audio();
    audioEl.preload = 'none';

    const pState = {
      tracks: BUILTIN_TRACKS.slice(),
      index: 0,
      playing: false,
      shuffle: false,
      repeat: false,
      volume: 0.7,
      muted: false,
      elapsedSec: 0,
      durationSec: 26,
      lastTickMs: 0,
      rafId: null,
      synthCtx: null,
      synthGain: null,
      synthTimers: [],
      mode: 'builtin', // 'builtin' | 'spotify-preview' | 'spotify-embed'
    };

    audioEl.volume = pState.volume;

    function formatTime(sec) {
      const s = Math.max(0, Math.floor(Number(sec) || 0));
      const m = Math.floor(s / 60);
      const r = s % 60;
      return `${m}:${String(r).padStart(2, '0')}`;
    }

    function extractPlaylistId(raw) {
      const value = String(raw || '').trim().replace(/^["'`]+|["'`]+$/g, '').trim();
      if (!value) return '';
      if (SPOTIFY_ID_RE.test(value)) return value;
      const uriMatch = value.match(/spotify:playlist:([a-zA-Z0-9]{10,32})/i);
      if (uriMatch) return uriMatch[1];
      const urlMatch = value.match(/playlist\/([a-zA-Z0-9]{10,32})/i);
      if (urlMatch) return urlMatch[1];
      return '';
    }

    function ensureSynth() {
      if (!pState.synthCtx) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        pState.synthCtx = new Ctx();
        pState.synthGain = pState.synthCtx.createGain();
        pState.synthGain.gain.value = pState.muted ? 0 : pState.volume * 0.42;
        pState.synthGain.connect(pState.synthCtx.destination);
      }
      if (pState.synthCtx.state === 'suspended') {
        pState.synthCtx.resume().catch(() => {});
      }
      return pState.synthCtx;
    }

    function stopSynth() {
      pState.synthTimers.forEach((id) => window.clearTimeout(id));
      pState.synthTimers = [];
    }

    function playSynthTone(freq, dur) {
      const ctx = pState.synthCtx;
      if (!ctx || !pState.synthGain) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const g = ctx.createGain();
      const og = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      over.type = 'triangle';
      over.frequency.setValueAtTime(freq * 2, now);
      og.gain.setValueAtTime(0.16, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.exponentialRampToValueAtTime(0.24, now + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.65);
      osc.connect(g);
      over.connect(og);
      og.connect(g);
      g.connect(pState.synthGain);
      osc.start(now);
      over.start(now);
      osc.stop(now + dur + 0.72);
      over.stop(now + dur + 0.72);
    }

    function scheduleSynthFrom(offsetSec) {
      stopSynth();
      const track = pState.tracks[pState.index];
      if (!track || track.kind !== 'synth') return;
      ensureSynth();
      track.notes.forEach(([freq, startSec, durSec]) => {
        if (startSec < offsetSec - 0.05) return;
        const delayMs = Math.max(0, (startSec - offsetSec) * 1000);
        const tId = window.setTimeout(() => {
          if (pState.playing && pState.mode === 'builtin') {
            playSynthTone(freq, durSec);
          }
        }, delayMs);
        pState.synthTimers.push(tId);
      });
    }

    function stopRaf() {
      if (pState.rafId !== null) {
        window.cancelAnimationFrame(pState.rafId);
        pState.rafId = null;
      }
    }

    function syncVolumeUI() {
      const effective = pState.muted ? 0 : pState.volume;
      audioEl.volume = effective;
      if (pState.synthGain) {
        pState.synthGain.gain.value = effective * 0.42;
      }
      if (pVolume) pVolume.value = String(effective);
      if (pVolOn) pVolOn.classList.toggle('hidden', effective === 0);
      if (pVolOff) pVolOff.classList.toggle('hidden', effective > 0);
      if (pMuteBtn) {
        pMuteBtn.setAttribute('aria-label', effective === 0 ? 'Activar sonido' : 'Silenciar');
      }
    }

    function syncProgressUI() {
      const dur = Math.max(1, pState.durationSec);
      const pct = Math.max(0, Math.min(100, (pState.elapsedSec / dur) * 100));
      if (pSeek) {
        pSeek.value = String(pct);
        pSeek.style.background = `linear-gradient(to right, #f3dc98 ${pct}%, rgba(248, 242, 231, 0.22) ${pct}%)`;
      }
      if (pCurTime) pCurTime.textContent = formatTime(pState.elapsedSec);
      if (pDurTime) pDurTime.textContent = formatTime(dur);
    }

    function syncPlaybackUI() {
      if (pArtwork) pArtwork.classList.toggle('is-playing', pState.playing);
      if (pPlayIcon) pPlayIcon.classList.toggle('hidden', pState.playing);
      if (pPauseIcon) pPauseIcon.classList.toggle('hidden', !pState.playing);
      if (pPlayBtn) {
        pPlayBtn.setAttribute('aria-label', pState.playing ? 'Pausar' : 'Reproducir');
      }
      if (pStatus) {
        if (pState.mode === 'spotify-embed') {
          pStatus.textContent = 'Lista para escuchar en Spotify';
        } else {
          pStatus.textContent = pState.playing ? 'Sonando ahora' : 'En pausa';
        }
      }
      if (pShuffleBtn) {
        pShuffleBtn.classList.toggle('is-active', pState.shuffle);
        pShuffleBtn.setAttribute('aria-pressed', String(pState.shuffle));
      }
      if (pRepeatBtn) {
        pRepeatBtn.classList.toggle('is-active', pState.repeat);
        pRepeatBtn.setAttribute('aria-pressed', String(pState.repeat));
      }
    }

    function renderQueue() {
      pQueue.innerHTML = '';
      if (pQueueCount) {
        pQueueCount.textContent =
          pState.tracks.length === 1 ? '1 canción' : `${pState.tracks.length} canciones`;
      }
      pState.tracks.forEach((track, idx) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'player-track-row' + (idx === pState.index ? ' is-active' : '');
        btn.setAttribute('aria-current', idx === pState.index ? 'true' : 'false');

        const num = document.createElement('span');
        num.className = 'player-track-num';
        num.textContent = idx === pState.index && pState.playing ? '♪' : String(idx + 1).padStart(2, '0');
        btn.appendChild(num);

        if (track.image && track.image.startsWith('https://')) {
          const img = document.createElement('img');
          img.className = 'player-track-thumb';
          img.src = track.image;
          img.alt = '';
          img.loading = 'lazy';
          img.referrerPolicy = 'no-referrer';
          btn.appendChild(img);
        } else {
          const th = document.createElement('span');
          th.className = 'player-track-thumb--note';
          th.setAttribute('aria-hidden', 'true');
          th.textContent = '♫';
          btn.appendChild(th);
        }

        const copy = document.createElement('span');
        copy.className = 'player-track-copy';
        const nm = document.createElement('span');
        nm.className = 'player-track-name';
        nm.style.display = 'block';
        nm.textContent = track.name || 'Sin título';
        const sb = document.createElement('span');
        sb.className = 'player-track-sub';
        sb.style.display = 'block';
        sb.textContent = track.artists || '';
        copy.appendChild(nm);
        copy.appendChild(sb);
        btn.appendChild(copy);

        if (track.durationMs) {
          const d = document.createElement('span');
          d.className = 'player-track-dur';
          d.textContent = formatTime(track.durationMs / 1000);
          btn.appendChild(d);
        }

        btn.addEventListener('click', () => {
          selectTrack(idx, true);
        });

        li.appendChild(btn);
        pQueue.appendChild(li);
      });
    }

    function pickNextIndex(step) {
      if (pState.tracks.length <= 1) return 0;
      if (pState.shuffle && step > 0) {
        let next = pState.index;
        while (next === pState.index) {
          next = Math.floor(Math.random() * pState.tracks.length);
        }
        return next;
      }
      return (pState.index + step + pState.tracks.length) % pState.tracks.length;
    }

    function pausePlayback() {
      pState.playing = false;
      stopSynth();
      stopRaf();
      try { audioEl.pause(); } catch {}
      syncPlaybackUI();
      renderQueue();
    }

    function startProgressLoop() {
      stopRaf();
      pState.lastTickMs = performance.now();
      const step = (now) => {
        if (!pState.playing) return;
        const dt = Math.min(0.25, (now - pState.lastTickMs) / 1000 || 0.016);
        pState.lastTickMs = now;

        if (pState.mode === 'spotify-preview' && !Number.isNaN(audioEl.currentTime)) {
          pState.elapsedSec = audioEl.currentTime;
          if (audioEl.duration && Number.isFinite(audioEl.duration)) {
            pState.durationSec = audioEl.duration;
          }
          syncProgressUI();
        } else if (pState.mode === 'builtin') {
          pState.elapsedSec += dt;
          if (pState.elapsedSec >= pState.durationSec) {
            if (pState.repeat) {
              pState.elapsedSec = 0;
              scheduleSynthFrom(0);
            } else {
              selectTrack(pickNextIndex(1), true);
              return;
            }
          }
          syncProgressUI();
        }
        pState.rafId = window.requestAnimationFrame(step);
      };
      pState.rafId = window.requestAnimationFrame(step);
    }

    function startPlayback() {
      if (pState.mode === 'spotify-embed') {
        if (pEmbedWrap) pEmbedWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        return;
      }
      // Pause global floating music so two melodies never clash
      if (sound && sound.enabled) {
        sound.setEnabled(false);
      }

      pState.playing = true;
      if (pState.mode === 'spotify-preview') {
        audioEl.play().catch(() => {
          pState.playing = false;
          syncPlaybackUI();
          renderQueue();
        });
      } else {
        scheduleSynthFrom(pState.elapsedSec);
      }
      syncPlaybackUI();
      renderQueue();
      startProgressLoop();
    }

    function selectTrack(idx, autoPlay) {
      stopSynth();
      stopRaf();
      try { audioEl.pause(); } catch {}

      pState.index = Math.max(0, Math.min(pState.tracks.length - 1, idx));
      const track = pState.tracks[pState.index];
      pState.elapsedSec = 0;
      pState.durationSec = Math.max(1, (track.durationMs || 30000) / 1000);
      pState.playing = false;

      if (pTitle) pTitle.textContent = track.name || 'Sin título';
      if (pArtist) {
        pArtist.textContent = track.album ? `${track.artists} · ${track.album}` : track.artists;
      }
      if (pSpotifyLink) {
        if (track.url && track.url.startsWith('https://open.spotify.com/')) {
          pSpotifyLink.href = track.url;
          pSpotifyLink.classList.remove('hidden');
        } else {
          pSpotifyLink.classList.add('hidden');
        }
      }

      if (track.kind === 'synth') {
        pState.mode = 'builtin';
        if (pEmbedWrap) pEmbedWrap.classList.add('hidden');
      } else if (track.previewUrl && track.previewUrl.startsWith('https://')) {
        pState.mode = 'spotify-preview';
        audioEl.src = track.previewUrl;
        audioEl.currentTime = 0;
        if (pEmbedWrap) pEmbedWrap.classList.add('hidden');
      } else {
        pState.mode = 'spotify-embed';
        if (pEmbedWrap && pEmbedFrame && SPOTIFY_ID_RE.test(track.id)) {
          pEmbedFrame.src = `https://open.spotify.com/embed/track/${encodeURIComponent(track.id)}?utm_source=generator&theme=0`;
          pEmbedWrap.classList.remove('hidden');
        }
      }

      syncProgressUI();
      syncPlaybackUI();
      renderQueue();
      if (autoPlay && pState.mode !== 'spotify-embed') {
        startPlayback();
      }
    }

    audioEl.addEventListener('loadedmetadata', () => {
      if (pState.mode === 'spotify-preview' && audioEl.duration && Number.isFinite(audioEl.duration)) {
        pState.durationSec = audioEl.duration;
        syncProgressUI();
      }
    });

    audioEl.addEventListener('error', () => {
      if (pState.mode !== 'spotify-preview') return;
      const track = pState.tracks[pState.index];
      pState.playing = false;
      stopRaf();
      if (track && pEmbedWrap && pEmbedFrame && SPOTIFY_ID_RE.test(track.id)) {
        pState.mode = 'spotify-embed';
        pEmbedFrame.src = `https://open.spotify.com/embed/track/${encodeURIComponent(track.id)}?utm_source=generator&theme=0`;
        pEmbedWrap.classList.remove('hidden');
      }
      syncPlaybackUI();
      renderQueue();
    });

    audioEl.addEventListener('ended', () => {
      if (pState.repeat) {
        audioEl.currentTime = 0;
        pState.elapsedSec = 0;
        audioEl.play().catch(() => {});
      } else {
        selectTrack(pickNextIndex(1), true);
      }
    });

    pPlayBtn.addEventListener('click', () => {
      if (pState.playing) {
        pausePlayback();
      } else {
        startPlayback();
      }
    });

    if (pPrevBtn) {
      pPrevBtn.addEventListener('click', () => {
        if (pState.elapsedSec > 3 && pState.mode !== 'spotify-embed') {
          pState.elapsedSec = 0;
          if (pState.mode === 'spotify-preview') audioEl.currentTime = 0;
          else if (pState.playing) scheduleSynthFrom(0);
          syncProgressUI();
        } else {
          selectTrack(pickNextIndex(-1), pState.playing);
        }
      });
    }

    if (pNextBtn) {
      pNextBtn.addEventListener('click', () => {
        selectTrack(pickNextIndex(1), pState.playing);
      });
    }

    if (pShuffleBtn) {
      pShuffleBtn.addEventListener('click', () => {
        pState.shuffle = !pState.shuffle;
        syncPlaybackUI();
      });
    }

    if (pRepeatBtn) {
      pRepeatBtn.addEventListener('click', () => {
        pState.repeat = !pState.repeat;
        syncPlaybackUI();
      });
    }

    if (pSeek) {
      pSeek.addEventListener('input', () => {
        if (pState.mode === 'spotify-embed') return;
        const pct = Number(pSeek.value) || 0;
        pState.elapsedSec = (pct / 100) * pState.durationSec;
        if (pState.mode === 'spotify-preview') {
          try { audioEl.currentTime = pState.elapsedSec; } catch {}
        } else if (pState.playing) {
          scheduleSynthFrom(pState.elapsedSec);
        }
        syncProgressUI();
      });
    }

    if (pVolume) {
      pVolume.addEventListener('input', () => {
        const nextVol = Number(pVolume.value);
        pState.volume = Number.isFinite(nextVol) ? nextVol : 0.7;
        pState.muted = pState.volume === 0;
        syncVolumeUI();
      });
    }

    if (pMuteBtn) {
      pMuteBtn.addEventListener('click', () => {
        pState.muted = !pState.muted;
        if (!pState.muted && pState.volume === 0) pState.volume = 0.7;
        syncVolumeUI();
      });
    }

    const pDeckEl = document.querySelector('.player-deck');
    const pQueueWrap = document.querySelector('.player-queue-wrap');

    function showSpotifyEmbedOnly(playlistId) {
      pState.mode = 'spotify-embed';
      pState.playing = false;
      stopSynth();
      stopRaf();
      try { audioEl.pause(); } catch {}
      if (pDeckEl) pDeckEl.classList.add('hidden');
      if (pQueueWrap) pQueueWrap.classList.add('hidden');
      if (pEmbedWrap && pEmbedFrame && SPOTIFY_ID_RE.test(playlistId)) {
        pEmbedFrame.src = `https://open.spotify.com/embed/playlist/${encodeURIComponent(playlistId)}?utm_source=generator&theme=0`;
        pEmbedFrame.style.height = '452px';
        pEmbedWrap.classList.remove('hidden');
      }
      if (pStatus) pStatus.textContent = 'Lista en Spotify';
    }

    function applyPlaylistMeta(playlistMeta) {
      if (!playlistMeta) return;
      if (pPlaylistName && playlistMeta.name) {
        pPlaylistName.textContent = playlistMeta.name;
      }
      if (pPlaylistDesc) {
        const rawDesc = String(playlistMeta.description || '').replace(/<[^>]*>/g, '').trim();
        if (rawDesc) {
          pPlaylistDesc.textContent = rawDesc;
        } else if (playlistMeta.owner) {
          pPlaylistDesc.textContent = `Una selección hecha por ${playlistMeta.owner} para acompañarte en nuestra primera Navidad juntos.`;
        } else {
          pPlaylistDesc.textContent =
            'Una selección especial de canciones pensadas para ti en nuestra primera Navidad juntos.';
        }
      }
      if (pPlaylistLink && playlistMeta.url && playlistMeta.url.startsWith('https://open.spotify.com/')) {
        pPlaylistLink.href = playlistMeta.url;
      }
      if (pPlaylistCover && pArtworkFallback) {
        pPlaylistCover.alt = `Portada de ${playlistMeta.name || 'la playlist'}`;
        if (!pPlaylistCover.getAttribute('src') && playlistMeta.image && playlistMeta.image.startsWith('https://')) {
          pPlaylistCover.src = playlistMeta.image;
          pPlaylistCover.classList.remove('hidden');
          pArtworkFallback.classList.add('hidden');
        }
      }
    }

    async function tryLoadSpotifyPlaylist() {
      const localId = extractPlaylistId(SPOTIFY_PLAYLIST_ID);
      const endpoint = localId ? `/api/playlist?id=${encodeURIComponent(localId)}` : '/api/playlist';

      if (localId && pStatus) {
        pStatus.textContent = 'Cargando playlist…';
      }

      try {
        const resp = await fetch(endpoint);
        if (resp.ok) {
          const data = await resp.json();
          const serverId = extractPlaylistId(data.playlistId || '');
          const finalId = serverId || localId;
          const playlistMeta = data.playlist;
          applyPlaylistMeta(playlistMeta);

          if (finalId && Array.isArray(data.tracks) && data.tracks.length > 0) {
            if (pDeckEl) pDeckEl.classList.remove('hidden');
            if (pQueueWrap) pQueueWrap.classList.remove('hidden');
            if (pEmbedFrame) pEmbedFrame.style.height = '';
            const fallbackCover = playlistMeta?.image || '';
            pState.tracks = data.tracks.map((t) => ({
              ...t,
              image: t.image || fallbackCover,
              kind: 'spotify',
            }));
            if (pQueueTitle && playlistMeta?.name) {
              pQueueTitle.textContent = playlistMeta.name;
            }
            selectTrack(0, false);
            return;
          }

          if (finalId) {
            showSpotifyEmbedOnly(finalId);
            return;
          }
        }
      } catch {
        // Sin respuesta del endpoint /api/playlist
      }

      if (localId) {
        showSpotifyEmbedOnly(localId);
        return;
      }

      // Solo si no hay ninguna playlist de Spotify configurada
      selectTrack(0, false);
    }

    syncVolumeUI();
    if (!extractPlaylistId(SPOTIFY_PLAYLIST_ID)) {
      selectTrack(0, false);
    } else {
      if (pTitle) pTitle.textContent = 'Cargando canciones…';
      if (pArtist) pArtist.textContent = 'Conectando con Spotify';
      if (pQueueCount) pQueueCount.textContent = '…';
      pQueue.innerHTML = '';
    }
    tryLoadSpotifyPlaylist();
  }

  // Inicialización
  updateBouquetMeaning(bouquetStyle);
  setBloomUI();
  renderActiveReason();
  renderReasonsGrid();
  renderPlans();
  renderStepsRail();
  renderPreludeCard();
  renderLetterText();
  updateGiftLockUI();
  applyParallax();
})();
