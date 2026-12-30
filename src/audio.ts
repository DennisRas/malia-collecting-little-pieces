const SONG_SRC = `${import.meta.env.BASE_URL}audio/collecting-little-pieces.mp3`;
const SONG_VOLUME = 0.62;

export class GameAudio {
  private ctx: AudioContext | null = null;
  private song: HTMLAudioElement | null = null;
  muted = false;

  unlock(): void {
    if (!this.ctx) {
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    if (!this.song) {
      this.song = new Audio(SONG_SRC);
      this.song.loop = true;
      this.song.preload = "auto";
      this.song.volume = SONG_VOLUME;
    }
  }

  playSong(): void {
    this.unlock();
    if (!this.song) return;
    this.song.muted = this.muted;
    if (this.song.paused) {
      void this.song.play().catch(() => {
        // Autoplay can fail until a later gesture; the next start retries.
      });
    }
  }

  restartSong(): void {
    this.unlock();
    if (!this.song) return;
    this.song.currentTime = 0;
    this.setSongLevel(1);
    this.playSong();
  }

  setSongLevel(level: number): void {
    if (!this.song) return;
    this.song.volume = SONG_VOLUME * Math.max(0, Math.min(1, level));
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.song) this.song.muted = this.muted;
    return this.muted;
  }

  jump(): void {
    if (this.muted) return;
    this.tone(420, 0.08, "triangle", 0.025);
  }

  collect(): void {
    if (this.muted) return;
    this.tone(660, 0.09, "sine", 0.03);
    this.tone(880, 0.12, "sine", 0.025, 0.07);
  }

  splash(): void {
    if (this.muted) return;
    this.tone(180, 0.16, "sawtooth", 0.02);
  }

  win(): void {
    if (this.muted) return;
    const notes = [523, 659, 784, 1046];
    notes.forEach((note, index) => {
      this.tone(note, 0.22, "triangle", 0.03, index * 0.14);
    });
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainValue: number,
    delay = 0,
  ): void {
    if (!this.ctx) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
}
