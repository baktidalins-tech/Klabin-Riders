
import { Bullet, CharacterConfig, Enemy, Entity, FloatingText, InputState, Particle, Player, WeaponType } from "../types";
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRAVITY, GROUND_LEVEL, FRICTION, STAGE_CONFIG } from "../constants";
import { checkCollision } from "../utils";
import { soundManager } from "../SoundManager";

export class GameLogic {
  player: Player;
  bullets: Bullet[] = [];
  enemies: Enemy[] = [];
  particles: Particle[] = [];
  floatingTexts: FloatingText[] = [];
  obstacles: Entity[] = []; 
  
  stageId: number = 1;
  cameraX: number = 0;
  score: number = 0;
  progress: number = 0; 
  bossSpawned: boolean = false;
  stageComplete: boolean = false;
  screenShake: number = 0;
  
  // Timers
  obstacleSpawnTimer: number = 0;
  bossMoveTimer: number = 0;

  constructor(charConfig: CharacterConfig, currentStage: number = 1, currentScore: number = 0) {
    this.stageId = currentStage;
    this.score = currentScore;
    
    // Player HP at 150
    this.player = {
      id: 0,
      x: 100,
      y: GROUND_LEVEL - 80, 
      width: 40,
      height: 80, 
      vx: 0,
      vy: 0,
      color: charConfig.bodyColor,
      hp: 150, 
      maxHp: 150,
      facingRight: true,
      isGrounded: true,
      isSliding: false,
      slideCooldown: 0,
      shootCooldown: 0,
      characterId: charConfig.id,
      markedForDeletion: false,
      invulnerableTime: 0
    };
  }

  spawnFloatingText(x: number, y: number, text: string, color: string) {
      this.floatingTexts.push({
          id: Math.random(),
          x, y,
          text, color,
          life: 60,
          vy: -1
      });
  }

  spawnEnemy(type: 'WALKER' | 'FLYER' | 'SHOOTER', xOffset: number) {
    // MANTIDO: Remove lógica de voadores. Converte FLYER em WALKER.
    if (type === 'FLYER') type = 'WALKER';
    
    // Balance: Shooters in Stage 2 shoot slower
    let attackCd = 150 + Math.random() * 100;
    if (this.stageId === 2 && type === 'SHOOTER') {
        attackCd = 250 + Math.random() * 100; // Slower in stage 2
    }

    this.enemies.push({
      id: Math.random(),
      x: this.cameraX + CANVAS_WIDTH + xOffset,
      y: GROUND_LEVEL - 60,
      width: 40,
      height: 60,
      vx: -1.2, 
      vy: 0,
      color: '#FF0000',
      hp: type === 'SHOOTER' ? 25 : 20,
      type: type,
      state: 'MOVE',
      attackCooldown: attackCd,
      markedForDeletion: false
    });
  }

  spawnBoss(stageId: number) {
    // SFX de alerta do Boss
    soundManager.playSFX('collect'); // Som de alerta

    const stageConfig = STAGE_CONFIG[stageId - 1];
    const bossName = stageConfig.bossName;
    
    let hp = 600;
    if (stageId === 2) hp = 1000;
    if (stageId === 3) hp = 1300; 

    this.enemies.push({
      id: 999,
      x: this.cameraX + CANVAS_WIDTH - 150,
      y: GROUND_LEVEL - 120,
      width: 80,
      height: 120,
      vx: 0,
      vy: 0,
      color: '#800080',
      hp: hp,
      type: 'BOSS',
      state: 'IDLE',
      attackCooldown: 120,
      bossName: bossName,
      markedForDeletion: false
    });
    this.bossSpawned = true;
    this.obstacleSpawnTimer = 300;
  }

  spawnObstacle(stageId: number) {
    const obstacleType = STAGE_CONFIG[stageId - 1].obstacleType;
    const size = 40;
    this.enemies.push({
       id: Math.random(),
       x: this.cameraX + CANVAS_WIDTH + 50,
       y: GROUND_LEVEL - size,
       width: size,
       height: size,
       vx: -4.0, 
       vy: 0,
       color: '#FFA000',
       hp: 999, 
       type: 'OBSTACLE',
       state: 'MOVE',
       attackCooldown: 0,
       obstacleType: obstacleType,
       markedForDeletion: false
    });
  }

