'use client';

import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

export default function WinScreen() {
  const { phase, winnerIndex, players, resetGame } = useGameStore();

  if (phase !== 'win' || winnerIndex === null) return null;

  const winner = players[winnerIndex];

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      {/* Background Star Trails / Effects can go here */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute inset-0 nebula-bg opacity-40 mix-blend-screen" />
        <motion.div 
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-cyan-600/20 rounded-full blur-[120px]" 
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[100px]" 
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.5, 0.2] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
        />
      </div>

      <motion.div
        className="relative z-10 w-full max-w-xl bg-white/[0.02] border border-white/10 rounded-[40px] shadow-2xl p-12 text-center ring-1 ring-white/10"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Victory Icon */}
        <div className="flex justify-center mb-10">
          <div className="relative">
            <motion.div 
              className="text-8xl relative z-10"
              animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            >
              🏆
            </motion.div>
            <div className="absolute inset-0 bg-yellow-500/20 blur-3xl rounded-full" />
          </div>
        </div>

        <div className="space-y-4 mb-12">
           <h2 className="text-sm uppercase tracking-[0.6em] font-black text-blue-400">Mission Accomplished</h2>
           <h1 className="text-4xl font-black text-white italic tracking-tighter">
             {winner.name.toUpperCase()} HAS CONQUERED THE COSMOS
           </h1>
        </div>

        {/* Final Standings */}
        <div className="space-y-3 mb-12">
          {players.map((p, i) => {
            const accuracy = p.totalQuestions > 0 ? Math.round((p.score / p.totalQuestions) * 100) : 0;
            const isWinner = i === winnerIndex;
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + i * 0.15, duration: 0.5 }}
                className={`flex items-center gap-4 p-5 rounded-2xl transition-all duration-500 ${isWinner ? 'bg-white/10 ring-1 ring-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)]' : 'bg-white/5 opacity-60'}`}
              >
                <div className="text-2xl">{p.emoji}</div>
                <div className="flex-1 text-left">
                   <div className="text-xs font-black uppercase tracking-widest text-white">{p.name}</div>
                   <div className="text-[10px] font-bold text-white/40 uppercase tracking-widest mt-0.5">Final Rank: {i + 1}</div>
                </div>
                <div className="text-right flex flex-col items-end gap-1">
                   <div className="text-xs font-black text-white">{p.position} / 100</div>
                   <div className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">{p.score} Precision</div>
                </div>
                {isWinner && <div className="text-yellow-400 text-xl font-bold ml-2 drop-shadow-[0_0_10px_rgba(250,204,21,0.6)]">👑</div>}
              </motion.div>
            );
          })}
        </div>

        <button
          onClick={resetGame}
          className="w-full py-5 rounded-2xl bg-white text-black font-black uppercase tracking-[0.4em] text-xs shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
        >
          Reinitialize Cosmos
        </button>
      </motion.div>
    </motion.div>
  );
}
