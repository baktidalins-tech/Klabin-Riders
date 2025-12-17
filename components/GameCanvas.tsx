
import React, { useRef, useEffect, useState } from 'react';
import { GameLogic } from '../game/GameLogic';
import { CharacterConfig, GameState, InputState, Player, Enemy } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, STAGE_CONFIG, GROUND_LEVEL } from '../constants';
import { soundManager } from '../SoundManager';

interface Props {
  gameState: GameState;
  character: CharacterConfig | null;
  stage: number;
  score: number;
  onGameOver: (score: number, win: boolean) => void;
  onStageClear: (currentScore: number) => void;
}

const GameCanvas: React.FC<Props> = ({ gameState, character, stage, score, onGameOver, onStageClear }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameLogic | null>(null);
  const requestRef = useRef<number>(0);
  const [images, setImages] = useState<Record<string, HTMLImageElement>>({});

  const inputRef = useRef<InputState>({
    left: false, right: false, up: false, down: false, jump: false, shoot: false, slide: false, mouseX: 0, mouseY: 0
  });

  useEffect(() => {
    soundManager.playBGM('stage');
    return () => soundManager.stopBGM();
  }, [stage]);

  useEffect(() => {
    const loadAllImages = async () => {
      const loaded: Record<string, HTMLImageElement> = {};
      const loadImage = (key: string, url: string) => {
        return new Promise<void>((resolve) => {
          const img = new Image();
          img.crossOrigin = "Anonymous";
          img.onload = () => { loaded[key] = img; resolve(); };
          img.onerror = () => resolve();
          img.src = url;
        });
      };

      const promises: Promise<void>[] = [];
      if (character?.spriteUrl) promises.push(loadImage('playerSprite', character.spriteUrl));

      STAGE_CONFIG.forEach(stg => {
        if (stg.backgroundImageUrl) promises.push(loadImage(`bg_${stg.id}`, stg.backgroundImageUrl));
        if (stg.villainSpriteUrl) promises.push(loadImage(`villain_${stg.id}`, stg.villainSpriteUrl));
        if (stg.bossImageUrl) promises.push(loadImage(`boss_main_${stg.id}`, stg.bossImageUrl));
        if (stg.projectileImageUrl) promises.push(loadImage(`proj_${stg.id}`, stg.projectileImageUrl));
        if (stg.bossAttackSprites) {
          promises.push(loadImage(`boss_windup_${stg.id}`, stg.bossAttackSprites.windup));
          promises.push(loadImage(`boss_smash_${stg.id}`, stg.bossAttackSprites.smash));
        }
      });

      await Promise.all(promises);
      setImages(loaded);
    };
    loadAllImages();
  }, [character]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyA': case 'ArrowLeft': inputRef.current.left = true; break;
        case 'KeyD': case 'ArrowRight': inputRef.current.right = true; break;
        case 'KeyW': case 'ArrowUp': inputRef.current.up = true; break;
        case 'KeyS': case 'ArrowDown': inputRef.current.down = true; break;
        case 'Space': inputRef.current.jump = true; break;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      switch (e.code) {
        case 'KeyA': case 'ArrowLeft': inputRef.current.left = false; break;
        case 'KeyD': case 'ArrowRight': inputRef.current.right = false; break;
        case 'KeyW': case 'ArrowUp': inputRef.current.up = false; break;
        case 'KeyS': case 'ArrowDown': inputRef.current.down = false; break;
        case 'Space': inputRef.current.jump = false; break;
      }
    };
    const handleMouseMove = (e: MouseEvent) => {
      if (canvasRef.current) {
        const rect = canvasRef.current.getBoundingClientRect();
        const scaleX = canvasRef.current.width / rect.width;
        const scaleY = canvasRef.current.height / rect.height;
        inputRef.current.mouseX = (e.clientX - rect.left) * scaleX;
        inputRef.current.mouseY = (e.clientY - rect.top) * scaleY;
      }
    };
    const handleMouseDown = () => { inputRef.current.shoot = true; };
    const handleMouseUp = () => { inputRef.current.shoot = false; };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const drawUniversalSunsetRoad = (ctx: CanvasRenderingContext2D, cameraX: number, stageId: number) => {
      const yStart = 500;
      const palettes = {
          1: { grass: "#2E7D32", road: "#455A64", shoulder: "#90A4AE", line: "#FFFFFF" },
          2: { grass: "#388E3C", road: "#5D4037", shoulder: "#795548", line: "#FFD54F" },
          3: { grass: "#1B5E20", road: "#37474F", shoulder: "#546E7A", line: "#FBC02D" }
      };
      const p = palettes[stageId as 1 | 2 | 3] || palettes[2];

      ctx.fillStyle = p.grass; ctx.fillRect(0, yStart, CANVAS_WIDTH, 20);
      ctx.fillStyle = p.shoulder; ctx.fillRect(0, yStart + 20, CANVAS_WIDTH, 15);
      ctx.fillStyle = p.road; ctx.fillRect(0, yStart + 35, CANVAS_WIDTH, 45);

      ctx.strokeStyle = p.line;
      ctx.setLineDash([40, 40]);
      ctx.lineWidth = 4;
      const lineX = -(cameraX * 1.5) % 80;
      ctx.beginPath();
      ctx.moveTo(lineX, yStart + 57);
      ctx.lineTo(lineX + CANVAS_WIDTH + 80, yStart + 57);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = p.shoulder; ctx.fillRect(0, yStart + 80, CANVAS_WIDTH, 10);
      ctx.fillStyle = p.grass; ctx.fillRect(0, yStart + 90, CANVAS_WIDTH, 10);

      ctx.strokeStyle = "black"; ctx.lineWidth = 2;
      ctx.strokeRect(-1, yStart, CANVAS_WIDTH + 2, 20);
      ctx.strokeRect(-1, yStart + 20, CANVAS_WIDTH + 2, 15);
      ctx.strokeRect(-1, yStart + 35, CANVAS_WIDTH + 2, 45);
  };

  const drawRioTibagiBondinhos = (ctx: CanvasRenderingContext2D, cameraX: number, specialTimer: number, bossImg: HTMLImageElement | undefined) => {
    const time = Date.now();
    ctx.strokeStyle = "rgba(40,40,40,0.8)";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 100); ctx.lineTo(CANVAS_WIDTH, 110); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 130); ctx.lineTo(CANVAS_WIDTH, 140); ctx.stroke();

    for (let i = 0; i < 2; i++) {
        const speed = 0.05 + (i * 0.02);
        const bx = ((time * speed) + (i * 600)) % (CANVAS_WIDTH + 400) - 200;
        const by = 100 + (i * 30);
        const sway = Math.sin(time / 500 + i) * 5;

        ctx.save();
        ctx.translate(bx, by + sway);
        ctx.strokeStyle = "#444"; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(40, -10); ctx.lineTo(40, 20); ctx.stroke();
        
        ctx.fillStyle = i === 0 ? "#D32F2F" : "#1976D2";
        ctx.fillRect(0, 20, 80, 60);
        ctx.strokeRect(0, 20, 80, 60);

        ctx.fillStyle = "#B3E5FC";
        ctx.fillRect(10, 35, 25, 25); ctx.strokeRect(10, 35, 25, 25);
        ctx.fillStyle = "#111"; 
        ctx.fillRect(45, 35, 25, 25); ctx.strokeRect(45, 35, 25, 25);

        // CABEÇA INTEIRA DO BANDIDO NA JANELA
        if (specialTimer > 350 && bossImg) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(45, 35, 25, 25);
            ctx.clip();
            // Aumentado levemente para garantir que o rosto preencha bem a janela
            ctx.drawImage(bossImg, 42, 33, 31, 31); 
            ctx.restore();
        }
        ctx.restore();
    }
  };

  const drawPlayerSprite = (ctx: CanvasRenderingContext2D, p: Player, spriteImg: HTMLImageElement | undefined) => {
    const isMoving = Math.abs(p.vx) > 0.1;
    const bobY = isMoving && p.isGrounded ? Math.sin(Date.now() / 100) * 3 : 0;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(p.x + p.width/2, p.y + p.height, p.width/2.5, 4, 0, 0, Math.PI*2); ctx.fill();
    ctx.save();
    ctx.translate(p.x + p.width / 2, p.y + p.height);
    ctx.translate(0, bobY);
    if (!p.facingRight) ctx.scale(-1, 1);
    const sw = p.width * 2, sh = p.height * 2;
    if (spriteImg) ctx.drawImage(spriteImg, -sw/2, -sh + 5, sw, sh);
    else { ctx.fillStyle = p.color; ctx.fillRect(-p.width/2, -p.height, p.width, p.height); }
    ctx.restore();
  };

  const drawEnemySprite = (ctx: CanvasRenderingContext2D, e: Enemy, images: Record<string, HTMLImageElement>, stageId: number) => {
    const isBoss = e.type === 'BOSS';
    const isObstacle = e.type === 'OBSTACLE';
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.ellipse(e.x + e.width/2, e.y + e.height, e.width/2.5, 4, 0, 0, Math.PI*2); ctx.fill();
    ctx.save();
    if (isObstacle) {
        ctx.translate(e.x + e.width/2, e.y + e.height/2);
        ctx.rotate(e.angle || 0);
        const img = images[`proj_${stageId}`];
        if (img) ctx.drawImage(img, -e.width/2, -e.height/2, e.width, e.height);
        else { ctx.fillStyle = "orange"; ctx.fillRect(-e.width/2, -e.height/2, e.width, e.height); }
    } else {
        const img = isBoss ? images[`boss_main_${stageId}`] : images[`villain_${stageId}`];
        const bob = Math.sin(Date.now() / 150) * 3;
        ctx.translate(e.x + e.width/2, e.y + e.height + bob);
        const scale = isBoss ? 1.0 : 1.3;
        const sw = e.width * scale, sh = e.height * scale;
        if (img) ctx.drawImage(img, -sw/2, -sh, sw, sh);
        else { ctx.fillStyle = isBoss ? "purple" : "red"; ctx.fillRect(-e.width/2, -e.height, e.width, e.height); }
    }
    ctx.restore();
    if (!isBoss && !isObstacle) {
        ctx.fillStyle = 'red'; ctx.fillRect(e.x, e.y - 12, e.width, 4);
        ctx.fillStyle = 'green'; ctx.fillRect(e.x, e.y - 12, e.width * (e.hp / 20), 4);
    }
  };

  useEffect(() => {
    if (gameState !== GameState.PLAYING || !character) {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
      return;
    }
    if (!gameRef.current || gameRef.current.player.hp <= 0 || gameRef.current.stageId !== stage || gameRef.current.stageComplete) {
      gameRef.current = new GameLogic(character, stage, score);
    }
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;

    const loop = () => {
      if (!gameRef.current) return;
      const game = gameRef.current;
      game.update(inputRef.current, character);
      if (game.bossSpawned && soundManager) soundManager.playBGM('boss');
      if (game.player.hp <= 0) { onGameOver(game.score, false); return; }
      if (game.stageComplete) { onStageClear(game.score); return; }

      ctx.save();
      if (game.screenShake > 0) ctx.translate(Math.random() * 10 - 5, Math.random() * 10 - 5);
      ctx.fillStyle = "#000"; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      const bgImg = images[`bg_${game.stageId}`];
      if (bgImg) {
          if (game.stageId === 3) { 
              const bx = -(game.cameraX * 0.2) % CANVAS_WIDTH;
              ctx.drawImage(bgImg, bx, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
              ctx.drawImage(bgImg, bx + CANVAS_WIDTH, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          } else ctx.drawImage(bgImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }
      ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

      if (game.stageId === 1) drawRioTibagiBondinhos(ctx, game.cameraX, game.specialEnemyTimer, images[`boss_main_1`]);
      drawUniversalSunsetRoad(ctx, game.cameraX, game.stageId);

      ctx.save();
      ctx.translate(-game.cameraX, 0);
      if (game.player.invulnerableTime % 10 < 5) drawPlayerSprite(ctx, game.player, images.playerSprite);

      game.enemies.forEach(e => {
        drawEnemySprite(ctx, e, images, game.stageId);
        if (e.type === 'BOSS') {
          ctx.fillStyle = 'red'; ctx.fillRect(e.x, e.y - 35, e.width, 10);
          ctx.fillStyle = 'purple';
          const maxHp = game.stageId === 3 ? 1300 : (game.stageId === 2 ? 1000 : 600);
          ctx.fillRect(e.x, e.y - 35, e.width * (e.hp / maxHp), 10);
          ctx.strokeStyle = "white"; ctx.strokeRect(e.x, e.y - 35, e.width, 10);
        }
      });

      game.bullets.forEach(b => {
        ctx.save();
        ctx.translate(b.x + b.width/2, b.y + b.height/2);
        // Renderização para todos os tipos de balas de inimigos
        if (b.owner === 'enemy') {
            if (b.damage >= 25) { // Balas especiais/bondinho/boss
                ctx.rotate(Date.now() / 100);
                const img = images[`proj_${game.stageId}`] || images[`proj_1`];
                if (img) ctx.drawImage(img, -b.width/2, -b.height/2, b.width, b.height);
                else { ctx.fillStyle = "brown"; ctx.beginPath(); ctx.arc(0,0, b.width/2, 0, Math.PI*2); ctx.fill(); }
            } else { // Balas de operários comuns
                const img = images[`proj_${game.stageId}`];
                if (img) ctx.drawImage(img, -b.width/2, -b.height/2, b.width, b.height);
                else { ctx.fillStyle = "red"; ctx.fillRect(-b.width/2, -b.height/2, b.width, b.height); }
            }
        } else { // Balas do Player
            ctx.fillStyle = b.color; ctx.fillRect(-b.width/2, -b.height/2, b.width, b.height);
        }
        ctx.restore();
      });

      game.particles.forEach(pt => { ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, pt.width, pt.height); });
      game.floatingTexts.forEach(t => {
          ctx.fillStyle = t.color; ctx.font = 'bold 24px "VT323"'; ctx.textAlign = 'center'; ctx.fillText(t.text, t.x, t.y);
      });
      ctx.restore();
      if (game.screenShake > 0) ctx.restore();

      ctx.fillStyle = '#FFF'; ctx.font = '28px "VT323"'; ctx.fillText(`SCORE: ${game.score}`, 20, 40);
      const hpRatio = Math.max(0, game.player.hp / 150);
      ctx.fillStyle = '#222'; ctx.fillRect(20, CANVAS_HEIGHT - 40, 250, 24);
      ctx.fillStyle = hpRatio > 0.5 ? '#4CAF50' : (hpRatio > 0.2 ? '#FFC107' : '#F44336');
      ctx.fillRect(22, CANVAS_HEIGHT - 38, 246 * hpRatio, 20);
      ctx.strokeStyle = '#FFF'; ctx.lineWidth = 2; ctx.strokeRect(20, CANVAS_HEIGHT - 40, 250, 24);
      
      game.killFeed.forEach((msg, i) => {
        ctx.fillStyle = msg.color;
        ctx.font = '18px "VT323"';
        ctx.textAlign = 'right';
        const alpha = Math.min(1, msg.life / 30);
        ctx.globalAlpha = alpha;
        ctx.fillText(msg.text, CANVAS_WIDTH - 20, 30 + (i * 25));
        ctx.globalAlpha = 1;
      });
      
      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => { if (requestRef.current) cancelAnimationFrame(requestRef.current); };
  }, [gameState, character, stage, score, onGameOver, onStageClear, images]);

  return (
    <div className="relative">
      <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="w-full h-full max-w-[800px] max-h-[600px] bg-black shadow-2xl border-4 border-gray-700 rounded-lg cursor-crosshair" />
    </div>
  );
};

export default GameCanvas;
