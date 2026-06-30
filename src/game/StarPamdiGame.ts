import * as THREE from "three";

type GameMode = "menu" | "playing" | "paused" | "complete" | "gameover";
type EnemyKind = "scout" | "bruiser" | "piercer" | "raider";
type ProjectileTeam = "player" | "enemy";

type StarPamdiGameOptions = {
  canvas: HTMLCanvasElement;
  bossTextureUrl: string;
};

type Projectile = {
  mesh: THREE.Group;
  velocity: THREE.Vector3;
  team: ProjectileTeam;
  kind?: "laser" | "starbomb";
  damage: number;
  radius: number;
  life: number;
  age: number;
  active: boolean;
};

type Enemy = {
  group: THREE.Group;
  hitShell: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  kind: EnemyKind;
  hp: number;
  radius: number;
  speed: number;
  score: number;
  age: number;
  wobble: number;
  fireTimer: number;
  hitFlash: number;
  anchorX: number;
  anchorY: number;
  combatZ: number;
};

type BurstParticle = {
  mesh: THREE.Mesh;
  velocity: THREE.Vector3;
  angularVelocity?: THREE.Vector3;
  shrink?: boolean;
};

type Burst = {
  particles: BurstParticle[];
  life: number;
  maxLife: number;
};

type HitMarker = {
  mesh: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  life: number;
  maxLife: number;
  startScale: number;
};

type StarBombExplosionFx = {
  group: THREE.Group;
  sphere: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  rings: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[];
  lines: Array<{
    mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    direction: THREE.Vector3;
    length: number;
    speed: number;
    delay: number;
  }>;
  life: number;
  maxLife: number;
  radius: number;
};

type Asteroid = {
  mesh: THREE.Group;
  pieces: THREE.Mesh[];
  hp: number;
  maxHp: number;
  radius: number;
};

type ThrusterFx = {
  flame: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>;
  core: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>;
  flare: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  light: THREE.PointLight;
  phase: number;
  baseScale: number;
  spawnDebt: number;
};

type ThrusterParticle = {
  mesh: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  life: number;
  maxLife: number;
  length: number;
};

type WaveEvent = {
  at: number;
  action: "spawn" | "boss";
  kind?: EnemyKind;
  count?: number;
  formation?: "line" | "vee" | "arc";
};

type Boss = {
  group: THREE.Group;
  hitShell: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
  hp: number;
  maxHp: number;
  radius: number;
  phase: 1 | 2 | 3;
  fireTimer: number;
  spawnTimer: number;
  intro: number;
  active: boolean;
  defeated: boolean;
  core: THREE.Mesh;
  hitFlash: number;
};

type OscillatorTypeName = "sine" | "square" | "sawtooth" | "triangle";

type GamepadState = {
  connected: boolean;
  moveX: number;
  moveY: number;
  fire: boolean;
  firePressed: boolean;
  special: boolean;
  specialPressed: boolean;
  roll: boolean;
  rollPressed: boolean;
  rollDirection: -1 | 1;
  pause: boolean;
  pausePressed: boolean;
};

type GamepadWithVibration = Gamepad & {
  vibrationActuator?: {
    playEffect(
      type: "dual-rumble",
      params: {
        duration: number;
        startDelay?: number;
        strongMagnitude?: number;
        weakMagnitude?: number;
      }
    ): Promise<unknown>;
  };
};

type DialogueLine = {
  speaker: string;
  text: string;
  portraitUrl?: string;
};

const PLAYER_LIMIT_X = 7.6;
const PLAYER_LIMIT_Y = 4.2;
const PLAYER_Z = 4.2;
const GAMEPAD_DEADZONE = 0.18;
const KEYBOARD_MOVE_SPEED_X = 15.5;
const KEYBOARD_MOVE_SPEED_Y = 11.5;
const GAMEPAD_MOVE_SPEED_X = 22;
const GAMEPAD_MOVE_SPEED_Y = 16;
const BARREL_ROLL_DURATION = 0.66;
const BARREL_ROLL_COOLDOWN = 1.15;
const BARREL_ROLL_DEFLECT_RADIUS = 1.35;
const PAMDI_PORTRAIT_URL = "/assets/ui/pamdi-portrait.png";
const FAULI_PORTRAIT_URL = "/assets/ui/kolonnel-fauli-portrait.png";
const NILLY_PORTRAIT_URL = "/assets/ui/nilly-portrait.jpg";

const WAVES: WaveEvent[] = [
  { at: 2, action: "spawn", kind: "scout", count: 5, formation: "line" },
  { at: 7, action: "spawn", kind: "scout", count: 7, formation: "vee" },
  { at: 10, action: "spawn", kind: "raider", count: 3, formation: "vee" },
  { at: 13, action: "spawn", kind: "bruiser", count: 3, formation: "arc" },
  { at: 19, action: "spawn", kind: "piercer", count: 6, formation: "line" },
  { at: 25, action: "spawn", kind: "scout", count: 8, formation: "arc" },
  { at: 28, action: "spawn", kind: "raider", count: 4, formation: "arc" },
  { at: 31, action: "spawn", kind: "bruiser", count: 4, formation: "vee" },
  { at: 38, action: "spawn", kind: "piercer", count: 7, formation: "arc" },
  { at: 41, action: "spawn", kind: "raider", count: 3, formation: "line" },
  { at: 46, action: "spawn", kind: "scout", count: 7, formation: "vee" },
  { at: 51, action: "spawn", kind: "raider", count: 4, formation: "arc" },
  { at: 56, action: "spawn", kind: "bruiser", count: 3, formation: "line" },
  { at: 60, action: "spawn", kind: "piercer", count: 8, formation: "arc" },
  { at: 65, action: "boss" }
];

const INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Kolonnel Fauli",
    text: "Pamdi! Notruf aus Sektor Snack. Die boesen Tomaten-Haider rollen an und machen Ketchup aus der Station!",
    portraitUrl: FAULI_PORTRAIT_URL
  },
  {
    speaker: "Kolonnel Fauli",
    text: "Ich wuerde selbst kommen, aber ich habe einen streng geheimen Auftrag: diese Ananas muss sofort verschwinden.",
    portraitUrl: FAULI_PORTRAIT_URL
  },
  {
    speaker: "Kolonnel Fauli",
    text: "Besiege sie bitte heldenhaft. Ich ueberwache alles aus sicherer Entfernung... vom Buffet.",
    portraitUrl: FAULI_PORTRAIT_URL
  },
  {
    speaker: "Pamdi",
    text: "Verstanden, Kolonnel Fauli. Ich rette den Sektor, du kaust weiter."
  },
  {
    speaker: "Pamdi",
    text: "Feuer nur, wenn du es wirklich willst. Space, Maus oder A-Button. Ich halte die Linie."
  },
  {
    speaker: "Pamdi",
    text: "Barrel Roll ist bereit: Q/E oder Xbox X/LB wirft Laser zurueck."
  },
  {
    speaker: "Pamdi",
    text: "Am Ende wartet Nilly Head. Erst die Jäger, dann der Boss."
  }
];

const BOSS_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Nilly Head",
    text: "Hallo Pamdi, ich habe schon auf dich gewartet... in meinem Döner werd ich nie Tomaten rein machen. Du wirst verlieren!",
    portraitUrl: NILLY_PORTRAIT_URL
  },
  {
    speaker: "Pamdi",
    text: "Da ist die Signatur. Nilly Head ist vor uns."
  },
  {
    speaker: "Pamdi",
    text: "Bleib in Bewegung, nimm die Lücken und hau auf den Kern, sobald er offen ist."
  }
];

const NILLY_DEFEAT_DIALOGUE: DialogueLine[] = [
  {
    speaker: "Nilly Head",
    text: "NEEEEINNN ICH HASSE TOMATEN!",
    portraitUrl: NILLY_PORTRAIT_URL
  }
];

class AudioEngine {
  private context?: AudioContext;
  private master?: GainNode;
  private readonly levelMusic = new Audio("/assets/audio/sternenlauf-eins.mp3");
  private readonly victoryMusic = new Audio("/assets/audio/victory-in-the-nebula.mp3");
  private readonly samples: Record<string, HTMLAudioElement[]> = {
    playerShot: [
      new Audio("/assets/audio/sfx/player-laser-1.ogg"),
      new Audio("/assets/audio/sfx/player-laser-2.ogg")
    ],
    enemyShot: [new Audio("/assets/audio/sfx/enemy-laser-1.ogg")],
    bossShot: [new Audio("/assets/audio/sfx/boss-laser.ogg")],
    hit: [new Audio("/assets/audio/sfx/hit-metal.ogg")],
    explosion: [new Audio("/assets/audio/sfx/explosion-crunch.ogg")],
    bigExplosion: [new Audio("/assets/audio/sfx/explosion-big.ogg")],
    lowExplosion: [new Audio("/assets/audio/sfx/explosion-low.ogg")],
    forceField: [new Audio("/assets/audio/sfx/force-field.ogg")]
  };
  private lastHit = 0;
  private lastBossHit = 0;
  private lastEnemyShot = 0;
  private lastBossShot = 0;

  constructor() {
    this.levelMusic.loop = true;
    this.levelMusic.preload = "auto";
    this.levelMusic.volume = 0.22;
    this.victoryMusic.loop = false;
    this.victoryMusic.preload = "auto";
    this.victoryMusic.volume = 0.42;

    for (const sampleGroup of Object.values(this.samples)) {
      for (const sample of sampleGroup) {
        sample.preload = "auto";
        sample.volume = 0.62;
      }
    }

    for (const sample of this.samples.explosion) {
      sample.volume = 0.82;
    }

    for (const sample of this.samples.bigExplosion) {
      sample.volume = 0.9;
    }

    for (const sample of this.samples.lowExplosion) {
      sample.volume = 0.8;
    }
  }

  resume(): void {
    const AudioContextConstructor = globalThis.AudioContext;

    if (!AudioContextConstructor) {
      return;
    }

    if (!this.context) {
      this.context = new AudioContextConstructor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.34;
      this.master.connect(this.context.destination);
    }

    if (this.context.state === "suspended") {
      void this.context.resume();
    }
  }

  start(): void {
    this.resume();
    this.tone(220, 620, 0.28, "triangle", 0.18);
    this.tone(440, 880, 0.22, "sine", 0.09, 0.08);
  }

  playLevelMusic(restart = false): void {
    this.stopVictoryMusic();

    if (restart) {
      this.levelMusic.currentTime = 0;
    }

    void this.levelMusic.play().catch(() => undefined);
  }

  pauseLevelMusic(): void {
    this.levelMusic.pause();
  }

  stopLevelMusic(): void {
    this.levelMusic.pause();
    this.levelMusic.currentTime = 0;
  }

  playVictoryMusic(restart = false): void {
    this.stopLevelMusic();

    if (restart) {
      this.victoryMusic.currentTime = 0;
    }

    void this.victoryMusic.play().catch(() => undefined);
  }

  stopVictoryMusic(): void {
    this.victoryMusic.pause();
    this.victoryMusic.currentTime = 0;
  }

  playerShot(): void {
    this.playSample("playerShot", 0.58);
    this.tone(780, 1180, 0.055, "square", 0.13);
    this.tone(1560, 960, 0.045, "triangle", 0.055);
  }

  enemyShot(): void {
    const now = this.context?.currentTime ?? 0;

    if (now - this.lastEnemyShot < 0.08) {
      return;
    }

    this.lastEnemyShot = now;
    this.playSample("enemyShot", 0.42);
    this.tone(260, 120, 0.12, "sawtooth", 0.09);
  }

  bossShot(): void {
    const now = this.context?.currentTime ?? 0;

    if (now - this.lastBossShot < 0.16) {
      return;
    }

    this.lastBossShot = now;
    this.playSample("bossShot", 0.72);
    this.tone(180, 70, 0.18, "sawtooth", 0.14);
  }

  special(): void {
    this.playSample("forceField", 0.68);
    this.tone(160, 760, 0.34, "sawtooth", 0.18);
    this.tone(960, 260, 0.42, "triangle", 0.13, 0.04);
    this.noise(0.34, 0.2, 2200, 500);
  }

  starBombExplosion(): void {
    this.playSample("bigExplosion", 0.96);
    this.playSample("lowExplosion", 0.82);
    this.tone(96, 32, 0.62, "sawtooth", 0.28);
    this.tone(420, 88, 0.42, "triangle", 0.16, 0.04);
    this.noise(0.46, 0.32, 1800, 90);
  }

  barrelRoll(): void {
    this.playSample("forceField", 0.42);
    this.tone(360, 900, 0.16, "triangle", 0.13);
    this.tone(720, 280, 0.2, "sine", 0.08, 0.04);
  }

  deflect(): void {
    this.playSample("hit", 0.44);
    this.tone(1180, 620, 0.075, "triangle", 0.12);
    this.tone(1560, 920, 0.055, "sine", 0.07);
  }

  hitEnemy(): void {
    const now = this.context?.currentTime ?? 0;

    if (now - this.lastHit < 0.04) {
      return;
    }

    this.lastHit = now;
    this.playSample("hit", 0.46);
    this.tone(780, 520, 0.065, "triangle", 0.12);
    this.tone(1320, 760, 0.04, "sine", 0.07);
  }

  bossHit(): void {
    const now = this.context?.currentTime ?? 0;

    if (now - this.lastBossHit < 0.055) {
      return;
    }

    this.lastBossHit = now;
    this.playSample("hit", 0.58);
    this.tone(360, 180, 0.085, "square", 0.12);
    this.tone(920, 440, 0.08, "triangle", 0.085);
  }

  explosion(): void {
    this.playSample("explosion", 0.82);
    this.tone(140, 58, 0.28, "sawtooth", 0.17);
    this.noise(0.22, 0.19, 1200, 160);
  }

  playerDamage(): void {
    this.playSample("hit", 0.7);
    this.playSample("lowExplosion", 0.46);
    this.tone(110, 42, 0.36, "sawtooth", 0.22);
    this.noise(0.24, 0.22, 900, 120);
  }

  bossPhase(): void {
    this.playSample("forceField", 0.74);
    this.tone(130, 420, 0.45, "square", 0.15);
    this.tone(75, 55, 0.5, "sawtooth", 0.11, 0.05);
  }

  win(): void {
    this.tone(330, 660, 0.22, "triangle", 0.12);
    window.setTimeout(() => this.tone(494, 988, 0.22, "triangle", 0.11), 110);
    window.setTimeout(() => this.tone(660, 1320, 0.32, "sine", 0.1), 220);
  }

  lose(): void {
    this.playSample("lowExplosion", 0.8);
    this.tone(180, 90, 0.42, "sawtooth", 0.14);
    window.setTimeout(() => this.tone(120, 60, 0.5, "sawtooth", 0.12), 150);
  }

  private playSample(name: keyof AudioEngine["samples"], volume = 0.6): void {
    const variants = this.samples[name];

    if (!variants?.length) {
      return;
    }

    const source = variants[Math.floor(Math.random() * variants.length)];
    const sample = source.cloneNode(true) as HTMLAudioElement;
    sample.volume = volume;
    sample.playbackRate = THREE.MathUtils.randFloat(0.94, 1.06);
    void sample.play().catch(() => undefined);
  }

  private tone(
    startFrequency: number,
    endFrequency: number,
    duration: number,
    type: OscillatorTypeName,
    volume: number,
    delay = 0
  ): void {
    if (!this.context || !this.master) {
      return;
    }

    const now = this.context.currentTime + delay;
    const oscillator = this.context.createOscillator();
    const gain = this.context.createGain();

    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startFrequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(endFrequency, 1), now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start(now);
    oscillator.stop(now + duration + 0.03);
  }

  private noise(duration: number, volume: number, startFrequency: number, endFrequency: number): void {
    if (!this.context || !this.master) {
      return;
    }

    const sampleRate = this.context.sampleRate;
    const length = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = this.context.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    const source = this.context.createBufferSource();
    const filter = this.context.createBiquadFilter();
    const gain = this.context.createGain();
    const now = this.context.currentTime;

    source.buffer = buffer;
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(startFrequency, now);
    filter.frequency.exponentialRampToValueAtTime(Math.max(endFrequency, 1), now + duration);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start(now);
    source.stop(now + duration + 0.03);
  }
}

export class StarPamdiGame {
  private readonly canvas: HTMLCanvasElement;
  private readonly bossTextureUrl: string;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(62, 1, 0.1, 220);
  private readonly clock = new THREE.Clock();
  private readonly loader = new THREE.TextureLoader();

