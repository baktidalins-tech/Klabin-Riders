
import React, { useRef, useEffect, useState } from 'react';
import { GameLogic } from '../game/GameLogic';
import { CharacterConfig, GameState, InputState, Player, Entity } from '../types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, STAGE_CONFIG } from '../constants';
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

  // Music Logic
  useEffect(() => {
      soundManager.playBGM('stage');
      return () => {
          soundManager.stopBGM();
      };
  }, [stage]); // Restart music on stage change

  useEffect(() => {
    const loadAllImages = async () => {
        const loaded: Record<string, HTMLImageElement> = {};
        
        const loadImage = (key: string, url: string) => {
            return new Promise<void>((resolve) => {
                const img = new Image();
                img.crossOrigin = "Anonymous";
                img.onload = () => {
                    loaded[key] = img;
                    resolve();
                };
                img.onerror = () => {
                    console.warn(`Failed to load image: ${url}`);
                    resolve();
                };
                img.src = url;
            });
        };

        const promises: Promise<void>[] = [];

        // 1. CARREGAR O SPRITE ESPECÍFICO DO PERSONAGEM
        if (character && character.spriteUrl) {
            promises.push(loadImage('playerSprite', character.spriteUrl));
        }

        // Carregar Backgrounds e VILÕES de cada fase
        STAGE_CONFIG.forEach(stg => {
            if (stg.backgroundImageUrl) {
                promises.push(loadImage(`bg_${stg.id}`, stg.backgroundImageUrl));
            }
            // Carrega o sprite do vilão da fase (usado para Boss e Operários)
            if (stg.villainSpriteUrl) {
                promises.push(loadImage(`villain_${stg.id}`, stg.villainSpriteUrl));
            }
        });

        await Promise.all(promises);
        setImages(loaded);
    };

    loadAllImages();
  }, [character]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch(e.code) {
        case 'KeyA': case 'ArrowLeft': inputRef.current.left = true; break;
        case 'KeyD': case 'ArrowRight': inputRef.current.right = true; break;
        case 'KeyW': case 'ArrowUp': inputRef.current.up = true; break;
        case 'KeyS': case 'ArrowDown': inputRef.current.down = true; break;
        case 'Space': inputRef.current.jump = true; break;
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      switch(e.code) {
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

  // --- DRAWING HELPERS ---

  const drawSphere = (ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, highlightColor: string = "#FFF") => {
      const grad = ctx.createRadialGradient(x - r/3, y - r/3, r/4, x, y, r);
      grad.addColorStop(0, highlightColor);
      grad.addColorStop(0.3, color);
      grad.addColorStop(1, "rgba(0,0,0,0.5)"); // Shadow edge
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
  };

  const drawCylinder = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) => {
     const grad = ctx.createLinearGradient(x, y, x + w, y);
     grad.addColorStop(0, "#000");
     grad.addColorStop(0.2, color);
     grad.addColorStop(0.8, color);
     grad.addColorStop(1, "#000");
     ctx.fillStyle = grad;
     ctx.fillRect(x, y, w, h);
  };

  const drawShadow = (ctx: CanvasRenderingContext2D, x: number, y: number, w: number) => {
      ctx.save();
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.beginPath();
      ctx.ellipse(x + w/2, y, w/2, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
  };

  // --- DRAW PLAYER SINGLE SPRITE ---
  const drawPlayerSprite = (ctx: CanvasRenderingContext2D, p: Player, spriteImg: HTMLImageElement | undefined) => {
    const isMoving = Math.abs(p.vx) > 0.1;
    const bobY = isMoving && p.isGrounded ? Math.sin(Date.now() / 100) * 3 : 0;
    
    drawShadow(ctx, p.x, p.y + p.height, p.width);

    ctx.save();
    ctx.translate(p.x + p.width/2, p.y + p.height);
    ctx.translate(0, bobY); 

    if (!p.facingRight) {
        ctx.scale(-1, 1);
    }

    const spriteScale = 2.0; 
    const spriteW = p.width * spriteScale;
    let spriteH = p.height * spriteScale * 0.9;
    if (spriteImg) {
        const ratio = spriteImg.height / spriteImg.width;
        spriteH = spriteW * ratio;
    }

    const drawX = -spriteW / 2;
    const drawY = -spriteH + 5; 

    if (spriteImg) {
        ctx.drawImage(spriteImg, drawX, drawY, spriteW, spriteH);
    } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(drawX, -p.height, p.width, p.height);
    }

    ctx.restore();
  };

  // --- DRAW ENEMY SPRITE (VILLAIN) ---
  const drawVillainSprite = (ctx: CanvasRenderingContext2D, e: Entity, villainImg: HTMLImageElement | undefined, isBoss: boolean) => {
      const isMoving = Math.abs(e.vx) > 0.1;
      const bobY = isMoving ? Math.sin(Date.now() / 150) * 4 : 0;

      drawShadow(ctx, e.x, e.y + e.height, e.width);

      ctx.save();
      
      // Pivot na base (pés)
      ctx.translate(e.x + e.width/2, e.y + e.height);
      ctx.translate(0, bobY);

      // Inimigos geralmente olham para a esquerda (direção do player)
      // Se tiver lógica de direção no futuro, usar aqui. Por padrão, assumimos que a imagem olha pra esquerda ou espelhamos.
      // O Homem do Saco original parece olhar para a esquerda.
      
      const spriteScale = isBoss ? 1.0 : 1.5; // Ajuste de escala visual
      const spriteW = e.width * spriteScale;
      
      let spriteH = e.height * spriteScale;
      if (villainImg) {
         const ratio = villainImg.height / villainImg.width;
         spriteH = spriteW * ratio;
      }

      const drawX = -spriteW / 2;
      const drawY = -spriteH; 

      if (villainImg) {
          ctx.drawImage(villainImg, drawX, drawY, spriteW, spriteH);
      } else {
          // Fallback
          ctx.fillStyle = isBoss ? "#800080" : "#D84315";
          ctx.fillRect(drawX, -e.height, e.width, e.height);
      }
      
      ctx.restore();

      // HP Bar (Somente para Boss ou se quiser para todos)
      const enemy = e as any;
      if (isBoss) {
            // Boss HP drawn in main loop typically, but simple bar here:
      } else {
            // Worker HP
            ctx.fillStyle = 'red';
            ctx.fillRect(e.x, e.y - 10, e.width, 4);
            ctx.fillStyle = 'green';
            ctx.fillRect(e.x, e.y - 10, e.width * (enemy.hp / 20), 4);
      }
  };


  const drawRealBackground = (ctx: CanvasRenderingContext2D, img: HTMLImageElement, cameraX: number) => {
      const bgX = -(cameraX * 0.2) % CANVAS_WIDTH;
      ctx.drawImage(img, bgX, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.drawImage(img, bgX + CANVAS_WIDTH, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      if (bgX > 0) ctx.drawImage(img, bgX - CANVAS_WIDTH, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.fillRect(0,0, CANVAS_WIDTH, CANVAS_HEIGHT);
  };

  const drawRioTibagiElements = (ctx: CanvasRenderingContext2D, cameraX: number) => {
      ctx.strokeStyle = "#424242";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 100);
      ctx.lineTo(CANVAS_WIDTH, 120);
      ctx.stroke();

      const carX = (Date.now() / 10) % (CANVAS_WIDTH + 200) - 100;
      const carY = 110;
      
      ctx.strokeStyle = "#757575";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(carX + 40, carY);
      ctx.lineTo(carX + 40, carY + 40);
      ctx.stroke();

      ctx.fillStyle = "#D32F2F"; 
      ctx.fillRect(carX, carY + 40, 80, 50);
      ctx.fillStyle = "#B71C1C";
      ctx.beginPath();
      ctx.moveTo(carX + 80, carY + 40);
      ctx.lineTo(carX + 90, carY + 35);
      ctx.lineTo(carX + 90, carY + 85);
      ctx.lineTo(carX + 80, carY + 90);
      ctx.fill();
      ctx.fillStyle = "#E57373";
      ctx.beginPath();
      ctx.moveTo(carX, carY + 40);
      ctx.lineTo(carX + 10, carY + 35);
      ctx.lineTo(carX + 90, carY + 35);
      ctx.lineTo(carX + 80, carY + 40);
      ctx.fill();

      ctx.fillStyle = "#B3E5FC";
      ctx.fillRect(carX + 5, carY + 45, 20, 20);
      ctx.fillRect(carX + 30, carY + 45, 20, 20);
      ctx.fillRect(carX + 55, carY + 45, 20, 20);
  };

  const drawAraucaria = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      ctx.fillStyle = "#3E2723";
      ctx.fillRect(x, y - 120, 12, 120);
      ctx.fillStyle = "#1B5E20";
      for(let i=0; i<3; i++) {
          const layerY = y - 120 + (i*10);
          ctx.beginPath();
          ctx.ellipse(x + 6, layerY, 50 - (i*10), 10, 0, 0, Math.PI*2);
          ctx.fill();
      }
      ctx.beginPath();
      ctx.moveTo(x + 6, y - 125);
      ctx.lineTo(x + 6, y - 140);
      ctx.stroke();
  };

  const drawStatueHoracio = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      const concrete = "#9E9E9E";
      const darkConcrete = "#616161";
      drawCylinder(ctx, x - 30, y, 60, 20, concrete);
      
      ctx.fillStyle = concrete;
      ctx.fillRect(x - 20, y - 60, 15, 60); 
      ctx.fillRect(x + 5, y - 60, 15, 60); 
      
      ctx.beginPath();
      ctx.moveTo(x - 25, y - 60);
      ctx.lineTo(x + 25, y - 60);
      ctx.lineTo(x + 35, y - 110);
      ctx.lineTo(x - 35, y - 110);
      ctx.fill();

      ctx.fillStyle = darkConcrete;
      ctx.beginPath();
      ctx.moveTo(x - 35, y - 110);
      ctx.lineTo(x - 50, y - 80); 
      ctx.lineTo(x - 25, y - 70); 
      ctx.lineWidth = 10;
      ctx.strokeStyle = concrete;
      ctx.stroke();
      
      ctx.beginPath();
      ctx.moveTo(x + 35, y - 110);
      ctx.lineTo(x + 40, y - 60);
      ctx.stroke();

      ctx.fillStyle = concrete;
      ctx.fillRect(x - 10, y - 130, 20, 20);
  };

  const drawChickenCoop = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
      ctx.fillStyle = "#5D4037"; 
      ctx.fillRect(x, y - 100, 150, 100);
      ctx.fillStyle = "#8D6E63";
      ctx.beginPath();
      ctx.moveTo(x - 10, y - 100);
      ctx.lineTo(x + 75, y - 140);
      ctx.lineTo(x + 160, y - 100);
      ctx.fill();
      ctx.strokeStyle = "#BDBDBD";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for(let i=0; i<15; i++) {
          ctx.moveTo(x + i*10, y - 100);
          ctx.lineTo(x + i*10, y);
          ctx.moveTo(x, y - i*10);
          ctx.lineTo(x + 150, y - i*10);
      }
      ctx.stroke();
      const chickenColor = "#FFF";
      const combColor = "#D50000";
      for (let i = 0; i < 5; i++) {
          const cx = x + 20 + i * 25;
          const cy = y - 10;
          ctx.fillStyle = chickenColor;
          ctx.beginPath(); ctx.arc(cx, cy, 10, 0, Math.PI*2); ctx.fill();
          ctx.beginPath(); ctx.arc(cx + 8, cy - 8, 6, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = combColor;
          ctx.beginPath(); ctx.arc(cx + 8, cy - 13, 3, 0, Math.PI*2); ctx.fill();
          ctx.fillStyle = "orange";
          ctx.beginPath(); ctx.moveTo(cx + 12, cy - 8); ctx.lineTo(cx + 18, cy - 6); ctx.lineTo(cx + 12, cy - 4); ctx.fill();
      }
  };

  const drawKlabinLogo = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
      ctx.save();
      ctx.translate(x, y);
      const scale = size / 100;
      ctx.scale(scale, scale);
      
      ctx.fillStyle = "#FFF";
      ctx.shadowColor = "rgba(0,0,0,0.2)";
      ctx.shadowBlur = 5;
      
      ctx.beginPath();
      ctx.moveTo(20, 0);
      ctx.lineTo(80, 0);
      ctx.lineTo(60, 80); 
      ctx.lineTo(0, 80);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#2E7D32"; 
      ctx.beginPath();
      ctx.moveTo(30, 80);
      ctx.lineTo(40, 40);
      ctx.lineTo(20, 80);
      ctx.fill();
      
      ctx.fillStyle = "#FFF";
      ctx.font = "bold 20px Arial";
      ctx.fillText("Klabin", 10, 100);

      ctx.restore();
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
    
    ctx.imageSmoothingEnabled = false; // Pixel Art Look

    const drawBackgroundScenery = (ctx: CanvasRenderingContext2D, cameraX: number, stageId: number, bossSpawned: boolean) => {
      const config = STAGE_CONFIG[stageId - 1];
      const bgType = config.sceneryType;
      const bgX = -(cameraX * 0.3) % CANVAS_WIDTH;
      
      const bgImg = images[`bg_${stageId}`];
      if (bgImg) {
          drawRealBackground(ctx, bgImg, cameraX);
      } else {
          ctx.fillStyle = config.background;
          ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }

      if (bgType === 'RIO_TIBAGI') {
          drawRioTibagiElements(ctx, cameraX);
      } else if (bgType === 'PRACA_PINHEIROS') {
          for(let i = 0; i < 8; i++) {
              drawAraucaria(ctx, bgX + i * 200 + 50, 480);
              drawAraucaria(ctx, bgX + CANVAS_WIDTH + i * 200 + 50, 480);
          }
          const statueX = bgX + 600;
          if (statueX > -100 && statueX < CANVAS_WIDTH + 100) {
             drawStatueHoracio(ctx, statueX, 480);
          }
          const statueX2 = bgX + CANVAS_WIDTH + 600;
           if (statueX2 > -100 && statueX2 < CANVAS_WIDTH + 100) {
             drawStatueHoracio(ctx, statueX2, 480);
          }
          if (bossSpawned) {
              const coopX = (CANVAS_WIDTH - 200); 
              drawChickenCoop(ctx, coopX, 500);
          }
      } else if (bgType === 'FACTORY_KLABIN') {
          const logoX = bgX + 100;
          const logoX2 = bgX + 500;
          const logoX3 = bgX + 900;
          if (logoX > -200 && logoX < CANVAS_WIDTH) drawKlabinLogo(ctx, logoX, 200, 150);
          if (logoX2 > -200 && logoX2 < CANVAS_WIDTH) drawKlabinLogo(ctx, logoX2, 300, 100);
          if (logoX3 > -200 && logoX3 < CANVAS_WIDTH) drawKlabinLogo(ctx, logoX3, 150, 200);
      }
    };

    const loop = () => {
      if (!gameRef.current) return;
      const game = gameRef.current;
      game.update(inputRef.current, character);

      // Boss Music Trigger
      if (game.bossSpawned && soundManager) {
          // Checagem simples para não chamar play repetidamente todo frame de forma desnecessária,
          // embora o SoundManager lide com isso.
          soundManager.playBGM('boss');
      }

      if (game.player.hp <= 0) {
        onGameOver(game.score, false);
        return; 
      }
      if (game.stageComplete) {
        onStageClear(game.score);
        return;
      }

      // --- Drawing ---
      
      ctx.save();
      if (game.screenShake > 0) {
          ctx.translate(Math.random() * 5 - 2.5, Math.random() * 5 - 2.5);
      }
      
      ctx.fillStyle = "#000";
      ctx.fillRect(0,0,CANVAS_WIDTH, CANVAS_HEIGHT);

      drawBackgroundScenery(ctx, game.cameraX, game.stageId, game.bossSpawned);

      ctx.save();
      ctx.translate(-game.cameraX, 0);

      ctx.fillStyle = STAGE_CONFIG[game.stageId - 1].groundColor;
      ctx.fillRect(game.cameraX, 500, CANVAS_WIDTH, 100);

      const p = game.player;
      if (p.invulnerableTime % 10 < 5) { 
          drawPlayerSprite(ctx, p, images.playerSprite);
      }

      // Desenhar Inimigos
      // Recuperar a imagem do vilão desta fase
      const villainImg = images[`villain_${game.stageId}`];

      game.enemies.forEach(e => {
          if (e.type === 'BOSS') {
               drawVillainSprite(ctx, e, villainImg, true);
               
               // Boss Name/HP overlay (Extra visual por cima)
               ctx.fillStyle = 'red'; ctx.fillRect(e.x, e.y - 25, e.width, 8); 
               ctx.fillStyle = 'purple'; 
               const maxHp = 600 + ((game.stageId - 1) * 500); 
               const barFill = Math.max(0, e.hp / (game.stageId === 3 ? 1300 : (game.stageId === 2 ? 1000 : 600))); 
               ctx.fillRect(e.x, e.y - 25, e.width * barFill, 8); 
               ctx.lineWidth = 1; ctx.strokeStyle = '#000'; ctx.strokeRect(e.x, e.y - 25, e.width, 8); 
               ctx.fillStyle = '#FFF'; ctx.font = '16px "VT323"'; ctx.fillText(e.bossName || "BOSS", e.x, e.y - 30);

          } else if (e.type === 'OBSTACLE') {
              if (e.obstacleType === 'TRASH') {
                  drawCylinder(ctx, e.x, e.y + 10, e.width, 30, "#5D4037"); ctx.fillStyle = "#8D6E63"; ctx.beginPath(); ctx.ellipse(e.x, e.y + 25, 5, 15, 0, 0, Math.PI*2); ctx.fill();
              } else if (e.obstacleType === 'CHICKEN') {
                  drawSphere(ctx, e.x + 25, e.y + 25, 20, "#795548"); drawSphere(ctx, e.x + 45, e.y + 15, 10, "#795548"); 
              } else {
                  drawCylinder(ctx, e.x + 10, e.y, 20, 40, "rgba(100,255,100,0.8)"); ctx.fillStyle = "#FFF"; ctx.fillRect(e.x + 12, e.y + 15, 16, 10);
              }
          } else {
              // INIMIGOS COMUNS ("Operários")
              // Usam a mesma imagem do vilão, mas menor
              drawVillainSprite(ctx, e, villainImg, false);
          }
      });

      game.bullets.forEach(b => {
          ctx.fillStyle = b.color;
          ctx.shadowBlur = 5;
          ctx.shadowColor = b.color;
          if (b.owner === 'player') {
             ctx.fillRect(b.x, b.y, b.width, b.height);
          } else {
             ctx.beginPath();
             ctx.arc(b.x + b.width/2, b.y + b.height/2, b.width/2, 0, Math.PI*2);
             ctx.fill();
          }
          ctx.shadowBlur = 0;
      });

      game.particles.forEach(pt => {
          ctx.fillStyle = pt.color;
          ctx.fillRect(pt.x, pt.y, pt.width, pt.height);
      });

      game.floatingTexts.forEach(t => {
          ctx.fillStyle = t.color;
          ctx.font = 'bold 20px "VT323"';
          ctx.fillText(t.text, t.x, t.y);
          ctx.strokeStyle = '#000';
          ctx.lineWidth = 1;
          ctx.strokeText(t.text, t.x, t.y);
      });

      ctx.restore(); 

      if (game.screenShake > 0) {
          ctx.restore();
      }

      ctx.fillStyle = '#FFF';
      ctx.font = '24px "VT323"';
      ctx.fillText(`SCORE: ${game.score}`, 20, 30);
      ctx.fillText(`KLABIN - UNIDADE MONTE ALEGRE - SETOR: ${game.stageId} / 3`, 20, 60);

      const hpWidth = 200;
      ctx.fillStyle = '#212121';
      ctx.fillRect(20, CANVAS_HEIGHT - 40, hpWidth, 20);
      const hpRatio = Math.max(0, game.player.hp / 150); 
      ctx.fillStyle = hpRatio > 0.5 ? '#4CAF50' : (hpRatio > 0.2 ? '#FFC107' : '#F44336');
      ctx.fillRect(20, CANVAS_HEIGHT - 40, hpWidth * hpRatio, 20);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFF';
      ctx.strokeRect(20, CANVAS_HEIGHT - 40, hpWidth, 20);
      ctx.fillText("ENERGIA", 230, CANVAS_HEIGHT - 25);

      requestRef.current = requestAnimationFrame(loop);
    };

    requestRef.current = requestAnimationFrame(loop);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [gameState, character, stage, score, onGameOver, onStageClear, images]);

  return (
    <div className="relative">
        <canvas 
        ref={canvasRef} 
        width={CANVAS_WIDTH} 
        height={CANVAS_HEIGHT}
        className="w-full h-full max-w-[800px] max-h-[600px] bg-black shadow-2xl border-4 border-gray-700 rounded-lg cursor-crosshair"
        />
    </div>
  );
};

export default GameCanvas;
