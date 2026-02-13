import React, { useState, useEffect, useCallback } from 'react';
import { GameCanvas } from './components/GameCanvas';
import { HUD } from './components/HUD';
import { StartScreen } from './components/StartScreen';
import { LevelCompleteModal } from './components/Modals';
import { GameState, GameStatus, LevelConfig, Difficulty, PlayerStyle, GameThemeMode } from './types';
import { generateLevels, PLAYER_COLORS } from './constants';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    status: GameStatus.START_SCREEN,
    currentLevelIdx: 0,
    score: 0,
    lives: 3,
    targetWord: '',
    collectedLetters: [],
    hint: '',
    difficulty: Difficulty.MEDIUM,
    levels: [],
    playerStyle: 'classic',
    playerColor: PLAYER_COLORS[0].value,
    gameTheme: 'light'
  });

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      // Cancel any current speaking
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9; // Slightly slower for kids
      utterance.pitch = 1.1; // Slightly higher pitch
      window.speechSynthesis.speak(utterance);
    }
  };

  const startGame = (difficulty: Difficulty, style: PlayerStyle, color: string, theme: GameThemeMode) => {
    // Generate new set of levels
    const newLevels = generateLevels();

    setGameState(prev => ({
      ...prev,
      status: GameStatus.PLAYING,
      currentLevelIdx: 0,
      score: 0,
      lives: 3,
      levels: newLevels,
      targetWord: newLevels[0].word,
      hint: newLevels[0].hint,
      collectedLetters: [],
      difficulty: difficulty,
      playerStyle: style,
      playerColor: color,
      gameTheme: theme
    }));
  };

  const nextLevel = () => {
    const nextIdx = gameState.currentLevelIdx + 1;
    if (nextIdx < gameState.levels.length) {
      const nextLevelConfig = gameState.levels[nextIdx];
      setGameState(prev => ({
        ...prev,
        status: GameStatus.PLAYING,
        currentLevelIdx: nextIdx,
        targetWord: nextLevelConfig.word,
        collectedLetters: [],
        hint: nextLevelConfig.hint
      }));
    } else {
      // Game Complete
      setGameState(prev => ({
        ...prev,
        status: GameStatus.GAME_WON
      }));
    }
  };

  const handleGameOver = useCallback(() => {
     setGameState(prev => ({ ...prev, status: GameStatus.GAME_OVER }));
  }, []);

  const handleLevelComplete = useCallback((scoreDetails: { bonus: number }) => {
    setGameState(prev => {
        // Trigger TTS here
        speakWord(prev.targetWord);
        return { 
            ...prev, 
            status: GameStatus.LEVEL_COMPLETE,
            score: prev.score + scoreDetails.bonus,
            lives: prev.lives + 1 // Add 1 life for completing level
        };
    });
  }, []);

  const handleScoreUpdate = useCallback((points: number) => {
    setGameState(prev => ({ ...prev, score: prev.score + points }));
  }, []);

  const handleLetterCollected = useCallback((letter: string) => {
    setGameState(prev => ({
      ...prev,
      collectedLetters: [...prev.collectedLetters, letter]
    }));
  }, []);

  const handlePlayerHit = useCallback(() => {
    setGameState(prev => {
        const newLives = prev.lives - 1;
        if (newLives <= 0) {
            return { ...prev, lives: 0, status: GameStatus.GAME_OVER };
        }
        return { ...prev, lives: newLives };
    });
  }, []);

  const restartGame = () => {
    setGameState(prev => ({
        ...prev,
        status: GameStatus.START_SCREEN
    }));
  };

  // Logic to reset the current level
  const resetLevel = () => {
    setGameState(prev => ({
       ...prev,
       collectedLetters: [],
       // Force re-mount of GameCanvas by updating a key derived from this
       lastReset: Date.now()
    }));
  };

  const currentLevelConfig = gameState.levels[gameState.currentLevelIdx];

  return (
    <div className={`relative w-full h-[100dvh] overflow-hidden select-none touch-none ${
        gameState.gameTheme === 'evil' ? 'bg-red-950' : 
        gameState.gameTheme === 'dark' ? 'bg-slate-900' : 'bg-sky-100'
    }`}>
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/20"></div>

      {gameState.status === GameStatus.START_SCREEN && (
        <StartScreen onStart={startGame} />
      )}

      {(gameState.status === GameStatus.PLAYING || 
        gameState.status === GameStatus.LEVEL_COMPLETE ||
        gameState.status === GameStatus.GAME_OVER ||
        gameState.status === GameStatus.GAME_WON) && currentLevelConfig && (
        <>
           {/* Layer 1: Game Canvas (Bottom) - Fills screen */}
          <div className="absolute inset-0 flex items-center justify-center">
             <GameCanvas 
                key={`${gameState.currentLevelIdx}-${gameState.lastReset || 0}`}
                levelConfig={currentLevelConfig}
                status={gameState.status}
                difficulty={gameState.difficulty}
                playerStyle={gameState.playerStyle}
                playerColor={gameState.playerColor}
                gameTheme={gameState.gameTheme}
                onGameOver={handleGameOver}
                onLevelComplete={handleLevelComplete}
                onScoreUpdate={handleScoreUpdate}
                onLetterCollected={handleLetterCollected}
                onPlayerHit={handlePlayerHit}
                collectedLetters={gameState.collectedLetters}
              />
          </div>

          {/* Layer 2: HUD (Top) - Overlay */}
          <div className="absolute inset-0 pointer-events-none z-10">
            <HUD 
                score={gameState.score} 
                targetWord={gameState.targetWord} 
                collectedLetters={gameState.collectedLetters}
                lives={gameState.lives}
                level={gameState.currentLevelIdx + 1}
                hint={gameState.hint}
                onReset={resetLevel}
                onQuit={restartGame}
            />
          </div>
        </>
      )}

      {gameState.status === GameStatus.LEVEL_COMPLETE && currentLevelConfig && (
        <LevelCompleteModal 
          score={gameState.score} 
          word={gameState.targetWord}
          emoji={currentLevelConfig.emoji}
          onNextLevel={nextLevel}
          onSpeak={() => speakWord(gameState.targetWord)}
        />
      )}

      {gameState.status === GameStatus.GAME_OVER && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_10px_40px_rgba(0,0,0,0.2)] animate-bounce-in">
             <h2 className="text-4xl text-rose-500 mb-4 drop-shadow-sm">Oh no!</h2>
             <p className="text-xl text-slate-600 mb-8 font-bold">The Spiders got you!</p>
             <button 
              onClick={restartGame}
              className="w-full py-4 bg-gradient-to-r from-green-400 to-emerald-500 text-white text-2xl rounded-xl shadow-[0_6px_0_rgb(16,185,129)] active:shadow-[0_2px_0_rgb(16,185,129)] active:translate-y-1 transition-all"
             >
               Try Again
             </button>
          </div>
        </div>
      )}

    {gameState.status === GameStatus.GAME_WON && (
        <div className="absolute inset-0 bg-sky-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl animate-bounce-in border-4 border-yellow-300">
             <h2 className="text-4xl text-yellow-500 mb-2 drop-shadow-sm">You Win!</h2>
             <div className="text-6xl mb-4">🏆</div>
             <p className="text-lg text-slate-600 mb-8">You are a Spelling Master! Final Score: {gameState.score}</p>
             <button 
              onClick={restartGame}
              className="w-full py-4 bg-gradient-to-r from-blue-400 to-indigo-500 text-white text-2xl rounded-xl shadow-[0_6px_0_rgb(79,70,229)] active:shadow-[0_2px_0_rgb(79,70,229)] active:translate-y-1 transition-all"
             >
               Play Again
             </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;