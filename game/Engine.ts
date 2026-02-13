import { LevelConfig, Direction, Difficulty, PlayerStyle, Theme } from '../types';
import { Player, Enemy, Letter, Particle, Coin } from './Entities';
import { InputManager } from './InputManager';
import { SoundManager } from './SoundManager';
import { TILE_SIZE, COLORS } from '../constants';

export class Engine {
  private ctx: CanvasRenderingContext2D;
  private canvas: HTMLCanvasElement;
  private input: InputManager;
  private sound: SoundManager;
  
  private player: Player | null = null;
  private enemies: Enemy[] = [];
  private letters: Letter[] = [];
  private coins: Coin[] = [];
  private particles: Particle[] = [];
  
  private map: number[][] = []; // 0=Path, 1=Wall
  private animationId: number = 0;
  
  // Game State
  private levelConfig: LevelConfig;
  private currentTheme: Theme;
  private currentWordIndex: number = 0;
  private collectedLetters: string[] = []; 
  private shakeTimer: number = 0;
  private isRunning: boolean = false;
  private spawnPoint: {x: number, y: number} = {x: 0, y: 0};
  private playerSpeed: number;
  private difficulty: Difficulty;
  private chompTimer: number = 0;
  private timeOffset: number = 0;
  
  // Player preferences
  private playerStyle: PlayerStyle;
  private playerColor: string;

  // Callbacks
  onGameOver: () => void;
  onLevelComplete: (data: { bonus: number }) => void;
  onScoreUpdate: (score: number) => void;
  onLetterCollected: (char: string) => void;
  onPlayerHit: () => void;

  constructor(
    canvas: HTMLCanvasElement, 
    level: LevelConfig,
    difficulty: Difficulty,
    playerStyle: PlayerStyle,
    playerColor: string,
    globalTheme: Theme,
    callbacks: any
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.levelConfig = level;
    this.currentTheme = globalTheme;
    this.difficulty = difficulty;
    this.playerStyle = playerStyle;
    this.playerColor = playerColor;
    
    // Map difficulty enum (2,3,4) to player speed
    this.playerSpeed = difficulty; 

    this.input = new InputManager();
    this.sound = new SoundManager();
    
    this.onGameOver = callbacks.onGameOver;
    this.onLevelComplete = callbacks.onLevelComplete;
    this.onScoreUpdate = callbacks.onScoreUpdate;
    this.onLetterCollected = callbacks.onLetterCollected;
    this.onPlayerHit = callbacks.onPlayerHit;
    
    this.initLevel();
  }

  private initLevel() {
    this.map = [];
    this.enemies = [];
    this.letters = [];
    this.coins = [];
    this.particles = [];
    this.currentWordIndex = 0;
    this.collectedLetters = [];
    
    const rows = this.levelConfig.map.length;
    const cols = this.levelConfig.map[0].length;
    
    const pathTiles: {x: number, y: number}[] = [];
    const isEvil = !!this.currentTheme.isEvil;

    for (let y = 0; y < rows; y++) {
      const row: number[] = [];
      const line = this.levelConfig.map[y];
      for (let x = 0; x < cols; x++) {
        const char = line[x];
        const screenX = x * TILE_SIZE + TILE_SIZE / 2;
        const screenY = y * TILE_SIZE + TILE_SIZE / 2;
        
        if (char === '#') {
          row.push(1);
        } else {
          row.push(0);
          if (char === 'S') {
            this.spawnPoint = { x: screenX, y: screenY };
            // Pass style, color AND evil flag to Player
            this.player = new Player(screenX, screenY, this.playerSpeed, this.playerStyle, this.playerColor, isEvil);
          }
          if (char !== 'S' && char !== 'E') {
            pathTiles.push({x, y});
          }
        }
      }
      this.map.push(row);
    }

    // --- Difficulty Logic ---
    let enemyCount = this.levelConfig.enemyCount;
    let enemySpeed = this.levelConfig.enemySpeed;
    let smartness = 0.0; // 0 = Dumb/Random, 1 = Perfect AI

    if (this.difficulty === Difficulty.EASY) {
        enemyCount = Math.max(1, enemyCount - 1);
        enemySpeed = Math.max(1.5, enemySpeed - 0.5);
        smartness = 0.0; // Total random
    } else if (this.difficulty === Difficulty.MEDIUM) {
        // Normal config
        smartness = 0.3; // 30% chance to track player
    } else if (this.difficulty === Difficulty.HARD) {
        enemyCount += 1;
        enemySpeed += 0.5;
        smartness = 0.7; // 70% chance to track player
    }

    // Spawn Enemies
    for (let i = 0; i < enemyCount; i++) {
        const tile = pathTiles[Math.floor(Math.random() * pathTiles.length)];
        const screenX = tile.x * TILE_SIZE + TILE_SIZE / 2;
        const screenY = tile.y * TILE_SIZE + TILE_SIZE / 2;
        this.enemies.push(new Enemy(
            screenX, 
            screenY, 
            enemySpeed, 
            COLORS.enemy[i % COLORS.enemy.length],
            smartness,
            isEvil // Pass Evil Flag
        ));
    }

    // Place Letters
    const wordChars = this.levelConfig.word.split('');
    const usedTiles = new Set<string>();
    
    wordChars.forEach((char, idx) => {
       let tile;
       let key;
       do {
         tile = pathTiles[Math.floor(Math.random() * pathTiles.length)];
         key = `${tile.x},${tile.y}`;
       } while (usedTiles.has(key));
       
       usedTiles.add(key);
       
       const screenX = tile.x * TILE_SIZE + TILE_SIZE / 2;
       const screenY = tile.y * TILE_SIZE + TILE_SIZE / 2;
       this.letters.push(new Letter(screenX, screenY, char, idx === 0));
    });

    // Place Coins (dots) on remaining path tiles
    pathTiles.forEach(tile => {
        const key = `${tile.x},${tile.y}`;
        // If not occupied by a letter, place a coin
        if (!usedTiles.has(key)) {
            const screenX = tile.x * TILE_SIZE + TILE_SIZE / 2;
            const screenY = tile.y * TILE_SIZE + TILE_SIZE / 2;
            this.coins.push(new Coin(screenX, screenY));
        }
    });
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.input.attach();
    this.lastTime = performance.now();
    this.loop();
  }

