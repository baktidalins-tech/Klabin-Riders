
import { Bullet, CharacterConfig, Enemy, Entity, FloatingText, InputState, Particle, Player, WeaponType } from "../types";
import { CANVAS_WIDTH, CANVAS_HEIGHT, GRAVITY, GROUND_LEVEL, FRICTION, STAGE_CONFIG } from "../constants";
import { checkCollision } from "../utils";
import { soundManager } from "../SoundManager";

export interface KillFeedMessage {
  id: number;
  text: string;
  color: string;
  life: number;
}

export class GameLogic {
  player: Player;
  bullets: Bullet[] = [];
  enemies: Enemy[] = [];
  particles: Particle[] = [];
  floatingTexts: FloatingText[] = [];
  killFeed: KillFeedMessage[] = [];
  
  stageId: number = 1;
  cameraX: number = 0;
  score: number = 0;
  progress: number = 0; 
  bossSpawned: boolean = false;
  stageComplete: boolean = false;
  screenShake: number = 0;
  
  obstacleSpawnTimer: number = 0;
  bossMoveTimer: number = 0;
  specialEnemyTimer: number = 0; 

  constructor(charConfig: CharacterConfig, currentStage: number = 1, currentScore: number = 0) {
    this.stageId = currentStage;
    this.score = currentScore;
    
    this.player = {
      id: 0,
      x: 100, y: GROUND_LEVEL - 80, width: 40, height: 80, vx: 0, vy: 0,
      color: charConfig.bodyColor, hp: 150, maxHp: 150,
      facingRight: true, isGrounded: true, isSliding: false, slideCooldown: 0, shootCooldown: 0,
      characterId: charConfig.id, markedForDeletion: false, invulnerableTime: 0
    };
  }

  addToKillFeed(text: string, color: string = "#FFF") {
    this.killFeed.unshift({ id: Math.random(), text, color, life: 180 });
    if (this.killFeed.length > 5) this.killFeed.pop();
  }

  spawnFloatingText(x: number, y: number, text: string, color: string) {
    this.floatingTexts.push({ id: Math.random(), x, y, text, color, life: 60, vy: -1.2 });
  }

  createMuzzleFlash(x: number, y: number, dx: number, dy: number) {
    for (let i = 0; i < 5; i++) {
      this.particles.push({
        id: Math.random(), x, y, vx: dx * (2 + Math.random() * 3), vy: dy * (2 + Math.random() * 3) + (Math.random() - 0.5),
        width: 3, height: 3, color: '#FFFF00', life: 10, markedForDeletion: false
      });
    }
  }

  spawnEnemy(type: 'WALKER' | 'SHOOTER', xOffset: number) {
    let eWidth = 55, eHeight = 85; 
    if (this.stageId === 2) { eWidth = 85; eHeight = 85; }
    if (this.stageId === 3) { eWidth = 75; eHeight = 95; }

    this.enemies.push({
      id: Math.random(), x: this.cameraX + CANVAS_WIDTH + xOffset, y: GROUND_LEVEL - eHeight, width: eWidth, height: eHeight,
      vx: this.stageId === 1 ? -1.0 : -1.8, vy: 0, color: '#FF0000', hp: type === 'SHOOTER' ? 25 : 20, type: type, state: 'MOVE',
      attackCooldown: type === 'SHOOTER' ? (15 + Math.random() * 30) : (100 + Math.random() * 50),
      markedForDeletion: false
    });
  }

  spawnBoss(stageId: number) {
    // Som de entrada do boss
    if (stageId === 3) {
      soundManager.playSFX('boss3_lighter');
    } else {
      soundManager.playSFX('collect');
    }

    const stageConfig = STAGE_CONFIG[stageId - 1];
    let hp = 600, bossW = 104, bossH = 156;
    if (stageId === 2) { hp = 1000; bossW = 130; bossH = 169; }
    if (stageId === 3) { hp = 1300; bossW = 156; bossH = 182; }

    this.enemies.push({
      id: 999, x: this.cameraX + CANVAS_WIDTH - 150, y: GROUND_LEVEL - bossH, width: bossW, height: bossH,
      vx: 0, vy: 0, color: '#800080', hp: hp, type: 'BOSS', state: 'IDLE', attackCooldown: 120, markedForDeletion: false,
      meleeState: undefined, meleeTimer: 0, bossName: stageConfig.bossName
    });
    this.bossSpawned = true;
    this.addToKillFeed(`ALERTA: ${stageConfig.bossName} CHEGOU!`, "#F00");
  }

