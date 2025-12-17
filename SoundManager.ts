
class SoundManager {
    private audioContext: AudioContext | null = null;
    private bgmAudio: HTMLAudioElement | null = null;
    private engineSource: AudioBufferSourceNode | null = null;
    private engineGain: GainNode | null = null;
    private isMuted: boolean = false;
    private currentTrack: string | null = null;
  
    private musicTracks: Record<string, string> = {
      menu: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/menu.ogg",
      stage: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/race1.ogg",
      boss: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/win.ogg",
      victory: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/start.ogg"
    };

    // Links diretos via Dropbox (dl=1)
    private externalSFX: Record<string, string> = {
      stage1_fart: "https://www.dropbox.com/scl/fi/sgokan0v6vplf4njrbvwx/peido-seco.mp3?rlkey=gdsqxnl6x6ja4ypp0xh2z8rlf&st=lieiza8x&dl=1",
      stage2_rooster: "https://www.dropbox.com/scl/fi/grp87sn84igp4a0cnshtr/galinhas.mp3?rlkey=pmxc5f8ud27m0u43pkyuzcvwx&st=a4bk345w&dl=1",
      stage3_glass: "https://www.dropbox.com/scl/fi/kyxwtk9e5hz5x4ymz9iul/glass-breaking-sound-effect-240679.mp3?rlkey=bgm8wzbl5250fo3gna4ydela9&st=eatj95yc&dl=1",
      boss3_lighter: "https://www.dropbox.com/scl/fi/7qq3z0aj53sc38dpzldnb/cigarette-cracklings-lighter-smoke-6693.mp3?rlkey=1tlk7ygz9hnx1o6osbr6xbfng&st=mj7tpb7g&dl=1"
    };
  
    constructor() {
      window.addEventListener('mousedown', () => this.initContext(), { once: true });
      window.addEventListener('keydown', () => this.initContext(), { once: true });
    }
  
    private initContext() {
      if (!this.audioContext) {
        this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (this.audioContext.state === 'suspended') {
        this.audioContext.resume();
      }
    }
  
    public toggleMute() {
      this.isMuted = !this.isMuted;
      if (this.bgmAudio) this.bgmAudio.muted = this.isMuted;
      if (this.engineGain) this.engineGain.gain.value = this.isMuted ? 0 : 0.15;
      return this.isMuted;
    }

    public playBGM(trackName: 'menu' | 'stage' | 'boss' | 'victory') {
      if (this.currentTrack === trackName) return; 
      if (this.bgmAudio) { this.bgmAudio.pause(); this.bgmAudio = null; }
      const url = this.musicTracks[trackName];
      if (!url) return;
      this.bgmAudio = new Audio(url);
      this.bgmAudio.loop = trackName !== 'victory'; 
      this.bgmAudio.volume = 0.4; 
      this.bgmAudio.muted = this.isMuted;
      this.bgmAudio.play().catch(() => {});
      this.currentTrack = trackName;
    }
  
    public stopBGM() {
      if (this.bgmAudio) { this.bgmAudio.pause(); this.bgmAudio = null; }
      this.currentTrack = null;
    }

    public startEngineSound() {
      if (!this.audioContext || this.engineSource) return;
      const ctx = this.audioContext;
      const bufferSize = 2 * ctx.sampleRate;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.sin(i * 0.05) * 0.5 + (Math.random() * 2 - 1) * 0.2) * Math.exp(-0.0001 * i);
      }
      this.engineSource = ctx.createBufferSource();
      this.engineSource.buffer = buffer;
      this.engineSource.loop = true;
      this.engineGain = ctx.createGain();
      this.engineGain.gain.value = this.isMuted ? 0 : 0.15;
      this.engineSource.connect(this.engineGain);
      this.engineGain.connect(ctx.destination);
      this.engineSource.start(0);
    }

    public stopEngineSound() {
      if (this.engineSource) {
        this.engineSource.stop();
        this.engineSource = null;
        this.engineGain = null;
      }
    }
  
    public playSFX(type: string) {
      if (this.isMuted || !this.audioContext) return;
      
      // Prioridade para os sons externos
      if (this.externalSFX[type]) {
          const audio = new Audio(this.externalSFX[type]);
          audio.volume = type === 'boss3_lighter' ? 1.0 : 0.7; // Mais volume para o boss
          audio.play().catch(e => console.error(`Falha ao tocar SFX: ${type}`, e));
          return;
      }

      const ctx = this.audioContext;
      const now = ctx.currentTime;
  
      // Sons sintetizados originais
      if (type === 'shoot') {
        const noise = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.12, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 1500);
        noise.buffer = buffer;
        const noiseGain = ctx.createGain();
        noiseGain.gain.setValueAtTime(0.6, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        noise.connect(noiseGain); noiseGain.connect(ctx.destination);
        noise.start(now);
      } 
      else if (type === 'car_crash') {
        const noise = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
        const d = buffer.getChannelData(0);
        for(let i=0; i<d.length; i++) d[i] = (Math.random()*2-1) * Math.exp(-i/4000);
        noise.buffer = buffer;
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(1.0, now);
        nGain.gain.exponentialRampToValueAtTime(0.01, now + 0.8);
        noise.connect(nGain); nGain.connect(ctx.destination);
        noise.start(now);
      }
      else if (type === 'cannon') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(50, now);
        osc.frequency.exponentialRampToValueAtTime(10, now + 0.6);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(1.0, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.6);
      }
      else if (type === 'headshot') {
        const ding = ctx.createOscillator();
        ding.type = 'sine';
        ding.frequency.setValueAtTime(1500, now);
        const dingGain = ctx.createGain();
        dingGain.gain.setValueAtTime(0.3, now);
        dingGain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
        ding.connect(dingGain); dingGain.connect(ctx.destination);
        ding.start(now); ding.stop(now + 0.4);
      }
      else if (type === 'hit') {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.05);
      }
      else if (type === 'jump') {
        const osc = ctx.createOscillator();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.1);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(now); osc.stop(now + 0.1);
      }
      else if (type === 'explosion') {
        const noise = ctx.createBufferSource();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / 5000);
        noise.buffer = buffer;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.8, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
        noise.connect(gain); gain.connect(ctx.destination);
        noise.start(now);
      }
      else if (type === 'collect') {
          const osc = ctx.createOscillator();
          osc.frequency.setValueAtTime(800, now);
          osc.frequency.exponentialRampToValueAtTime(1200, now + 0.1);
          const gain = ctx.createGain();
          gain.gain.setValueAtTime(0.3, now);
          gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
          osc.connect(gain); gain.connect(ctx.destination);
          osc.start(now); osc.stop(now + 0.1);
      }
    }
  }
  
  export const soundManager = new SoundManager();