  update(input: InputState, charConfig: CharacterConfig) {
    if (this.screenShake > 0) this.screenShake--;

    // --- Player Movement ---
    if (input.left) {
      this.player.vx -= charConfig.speed * 0.2;
      this.player.facingRight = false;
    }
    if (input.right) {
      this.player.vx += charConfig.speed * 0.2;
      this.player.facingRight = true;
    }

    // Slide logic
    if (input.down && charConfig.id === 'enzo' && this.player.isGrounded && this.player.slideCooldown <= 0) {
      this.player.isSliding = true;
      this.player.vx = this.player.facingRight ? 10 : -10;
      this.player.slideCooldown = 60;
      this.player.height = 40; // Adjusted for new height
      this.player.y = GROUND_LEVEL - 40;
      soundManager.playSFX('jump'); // Slide sound (similar to jump)
    } else if (!input.down && this.player.isSliding) {
      this.player.isSliding = false;
      this.player.height = 80;
      this.player.y = GROUND_LEVEL - 80;
    }

    if (this.player.slideCooldown > 0) this.player.slideCooldown--;

    // Jump
    if (input.jump && this.player.isGrounded) {
      this.player.vy = -16;
      this.player.isGrounded = false;
      soundManager.playSFX('jump');
      this.particles.push({
          id: Math.random(),
          x: this.player.x + this.player.width/2,
          y: this.player.y + this.player.height,
          vx: (Math.random() - 0.5) * 2,
          vy: -1,
          width: 4, height: 4, color: '#ccc',
          life: 20, markedForDeletion: false
      });
    }

    // Physics
    this.player.vx *= FRICTION;
    this.player.x += this.player.vx;
    this.player.vy += GRAVITY;
    this.player.y += this.player.vy;

    // Floor Collision
    if (this.player.y + this.player.height >= GROUND_LEVEL) {
      this.player.y = GROUND_LEVEL - this.player.height;
      this.player.vy = 0;
      this.player.isGrounded = true;
    }

    // Screen Boundaries
    if (this.player.x < this.cameraX) this.player.x = this.cameraX;
    if (this.player.x > this.cameraX + CANVAS_WIDTH * 0.4) {
      this.cameraX = this.player.x - CANVAS_WIDTH * 0.4;
    }

    // --- Shooting ---
    if (this.player.shootCooldown > 0) this.player.shootCooldown--;
    if (input.shoot && this.player.shootCooldown <= 0) {
      this.fireWeapon(input, charConfig);
      this.player.shootCooldown = charConfig.fireRate;
    }

    // --- Bullets Update ---
    this.bullets.forEach(b => {
      b.x += b.vx;
      b.y += b.vy;
      b.lifeTime--;
      if (b.lifeTime <= 0) b.markedForDeletion = true;
    });

    // --- Enemies Update ---
    const stageLen = STAGE_CONFIG[this.stageId - 1].length;
    
    // Spawning logic
    if (!this.bossSpawned && this.progress < stageLen) {
      const spawnChance = this.stageId === 2 ? 0.008 : 0.015; 
      if (Math.random() < spawnChance) { 
        // Apenas WALKER e SHOOTER, sem FLYER
        const types: ('WALKER'|'SHOOTER')[] = ['WALKER', 'SHOOTER'];
        this.spawnEnemy(types[Math.floor(Math.random() * types.length)], 0);
      }
    } else if (this.progress >= stageLen && !this.bossSpawned) {
      this.spawnBoss(this.stageId);
    }

    if (this.bossSpawned) {
        this.obstacleSpawnTimer--;
        if (this.obstacleSpawnTimer <= 0) {
            this.spawnObstacle(this.stageId);
            this.obstacleSpawnTimer = 250 - (this.stageId * 20) + Math.random() * 50;
        }
    }

    this.enemies.forEach(e => {
      if (e.type === 'BOSS') {
        this.updateBossAI(e);
      } else if (e.type === 'OBSTACLE') {
          e.x += e.vx; 
          if (e.x < this.cameraX - 100) e.markedForDeletion = true;
      } else {
        if (e.x > this.player.x + 150) {
          e.x += e.vx; 
        } else {
          if (e.type === 'SHOOTER' && e.attackCooldown <= 0) {
             const angle = Math.atan2(this.player.y - e.y, this.player.x - e.x);
             // Enemy Shoot Sound
             soundManager.playSFX('shoot'); 
             this.bullets.push({
               id: Math.random(),
               x: e.x, y: e.y + 20,
               width: 8, height: 8,
               vx: Math.cos(angle) * 3, vy: Math.sin(angle) * 3, 
               color: '#FF0000', damage: 8, owner: 'enemy', lifeTime: 150, markedForDeletion: false
             });
             e.attackCooldown = 180; 
          }
        }
        if (e.attackCooldown > 0) e.attackCooldown--;
      }
    });

    // --- Collisions ---
    this.bullets.filter(b => b.owner === 'player').forEach(b => {
      this.enemies.forEach(e => {
        if (e.type === 'OBSTACLE') return; 
        if (checkCollision(b, e)) {
          
          let damageDealt = b.damage;
          let isCritical = false;
          let isInstantKill = false;

          // HEADSHOT / CRITICAL LOGIC
          if (e.type === 'BOSS') {
              if (b.y < e.y + (e.height * 0.10)) {
                  damageDealt = b.damage * 1.06; 
                  isCritical = true;
                  this.spawnFloatingText(e.x, e.y - 10, "CRIT!", "#FF4500");
              }
          } else {
              if (b.y < e.y + (e.height * 0.15)) {
                  isInstantKill = true;
                  this.spawnFloatingText(e.x, e.y - 20, "HEADSHOT!", "#FFD700");
                  this.createExplosion(b.x, b.y, '#FFD700'); 
              }
          }
          
          if (isInstantKill) {
              e.hp = 0;
          } else {
              e.hp -= damageDealt;
              this.createExplosion(b.x, b.y, isCritical ? '#FF4500' : '#FFF');
          }

          b.markedForDeletion = true;
          soundManager.playSFX('hit');
          
          if (e.hp <= 0) {
             e.markedForDeletion = true;
             this.score += (e.type === 'BOSS' ? 5000 : 100);
             if (isInstantKill) this.score += 50; 
             soundManager.playSFX('explosion');

             if (e.type === 'BOSS') {
               this.stageComplete = true;
               this.enemies = []; 
               this.bullets = [];
             }
          }
        }
      });
    });

    if (this.player.invulnerableTime <= 0) {
      this.bullets.filter(b => b.owner === 'enemy').forEach(b => {
        if (checkCollision(b, this.player)) {
          this.damagePlayer(b.damage);
          b.markedForDeletion = true;
        }
      });
      
      this.enemies.forEach(e => {
        if (checkCollision(e, this.player)) {
           const isFalling = this.player.vy > 0;
           const playerBottom = this.player.y + this.player.height;
           const enemyTop = e.y;
           const tolerance = 30; 

           if (isFalling && (playerBottom - enemyTop < tolerance + this.player.height) && e.type !== 'BOSS') {
               this.player.vy = -14; 
               this.createExplosion(e.x, e.y, '#FFFF00');
               e.hp = 0; 
               e.markedForDeletion = true;
               this.score += 200;
               soundManager.playSFX('explosion');

               if (this.player.hp < this.player.maxHp) {
                   this.player.hp = Math.min(this.player.hp + 8, this.player.maxHp);
                   this.spawnFloatingText(this.player.x, this.player.y - 30, "+8 HP", "#00FF00");
                   soundManager.playSFX('collect');
               }

           } else {
               const dmg = e.type === 'OBSTACLE' ? 5 : 5; 
               this.damagePlayer(dmg);
           }
        }
      });
    } else {
      this.player.invulnerableTime--;
    }

    this.bullets = this.bullets.filter(b => !b.markedForDeletion);
    this.enemies = this.enemies.filter(e => !e.markedForDeletion);
    this.particles = this.particles.filter(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        return p.life > 0;
    });
    this.floatingTexts = this.floatingTexts.filter(t => {
        t.y += t.vy;
        t.life--;
        return t.life > 0;
    });

