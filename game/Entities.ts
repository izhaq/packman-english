import { Direction, Position, PlayerStyle } from '../types';
import { COLORS, TILE_SIZE } from '../constants';

// --- Particle System ---
export class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;

  constructor(x: number, y: number, color: string) {
    this.x = x;
    this.y = y;
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 4 + 2;
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.life = 1.0;
    this.color = color;
    this.size = Math.random() * 4 + 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.2; // Gravity
    this.life -= 0.02;
    this.size *= 0.95;
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.globalAlpha = this.life;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;
  }
}

// --- Base Entity ---
export class Entity {
  x: number;
  y: number;
  
  constructor(x: number, y: number) {
    this.x = x;
    this.y = y;
  }

  getTile(): Position {
    // Correctly calculate tile index from center position
    return {
      x: Math.floor(this.x / TILE_SIZE),
      y: Math.floor(this.y / TILE_SIZE)
    };
  }

  handleScreenWrap(mapWidth: number) {
    if (this.x < -TILE_SIZE / 2) {
      this.x = mapWidth + TILE_SIZE / 2;
    } else if (this.x > mapWidth + TILE_SIZE / 2) {
      this.x = -TILE_SIZE / 2;
    }
  }
}

// --- Coin ---
export class Coin extends Entity {
  constructor(x: number, y: number) {
    super(x, y);
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.fillStyle = COLORS.coin;
    ctx.beginPath();
    ctx.arc(this.x, this.y, TILE_SIZE * 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
}

// --- Player ---
export class Player extends Entity {
  direction: Direction = Direction.NONE;
  nextDirection: Direction = Direction.NONE;
  speed: number;
  mouthOpen: number = 0;
  angle: number = 0;
  isMoving: boolean = false;
  
  style: PlayerStyle;
  color: string;
  isEvilMode: boolean;

  constructor(x: number, y: number, speed: number, style: PlayerStyle, color: string, isEvilMode: boolean = false) {
    super(x, y);
    this.speed = speed;
    this.style = style;
    this.color = color;
    this.isEvilMode = isEvilMode;
  }

  update(map: number[][]) {
    this.isMoving = false;
    
    // Check Screen Wrap
    const mapWidthPixels = map[0].length * TILE_SIZE;
    this.handleScreenWrap(mapWidthPixels);

    // FIX: Check if we are in the "tunnel void" (teleporting area outside grid)
    // If so, we lock controls to prevent stuck bugs
    const inTunnelVoid = this.x < 0 || this.x > mapWidthPixels - TILE_SIZE;

    if (!inTunnelVoid) {
        // Normal Grid Movement Logic
        const isCenteredX = Math.abs(this.x % TILE_SIZE - TILE_SIZE / 2) < this.speed;
        const isCenteredY = Math.abs(this.y % TILE_SIZE - TILE_SIZE / 2) < this.speed;

        if (isCenteredX && isCenteredY) {
            // Try to turn
            if (this.nextDirection !== Direction.NONE && this.canMove(this.nextDirection, map)) {
                this.direction = this.nextDirection;
                // Snap to grid center exactly
                this.x = Math.floor(this.x / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
                this.y = Math.floor(this.y / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
            } else if (!this.canMove(this.direction, map)) {
                // Stop if hitting a wall
                this.direction = Direction.NONE;
                // Snap
                this.x = Math.floor(this.x / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
                this.y = Math.floor(this.y / TILE_SIZE) * TILE_SIZE + TILE_SIZE / 2;
            }
        }
    } else {
        // We are wrapping. Force horizontal movement and ignore vertical inputs
        // to prevent turning into the wall while out of bounds.
        if (this.direction === Direction.UP || this.direction === Direction.DOWN) {
             this.direction = Direction.LEFT; // Fallback, should rarely happen if logic is correct
        }
    }

    // Move
    if (this.direction !== Direction.NONE) {
        this.isMoving = true;
        switch (this.direction) {
            case Direction.UP: this.y -= this.speed; this.angle = -Math.PI/2; break;
            case Direction.DOWN: this.y += this.speed; this.angle = Math.PI/2; break;
            case Direction.LEFT: this.x -= this.speed; this.angle = Math.PI; break;
            case Direction.RIGHT: this.x += this.speed; this.angle = 0; break;
        }
    }

    // Smooth Mouth animation (Sine wave based on time)
    if (this.isMoving) {
        // Oscillate between 0 and 0.25 PI
        const time = performance.now() * 0.015;
        this.mouthOpen = (Math.sin(time) + 1) * 0.125 * Math.PI; // Maps -1..1 to 0..0.25PI
    } else {
        this.mouthOpen = 0.1; // Slightly open when stopped
    }
  }

  canMove(dir: Direction, map: number[][]): boolean {
      const tile = this.getTile();
      let tx = tile.x;
      let ty = tile.y;

      if (dir === Direction.UP) ty--;
      if (dir === Direction.DOWN) ty++;
      if (dir === Direction.LEFT) tx--;
      if (dir === Direction.RIGHT) tx++;

      // Allow moving off the grid horizontally for wrapping (if the current tile is a tunnel)
      // BUT: If we are already out of bounds (tx < 0), we should only allow horizontal moves conceptually
      // This is also handled by update() void check.
      if (tx < 0 || tx >= map[0].length) {
          return true; // Assume tunnel is open if we are here
      }
      if (ty < 0 || ty >= map.length) return false;
      
      return map[ty][tx] !== 1; // 1 is wall
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    
    const r = TILE_SIZE * 0.45;
    
    // Evil Aura
    if (this.isEvilMode) {
       ctx.shadowColor = this.color;
       ctx.shadowBlur = 15;
    }

    if (this.style === 'dragon') {
        // --- IMPROVED DRAGON DRAWING ---
        const jawOpen = this.mouthOpen * 0.8;
        
        // 1. Spikes / Horns (Back of head)
        ctx.fillStyle = this.isEvilMode ? '#000' : '#b45309'; // Darker for horns
        ctx.beginPath();
        // Top horn
        ctx.moveTo(-r * 0.6, -r * 0.6);
        ctx.lineTo(-r * 1.3, -r * 0.8);
        ctx.lineTo(-r * 0.8, -r * 0.2);
        // Bottom horn
        ctx.moveTo(-r * 0.6, r * 0.6);
        ctx.lineTo(-r * 1.3, r * 0.8);
        ctx.lineTo(-r * 0.8, r * 0.2);
        ctx.fill();

        // 2. Main Head Body
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        // 3. Upper Snout (More square/reptilian)
        ctx.save();
        ctx.rotate(-jawOpen);
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.8);
        ctx.lineTo(r * 1.2, -r * 0.6); // Snout tip top
        ctx.lineTo(r * 1.1, -r * 0.1); // Snout tip bottom
        ctx.lineTo(0, 0);
        ctx.fill();
        
        // Nostril
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.beginPath();
        ctx.ellipse(r * 0.9, -r * 0.5, r * 0.12, r * 0.06, -0.2, 0, Math.PI * 2);
        ctx.fill();

        // Teeth (Upper)
        if (this.isEvilMode) {
          ctx.fillStyle = '#fff';
          ctx.beginPath();
          ctx.moveTo(r*0.5, -r*0.1); ctx.lineTo(r*0.6, 0.1); ctx.lineTo(r*0.7, -r*0.1);
          ctx.moveTo(r*0.8, -r*0.1); ctx.lineTo(r*0.9, 0.1); ctx.lineTo(r*1.0, -r*0.1);
          ctx.fill();
        }
        ctx.restore();

        // 4. Lower Jaw
        ctx.save();
        ctx.rotate(jawOpen);
        ctx.fillStyle = this.color; // Slightly darker jaw?
        ctx.beginPath();
        ctx.moveTo(0, r * 0.7);
        ctx.lineTo(r * 1.0, r * 0.5);
        ctx.lineTo(r * 0.9, r * 0.1);
        ctx.lineTo(0, 0);
        ctx.fill();
        ctx.restore();

        // 5. Eye
        // White sclera
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.5, r * 0.25, r * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Pupil (Slit)
        ctx.fillStyle = this.isEvilMode ? '#ef4444' : '#000'; // Red eye in evil mode
        ctx.beginPath();
        ctx.ellipse(0, -r * 0.5, r * 0.08, r * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();

        // Eyebrow (Angry in evil mode)
        if (this.isEvilMode) {
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(-r*0.3, -r*0.8);
            ctx.lineTo(r*0.3, -r*0.6);
            ctx.stroke();
        }

    } else {
        // --- CLASSIC DRAWING ---
        ctx.beginPath();
        // Pacman wedge
        const cr = TILE_SIZE * 0.42;
        ctx.arc(0, 0, cr, this.mouthOpen, Math.PI * 2 - this.mouthOpen);
        ctx.lineTo(0, 0);
        ctx.fill();

        // Eye
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(0, -cr * 0.5, cr * 0.15, 0, Math.PI * 2);
        ctx.fill();

        // Angry Eyebrows for Evil Mode Classic
        if (this.isEvilMode) {
             ctx.strokeStyle = 'black';
             ctx.lineWidth = 3;
             ctx.beginPath();
             ctx.moveTo(-cr*0.2, -cr*0.8);
             ctx.lineTo(cr*0.3, -cr*0.55);
             ctx.stroke();
        }
    }

    ctx.restore();
  }
}

// --- Enemy (Spider) ---
export class Enemy extends Entity {
  speed: number;
  direction: Direction;
  color: string;
  wobble: number = 0;
  smartness: number; // 0 to 1
  isEvilMode: boolean;

  constructor(x: number, y: number, speed: number, color: string, smartness: number, isEvilMode: boolean = false) {
    super(x, y);
    this.speed = speed;
    this.color = color;
    this.smartness = smartness;
    this.isEvilMode = isEvilMode;
    this.direction = [Direction.UP, Direction.DOWN, Direction.LEFT, Direction.RIGHT][Math.floor(Math.random()*4)];
  }

  update(map: number[][], playerPos: Position) {
    // Check Screen Wrap
    const mapWidthPixels = map[0].length * TILE_SIZE;
    this.handleScreenWrap(mapWidthPixels);

    // Determine movement
    const isCenteredX = Math.abs(this.x % TILE_SIZE - TILE_SIZE / 2) < this.speed;
    const isCenteredY = Math.abs(this.y % TILE_SIZE - TILE_SIZE / 2) < this.speed;

    if (isCenteredX && isCenteredY) {
        const possibleDirs: Direction[] = [];
        if (this.canMove(Direction.UP, map)) possibleDirs.push(Direction.UP);
        if (this.canMove(Direction.DOWN, map)) possibleDirs.push(Direction.DOWN);
        if (this.canMove(Direction.LEFT, map)) possibleDirs.push(Direction.LEFT);
        if (this.canMove(Direction.RIGHT, map)) possibleDirs.push(Direction.RIGHT);

        const reverseDir = this.getReverse(this.direction);
        let validDirs = possibleDirs.filter(d => d !== reverseDir);
        
        // Dead end handling
        if (validDirs.length === 0) validDirs = possibleDirs;

        if (validDirs.length > 0) {
            // Smart Decision Making
            if (Math.random() < this.smartness) {
                // Choose direction that minimizes distance to player
                let bestDir = validDirs[0];
                let minDist = Infinity;
                
                validDirs.forEach(dir => {
                    let tx = this.x;
                    let ty = this.y;
                    if (dir === Direction.UP) ty -= TILE_SIZE;
                    if (dir === Direction.DOWN) ty += TILE_SIZE;
                    if (dir === Direction.LEFT) tx -= TILE_SIZE;
                    if (dir === Direction.RIGHT) tx += TILE_SIZE;
                    
                    const dist = Math.hypot(tx - playerPos.x * TILE_SIZE, ty - playerPos.y * TILE_SIZE);
                    if (dist < minDist) {
                        minDist = dist;
                        bestDir = dir;
                    }
                });
                this.direction = bestDir;
            } else {
                // Random move
                this.direction = validDirs[Math.floor(Math.random() * validDirs.length)];
            }
        }
    }

    switch (this.direction) {
        case Direction.UP: this.y -= this.speed; break;
        case Direction.DOWN: this.y += this.speed; break;
        case Direction.LEFT: this.x -= this.speed; break;
        case Direction.RIGHT: this.x += this.speed; break;
    }

    this.wobble += 0.2;
  }

  getReverse(dir: Direction): Direction {
      if (dir === Direction.UP) return Direction.DOWN;
      if (dir === Direction.DOWN) return Direction.UP;
      if (dir === Direction.LEFT) return Direction.RIGHT;
      if (dir === Direction.RIGHT) return Direction.LEFT;
      return Direction.NONE;
  }

  canMove(dir: Direction, map: number[][]): boolean {
      const tile = this.getTile();
      let tx = tile.x;
      let ty = tile.y;

      if (dir === Direction.UP) ty--;
      if (dir === Direction.DOWN) ty++;
      if (dir === Direction.LEFT) tx--;
      if (dir === Direction.RIGHT) tx++;

      // Allow wrapping logic
      if (tx < 0 || tx >= map[0].length) return true;
      if (ty < 0 || ty >= map.length) return false;

      return map[ty][tx] !== 1;
  }

  draw(ctx: CanvasRenderingContext2D) {
      const r = TILE_SIZE * 0.35;
      const legLen = TILE_SIZE * 0.25;
      const legWobble = Math.sin(this.wobble) * 3;

      ctx.save();
      ctx.translate(this.x, this.y);

      if (this.isEvilMode) {
          // --- EVIL MODE ENEMY (SPIKY DEMON) ---
          ctx.fillStyle = '#000'; // Black body base
          
          // Spikes/Aura
          ctx.beginPath();
          const spikes = 8;
          for(let i=0; i<spikes * 2; i++) {
              const angle = (i / (spikes * 2)) * Math.PI * 2 + this.wobble * 0.1;
              const radius = i % 2 === 0 ? r * 1.4 : r * 0.8;
              ctx.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
          }
          ctx.closePath();
          ctx.shadowColor = this.color;
          ctx.shadowBlur = 10;
          ctx.fillStyle = this.color; // The assigned color is the aura/spike color
          ctx.fill();
          ctx.shadowBlur = 0;

          // Inner dark body
          ctx.fillStyle = '#111';
          ctx.beginPath();
          ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
          ctx.fill();

          // Glowing Red Eyes
          ctx.fillStyle = '#ef4444';
          ctx.shadowColor = '#f87171';
          ctx.shadowBlur = 5;
          
          // Left Eye
          ctx.beginPath();
          ctx.moveTo(-r*0.4, -r*0.2);
          ctx.lineTo(-r*0.1, 0);
          ctx.lineTo(-r*0.4, r*0.2);
          ctx.fill();
          
          // Right Eye
          ctx.beginPath();
          ctx.moveTo(r*0.4, -r*0.2);
          ctx.lineTo(r*0.1, 0);
          ctx.lineTo(r*0.4, r*0.2);
          ctx.fill();
          ctx.shadowBlur = 0;

      } else {
          // --- STANDARD SPIDER ---
          ctx.fillStyle = this.color;
          
          // Draw Legs
          ctx.strokeStyle = this.color;
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          
          for(let i=0; i<4; i++) {
              const side = -1;
              ctx.beginPath();
              ctx.moveTo(side * r * 0.5, 0);
              ctx.quadraticCurveTo(side * (r + legLen), (i-1.5) * 10 + legWobble * (i%2==0?1:-1), side * (r + legLen + 5), (i-1.5) * 12 + legWobble * (i%2==0?1:-1) + 10);
              ctx.stroke();
          }
          for(let i=0; i<4; i++) {
              const side = 1;
              ctx.beginPath();
              ctx.moveTo(side * r * 0.5, 0);
              ctx.quadraticCurveTo(side * (r + legLen), (i-1.5) * 10 - legWobble * (i%2==0?1:-1), side * (r + legLen + 5), (i-1.5) * 12 - legWobble * (i%2==0?1:-1) + 10);
              ctx.stroke();
          }

          // Body (Spider)
          ctx.beginPath();
          ctx.ellipse(0, 0, r, r * 0.8, 0, 0, Math.PI * 2);
          ctx.fill();
          
          // Head
          ctx.beginPath();
          ctx.arc(0, -r * 0.4, r * 0.5, 0, Math.PI * 2);
          ctx.fill();

          // Eyes
          ctx.fillStyle = 'white';
          ctx.beginPath();
          ctx.arc(-r*0.25, -r*0.4, r*0.15, 0, Math.PI * 2);
          ctx.arc(r*0.25, -r*0.4, r*0.15, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = 'black';
          ctx.beginPath();
          ctx.arc(-r*0.25, -r*0.4, r*0.05, 0, Math.PI * 2);
          ctx.arc(r*0.25, -r*0.4, r*0.05, 0, Math.PI * 2);
          ctx.fill();
      }

      ctx.restore();
  }
}

// --- Letter ---
export class Letter extends Entity {
  char: string;
  isActive: boolean;
  isCollected: boolean = false;
  floatOffset: number = Math.random() * Math.PI * 2;

  constructor(x: number, y: number, char: string, isActive: boolean) {
    super(x, y);
    this.char = char;
    this.isActive = isActive;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.isCollected) return;

    this.floatOffset += 0.05;
    const floatY = Math.sin(this.floatOffset) * 3;

    ctx.font = `bold ${Math.floor(TILE_SIZE * 0.6)}px "Fredoka One", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    if (this.isActive) {
      // Active glow background
      ctx.shadowColor = 'rgba(255, 255, 0, 0.5)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#fde047'; // Yellow-300
      ctx.beginPath();
      ctx.arc(this.x, this.y + floatY, TILE_SIZE * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.fillStyle = '#b91c1c'; // Red-700
      ctx.fillText(this.char, this.x, this.y + floatY + 2); // Slight offset for visual center
    } else {
      // Ghosted
      ctx.globalAlpha = 0.4;
      ctx.fillStyle = '#94a3b8'; // Slate-400
      ctx.beginPath();
      ctx.arc(this.x, this.y, TILE_SIZE * 0.35, 0, Math.PI * 2);
      ctx.fill();
      
      ctx.fillStyle = '#cbd5e1'; // Slate-300
      ctx.fillText(this.char, this.x, this.y + 2);
      ctx.globalAlpha = 1.0;
    }
  }
}