
import { CharacterConfig, StageConfigType, WeaponType } from './types';

export const CANVAS_WIDTH = 800;
export const CANVAS_HEIGHT = 600;
export const GRAVITY = 0.6;
export const FRICTION = 0.8;
// Ajustado de 500 para 550 para os pés ficarem no meio do asfalto da Sunset Road
export const GROUND_LEVEL = 550;

export const CHARACTER_ROSTER: CharacterConfig[] = [
  {
    id: 'bill',
    name: 'Bill',
    description: 'O Líder. Especialista tático.',
    weapon: WeaponType.PISTOL, 
    speed: 4.5,
    fireRate: 20,
    damage: 8,
    special: 'Liderança',
    avatarUrl: 'https://i.ibb.co/zVzdybLJ/1.png', 
    spriteUrl: 'https://i.ibb.co/gZw9K07n/image-removebg-preview-1.png',
    bodyColor: '#1E88E5'
  },
  {
    id: 'look',
    name: 'Look',
    description: 'O Espião. Movimentos rápidos.',
    weapon: WeaponType.PISTOL,
    speed: 5.0,
    fireRate: 20,
    damage: 8,
    special: 'Agilidade',
    avatarUrl: 'https://i.ibb.co/RTYw06sj/2.png',
    spriteUrl: 'https://i.ibb.co/8nr5vxRp/image-removebg-preview-2.png',
    bodyColor: '#43A047'
  },
  {
    id: 'luan',
    name: 'Luan',
    description: 'O Engenheiro. Soluções explosivas.',
    weapon: WeaponType.PISTOL,
    speed: 4.0,
    fireRate: 20,
    damage: 8,
    special: 'Sabotagem',
    avatarUrl: 'https://i.ibb.co/xqhzpz18/3.png',
    spriteUrl: 'https://i.ibb.co/C3cyXV5J/image-removebg-preview-3.png',
    bodyColor: '#FB8C00'
  },
  {
    id: 'thales',
    name: 'Thales',
    description: 'O Bruto. Resistência alta.',
    weapon: WeaponType.PISTOL,
    speed: 3.8,
    fireRate: 20,
    damage: 8,
    special: 'Tanque',
    avatarUrl: 'https://i.ibb.co/GfCTQYM7/4.png',
    spriteUrl: 'https://i.ibb.co/9k51752m/image-removebg-preview-4.png',
    bodyColor: '#5D4037'
  },
  {
    id: 'enzo',
    name: 'Enzo',
    description: 'O Ágil. Reflexos sobre-humanos.',
    weapon: WeaponType.PISTOL,
    speed: 4.8,
    fireRate: 20,
    damage: 8,
    special: 'Parkour',
    avatarUrl: 'https://i.ibb.co/60QKQgSN/5.png',
    spriteUrl: 'https://i.ibb.co/bjVHN6xm/image-removebg-preview-5.png',
    bodyColor: '#E53935'
  },
  {
    id: 'jean',
    name: 'Jean',
    description: 'O Estrategista. Visão de longo alcance.',
    weapon: WeaponType.PISTOL,
    speed: 4.5,
    fireRate: 20,
    damage: 8,
    special: 'Tática',
    avatarUrl: 'https://i.ibb.co/Zp1PXZRq/6.png',
    spriteUrl: 'https://i.ibb.co/1y8BDkb/image-removebg-preview-6.png',
    bodyColor: '#3949AB'
  }
];

export const STAGE_CONFIG: StageConfigType[] = [
  {
    id: 1,
    name: "O Bondinho (Aérea Rio Tibagi)",
    background: "#81D4FA", 
    backgroundImageUrl: "https://i.ibb.co/VY60JYfG/Screenshot-7.png", 
    groundColor: "#546E7A", 
    bossName: "O Homem do Saco",
    bossImageUrl: "https://i.ibb.co/fzwMW0vq/Screenshot-17-removebg-preview.png",
    villainSpriteUrl: "https://i.ibb.co/ycHfFz9W/Screenshot-18-removebg-preview.png", 
    length: 5000, 
    description: "Equilibre-se nos cabos sobre o Rio Tibagi!",
    obstacleType: 'TRASH', 
    sceneryType: 'RIO_TIBAGI',
    lobbyImageUrl: "https://i.ibb.co/HD0n6W8s/Screenshot-10.png",
    introText: "O Bondinho Aéreo de Telêmaco-Borba está sendo invadido pelos Homens do Saco. Acabe com eles e vá até a Praça dos Pinheiros resgatar o Galo Carijó.",
    projectileImageUrl: "https://i.ibb.co/218m9N1z/Screenshot-23-removebg-preview.png",
    bossAttackSprites: {
        windup: "https://i.ibb.co/fzwMW0vq/Screenshot-17-removebg-preview.png", 
        smash: "https://i.ibb.co/rKCrjGST/Screenshot-19-removebg-preview.png"   
    }
  },
  {
    id: 2,
    name: "Praça dos Pinheiros",
    background: "#C8E6C9", 
    backgroundImageUrl: "https://i.ibb.co/zWNf3tTK/Screenshot-9.png",
    groundColor: "#795548", 
    bossName: "Juarez",
    bossImageUrl: "https://i.ibb.co/Pv2Hb6Ws/Screenshot-15-removebg-preview.png",
    villainSpriteUrl: "https://i.ibb.co/TD3fpx9C/Screenshot-111-removebg-preview.png", 
    length: 6000,
    description: "Cuidado com a fauna local na praça!",
    obstacleType: 'CHICKEN', 
    sceneryType: 'PRACA_PINHEIROS',
    lobbyImageUrl: "https://i.ibb.co/rG3Vm52K/Screenshot-13.png",
    introText: "Juarez e seus galos estão tomando conta da Praça. Acabe com eles e vá até a Fábrica atrás de Falcão.",
    projectileImageUrl: "https://i.ibb.co/TD3fpx9C/Screenshot-111-removebg-preview.png"
  },
  {
    id: 3,
    name: "Fábrica Klabin (Monte Alegre)",
    background: "#B0BEC5", 
    backgroundImageUrl: "https://images.unsplash.com/photo-1565626424178-b39cd3a14195?q=80&w=1000&auto=format&fit=crop",
    groundColor: "#37474F", 
    bossName: "Fhalcão da Meia-Noite",
    bossImageUrl: "https://i.ibb.co/N6Zz8Wnv/Screenshot-16-removebg-preview.png",
    villainSpriteUrl: "https://i.ibb.co/rKCKGtp1/Screenshot-10-removebg-preview.png", 
    length: 5000,
    description: "Infiltração final na planta industrial!",
    obstacleType: 'BOTTLE',
    sceneryType: 'FACTORY_KLABIN',
    lobbyImageUrl: "https://i.ibb.co/Y4Nry32F/Screenshot-14.png",
    introText: "Falcão perdeu seu dedo na máquina e está louco quebrando tudo. Derrote ele e salve a Fábrica desse caos para se tornar um Peão da Fábrica.",
    projectileImageUrl: "https://i.ibb.co/XZMsVhp1/Screenshot-24-removebg-preview.png"
  }
];