  spawnObstacle(stageId: number) {
    const stageConfig = STAGE_CONFIG[stageId - 1];
    const size = 50;
    const obstacleSpeed = stageId === 1 ? -1.4 : (stageId === 3 ? -2.2 : -3.5);
    
    this.enemies.push({
      id: Math.random(), x: this.cameraX + CANVAS_WIDTH + 50, y: GROUND_LEVEL - size, width: size, height: size,
      vx: obstacleSpeed, vy: 0, color: '#FFA000', hp: 999, type: 'OBSTACLE', state: 'MOVE', attackCooldown: 0,
      obstacleType: stageConfig.obstacleType, spriteUrl: stageConfig.projectileImageUrl, markedForDeletion: false,
      angle: 0, rotationSpeed: stageId === 3 ? 0.04 : 0.1 
    });
  }

  spawnSpecialSniperShot() {
    if (this.stageId !== 1) return;
    const time = Date.now();
    const bx1 = ((time * 0.05) + 0) % (CANVAS_WIDTH + 400) - 200;
    const bx2 = ((time * 0.07) + 600) % (CANVAS_WIDTH + 400) - 200;
    let screenX = bx1 + 40;
    if (bx2 > 0 && bx2 < CANVAS_WIDTH) screenX = bx2 + 40;
    const worldShotX = this.cameraX + screenX;
    
    soundManager.playSFX('cannon');
    this.screenShake = 15;
    
    this.bullets.push({
      id: Math.random(), x: worldShotX, y: 150, width: 50, height: 50, vx: -1.5 - Math.random() * 3.0, vy: 0.8 + Math.random() * 2.2,
      damage: 25, owner: 'enemy', color: '#8B4513', lifeTime: 450, markedForDeletion: false, angle: 0, rotationSpeed: 0.12, bounces: 2 
    });
    this.addToKillFeed("ATAQUE DO BONDINHO!", "#FFA500");
  }

