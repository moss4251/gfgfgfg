// High-performance sound engine with zero-lag Web Audio API decoding for turn.mp3

class SoundService {
  constructor() {
    this.audioCtx = null;
    this.turnBuffer = null;
    this.fallbackAudio = null;
    this.initialized = false;
    this.init();
  }

  init() {
    if (typeof window === 'undefined') return;

    // Preload HTMLAudio as instant fallback
    try {
      this.fallbackAudio = new Audio('./assets/turn.mp3');
      this.fallbackAudio.preload = 'auto';
      this.fallbackAudio.load();
    } catch (e) {
      // ignore
    }

    // Auto unlock on first user gesture
    const unlock = () => {
      this.ensureAudioContext();
      if (this.audioCtx && this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };

    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });

    // Pre-fetch Web Audio buffer
    this.preloadWebAudio();
  }

  ensureAudioContext() {
    if (!this.audioCtx && typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        this.audioCtx = new AudioContextClass();
      }
    }
    return this.audioCtx;
  }

  async preloadWebAudio() {
    try {
      const ctx = this.ensureAudioContext();
      const res = await fetch('./assets/turn.mp3');
      const arrayBuffer = await res.arrayBuffer();
      if (ctx) {
        this.turnBuffer = await ctx.decodeAudioData(arrayBuffer);
      }
    } catch (err) {
      // Fallback stays active
    }
  }

  playTurn() {
    // 1. Web Audio API takes top priority for zero latency
    if (this.audioCtx && this.turnBuffer) {
      try {
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume();
        }
        const source = this.audioCtx.createBufferSource();
        source.buffer = this.turnBuffer;
        source.connect(this.audioCtx.destination);
        source.start(0);
        return;
      } catch (e) {
        // Fallback below
      }
    }

    // 2. Fallback to HTML5 audio
    try {
      if (this.fallbackAudio) {
        this.fallbackAudio.currentTime = 0;
        const playPromise = this.fallbackAudio.play();
        if (playPromise) {
          playPromise.catch(() => {});
        }
      }
    } catch (e) {
      // ignore
    }
  }

  // Play a soft positive chime on correct interactions
  playChime() {
    try {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(523.25, now); // C5
      osc.frequency.exponentialRampToValueAtTime(659.25, now + 0.1); // E5
      osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.2); // G5

      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.4);
    } catch (e) {}
  }

  // Soft mechanical wheel tick
  playTick() {
    try {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(320, now + 0.03);

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.04);
    } catch (e) {}
  }

  // Gentle low buzz for retry feedback
  playWrong() {
    try {
      const ctx = this.ensureAudioContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.18);

      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc.stop(now + 0.24);
    } catch (e) {}
  }
}

export const sound = new SoundService();
