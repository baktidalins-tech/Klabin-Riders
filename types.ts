
export enum GameState {
  MENU = 'MENU',
  CHARACTER_SELECT = 'CHARACTER_SELECT',
  RACE_INTRO = 'RACE_INTRO',
  STAGE_INTRO = 'STAGE_INTRO',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
  STAGE_CLEAR = 'STAGE_CLEAR',
  VICTORY = 'VICTORY',
  JACKPOT = 'JACKPOT'
}

export enum WeaponType {
  PISTOL = 'PISTOL',
  SNIPER = 'SNIPER',
  SHOTGUN = 'SHOTGUN',
  DYNAMITE = 'DYNAMITE',
  DUAL_PISTOL = 'DUAL_PISTOL'
}

export interface CharacterConfig {
  id: string;
  name: string;
  description: string;
  weapon: WeaponType;
  speed: number;
  fireRate: number;
  damage: number;
  special: string;
  avatarUrl: string;
  spriteUrl: string;
  bodyColor: string;
}

export interface Entity {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  vx: number;
  vy: number;
  color: string;
  markedForDeletion: boolean;
  spriteUrl?: string;
  angle?: number;
  rotationSpeed?: number;
}

export interface Player extends Entity {
  hp: number;
  maxHp: number;
  facingRight: boolean;
  isGrounded: boolean;
  isSliding: boolean;
  slideCooldown: number;
  shootCooldown: number;
  characterId: string;
  invulnerableTime: number;
}

export interface Bullet extends Entity {
  damage: number;
  owner: 'player' | 'enemy';
  lifeTime: number;
  bounces?: number;
}

export interface Enemy extends Entity {
  hp: number;
  type: 'WALKER' | 'SHOOTER' | 'FLYER' | 'BOSS' | 'OBSTACLE';
  state: 'IDLE' | 'ATTACK' | 'MOVE';
  attackCooldown: number;
  bossName?: string;
  obstacleType?: 'TRASH' | 'CHICKEN' | 'BOTTLE';
  meleeState?: 'WINDUP' | 'SMASH' | 'RECOVER';
  meleeTimer?: number;
}

export interface Particle extends Entity {
  life: number;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  vy: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  jump: boolean;
  shoot: boolean;
  slide: boolean;
  mouseX: number;
  mouseY: number;
}

export interface StageConfigType {
  id: number;
  name: string;
  background: string;
  backgroundImageUrl?: string; 
  groundColor: string;
  bossName: string;
  bossImageUrl: string; 
  villainSpriteUrl: string; 
  length: number;
  description: string;
  obstacleType: 'TRASH' | 'CHICKEN' | 'BOTTLE';
  sceneryType: 'RIO_TIBAGI' | 'PRACA_PINHEIROS' | 'FACTORY_KLABIN'; 
  lobbyImageUrl: string;
  introText: string;
  projectileImageUrl: string;
  bossAttackSprites?: {
      windup: string;
      smash: string;
  };
}
