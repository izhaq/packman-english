import React from 'react';
import { ArrowRight, Star, Volume2 } from 'lucide-react';

interface LevelCompleteModalProps {
  score: number;
  word: string;
  emoji: string;
  onNextLevel: () => void;
  onSpeak: () => void;
}

export const LevelCompleteModal: React.FC<LevelCompleteModalProps> = ({ score, word, emoji, onNextLevel, onSpeak }) => {
  return (
    <div className="absolute inset-0 bg-sky-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full text-center shadow-[0_10px_40px_rgba(0,0,0,0.2)] animate-bounce-in border-4 border-green-400 relative overflow-hidden">
         
         <div className="absolute top-0 left-0 w-full h-20 bg-gradient-to-b from-green-50 to-transparent -z-10"></div>

         <h2 className="text-4xl text-green-500 mb-2 font-black">Awesome!</h2>
         <p className="text-slate-500 mb-6 font-bold text-lg">You spelled <span className="text-indigo-600 uppercase text-2xl">{word}</span>!</p>
         
         {/* Emoji Display with Speaker */}
         <div className="mb-6 relative flex flex-col items-center">
             <div className="text-[8rem] relative z-10 drop-shadow-2xl cursor-default select-none mb-4">
                 {emoji}
             </div>
             <button 
                onClick={onSpeak}
                className="flex items-center gap-2 bg-indigo-100 hover:bg-indigo-200 text-indigo-700 px-4 py-2 rounded-full font-bold transition-colors"
             >
                <Volume2 className="w-5 h-5" />
                <span>Hear it</span>
             </button>
         </div>

         <div className="flex justify-center gap-2 mb-8">
            <Star className="w-12 h-12 fill-yellow-400 text-yellow-500 animate-[spin_3s_linear_infinite]" />
            <Star className="w-16 h-16 fill-yellow-400 text-yellow-500 animate-pulse" />
            <Star className="w-12 h-12 fill-yellow-400 text-yellow-500 animate-[spin_3s_linear_infinite_reverse]" />
         </div>

         <div className="bg-slate-100 rounded-xl p-4 mb-6">
            <span className="text-slate-500 text-sm font-bold uppercase tracking-wider">Total Score</span>
            <div className="text-3xl font-black text-slate-700">{score}</div>
         </div>

         <button 
          onClick={onNextLevel}
          className="w-full py-4 bg-gradient-to-r from-blue-400 to-indigo-500 text-white text-2xl rounded-xl shadow-[0_6px_0_rgb(79,70,229)] active:shadow-[0_2px_0_rgb(79,70,229)] active:translate-y-1 transition-all flex items-center justify-center gap-2"
         >
           <span>Next Level</span>
           <ArrowRight className="w-6 h-6" />
         </button>
      </div>
    </div>
  );
};