  private readonly keys = new Set<string>();
  private readonly pointer = new THREE.Vector2(0, 0);
  private readonly gamepad: GamepadState = {
    connected: false,
    moveX: 0,
    moveY: 0,
    fire: false,
    firePressed: false,
    special: false,
    specialPressed: false,
    roll: false,
    rollPressed: false,
    rollDirection: 1,
    pause: false,
    pausePressed: false
  };
  private readonly player = new THREE.Group();
  private readonly playerVelocity = new THREE.Vector2();
  private readonly audio = new AudioEngine();
  private readonly projectiles: Projectile[] = [];
  private readonly enemies: Enemy[] = [];
  private readonly bursts: Burst[] = [];
  private readonly hitMarkers: HitMarker[] = [];
  private readonly starBombExplosions: StarBombExplosionFx[] = [];
  private readonly thrusters: ThrusterFx[] = [];
  private readonly thrusterParticles: ThrusterParticle[] = [];
  private readonly dialogueQueue: DialogueLine[] = [];
  private readonly asteroids: Asteroid[] = [];

  private starField?: THREE.Points;
  private boss?: Boss;
  private mode: GameMode = "menu";
  private lastModeBeforePause: GameMode = "playing";
  private levelTime = 0;
  private nextWaveIndex = 0;
  private playerHp = 10;
  private score = 0;
  private combo = 1;
  private comboTimer = 0;
  private specialCharges = 3;
  private fireCooldown = 0;
  private playerInvulnerable = 0;
  private hitFlash = 0;
  private shieldMesh?: THREE.Mesh<THREE.SphereGeometry, THREE.MeshBasicMaterial>;
  private rollRingMesh?: THREE.Mesh<THREE.TorusGeometry, THREE.MeshBasicMaterial>;
  private enemyFireSeed = 0;
  private shake = 0;
  private specialWasDown = false;
  private barrelRollTimer = 0;
  private barrelRollCooldown = 0;
  private barrelRollDirection: -1 | 1 = 1;
  private barrelRollWasDown = false;
  private activeDialogue?: DialogueLine;
  private dialogueInputCooldown = 0;
  private bossDialogueQueued = false;
  private bossDefeatDialogueQueued = false;
  private bossDefeatExplosionTimer = 0;
  private bossDefeatCameraTimer = 0;
  private playerCrashTimer = 0;
  private playerCrashExploded = false;
  private activeGamepadIndex: number | undefined;
  private lastControlMethod: "pointer" | "keyboard" | "gamepad" = "pointer";
  private bossTexture?: THREE.Texture;

  private readonly laserCoreGeometry = new THREE.CylinderGeometry(0.026, 0.026, 1, 8, 1, true);
  private readonly laserBeamGeometry = new THREE.PlaneGeometry(1, 1);
  private readonly laserArcGeometryA = this.createLaserArcGeometry(0.11, 0.05, 0.2);
  private readonly laserArcGeometryB = this.createLaserArcGeometry(0.08, 0.1, 1.8);
  private readonly laserArcGeometryC = this.createLaserArcGeometry(0.06, 0.08, 3.3);
  private readonly laserBeamTexture = this.createLaserBeamTexture();
  private readonly laserGlareTexture = this.createLaserGlareTexture();
  private readonly particleGeometry = new THREE.SphereGeometry(0.07, 8, 6);
  private readonly enemyHitShellGeometry = new THREE.SphereGeometry(1, 20, 12);
  private readonly hitMarkerGeometry = new THREE.RingGeometry(0.42, 0.74, 32);
  private readonly starBombExplosionGeometry = new THREE.SphereGeometry(1, 32, 18);
  private readonly starBombShockwaveGeometry = new THREE.RingGeometry(0.82, 1, 64);
  private readonly starBombCoreGeometry = new THREE.SphereGeometry(0.42, 24, 16);
  private readonly starBombRingGeometry = new THREE.TorusGeometry(0.54, 0.035, 8, 56);
  private readonly thrusterFlameGeometry = new THREE.ConeGeometry(0.34, 1.12, 7, 1, true);
  private readonly thrusterCoreGeometry = new THREE.ConeGeometry(0.14, 0.95, 7, 1, true);
  private readonly thrusterFlareGeometry = new THREE.RingGeometry(0.2, 0.52, 36);
  private readonly thrusterEmitterPosition = new THREE.Vector3();
  private readonly thrusterDirection = new THREE.Vector3();
  private readonly thrusterJitter = new THREE.Vector3();
  private readonly scoutGeometry = new THREE.OctahedronGeometry(0.55, 0);
  private readonly bruiserGeometry = new THREE.BoxGeometry(1.15, 0.82, 1.15);
  private readonly piercerGeometry = new THREE.ConeGeometry(0.48, 1.65, 5);
  private readonly asteroidGeometries = [
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.IcosahedronGeometry(1, 0),
    new THREE.SphereGeometry(1, 7, 5)
  ];
  private readonly asteroidFragmentGeometries = [
    new THREE.TetrahedronGeometry(1, 0),
    new THREE.BoxGeometry(1, 0.46, 0.28),
    new THREE.ConeGeometry(0.42, 1.18, 4, 1),
    new THREE.OctahedronGeometry(0.72, 0)
  ];

