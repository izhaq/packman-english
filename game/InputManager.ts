import { Direction } from '../types';

export class InputManager {
  currentDirection: Direction = Direction.NONE;
  nextDirection: Direction = Direction.NONE;
  
  private touchStartX: number = 0;
  private touchStartY: number = 0;
  private minSwipeDistance: number = 15; // Lower threshold for snappier response

  constructor() {
    this.handleKeyDown = this.handleKeyDown.bind(this);
    this.handleTouchStart = this.handleTouchStart.bind(this);
    this.handleTouchMove = this.handleTouchMove.bind(this);
    this.handleTouchEnd = this.handleTouchEnd.bind(this);
  }

  attach() {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    window.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    window.addEventListener('touchend', this.handleTouchEnd, { passive: false });
  }

  detach() {
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('touchstart', this.handleTouchStart);
    window.removeEventListener('touchmove', this.handleTouchMove);
    window.removeEventListener('touchend', this.handleTouchEnd);
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "w", "a", "s", "d"].indexOf(e.key) > -1) {
        e.preventDefault();
    }

    switch(e.key) {
      case 'ArrowUp':
      case 'w':
      case 'W':
        this.nextDirection = Direction.UP;
        break;
      case 'ArrowDown':
      case 's':
      case 'S':
        this.nextDirection = Direction.DOWN;
        break;
      case 'ArrowLeft':
      case 'a':
      case 'A':
        this.nextDirection = Direction.LEFT;
        break;
      case 'ArrowRight':
      case 'd':
      case 'D':
        this.nextDirection = Direction.RIGHT;
        break;
    }
  }

  private handleTouchStart(e: TouchEvent) {
    e.preventDefault(); // Prevent scrolling
    this.touchStartX = e.touches[0].screenX;
    this.touchStartY = e.touches[0].screenY;
  }

  private handleTouchMove(e: TouchEvent) {
    e.preventDefault();
    const currentX = e.touches[0].screenX;
    const currentY = e.touches[0].screenY;
    
    const dx = currentX - this.touchStartX;
    const dy = currentY - this.touchStartY;

    // Check if movement exceeds threshold
    if (Math.abs(dx) > this.minSwipeDistance || Math.abs(dy) > this.minSwipeDistance) {
       if (Math.abs(dx) > Math.abs(dy)) {
         this.nextDirection = dx > 0 ? Direction.RIGHT : Direction.LEFT;
       } else {
         this.nextDirection = dy > 0 ? Direction.DOWN : Direction.UP;
       }
       
       // CRITICAL: Reset the anchor point to the current position.
       // This allows the user to change direction without lifting their finger (continuous swiping).
       this.touchStartX = currentX;
       this.touchStartY = currentY;
    }
  }

  private handleTouchEnd(e: TouchEvent) {
    e.preventDefault();
    // We don't strictly need logic here anymore since touchmove handles it,
    // but we leave the preventDefault to ensure no ghost clicks.
  }
}