  update(input: InputState, charConfig: CharacterConfig) {
    if (this.screenShake > 0) this.screenShake--;
    
    if (this.stageId === 1 && !this.stageComplete) {
      this.specialEnemyTimer++;
      if (this.specialEnemyTimer >= 480) { 
        this.spawnSpecialSniperShot();
        this.specialEnemyTimer = 0;
      }
    }

    if (input.left) { this.player.vx -= charConfig.speed * 0.2; this.player.facingRight = false; }
    if (input.right) { this.player.vx += charConfig.speed * 0.2; this.player.facingRight = true; }
    if (input.jump && this.player.isGrounded) { 
        this.player.vy = -16.5; 
        this.player.isGrounded = false; 
        soundManager.playSFX('jump'); 
    }

    this.player.vx *= FRICTION;
    this.player.x += this.player.vx;
    this.player.vy += GRAVITY;
    this.player.y += this.player.vy;

    if (this.player.y + this.player.height >= GROUND_LEVEL) {
      this.player.y = GROUND_LEVEL - this.player.height;
      this.player.vy = 0;
      this.player.isGrounded = true;
    }

    if (this.player.x < this.cameraX) this.player.x = this.cameraX;
    if (this.player.x > this.cameraX + CANVAS_WIDTH * 0.4) this.cameraX = this.player.x - CANVAS_WIDTH * 0.4;

    if (this.player.shootCooldown > 0) this.player.shootCooldown--;
    if (input.shoot && this.player.shootCooldown <= 0) {
      this.fireWeapon(input, charConfig);
      this.player.shootCooldown = charConfig.fireRate;
    }

    this.bullets.forEach(b => {
      b.x += b.vx; b.y += b.vy; b.lifeTime--;
      if (b.bounces && b.bounces > 0) {
          if (b.y <= 0) { b.y = 0; b.vy *= -1; b.bounces--; soundManager.playSFX('hit'); }
          else if (b.y + b.height >= GROUND_LEVEL) { b.y = GROUND_LEVEL - b.height; b.vy *= -1; b.bounces--; soundManager.playSFX('hit'); }
          if (b.x <= this.cameraX) { b.x = this.cameraX; b.vx *= -1; b.bounces--; soundManager.playSFX('hit'); }
          else if (b.x + b.width >= this.cameraX + CANVAS_WIDTH) { b.x = this.cameraX + CANVAS_WIDTH - b.width; b.vx *= -1; b.bounces--; soundManager.playSFX('hit'); }
      }
      if (b.lifeTime <= 0) b.markedForDeletion = true;
    });

    const stageLen = STAGE_CONFIG[this.stageId - 1].length;
    if (!this.bossSpawned && this.progress < stageLen) {
      const enemyRate = this.stageId === 3 ? 0.022 : 0.018; 
      const obsRate = this.stageId === 1 ? 0.006 : (this.stageId === 3 ? 0.003 : 0.010);
      if (Math.random() < enemyRate) this.spawnEnemy(Math.random() > 0.4 ? 'SHOOTER' : 'WALKER', 0);
      if (Math.random() < obsRate) this.spawnObstacle(this.stageId);
    } else if (this.progress >= stageLen && !this.bossSpawned) {
      this.spawnBoss(this.stageId);
    }

    this.enemies.forEach(e => {
      if (e.type === 'BOSS') this.updateBossAI(e);
      else if (e.type === 'OBSTACLE') {
        e.x += e.vx; e.angle = (e.angle || 0) + (e.rotationSpeed || 0.1);
        if (e.x < this.cameraX - 100) e.markedForDeletion = true;
      } else {
        e.x += e.vx;
        if (e.type === 'SHOOTER' && e.attackCooldown <= 0) {
            this.enemyShoot(e);
            e.attackCooldown = 80 + Math.random() * 40;
        }
        if (e.attackCooldown > 0) e.attackCooldown--;
        if (e.x < this.cameraX - 100) e.markedForDeletion = true;
      }

      // COLISÃO: PISADA (Pular em cima)
      if (this.player.vy > 0 && this.player.y + this.player.height < e.y + 35 && checkCollision(this.player, e)) {
          this.player.vy = -12;
          this.player.hp = Math.min(this.player.maxHp, this.player.hp + 20);
          this.spawnFloatingText(this.player.x, this.player.y, `BOA!`, "#00FF00");
          
          // SONS DE PISADA POR FASE
          if (this.stageId === 1) soundManager.playSFX('stage1_fart');
          else if (this.stageId === 2) soundManager.playSFX('stage2_rooster');
          else if (this.stageId === 3) soundManager.playSFX('stage3_glass');
          else soundManager.playSFX('collect');

          if (e.type !== 'BOSS') { e.markedForDeletion = true; this.score += 200; }
          else e.hp -= 50;
          return; 
      }

      // COLISÃO: DANO (Corpo a corpo / Tocar no inimigo ou obstáculo)
      if (this.player.invulnerableTime <= 0 && checkCollision(e, this.player)) {
          // SONS DE DANO POR FASE
          if (this.stageId === 2) soundManager.playSFX('stage2_rooster');
          else if (this.stageId === 3) soundManager.playSFX('stage3_glass');
          this.damagePlayer(e.type === 'OBSTACLE' ? 15 : 10);
      }
    });

    this.bullets.filter(b => b.owner === 'player').forEach(b => {
      this.enemies.forEach(e => {
        if (e.type === 'OBSTACLE') return;
        if (checkCollision(b, e)) {
          const isHeadshot = b.y < e.y + (e.height * 0.35);
          const finalDmg = isHeadshot ? b.damage * 2.5 : b.damage;
          if (isHeadshot) soundManager.playSFX('headshot');
          e.hp -= finalDmg;
          this.createExplosion(b.x, b.y, isHeadshot ? '#FFFF00' : '#FFF');
          b.markedForDeletion = true;
          soundManager.playSFX('hit');
          if (e.hp <= 0) {
            e.markedForDeletion = true;
            this.score += (e.type === 'BOSS' ? 5000 : 100);
            if (e.type === 'BOSS') this.stageComplete = true;
          }
        }
      });
    });

    if (this.player.invulnerableTime <= 0) {
      this.bullets.filter(b => b.owner === 'enemy').forEach(b => {
        if (checkCollision(b, this.player)) { 
            // Som de dano por projétil inimigo baseado na fase
            if (this.stageId === 2) soundManager.playSFX('stage2_rooster');
            else if (this.stageId === 3) soundManager.playSFX('stage3_glass');
            this.damagePlayer(b.damage); b.markedForDeletion = true; 
        }
      });
    } else {
      this.player.invulnerableTime--;
    }

    this.bullets = this.bullets.filter(b => !b.markedForDeletion);
    this.enemies = this.enemies.filter(e => !e.markedForDeletion);
    this.particles = this.particles.filter(p => { p.x += p.vx; p.y += p.vy; p.life--; return p.life > 0; });
    this.floatingTexts = this.floatingTexts.filter(t => { t.y += t.vy; t.life--; return t.life > 0; });
    this.progress = Math.max(this.progress, this.player.x);
  }