  private readonly materials = {
    playerRed: new THREE.MeshStandardMaterial({
      color: 0xd9293f,
      roughness: 0.42,
      metalness: 0.45
    }),
    playerWhite: new THREE.MeshStandardMaterial({
      color: 0xfff1df,
      roughness: 0.38,
      metalness: 0.25
    }),
    playerDark: new THREE.MeshStandardMaterial({
      color: 0x171012,
      roughness: 0.35,
      metalness: 0.7
    }),
    playerMetal: new THREE.MeshStandardMaterial({
      color: 0x363b48,
      roughness: 0.5,
      metalness: 0.82
    }),
    playerOrange: new THREE.MeshStandardMaterial({
      color: 0xff7a2d,
      roughness: 0.48,
      metalness: 0.3,
      emissive: 0x3a1104,
      emissiveIntensity: 0.28
    }),
    cockpitBlue: new THREE.MeshStandardMaterial({
      color: 0x13263d,
      roughness: 0.18,
      metalness: 0.15,
      emissive: 0x123a5f,
      emissiveIntensity: 0.55
    }),
    cyanGlow: new THREE.MeshBasicMaterial({ color: 0x70f3f0 }),
    playerLaserCore: new THREE.MeshBasicMaterial({
      color: 0x8ff7ff,
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    playerLaserGlow: new THREE.MeshBasicMaterial({
      color: 0x4edfff,
      transparent: true,
      opacity: 0.3,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    playerLaserBeam: new THREE.MeshBasicMaterial({
      map: this.laserBeamTexture,
      color: 0x6feaff,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    playerLaserGlare: new THREE.SpriteMaterial({
      map: this.laserGlareTexture,
      color: 0x5fe9ff,
      transparent: true,
      opacity: 0.56,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    laserArcBlue: new THREE.MeshBasicMaterial({
      color: 0x91bbff,
      transparent: true,
      opacity: 1,
      depthTest: false,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    laserArcWarm: new THREE.MeshBasicMaterial({
      color: 0xfff1a8,
      transparent: true,
      opacity: 0.78,
      depthTest: false,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    enemyLaserCore: new THREE.MeshBasicMaterial({
      color: 0xfff1df,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    enemyLaserGlow: new THREE.MeshBasicMaterial({
      color: 0xff6b35,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    enemyLaserBeam: new THREE.MeshBasicMaterial({
      map: this.laserBeamTexture,
      color: 0xffaa42,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    enemyLaserGlare: new THREE.SpriteMaterial({
      map: this.laserGlareTexture,
      color: 0xff7a2d,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      fog: false,
      blending: THREE.AdditiveBlending
    }),
    scout: new THREE.MeshStandardMaterial({
      color: 0x6ad7d5,
      roughness: 0.52,
      metalness: 0.65,
      emissive: 0x0a5557,
      emissiveIntensity: 0.35
    }),
    bruiser: new THREE.MeshStandardMaterial({
      color: 0x8b5cf6,
      roughness: 0.42,
      metalness: 0.8,
      emissive: 0x20104c,
      emissiveIntensity: 0.5
    }),
    piercer: new THREE.MeshStandardMaterial({
      color: 0xffcf5a,
      roughness: 0.44,
      metalness: 0.58,
      emissive: 0x663000,
      emissiveIntensity: 0.45
    }),
    asteroidBrown: new THREE.MeshStandardMaterial({
      color: 0x5c4b43,
      roughness: 0.9,
      metalness: 0.05
    }),
    asteroidGray: new THREE.MeshStandardMaterial({
      color: 0x777982,
      roughness: 0.82,
      metalness: 0.18
    }),
    asteroidRed: new THREE.MeshStandardMaterial({
      color: 0x9d3f32,
      roughness: 0.86,
      metalness: 0.08,
      emissive: 0x2d0903,
      emissiveIntensity: 0.18
    }),
    burst: new THREE.MeshBasicMaterial({ color: 0xffd166 })
  };

  private readonly ui = {
    hud: document.querySelector<HTMLElement>("#hud"),
    hitFlash: document.querySelector<HTMLElement>("#hit-flash"),
    hpFill: document.querySelector<HTMLElement>("#hp-fill"),
    rollFill: document.querySelector<HTMLElement>("#roll-fill"),
    score: document.querySelector<HTMLElement>("#score"),
    combo: document.querySelector<HTMLElement>("#combo"),
    special: document.querySelector<HTMLElement>("#special-count"),
    dialogueBox: document.querySelector<HTMLElement>("#dialogue-box"),
    dialoguePortrait: document.querySelector<HTMLImageElement>("#dialogue-portrait"),
    dialogueSpeaker: document.querySelector<HTMLElement>("#dialogue-speaker"),
    dialogueText: document.querySelector<HTMLElement>("#dialogue-text"),
    bossHud: document.querySelector<HTMLElement>("#boss-hud"),
    bossFill: document.querySelector<HTMLElement>("#boss-fill"),
    startScreen: document.querySelector<HTMLElement>("#start-screen"),
    pauseScreen: document.querySelector<HTMLElement>("#pause-screen"),
    resultScreen: document.querySelector<HTMLElement>("#result-screen"),
    resultKicker: document.querySelector<HTMLElement>("#result-kicker"),
    resultTitle: document.querySelector<HTMLElement>("#result-title"),
    finalScore: document.querySelector<HTMLElement>("#final-score"),
    finalRank: document.querySelector<HTMLElement>("#final-rank"),
    startButton: document.querySelector<HTMLButtonElement>("#start-button"),
    resumeButton: document.querySelector<HTMLButtonElement>("#resume-button"),
    restartButton: document.querySelector<HTMLButtonElement>("#restart-button")
  };

  constructor(options: StarPamdiGameOptions) {
    this.canvas = options.canvas;
    this.bossTextureUrl = options.bossTextureUrl;
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: false,
      powerPreference: "high-performance"
    });
  }

  async init(): Promise<void> {
    this.configureRenderer();
    this.configureScene();
    this.createPlayer();
    this.createStarField();
    this.createAsteroidField();
    this.bindInput();
    this.bindUi();
    this.resize();

    this.bossTexture = await this.loader.loadAsync(this.bossTextureUrl);
    this.bossTexture.colorSpace = THREE.SRGBColorSpace;

    this.clock.start();
    this.loop();
  }

  start(): void {
    this.audio.start();
    this.audio.playLevelMusic(true);
    this.resetRun();
    this.mode = "playing";
    this.ui.startScreen?.classList.add("hidden");
    this.ui.resultScreen?.classList.add("hidden");
    this.ui.pauseScreen?.classList.add("hidden");
    this.ui.hud?.classList.remove("hidden");
    this.queueDialogue(INTRO_DIALOGUE);
  }

  private configureRenderer(): void {
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
  }

  private configureScene(): void {
    this.scene.background = new THREE.Color(0x050609);
    this.scene.fog = new THREE.FogExp2(0x050609, 0.017);

    this.camera.position.set(0, 3.6, 14);
    this.camera.lookAt(0, 0.6, -28);

    const ambient = new THREE.AmbientLight(0xffefe0, 1.6);
    this.scene.add(ambient);

    const key = new THREE.DirectionalLight(0xffffff, 3.2);
    key.position.set(5, 8, 8);
    this.scene.add(key);

    const rim = new THREE.PointLight(0x70f3f0, 35, 80);
    rim.position.set(-8, 3, -16);
    this.scene.add(rim);
  }

  private createLaserBeamTexture(): THREE.CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 256;
    const context = canvas.getContext("2d");

    if (context) {
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.lineCap = "round";
      context.globalCompositeOperation = "lighter";

      const center = canvas.width / 2;
      const beamGradient = context.createLinearGradient(0, 0, 0, canvas.height);
      beamGradient.addColorStop(0, "rgba(255, 255, 255, 0)");
      beamGradient.addColorStop(0.1, "rgba(255, 255, 255, 0.42)");
      beamGradient.addColorStop(0.5, "rgba(255, 255, 255, 1)");
      beamGradient.addColorStop(0.9, "rgba(255, 255, 255, 0.42)");
      beamGradient.addColorStop(1, "rgba(255, 255, 255, 0)");

      for (const layer of [
        { width: 42, alpha: 0.14, blur: 20 },
        { width: 24, alpha: 0.3, blur: 16 },
        { width: 10, alpha: 0.66, blur: 8 },
        { width: 3, alpha: 1, blur: 3 }
      ]) {
        context.save();
        context.globalAlpha = layer.alpha;
        context.shadowBlur = layer.blur;
        context.shadowColor = "rgba(255, 255, 255, 1)";
        context.strokeStyle = beamGradient;
        context.lineWidth = layer.width;
        context.beginPath();
        context.moveTo(center, 8);
        context.lineTo(center, canvas.height - 8);
        context.stroke();
        context.restore();
      }
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    return texture;
  }

  private createLaserGlareTexture(): THREE.CanvasTexture {
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 96;
    const context = canvas.getContext("2d");

    if (context) {
      const center = canvas.width / 2;
      const gradient = context.createRadialGradient(center, center, 0, center, center, center);
      gradient.addColorStop(0, "rgba(255, 255, 255, 1)");
      gradient.addColorStop(0.18, "rgba(255, 255, 255, 0.72)");
      gradient.addColorStop(0.42, "rgba(255, 255, 255, 0.28)");
      gradient.addColorStop(1, "rgba(255, 255, 255, 0)");
      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  private createLaserArcGeometry(amplitudeX: number, amplitudeY: number, phase: number): THREE.TubeGeometry {
    const points: THREE.Vector3[] = [];

    for (let i = 0; i < 9; i += 1) {
      const t = i / 8;
      const z = THREE.MathUtils.lerp(1.14, -1.14, t);
      const taper = Math.sin(t * Math.PI);
      const x = Math.sin(t * Math.PI * 3.4 + phase) * amplitudeX * taper;
      const y = Math.cos(t * Math.PI * 2.6 + phase * 0.7) * amplitudeY * taper;
      points.push(new THREE.Vector3(x, y, z));
    }

    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 32, 0.014, 6, false);
  }

  private createPlayer(): void {
    const voxelSize = 0.22;
    const voxelGeometry = new THREE.BoxGeometry(voxelSize, voxelSize, voxelSize);
    const blockGeometry = new THREE.BoxGeometry(1, 1, 1);

    const addVoxel = (
      x: number,
      y: number,
      z: number,
      material: THREE.Material = this.materials.playerRed,
      scale = new THREE.Vector3(1, 1, 1)
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(voxelGeometry, material);
      mesh.position.set(x * voxelSize, y * voxelSize, z * voxelSize);
      mesh.scale.copy(scale);
      this.player.add(mesh);
      return mesh;
    };

    const addBlock = (
      position: THREE.Vector3,
      scale: THREE.Vector3,
      material: THREE.Material,
      rotation = new THREE.Euler()
    ): THREE.Mesh => {
      const mesh = new THREE.Mesh(blockGeometry, material);
      mesh.position.copy(position);
      mesh.scale.copy(scale);
      mesh.rotation.copy(rotation);
      this.player.add(mesh);
      return mesh;
    };

    const addNoseCone = (): THREE.Mesh => {
      const mesh = new THREE.Mesh(blockGeometry, this.materials.playerRed);
      mesh.position.set(0, -0.03, -1.58);
      mesh.scale.set(0.38, 0.16, 0.82);
      this.player.add(mesh);
      return mesh;
    };

    const addThruster = (x: number, y: number, z: number, baseScale: number): void => {
      const flameMaterial = new THREE.MeshBasicMaterial({
        color: 0x27e8ff,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      const coreMaterial = new THREE.MeshBasicMaterial({
        color: 0xf3ffff,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });
      const flareMaterial = new THREE.MeshBasicMaterial({
        color: 0x9dfff4,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      });

      const flame = new THREE.Mesh(this.thrusterFlameGeometry, flameMaterial);
      flame.position.set(x, y - 0.03, z + 0.72);
      flame.rotation.x = Math.PI / 2;
      this.player.add(flame);

      const core = new THREE.Mesh(this.thrusterCoreGeometry, coreMaterial);
      core.position.set(x, y - 0.03, z + 0.68);
      core.rotation.x = Math.PI / 2;
      this.player.add(core);

      const flare = new THREE.Mesh(this.thrusterFlareGeometry, flareMaterial);
      flare.position.set(x, y - 0.03, z + 0.44);
      this.player.add(flare);

      const light = new THREE.PointLight(0x70f3f0, 2.3, 4.6);
      light.position.set(x, y - 0.03, z + 0.56);
      this.player.add(light);

      this.thrusters.push({
        flame,
        core,
        flare,
        light,
        phase: Math.random() * Math.PI * 2,
        baseScale,
        spawnDebt: 0
      });
    };

    for (let z = -5; z <= 4; z += 1) {
      const halfWidth = z < -3 ? 0 : z < 0 ? 1 : 2;
      for (let x = -halfWidth; x <= halfWidth; x += 1) {
        addVoxel(x, 0, z, Math.abs(x) === halfWidth && halfWidth > 0 ? this.materials.playerWhite : this.materials.playerRed);
      }
    }

    for (const z of [-3, -2, -1, 0, 1]) {
      addVoxel(0, 1, z, z < -1 ? this.materials.cockpitBlue : this.materials.playerOrange);
    }

    addNoseCone();
    addBlock(
      new THREE.Vector3(0, 0.25, -0.34),
      new THREE.Vector3(0.48, 0.18, 0.62),
      this.materials.cockpitBlue,
      new THREE.Euler(-0.18, 0, 0)
    );
    addBlock(
      new THREE.Vector3(0, -0.08, -0.76),
      new THREE.Vector3(0.52, 0.1, 0.78),
      this.materials.playerMetal,
      new THREE.Euler(0.16, 0, 0)
    );

    for (const x of [-1, 1]) {
      addVoxel(x, 1, -1, this.materials.cockpitBlue);
      addVoxel(x, 1, 0, this.materials.cockpitBlue);
      addVoxel(x, -1, 1, this.materials.playerMetal);
      addVoxel(x * 2, 0, 2, this.materials.playerWhite);
    }

    for (const side of [-1, 1]) {
      addBlock(
        new THREE.Vector3(side * 1.02, -0.08, -0.04),
        new THREE.Vector3(1.45, 0.07, 0.34),
        this.materials.playerWhite,
        new THREE.Euler(0, side * 0.34, side * -0.04)
      );
      addBlock(
        new THREE.Vector3(side * 1.45, -0.17, 0.35),
        new THREE.Vector3(1.18, 0.08, 0.32),
        this.materials.playerRed,
        new THREE.Euler(0, side * 0.38, side * -0.07)
      );
      addBlock(
        new THREE.Vector3(side * 1.82, -0.24, 0.7),
        new THREE.Vector3(0.46, 0.1, 0.36),
        this.materials.playerOrange,
        new THREE.Euler(0, side * 0.28, side * -0.1)
      );

      for (let x = 3; x <= 8; x += 1) {
        const taper = x > 6 ? -1 : 0;
        addVoxel(side * x, taper, 0, x % 2 === 0 ? this.materials.playerRed : this.materials.playerOrange);
        addVoxel(side * x, taper, 1, this.materials.playerRed);

        if (x < 7) {
          addVoxel(side * x, taper - 1, 2, this.materials.playerMetal);
        }
      }

      addBlock(
        new THREE.Vector3(side * 1.33, 0.02, -0.62),
        new THREE.Vector3(0.13, 0.13, 1),
        this.materials.playerMetal,
        new THREE.Euler(0, 0, side * 0.06)
      );
      addBlock(
        new THREE.Vector3(side * 1.61, 0.04, -0.7),
        new THREE.Vector3(0.12, 0.12, 0.52),
        this.materials.cyanGlow,
        new THREE.Euler(0, 0, side * 0.05)
      );
      addVoxel(side * 7, 1, 2, this.materials.playerWhite, new THREE.Vector3(1, 1.8, 1));
      addVoxel(side * 3, 1, 4, this.materials.playerOrange, new THREE.Vector3(1, 2.2, 1));
      addBlock(
        new THREE.Vector3(side * 0.5, 0.36, 1.24),
        new THREE.Vector3(0.12, 0.56, 0.42),
        this.materials.playerWhite,
        new THREE.Euler(0.06, side * 0.12, side * 0.18)
      );
    }

    addVoxel(0, 0, 5, this.materials.playerMetal, new THREE.Vector3(3.2, 1.15, 1.05));
    addVoxel(0, 0, 6, this.materials.playerDark, new THREE.Vector3(2.65, 1.22, 1.22));
    addVoxel(0, 0, 7, this.materials.cyanGlow, new THREE.Vector3(2.1, 1.08, 1.55));
    addVoxel(-2, 0, 6, this.materials.playerMetal, new THREE.Vector3(0.72, 0.82, 0.9));
    addVoxel(2, 0, 6, this.materials.playerMetal, new THREE.Vector3(0.72, 0.82, 0.9));
    addThruster(0, 0, 7.94 * voxelSize, 1.62);

    addVoxel(0, 0, -6, this.materials.playerOrange, new THREE.Vector3(0.9, 0.9, 1.15));
    addVoxel(0, 0, -7, this.materials.playerOrange, new THREE.Vector3(0.72, 0.72, 0.9));

    addBlock(
      new THREE.Vector3(0, -0.22, 0.48),
      new THREE.Vector3(0.54, 0.08, 0.76),
      this.materials.playerMetal
    );

    this.shieldMesh = new THREE.Mesh(
      new THREE.SphereGeometry(1.05, 24, 16),
      new THREE.MeshBasicMaterial({
        color: 0xff6b35,
        transparent: true,
        opacity: 0,
        depthWrite: false
      })
    );
    this.shieldMesh.scale.set(2.05, 0.88, 2.05);
    this.shieldMesh.visible = false;
    this.player.add(this.shieldMesh);

    this.rollRingMesh = new THREE.Mesh(
      new THREE.TorusGeometry(1.24, 0.035, 8, 64),
      new THREE.MeshBasicMaterial({
        color: 0x70f3f0,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      })
    );
    this.rollRingMesh.rotation.x = Math.PI / 2;
    this.rollRingMesh.scale.set(1.6, 1.6, 0.7);
    this.rollRingMesh.visible = false;
    this.player.add(this.rollRingMesh);

    this.player.position.set(0, 0, PLAYER_Z);
    this.scene.add(this.player);
  }

  private createStarField(): void {
    const count = 1300;
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = THREE.MathUtils.randFloatSpread(92);
      positions[i * 3 + 1] = THREE.MathUtils.randFloatSpread(58);
      positions[i * 3 + 2] = THREE.MathUtils.randFloat(-120, 18);
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({
      color: 0xfff7ed,
      size: 0.09,
      sizeAttenuation: true
    });

    this.starField = new THREE.Points(geometry, material);
    this.scene.add(this.starField);
  }

  private createAsteroidField(): void {
    for (let i = 0; i < 44; i += 1) {
      const mesh = new THREE.Group();
      const asteroid: Asteroid = {
        mesh,
        pieces: [],
        hp: 1,
        maxHp: 1,
        radius: 1
      };
      this.resetAsteroid(asteroid, false);
      this.asteroids.push(asteroid);
      this.scene.add(mesh);
    }
  }

  private resetAsteroid(asteroid: Asteroid, farSpawn: boolean): void {
    const asteroidMaterials = [this.materials.asteroidBrown, this.materials.asteroidGray, this.materials.asteroidRed];
    const scale = THREE.MathUtils.randFloat(0.28, 1.8);
    for (const piece of asteroid.pieces) {
      asteroid.mesh.remove(piece);
      if (Array.isArray(piece.material)) {
        for (const material of piece.material) {
          material.dispose();
        }
      } else {
        piece.material.dispose();
      }
    }
    asteroid.pieces.length = 0;
    asteroid.mesh.position.set(
      THREE.MathUtils.randFloatSpread(34),
      THREE.MathUtils.randFloatSpread(14),
      farSpawn ? THREE.MathUtils.randFloat(-124, -96) : THREE.MathUtils.randFloat(-110, -16)
    );
    asteroid.mesh.scale.setScalar(scale);
    asteroid.mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    const pieceCount = THREE.MathUtils.randInt(4, scale > 1.15 ? 8 : 6);
    const baseMaterial = asteroidMaterials[Math.floor(Math.random() * asteroidMaterials.length)];

    for (let i = 0; i < pieceCount; i += 1) {
      const pieceScale = THREE.MathUtils.randFloat(0.44, 0.9) * (i === 0 ? 1.12 : 1);
      const piece = new THREE.Mesh(
        this.asteroidGeometries[Math.floor(Math.random() * this.asteroidGeometries.length)],
        baseMaterial.clone()
      );
      const clusterRadius = i === 0 ? 0 : THREE.MathUtils.randFloat(0.18, 0.54);
      const clusterDirection = new THREE.Vector3(
        THREE.MathUtils.randFloatSpread(1),
        THREE.MathUtils.randFloatSpread(0.72),
        THREE.MathUtils.randFloatSpread(1)
      ).normalize();
      piece.position.set(
        clusterDirection.x * clusterRadius,
        clusterDirection.y * clusterRadius * 0.78,
        clusterDirection.z * clusterRadius
      );
      piece.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      piece.scale.set(
        pieceScale * THREE.MathUtils.randFloat(0.74, 1.28),
        pieceScale * THREE.MathUtils.randFloat(0.68, 1.16),
        pieceScale * THREE.MathUtils.randFloat(0.72, 1.22)
      );
      asteroid.pieces.push(piece);
      asteroid.mesh.add(piece);
    }

    asteroid.radius = asteroid.pieces.reduce((maxRadius, piece) => {
      const pieceRadius = piece.position.length() + Math.max(piece.scale.x, piece.scale.y, piece.scale.z) * 0.72;
      return Math.max(maxRadius, pieceRadius);
    }, 0.7) * scale;
    asteroid.maxHp = Math.max(1, Math.ceil((asteroid.radius + pieceCount * 0.18) * 1.65));
    asteroid.hp = asteroid.maxHp;
  }

  private bindInput(): void {
    window.addEventListener("resize", () => this.resize());

    window.addEventListener("keydown", (event) => {
      this.audio.resume();
      this.lastControlMethod = "keyboard";

      if (!event.repeat && (event.code === "Space" || event.code === "Enter") && this.advanceDialogue()) {
        event.preventDefault();
        this.keys.delete(event.code);
        return;
      }

      if (!event.repeat && (event.code === "KeyQ" || event.code === "KeyE") && this.startBarrelRoll(event.code === "KeyQ" ? -1 : 1)) {
        event.preventDefault();
        return;
      }

      this.keys.add(event.code);

      if (!event.repeat && (event.code === "Space" || event.code === "Enter")) {
        this.firePlayerVolley();
      }

      if (event.code === "Escape") {
        this.togglePause();
      }

      if (event.code === "KeyB" && !this.isGameplayPausedByDialogue() && (this.mode === "playing" || this.mode === "paused")) {
        this.jumpToBoss();
      }
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    this.canvas.addEventListener("pointermove", (event) => {
      const rect = this.canvas.getBoundingClientRect();
      this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      this.lastControlMethod = "pointer";
    });

    this.canvas.addEventListener("pointerdown", (event) => {
      this.audio.resume();
      this.lastControlMethod = "pointer";

      if (event.button === 0 && this.advanceDialogue()) {
        event.preventDefault();
        this.keys.delete("PointerFire");
        return;
      }

      if (event.button === 1) {
        event.preventDefault();
        this.startBarrelRoll(this.pointer.x < this.player.position.x / PLAYER_LIMIT_X ? -1 : 1);
        return;
      }

      if (event.button === 2) {
        this.keys.add("PointerSpecial");
        return;
      }

      this.keys.add("PointerFire");
      this.firePlayerVolley();
    });

    window.addEventListener("pointerup", () => {
      this.keys.delete("PointerFire");
      this.keys.delete("PointerSpecial");
    });

    this.canvas.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      this.keys.add("PointerSpecial");
      window.setTimeout(() => this.keys.delete("PointerSpecial"), 90);
    });

    window.addEventListener("gamepadconnected", (event) => {
      this.activeGamepadIndex = event.gamepad.index;
      this.gamepad.connected = true;
      this.lastControlMethod = "gamepad";
    });

    window.addEventListener("gamepaddisconnected", (event) => {
      if (this.activeGamepadIndex === event.gamepad.index) {
        this.activeGamepadIndex = undefined;
        this.resetGamepadState();
      }
    });
  }

  private bindUi(): void {
    this.ui.startButton?.addEventListener("click", () => this.start());
    this.ui.resumeButton?.addEventListener("click", () => this.togglePause());
    this.ui.restartButton?.addEventListener("click", () => this.start());
  }

  private queueDialogue(lines: DialogueLine[]): void {
    this.dialogueQueue.push(...lines);

    if (!this.activeDialogue) {
      this.showNextDialogue();
    }
  }

  private showNextDialogue(): void {
    const line = this.dialogueQueue.shift();

    if (!line) {
      this.activeDialogue = undefined;
      this.ui.dialogueBox?.classList.add("hidden");

      if (this.bossDefeatDialogueQueued && this.bossDefeatExplosionTimer <= 0) {
        this.startBossDefeatExplosion();
      }

      return;
    }

    this.activeDialogue = line;

    if (this.ui.dialoguePortrait) {
      this.ui.dialoguePortrait.src = line.portraitUrl ?? PAMDI_PORTRAIT_URL;
      this.ui.dialoguePortrait.alt = line.speaker;
    }

    if (this.ui.dialogueSpeaker) {
      this.ui.dialogueSpeaker.textContent = line.speaker;
    }

    if (this.ui.dialogueText) {
      this.ui.dialogueText.textContent = line.text;
    }

    this.ui.dialogueBox?.classList.remove("hidden");
  }

  private advanceDialogue(): boolean {
    if (!this.activeDialogue && this.dialogueQueue.length === 0) {
      return false;
    }

    this.dialogueInputCooldown = 0.16;
    this.showNextDialogue();
    return true;
  }

  private clearDialogue(): void {
    this.dialogueQueue.length = 0;
    this.activeDialogue = undefined;
    this.ui.dialogueBox?.classList.add("hidden");
  }

  private resetRun(): void {
    this.clearEntities();
    this.levelTime = 0;
    this.nextWaveIndex = 0;
    this.playerHp = 10;
    this.score = 0;
    this.combo = 1;
    this.comboTimer = 0;
    this.specialCharges = 3;
    this.fireCooldown = 0;
    this.playerInvulnerable = 0;
    this.hitFlash = 0;
    this.enemyFireSeed = 0;
    this.shake = 0;
    this.specialWasDown = false;
    this.barrelRollTimer = 0;
    this.barrelRollCooldown = 0;
    this.barrelRollDirection = 1;
    this.barrelRollWasDown = false;
    this.dialogueInputCooldown = 0;
    this.bossDialogueQueued = false;
    this.bossDefeatDialogueQueued = false;
    this.bossDefeatExplosionTimer = 0;
    this.bossDefeatCameraTimer = 0;
    this.playerCrashTimer = 0;
    this.playerCrashExploded = false;
    this.boss = undefined;
    this.clearDialogue();
    this.player.position.set(0, 0, PLAYER_Z);
    this.player.rotation.set(0, 0, 0);
    this.player.visible = true;
    this.playerVelocity.set(0, 0);
    this.updateUi();
  }

  private clearEntities(): void {
    for (const projectile of this.projectiles) {
      this.scene.remove(projectile.mesh);
    }
    this.projectiles.length = 0;

    for (const enemy of this.enemies) {
      this.scene.remove(enemy.group);
    }
    this.enemies.length = 0;

    for (const burst of this.bursts) {
      for (const particle of burst.particles) {
        this.scene.remove(particle.mesh);
      }
    }
    this.bursts.length = 0;

    for (const marker of this.hitMarkers) {
      this.scene.remove(marker.mesh);
    }
    this.hitMarkers.length = 0;

    for (const explosion of this.starBombExplosions) {
      for (const line of explosion.lines) {
        line.mesh.material.dispose();
      }
      this.scene.remove(explosion.group);
    }
    this.starBombExplosions.length = 0;

    for (const particle of this.thrusterParticles) {
      this.scene.remove(particle.mesh);
      particle.mesh.geometry.dispose();
      particle.mesh.material.dispose();
    }
    this.thrusterParticles.length = 0;

    if (this.boss) {
      this.scene.remove(this.boss.group);
    }
  }

  private clearHostilesForVictory(): void {
    for (const projectile of this.projectiles) {
      this.scene.remove(projectile.mesh);
    }
    this.projectiles.length = 0;

    for (const enemy of this.enemies) {
      this.scene.remove(enemy.group);
    }
    this.enemies.length = 0;
  }

  private loop = (): void => {
    requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 1 / 30);

    this.updateGamepad();
    this.updateGamepadUiActions();

    if (this.mode === "playing") {
      this.update(dt);
    } else {
      this.updateBackground(dt);
    }

    this.render();
  };

  private updateGamepad(): void {
    const gamepad = this.getActiveGamepad();

    if (!gamepad) {
      this.resetGamepadState();
      return;
    }

    const previousFire = this.gamepad.fire;
    const previousSpecial = this.gamepad.special;
    const previousRoll = this.gamepad.roll;
    const previousPause = this.gamepad.pause;

    const leftStickX = this.normalizeGamepadAxis(gamepad.axes[0] ?? 0);
    const leftStickY = -this.normalizeGamepadAxis(gamepad.axes[1] ?? 0);
    const dpadX = this.readGamepadButton(gamepad, 15) - this.readGamepadButton(gamepad, 14);
    const dpadY = this.readGamepadButton(gamepad, 12) - this.readGamepadButton(gamepad, 13);

    const moveX = THREE.MathUtils.clamp(leftStickX + dpadX, -1, 1);
    const moveY = THREE.MathUtils.clamp(leftStickY + dpadY, -1, 1);
    const fire =
      this.isGamepadButtonPressed(gamepad, 0) ||
      this.isGamepadButtonPressed(gamepad, 5) ||
      this.readGamepadButton(gamepad, 7) > 0.35;
    const special =
      this.isGamepadButtonPressed(gamepad, 1) ||
      this.isGamepadButtonPressed(gamepad, 3) ||
      this.readGamepadButton(gamepad, 6) > 0.35;
    const rollRight = this.isGamepadButtonPressed(gamepad, 2);
    const rollLeft = this.isGamepadButtonPressed(gamepad, 4);
    const roll = rollRight || rollLeft;
    const rollDirection: -1 | 1 = rollLeft && !rollRight ? -1 : 1;
    const pause = this.isGamepadButtonPressed(gamepad, 8) || this.isGamepadButtonPressed(gamepad, 9);

    this.gamepad.connected = true;
    this.gamepad.moveX = moveX;
    this.gamepad.moveY = moveY;
    this.gamepad.fire = fire;
    this.gamepad.firePressed = fire && !previousFire;
    this.gamepad.special = special;
    this.gamepad.specialPressed = special && !previousSpecial;
    this.gamepad.roll = roll;
    this.gamepad.rollPressed = roll && !previousRoll;
    this.gamepad.rollDirection = Math.abs(moveX) > 0.25 ? (moveX < 0 ? -1 : 1) : rollDirection;
    this.gamepad.pause = pause;
    this.gamepad.pausePressed = pause && !previousPause;

    if (
      Math.abs(moveX) > 0 ||
      Math.abs(moveY) > 0 ||
      fire ||
      special ||
      roll ||
      pause
    ) {
      this.lastControlMethod = "gamepad";
      this.audio.resume();
    }
  }

  private updateGamepadUiActions(): void {
    if (!this.gamepad.connected) {
      return;
    }

    if (this.mode === "menu" && (this.gamepad.firePressed || this.gamepad.pausePressed)) {
      this.start();
      return;
    }

    if ((this.mode === "complete" || this.mode === "gameover") && (this.gamepad.firePressed || this.gamepad.pausePressed)) {
      this.start();
      return;
    }

    if (this.mode === "paused" && this.gamepad.firePressed) {
      this.togglePause();
      return;
    }

    if (this.mode === "playing" && this.gamepad.firePressed && this.advanceDialogue()) {
      return;
    }

    if ((this.mode === "playing" || this.mode === "paused") && this.gamepad.pausePressed) {
      this.togglePause();
    }
  }

  private getActiveGamepad(): Gamepad | undefined {
    if (typeof navigator.getGamepads !== "function") {
      return undefined;
    }

    const gamepads = navigator.getGamepads();

    if (this.activeGamepadIndex !== undefined) {
      const activeGamepad = gamepads[this.activeGamepadIndex];

      if (activeGamepad?.connected) {
        return activeGamepad;
      }
    }

    const firstConnectedGamepad = Array.from(gamepads).find((gamepad) => gamepad?.connected);
    this.activeGamepadIndex = firstConnectedGamepad?.index;
    return firstConnectedGamepad ?? undefined;
  }

  private resetGamepadState(): void {
    this.gamepad.connected = false;
    this.gamepad.moveX = 0;
    this.gamepad.moveY = 0;
    this.gamepad.fire = false;
    this.gamepad.firePressed = false;
    this.gamepad.special = false;
    this.gamepad.specialPressed = false;
    this.gamepad.roll = false;
    this.gamepad.rollPressed = false;
    this.gamepad.rollDirection = 1;
    this.gamepad.pause = false;
    this.gamepad.pausePressed = false;
  }

  private normalizeGamepadAxis(value: number): number {
    const magnitude = Math.abs(value);

    if (magnitude < GAMEPAD_DEADZONE) {
      return 0;
    }

    const normalized = (magnitude - GAMEPAD_DEADZONE) / (1 - GAMEPAD_DEADZONE);
    return Math.sign(value) * Math.pow(normalized, 0.82);
  }

  private readGamepadButton(gamepad: Gamepad, index: number): number {
    return gamepad.buttons[index]?.value ?? 0;
  }

  private isGamepadButtonPressed(gamepad: Gamepad, index: number): boolean {
    const button = gamepad.buttons[index];
    return Boolean(button?.pressed || (button?.value ?? 0) > 0.55);
  }

  private rumble(duration: number, weakMagnitude: number, strongMagnitude: number): void {
    const gamepad = this.getActiveGamepad() as GamepadWithVibration | undefined;
    const actuator = gamepad?.vibrationActuator;

    if (!actuator) {
      return;
    }

    void actuator.playEffect("dual-rumble", {
      duration,
      weakMagnitude,
      strongMagnitude
    }).catch(() => undefined);
  }

  private update(dt: number): void {
    this.dialogueInputCooldown = Math.max(0, this.dialogueInputCooldown - dt);

    if (this.isGameplayPausedByDialogue()) {
      this.updateUi();
      return;
    }

    if (this.bossDefeatExplosionTimer > 0) {
      this.updateBossDefeatExplosion(dt);
      return;
    }

    if (this.bossDefeatCameraTimer > 0) {
      this.updateBossDefeatCamera(dt);
      return;
    }

    if (this.playerCrashTimer > 0) {
      this.updatePlayerCrash(dt);
      return;
    }

    this.levelTime += dt;
    this.updateBackground(dt);
    this.updateBarrelRoll(dt);
    this.updatePlayer(dt);
    this.updateWeapons(dt);
    this.updateWaves();

    if (this.isGameplayPausedByDialogue()) {
      this.updateUi();
      return;
    }

    this.playerInvulnerable = Math.max(0, this.playerInvulnerable - dt);
    this.hitFlash = Math.max(0, this.hitFlash - dt * 1.8);
    this.updateEnemies(dt);
    this.updateBoss(dt);
    this.updateProjectiles(dt);
    this.updateBursts(dt);
    this.updateHitMarkers(dt);
    this.handleCollisions();
    this.updateCamera(dt);
    this.updateUi();

    if (this.playerHp <= 0) {
      this.startPlayerCrash();
    }
  }

  private isGameplayPausedByDialogue(): boolean {
    return Boolean(this.activeDialogue);
  }

  private updateBackground(dt: number): void {
    if (this.starField) {
      const positions = this.starField.geometry.getAttribute("position") as THREE.BufferAttribute;

      for (let i = 0; i < positions.count; i += 1) {
        const z = positions.getZ(i) + 34 * dt;
        positions.setZ(i, z > 18 ? THREE.MathUtils.randFloat(-120, -105) : z);
      }

      positions.needsUpdate = true;
    }

    for (const asteroid of this.asteroids) {
      asteroid.mesh.position.z += 11 * dt;
      asteroid.mesh.rotation.x += dt * 0.22;
      asteroid.mesh.rotation.y += dt * 0.17;

      if (asteroid.mesh.position.z > 16) {
        this.resetAsteroid(asteroid, true);
      }
    }
  }

  private updateBarrelRoll(dt: number): void {
    this.barrelRollCooldown = Math.max(0, this.barrelRollCooldown - dt);

    if (this.barrelRollTimer <= 0) {
      return;
    }

    this.barrelRollTimer = Math.max(0, this.barrelRollTimer - dt);

    if (this.barrelRollTimer === 0) {
      this.player.rotation.z = this.normalizeAngle(this.player.rotation.z);
    }
  }

  private startBarrelRoll(direction: -1 | 1): boolean {
    if (this.mode !== "playing" || this.activeDialogue || this.dialogueInputCooldown > 0) {
      return false;
    }

    if (this.barrelRollTimer > 0 || this.barrelRollCooldown > 0) {
      return false;
    }

    this.barrelRollDirection = direction;
    this.barrelRollTimer = BARREL_ROLL_DURATION;
    this.barrelRollCooldown = BARREL_ROLL_COOLDOWN;
    this.shake = Math.max(this.shake, 0.16);
    this.audio.barrelRoll();
    this.rumble(150, 0.22, 0.16);
    this.createBurst(this.player.position, 0x70f3f0, 18, 7);
    return true;
  }

  private isBarrelRolling(): boolean {
    return this.barrelRollTimer > 0;
  }

  private getRollInputDirection(): -1 | 1 {
    const keyboardLeft = this.keys.has("KeyQ");
    const keyboardRight = this.keys.has("KeyE");

    if (keyboardLeft !== keyboardRight) {
      return keyboardLeft ? -1 : 1;
    }

    if (this.gamepad.roll) {
      return this.gamepad.rollDirection;
    }

    if (Math.abs(this.playerVelocity.x) > 0.25) {
      return this.playerVelocity.x < 0 ? -1 : 1;
    }

    return this.barrelRollDirection === 1 ? -1 : 1;
  }

  private normalizeAngle(angle: number): number {
    return THREE.MathUtils.euclideanModulo(angle + Math.PI, Math.PI * 2) - Math.PI;
  }

  private updatePlayer(dt: number): void {
    const keyboardX =
      (this.keys.has("KeyD") || this.keys.has("ArrowRight") ? 1 : 0) -
      (this.keys.has("KeyA") || this.keys.has("ArrowLeft") ? 1 : 0);
    const keyboardY =
      (this.keys.has("KeyW") || this.keys.has("ArrowUp") ? 1 : 0) -
      (this.keys.has("KeyS") || this.keys.has("ArrowDown") ? 1 : 0);
    const gamepadX = this.gamepad.connected ? this.gamepad.moveX : 0;
    const gamepadY = this.gamepad.connected ? this.gamepad.moveY : 0;
    const manualX = keyboardX !== 0 ? keyboardX : gamepadX;
    const manualY = keyboardY !== 0 ? keyboardY : gamepadY;
    const hasManualX = Math.abs(manualX) > 0.001;
    const hasManualY = Math.abs(manualY) > 0.001;
    const usingKeyboardX = keyboardX !== 0;
    const usingKeyboardY = keyboardY !== 0;

    const targetX =
      hasManualX
        ? this.player.position.x + manualX * (usingKeyboardX ? KEYBOARD_MOVE_SPEED_X : GAMEPAD_MOVE_SPEED_X) * dt
        : this.lastControlMethod === "gamepad"
          ? this.player.position.x
          : this.pointer.x * PLAYER_LIMIT_X;
    const targetY =
      hasManualY
        ? this.player.position.y + manualY * (usingKeyboardY ? KEYBOARD_MOVE_SPEED_Y : GAMEPAD_MOVE_SPEED_Y) * dt
        : this.lastControlMethod === "gamepad"
          ? this.player.position.y
          : this.pointer.y * PLAYER_LIMIT_Y;

    const clampedX = THREE.MathUtils.clamp(targetX, -PLAYER_LIMIT_X, PLAYER_LIMIT_X);
    const clampedY = THREE.MathUtils.clamp(targetY, -PLAYER_LIMIT_Y, PLAYER_LIMIT_Y);
    const previousX = this.player.position.x;
    const previousY = this.player.position.y;

    this.player.position.x = hasManualX ? clampedX : THREE.MathUtils.damp(this.player.position.x, clampedX, 10, dt);
    this.player.position.y = hasManualY ? clampedY : THREE.MathUtils.damp(this.player.position.y, clampedY, 10, dt);
    this.player.position.z = PLAYER_Z;

    this.playerVelocity.set(
      (this.player.position.x - previousX) / Math.max(dt, 0.001),
      (this.player.position.y - previousY) / Math.max(dt, 0.001)
    );

    const baseBank = -this.playerVelocity.x * 0.035;
    const basePitch = this.playerVelocity.y * 0.02;

    if (this.isBarrelRolling()) {
      const progress = 1 - this.barrelRollTimer / BARREL_ROLL_DURATION;
      const easedProgress = THREE.MathUtils.smoothstep(progress, 0, 1);
      this.player.rotation.z = baseBank + this.barrelRollDirection * Math.PI * 2 * easedProgress;
      this.player.rotation.x = THREE.MathUtils.damp(this.player.rotation.x, basePitch * 0.55, 10, dt);
    } else {
      this.player.rotation.z = THREE.MathUtils.damp(this.normalizeAngle(this.player.rotation.z), baseBank, 8, dt);
      this.player.rotation.x = THREE.MathUtils.damp(this.player.rotation.x, basePitch, 8, dt);
    }

    const rolling = this.isBarrelRolling();
    const shieldFlash = this.playerInvulnerable > 0 || rolling ? 1 + Math.sin(this.levelTime * 42) * 0.08 : 1;
    this.player.scale.setScalar(shieldFlash);

    if (this.shieldMesh) {
      const visible = this.hitFlash > 0 || this.playerInvulnerable > 0 || rolling;
      this.shieldMesh.visible = visible;
      this.shieldMesh.material.color.setHex(rolling ? 0x70f3f0 : 0xff6b35);
      this.shieldMesh.material.opacity = visible
        ? THREE.MathUtils.clamp(
            0.08 + this.hitFlash * 0.45 + (rolling ? 0.32 : 0) + Math.sin(this.levelTime * 34) * 0.05,
            0.05,
            0.68
          )
        : 0;
      this.shieldMesh.rotation.y += dt * 4;
      this.shieldMesh.rotation.z -= dt * 2.2;
    }

    if (this.rollRingMesh) {
      this.rollRingMesh.visible = rolling;
      this.rollRingMesh.material.opacity = rolling ? THREE.MathUtils.clamp(0.34 + Math.sin(this.levelTime * 40) * 0.18, 0.16, 0.58) : 0;
      this.rollRingMesh.rotation.y += dt * this.barrelRollDirection * 10;
      this.rollRingMesh.rotation.z += dt * this.barrelRollDirection * 16;
      this.rollRingMesh.scale.setScalar(rolling ? 1.52 + Math.sin(this.levelTime * 30) * 0.08 : 1.52);
    }

    this.updateThrusters(dt);
  }

  private updateThrusters(dt: number): void {
    const movementBoost = THREE.MathUtils.clamp(this.playerVelocity.length() / 18, 0, 0.55);
    const firing =
      this.keys.has("Space") ||
      this.keys.has("PointerFire") ||
      this.keys.has("Enter") ||
      this.gamepad.fire;
    const fireBoost = firing ? 0.38 : 0;
    const damageBoost = this.playerInvulnerable > 0 ? 0.16 : 0;
    const thrust = 0.78 + movementBoost + fireBoost + damageBoost;

    for (const thruster of this.thrusters) {
      const fastPulse = 0.5 + Math.sin(this.levelTime * 34 + thruster.phase) * 0.5;
      const slowPulse = 0.5 + Math.sin(this.levelTime * 13 + thruster.phase * 1.7) * 0.5;
      const width = thruster.baseScale * (0.48 + fastPulse * 0.18 + movementBoost * 0.08);
      const length = thruster.baseScale * (0.5 + thrust * 0.54 + fastPulse * 0.22);
      const coreWidth = thruster.baseScale * (0.3 + slowPulse * 0.08);
      const coreLength = thruster.baseScale * (0.42 + thrust * 0.42 + fastPulse * 0.16);
      const flareScale = thruster.baseScale * (0.34 + thrust * 0.1 + slowPulse * 0.14);

      thruster.flame.scale.set(width, length, width);
      thruster.core.scale.set(coreWidth, coreLength, coreWidth);
      thruster.flare.scale.setScalar(flareScale);
      thruster.flare.rotation.z += dt * (5.8 + fastPulse * 3.4);

      thruster.flame.material.opacity = THREE.MathUtils.clamp(0.36 + thrust * 0.18 + fastPulse * 0.2, 0.28, 0.8);
      thruster.core.material.opacity = THREE.MathUtils.clamp(0.68 + thrust * 0.18 + slowPulse * 0.18, 0.55, 1);
      thruster.flare.material.opacity = THREE.MathUtils.clamp(0.08 + thrust * 0.08 + slowPulse * 0.1, 0.08, 0.32);
      thruster.light.intensity = 1.7 + thrust * 2.4 + fastPulse * 0.95;
      thruster.light.distance = 3.8 + thrust * 2.7;

      const spawnRate = 42 + thrust * 28 + movementBoost * 24;
      thruster.spawnDebt += dt * spawnRate;

      while (thruster.spawnDebt >= 1 && this.thrusterParticles.length < 180) {
        this.spawnThrusterParticle(thruster, thrust);
        thruster.spawnDebt -= 1;
      }

      if (this.thrusterParticles.length >= 180) {
        thruster.spawnDebt = 0;
      }
    }

    this.updateThrusterParticles(dt);
  }

  private spawnThrusterParticle(thruster: ThrusterFx, thrust: number): void {
    const material = new THREE.LineBasicMaterial({
      color: Math.random() > 0.72 ? 0xffffff : Math.random() > 0.5 ? 0xb8fff7 : 0x27e8ff,
      transparent: true,
      opacity: 0.95,
      depthTest: false,
      depthWrite: false,
      fog: false,
      linewidth: 2,
      blending: THREE.AdditiveBlending
    });
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(6);
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mesh = new THREE.Line(geometry, material);

    thruster.flare.getWorldPosition(this.thrusterEmitterPosition);
    this.thrusterDirection.set(0, 0, 1).applyQuaternion(this.player.quaternion).normalize();
    this.thrusterJitter
      .set(
        THREE.MathUtils.randFloatSpread(0.46),
        THREE.MathUtils.randFloatSpread(0.3),
        THREE.MathUtils.randFloat(-0.08, 0.44)
      )
      .applyQuaternion(this.player.quaternion);

    const position = this.thrusterEmitterPosition
      .clone()
      .addScaledVector(this.thrusterDirection, THREE.MathUtils.randFloat(0.44, 0.92))
      .addScaledVector(this.thrusterJitter, 0.34);

    const maxLife = THREE.MathUtils.randFloat(0.3, 0.48);
    const velocity = this.thrusterDirection.clone().multiplyScalar(5.2 + thrust * 2.7 + THREE.MathUtils.randFloat(0, 2.4));
    velocity.x += THREE.MathUtils.randFloatSpread(1.25) - this.playerVelocity.x * 0.018;
    velocity.y += THREE.MathUtils.randFloatSpread(0.95) - this.playerVelocity.y * 0.014;
    velocity.z += THREE.MathUtils.randFloat(0.2, 1.1);
    const length = THREE.MathUtils.randFloat(1.05, 2.05) * thruster.baseScale * (0.85 + thrust * 0.28);

    this.writeThrusterTrail(mesh, position, velocity, length);
    this.scene.add(mesh);
    this.thrusterParticles.push({
      mesh,
      position,
      velocity,
      life: maxLife,
      maxLife,
      length
    });
  }

  private updateThrusterParticles(dt: number): void {
    for (let i = this.thrusterParticles.length - 1; i >= 0; i -= 1) {
      const particle = this.thrusterParticles[i];
      particle.life -= dt;

      if (particle.life <= 0) {
        this.scene.remove(particle.mesh);
        particle.mesh.geometry.dispose();
        particle.mesh.material.dispose();
        this.thrusterParticles.splice(i, 1);
        continue;
      }

      const progress = 1 - particle.life / particle.maxLife;
      const fade = Math.pow(1 - progress, 1.35);
      particle.position.addScaledVector(particle.velocity, dt);
      particle.velocity.x = THREE.MathUtils.damp(particle.velocity.x, 0, 2.2, dt);
      particle.velocity.y = THREE.MathUtils.damp(particle.velocity.y, 0, 2.2, dt);
      this.writeThrusterTrail(particle.mesh, particle.position, particle.velocity, particle.length * (0.75 + progress * 0.65));
      particle.mesh.material.opacity = fade * (0.9 + Math.sin(this.levelTime * 38 + i) * 0.08);
    }
  }

  private writeThrusterTrail(
    mesh: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>,
    position: THREE.Vector3,
    velocity: THREE.Vector3,
    length: number
  ): void {
    const direction = velocity.clone().normalize();
    const tail = position.clone().addScaledVector(direction, -length);
    const positions = mesh.geometry.getAttribute("position") as THREE.BufferAttribute;
    positions.setXYZ(0, position.x, position.y, position.z);
    positions.setXYZ(1, tail.x, tail.y, tail.z);
    positions.needsUpdate = true;
  }

  private updateWeapons(dt: number): void {
    this.fireCooldown -= dt;

    const firing =
      this.keys.has("Space") ||
      this.keys.has("PointerFire") ||
      this.keys.has("Enter") ||
      this.gamepad.fire;

    const specialDown =
      this.keys.has("ShiftLeft") ||
      this.keys.has("ShiftRight") ||
      this.keys.has("PointerSpecial") ||
      this.gamepad.special;
    const rollDown = this.keys.has("KeyQ") || this.keys.has("KeyE") || this.gamepad.roll;

    if (this.activeDialogue || this.dialogueInputCooldown > 0) {
      this.specialWasDown = specialDown;
      this.barrelRollWasDown = rollDown;
      return;
    }

    if (rollDown && !this.barrelRollWasDown) {
      this.startBarrelRoll(this.getRollInputDirection());
    }

    if (firing) {
      this.firePlayerVolley();
    }

    if (specialDown && !this.specialWasDown && this.specialCharges > 0) {
      this.useSpecial();
    }

    this.specialWasDown = specialDown;
    this.barrelRollWasDown = rollDown;
  }

  private firePlayerVolley(): void {
    if (this.mode !== "playing" || this.fireCooldown > 0 || this.activeDialogue || this.dialogueInputCooldown > 0) {
      return;
    }

    this.firePlayerShot(-0.28);
    this.firePlayerShot(0.28);
    this.audio.playerShot();
    this.rumble(36, 0.08, 0.02);
    this.fireCooldown = 0.13;
  }

  private firePlayerShot(offsetX: number): void {
    const position = this.player.position.clone();
    position.x += offsetX;
    position.z -= 0.9;
    const velocity = new THREE.Vector3(0, 0, -46);
    const mesh = this.createLaserProjectile(position, velocity, "player", 1.06);

    this.projectiles.push({
      mesh,
      velocity,
      team: "player",
      damage: 1,
      radius: 0.26,
      life: 2.3,
      age: 0,
      active: true
    });
    this.scene.add(mesh);
  }

  private createLaserProjectile(
    position: THREE.Vector3,
    velocity: THREE.Vector3,
    team: ProjectileTeam,
    scale: number
  ): THREE.Group {
    const isPlayer = team === "player";
    const isBossLaser = !isPlayer && scale >= 1.45;
    const group = new THREE.Group();
    group.position.copy(position);
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), velocity.clone().normalize());
    group.userData.laserEffect = {
      seed: Math.random() * Math.PI * 2,
      isBossLaser
    };

    const tagLaserPart = (object: THREE.Object3D, role: string, spin = 0): void => {
      object.userData.laserRole = role;
      object.userData.baseScale = object.scale.clone();
      object.userData.basePosition = object.position.clone();
      object.userData.baseRotationZ = object.rotation.z;
      object.userData.seed = Math.random() * Math.PI * 2;
      object.userData.spin = spin;
    };

    const coreWidth = isPlayer ? 0.78 : isBossLaser ? 1.16 : 0.82;
    const coreLength = isPlayer ? 1.74 : isBossLaser ? 2.36 : 1.36;
    const glowWidth = isPlayer ? 2.25 : isBossLaser ? 1.5 : 2.05;
    const glowLength = isPlayer ? 1.94 : isBossLaser ? 2.18 : 1.52;
    const beamWidth = isPlayer ? 0.34 : isBossLaser ? 0.3 : 0.3;
    const beamLength = isPlayer ? 2.45 : isBossLaser ? 2.6 : 1.92;
    const warmEnergy = isPlayer ? this.materials.laserArcBlue : this.materials.laserArcWarm;
    const blueEnergy = isPlayer ? this.materials.laserArcWarm : this.materials.laserArcBlue;
    const glareMaterial = isPlayer ? this.materials.playerLaserGlare : this.materials.enemyLaserGlare;
    const beamMaterial = isPlayer ? this.materials.playerLaserBeam : this.materials.enemyLaserBeam;

    const beamA = new THREE.Mesh(this.laserBeamGeometry, beamMaterial);
    beamA.rotation.x = Math.PI / 2;
    beamA.scale.set(beamWidth, beamLength, 1);
    tagLaserPart(beamA, "beam");
    group.add(beamA);

    const beamB = new THREE.Mesh(this.laserBeamGeometry, beamMaterial);
    beamB.rotation.y = Math.PI / 2;
    beamB.scale.set(beamLength * 0.92, beamWidth * 0.76, 1);
    tagLaserPart(beamB, "beam");
    group.add(beamB);

    const glow = new THREE.Mesh(
      this.laserCoreGeometry,
      isPlayer ? this.materials.playerLaserGlow : this.materials.enemyLaserGlow
    );
    glow.rotation.x = Math.PI / 2;
    glow.scale.set(glowWidth, glowLength, glowWidth);
    tagLaserPart(glow, "body");
    group.add(glow);

    const core = new THREE.Mesh(
      this.laserCoreGeometry,
      isPlayer ? this.materials.playerLaserCore : this.materials.enemyLaserCore
    );
    core.rotation.x = Math.PI / 2;
    core.scale.set(coreWidth, coreLength, coreWidth);
    tagLaserPart(core, "body");
    group.add(core);

    if (!isBossLaser) {
      const tailBloom = new THREE.Sprite(glareMaterial);
      tailBloom.position.z = beamLength * 0.46;
      tailBloom.scale.set(isPlayer ? 0.52 : 0.4, isPlayer ? 0.52 : 0.4, 1);
      tagLaserPart(tailBloom, "bloom");
      group.add(tailBloom);

      const headBloom = new THREE.Sprite(glareMaterial);
      headBloom.position.z = beamLength * -0.48;
      headBloom.scale.set(isPlayer ? 0.32 : 0.26, isPlayer ? 0.32 : 0.26, 1);
      tagLaserPart(headBloom, "bloom");
      group.add(headBloom);
    }

    const arcA = new THREE.Mesh(this.laserArcGeometryA, blueEnergy);
    arcA.scale.setScalar(isBossLaser ? 0.92 : 1.02);
    tagLaserPart(arcA, "arc", isPlayer ? 2.6 : -2.1);
    group.add(arcA);

    const arcB = new THREE.Mesh(this.laserArcGeometryB, warmEnergy);
    arcB.rotation.z = isPlayer ? Math.PI * 0.45 : Math.PI * -0.2;
    arcB.scale.setScalar(isBossLaser ? 0.88 : 0.96);
    tagLaserPart(arcB, "arc", isPlayer ? -1.9 : 2.4);
    group.add(arcB);

    if (isBossLaser || isPlayer) {
      const arcC = new THREE.Mesh(this.laserArcGeometryC, blueEnergy);
      arcC.rotation.z = Math.PI * 0.9;
      arcC.scale.setScalar(isBossLaser ? 0.96 : 0.9);
      tagLaserPart(arcC, "arc", isPlayer ? 1.6 : -2.8);
      group.add(arcC);
    }

    const sparkCount = isBossLaser ? 5 : 3;

    for (let i = 0; i < sparkCount; i += 1) {
      const spark = new THREE.Sprite(glareMaterial);
      const t = (i + 1) / (sparkCount + 1);
      const angle = i * 2.35 + (isPlayer ? 0.4 : 1.1);
      const radius = (isBossLaser ? 0.18 : 0.11) * (0.7 + Math.sin(t * Math.PI) * 0.6);
      spark.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, THREE.MathUtils.lerp(beamLength * 0.36, beamLength * -0.38, t));
      spark.scale.set(isBossLaser ? 0.16 : 0.085, isBossLaser ? 0.04 : 0.026, 1);
      spark.rotation.z = angle;
      tagLaserPart(spark, "spark");
      group.add(spark);
    }

    if (!isBossLaser) {
      const glare = new THREE.Sprite(glareMaterial);
      const glareScale = isPlayer ? 0.24 : 0.22;
      glare.scale.set(glareScale, glareScale, 1);
      tagLaserPart(glare, "bloom");
      group.add(glare);
    }

    group.scale.setScalar(scale);
    return group;
  }

  private createStarBombProjectile(position: THREE.Vector3, velocity: THREE.Vector3): THREE.Group {
    const group = new THREE.Group();
    group.position.copy(position);
    group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, -1), velocity.clone().normalize());
    group.userData.starBombEffect = {
      seed: Math.random() * Math.PI * 2
    };

    const core = new THREE.Mesh(
      this.starBombCoreGeometry,
      new THREE.MeshBasicMaterial({
        color: 0xf7ffff,
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    core.userData.starBombRole = "core";
    group.add(core);

    const shell = new THREE.Mesh(
      this.starBombCoreGeometry,
      new THREE.MeshBasicMaterial({
        color: 0x70f3f0,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    shell.scale.setScalar(1.75);
    shell.userData.starBombRole = "shell";
    group.add(shell);

    for (const rotation of [
      new THREE.Euler(Math.PI / 2, 0, 0),
      new THREE.Euler(0, Math.PI / 2, 0),
      new THREE.Euler(0, 0, Math.PI / 2)
    ]) {
      const ring = new THREE.Mesh(
        this.starBombRingGeometry,
        new THREE.MeshBasicMaterial({
          color: 0xfff1a8,
          transparent: true,
          opacity: 0.82,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending
        })
      );
      ring.rotation.copy(rotation);
      ring.userData.starBombRole = "ring";
      group.add(ring);
    }

    const flare = new THREE.Sprite(this.materials.playerLaserGlare.clone());
    flare.scale.set(1.8, 1.8, 1);
    flare.userData.starBombRole = "flare";
    group.add(flare);

    group.scale.setScalar(1.06);
    return group;
  }

  private useSpecial(): void {
    this.specialCharges -= 1;
    this.audio.special();
    this.rumble(130, 0.28, 0.18);

    const position = this.player.position.clone();
    position.z -= 1.18;
    const velocity = new THREE.Vector3(0, 0, -27);
    const mesh = this.createStarBombProjectile(position, velocity);

    this.projectiles.push({
      mesh,
      velocity,
      team: "player",
      kind: "starbomb",
      damage: 22,
      radius: 0.72,
      life: 4.2,
      age: 0,
      active: true
    });
    this.scene.add(mesh);
  }

  private updateWaves(): void {
    while (this.nextWaveIndex < WAVES.length && this.levelTime >= WAVES[this.nextWaveIndex].at) {
      const wave = WAVES[this.nextWaveIndex];
      this.nextWaveIndex += 1;

      if (wave.action === "spawn" && wave.kind && wave.count && wave.formation) {
        this.spawnWave(wave.kind, wave.count, wave.formation);
      }

      if (wave.action === "boss") {
        this.spawnBoss();
      }
    }
  }

  private spawnWave(kind: EnemyKind, count: number, formation: "line" | "vee" | "arc"): void {
    const spacing = formation === "line" ? 1.85 : 1.35;
    const baseZ = -62;

    for (let i = 0; i < count; i += 1) {
      const centered = i - (count - 1) / 2;
      let x = centered * spacing;
      let y = THREE.MathUtils.randFloat(-0.6, 3.4);
      let z = baseZ - i * 1.4;

      if (formation === "vee") {
        y = 2.8 - Math.abs(centered) * 0.35;
        z -= Math.abs(centered) * 1.8;
      }

      if (formation === "arc") {
        x = Math.sin((i / Math.max(count - 1, 1)) * Math.PI * 2) * 5.6;
        y = 1.5 + Math.cos((i / Math.max(count - 1, 1)) * Math.PI) * 2.1;
        z -= Math.abs(centered) * 0.8;
      }

      this.spawnEnemy(kind, new THREE.Vector3(x, y, z));
    }
  }

  private spawnEnemy(kind: EnemyKind, position: THREE.Vector3): void {
    const group = new THREE.Group();
    let mesh: THREE.Mesh;

    if (kind === "scout") {
      mesh = new THREE.Mesh(this.scoutGeometry, this.materials.scout);
      group.add(mesh);
      const wing = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.18), this.materials.scout);
      group.add(wing);
    } else if (kind === "bruiser") {
      mesh = new THREE.Mesh(this.bruiserGeometry, this.materials.bruiser);
      group.add(mesh);
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10), this.materials.enemyLaserGlow);
      core.position.z = 0.48;
      group.add(core);
    } else if (kind === "raider") {
      const addPart = (
        partPosition: THREE.Vector3,
        partScale: THREE.Vector3,
        material: THREE.Material,
        rotation = new THREE.Euler()
      ): THREE.Mesh => {
        const part = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), material);
        part.position.copy(partPosition);
        part.scale.copy(partScale);
        part.rotation.copy(rotation);
        group.add(part);
        return part;
      };

      mesh = addPart(
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.46, 0.28, 1.15),
        this.materials.piercer
      );
      addPart(
        new THREE.Vector3(0, 0.22, 0.08),
        new THREE.Vector3(0.34, 0.16, 0.34),
        this.materials.cockpitBlue
      );
      addPart(
        new THREE.Vector3(0, -0.02, 0.72),
        new THREE.Vector3(0.28, 0.18, 0.42),
        this.materials.playerOrange
      );

      for (const side of [-1, 1]) {
        addPart(
          new THREE.Vector3(side * 0.58, -0.03, 0.08),
          new THREE.Vector3(0.86, 0.08, 0.32),
          this.materials.bruiser,
          new THREE.Euler(0, side * 0.22, side * -0.08)
        );
        addPart(
          new THREE.Vector3(side * 0.98, -0.08, -0.14),
          new THREE.Vector3(0.34, 0.08, 0.26),
          this.materials.playerOrange,
          new THREE.Euler(0, side * 0.28, side * -0.14)
        );
      }

      const engineGlow = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 12, 8),
        this.materials.enemyLaserGlow
      );
      engineGlow.position.z = -0.66;
      group.add(engineGlow);
    } else {
      mesh = new THREE.Mesh(this.piercerGeometry, this.materials.piercer);
      mesh.rotation.x = -Math.PI / 2;
      group.add(mesh);
    }

    const specs = {
      scout: { hp: 2, speed: 12, radius: 0.78, score: 120 },
      bruiser: { hp: 6, speed: 7.2, radius: 1.1, score: 300 },
      piercer: { hp: 3, speed: 17, radius: 0.82, score: 180 },
      raider: { hp: 5, speed: 14, radius: 0.92, score: 260 }
    } satisfies Record<EnemyKind, { hp: number; speed: number; radius: number; score: number }>;

    const hitShell = new THREE.Mesh(
      this.enemyHitShellGeometry,
      new THREE.MeshBasicMaterial({
        color: kind === "piercer" ? 0xffd166 : 0xfff1df,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending
      })
    );
    hitShell.scale.setScalar(specs[kind].radius * 1.25);
    hitShell.visible = false;
    group.add(hitShell);

    group.position.copy(position);
    this.scene.add(group);

    this.enemies.push({
      group,
      hitShell,
      kind,
      hp: specs[kind].hp,
      radius: specs[kind].radius,
      speed: specs[kind].speed,
      score: specs[kind].score,
      age: 0,
      wobble: Math.random() * Math.PI * 2,
      fireTimer: kind === "raider" ? THREE.MathUtils.randFloat(0.7, 1.45) : THREE.MathUtils.randFloat(0.8, 2.4),
      hitFlash: 0,
      anchorX: THREE.MathUtils.clamp(position.x, -6.6, 6.6),
      anchorY: THREE.MathUtils.clamp(position.y, -0.8, 3.7),
      combatZ: THREE.MathUtils.randFloat(-24, -16)
    });
  }

  private updateEnemies(dt: number): void {
    for (const enemy of this.enemies) {
      enemy.age += dt;
      enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 6);
      enemy.group.scale.setScalar(1 + enemy.hitFlash * 0.18);
      enemy.hitShell.visible = enemy.hitFlash > 0;
      enemy.hitShell.material.opacity = THREE.MathUtils.clamp(enemy.hitFlash * 0.7, 0, 0.72);
      enemy.hitShell.scale.setScalar(enemy.radius * (1.2 + enemy.hitFlash * 0.45));

      if (enemy.kind === "raider") {
        const targetX = THREE.MathUtils.clamp(
          enemy.anchorX + Math.sin(enemy.age * 1.45 + enemy.wobble) * 1.65,
          -7,
          7
        );
        const targetY = THREE.MathUtils.clamp(
          enemy.anchorY + Math.cos(enemy.age * 1.9 + enemy.wobble) * 0.8,
          -1.1,
          3.8
        );
        const targetZ = enemy.combatZ + Math.sin(enemy.age * 0.95 + enemy.wobble) * 2.2;

        enemy.group.position.x = THREE.MathUtils.damp(enemy.group.position.x, targetX, 2.6, dt);
        enemy.group.position.y = THREE.MathUtils.damp(enemy.group.position.y, targetY, 2.8, dt);
        enemy.group.position.z = THREE.MathUtils.damp(enemy.group.position.z, targetZ, 1.65, dt);
        enemy.group.rotation.x = Math.sin(enemy.age * 2.3 + enemy.wobble) * 0.08;
        enemy.group.rotation.y = Math.sin(enemy.age * 1.7 + enemy.wobble) * 0.24;
        enemy.group.rotation.z = -Math.sin(enemy.age * 1.45 + enemy.wobble) * 0.22;

        enemy.fireTimer -= dt;

        if (enemy.fireTimer <= 0 && enemy.group.position.z < PLAYER_Z - 6) {
          this.fireEnemyShot(enemy.group.position, 15.5);
          this.audio.enemyShot();
          enemy.fireTimer = THREE.MathUtils.randFloat(1.05, 1.75);
        }

        continue;
      }

      enemy.group.position.z += enemy.speed * dt;
      enemy.group.rotation.x += dt * 0.7;
      enemy.group.rotation.y += dt * 0.9;

      if (enemy.kind === "scout") {
        enemy.group.position.x += Math.sin(enemy.age * 3 + enemy.wobble) * dt * 1.3;
        enemy.group.position.y += Math.cos(enemy.age * 2.2 + enemy.wobble) * dt * 0.55;
      }

      if (enemy.kind === "bruiser") {
        enemy.group.position.x += Math.sin(enemy.age * 1.7 + enemy.wobble) * dt * 0.75;
        enemy.fireTimer -= dt;

        if (enemy.fireTimer <= 0 && enemy.group.position.z < PLAYER_Z - 4) {
          this.fireEnemyShot(enemy.group.position, 13);
          this.audio.enemyShot();
          enemy.fireTimer = 1.7 + Math.sin(this.enemyFireSeed++) * 0.25;
        }
      }

      if (enemy.kind === "piercer") {
        enemy.group.position.x += Math.sin(enemy.age * 4.4 + enemy.wobble) * dt * 2.1;
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];

      if (enemy.hp <= 0) {
        this.killEnemy(enemy, i);
      } else if (enemy.kind !== "raider" && enemy.group.position.z > PLAYER_Z + 5) {
        this.scene.remove(enemy.group);
        this.enemies.splice(i, 1);
      }
    }
  }

  private fireEnemyShot(position: THREE.Vector3, speed: number): void {
    const direction = this.player.position.clone().sub(position).normalize();
    const velocity = direction.multiplyScalar(speed);
    const mesh = this.createLaserProjectile(position, velocity, "enemy", 0.86);

    this.projectiles.push({
      mesh,
      velocity,
      team: "enemy",
      damage: 1,
      radius: 0.36,
      life: 5,
      age: 0,
      active: true
    });
    this.scene.add(mesh);
  }

  private killEnemy(enemy: Enemy, index: number): void {
    this.scene.remove(enemy.group);
    this.enemies.splice(index, 1);
    this.score += Math.round(enemy.score * this.combo);
    this.combo = Math.min(this.combo + 0.16, 5);
    this.comboTimer = 2.2;
    this.audio.explosion();
    this.createHitMarker(enemy.group.position, enemy.kind === "piercer" ? 0xffd166 : 0x70f3f0, 1.25);
    this.createBurst(enemy.group.position, enemy.kind === "piercer" ? 0xffd166 : 0x70f3f0, 22, 10);
  }

  private damageAsteroid(asteroid: Asteroid, amount: number, impactPosition: THREE.Vector3): void {
    asteroid.hp -= amount;
    this.audio.hitEnemy();
    this.createHitMarker(impactPosition, 0xfff1df, 0.58);
    this.createBurst(impactPosition, 0xfff1df, 7, 4.5);

    if (asteroid.hp <= 0) {
      this.destroyAsteroid(asteroid);
    } else {
      asteroid.mesh.rotation.x += THREE.MathUtils.randFloatSpread(0.18);
      asteroid.mesh.rotation.y += THREE.MathUtils.randFloatSpread(0.18);
    }
  }

  private destroyAsteroid(asteroid: Asteroid): void {
    const position = asteroid.mesh.position.clone();
    const color = (asteroid.pieces[0]?.material as THREE.MeshStandardMaterial | undefined)?.color?.getHex() ?? 0x777982;

    this.score += Math.round(35 * this.combo);
    this.combo = Math.min(this.combo + 0.05, 5);
    this.comboTimer = 1.35;
    this.shake = Math.max(this.shake, 0.22);
    this.audio.explosion();
    this.createHitMarker(position, color, Math.max(0.9, asteroid.radius * 1.45), 0.28);
    this.createAsteroidFragments(asteroid);
    this.resetAsteroid(asteroid, true);
  }

  private createAsteroidFragments(asteroid: Asteroid): void {
    const position = asteroid.mesh.position.clone();
    const burst: Burst = {
      particles: [],
      life: 2.65,
      maxLife: 2.65
    };
    asteroid.mesh.updateMatrixWorld(true);

    for (const piece of asteroid.pieces) {
      const material = (piece.material as THREE.MeshStandardMaterial).clone();
      material.roughness = 0.9;
      material.metalness = Math.min(material.metalness, 0.2);
      const fragment = new THREE.Mesh(
        piece.geometry,
        material
      );
      piece.getWorldPosition(fragment.position);
      piece.getWorldQuaternion(fragment.quaternion);
      piece.getWorldScale(fragment.scale);

      const direction = fragment.position.clone().sub(position);
      if (direction.lengthSq() < 0.001) {
        direction.set(THREE.MathUtils.randFloatSpread(1), THREE.MathUtils.randFloatSpread(1), THREE.MathUtils.randFloatSpread(1));
      }
      direction.normalize();
      direction.x += THREE.MathUtils.randFloatSpread(0.55);
      direction.y += THREE.MathUtils.randFloatSpread(0.45);
      direction.z += THREE.MathUtils.randFloat(0.22, 0.72);
      direction.normalize();

      const velocity = direction.multiplyScalar(THREE.MathUtils.randFloat(7.5, 17));
      const angularVelocity = new THREE.Vector3(
        THREE.MathUtils.randFloatSpread(3.8),
        THREE.MathUtils.randFloatSpread(4.4),
        THREE.MathUtils.randFloatSpread(4.8)
      );
      burst.particles.push({ mesh: fragment, velocity, angularVelocity, shrink: false });
      this.scene.add(fragment);
    }

    this.bursts.push(burst);
  }

  private spawnBoss(): void {
    if (!this.bossTexture || this.boss) {
      return;
    }

    const group = new THREE.Group();
    group.position.set(0, 0.8, -58);

    const headMaterial = new THREE.MeshBasicMaterial({
      map: this.bossTexture,
      transparent: true,
      side: THREE.DoubleSide
    });
    const head = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), headMaterial);
    group.add(head);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(6.25, 0.08, 10, 96),
      new THREE.MeshBasicMaterial({ color: 0xff6b35 })
    );
    ring.position.z = -0.18;
    group.add(ring);

    const core = new THREE.Mesh(
      new THREE.SphereGeometry(0.66, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xff2e63 })
    );
    core.position.set(0, -2.35, 0.24);
    group.add(core);

    for (const x of [-4.8, 4.8]) {
      const cannon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.28, 0.38, 1.2, 16),
        new THREE.MeshStandardMaterial({
          color: 0x1a1018,
          metalness: 0.8,
          roughness: 0.35,
          emissive: 0x49121f,
          emissiveIntensity: 0.6
        })
      );
      cannon.rotation.x = Math.PI / 2;
      cannon.position.set(x, -1.4, 0.5);
      group.add(cannon);
    }

    const hitShell = new THREE.Mesh(
      new THREE.RingGeometry(5.65, 6.6, 96),
      new THREE.MeshBasicMaterial({
        color: 0xfff1df,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      })
    );
    hitShell.position.z = 0.18;
    hitShell.visible = false;
    group.add(hitShell);

    this.scene.add(group);
    this.boss = {
      group,
      hitShell,
      hp: 760,
      maxHp: 760,
      radius: 5.8,
      phase: 1,
      fireTimer: 1,
      spawnTimer: 5,
      intro: 0,
      active: false,
      defeated: false,
      core,
      hitFlash: 0
    };
    this.shake = Math.max(this.shake, 0.22);

    if (!this.bossDialogueQueued) {
      this.bossDialogueQueued = true;
      this.queueDialogue(BOSS_DIALOGUE);
    }
  }

  private updateBoss(dt: number): void {
    const boss = this.boss;

    if (!boss || boss.defeated) {
      return;
    }

    boss.intro += dt;
    boss.group.position.z = THREE.MathUtils.damp(boss.group.position.z, -30, 1.45, dt);
    boss.group.position.x = Math.sin(this.levelTime * 0.65) * 1.2;
    boss.group.position.y = 0.6 + Math.sin(this.levelTime * 0.9) * 0.4;
    boss.group.rotation.z = Math.sin(this.levelTime * 0.55) * 0.08;
    boss.hitFlash = Math.max(0, boss.hitFlash - dt * 5.5);
    boss.group.scale.setScalar(1 + boss.hitFlash * 0.035);
    boss.core.scale.setScalar(1 + Math.sin(this.levelTime * 8) * 0.12 + boss.hitFlash * 0.55);
    boss.hitShell.visible = boss.hitFlash > 0;
    boss.hitShell.material.opacity = THREE.MathUtils.clamp(boss.hitFlash * 0.72, 0, 0.76);
    boss.hitShell.scale.setScalar(1 + boss.hitFlash * 0.18);

    if (boss.group.position.z > -34) {
      boss.active = true;
    }

    if (!boss.active) {
      return;
    }

    if (boss.hp < boss.maxHp * 0.66 && boss.phase === 1) {
      boss.phase = 2;
      boss.fireTimer = 0.4;
      this.shake = 0.3;
      this.audio.bossPhase();
    }

    if (boss.hp < boss.maxHp * 0.32 && boss.phase === 2) {
      boss.phase = 3;
      boss.fireTimer = 0.25;
      this.shake = 0.42;
      this.audio.bossPhase();
    }

    boss.fireTimer -= dt;
    boss.spawnTimer -= dt;

    if (boss.fireTimer <= 0) {
      this.fireBossPattern(boss);
      this.audio.bossShot();
      boss.fireTimer = boss.phase === 1 ? 1.3 : boss.phase === 2 ? 0.92 : 0.58;
    }

    if (boss.phase >= 2 && boss.spawnTimer <= 0) {
      this.spawnWave(boss.phase === 2 ? "scout" : "piercer", boss.phase === 2 ? 3 : 2, "arc");
      boss.spawnTimer = boss.phase === 2 ? 6.5 : 4.5;
    }
  }

  private fireBossPattern(boss: Boss): void {
    const origin = boss.group.position.clone();
    const count = boss.phase === 1 ? 5 : boss.phase === 2 ? 8 : 11;
    const spread = boss.phase === 1 ? 0.5 : boss.phase === 2 ? 0.82 : 1.2;

    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1);
      const angle = (t - 0.5) * spread;
      const muzzle = origin.clone();
      muzzle.x += Math.sin(angle) * 5.3;
      muzzle.y += -1.2 + Math.cos(t * Math.PI * 2 + this.levelTime) * 0.5;
      muzzle.z += 0.4;

      const target = this.player.position.clone();
      target.x += Math.sin(angle) * 4.2;
      const direction = target.sub(muzzle).normalize();

      const velocity = direction.multiplyScalar(boss.phase === 3 ? 17 : 14);
      const bossLaserScale = boss.phase === 3 ? 2.05 : boss.phase === 2 ? 1.82 : 1.62;
      const mesh = this.createLaserProjectile(muzzle, velocity, "enemy", bossLaserScale);

      this.projectiles.push({
        mesh,
        velocity,
        team: "enemy",
        damage: 1,
        radius: boss.phase === 3 ? 0.56 : 0.48,
        life: 5,
        age: 0,
        active: true
      });
      this.scene.add(mesh);
    }
  }

  private damageBoss(amount: number, impactPosition?: THREE.Vector3): void {
    const boss = this.boss;

    if (!boss || !boss.active || boss.defeated) {
      return;
    }

    boss.hp = Math.max(0, boss.hp - amount);
    boss.hitFlash = 1;
    this.audio.bossHit();
    this.rumble(42, 0.12, 0.05);
    this.shake = Math.max(this.shake, 0.08);
    this.createHitMarker(impactPosition ?? boss.group.position, 0xfff1df, impactPosition ? 0.9 : 2.2);
    this.score += Math.round(18 * this.combo);
    this.combo = Math.min(this.combo + 0.02, 5);
    this.comboTimer = 2.2;

    if (boss.hp <= 0) {
      this.beginBossDefeatDialogue();
    }
  }

  private beginBossDefeatDialogue(): void {
    const boss = this.boss;

    if (!boss || this.bossDefeatDialogueQueued) {
      return;
    }

    boss.hp = 0;
    boss.active = false;
    boss.defeated = true;
    this.bossDefeatDialogueQueued = true;
    this.score += Math.round(2500 * this.combo);
    this.comboTimer = 2.2;
    this.clearHostilesForVictory();
    this.audio.playVictoryMusic(true);
    this.shake = Math.max(this.shake, 0.36);
    this.rumble(220, 0.35, 0.5);
    this.queueDialogue(NILLY_DEFEAT_DIALOGUE);
  }

  private startBossDefeatExplosion(): void {
    const boss = this.boss;
    const position = boss?.group.position.clone() ?? new THREE.Vector3(0, 0.6, -30);

    this.bossDefeatDialogueQueued = false;
    this.bossDefeatExplosionTimer = 1.55;
    this.audio.explosion();
    this.rumble(520, 0.82, 0.95);
    this.shake = Math.max(this.shake, 1);
    this.createBurst(position, 0xff6b35, 86, 22);
    this.createBurst(position.clone().add(new THREE.Vector3(0, -1.2, 0.6)), 0xfff1df, 42, 16);
    this.createBurst(position.clone().add(new THREE.Vector3(0, 1.3, 0.4)), 0xff2e63, 38, 14);
    this.ui.bossHud?.classList.add("hidden");

    if (boss) {
      this.scene.remove(boss.group);
      this.boss = undefined;
    }
  }

  private updateBossDefeatExplosion(dt: number): void {
    this.levelTime += dt;
    this.bossDefeatExplosionTimer = Math.max(0, this.bossDefeatExplosionTimer - dt);
    this.updateBackground(dt);
    this.updateBursts(dt);
    this.updateHitMarkers(dt);
    this.updateCamera(dt);
    this.updateUi();

    if (this.bossDefeatExplosionTimer <= 0) {
      this.startBossDefeatCamera();
    }
  }

  private startBossDefeatCamera(): void {
    this.bossDefeatExplosionTimer = 0;
    this.bossDefeatCameraTimer = 3.6;
    this.playerInvulnerable = Math.max(this.playerInvulnerable, 3.6);
    this.comboTimer = Math.max(this.comboTimer, 3.6);
    this.clearHostilesForVictory();
  }

  private updateBossDefeatCamera(dt: number): void {
    this.levelTime += dt;
    this.bossDefeatCameraTimer = Math.max(0, this.bossDefeatCameraTimer - dt);
    this.playerInvulnerable = Math.max(this.playerInvulnerable, this.bossDefeatCameraTimer);
    this.player.position.x = THREE.MathUtils.damp(this.player.position.x, 0, 2.4, dt);
    this.player.position.y = THREE.MathUtils.damp(this.player.position.y, 0.2, 2.4, dt);
    this.player.rotation.x = THREE.MathUtils.damp(this.player.rotation.x, -0.06, 2.2, dt);
    this.player.rotation.y = THREE.MathUtils.damp(this.player.rotation.y, 0, 2.8, dt);
    this.player.rotation.z = THREE.MathUtils.damp(this.player.rotation.z, Math.sin(this.levelTime * 2) * 0.05, 2.4, dt);

    this.updateBackground(dt);
    this.updateThrusters(dt);
    this.updateBursts(dt);
    this.updateHitMarkers(dt);

    const targetCamera = new THREE.Vector3(this.player.position.x, 1.34, PLAYER_Z - 7.1);
    const lookAt = new THREE.Vector3(this.player.position.x, 0.15, PLAYER_Z + 0.35);
    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, targetCamera.x, 1.45, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, targetCamera.y, 1.45, dt);
    this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetCamera.z, 1.45, dt);
    this.camera.lookAt(lookAt);
    this.updateUi();

