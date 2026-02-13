import React, { useState } from 'react';
import { Play, Turtle, Rabbit, Zap, Sun, Moon, Flame } from 'lucide-react';
import { Difficulty, PlayerStyle, GameThemeMode } from '../types';
import { PLAYER_COLORS } from '../constants';

interface StartScreenProps {
  onStart: (difficulty: Difficulty, style: PlayerStyle, color: string, theme: GameThemeMode) => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({ onStart }) => {
  const [selectedDiff, setSelectedDiff] = useState<Difficulty>(Difficulty.MEDIUM);
  const [playerStyle, setPlayerStyle] = useState<PlayerStyle>('classic');
  const [playerColor, setPlayerColor] = useState<string>(PLAYER_COLORS[0].value);
  const [gameTheme, setGameTheme] = useState<GameThemeMode>('light');

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-6 overflow-y-auto">
      <div className="relative bg-white rounded-[3rem] p-6 sm:p-10 max-w-lg w-full text-center shadow-[0_20px_60px_rgba(0,0,0,0.15)] border-8 border-sky-300 overflow-hidden">
        
        {/* Decorative Circles */}
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-yellow-200 rounded-full opacity-50"></div>
        <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-pink-200 rounded-full opacity-50"></div>

        <div className="relative z-10 flex flex-col items-center">
            <h1 className="text-5xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-br from-indigo-500 to-purple-600 mb-2 drop-shadow-sm filter">
            Word<br/>Chomp
            </h1>
            <p className="text-xl text-slate-500 font-bold mb-4 font-comic">Eat letters, Spell words!</p>
            
            <div className="w-full space-y-5 mb-6">
                
                {/* Character Customization */}
                <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-100">
                    <h3 className="text-slate-600 font-bold mb-2 text-lg">Customize Hero:</h3>
                    
                    {/* Style Toggle */}
                    <div className="flex justify-center gap-4 mb-4">
                        <button 
                            onClick={() => setPlayerStyle('classic')}
                            className={`px-3 py-2 rounded-xl font-bold border-2 transition-all ${playerStyle === 'classic' ? 'bg-white border-sky-400 text-sky-600 shadow-sm' : 'border-transparent text-slate-400'}`}
                        >
                            Classic
                        </button>
                        <button 
                            onClick={() => setPlayerStyle('dragon')}
                            className={`px-3 py-2 rounded-xl font-bold border-2 transition-all ${playerStyle === 'dragon' ? 'bg-white border-sky-400 text-sky-600 shadow-sm' : 'border-transparent text-slate-400'}`}
                        >
                            Dragon
                        </button>
                    </div>

                    {/* Color Picker */}
                    <div className="flex justify-center gap-3">
                        {PLAYER_COLORS.map((c) => (
                            <button
                                key={c.value}
                                onClick={() => setPlayerColor(c.value)}
                                className={`w-8 h-8 rounded-full border-4 transition-transform ${playerColor === c.value ? 'scale-125 border-slate-600' : 'border-white hover:scale-110'}`}
                                style={{ backgroundColor: c.value }}
                                aria-label={c.name}
                            />
                        ))}
                    </div>
                </div>

                {/* Theme Selector */}
                <div className="bg-slate-50 rounded-2xl p-4 border-2 border-slate-100">
                    <h3 className="text-slate-600 font-bold mb-3 text-lg">Game Style:</h3>
                    <div className="flex justify-center gap-3">
                        <button 
                            onClick={() => setGameTheme('light')}
                            className={`flex flex-col items-center justify-center p-2 w-20 rounded-xl border-2 transition-all ${
                                gameTheme === 'light' ? 'bg-sky-50 border-sky-400 text-sky-600 shadow-sm' : 'border-transparent text-slate-400 hover:bg-white'
                            }`}
                        >
                            <Sun className="w-6 h-6 mb-1" />
                            <span className="text-xs font-bold">Light</span>
                        </button>
                        <button 
                            onClick={() => setGameTheme('dark')}
                            className={`flex flex-col items-center justify-center p-2 w-20 rounded-xl border-2 transition-all ${
                                gameTheme === 'dark' ? 'bg-slate-800 border-slate-600 text-white shadow-sm' : 'border-transparent text-slate-400 hover:bg-white'
                            }`}
                        >
                            <Moon className="w-6 h-6 mb-1" />
                            <span className="text-xs font-bold">Dark</span>
                        </button>
                        <button 
                            onClick={() => setGameTheme('evil')}
                            className={`flex flex-col items-center justify-center p-2 w-20 rounded-xl border-2 transition-all ${
                                gameTheme === 'evil' ? 'bg-red-950 border-red-600 text-red-500 shadow-sm' : 'border-transparent text-slate-400 hover:bg-white'
                            }`}
                        >
                            <Flame className="w-6 h-6 mb-1" />
                            <span className="text-xs font-bold">Evil</span>
                        </button>
                    </div>
                </div>

                {/* Difficulty Selector */}
                <div>
                    <h3 className="text-slate-600 font-bold mb-3 text-lg">Select Difficulty:</h3>
                    <div className="grid grid-cols-3 gap-2 sm:gap-4">
                        <button 
                            onClick={() => setSelectedDiff(Difficulty.EASY)}
                            className={`flex flex-col items-center justify-center p-3 rounded-2xl border-4 transition-all ${
                                selectedDiff === Difficulty.EASY 
                                ? 'bg-green-100 border-green-400 scale-105 shadow-md' 
                                : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-white'
                            }`}
                        >
                            <Turtle className={`w-8 h-8 mb-1 ${selectedDiff === Difficulty.EASY ? 'text-green-600' : 'text-slate-400'}`} />
                            <span className={`font-bold ${selectedDiff === Difficulty.EASY ? 'text-green-700' : 'text-slate-400'}`}>Easy</span>
                        </button>

                        <button 
                            onClick={() => setSelectedDiff(Difficulty.MEDIUM)}
                            className={`flex flex-col items-center justify-center p-3 rounded-2xl border-4 transition-all ${
                                selectedDiff === Difficulty.MEDIUM 
                                ? 'bg-blue-100 border-blue-400 scale-105 shadow-md' 
                                : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-white'
                            }`}
                        >
                            <Rabbit className={`w-8 h-8 mb-1 ${selectedDiff === Difficulty.MEDIUM ? 'text-blue-600' : 'text-slate-400'}`} />
                            <span className={`font-bold ${selectedDiff === Difficulty.MEDIUM ? 'text-blue-700' : 'text-slate-400'}`}>Normal</span>
                        </button>

                        <button 
                            onClick={() => setSelectedDiff(Difficulty.HARD)}
                            className={`flex flex-col items-center justify-center p-3 rounded-2xl border-4 transition-all ${
                                selectedDiff === Difficulty.HARD 
                                ? 'bg-rose-100 border-rose-400 scale-105 shadow-md' 
                                : 'bg-slate-50 border-slate-200 text-slate-400 hover:bg-white'
                            }`}
                        >
                            <Zap className={`w-8 h-8 mb-1 ${selectedDiff === Difficulty.HARD ? 'text-rose-600' : 'text-slate-400'}`} />
                            <span className={`font-bold ${selectedDiff === Difficulty.HARD ? 'text-rose-700' : 'text-slate-400'}`}>Hard</span>
                        </button>
                    </div>
                </div>
            </div>

            <button 
                onClick={() => onStart(selectedDiff, playerStyle, playerColor, gameTheme)}
                className="group relative w-full py-4 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl shadow-[0_8px_0_rgb(234,88,12)] hover:translate-y-1 hover:shadow-[0_4px_0_rgb(234,88,12)] active:translate-y-2 active:shadow-none transition-all"
            >
                <div className="flex items-center justify-center gap-3 text-white">
                    <span className="text-3xl font-black tracking-wide uppercase">Start Game</span>
                    <Play className="w-8 h-8 fill-current" />
                </div>
            </button>
        </div>
      </div>
    </div>
  );
};