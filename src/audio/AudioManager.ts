import { AudioSettings } from '../systems/SaveSystem';

type MusicMode = 'none' | 'menu' | 'intro' | 'explore' | 'restoration';

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private settings: AudioSettings = {
    masterMuted: false,
    musicVolume: 0.45,
    sfxVolume: 0.65,
  };

  private currentMode: MusicMode = 'none';
  private ambientNodes: AudioNode[] = [];
  private chordTimer: number | null = null;
  private lastFootstepTime = 0;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applySettings(this.settings);
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  public applySettings(next: AudioSettings): void {
    this.settings = { ...next };
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(next.masterMuted ? 0 : 1, now, 0.05);
    this.musicGain.gain.setTargetAtTime(next.musicVolume, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(next.sfxVolume, now, 0.05);
  }

  public setMusicMode(mode: MusicMode): void {
    if (this.currentMode === mode) return;
    this.stopAmbient();
    this.currentMode = mode;
    if (mode === 'none') return;
    this.unlock();
    if (!this.ctx || !this.musicGain) return;

    this.startAmbientLayer(mode);
  }

  private stopAmbient(): void {
    if (this.chordTimer !== null) {
      window.clearInterval(this.chordTimer);
      this.chordTimer = null;
    }
    for (const node of this.ambientNodes) {
      try {
        if ('stop' in node && typeof (node as OscillatorNode).stop === 'function') {
          (node as OscillatorNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }
    this.ambientNodes = [];
  }

  private startAmbientLayer(mode: Exclude<MusicMode, 'none'>): void {
    if (!this.ctx || !this.musicGain) return;
    const ctx = this.ctx;

    // 1. Subtle filtered atmospheric wind / server hum noise
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = mode === 'restoration' ? 420 : 210;
    filter.Q.value = 1.4;

    const windGain = ctx.createGain();
    windGain.gain.value = mode === 'explore' ? 0.25 : 0.16;

    noiseSrc.connect(filter);
    filter.connect(windGain);
    windGain.connect(this.musicGain);
    noiseSrc.start();
    this.ambientNodes.push(noiseSrc, filter, windGain);

    // 2. Low digital hum drone
    const drone = ctx.createOscillator();
    drone.type = 'sine';
    drone.frequency.value = mode === 'restoration' ? 110 : 55;
    const droneGain = ctx.createGain();
    droneGain.gain.value = 0.12;
    drone.connect(droneGain);
    droneGain.connect(this.musicGain);
    drone.start();
    this.ambientNodes.push(drone, droneGain);

    // 3. Evolving harmonic pad chords
    const chordSets: Record<Exclude<MusicMode, 'none'>, number[][]> = {
      menu: [
        [220, 261.63, 329.63, 440],
        [196, 246.94, 293.66, 392],
      ],
      intro: [
        [146.83, 220, 261.63],
        [130.81, 196, 246.94],
      ],
      explore: [
        [164.81, 246.94, 329.63],
        [146.83, 220, 293.66],
        [130.81, 196, 261.63],
      ],
      restoration: [
        [261.63, 329.63, 392, 523.25],
        [293.66, 369.99, 440, 587.33],
        [329.63, 392, 493.88, 659.25],
      ],
    };

    const chords = chordSets[mode];
    let chordIdx = 0;

    const triggerPad = () => {
      if (!this.ctx || !this.musicGain || this.currentMode !== mode) return;
      const now = this.ctx.currentTime;
      const notes = chords[chordIdx % chords.length];
      chordIdx += 1;
      for (const freq of notes) {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = mode === 'restoration' ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(mode === 'restoration' ? 0.065 : 0.035, now + 1.4);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 5.6);

        osc.connect(gain);
        gain.connect(this.musicGain);
        osc.start(now);
        osc.stop(now + 5.8);
      }
    };

    triggerPad();
    this.chordTimer = window.setInterval(triggerPad, 5500);
  }

  public playFootstep(running: boolean): void {
    const nowMs = performance.now();
    const interval = running ? 280 : 460;
    if (nowMs - this.lastFootstepTime < interval) return;
    this.lastFootstepTime = nowMs;

    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = running ? 115 + Math.random() * 25 : 88 + Math.random() * 18;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.08);

    gain.gain.setValueAtTime(running ? 0.14 : 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.1);
  }

  public playSfx(
    type:
      | 'interact'
      | 'terminal'
      | 'door'
      | 'relic'
      | 'puzzle_success'
      | 'puzzle_fail'
      | 'investigation'
      | 'timeline'
      | 'truth_engine'
      | 'restore'
      | 'glitch'
  ): void {
    this.unlock();
    if (!this.ctx || !this.sfxGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const playTone = (
      freq: number,
      duration: number,
      delay = 0,
      wave: OscillatorType = 'sine',
      peak = 0.18,
      endFreq?: number
    ) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + delay);
      if (endFreq) {
        osc.frequency.exponentialRampToValueAtTime(endFreq, now + delay + duration);
      }
      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(peak, now + delay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + duration);
      osc.connect(gain);
      gain.connect(this.sfxGain!);
      osc.start(now + delay);
      osc.stop(now + delay + duration + 0.02);
    };

    switch (type) {
      case 'interact':
        playTone(580, 0.12, 0, 'sine', 0.14, 760);
        break;
      case 'terminal':
        playTone(440, 0.09, 0, 'triangle', 0.14);
        playTone(660, 0.14, 0.07, 'sine', 0.14);
        break;
      case 'door':
        playTone(140, 0.35, 0, 'sawtooth', 0.08, 70);
        playTone(320, 0.28, 0.05, 'sine', 0.09, 480);
        break;
      case 'relic':
        playTone(523.25, 0.28, 0, 'sine', 0.16);
        playTone(659.25, 0.28, 0.1, 'sine', 0.16);
        playTone(783.99, 0.35, 0.2, 'sine', 0.18);
        playTone(1046.5, 0.55, 0.32, 'triangle', 0.18);
        break;
      case 'puzzle_success':
        playTone(440, 0.18, 0, 'triangle', 0.16);
        playTone(554.37, 0.18, 0.09, 'triangle', 0.16);
        playTone(659.25, 0.35, 0.18, 'sine', 0.18);
        break;
      case 'puzzle_fail':
        playTone(185, 0.18, 0, 'sawtooth', 0.12, 130);
        playTone(145, 0.22, 0.12, 'sawtooth', 0.12, 95);
        break;
      case 'investigation':
        playTone(392, 0.24, 0, 'sine', 0.14);
        playTone(493.88, 0.28, 0.1, 'sine', 0.14);
        playTone(587.33, 0.42, 0.22, 'triangle', 0.16);
        break;
      case 'timeline':
        playTone(329.63, 0.2, 0, 'triangle', 0.14);
        playTone(440, 0.2, 0.1, 'triangle', 0.14);
        playTone(523.25, 0.25, 0.2, 'triangle', 0.15);
        playTone(659.25, 0.45, 0.3, 'sine', 0.17);
        break;
      case 'truth_engine':
        playTone(110, 0.6, 0, 'sine', 0.18, 220);
        playTone(330, 0.5, 0.15, 'triangle', 0.12, 440);
        break;
      case 'restore':
        playTone(261.63, 0.8, 0, 'triangle', 0.18);
        playTone(329.63, 0.8, 0.15, 'sine', 0.16);
        playTone(392.0, 0.9, 0.3, 'sine', 0.16);
        playTone(523.25, 1.2, 0.45, 'triangle', 0.2);
        playTone(783.99, 1.4, 0.65, 'sine', 0.16);
        break;
      case 'glitch':
        playTone(960, 0.06, 0, 'square', 0.06, 210);
        break;
    }
  }
}

export const audioManager = new AudioManager();
