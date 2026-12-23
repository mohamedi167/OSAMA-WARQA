// Smooth fade-in audio controller supporting uploaded wedding MP3s (Firebase Storage / HTTPS URL)
// plus a gentle, warm Web Audio romantic harp/felt-piano fallback when no song URL is configured yet.

export class WeddingAudioEngine {
  private htmlAudio: HTMLAudioElement | null = null;
  private audioCtx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private chordTimer: number | null = null;
  private fadeTimer: number | null = null;
  private currentUrl = '';
  private isPlaying = false;
  private isMuted = false;
  private targetVolume = 0.72;
  private chordIndex = 0;

  // Soft romantic Arabic-inspired Hijaz/Major7 warm chord voicings (Hz)
  private readonly chords: number[][] = [
    [261.63, 329.63, 392.0, 493.88, 587.33],
    [220.0, 261.63, 329.63, 392.0, 493.88],
    [174.61, 220.0, 261.63, 329.63, 392.0],
    [196.0, 246.94, 293.66, 392.0, 493.88],
  ];

  setSource(url: string): void {
    const raw = (url || '').trim();
    const clean = raw.startsWith('/assets/') ? import.meta.env.BASE_URL + raw.slice(1) : raw;
    if (clean === this.currentUrl) return;
    this.currentUrl = clean;

    const wasPlaying = this.isPlaying;
    this.stopAll();
    if (wasPlaying && !this.isMuted) {
      void this.startWithFadeIn();
    }
  }

  async startWithFadeIn(): Promise<void> {
    this.isPlaying = true;
    this.isMuted = false;

    if (this.currentUrl) {
      await this.startHtmlAudioFadeIn(this.currentUrl);
    } else {
      this.startAmbientMelodyFadeIn();
    }
  }

  toggleMute(): boolean {
    this.isMuted = !this.isMuted;

    if (this.isMuted) {
      this.fadeHtmlVolumeTo(0, 350);
      if (this.masterGain && this.audioCtx) {
        try {
          this.masterGain.gain.cancelScheduledValues(this.audioCtx.currentTime);
          this.masterGain.gain.setTargetAtTime(0, this.audioCtx.currentTime, 0.14);
        } catch {
          // ignore
        }
      }
    } else {
      if (!this.isPlaying) {
        void this.startWithFadeIn();
      } else if (this.currentUrl && this.htmlAudio) {
        void this.htmlAudio.play().catch(() => {});
        this.fadeHtmlVolumeTo(this.targetVolume, 900);
      } else if (this.masterGain && this.audioCtx) {
        if (this.audioCtx.state === 'suspended') {
          void this.audioCtx.resume().catch(() => {});
        }
        try {
          this.masterGain.gain.cancelScheduledValues(this.audioCtx.currentTime);
          this.masterGain.gain.setTargetAtTime(0.28, this.audioCtx.currentTime, 0.45);
        } catch {
          // ignore
        }
      } else {
        this.startAmbientMelodyFadeIn();
      }
    }

    return this.isMuted;
  }

  getMuted(): boolean {
    return this.isMuted;
  }

  getHasStarted(): boolean {
    return this.isPlaying;
  }

  stopAll(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.htmlAudio) {
      this.htmlAudio.pause();
      this.htmlAudio.src = '';
      this.htmlAudio = null;
    }
    if (this.audioCtx) {
      try {
        void this.audioCtx.close();
      } catch {
        // ignore
      }
      this.audioCtx = null;
      this.masterGain = null;
    }
  }

  private async startHtmlAudioFadeIn(url: string): Promise<void> {
    try {
      const audio = new Audio();
      // Only request CORS for remote origins; same-origin /assets/ files play directly on all browsers
      if (/^https?:\/\//i.test(url)) {
        audio.crossOrigin = 'anonymous';
      }
      audio.src = url;
      audio.loop = true;
      audio.preload = 'auto';
      audio.volume = 0;
      audio.setAttribute('playsinline', 'true');
      this.htmlAudio = audio;

      await audio.play();
      this.fadeHtmlVolumeTo(this.targetVolume, 2800);
    } catch {
      // If remote URL fails CORS/format, cleanly fall back to ambient harp melody
      this.htmlAudio = null;
      this.startAmbientMelodyFadeIn();
    }
  }

  private fadeHtmlVolumeTo(target: number, durationMs: number): void {
    if (!this.htmlAudio) return;
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
    const audio = this.htmlAudio;
    const startVol = audio.volume;
    const startTime = performance.now();

    this.fadeTimer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Smooth ease-out curve
      const eased = 1 - Math.pow(1 - progress, 2);
      audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));

      if (progress >= 1 && this.fadeTimer !== null) {
        window.clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
    }, 50);
  }

  private startAmbientMelodyFadeIn(): void {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    try {
      const ctx = new AudioCtx();
      this.audioCtx = ctx;
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.28, ctx.currentTime + 3.2);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1450, ctx.currentTime);

      const delay = ctx.createDelay(0.6);
      delay.delayTime.setValueAtTime(0.32, ctx.currentTime);
      const delayGain = ctx.createGain();
      delayGain.gain.setValueAtTime(0.28, ctx.currentTime);

      filter.connect(master);
      filter.connect(delay);
      delay.connect(delayGain);
      delayGain.connect(master);
      master.connect(ctx.destination);

      this.masterGain = master;

      const playArpeggio = () => {
        if (!this.audioCtx || this.isMuted) return;
        const notes = this.chords[this.chordIndex % this.chords.length];
        this.chordIndex += 1;
        const now = this.audioCtx.currentTime;

        notes.forEach((freq, i) => {
          if (!this.audioCtx) return;
          const osc = this.audioCtx.createOscillator();
          const noteGain = this.audioCtx.createGain();
          osc.type = i === 0 ? 'triangle' : 'sine';
          osc.frequency.setValueAtTime(freq, now + i * 0.48);

          const start = now + i * 0.48;
          noteGain.gain.setValueAtTime(0.0001, start);
          noteGain.gain.exponentialRampToValueAtTime(i === 0 ? 0.2 : 0.12, start + 0.08);
          noteGain.gain.exponentialRampToValueAtTime(0.0001, start + 3.6);

          osc.connect(noteGain);
          noteGain.connect(filter);
          osc.start(start);
          osc.stop(start + 3.8);
        });
      };

      playArpeggio();
      this.chordTimer = window.setInterval(playArpeggio, 3900);
    } catch {
      // gracefully ignore audio context errors on restricted devices
    }
  }
}