  damagePlayer(amount: number) {
    this.player.hp -= amount;
    this.player.invulnerableTime = 60;
    this.createExplosion(this.player.x, this.player.y, '#FF0000');
    this.screenShake = 18;
    soundManager.playSFX('hit');
  }

  enemyShoot(e: Enemy) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 4.0 + Math.random() * 2.0;
    this.bullets.push({
      id: Math.random(), x: e.x + e.width / 2, y: e.y + 20, width: 12, height: 12, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      color: '#FF0000', damage: 10, owner: 'enemy', lifeTime: 200, markedForDeletion: false, bounces: 1 
    });
  }

  fireWeapon(input: InputState, config: CharacterConfig) {
    const ox = this.player.x + (this.player.facingRight ? this.player.width : 0);
    const oy = this.player.y + 18; 
    const tx = input.mouseX + this.cameraX, ty = input.mouseY;
    const angle = Math.atan2(ty - oy, tx - ox);
    soundManager.playSFX('shoot');
    this.bullets.push({
      id: Math.random(), x: ox, y: oy, width: 14, height: 7, vx: Math.cos(angle) * 18, vy: Math.sin(angle) * 18,
      damage: config.damage, owner: 'player', color: '#FFD700', lifeTime: 85, markedForDeletion: false
    });
  }

  updateBossAI(boss: Enemy) {
    this.bossMoveTimer++;
    const baseBossY = GROUND_LEVEL - boss.height;
    if (this.stageId === 1) boss.x = (this.cameraX + CANVAS_WIDTH - 250) + Math.sin(this.bossMoveTimer / 40) * 140;
    else {
      boss.y = baseBossY + Math.sin(this.bossMoveTimer / 30) * 45;
      boss.x = (this.cameraX + CANVAS_WIDTH - 200) + Math.cos(this.bossMoveTimer / 40) * 90;
    }
    if (boss.attackCooldown <= 0) {
      const angle = Math.atan2((this.player.y + 20) - (boss.y + 40), this.player.x - boss.x);
      this.bullets.push({
        id: Math.random(), x: boss.x, y: boss.y + 40, width: 40, height: 40, vx: Math.cos(angle) * 5.0, vy: Math.sin(angle) * 5.0,
        damage: 18, owner: 'enemy', color: '#FF00FF', spriteUrl: STAGE_CONFIG[this.stageId-1].projectileImageUrl,
        lifeTime: 250, markedForDeletion: false, angle: 0, rotationSpeed: 0.18
      });
      boss.attackCooldown = 130;
    }
    boss.attackCooldown--;
  }

  createExplosion(x: number, y: number, color: string) {
    for (let i = 0; i < 8; i++) {
      this.particles.push({ id: Math.random(), x, y, vx: (Math.random()-0.5)*6, vy: (Math.random()-0.5)*6, width: 5, height: 5, color, life: 25, markedForDeletion: false });
    }
  }
}