  stop() {
    this.isRunning = false;
    this.input.detach();
    cancelAnimationFrame(this.animationId);
  }

  private lastTime = 0;

  private loop = () => {
    if (!this.isRunning) return;
    const now = performance.now();
    this.lastTime = now;
    this.timeOffset += 1;

    this.update();
    this.draw();

    this.animationId = requestAnimationFrame(this.loop);
  };

  private update() {
    if (!this.player) return;

    this.player.nextDirection = this.input.nextDirection;
    this.player.update(this.map);
    
    // Play Chomp Sound
    if (this.player.isMoving) {
        this.chompTimer++;
        if (this.chompTimer > 15) { // every 15 frames roughly
            this.sound.playChomp();
            this.chompTimer = 0;
        }
    }

    // Enemies
    const playerGridPos = this.player.getTile();
    this.enemies.forEach(e => e.update(this.map, playerGridPos));

    // Particles
    this.particles.forEach((p, i) => {
        p.update();
        if (p.life <= 0) this.particles.splice(i, 1);
    });

    if (this.shakeTimer > 0) this.shakeTimer--;

    this.checkCollisions();
  }

  private checkCollisions() {
    if (!this.player) return;

    // Enemy Collision
    for (const enemy of this.enemies) {
        if (Math.hypot(enemy.x - this.player.x, enemy.y - this.player.y) < TILE_SIZE * 0.8) {
            this.handlePlayerHit();
            return;
        }
    }

    // Coin Collision
    for (let i = this.coins.length - 1; i >= 0; i--) {
        const coin = this.coins[i];
        if (Math.hypot(coin.x - this.player.x, coin.y - this.player.y) < TILE_SIZE * 0.5) {
            // Collect coin
            this.coins.splice(i, 1);
            this.onScoreUpdate(10);
            this.sound.playCoin();
        }
    }

    // Letter Collision
    for (let i = 0; i < this.letters.length; i++) {
        const letter = this.letters[i];
        if (!letter.isCollected && Math.hypot(letter.x - this.player.x, letter.y - this.player.y) < TILE_SIZE * 0.6) {
             if (i === this.currentWordIndex) {
                 this.collectLetter(letter, i);
             } else if (i > this.currentWordIndex) {
                 // Wrong letter bumping
                 this.sound.playBump();
                 this.shakeTimer = 5;
             }
        }
    }
  }

