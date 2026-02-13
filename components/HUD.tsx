import React from 'react';
import { Heart, Star, RotateCcw, LogOut } from 'lucide-react';

interface HUDProps {
  score: number;
  lives: number;
  targetWord: string;
  collectedLetters: string[];
  level: number;
  hint: string;
  onReset: () => void;
  onQuit: () => void;
}

export const HUD: React.FC<HUDProps> = ({ score, lives, targetWord, collectedLetters, level, hint, onReset, onQuit }) => {
  const letters = targetWord.split('');

  return (
    <div className="w-full h-full flex flex-col justify-between p-2 pointer-events-none">
      
      {/* Top Bar: Floating Score & Controls */}
      <div className="flex justify-between items-start w-full gap-2">
        
        {/* Left Group: Quit & Level */}
        <div className="flex flex-col gap-2 pointer-events-auto shrink-0">
             <button 
              onClick={onQuit}
              className="bg-white/90 backdrop-blur p-2 landscape:p-1.5 rounded-xl text-rose-500 shadow-lg border-2 border-rose-100 hover:bg-rose-50 active:scale-95 transition-all"
              title="Quit Game"
            >
              <LogOut className="w-6 h-6 landscape:w-5 landscape:h-5" />
            </button>
            <div className="bg-orange-500/90 backdrop-blur text-white px-3 py-1 landscape:px-2 landscape:py-0.5 rounded-full text-sm font-bold shadow-lg border-2 border-white/20 self-start">
                Lvl {level}
            </div>
        </div>

        {/* Center Group: Hint (Desktop) OR Letters (Landscape Mobile) */}
        <div className="flex flex-col items-center gap-1 shrink overflow-hidden">
            {/* Desktop/Portrait Hint */}
            <div className="hidden md:block bg-white/90 backdrop-blur px-4 py-2 rounded-full font-bold text-slate-700 shadow-lg border-2 border-slate-200 whitespace-nowrap text-ellipsis overflow-hidden max-w-full">
                {hint}
            </div>

            {/* Landscape Mobile: Mini Letters Display (Replaces bottom bar) */}
            <div className="hidden landscape:flex bg-white/40 backdrop-blur-md px-2 py-1 rounded-xl border border-white/50 shadow-sm gap-1 pointer-events-auto">
                {letters.map((char, index) => {
                    const isCollected = index < collectedLetters.length;
                    return (
                        <div 
                        key={index}
                        className={`
                            w-6 h-8 rounded flex items-center justify-center text-lg font-black border-b-2 transition-all
                            ${isCollected 
                            ? 'bg-green-400 border-green-600 text-white shadow-sm' 
                            : 'bg-white/60 border-slate-300 text-slate-500'
                            }
                        `}
                        >
                        {isCollected ? char : '_'}
                        </div>
                    );
                })}
            </div>
            
            {/* Landscape Mobile: Tiny Hint */}
            <div className="hidden landscape:block text-[10px] text-slate-700 font-bold bg-white/50 px-2 rounded-full backdrop-blur-sm mt-0.5">
                {hint}
            </div>
        </div>
        
        {/* Right Group: Score, Lives, Reset */}
        <div className="flex flex-col items-end gap-2 pointer-events-auto shrink-0">
            
            {/* Score & Reset Row */}
            <div className="flex items-center gap-2">
                 <div className="bg-white/90 backdrop-blur px-3 py-1.5 landscape:px-2 landscape:py-1 rounded-xl border-2 border-yellow-300 flex items-center gap-2 shadow-lg">
                     <Star className="w-5 h-5 landscape:w-4 landscape:h-4 fill-yellow-400 text-yellow-500" />
                     <span className="text-xl landscape:text-lg font-black text-yellow-600 leading-none">{score}</span>
                </div>
                <button 
                  onClick={onReset}
                  className="bg-white/90 backdrop-blur p-2 landscape:p-1.5 rounded-xl text-sky-500 shadow-lg border-2 border-sky-100 hover:bg-sky-50 active:scale-95 transition-all"
                  title="Reset Level"
                >
                  <RotateCcw className="w-6 h-6 landscape:w-5 landscape:h-5" />
                </button>
            </div>

            {/* Lives */}
            <div className="flex items-center gap-1 bg-black/20 backdrop-blur px-2 py-1 rounded-full">
                 {[...Array(3)].map((_, i) => (
                     <Heart 
                        key={i} 
                        className={`w-6 h-6 landscape:w-5 landscape:h-5 drop-shadow-md ${i < lives ? 'fill-rose-500 text-rose-600' : 'fill-slate-800 text-slate-600 opacity-50'}`} 
                     />
                 ))}
            </div>
        </div>
      </div>

      {/* Mobile Portrait Hint (Floating below top bar) */}
      <div className="md:hidden landscape:hidden text-center mt-2 pointer-events-none opacity-90">
          <span className="bg-white/90 text-slate-700 px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm shadow-md border border-white">
            {hint}
          </span>
      </div>

      {/* Bottom Bar: Target Word Letters (HIDDEN IN LANDSCAPE) */}
      <div className="flex justify-center items-end mt-auto pointer-events-auto pb-safe landscape:hidden">
        <div className="bg-white/30 backdrop-blur-md p-2 rounded-2xl border border-white/40 flex gap-2 sm:gap-4 shadow-xl">
            {letters.map((char, index) => {
            const isCollected = index < collectedLetters.length;
            return (
                <div 
                key={index}
                className={`
                    w-10 h-12 sm:w-16 sm:h-20 rounded-lg sm:rounded-xl flex items-center justify-center text-2xl sm:text-5xl font-black border-b-4 transition-all duration-300 transform
                    ${isCollected 
                    ? 'bg-green-400 border-green-600 text-white scale-105 sm:scale-110 rotate-2 shadow-lg' 
                    : 'bg-white/80 border-slate-300 text-slate-400'
                    }
                `}
                >
                {isCollected ? char : '_'}
                </div>
            );
            })}
        </div>
      </div>
    </div>
  );
};