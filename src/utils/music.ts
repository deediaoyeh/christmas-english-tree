// Gentle Web Audio API Christmas Music Box: "Santa Claus Is Coming to Town" (耶誕老人進城了)
// Loops continuously, works 100% offline & on iPadOS Safari.

interface NoteStep {
  freq: number;
  beats: number;
}

const NOTE: Record<string, number> = {
  REST: 0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
  B5: 987.77,
  C6: 1046.5,
  D6: 1174.66,
  E6: 1318.51,
};

const SANTA_COMING_MELODY: NoteStep[] = [
  // Verse A1: You better watch out, you better not cry...
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.E5, beats: 0.5 },
  { freq: NOTE.F5, beats: 0.5 },
  { freq: NOTE.G5, beats: 1.5 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.A5, beats: 0.5 },
  { freq: NOTE.B5, beats: 0.5 },
  { freq: NOTE.C6, beats: 1.5 },
  { freq: NOTE.C6, beats: 1 },
  { freq: NOTE.E5, beats: 0.5 },
  { freq: NOTE.F5, beats: 0.5 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.A5, beats: 0.5 },
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.F5, beats: 0.5 },
  { freq: NOTE.F5, beats: 2 },
  // Santa Claus is coming to town
  { freq: NOTE.E5, beats: 1 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.C5, beats: 1 },
  { freq: NOTE.E5, beats: 1 },
  { freq: NOTE.D5, beats: 1 },
  { freq: NOTE.F5, beats: 1.5 },
  { freq: NOTE.B4, beats: 0.5 },
  { freq: NOTE.C5, beats: 3 },
  { freq: NOTE.REST, beats: 1 },

  // Bridge B: He sees you when you're sleeping...
  { freq: NOTE.C6, beats: 1 },
  { freq: NOTE.D6, beats: 1 },
  { freq: NOTE.C6, beats: 1 },
  { freq: NOTE.B5, beats: 1 },
  { freq: NOTE.A5, beats: 2 },
  { freq: NOTE.A5, beats: 2 },
  // He knows when you're awake
  { freq: NOTE.C6, beats: 1 },
  { freq: NOTE.D6, beats: 1 },
  { freq: NOTE.C6, beats: 1 },
  { freq: NOTE.B5, beats: 1 },
  { freq: NOTE.A5, beats: 2 },
  { freq: NOTE.G5, beats: 2 },
  // He knows if you've been bad or good
  { freq: NOTE.D6, beats: 1 },
  { freq: NOTE.E6, beats: 1 },
  { freq: NOTE.D6, beats: 1 },
  { freq: NOTE.C6, beats: 1 },
  { freq: NOTE.B5, beats: 1 },
  { freq: NOTE.A5, beats: 1 },
  { freq: NOTE.G5, beats: 2 },
  // So be good for goodness sake!
  { freq: NOTE.A5, beats: 1 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.F5, beats: 1 },
  { freq: NOTE.E5, beats: 1 },
  { freq: NOTE.D5, beats: 2 },
  { freq: NOTE.G5, beats: 2 },

  // Verse A2: You better watch out...
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.E5, beats: 0.5 },
  { freq: NOTE.F5, beats: 0.5 },
  { freq: NOTE.G5, beats: 1.5 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.A5, beats: 0.5 },
  { freq: NOTE.B5, beats: 0.5 },
  { freq: NOTE.C6, beats: 1.5 },
  { freq: NOTE.C6, beats: 1 },
  { freq: NOTE.E5, beats: 0.5 },
  { freq: NOTE.F5, beats: 0.5 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.A5, beats: 0.5 },
  { freq: NOTE.G5, beats: 0.5 },
  { freq: NOTE.F5, beats: 0.5 },
  { freq: NOTE.F5, beats: 2 },
  // Santa Claus is coming to town!
  { freq: NOTE.E5, beats: 1 },
  { freq: NOTE.G5, beats: 1 },
  { freq: NOTE.C5, beats: 1 },
  { freq: NOTE.E5, beats: 1 },
  { freq: NOTE.D5, beats: 1 },
  { freq: NOTE.F5, beats: 1.5 },
  { freq: NOTE.B4, beats: 0.5 },
  { freq: NOTE.C5, beats: 3 },
  { freq: NOTE.REST, beats: 2 },
];

class ChristmasMusicPlayer {
  private ctx: AudioContext | null = null;
  private isPlaying = false;
  private timerId: number | null = null;
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playChime(freq: number, durationSec: number) {
    if (!this.ctx || freq <= 0) return;
    const now = this.ctx.currentTime;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.065, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + Math.max(0.32, durationSec * 1.1));

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.16, now);

    osc1.connect(gain);
    osc2.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + Math.max(0.38, durationSec * 1.2));
    osc2.stop(now + Math.max(0.38, durationSec * 1.2));
  }

  private scheduleNext = () => {
    if (!this.isPlaying) return;
    const step = SANTA_COMING_MELODY[this.stepIndex];
    const beatMs = 400;
    const durationMs = step.beats * beatMs;

    this.playChime(step.freq, durationMs / 1000);
    this.stepIndex = (this.stepIndex + 1) % SANTA_COMING_MELODY.length;
    this.timerId = window.setTimeout(this.scheduleNext, durationMs);
  };

  start(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.scheduleNext();
    return true;
  }

  stop(): void {
    this.isPlaying = false;
    if (this.timerId !== null) {
      window.clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    return this.start();
  }
}

export const christmasMusic = new ChristmasMusicPlayer();
