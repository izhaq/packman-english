import React, { useRef, useEffect } from 'react';
import { Engine } from '../game/Engine';
import { LevelConfig, GameStatus, Difficulty, PlayerStyle, GameThemeMode } from '../types';
import { TILE_SIZE, VISUAL_STYLES } from '../constants';

interface GameCanvasProps {
  levelConfig: LevelConfig;
  status: GameStatus;
  difficulty: Difficulty;
  playerStyle: PlayerStyle;
  playerColor: string;
  gameTheme: GameThemeMode;
  onGameOver: () => void;
  onLevelComplete: (data: { bonus: number }) => void;
  onScoreUpdate: (score: number) => void;
  onLetterCollected: (char: string) => void;
  onPlayerHit: () => void;
  collectedLetters: string[];
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  levelConfig,
  status,
  difficulty,
  playerStyle,
  playerColor,
  gameTheme,
  onGameOver,
  onLevelComplete,
  onScoreUpdate,
  onLetterCollected,
  onPlayerHit,
  collectedLetters
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<Engine | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    // Initialize Engine
    const canvas = canvasRef.current;
    
    // Fit canvas to map size initially
    const cols = levelConfig.map[0].length;
    const rows = levelConfig.map.length;
    
    // Set actual canvas size
    canvas.width = cols * TILE_SIZE;
    canvas.height = rows * TILE_SIZE;

    const globalTheme = VISUAL_STYLES[gameTheme];

    engineRef.current = new Engine(canvas, levelConfig, difficulty, playerStyle, playerColor, globalTheme, {
        onGameOver,
        onLevelComplete,
        onScoreUpdate,
        onLetterCollected,
        onPlayerHit
    });

    if (status === GameStatus.PLAYING) {
        engineRef.current.start();
    }

    return () => {
        engineRef.current?.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelConfig, difficulty, playerStyle, playerColor, gameTheme]); // Re-init if these change

  // Handle Game Status Changes
  useEffect(() => {
      if (status === GameStatus.PLAYING) {
          engineRef.current?.start();
      } else {
          engineRef.current?.stop();
      }
  }, [status]);

  // Responsive Scaling
  useEffect(() => {
     const handleResize = () => {
         if (!containerRef.current || !canvasRef.current) return;
         const container = containerRef.current;
         const canvas = canvasRef.current;
         
         const aspect = canvas.width / canvas.height;
         const cWidth = container.clientWidth;
         const cHeight = container.clientHeight;
         
         let finalW, finalH;

         // Maximize size while maintaining aspect ratio
         if (cWidth / cHeight > aspect) {
             finalH = cHeight;
             finalW = finalH * aspect;
         } else {
             finalW = cWidth;
             finalH = finalW / aspect;
         }
         
         canvas.style.width = `${finalW}px`;
         canvas.style.height = `${finalH}px`;
     };

     window.addEventListener('resize', handleResize);
     handleResize();

     // Slight delay to handle mobile browser UI shifts
     setTimeout(handleResize, 100);

     return () => window.removeEventListener('resize', handleResize);
  }, [levelConfig]);

  return (
    // Padding removed (p-0) to ensure full screen usage
    <div ref={containerRef} className="w-full h-full flex items-center justify-center p-0">
      <canvas 
        ref={canvasRef} 
        className="block bg-sky-50 shadow-2xl rounded-none sm:rounded-lg" 
        style={{ imageRendering: 'pixelated' }}
      />
    </div>
  );
};