    if (this.bossDefeatCameraTimer <= 0) {
      this.finishRun("complete");
    }
  }

  private startPlayerCrash(): void {
    if (this.playerCrashTimer > 0 || this.mode !== "playing") {
      return;
    }

    this.playerCrashTimer = 2.75;
    this.playerCrashExploded = false;
    this.playerHp = 0;
    this.playerInvulnerable = 9;
    this.clearDialogue();
    this.clearHostilesForVictory();
    this.ui.bossHud?.classList.add("hidden");
    this.shake = Math.max(this.shake, 0.75);
    this.audio.playerDamage();
    this.rumble(360, 0.58, 0.92);
  }

  private updatePlayerCrash(dt: number): void {
    this.levelTime += dt;
    this.playerCrashTimer = Math.max(0, this.playerCrashTimer - dt);
    const elapsed = 2.75 - this.playerCrashTimer;

    this.updateBackground(dt);

    if (!this.playerCrashExploded) {
      this.player.position.x += Math.sin(elapsed * 7.5) * dt * 1.2;
      this.player.position.y -= dt * (1.8 + elapsed * 1.5);
      this.player.position.z = PLAYER_Z - elapsed * 1.2;
      this.player.rotation.x += dt * (1.7 + elapsed * 0.9);
      this.player.rotation.y += dt * 1.15;
      this.player.rotation.z += dt * (4.4 + elapsed * 1.2);
      this.playerVelocity.set(Math.sin(elapsed * 7.5) * 7, -10 - elapsed * 5);
      this.updateThrusters(dt);

      if (elapsed > 1.28) {
        this.explodePlayerShip();
      }
    }

    this.updateBursts(dt);
    this.updateHitMarkers(dt);
    this.updateCamera(dt);
    this.updateUi();

    if (this.playerCrashTimer <= 0) {
      this.finishRun("gameover");
    }
  }

  private explodePlayerShip(): void {
    if (this.playerCrashExploded) {
      return;
    }

    const position = this.player.position.clone();
    this.playerCrashExploded = true;
    this.player.visible = false;
    this.audio.explosion();
    this.rumble(620, 0.9, 1);
    this.shake = Math.max(this.shake, 1.25);
    this.createStarBombExplosionFx(position, 4.8);
    this.createHitMarker(position, 0xfff1df, 3.4, 0.48);
    this.createBurst(position, 0xff6b35, 92, 24);
    this.createBurst(position.clone().add(new THREE.Vector3(0.25, -0.2, 0.2)), 0xfff1df, 54, 18);
    this.createBurst(position.clone().add(new THREE.Vector3(-0.3, 0.18, -0.2)), 0xff2e63, 46, 16);
  }

  private animateLaserProjectile(mesh: THREE.Group, age: number): void {
    const effect = mesh.userData.laserEffect as { seed: number; isBossLaser: boolean } | undefined;

    if (!effect) {
      return;
    }

    for (const child of mesh.children) {
      const role = child.userData.laserRole as string | undefined;
      const baseScale = child.userData.baseScale as THREE.Vector3 | undefined;
      const basePosition = child.userData.basePosition as THREE.Vector3 | undefined;
      const baseRotationZ = (child.userData.baseRotationZ as number | undefined) ?? 0;
      const seed = (child.userData.seed as number | undefined) ?? effect.seed;

      if (baseScale) {
        child.scale.copy(baseScale);
      }

      if (basePosition) {
        child.position.copy(basePosition);
      }

      if (role === "beam" && baseScale) {
        const pulse = Math.sin(age * 20 + seed) * 0.5 + 0.5;
        child.scale.x = baseScale.x * (1 + pulse * 0.1);
        child.scale.y = baseScale.y * (1 + pulse * 0.04);
      }

      if (role === "body" && baseScale) {
        const pulse = Math.sin(age * 26 + seed) * 0.5 + 0.5;
        child.scale.x = baseScale.x * (1 + pulse * 0.08);
        child.scale.z = baseScale.z * (1 + pulse * 0.08);
      }

      if (role === "bloom" && baseScale) {
        const pulse = Math.sin(age * 18 + seed) * 0.5 + 0.5;
        child.scale.x = baseScale.x * (0.92 + pulse * 0.18);
        child.scale.y = baseScale.y * (0.92 + pulse * 0.18);
      }

      if (role === "arc" && baseScale) {
        const spin = (child.userData.spin as number | undefined) ?? 0;
        const pulse = Math.sin(age * 15 + seed) * 0.5 + 0.5;
        child.rotation.z = baseRotationZ + age * spin + Math.sin(age * 13 + seed) * 0.16;
        child.scale.setScalar(baseScale.x * (0.96 + pulse * 0.1));
      }

      if (role === "spark" && baseScale && basePosition) {
        const pulse = Math.sin(age * 30 + seed) * 0.5 + 0.5;
        child.position.z = basePosition.z + Math.sin(age * 18 + seed) * (effect.isBossLaser ? 0.12 : 0.07);
        child.scale.x = baseScale.x * (0.72 + pulse * 0.58);
        child.scale.y = baseScale.y * (0.82 + pulse * 0.3);
      }
    }
  }

  private animateStarBombProjectile(mesh: THREE.Group, age: number): void {
    const pulse = Math.sin(age * 12) * 0.5 + 0.5;
    mesh.rotation.z += 0.085;

    for (const child of mesh.children) {
      const role = child.userData.starBombRole as string | undefined;

      if (role === "core") {
        child.scale.setScalar(0.92 + pulse * 0.22);
      } else if (role === "shell") {
        child.scale.setScalar(1.5 + pulse * 0.42);
      } else if (role === "ring") {
        child.rotation.x += 0.025;
        child.rotation.y += 0.038;
        child.rotation.z += 0.052;
      } else if (role === "flare") {
        child.scale.set(1.42 + pulse * 0.56, 1.42 + pulse * 0.56, 1);
      }
    }
  }

  private updateProjectiles(dt: number): void {
    for (const projectile of this.projectiles) {
      projectile.life -= dt;
      projectile.age += dt;
      projectile.mesh.position.addScaledVector(projectile.velocity, dt);
      if (projectile.kind === "starbomb") {
        this.animateStarBombProjectile(projectile.mesh, projectile.age);
      } else {
        this.animateLaserProjectile(projectile.mesh, projectile.age);
      }

      if (projectile.life <= 0 || Math.abs(projectile.mesh.position.z) > 120) {
        projectile.active = false;
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i -= 1) {
      const projectile = this.projectiles[i];

      if (!projectile.active) {
        this.scene.remove(projectile.mesh);
        this.projectiles.splice(i, 1);
      }
    }
  }

  private updateBursts(dt: number): void {
    for (const burst of this.bursts) {
      burst.life -= dt;
      const alpha = Math.max(burst.life / burst.maxLife, 0);

      for (const particle of burst.particles) {
        particle.mesh.position.addScaledVector(particle.velocity, dt);
        if (particle.angularVelocity) {
          particle.mesh.rotation.x += particle.angularVelocity.x * dt;
          particle.mesh.rotation.y += particle.angularVelocity.y * dt;
          particle.mesh.rotation.z += particle.angularVelocity.z * dt;
        }
        if (particle.shrink !== false) {
          particle.mesh.scale.setScalar(alpha);
        } else if (alpha < 0.16) {
          particle.mesh.scale.multiplyScalar(Math.max(0.9, alpha / 0.16));
        }
      }
    }

    for (let i = this.bursts.length - 1; i >= 0; i -= 1) {
      if (this.bursts[i].life <= 0) {
        for (const particle of this.bursts[i].particles) {
          this.scene.remove(particle.mesh);
        }
        this.bursts.splice(i, 1);
      }
    }
  }

  private detonateStarBomb(position: THREE.Vector3): void {
    const blastRadius = 5.4;
    this.audio.starBombExplosion();
    this.rumble(520, 0.72, 0.9);
    this.shake = Math.max(this.shake, 1.05);
    this.createStarBombExplosionFx(position, blastRadius * 1.65);

    for (const projectile of this.projectiles) {
      if (projectile.team === "enemy" && projectile.mesh.position.distanceTo(position) <= blastRadius + 1.5) {
        projectile.active = false;
      }
    }

    for (const enemy of this.enemies) {
      const distance = enemy.group.position.distanceTo(position);

      if (distance <= blastRadius + enemy.radius) {
        const falloff = THREE.MathUtils.clamp(1 - distance / (blastRadius + enemy.radius), 0.32, 1);
        enemy.hp -= Math.round(18 * falloff);
        enemy.hitFlash = 1;
        this.createHitMarker(enemy.group.position, 0xfff1df, 1.15);
      }
    }

    for (const asteroid of this.asteroids) {
      const distance = asteroid.mesh.position.distanceTo(position);

      if (distance <= blastRadius + asteroid.radius) {
        this.damageAsteroid(asteroid, asteroid.maxHp + 3, asteroid.mesh.position.clone());
      }
    }

    const boss = this.boss;
    if (boss?.active && !boss.defeated) {
      const distance = boss.group.position.distanceTo(position);

      if (distance <= blastRadius + boss.radius) {
        const falloff = THREE.MathUtils.clamp(1 - distance / (blastRadius + boss.radius), 0.42, 1);
        this.damageBoss(Math.round(95 * falloff), position);
      }
    }

    this.createHitMarker(position, 0xfff1df, 5.6, 0.62);
    this.createHitMarker(position, 0xff6b35, 4.35, 0.54);
    this.createHitMarker(position, 0x70f3f0, 3.15, 0.48);
    this.createBurst(position, 0xfff1df, 74, 24);
    this.createBurst(position, 0xff6b35, 92, 30);
    this.createBurst(position, 0x70f3f0, 48, 18);
  }

  private handleCollisions(): void {
    for (const projectile of this.projectiles) {
      if (!projectile.active) {
        continue;
      }

      if (projectile.team === "player") {
        for (const enemy of this.enemies) {
          if (projectile.mesh.position.distanceTo(enemy.group.position) <= projectile.radius + enemy.radius) {
            projectile.active = false;
            if (projectile.kind === "starbomb") {
              this.detonateStarBomb(projectile.mesh.position.clone());
            } else {
              enemy.hp -= projectile.damage;
              enemy.hitFlash = 1;
              this.audio.hitEnemy();
              this.createHitMarker(projectile.mesh.position, 0xfff1df, 0.72);
              this.createBurst(projectile.mesh.position, 0xfff1df, 10, 6);
            }
            break;
        }
      }

        if (projectile.active && projectile.kind !== "starbomb") {
          for (const asteroid of this.asteroids) {
            if (projectile.mesh.position.distanceTo(asteroid.mesh.position) <= projectile.radius + asteroid.radius) {
              projectile.active = false;
              this.damageAsteroid(asteroid, projectile.damage, projectile.mesh.position.clone());
              break;
            }
          }
        }

        const boss = this.boss;
        if (projectile.active && boss?.active && !boss.defeated) {
          const local = boss.group.worldToLocal(projectile.mesh.position.clone());
          const hit =
            Math.abs(local.x) < boss.radius &&
            Math.abs(local.y) < boss.radius * 0.86 &&
            Math.abs(local.z) < 1.3;

          if (hit) {
            projectile.active = false;
            if (projectile.kind === "starbomb") {
              this.detonateStarBomb(projectile.mesh.position.clone());
            } else {
              this.damageBoss(projectile.damage, projectile.mesh.position);
              this.createBurst(projectile.mesh.position, 0xffd166, 8, 5);
            }
          }
        }
      } else {
        const playerRadius = this.isBarrelRolling() ? BARREL_ROLL_DEFLECT_RADIUS : 0.74;

        if (projectile.mesh.position.distanceTo(this.player.position) <= projectile.radius + playerRadius) {
          if (this.isBarrelRolling()) {
            this.deflectEnemyProjectile(projectile);
          } else {
            projectile.active = false;
            this.damagePlayer(1);
          }
        }
      }
    }

    for (let i = this.enemies.length - 1; i >= 0; i -= 1) {
      const enemy = this.enemies[i];

      if (enemy.group.position.distanceTo(this.player.position) <= enemy.radius + 0.78) {
        this.damagePlayer(enemy.kind === "piercer" ? 2 : 1);
        enemy.hp = 0;
      }
    }

    for (const asteroid of this.asteroids) {
      if (asteroid.mesh.position.distanceTo(this.player.position) <= asteroid.radius + 0.76) {
        this.damagePlayer(1);
        this.destroyAsteroid(asteroid);
      }
    }
  }

  private deflectEnemyProjectile(projectile: Projectile): void {
    const position = projectile.mesh.position.clone();
    const speed = Math.max(projectile.velocity.length() * 1.28, 36);
    const target = this.findDeflectTarget(position);
    const direction = target
      ? target.sub(position).normalize()
      : new THREE.Vector3(this.barrelRollDirection * 0.18, THREE.MathUtils.randFloatSpread(0.12), -1).normalize();

    if (direction.z > -0.18) {
      direction.z = -0.72;
      direction.normalize();
    }

    const velocity = direction.clone().multiplyScalar(speed);
    velocity.x += this.playerVelocity.x * 0.045;
    velocity.y += this.playerVelocity.y * 0.035;
    const spawnPosition = position.clone().addScaledVector(direction, 0.3);

    this.scene.remove(projectile.mesh);
    projectile.mesh = this.createLaserProjectile(spawnPosition, velocity, "player", 1.14);
    projectile.velocity = velocity;
    projectile.team = "player";
    projectile.damage = 2;
    projectile.radius = 0.34;
    projectile.life = 2.1;
    projectile.age = 0;
    projectile.active = true;
    this.scene.add(projectile.mesh);

    this.score += 25;
    this.combo = Math.min(this.combo + 0.08, 5);
    this.comboTimer = 1.4;
    this.shake = Math.max(this.shake, 0.18);
    this.audio.deflect();
    this.rumble(90, 0.2, 0.12);
    this.createHitMarker(position, 0x70f3f0, 0.95);
    this.createBurst(position, 0x70f3f0, 16, 9);
  }

  private findDeflectTarget(position: THREE.Vector3): THREE.Vector3 | undefined {
    let target: THREE.Vector3 | undefined;
    let bestDistance = Number.POSITIVE_INFINITY;

    for (const enemy of this.enemies) {
      if (enemy.hp <= 0) {
        continue;
      }

      const distance = enemy.group.position.distanceToSquared(position);

      if (distance < bestDistance) {
        bestDistance = distance;
        target = enemy.group.position.clone();
      }
    }

    if (this.boss?.active && !this.boss.defeated) {
      const bossDistance = this.boss.group.position.distanceToSquared(position);

      if (bossDistance < bestDistance * 1.25 || !target) {
        target = this.boss.group.position.clone();
      }
    }

    return target;
  }

  private damagePlayer(amount: number): void {
    if (this.playerInvulnerable > 0) {
      return;
    }

    this.playerHp = Math.max(0, this.playerHp - amount);
    this.playerInvulnerable = 0.78;
    this.hitFlash = 1;
    this.combo = 1;
    this.comboTimer = 0;
    this.shake = Math.max(this.shake, 0.56);
    this.audio.playerDamage();
    this.rumble(280, 0.52, 0.88);
    this.ui.hitFlash?.classList.add("is-active");
    this.ui.hpFill?.classList.add("is-hit");
    window.setTimeout(() => {
      this.ui.hpFill?.classList.remove("is-hit");
    }, 420);
    this.createBurst(this.player.position, 0xff2e63, 26, 10);
  }

  private createBurst(position: THREE.Vector3, color: number, count: number, force: number): void {
    const material = new THREE.MeshBasicMaterial({ color });
    const burst: Burst = {
      particles: [],
      life: 0.55,
      maxLife: 0.55
    };

    for (let i = 0; i < count; i += 1) {
      const mesh = new THREE.Mesh(this.particleGeometry, material);
      mesh.position.copy(position);
      const velocity = new THREE.Vector3(
        THREE.MathUtils.randFloatSpread(force),
        THREE.MathUtils.randFloatSpread(force),
        THREE.MathUtils.randFloatSpread(force)
      );
      burst.particles.push({ mesh, velocity });
      this.scene.add(mesh);
    }

    this.bursts.push(burst);
  }

  private createHitMarker(position: THREE.Vector3, color: number, startScale: number, life = 0.22): void {
    const material = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending
    });
    const mesh = new THREE.Mesh(this.hitMarkerGeometry, material);
    mesh.position.copy(position);
    mesh.lookAt(this.camera.position);
    mesh.scale.setScalar(startScale);
    this.scene.add(mesh);

    this.hitMarkers.push({
      mesh,
      life,
      maxLife: life,
      startScale
    });
  }

  private createStarBombExplosionFx(position: THREE.Vector3, radius: number): void {
    const group = new THREE.Group();
    group.position.copy(position);

    const sphere = new THREE.Mesh(
      this.starBombExplosionGeometry,
      new THREE.MeshBasicMaterial({
        color: 0xfff1df,
        transparent: true,
        opacity: 0.44,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending
      })
    );
    sphere.scale.setScalar(0.2);
    group.add(sphere);

    const rings: THREE.Mesh<THREE.RingGeometry, THREE.MeshBasicMaterial>[] = [];
    const ringColors = [0xfff1df, 0xff6b35, 0x70f3f0];

    for (let i = 0; i < 3; i += 1) {
      const ring = new THREE.Mesh(
        this.starBombShockwaveGeometry,
        new THREE.MeshBasicMaterial({
          color: ringColors[i],
          transparent: true,
          opacity: 0.86 - i * 0.14,
          depthWrite: false,
          side: THREE.DoubleSide,
          blending: THREE.AdditiveBlending
        })
      );
      ring.rotation.set(
        i === 0 ? Math.PI / 2 : THREE.MathUtils.randFloat(-0.55, 0.55),
        i === 1 ? Math.PI / 2 : THREE.MathUtils.randFloat(-0.55, 0.55),
        Math.random() * Math.PI
      );
      ring.scale.setScalar(0.15);
      rings.push(ring);
      group.add(ring);
    }

    const lines: StarBombExplosionFx["lines"] = [];
    const lineColors = [0xfff1df, 0xff6b35, 0x70f3f0, 0xfff1a8, 0xff2e63];

    for (let i = 0; i < 46; i += 1) {
      const material = new THREE.MeshBasicMaterial({
        color: lineColors[i % lineColors.length],
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide
      });
      const line = new THREE.Mesh(this.laserBeamGeometry, material);
      const direction = new THREE.Vector3(
        THREE.MathUtils.randFloatSpread(1),
        THREE.MathUtils.randFloatSpread(0.85),
        THREE.MathUtils.randFloatSpread(1)
      ).normalize();
      line.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);

      lines.push({
        mesh: line,
        direction,
        length: THREE.MathUtils.randFloat(radius * 0.18, radius * 0.42),
        speed: THREE.MathUtils.randFloat(radius * 0.88, radius * 1.45),
        delay: THREE.MathUtils.randFloat(0, 0.16)
      });
      group.add(line);
    }

    this.scene.add(group);
    this.starBombExplosions.push({
      group,
      sphere,
      rings,
      lines,
      life: 0.92,
      maxLife: 0.92,
      radius
    });
  }

  private updateStarBombExplosions(dt: number): void {
    for (const explosion of this.starBombExplosions) {
      explosion.life -= dt;
      const progress = THREE.MathUtils.clamp(1 - explosion.life / explosion.maxLife, 0, 1);
      const eased = THREE.MathUtils.smoothstep(progress, 0, 1);
      const fade = Math.max(1 - progress, 0);
      const sphereScale = THREE.MathUtils.lerp(0.25, explosion.radius, eased);

      explosion.sphere.scale.setScalar(sphereScale);
      explosion.sphere.material.opacity = fade * 0.42;

      for (let i = 0; i < explosion.rings.length; i += 1) {
        const ring = explosion.rings[i];
        const ringScale = THREE.MathUtils.lerp(0.18, explosion.radius * (1.05 + i * 0.16), eased);
        ring.scale.setScalar(ringScale);
        ring.rotation.z += dt * (1.8 + i * 0.65);
        ring.lookAt(this.camera.position);
        ring.material.opacity = fade * (0.78 - i * 0.12);
      }

      for (const line of explosion.lines) {
        const localProgress = THREE.MathUtils.clamp((progress - line.delay) / Math.max(1 - line.delay, 0.001), 0, 1);
        const localEased = THREE.MathUtils.smoothstep(localProgress, 0, 1);
        const headDistance = line.speed * localEased;
        const tailDistance = Math.max(0, headDistance - line.length * (0.45 + localProgress * 0.9));
        const segmentLength = Math.max(headDistance - tailDistance + line.length * 0.18, 0.001);
        const midpoint = line.direction.clone().multiplyScalar(tailDistance + segmentLength * 0.5);
        line.mesh.position.copy(midpoint);
        line.mesh.scale.set(0.08 + Math.sin(localProgress * Math.PI) * 0.14, segmentLength, 1);
        line.mesh.material.opacity = Math.sin(localProgress * Math.PI) * 0.95 * fade;
      }
    }

    for (let i = this.starBombExplosions.length - 1; i >= 0; i -= 1) {
      if (this.starBombExplosions[i].life <= 0) {
        for (const line of this.starBombExplosions[i].lines) {
          line.mesh.material.dispose();
        }
        this.scene.remove(this.starBombExplosions[i].group);
        this.starBombExplosions.splice(i, 1);
      }
    }
  }

  private updateHitMarkers(dt: number): void {
    this.updateStarBombExplosions(dt);

    for (const marker of this.hitMarkers) {
      marker.life -= dt;
      const progress = 1 - Math.max(marker.life / marker.maxLife, 0);
      marker.mesh.lookAt(this.camera.position);
      marker.mesh.scale.setScalar(marker.startScale * (1 + progress * 1.8));
      marker.mesh.material.opacity = Math.max(1 - progress, 0) * 0.95;
    }

    for (let i = this.hitMarkers.length - 1; i >= 0; i -= 1) {
      if (this.hitMarkers[i].life <= 0) {
        this.scene.remove(this.hitMarkers[i].mesh);
        this.hitMarkers.splice(i, 1);
      }
    }
  }

  private updateCamera(dt: number): void {
    this.comboTimer -= dt;

    if (this.comboTimer <= 0) {
      this.combo = THREE.MathUtils.damp(this.combo, 1, 2, dt);
    }

    this.shake = Math.max(0, this.shake - dt);
    const shakeX = this.shake > 0 ? THREE.MathUtils.randFloatSpread(this.shake * 0.42) : 0;
    const shakeY = this.shake > 0 ? THREE.MathUtils.randFloatSpread(this.shake * 0.34) : 0;

    this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.player.position.x * 0.08 + shakeX, 5, dt);
    this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, 3.6 + this.player.position.y * 0.05 + shakeY, 5, dt);
    this.camera.position.z = 14;
    this.camera.lookAt(this.player.position.x * 0.08, 0.4 + this.player.position.y * 0.05, -26);
  }

  private render(): void {
    this.renderer.render(this.scene, this.camera);
  }

  private resize(): void {
    const width = window.innerWidth;
    const height = window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }

  private togglePause(): void {
    if (this.mode === "playing") {
      this.lastModeBeforePause = this.mode;
      this.mode = "paused";
      this.audio.pauseLevelMusic();
      this.ui.pauseScreen?.classList.remove("hidden");
      return;
    }

    if (this.mode === "paused") {
      this.mode = this.lastModeBeforePause;
      this.audio.playLevelMusic();
      this.ui.pauseScreen?.classList.add("hidden");
      this.clock.getDelta();
    }
  }

  private finishRun(result: "complete" | "gameover"): void {
    if (this.mode === "complete" || this.mode === "gameover") {
      return;
    }

    this.mode = result;
    this.clearDialogue();
    this.ui.hud?.classList.add("hidden");
    this.ui.bossHud?.classList.add("hidden");
    this.ui.resultScreen?.classList.remove("hidden");

    if (this.ui.resultKicker) {
      this.ui.resultKicker.textContent = result === "complete" ? "Mission Complete" : "Mission Failed";
    }

    if (this.ui.resultTitle) {
      this.ui.resultTitle.textContent = result === "complete" ? "Nilly wurde besiegt" : "Ship Destroyed";
    }

    if (this.ui.finalScore) {
      this.ui.finalScore.textContent = this.score.toLocaleString("en-US");
    }

    if (this.ui.finalRank) {
      this.ui.finalRank.textContent = this.getRank();
    }

    if (result === "complete") {
      this.audio.playVictoryMusic();
      this.audio.win();
    } else {
      this.audio.stopLevelMusic();
      this.audio.stopVictoryMusic();
      this.audio.lose();
    }
  }

  private jumpToBoss(): void {
    this.levelTime = Math.max(this.levelTime, 64.9);
    this.nextWaveIndex = WAVES.findIndex((wave) => wave.action === "boss");
    if (this.nextWaveIndex < 0) {
      this.nextWaveIndex = WAVES.length;
    }
    this.ui.pauseScreen?.classList.add("hidden");
    this.mode = "playing";
  }

  private getRank(): string {
    if (this.score > 15000 && this.playerHp >= 8) {
      return "S";
    }

    if (this.score > 10000 && this.playerHp >= 5) {
      return "A";
    }

    if (this.score > 6500) {
      return "B";
    }

    return "C";
  }

  private updateUi(): void {
    if (this.ui.hpFill) {
      this.ui.hpFill.style.width = `${THREE.MathUtils.clamp(this.playerHp / 10, 0, 1) * 100}%`;
    }

    if (this.ui.rollFill) {
      const rolling = this.isBarrelRolling();
      const readyRatio = rolling
        ? 1
        : 1 - THREE.MathUtils.clamp(this.barrelRollCooldown / BARREL_ROLL_COOLDOWN, 0, 1);
      this.ui.rollFill.style.width = `${readyRatio * 100}%`;
      this.ui.rollFill.classList.toggle("is-rolling", rolling);
    }

    if (this.ui.score) {
      this.ui.score.textContent = this.score.toLocaleString("en-US");
    }

    if (this.ui.combo) {
      this.ui.combo.textContent = `x${this.combo.toFixed(1)}`;
    }

    if (this.ui.special) {
      this.ui.special.textContent = String(this.specialCharges);
    }

    if (this.ui.hitFlash) {
      const opacity = THREE.MathUtils.clamp(this.hitFlash, 0, 1);
      this.ui.hitFlash.style.setProperty("--hit-opacity", String(opacity));
      this.ui.hitFlash.classList.toggle("is-active", opacity > 0.03);
    }

    const showBoss = Boolean(this.boss?.active && !this.boss.defeated);
    this.ui.bossHud?.classList.toggle("hidden", !showBoss);

    if (showBoss && this.boss && this.ui.bossFill) {
      this.ui.bossFill.style.width = `${THREE.MathUtils.clamp(this.boss.hp / this.boss.maxHp, 0, 1) * 100}%`;
    }
  }
}