    this.progress = Math.max(this.progress, this.player.x);
  }

  damagePlayer(amount: number) {
    if (this.player.isSliding) return; 
    this.player.hp -= amount;
    this.player.invulnerableTime = 60;
    this.createExplosion(this.player.x, this.player.y, '#FF0000');
    this.screenShake = 15;
    soundManager.playSFX('hit');
  }

  // --- ARMA PADRONIZADA (ESTILO ENZO) ---
  fireWeapon(input: InputState, config: CharacterConfig) {
    const originX = this.player.x + (this.player.facingRight ? this.player.width : 0);
    const originY = this.player.y + 25; // Altura ajustada para o modelo 3D
    
    const targetX = input.mouseX + this.cameraX;
    const targetY = input.mouseY;
    
    const angle = Math.atan2(targetY - originY, targetX - originX);
    const speed = 15; // Rápida

    // SFX
    soundManager.playSFX('shoot');

    // Tiro único e preciso (Estilo Enzo)
    this.bullets.push({
        id: Math.random(),
        x: originX, y: originY,
        width: 10, height: 6,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        damage: config.damage, // Dano base do char
        owner: 'player',
        color: '#FFD700',
        lifeTime: 80,
        markedForDeletion: false
    });
  }

  updateBossAI(boss: Enemy) {
      this.bossMoveTimer++;

      const baseBossY = GROUND_LEVEL - 120;
      
      if (this.stageId === 1) { 
         boss.x = (this.cameraX + CANVAS_WIDTH - 150) + Math.sin(this.bossMoveTimer / 50) * 100;
      } else if (this.stageId === 2) { 
         if (boss.y >= baseBossY && Math.random() < 0.01) {
             boss.vy = -10;
         }
         boss.vy += 0.5; 
         boss.y += boss.vy;
         if (boss.y > baseBossY) {
             boss.y = baseBossY;
             boss.vy = 0;
         }
      } else { 
         boss.y = baseBossY + Math.sin(this.bossMoveTimer / 30) * 50;
         boss.x = (this.cameraX + CANVAS_WIDTH - 150) + Math.cos(this.bossMoveTimer / 40) * 50;
      }

      if (boss.state === 'IDLE') {
          let aggression = 0.015 + (this.stageId * 0.005);
          if (this.stageId === 3) aggression = 0.012; 

          if (Math.random() < aggression) boss.state = 'ATTACK';
      } else if (boss.state === 'ATTACK') {
          if (boss.attackCooldown <= 0) {
              
              const angle = Math.atan2((this.player.y + 20) - (boss.y + 30), this.player.x - boss.x);

              // Boss shoot sfx
              soundManager.playSFX('shoot');

              if (this.stageId === 1) { 
                 this.bullets.push({
                     id: Math.random(),
                     x: boss.x, y: boss.y + 20,
                     width: 25, height: 25,
                     vx: Math.cos(angle) * 4,
                     vy: Math.sin(angle) * 4,
                     damage: 10, owner: 'enemy', color: '#8D6E63', lifeTime: 200, markedForDeletion: false
                 });
              } else if (this.stageId === 2) { 
                   this.bullets.push({
                     id: Math.random(),
                     x: boss.x, y: boss.y + 40,
                     width: 40, height: 20, 
                     vx: Math.cos(angle) * 3.5,
                     vy: Math.sin(angle) * 3.5,
                     damage: 15, owner: 'enemy', color: '#000', lifeTime: 300, markedForDeletion: false
                 });
              } else { 
                   this.bullets.push({
                     id: Math.random(),
                     x: boss.x, y: boss.y + 20,
                     width: 20, height: 20,
                     vx: Math.cos(angle) * 3.5, 
                     vy: Math.sin(angle) * 3.5, 
                     damage: 10, 
                     owner: 'enemy', 
                     color: '#FF00FF', // NEW: Neon Purple color for visibility
                     lifeTime: 200, markedForDeletion: false
                   });
              }
              
              boss.attackCooldown = 180 - (this.stageId * 10);
              if (this.stageId === 3) boss.attackCooldown = 160;

              boss.state = 'IDLE';
          }
      }
      if (boss.attackCooldown > 0) boss.attackCooldown--;
  }

  createExplosion(x: number, y: number, color: string) {
      for(let i=0; i<8; i++) {
          this.particles.push({
              id: Math.random(),
              x, y,
              vx: (Math.random() - 0.5) * 6,
              vy: (Math.random() - 0.5) * 6,
              width: 4, height: 4,
              color: color,
              life: 25,
              markedForDeletion: false
          });
      }
  }
}
