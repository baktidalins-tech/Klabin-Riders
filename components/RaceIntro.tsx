
import React, { useEffect, useRef, useState } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../constants';
import { soundManager } from '../SoundManager';

interface Props {
  onComplete: () => void;
}

// Configurações do Motor Pseudo-3D (Super Scaler)
const SEGMENT_LENGTH = 200;
const ROAD_WIDTH = 2000;
const FIELD_OF_VIEW = 100;
const CAMERA_HEIGHT = 1000;
const CAMERA_DEPTH = 1 / Math.tan((FIELD_OF_VIEW / 2) * Math.PI / 180);
const DRAW_DISTANCE = 120; 
const TRACK_LENGTH = 120000; 

const PLAYER_CAR_URL = "https://i.ibb.co/hF8GHNqV/image-removebg-preview-1.png";
const NPC_CAR_URLS = [
  "https://i.ibb.co/5x5RzYSc/Screenshot-13-removebg-preview.png",
  "https://i.ibb.co/Vpphvvt6/image-removebg-preview.png"
];
const TREE_SPRITE_URL = "https://i.ibb.co/4gRGp2p8/image-removebg-preview-2.png";

interface Point {
  world: { x: number, y: number, z: number };
  screen: { x: number, y: number, w: number, scale: number };
}

interface Segment {
  index: number;
  p1: Point;
  p2: Point;
  curve: number;
  color: { road: string, grass: string, rumble: string, lane?: string };
  scenery?: { x: number, type: 'tree' | 'flower' | 'rock' | 'sign', text?: string };
}

interface Car {
  z: number;
  x: number;
  speed: number;
  spriteIndex: number;
  width: number;
}

