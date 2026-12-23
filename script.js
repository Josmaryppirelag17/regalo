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

  function updateCountdown() {
    const now = new Date();
    if (now.getMonth() === 11 && now.getDate() === 25) {
      cdRunning.classList.add('hidden');
      cdArrived.classList.remove('hidden');
      return;
    }
    cdRunning.classList.remove('hidden');
    cdArrived.classList.add('hidden');

    let target = new Date(now.getFullYear(), 11, 25, 0, 0, 0);
    if (now.getTime() > target.getTime()) {
      target = new Date(now.getFullYear() + 1, 11, 25, 0, 0, 0);
    }
    const diff = Math.max(0, target.getTime() - now.getTime());
    const pad = (n) => String(n).padStart(2, '0');
    cdDays.textContent = pad(Math.floor(diff / 86400000));
    cdHours.textContent = pad(Math.floor((diff / 3600000) % 24));
    cdMinutes.textContent = pad(Math.floor((diff / 60000) % 60));
    cdSeconds.textContent = pad(Math.floor((diff / 1000) % 60));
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
      bulb.style.boxShadow = `0 0 8px 2px ${color}, 0 0 18px 4px ${color}88`;
      if (ledMode === 'steady') {
        bulb.style.opacity = '0.96';
      } else if (ledMode === 'chase') {
        bulb.style.animation = `led-chase 1.8s ease-in-out ${(i % 4) * 0.45}s infinite`;
      } else {
        const anim = i % 2 === 0 ? 'led-twinkle-a' : 'led-twinkle-b';
        bulb.style.animation = `${anim} ${1.6 + (i % 5) * 0.25}s ease-in-out ${(i % 6) * 0.18}s infinite`;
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
    return completedSteps >= 4 || giftUnlockedDirect;
  }

  function updateGiftLockUI() {
    const unlocked = isGiftUnlocked();
    giftProgressText.textContent = `Llevas ${completedSteps} de 4 juegos previos completados.`;
    giftLockedCopy.classList.toggle('hidden', unlocked);
    giftUnlockedCopy.classList.toggle('hidden', !unlocked);
    giftSeal.innerHTML = unlocked
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></svg>'
      : '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>';
  }

  function openGiftBox() {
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
   * 11. ABRAZO A DISTANCIA, CUPONES Y PROMESAS ROMÁNTICAS
   * ------------------------------------------------------------------- */
  const hugBtn = document.getElementById('btn-hug-hold');
  const hugRing = document.getElementById('hug-ring-fill');
  const hugLayer = document.getElementById('hug-hearts-layer');
  const hugMsg = document.getElementById('hug-message');
  const hugCounterEl = document.getElementById('hug-counter');
  const HUG_CIRCUMFERENCE = 326.73;
  const HUG_MESSAGES = [
    '¡Abrazo recibido! Si pudiera, te abrazaba así de fuerte toda la noche.',
    'Gracias por ese abrazo. Ya se sintió más cerquita tu corazón.',
    'Este abrazo vale por diez besos y una tarde entera riendo juntos.',
    'Guardo este abrazo para nuestra próxima cita de verdad.',
  ];
  let hugCount = 0;
  let hugProgress = 0;
  let hugInterval = null;

  function spawnFloatingHearts(amount) {
    const glyphs = ['♥', '✦', '♡'];
    for (let i = 0; i < amount; i++) {
      const span = document.createElement('span');
      span.className = 'floating-heart';
      span.textContent = glyphs[i % glyphs.length];
      const dx = Math.round((Math.random() - 0.5) * 140);
      span.style.setProperty('--dx', `${dx}px`);
      span.style.color = i % 2 === 0 ? '#ff6b85' : '#f3dc98';
      span.style.animationDelay = `${i * 0.05}s`;
      hugLayer.appendChild(span);
      window.setTimeout(() => span.remove(), 1450);
    }
  }

  function finishHug() {
    hugCount += 1;
    hugCounterEl.textContent = `Abrazos enviados · ${hugCount}`;
    hugMsg.textContent = HUG_MESSAGES[(hugCount - 1) % HUG_MESSAGES.length];
    spawnFloatingHearts(8);
    sound.chime([523.25, 659.25, 783.99, 1046.5], 0.06, 0.16);
    hugProgress = 0;
    hugRing.style.strokeDashoffset = String(HUG_CIRCUMFERENCE);
  }

  function startHugPress() {
    hugBtn.classList.add('is-pressing');
    if (hugInterval) window.clearInterval(hugInterval);
    hugInterval = window.setInterval(() => {
      hugProgress = Math.min(100, hugProgress + 6);
      const offset = HUG_CIRCUMFERENCE * (1 - hugProgress / 100);
      hugRing.style.strokeDashoffset = String(offset);
      if (hugProgress >= 100) {
        window.clearInterval(hugInterval);
        hugInterval = null;
        hugBtn.classList.remove('is-pressing');
        finishHug();
      }
    }, 35);
  }

  function stopHugPress() {
    hugBtn.classList.remove('is-pressing');
    if (hugInterval) {
      window.clearInterval(hugInterval);
      hugInterval = null;
    }
    if (hugProgress > 0 && hugProgress < 100) {
      // Un toque rápido también regala un mini abrazo
      if (hugProgress < 25) spawnFloatingHearts(3);
      hugProgress = 0;
      hugRing.style.strokeDashoffset = String(HUG_CIRCUMFERENCE);
    }
  }

  hugBtn.addEventListener('pointerdown', startHugPress);
  window.addEventListener('pointerup', stopHugPress);
  hugBtn.addEventListener('pointerleave', stopHugPress);
  hugBtn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      finishHug();
    }
  });

  // Cupones canjeables
  const COUPONS_KEY = 'navidad_contigo_coupons_v1';
  const COUPONS = [
    { id: 'cita', title: 'Una cita bajo las estrellas', desc: 'Una noche tranquila hablando de todo mientras miramos el cielo juntos.' },
    { id: 'abrazos', title: 'Abrazos ilimitados', desc: 'Válido en cualquier momento en que necesites sentir mi calma cerca.' },
    { id: 'peli', title: 'Película + manta', desc: 'Tú eliges la película, yo llevo los antojos y toda la atención del mundo.' },
    { id: 'cena', title: 'Cena especial hecha para ti', desc: 'Una noche dedicada a consentirte y celebrar cada paso que das.' },
    { id: 'paseo', title: 'Paseo de la mano', desc: 'Sin prisa, con muchas risas y fotos bonitas para guardar.' },
    { id: 'deseo', title: 'Un deseo libre', desc: 'Lo que tú sueñes o quieras vivir conmigo como nuestra primera vez.' },
  ];

  function loadRedeemed() {
    try {
      const raw = window.localStorage.getItem(COUPONS_KEY);
      if (raw) return new Set(JSON.parse(raw));
    } catch {
      // Sin acceso
    }
    return new Set();
  }
  let redeemed = loadRedeemed();
  const couponsGridEl = document.getElementById('coupons-grid');

  function renderCoupons() {
    couponsGridEl.innerHTML = '';
    COUPONS.forEach((cp) => {
      const isRedeemed = redeemed.has(cp.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'coupon-card' + (isRedeemed ? ' is-redeemed' : '');
      const t = document.createElement('p');
      t.className = 'coupon-title';
      t.textContent = cp.title;
      const d = document.createElement('p');
      d.className = 'coupon-desc';
      d.textContent = cp.desc;
      const s = document.createElement('p');
      s.className = 'coupon-status';
      s.textContent = isRedeemed ? '✦ Guardado para canjear contigo' : 'Tocar para canjear';
      btn.appendChild(t);
      btn.appendChild(d);
      btn.appendChild(s);
      btn.addEventListener('click', () => {
        if (redeemed.has(cp.id)) redeemed.delete(cp.id);
        else {
          redeemed.add(cp.id);
          sound.chime([659.25, 783.99, 1046.5], 0.06, 0.14);
        }
        try { window.localStorage.setItem(COUPONS_KEY, JSON.stringify([...redeemed])); } catch { /* noop */ }
        renderCoupons();
      });
      couponsGridEl.appendChild(btn);
    });
  }

  document.getElementById('btn-reset-coupons').addEventListener('click', () => {
    redeemed = new Set();
    try { window.localStorage.removeItem(COUPONS_KEY); } catch { /* noop */ }
    renderCoupons();
  });

  // Cápsula de promesas
  const PROMISES = [
    { label: 'Promesa 01', text: 'Cuidar tu sonrisa y celebrar cada logro de la ingeniera de mi vida.' },
    { label: 'Promesa 02', text: 'Ser tu paz en los días difíciles y tu mejor cómplice en los días felices.' },
    { label: 'Promesa 03', text: 'Compartir contigo nuestra primera vez en mil aventuras nuevas.' },
    { label: 'Promesa 04', text: 'Elegirte con el mismo cariño en esta Navidad y en todas las que vengan.' },
  ];
  const openPromises = new Set();
  const promisesGridEl = document.getElementById('promises-grid');

  function renderPromises() {
    promisesGridEl.innerHTML = '';
    PROMISES.forEach((pr, idx) => {
      const opened = openPromises.has(idx);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'promise-card' + (opened ? ' is-open' : '');
      const lbl = document.createElement('p');
      lbl.className = 'promise-label';
      lbl.textContent = pr.label;
      const txt = document.createElement('p');
      txt.className = 'promise-text';
      txt.textContent = opened ? `“${pr.text}”` : '✦ Toca para abrir este sello';
      btn.appendChild(lbl);
      btn.appendChild(txt);
      btn.addEventListener('click', () => {
        if (!openPromises.has(idx)) {
          openPromises.add(idx);
          sound.bell(587.33 + idx * 100);
          renderPromises();
        }
      });
      promisesGridEl.appendChild(btn);
    });
  }

  /* -------------------------------------------------------------------
   * 12. TARJETAS PARA RASCAR (ORO) Y SOBRES "ÁBRELO CUANDO…"
   * ------------------------------------------------------------------- */
  const SCRATCH_CARDS = [
    {
      kicker: 'Secreto 01',
      message: 'Desde que llegaste, hasta los días más grises tienen brillo propio.',
      footer: 'Para recordar siempre',
    },
    {
      kicker: 'Secreto 02',
      message: 'Me encanta tu forma de mirar el mundo: con calma, dulzura e inteligencia.',
      footer: 'Para la ingeniera de mi vida',
    },
    {
      kicker: 'Secreto 03',
      message: 'Si pudiera repetir un momento de este año, elegiría volver a coincidir contigo.',
      footer: 'Nuestra primera Navidad',
    },
  ];

  const scratchGridEl = document.getElementById('scratch-grid');
  const scratchInstances = [];

  function drawGoldFoil(canvas, label) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width || 300));
    const h = Math.max(210, Math.round(rect.height || 210));
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'source-over';
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#c89b2c');
    grad.addColorStop(0.35, '#f6e09c');
    grad.addColorStop(0.62, '#d4af37');
    grad.addColorStop(1, '#a97e1c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle metallic sheen diagonal lines
    ctx.strokeStyle = 'rgba(255, 253, 249, 0.22)';
    ctx.lineWidth = 1;
    for (let x = -h; x < w + h; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h * 0.55, h);
      ctx.stroke();
    }

    // Inner hairline frame
    ctx.strokeStyle = 'rgba(42, 4, 12, 0.35)';
    ctx.lineWidth = 1;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    // Center prompt text
    ctx.fillStyle = '#3b0a14';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(label.toUpperCase(), w / 2, h / 2 - 14);
    ctx.font = 'italic 20px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Rasca aquí para descubrir', w / 2, h / 2 + 12);
  }

  function renderScratchCards() {
    scratchGridEl.innerHTML = '';
    scratchInstances.length = 0;

    SCRATCH_CARDS.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'scratch-card';

      const secret = document.createElement('div');
      secret.className = 'scratch-secret';

      const kicker = document.createElement('p');
      kicker.className = 'scratch-kicker';
      kicker.textContent = item.kicker;

      const msg = document.createElement('p');
      msg.className = 'scratch-message';
      msg.textContent = `“${item.message}”`;

      const foot = document.createElement('p');
      foot.className = 'scratch-footer';
      foot.textContent = item.footer;

      secret.appendChild(kicker);
      secret.appendChild(msg);
      secret.appendChild(foot);

      const canvas = document.createElement('canvas');
      canvas.className = 'scratch-canvas';
      canvas.setAttribute('aria-label', `${item.kicker}: desliza para rascar y descubrir el mensaje`);

      card.appendChild(secret);
      card.appendChild(canvas);
      scratchGridEl.appendChild(card);

      const inst = { canvas, label: item.kicker, revealed: false, strokeCount: 0 };
      scratchInstances.push(inst);

      let scratching = false;
      let lastPt = null;

      function getPoint(e) {
        const rect = canvas.getBoundingClientRect();
        return {
          x: (e.clientX - rect.left) * (canvas.width / rect.width),
          y: (e.clientY - rect.top) * (canvas.height / rect.height),
        };
      }

      function checkProgress() {
        if (inst.revealed) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let cleared = 0;
        let total = 0;
        for (let i = 3; i < data.length; i += 64) {
          total += 1;
          if (data[i] < 40) cleared += 1;
        }
        if (total > 0 && cleared / total >= 0.44) {
          inst.revealed = true;
          canvas.classList.add('is-revealed');
          const audioCtx = sound.ensure();
          if (audioCtx) {
            [659.25, 783.99, 1046.5].forEach((f, idx) => {
              sound.tone(f, audioCtx.currentTime + idx * 0.07, 0.55, 0.14);
            });
          }
        }
      }

      function scratchAt(pt) {
        if (inst.revealed) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 38;
        ctx.beginPath();
        if (lastPt) {
          ctx.moveTo(lastPt.x, lastPt.y);
          ctx.lineTo(pt.x, pt.y);
        } else {
          ctx.moveTo(pt.x - 1, pt.y);
          ctx.lineTo(pt.x + 1, pt.y);
        }
        ctx.stroke();
        lastPt = pt;
        inst.strokeCount += 1;
        if (inst.strokeCount % 6 === 0) checkProgress();
      }

      canvas.addEventListener('pointerdown', (e) => {
        if (inst.revealed) return;
        scratching = true;
        lastPt = null;
        canvas.setPointerCapture?.(e.pointerId);
        scratchAt(getPoint(e));
      });
      canvas.addEventListener('pointermove', (e) => {
        if (!scratching || inst.revealed) return;
        scratchAt(getPoint(e));
      });
      const endScratch = () => {
        if (!scratching) return;
        scratching = false;
        lastPt = null;
        checkProgress();
      };
      canvas.addEventListener('pointerup', endScratch);
      canvas.addEventListener('pointercancel', endScratch);
      canvas.addEventListener('pointerleave', endScratch);
    });

    // Draw foil after layout settles
    window.requestAnimationFrame(() => {
      scratchInstances.forEach((inst) => drawGoldFoil(inst.canvas, inst.label));
    });
  }

  document.getElementById('btn-scratch-reveal').addEventListener('click', () => {
    scratchInstances.forEach((inst) => {
      inst.revealed = true;
      inst.canvas.classList.add('is-revealed');
    });
    const audioCtx = sound.ensure();
    if (audioCtx) {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
        sound.tone(f, audioCtx.currentTime + idx * 0.08, 0.6, 0.14);
      });
    }
  });

  document.getElementById('btn-scratch-reset').addEventListener('click', () => {
    scratchInstances.forEach((inst) => {
      inst.revealed = false;
      inst.strokeCount = 0;
      inst.canvas.classList.remove('is-revealed');
      drawGoldFoil(inst.canvas, inst.label);
    });
  });

  let scratchResizeTimer = null;
  window.addEventListener('resize', () => {
    if (scratchResizeTimer) window.clearTimeout(scratchResizeTimer);
    scratchResizeTimer = window.setTimeout(() => {
      scratchInstances.forEach((inst) => {
        if (!inst.revealed && inst.strokeCount === 0) {
          drawGoldFoil(inst.canvas, inst.label);
        }
      });
    }, 180);
  });

  // Sobres "Ábrelo cuando…"
  const ENVELOPES = [
    {
      label: 'Sobre 01',
      title: 'Cuando me extrañes',
      note: 'Cierra los ojos un segundo y recuerda que en ese mismo instante estoy pensando en tu sonrisa y contando los momentos para volver a verte.',
    },
    {
      label: 'Sobre 02',
      title: 'Tras un día largo',
      note: 'Respira hondo, mi ingeniera favorita. Haces las cosas mejor de lo que imaginas y siempre vas a tener un lugar tranquilo conmigo.',
    },
    {
      label: 'Sobre 03',
      title: 'Si quieres sonreír',
      note: 'Dato importante: tu risa es oficialmente mi sonido favorito del mundo, incluso por encima de los cascabeles de Navidad.',
    },
    {
      label: 'Sobre 04',
      title: 'Antes de dormir',
      note: 'Que tengas la noche más bonita y tranquila. Gracias por existir, por coincidir conmigo y por ser el comienzo de esta historia.',
    },
  ];
  const openEnvelopes = new Set();
  const envelopesGridEl = document.getElementById('envelopes-grid');

  function renderEnvelopes() {
    envelopesGridEl.innerHTML = '';
    ENVELOPES.forEach((env, idx) => {
      const opened = openEnvelopes.has(idx);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'envelope-card' + (opened ? ' is-open' : '');
      btn.setAttribute('aria-expanded', String(opened));

      const top = document.createElement('div');
      top.className = 'envelope-top';

      const lbl = document.createElement('span');
      lbl.className = 'envelope-label';
      lbl.textContent = env.label;

      const seal = document.createElement('span');
      seal.className = 'envelope-seal';
      seal.setAttribute('aria-hidden', 'true');
      seal.textContent = opened ? '✦' : '♥';

      top.appendChild(lbl);
      top.appendChild(seal);

      const title = document.createElement('p');
      title.className = 'envelope-title';
      title.textContent = env.title;

      const body = document.createElement('p');
      body.className = 'envelope-body';
      body.textContent = opened ? `“${env.note}”` : 'Toca el sello para abrir este sobre.';

      btn.appendChild(top);
      btn.appendChild(title);
      btn.appendChild(body);

      btn.addEventListener('click', () => {
        if (openEnvelopes.has(idx)) {
          openEnvelopes.delete(idx);
        } else {
          openEnvelopes.add(idx);
          const audioCtx = sound.ensure();
          if (audioCtx) sound.tone(523.25 + idx * 80, audioCtx.currentTime, 0.55, 0.14);
        }
        renderEnvelopes();
      });

      envelopesGridEl.appendChild(btn);
    });
  }

  /* -------------------------------------------------------------------
   * 13. CAJITA DE MÚSICA, RULETA DE CITAS Y FRASCO DE DESEOS 2027
   * ------------------------------------------------------------------- */
  const MUSIC_KEYS = [
    { note: 'Do', key: 'a', freq: 523.25 },
    { note: 'Re', key: 's', freq: 587.33 },
    { note: 'Mi', key: 'd', freq: 659.25 },
    { note: 'Fa', key: 'f', freq: 698.46 },
    { note: 'Sol', key: 'g', freq: 783.99 },
    { note: 'La', key: 'h', freq: 880.0 },
    { note: 'Si', key: 'j', freq: 987.77 },
    { note: 'Do+', key: 'k', freq: 1046.5 },
  ];

  // Note index in MUSIC_KEYS, duration in ms
  const SONGS = {
    jingle: {
      title: 'Jingle Bells',
      notes: [
        [2, 260], [2, 260], [2, 500],
        [2, 260], [2, 260], [2, 500],
        [2, 260], [4, 260], [0, 340], [1, 180], [2, 680],
        [3, 260], [3, 260], [3, 360], [3, 180],
        [3, 260], [2, 260], [2, 260], [2, 160],
        [2, 260], [1, 260], [1, 260], [2, 260], [1, 460], [4, 480],
      ],
    },
    silent: {
      title: 'Noche de Paz',
      notes: [
        [4, 440], [5, 190], [4, 340], [2, 700],
        [4, 440], [5, 190], [4, 340], [2, 700],
        [6, 520], [6, 300], [5, 680],
        [4, 520], [4, 300], [2, 700],
      ],
    },
    bells: {
      title: 'Campanas',
      notes: [
        [4, 260], [2, 260], [0, 300], [4, 260], [2, 260], [0, 300],
        [4, 240], [5, 240], [4, 240], [3, 240], [2, 420], [0, 400],
        [7, 320], [6, 220], [5, 220], [4, 460],
      ],
    },
  };

  const musicKeysEl = document.getElementById('musicbox-keys');
  const musicStatusEl = document.getElementById('musicbox-status');
  const songStopBtn = document.getElementById('btn-song-stop');
  const songButtons = document.querySelectorAll('[data-song]');
  const musicKeyButtons = [];
  let songTimer = null;

  function triggerMusicKey(idx, durSec = 0.55) {
    const k = MUSIC_KEYS[idx];
    if (!k) return;
    const ctx = sound.ensure();
    if (ctx) sound.tone(k.freq, ctx.currentTime, durSec, 0.16);
    const btn = musicKeyButtons[idx];
    if (btn) {
      btn.classList.add('is-playing');
      window.setTimeout(() => btn.classList.remove('is-playing'), 220);
    }
  }

  function renderMusicKeys() {
    musicKeysEl.innerHTML = '';
    musicKeyButtons.length = 0;
    MUSIC_KEYS.forEach((k, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'music-key';
      btn.setAttribute('aria-label', `Nota ${k.note}`);

      const noteSpan = document.createElement('span');
      noteSpan.className = 'music-key-note';
      noteSpan.textContent = k.note;

      const hintSpan = document.createElement('span');
      hintSpan.className = 'music-key-hint';
      hintSpan.textContent = k.key.toUpperCase();

      btn.appendChild(noteSpan);
      btn.appendChild(hintSpan);
      btn.addEventListener('pointerdown', () => {
        stopSongPlayback();
        triggerMusicKey(idx);
        musicStatusEl.textContent = `Sonando · ${k.note}`;
      });
      musicKeysEl.appendChild(btn);
      musicKeyButtons.push(btn);
    });
  }

  function stopSongPlayback() {
    if (songTimer) {
      window.clearTimeout(songTimer);
      songTimer = null;
    }
    songStopBtn.classList.add('hidden');
    songButtons.forEach((b) => b.classList.remove('is-active'));
  }

  function playSong(songId) {
    const song = SONGS[songId];
    if (!song) return;
    stopSongPlayback();
    songStopBtn.classList.remove('hidden');
    songButtons.forEach((b) => b.classList.toggle('is-active', b.getAttribute('data-song') === songId));
    musicStatusEl.textContent = `Reproduciendo · ${song.title}`;

    let i = 0;
    function step() {
      if (i >= song.notes.length) {
        stopSongPlayback();
        musicStatusEl.textContent = `¡Terminó ${song.title}! Toca otra canción o crea la tuya.`;
        return;
      }
      const [noteIdx, delay] = song.notes[i];
      triggerMusicKey(noteIdx, Math.max(0.4, delay / 900));
      i += 1;
      songTimer = window.setTimeout(step, delay);
    }
    step();
  }

  songButtons.forEach((btn) => {
    btn.addEventListener('click', () => playSong(btn.getAttribute('data-song')));
  });
  songStopBtn.addEventListener('click', () => {
    stopSongPlayback();
    musicStatusEl.textContent = 'Melodía detenida · Toca cualquier tecla cuando quieras.';
  });

  window.addEventListener('keydown', (e) => {
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    const idx = MUSIC_KEYS.findIndex((k) => k.key === e.key.toLowerCase());
    if (idx !== -1) {
      triggerMusicKey(idx);
      musicStatusEl.textContent = `Sonando · ${MUSIC_KEYS[idx].note}`;
    }
  });

  // Ruleta Dorada de la Próxima Cita
  const DATE_PLANS = [
    { label: 'Café y risas', desc: 'Dos cafés calientitos y horas hablando de todo sin mirar el reloj.' },
    { label: 'Noche de pelis', desc: 'Manta, antojos y la película que tú quieras ver abrazados.' },
    { label: 'Ver estrellas', desc: 'Un cielo despejado, buena música y mil sueños por compartir.' },
    { label: 'Helado y paseo', desc: 'Caminar de la mano sin prisa y guardar fotos bonitas.' },
    { label: 'Cena casera', desc: 'Cocinar algo delicioso juntos y brindar por nuestra primera Navidad.' },
    { label: 'Sorpresa mía', desc: 'Déjalo en mis manos: solo ponte bonita y prepárate para sonreír.' },
  ];

  const wheelCanvas = document.getElementById('date-wheel-canvas');
  const wheelCtx = wheelCanvas.getContext('2d');
  const wheelSpinBtn = document.getElementById('btn-spin-wheel');
  const wheelResultTitle = document.getElementById('wheel-result-title');
  const wheelResultDesc = document.getElementById('wheel-result-desc');
  let wheelAngle = 0;
  let wheelSpinning = false;
  let lastTickSeg = -1;

  function drawWheel(angle) {
    const size = wheelCanvas.width;
    const cx = size / 2;
    const cy = size / 2;
    const r = cx - 10;
    const count = DATE_PLANS.length;
    const arc = (Math.PI * 2) / count;

    wheelCtx.clearRect(0, 0, size, size);

    // Outer gold ring
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, r + 5, 0, Math.PI * 2);
    wheelCtx.strokeStyle = '#d4af37';
    wheelCtx.lineWidth = 4;
    wheelCtx.stroke();

    DATE_PLANS.forEach((plan, i) => {
      const start = angle + i * arc;
      const end = start + arc;

      wheelCtx.beginPath();
      wheelCtx.moveTo(cx, cy);
      wheelCtx.arc(cx, cy, r, start, end);
      wheelCtx.closePath();
      wheelCtx.fillStyle = i % 2 === 0 ? '#7c1526' : '#c9a134';
      wheelCtx.fill();
      wheelCtx.strokeStyle = '#fffdf9';
      wheelCtx.lineWidth = 1.5;
      wheelCtx.stroke();

      wheelCtx.save();
      wheelCtx.translate(cx, cy);
      wheelCtx.rotate(start + arc / 2);
      wheelCtx.textAlign = 'right';
      wheelCtx.textBaseline = 'middle';
      wheelCtx.fillStyle = i % 2 === 0 ? '#fffdf9' : '#2a040c';
      wheelCtx.font = '600 13px "Plus Jakarta Sans", system-ui, sans-serif';
      wheelCtx.fillText(plan.label, r - 18, 0);
      wheelCtx.restore();
    });

    // Center gold medallion
    wheelCtx.beginPath();
    wheelCtx.arc(cx, cy, 24, 0, Math.PI * 2);
    wheelCtx.fillStyle = '#2a040c';
    wheelCtx.fill();
    wheelCtx.strokeStyle = '#f3dc98';
    wheelCtx.lineWidth = 3;
    wheelCtx.stroke();
    wheelCtx.fillStyle = '#f3dc98';
    wheelCtx.textAlign = 'center';
    wheelCtx.textBaseline = 'middle';
    wheelCtx.font = '16px Georgia, serif';
    wheelCtx.fillText('✦', cx, cy + 1);
  }

  function getWheelWinner(angle) {
    const count = DATE_PLANS.length;
    const arc = (Math.PI * 2) / count;
    // Pointer is at -PI/2 (top)
    const normalized = ((-Math.PI / 2 - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(normalized / arc) % count;
  }

  wheelSpinBtn.addEventListener('click', () => {
    if (wheelSpinning) return;
    wheelSpinning = true;
    wheelSpinBtn.disabled = true;
    wheelResultTitle.textContent = 'Girando…';
    wheelResultDesc.textContent = 'El destino está eligiendo nuestra próxima cita.';

    const startAngle = wheelAngle;
    const extraTurns = 4 + Math.random() * 2.5;
    const targetAngle = startAngle + extraTurns * Math.PI * 2 + Math.random() * Math.PI * 2;
    const duration = prefersReduced ? 400 : 3400;
    const startTime = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      wheelAngle = startAngle + (targetAngle - startAngle) * eased;
      drawWheel(wheelAngle);

      const seg = getWheelWinner(wheelAngle);
      if (seg !== lastTickSeg && t < 0.96) {
        lastTickSeg = seg;
        if (sound.enabled) {
          const ctx = sound.ensure();
          if (ctx) sound.tone(1100, ctx.currentTime, 0.04, 0.05);
        }
      }

      if (t < 1) {
        window.requestAnimationFrame(frame);
      } else {
        wheelSpinning = false;
        wheelSpinBtn.disabled = false;
        const winner = DATE_PLANS[getWheelWinner(wheelAngle)];
        wheelResultTitle.textContent = winner.label;
        wheelResultDesc.textContent = winner.desc;
        const audioCtx = sound.ensure();
        if (audioCtx) {
          [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
            sound.tone(f, audioCtx.currentTime + idx * 0.075, 0.5, 0.14);
          });
        }
        if (!prefersReduced) launchFireworksShow(2);
      }
    }

    window.requestAnimationFrame(frame);
  });

  // Frasco de Deseos 2027 (localStorage)
  const WISHES_KEY = 'navidad_contigo_wishes_v1';
  const DEFAULT_WISHES = [
    { id: 'w1', text: 'Celebrar muchas más Navidades juntos', done: false },
    { id: 'w2', text: 'Tener nuestra primera cita bajo las estrellas', done: false },
  ];

  function loadWishes() {
    try {
      const raw = window.localStorage.getItem(WISHES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.slice(0, 30);
      }
    } catch {
      // Sin acceso a localStorage
    }
    return DEFAULT_WISHES.map((w) => ({ ...w }));
  }

  let wishes = loadWishes();
  const wishForm = document.getElementById('wish-form');
  const wishInput = document.getElementById('wish-input');
  const wishListEl = document.getElementById('wish-list');
  const wishCountEl = document.getElementById('wish-count');

  function saveWishes() {
    try {
      window.localStorage.setItem(WISHES_KEY, JSON.stringify(wishes));
    } catch {
      // Sin acceso a localStorage
    }
  }

  function addWish(text) {
    const clean = String(text || '').trim().slice(0, 140);
    if (!clean) return;
    wishes.unshift({ id: `w_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`, text: clean, done: false });
    if (wishes.length > 30) wishes = wishes.slice(0, 30);
    saveWishes();
    renderWishes();
    const audioCtx = sound.ensure();
    if (audioCtx) sound.tone(783.99, audioCtx.currentTime, 0.45, 0.12);
  }

  function renderWishes() {
    wishListEl.innerHTML = '';
    const doneCount = wishes.filter((w) => w.done).length;
    wishCountEl.textContent =
      wishes.length === 1
        ? `1 deseo guardado · ${doneCount} cumplido`
        : `${wishes.length} deseos guardados · ${doneCount} cumplidos`;

    if (wishes.length === 0) {
      const empty = document.createElement('li');
      empty.className = 'wish-empty';
      empty.textContent = 'Aún no hay deseos aquí. ¡Escribe el primero para 2027!';
      wishListEl.appendChild(empty);
      return;
    }

    wishes.forEach((w) => {
      const li = document.createElement('li');
      li.className = 'wish-item' + (w.done ? ' is-done' : '');

      const toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'wish-toggle';
      toggle.setAttribute('aria-pressed', String(w.done));

      const check = document.createElement('span');
      check.className = 'wish-check';
      check.setAttribute('aria-hidden', 'true');
      check.textContent = w.done ? '✓' : '';

      const txt = document.createElement('span');
      txt.className = 'wish-text';
      txt.textContent = w.text;

      toggle.appendChild(check);
      toggle.appendChild(txt);
      toggle.addEventListener('click', () => {
        w.done = !w.done;
        saveWishes();
        renderWishes();
        if (w.done) {
          const audioCtx = sound.ensure();
          if (audioCtx) sound.tone(1046.5, audioCtx.currentTime, 0.4, 0.12);
        }
      });

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'wish-remove';
      remove.setAttribute('aria-label', `Eliminar deseo: ${w.text}`);
      remove.textContent = '×';
      remove.addEventListener('click', () => {
        wishes = wishes.filter((item) => item.id !== w.id);
        saveWishes();
        renderWishes();
      });

      li.appendChild(toggle);
      li.appendChild(remove);
      wishListEl.appendChild(li);
    });
  }

  wishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    addWish(wishInput.value);
    wishInput.value = '';
  });

  document.querySelectorAll('.wish-chip').forEach((chip) => {
    chip.addEventListener('click', () => addWish(chip.getAttribute('data-wish')));
  });

  // Inicialización
  setBloomUI();
  renderActiveReason();
  renderReasonsGrid();
  renderCoupons();
  renderPromises();
  renderScratchCards();
  renderEnvelopes();
  renderMusicKeys();
  drawWheel(wheelAngle);
  renderWishes();
  renderStepsRail();
  renderPreludeCard();
  renderLetterText();
  updateGiftLockUI();
  applyParallax();
})();
