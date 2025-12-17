
class SoundManager {
    private audioContext: AudioContext | null = null;
    private bgmAudio: HTMLAudioElement | null = null;
    private isMuted: boolean = false;
    private currentTrack: string | null = null;
  
    // Músicas (Links diretos para arquivos MP3/OGG livres)
    private musicTracks: Record<string, string> = {
      menu: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/menu.ogg",
      stage: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/race1.ogg",
      boss: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/win.ogg",
      victory: "https://commondatastorage.googleapis.com/codeskulptor-demos/riceracer_assets/music/start.ogg"
    };
  
    constructor() {
      // Inicializa o contexto de áudio na primeira interação do usuário
      window.addEventListener('click', () => this.initContext(), { once: true });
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
      if (this.bgmAudio) {
        this.bgmAudio.muted = this.isMuted;
      }
      return this.isMuted;
    }

    public getMuteState() {
        return this.isMuted;
    }
  
    // --- MÚSICA DE FUNDO ---
    public playBGM(trackName: 'menu' | 'stage' | 'boss' | 'victory') {
      if (this.currentTrack === trackName) return; // Já está tocando
  
      // Parar música anterior
      if (this.bgmAudio) {
        this.bgmAudio.pause();
        this.bgmAudio = null;
      }
  
      const url = this.musicTracks[trackName];
      if (!url) return;
  
      this.bgmAudio = new Audio(url);
      this.bgmAudio.loop = trackName !== 'victory'; // Vitória não repete
      this.bgmAudio.volume = 0.4; // Volume ambiente mais baixo
      this.bgmAudio.muted = this.isMuted;
      
      this.bgmAudio.play().catch(e => console.log("Aguardando interação para tocar música"));
      this.currentTrack = trackName;
    }
  
    public stopBGM() {
      if (this.bgmAudio) {
        this.bgmAudio.pause();
        this.bgmAudio = null;
      }
      this.currentTrack = null;
    }
  
    // --- EFEITOS SONOROS (SINTETIZADOR) ---
    // Isso gera som puro matematicamente, sem precisar baixar arquivos mp3
  
    public playSFX(type: 'shoot' | 'jump' | 'explosion' | 'hit' | 'collect') {
      if (this.isMuted || !this.audioContext) return;
  
      const ctx = this.audioContext;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
  
      osc.connect(gain);
      gain.connect(ctx.destination);
  
      const now = ctx.currentTime;
  
      if (type === 'shoot') {
        // Laser: Onda triangular descendo pitch rapidamente
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.exponentialRampToValueAtTime(100, now + 0.1);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      } 
      else if (type === 'jump') {
        // Pulo: Onda quadrada subindo pitch
        osc.type = 'square';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.linearRampToValueAtTime(300, now + 0.1);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
      else if (type === 'explosion') {
        // Explosão: Ruído simulado (Onda dente de serra grave distorcida)
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(100, now);
        osc.frequency.exponentialRampToValueAtTime(10, now + 0.3);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
        osc.start(now);
        osc.stop(now + 0.3);
      }
      else if (type === 'hit') {
        // Dano: Tom baixo rápido
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(50, now + 0.1);
        gain.gain.setValueAtTime(0.5, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
      else if (type === 'collect') {
        // Coletar/Powerup: Tom agudo (Senoide)
        osc.type = 'sine';
        osc.frequency.setValueAtTime(600, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.1);
        gain.gain.setValueAtTime(0.3, now);
        gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
        osc.start(now);
        osc.stop(now + 0.1);
      }
    }
  }
  
  export const soundManager = new SoundManager();