const RaceIntro: React.FC<Props> = ({ onComplete }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showGoal, setShowGoal] = useState(true);
  const [finished, setFinished] = useState(false);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  
  const imagesRef = useRef<{ 
    player: HTMLImageElement | null, 
    npcs: HTMLImageElement[],
    tree: HTMLImageElement | null
  }>({
    player: null,
    npcs: [],
    tree: null
  });

  const stateRef = useRef({
    position: 0,
    playerX: 0,
    speed: 75, 
    segments: [] as Segment[],
    cars: [] as Car[],
    keys: { a: false, d: false },
    shake: 0,
    playerLean: 0,
    hillOffset: 0,
    collisionCooldown: 0
  });

  // Pré-carregamento de Imagens
  useEffect(() => {
    const loadImages = async () => {
      const pImg = new Image();
      pImg.src = PLAYER_CAR_URL;
      await new Promise(r => pImg.onload = r);
      imagesRef.current.player = pImg;

      const tImg = new Image();
      tImg.src = TREE_SPRITE_URL;
      await new Promise(r => tImg.onload = r);
      imagesRef.current.tree = tImg;

      for (const url of NPC_CAR_URLS) {
        const img = new Image();
        img.src = url;
        await new Promise(r => img.onload = r);
        imagesRef.current.npcs.push(img);
      }
      setImagesLoaded(true);
      soundManager.startEngineSound();
    };
    loadImages();

    return () => soundManager.stopEngineSound();
  }, []);

  // Inicializa a Pista e os Carros
  useEffect(() => {
    const segments: Segment[] = [];
    const totalSegments = (TRACK_LENGTH / SEGMENT_LENGTH);

    for (let i = 0; i < totalSegments + DRAW_DISTANCE; i++) {
      const isFinish = i * SEGMENT_LENGTH >= TRACK_LENGTH - 3000;
      const curve = i > 300 && i < 500 ? 1.5 : (i > 800 && i < 1100 ? -2.0 : 0);
      
      let scenery: Segment['scenery'] = undefined;
      
      // Colocar placas de distância em pontos específicos
      // 120,000 / 200 = 600 segmentos totais
      if (i === Math.floor(totalSegments * 0.2)) {
          scenery = { x: 1.5, type: 'sign', text: 'BONDINHO A 10 MINUTOS' };
      } else if (i === Math.floor(totalSegments * 0.5)) {
          scenery = { x: -1.5, type: 'sign', text: 'BONDINHO A 5 MINUTOS' };
      } else if (i === Math.floor(totalSegments * 0.85)) {
          scenery = { x: 1.5, type: 'sign', text: 'BONDINHO A 1 MINUTO' };
      } else if (Math.random() > 0.5) {
          scenery = { 
              x: Math.random() > 0.5 ? 1.6 + Math.random() * 2 : -1.6 - Math.random() * 2,
              type: Math.random() > 0.1 ? 'tree' : (['flower', 'rock', 'sign'][Math.floor(Math.random()*3)] as any)
          };
      }

      segments.push({
        index: i,
        p1: { world: { x: 0, y: 0, z: i * SEGMENT_LENGTH }, screen: { x: 0, y: 0, w: 0, scale: 0 } },
        p2: { world: { x: 0, y: 0, z: (i + 1) * SEGMENT_LENGTH }, screen: { x: 0, y: 0, w: 0, scale: 0 } },
        curve: curve,
        color: isFinish 
          ? { road: '#FFF', grass: '#1B5E20', rumble: '#000' }
          : { 
              road: i % 2 === 0 ? '#455A64' : '#37474F', 
              grass: i % 2 === 0 ? '#1B5E20' : '#2E7D32',
              rumble: i % 2 === 0 ? '#FFFFFF' : '#B71C1C',
              lane: i % 2 === 0 ? '#FFFFFF' : undefined
            },
        scenery: scenery
      });
    }
    stateRef.current.segments = segments;

    const cars: Car[] = [];
    for (let i = 0; i < 22; i++) {
      cars.push({
        z: 10000 + i * 5000 + Math.random() * 3000,
        x: (Math.random() - 0.5) * 1.6,
        speed: 40 + Math.random() * 10, 
        spriteIndex: Math.floor(Math.random() * NPC_CAR_URLS.length),
        width: 800 
      });
    }
    stateRef.current.cars = cars;

    const timer = setTimeout(() => setShowGoal(false), 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!imagesLoaded) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') stateRef.current.keys.a = true;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') stateRef.current.keys.d = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'KeyA' || e.code === 'ArrowLeft') stateRef.current.keys.a = false;
      if (e.code === 'KeyD' || e.code === 'ArrowRight') stateRef.current.keys.d = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationFrame: number;
    const ctx = canvasRef.current?.getContext('2d');

    const project = (p: Point, cameraX: number, cameraY: number, cameraZ: number) => {
      p.screen.scale = CAMERA_DEPTH / Math.max(1, (p.world.z - cameraZ));
      p.screen.x = Math.round((CANVAS_WIDTH / 2) + (p.screen.scale * (p.world.x - cameraX) * CANVAS_WIDTH / 2));
      p.screen.y = Math.round((CANVAS_HEIGHT / 2) + (p.screen.scale * CAMERA_HEIGHT * CANVAS_HEIGHT / 2));
      p.screen.w = Math.round(p.screen.scale * ROAD_WIDTH * CANVAS_WIDTH / 2);
    };

    const drawPolygon = (ctx: CanvasRenderingContext2D, x1: number, y1: number, w1: number, x2: number, y2: number, w2: number, color: string) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(x1 - w1, y1); ctx.lineTo(x2 - w2, y2); ctx.lineTo(x2 + w2, y2); ctx.lineTo(x1 + w1, y1);
      ctx.closePath(); ctx.fill();
    };

    const loop = () => {
      const s = stateRef.current;
      if (!ctx) return;

      if (s.collisionCooldown > 0) s.collisionCooldown--;
      
      s.position += s.speed;
      
      if (s.keys.a) {
        s.playerX -= 0.028;
        s.playerLean = Math.max(s.playerLean - 0.8, -15);
      } else if (s.keys.d) {
        s.playerX += 0.028;
        s.playerLean = Math.min(s.playerLean + 0.8, 15);
      } else {
        s.playerLean *= 0.92;
      }
      
      s.playerX = Math.max(-2.2, Math.min(2.2, s.playerX));
      s.hillOffset -= s.playerLean * 0.4;

      s.cars.forEach(car => {
        car.z += car.speed; 
        
        const distZ = Math.abs(car.z - s.position);
        if (distZ < 800) {
          const carWorldX = car.x * ROAD_WIDTH;
          const playerWorldX = s.playerX * ROAD_WIDTH;
          if (Math.abs(carWorldX - playerWorldX) < (car.width / 2 + 250)) {
            s.shake = 45;
            soundManager.playSFX('car_crash');
            s.position = 0;
            s.playerX = 0;
            s.speed = 75;
          }
        }
      });

      if (s.position >= TRACK_LENGTH && !finished) {
        setFinished(true);
        soundManager.stopEngineSound();
        setTimeout(onComplete, 3000);
      }

      const skyGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT / 2);
      skyGrad.addColorStop(0, '#020024'); skyGrad.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      ctx.fillStyle = '#082f49';
      for (let i = -3; i < 8; i++) {
        const mx = (i * 450 + s.hillOffset) % 1800;
        ctx.beginPath(); ctx.moveTo(mx - 350, CANVAS_HEIGHT / 2); ctx.lineTo(mx, 150); ctx.lineTo(mx + 350, CANVAS_HEIGHT / 2); ctx.fill();
      }

      const startPos = Math.floor(s.position / SEGMENT_LENGTH);
      let dx = 0; let curX = 0;

      for (let n = 0; n < DRAW_DISTANCE; n++) {
        const segment = s.segments[(startPos + n) % s.segments.length];
        if (!segment) continue;
        
        const cameraZ = s.position;
        const cameraX = s.playerX * ROAD_WIDTH;

        project(segment.p1, cameraX - curX, CAMERA_HEIGHT, cameraZ);
        project(segment.p2, cameraX - curX - segment.curve, CAMERA_HEIGHT, cameraZ);
        
        curX += dx; dx += segment.curve;
        if (segment.p1.world.z <= cameraZ) continue;

        const p1 = segment.p1.screen;
        const p2 = segment.p2.screen;
        if (p2.y >= p1.y) continue;

        ctx.fillStyle = segment.color.grass;
        ctx.fillRect(0, p2.y, CANVAS_WIDTH, p1.y - p2.y);

        const r1 = p1.w * 0.15; const r2 = p2.w * 0.15;
        drawPolygon(ctx, p1.x, p1.y, p1.w + r1, p2.x, p2.y, p2.w + r2, segment.color.rumble);
        drawPolygon(ctx, p1.x, p1.y, p1.w, p2.x, p2.y, p2.w, segment.color.road);

        if (segment.color.lane) {
            drawPolygon(ctx, p1.x, p1.y, p1.w * 0.04, p2.x, p2.y, p2.w * 0.04, segment.color.lane);
        }
      }

      const spritesToDraw = [];
      for (let n = DRAW_DISTANCE - 1; n > 0; n--) {
        const seg = s.segments[(startPos + n) % s.segments.length];
        if (seg && seg.scenery && seg.p1.screen.scale > 0) {
            spritesToDraw.push({ z: seg.p1.world.z, type: 'scenery', data: seg });
        }
      }

      s.cars.forEach(car => {
        if (car.z > s.position && car.z < s.position + DRAW_DISTANCE * SEGMENT_LENGTH) {
            spritesToDraw.push({ z: car.z, type: 'car', data: car });
        }
      });

      spritesToDraw.sort((a, b) => b.z - a.z).forEach(item => {
        if (item.type === 'scenery') {
            const seg = item.data as Segment;
            const sc = seg.scenery!;
            const scale = seg.p1.screen.scale;
            const destX = seg.p1.screen.x + (scale * (sc.x * ROAD_WIDTH) * CANVAS_WIDTH / 2);
            const size = scale * 4000 * (CANVAS_WIDTH / 2);
            
            ctx.save();
            ctx.translate(destX, seg.p1.screen.y);
            if (sc.type === 'tree') {
                const img = imagesRef.current.tree;
                if (img) {
                    const tw = size * 0.8;
                    const th = tw * (img.height / img.width);
                    ctx.drawImage(img, -tw/2, -th, tw, th);
                }
            } else if (sc.type === 'sign') {
                // Renderização da placa
                ctx.fillStyle = '#333'; ctx.fillRect(-4, -size*0.7, 8, size*0.7);
                
                const signW = size * (sc.text ? 1.4 : 0.6);
                const signH = size * 0.3;
                
                ctx.fillStyle = sc.text ? '#1e3a8a' : '#ef4444'; 
                ctx.fillRect(-signW/2, -size*0.7, signW, signH);
                ctx.strokeStyle = 'white'; ctx.lineWidth = 2; ctx.strokeRect(-signW/2, -size*0.7, signW, signH);
                
                if (sc.text) {
                    ctx.fillStyle = 'white';
                    ctx.font = `bold ${Math.floor(size*0.12)}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.fillText(sc.text, 0, -size*0.52);
                } else {
                    ctx.fillStyle = 'white'; ctx.font = `bold ${Math.floor(size*0.12)}px Arial`; ctx.textAlign='center'; ctx.fillText("KLABIN", 0, -size*0.55);
                }
            }
            ctx.restore();
        } else {
            const car = item.data as Car;
            const scale = CAMERA_DEPTH / Math.max(1, (car.z - s.position));
            const destX = (CANVAS_WIDTH / 2) + (scale * (car.x * ROAD_WIDTH - s.playerX * ROAD_WIDTH) * CANVAS_WIDTH / 2);
            const destY = (CANVAS_HEIGHT / 2) + (scale * CAMERA_HEIGHT * CANVAS_HEIGHT / 2);
            const img = imagesRef.current.npcs[car.spriteIndex];
            if (img) {
                const w = scale * 1100 * (CANVAS_WIDTH / 2);
                const h = w * (img.height / img.width);
                ctx.drawImage(img, destX - w/2, destY - h, w, h);
            }
        }
      });

      const pImg = imagesRef.current.player;
      ctx.save();
      if (s.shake > 0) {
        ctx.translate(Math.random() * s.shake - s.shake/2, Math.random() * s.shake - s.shake/2);
        s.shake *= 0.85;
      }
      
      const bounce = Math.sin(Date.now() / 50) * 2;
      ctx.translate(CANVAS_WIDTH / 2, CANVAS_HEIGHT - 60 + bounce);
      ctx.rotate(s.playerLean * Math.PI / 180 * 0.4);

      if (pImg) {
          const pw = 340;
          const ph = pw * (pImg.height / pImg.width);
          ctx.drawImage(pImg, -pw/2, -ph + 15, pw, ph);
      }
      ctx.restore();

      if (!finished) {
        animationFrame = requestAnimationFrame(loop);
      }
    };

    animationFrame = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrame);
    };
  }, [finished, onComplete, imagesLoaded]);

  if (!imagesLoaded) {
    return (
      <div className="absolute inset-0 bg-black flex items-center justify-center">
        <div className="text-4xl text-white font-[VT323] animate-pulse">TURBINANDO MOTORES...</div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center font-[VT323] overflow-hidden">
      <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT} 
        className="w-full h-full object-cover pixelated"
      />
      
      {showGoal && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <h2 className="text-8xl text-yellow-500 animate-[pulse_1s_infinite] drop-shadow-[0_8px_0_rgba(0,0,0,1)] text-center">
                VÁ PARA O BONDINHO!<br/>
                <span className="text-4xl text-white">IMPULSO DE 140 KM/H</span>
              </h2>
          </div>
      )}

      {finished && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/60">
              <h2 className="text-9xl text-green-500 animate-bounce drop-shadow-[0_10px_0_rgba(255,255,255,1)]">
                CHEGAMOS!
              </h2>
          </div>
      )}

      <div className="absolute top-10 left-10 text-white text-3xl flex flex-col gap-2">
          <div className="bg-black/50 p-2 border-l-4 border-red-500 shadow-lg">
             DISTÂNCIA: <span className="text-yellow-400">{(stateRef.current.position / 1000).toFixed(1)} / {(TRACK_LENGTH / 1000).toFixed(0)} KM</span>
          </div>
      </div>

      <div className="absolute bottom-10 right-10 flex gap-4">
          <div className="bg-black/90 p-4 border-l-8 border-red-600 rounded-sm shadow-2xl">
            <div className="text-gray-400 text-xs">VELOCÍMETRO</div>
            <div className="text-5xl text-white font-mono tracking-tighter">140 <span className="text-xl text-red-500">KM/H</span></div>
          </div>
      </div>

      <style>{`
        .pixelated { image-rendering: pixelated; }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
      `}</style>
    </div>
  );
};

export default RaceIntro;
