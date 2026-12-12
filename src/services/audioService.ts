import { Language } from '../types/game';

class SoundAndVoiceService {
  private ctx: AudioContext | null = null;
  private volume = 0.75;
  private musicVolume = 0.45;
  private sfxVolume = 0.85;
  private voiceEnabled = true;
  private voiceSpeed = 0.96;
  private voiceTone: 'warm' | 'bright' | 'calm' = 'warm';
  private preferredVoiceURI = '';
  private musicTimer: number | null = null;
  private musicPlaying = false;
  private musicStep = 0;
  private muted = false;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private speechFallbackHandler: ((text: string, mutedReason: boolean) => void) | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const refresh = () => {
        try {
          this.cachedVoices = window.speechSynthesis.getVoices() || [];
        } catch {
          this.cachedVoices = [];
        }
      };
      refresh();
      try {
        window.speechSynthesis.addEventListener('voiceschanged', refresh);
      } catch {
        // Safari fallback
      }
    }
  }

  public setSpeechFallbackHandler(handler: ((text: string, mutedReason: boolean) => void) | null) {
    this.speechFallbackHandler = handler;
  }

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setConfig(
    volume: number,
    voiceEnabled: boolean,
    musicVolume = 0.45,
    sfxVolume = 0.85,
    voiceSpeed = 0.96,
    voiceTone: 'warm' | 'bright' | 'calm' = 'warm',
    preferredVoiceURI = '',
  ) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.musicVolume = Math.max(0, Math.min(1, musicVolume));
    this.sfxVolume = Math.max(0, Math.min(1, sfxVolume));
    this.voiceEnabled = voiceEnabled;
    this.voiceSpeed = Math.max(0.7, Math.min(1.3, voiceSpeed));
    this.voiceTone = voiceTone;
    this.preferredVoiceURI = preferredVoiceURI;
  }

  public getAvailableVoices(lang: Language): SpeechSynthesisVoice[] {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const list = window.speechSynthesis.getVoices() || this.cachedVoices;
    this.cachedVoices = list;
    const prefix = lang === 'kz' ? 'kk' : 'ru';
    const matching = list.filter((v) => v.lang.toLowerCase().startsWith(prefix));
    if (matching.length > 0) return matching;
    if (lang === 'kz') {
      return list.filter((v) => v.lang.toLowerCase().startsWith('ru'));
    }
    return list;
  }

  private selectBestVoice(lang: Language): SpeechSynthesisVoice | null {
    const candidates = this.getAvailableVoices(lang);
    if (candidates.length === 0) return null;
    if (this.preferredVoiceURI) {
      const exact = candidates.find((v) => v.voiceURI === this.preferredVoiceURI);
      if (exact) return exact;
    }
    const scoreVoice = (v: SpeechSynthesisVoice): number => {
      const n = `${v.name} ${v.voiceURI}`.toLowerCase();
      let score = 0;
      if (lang === 'kz' && v.lang.toLowerCase().startsWith('kk')) score += 40;
      if (lang === 'ru' && v.lang.toLowerCase().startsWith('ru')) score += 40;
      if (n.includes('natural') || n.includes('neural') || n.includes('online')) score += 35;
      if (n.includes('google') || n.includes('svetlana') || n.includes('milena') || n.includes('dmitry') || n.includes('elena') || n.includes('irina') || n.includes('yuri') || n.includes('katya') || n.includes('dariya')) {
        score += 24;
      }
      if (!v.localService) score += 8;
      if (n.includes('espeak') || n.includes('robot')) score -= 30;
      return score;
    };
    return [...candidates].sort((a, b) => scoreVoice(b) - scoreVoice(a))[0] ?? candidates[0];
  }

  private polishPronunciation(rawText: string, lang: Language): string {
    let cleaned = rawText
      .replace(/[\u{1F300}-\u{1FAFF}]/gu, '')
      .replace(/[★✨🐾🍓💬🪄🔨📷🗺️]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (lang === 'ru') {
      cleaned = cleaned
        .replace(/\bСалим\b/g, 'Сали́м')
        .replace(/\bСалима\b/g, 'Сали́ма')
        .replace(/\bСалиму\b/g, 'Сали́му')
        .replace(/\bСалимом\b/g, 'Сали́мом')
        .replace(/\bСафина\b/g, 'Сафи́на')
        .replace(/\bСафину\b/g, 'Сафи́ну')
        .replace(/\bСафиной\b/g, 'Сафи́ной')
        .replace(/\bСафине\b/g, 'Сафи́не');
    }
    return cleaned;
  }

  private getToneMultiplier(): { rateMul: number; pitchOffset: number } {
    if (this.voiceTone === 'bright') return { rateMul: 1.04, pitchOffset: 0.08 };
    if (this.voiceTone === 'calm') return { rateMul: 0.92, pitchOffset: -0.06 };
    return { rateMul: 0.98, pitchOffset: 0.03 };
  }

  public setSoundMuted(muted: boolean) {
    this.muted = muted;
    if (muted) {
      this.stopSpeaking();
      if (this.musicPlaying) {
        this.toggleWorldMusic(false);
      }
    }
  }

  public isSoundMuted(): boolean {
    return this.muted;
  }

  public playTone(
    freq: number,
    duration = 0.16,
    type: OscillatorType = 'sine',
    gainScale = 0.2,
    isMusic = false,
  ) {
    if (this.muted) return;
    const ctx = this.getContext();
    const channelVol = isMusic ? this.musicVolume : this.sfxVolume;
    const finalVol = this.volume * channelVol;
    if (!ctx || finalVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(finalVol * gainScale, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public toggleWorldMusic(enable?: boolean): boolean {
    const target = enable ?? !this.musicPlaying;
    if (!target) {
      this.musicPlaying = false;
      if (this.musicTimer !== null) {
        window.clearInterval(this.musicTimer);
        this.musicTimer = null;
      }
      return false;
    }
    if (this.muted) return false;
    if (this.musicPlaying) return true;
    this.musicPlaying = true;
    const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.0];
    this.musicTimer = window.setInterval(() => {
      if (!this.musicPlaying || this.muted) return;
      const note = melody[this.musicStep % melody.length];
      this.musicStep++;
      this.playTone(note, 0.38, 'sine', 0.08, true);
    }, 520);
    return true;
  }

  public isWorldMusicPlaying(): boolean {
    return this.musicPlaying;
  }

  public playClick() {
    this.playTone(523.25, 0.09, 'triangle', 0.16);
  }

  public playJump() {
    if (this.muted) return;
    const ctx = this.getContext();
    const finalVol = this.volume * this.sfxVolume;
    if (!ctx || finalVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(260, now);
    osc.frequency.exponentialRampToValueAtTime(540, now + 0.15);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(finalVol * 0.16, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);
    setTimeout(() => this.playTone(698.46, 0.1, 'triangle', 0.08), 55);
  }

  public playLand() {
    if (this.muted) return;
    const ctx = this.getContext();
    const finalVol = this.volume * this.sfxVolume;
    if (!ctx || finalVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(76, now + 0.1);
    gain.gain.setValueAtTime(finalVol * 0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  public playBlockPlace() {
    this.playTone(392.0, 0.08, 'triangle', 0.17);
    setTimeout(() => this.playTone(587.33, 0.11, 'sine', 0.15), 42);
  }

  public playBlockBreak() {
    this.playTone(210, 0.07, 'triangle', 0.18);
    setTimeout(() => this.playTone(138, 0.09, 'sine', 0.14), 38);
  }

  public playMiningHit() {
    this.playTone(320, 0.06, 'square', 0.11);
    setTimeout(() => this.playTone(460, 0.06, 'triangle', 0.09), 30);
  }

  public playCraftSuccess() {
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.16, 'triangle', 0.18), idx * 55);
    });
  }

  public playPortalMagic() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.24, 'sine', 0.17), idx * 60);
    });
  }

  public playCharacterChirp(kind: 'rex' | 'lumi' | 'pet') {
    if (kind === 'rex') {
      [293.66, 392.0, 523.25].forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.12, 'triangle', 0.15), idx * 65);
      });
    } else if (kind === 'lumi') {
      [783.99, 987.77, 1318.51].forEach((f, idx) => {
        setTimeout(() => this.playTone(f, 0.14, 'sine', 0.14), idx * 55);
      });
    } else {
      this.playTone(587.33, 0.1, 'sine', 0.15);
      setTimeout(() => this.playTone(783.99, 0.14, 'sine', 0.14), 85);
    }
  }

  public playDialogueBlip(pitchMultiplier = 1) {
    if (!this.voiceEnabled || this.muted) return;
    const base = 420 * Math.max(0.75, Math.min(1.4, pitchMultiplier));
    const jitter = (Math.random() - 0.5) * 35;
    this.playTone(base + jitter, 0.045, 'sine', 0.045);
  }

  public playWaterRipple() {
    [440, 587.33, 880].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.22, 'sine', 0.12), idx * 65);
    });
  }

  public playVehicleHorn() {
    this.playTone(330, 0.14, 'triangle', 0.2);
    setTimeout(() => this.playTone(415, 0.2, 'triangle', 0.2), 140);
  }

  public playPoliceSiren() {
    this.playTone(620, 0.16, 'triangle', 0.16);
    setTimeout(() => this.playTone(840, 0.18, 'triangle', 0.16), 165);
    setTimeout(() => this.playTone(620, 0.16, 'triangle', 0.14), 340);
  }

  public playDoorToggle(opened: boolean) {
    if (opened) {
      this.playTone(340, 0.1, 'triangle', 0.16);
      setTimeout(() => this.playTone(480, 0.12, 'sine', 0.15), 70);
    } else {
      this.playTone(440, 0.09, 'triangle', 0.15);
      setTimeout(() => this.playTone(280, 0.12, 'sine', 0.16), 75);
    }
  }

  public playCraneWinch() {
    this.playTone(210, 0.12, 'triangle', 0.14);
    setTimeout(() => this.playTone(290, 0.12, 'triangle', 0.13), 80);
  }

  public playEngineHum() {
    this.playTone(110, 0.18, 'triangle', 0.14);
    setTimeout(() => this.playTone(138, 0.22, 'sine', 0.12), 110);
  }

  public playHydraulicMove() {
    this.playTone(185, 0.12, 'sine', 0.13);
    setTimeout(() => this.playTone(245, 0.16, 'triangle', 0.12), 95);
  }

  public playSprayPaint() {
    [760, 920, 1080].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.08, 'sine', 0.08), idx * 42);
    });
  }

  public playRobotBeep() {
    [540, 720, 640].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.09, 'triangle', 0.13), idx * 65);
    });
  }

  public playHammerHit() {
    this.playTone(250, 0.07, 'square', 0.11);
    setTimeout(() => this.playTone(390, 0.08, 'triangle', 0.11), 35);
  }

  public playWaterPour() {
    [480, 560, 660, 740].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.12, 'sine', 0.11), idx * 55);
    });
  }

  public playHarvest() {
    [523.25, 659.25, 783.99].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.14, 'triangle', 0.17), idx * 55);
    });
  }

  public playFishingCast() {
    this.playTone(380, 0.12, 'sine', 0.14);
    setTimeout(() => this.playTone(540, 0.18, 'sine', 0.12), 110);
  }

  public playFishingBite() {
    this.playTone(880, 0.12, 'triangle', 0.2);
    setTimeout(() => this.playTone(1046.5, 0.14, 'triangle', 0.2), 110);
  }

  public playFishingCatch() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.18, 'sine', 0.19), idx * 60);
    });
  }

  public playFireworks() {
    [220, 440, 880, 1175, 1480].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.24, 'triangle', 0.14), idx * 75);
    });
  }

  public playStarReward() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.22, 'sine', 0.22), idx * 70);
    });
  }

  public playTransform() {
    if (this.muted) return;
    const ctx = this.getContext();
    if (!ctx || this.volume * this.sfxVolume <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.32);
    gain.gain.setValueAtTime(this.volume * this.sfxVolume * 0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playMagicSparkle() {
    [784, 988, 1175, 1319, 1568].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.18, 'triangle', 0.16), idx * 55);
    });
  }

  public playHappyPet() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.14, 'sine', 0.16), idx * 55);
    });
  }

  public playCheckpointPass() {
    [440, 554.37, 659.25, 880, 1174.66].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.18, 'triangle', 0.2), idx * 50);
    });
  }

  public playAnimalSound(animal: string) {
    if (animal === 'cat') {
      this.playTone(620, 0.18, 'sine', 0.18);
      setTimeout(() => this.playTone(760, 0.22, 'sine', 0.16), 140);
    } else if (animal === 'dog' || animal === 'puppy') {
      this.playTone(320, 0.12, 'triangle', 0.18);
      setTimeout(() => this.playTone(390, 0.14, 'triangle', 0.18), 120);
    } else if (animal === 'cow') {
      this.playTone(155, 0.4, 'triangle', 0.16);
    } else if (animal === 'dolphin') {
      [900, 1250, 980].forEach((f, i) => setTimeout(() => this.playTone(f, 0.1, 'sine', 0.16), i * 80));
    } else if (animal === 'dino') {
      this.playTone(210, 0.22, 'triangle', 0.2);
      setTimeout(() => this.playTone(280, 0.18, 'triangle', 0.16), 110);
    } else {
      this.playMagicSparkle();
    }
  }

  public playPianoNote(midiSemitoneOffset: number) {
    const freq = 261.63 * Math.pow(2, midiSemitoneOffset / 12);
    this.playTone(freq, 0.42, 'triangle', 0.28);
  }

  public playDrum(kind: 'kick' | 'snare' | 'hihat') {
    if (kind === 'kick') {
      this.playTone(95, 0.22, 'sine', 0.35);
    } else if (kind === 'snare') {
      this.playTone(230, 0.12, 'triangle', 0.24);
    } else {
      this.playTone(880, 0.06, 'triangle', 0.09);
    }
  }

  public playSonarPing() {
    this.playTone(1046.5, 0.34, 'sine', 0.14);
    setTimeout(() => this.playTone(1318.5, 0.28, 'sine', 0.08), 160);
  }

  public playUnderwaterBubble() {
    if (this.muted) return;
    const ctx = this.getContext();
    const finalVol = this.volume * this.sfxVolume;
    if (!ctx || finalVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const base = 320 + Math.random() * 140;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 2.1, now + 0.14);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(finalVol * 0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playOceanAmbienceStep() {
    if (this.muted) return;
    const ctx = this.getContext();
    const finalVol = this.volume * this.musicVolume;
    if (!ctx || finalVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(98, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.9);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(finalVol * 0.07, now + 0.35);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.95);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 1.0);
  }

  public playDinoRoar(heavy = false) {
    if (this.muted) return;
    const ctx = this.getContext();
    const finalVol = this.volume * this.sfxVolume;
    if (!ctx || finalVol <= 0.01) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    const startFreq = heavy ? 112 : 195;
    const endFreq = heavy ? 54 : 118;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.45);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(finalVol * 0.12, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.5);
  }

  public playTwigSnap() {
    this.playTone(420, 0.04, 'square', 0.07);
    setTimeout(() => this.playTone(260, 0.045, 'triangle', 0.06), 24);
  }

  public playFootstep(surface: 'grass' | 'sand' | 'stone' | 'water' = 'grass') {
    if (surface === 'water') {
      this.playTone(340 + Math.random() * 60, 0.06, 'sine', 0.045);
    } else if (surface === 'stone') {
      this.playTone(185 + Math.random() * 25, 0.04, 'triangle', 0.04);
    } else if (surface === 'sand') {
      this.playTone(110 + Math.random() * 18, 0.05, 'triangle', 0.032);
    } else {
      this.playTone(135 + Math.random() * 20, 0.045, 'sine', 0.035);
    }
  }

  public playConcretePour() {
    [130, 165, 195, 145].forEach((f, idx) => {
      setTimeout(() => this.playTone(f, 0.14, 'triangle', 0.13), idx * 70);
    });
  }

  public playCraneLift() {
    this.playTone(240, 0.16, 'triangle', 0.14);
    setTimeout(() => this.playTone(330, 0.18, 'sine', 0.13), 120);
  }

  public playFireHose() {
    this.playTone(540, 0.14, 'sine', 0.12);
    setTimeout(() => this.playTone(680, 0.16, 'sine', 0.1), 80);
  }

  public stopSpeaking() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  public speak(
    text: string,
    lang: Language,
    rate?: number,
    pitch = 1.08,
    onSpeakingChange?: (speaking: boolean) => void,
  ) {
    const cleanText = text.trim();
    if (!cleanText) return;
    const canSpeak =
      !this.muted &&
      this.voiceEnabled &&
      this.volume > 0.02 &&
      typeof window !== 'undefined' &&
      'speechSynthesis' in window;

    if (!canSpeak) {
      this.speechFallbackHandler?.(cleanText, true);
      onSpeakingChange?.(false);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const spoken = this.polishPronunciation(cleanText, lang);
      const utter = new SpeechSynthesisUtterance(spoken);
      const chosenVoice = this.selectBestVoice(lang);
      if (chosenVoice) {
        utter.voice = chosenVoice;
        utter.lang = chosenVoice.lang;
      } else {
        utter.lang = lang === 'kz' ? 'kk-KZ' : 'ru-RU';
      }
      const tone = this.getToneMultiplier();
      const targetRate = (rate ?? this.voiceSpeed) * tone.rateMul;
      utter.rate = Math.max(0.75, Math.min(1.28, targetRate));
      utter.pitch = Math.max(0.82, Math.min(1.38, pitch + tone.pitchOffset));
      utter.volume = this.volume;
      if (onSpeakingChange) {
        utter.onstart = () => onSpeakingChange(true);
        utter.onend = () => onSpeakingChange(false);
        utter.onerror = () => {
          onSpeakingChange(false);
          this.speechFallbackHandler?.(cleanText, false);
        };
      } else {
        utter.onerror = () => {
          this.speechFallbackHandler?.(cleanText, false);
        };
      }
      window.speechSynthesis.speak(utter);
    } catch {
      onSpeakingChange?.(false);
      this.speechFallbackHandler?.(cleanText, false);
    }
  }

  public testVoiceSample(lang: Language) {
    const sample =
      lang === 'kz'
        ? 'Сәлем! Салим мен Сафина сиқырлы әлемге саяхатқа дайын!'
        : 'Привет! Салим и Сафина приглашают тебя в добрый Волшебный Мир!';
    this.speak(sample, lang, this.voiceSpeed, 1.08);
  }

  public speakBilingual(ruWord: string, kzWord: string, primary: Language) {
    if (this.muted || !this.voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.playClick();
      this.speechFallbackHandler?.(primary === 'kz' ? `${kzWord} · ${ruWord}` : `${ruWord} · ${kzWord}`, true);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const tone = this.getToneMultiplier();
      const first = new SpeechSynthesisUtterance(this.polishPronunciation(primary === 'kz' ? kzWord : ruWord, primary));
      const firstVoice = this.selectBestVoice(primary);
      if (firstVoice) first.voice = firstVoice;
      first.lang = primary === 'kz' ? 'kk-KZ' : 'ru-RU';
      first.rate = Math.max(0.75, Math.min(1.2, 0.9 * tone.rateMul));
      first.pitch = 1.06 + tone.pitchOffset;
      first.volume = this.volume;

      const secondary: Language = primary === 'kz' ? 'ru' : 'kz';
      const second = new SpeechSynthesisUtterance(this.polishPronunciation(primary === 'kz' ? ruWord : kzWord, secondary));
      const secondVoice = this.selectBestVoice(secondary);
      if (secondVoice) second.voice = secondVoice;
      second.lang = secondary === 'kz' ? 'kk-KZ' : 'ru-RU';
      second.rate = Math.max(0.75, Math.min(1.2, 0.9 * tone.rateMul));
      second.pitch = 1.06 + tone.pitchOffset;
      second.volume = this.volume;

      window.speechSynthesis.speak(first);
      window.speechSynthesis.speak(second);
    } catch {
      this.playClick();
    }
  }
}

export const audioService = new SoundAndVoiceService();