  private collectLetter(letter: Letter, index: number) {
      letter.isCollected = true;
      this.currentWordIndex++;
      this.collectedLetters.push(letter.char);
      this.sound.playCollect();
      this.onLetterCollected(letter.char);
      this.onScoreUpdate(100);
      
      // Explosion
      for(let k=0; k<15; k++) {
          this.particles.push(new Particle(letter.x, letter.y, '#fde047'));
          this.particles.push(new Particle(letter.x, letter.y, '#ffffff'));
      }
      
      this.shakeTimer = 10;

      if (this.currentWordIndex < this.letters.length) {
          this.letters[this.currentWordIndex].isActive = true;
      } else {
          this.sound.playWin();
          setTimeout(() => {
              this.onLevelComplete({ bonus: 500 });
              this.stop();
          }, 500);
      }
  }

  private handlePlayerHit() {
      this.sound.playLose();
      this.shakeTimer = 20;
      this.onPlayerHit();
      
      if (this.player) {
          this.player.x = this.spawnPoint.x;
          this.player.y = this.spawnPoint.y;
          this.player.direction = Direction.NONE;
          this.input.nextDirection = Direction.NONE;
      }
  }

  private draw() {
    // Theme colors
    const theme = this.currentTheme;

    this.ctx.fillStyle = theme.background;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.save();

    if (this.shakeTimer > 0) {
        const dx = (Math.random() - 0.5) * 8;
        const dy = (Math.random() - 0.5) * 8;
        this.ctx.translate(dx, dy);
    }

    // Walls
    for (let y = 0; y < this.map.length; y++) {
        for (let x = 0; x < this.map[y].length; x++) {
            if (this.map[y][x] === 1) {
                const px = x * TILE_SIZE;
                const py = y * TILE_SIZE;
                
                if (theme.isEvil) {
                    // --- IMPROVED FIRE ANIMATION ---
                    // Base Dark Block
                    this.ctx.fillStyle = '#2b0a0a'; // Dark coal color
                    this.ctx.fillRect(px, py + TILE_SIZE * 0.4, TILE_SIZE, TILE_SIZE * 0.6);
                    
                    // Fire Math
                    const t = this.timeOffset * 0.05; // Slow smooth time
                    
                    // We draw flame as a path
                    this.ctx.beginPath();
                    this.ctx.moveTo(px, py + TILE_SIZE);
                    
                    // Left Edge Rising
                    this.ctx.lineTo(px, py + TILE_SIZE * 0.5);
                    
                    // Top Flame curve
                    for(let i=0; i<=10; i++) {
                        const xi = px + (i/10) * TILE_SIZE;
                        
                        // Overlapping sine waves for organic flame shape
                        const yOffset = 
                              Math.sin(t + x + i) * 5 + 
                              Math.sin(t * 2 + y + i*2) * 3;
                        
                        const height = TILE_SIZE * 0.8;
                        this.ctx.lineTo(xi, py + TILE_SIZE - height + yOffset);
                    }
                    
                    this.ctx.lineTo(px + TILE_SIZE, py + TILE_SIZE);
                    this.ctx.closePath();
                    
                    // Gradient Fill for fire
                    const grad = this.ctx.createLinearGradient(px, py, px, py + TILE_SIZE);
                    grad.addColorStop(0, '#fca5a5'); // Light red tip
                    grad.addColorStop(0.4, '#ef4444'); // Red middle
                    grad.addColorStop(1, '#7f1d1d'); // Dark red bottom
                    
                    this.ctx.fillStyle = grad;
                    this.ctx.fill();

                    // Inner Glow Core (Yellow pulsing heart)
                    const pulse = Math.sin(t * 3 + x + y);
                    if (pulse > 0) {
                        this.ctx.fillStyle = `rgba(253, 224, 71, ${pulse * 0.4})`;
                        this.ctx.beginPath();
                        this.ctx.arc(px + TILE_SIZE/2, py + TILE_SIZE * 0.7, TILE_SIZE * 0.2, 0, Math.PI*2);
                        this.ctx.fill();
                    }

                } else {
                    // Standard Walls
                    this.ctx.fillStyle = theme.wallDark;
                    this.ctx.fillRect(px + 4, py + 4, TILE_SIZE, TILE_SIZE);
                    
                    this.ctx.fillStyle = theme.wall;
                    this.ctx.beginPath();
                    this.ctx.roundRect(px, py, TILE_SIZE, TILE_SIZE, 8);
                    this.ctx.fill();
                }
            }
        }
    }

    // Coins
    this.coins.forEach(c => c.draw(this.ctx));

    // Letters
    this.letters.forEach(l => l.draw(this.ctx));
    
    // Player
    this.player?.draw(this.ctx);
    
    // Enemies
    this.enemies.forEach(e => e.draw(this.ctx));
    
    // Particles
    this.particles.forEach(p => p.draw(this.ctx));

    this.ctx.restore();
  }
}