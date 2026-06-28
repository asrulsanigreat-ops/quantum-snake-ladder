'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { useGameStore, PLAYER_PRESETS } from '../store/gameStore';

const OPTION_CONFIG = [
  { num: 2, label: '2 Players', desc: 'Classic Duel' },
  { num: 3, label: '3 Players', desc: 'Triple Threat' },
  { num: 4, label: '4 Players', desc: 'Cosmos Crew' },
];

export default function StartScreen() {
  const { phase, startGame } = useGameStore();
  const [selected, setSelected] = useState(2);
  const [names, setNames] = useState(['Player 1', 'Player 2', 'Player 3', 'Player 4']);

  if (phase !== 'setup') return null;

  const handleStart = () => {
    startGame(selected, names.slice(0, selected));
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#030014]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Deep Starfield background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
           <div className="absolute inset-0 nebula-bg mix-blend-screen opacity-50" />
           <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay" />
           <motion.div 
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-600/20 rounded-full blur-[120px]"
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
           />
           <motion.div 
              className="absolute top-1/4 left-3/4 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-600/10 rounded-full blur-[100px]"
              animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
           />
        </div>

        <motion.div
          className="relative z-10 w-full max-w-lg"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Header */}
          <div className="text-center mb-10">
            <motion.h1 
              className="text-6xl sm:text-7xl font-black text-white tracking-tighter mb-2 italic glow-text drop-shadow-[0_0_25px_rgba(167,139,250,0.6)]"
              animate={{ textShadow: ["0 0 10px rgba(167,139,250,0.8)", "0 0 25px rgba(167,139,250,1)", "0 0 10px rgba(167,139,250,0.8)"] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              QUANTUM
            </motion.h1>
            <div className="flex items-center justify-center gap-4">
               <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" />
               <span className="text-[10px] uppercase tracking-[0.6em] font-black text-cyan-400 glow-border-cyan px-4 py-1.5 rounded-full bg-cyan-950/40 outline outline-1 outline-cyan-500/30">
                 Snake & Ladder
               </span>
               <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50" />
            </div>
          </div>

          {/* Card */}
          <div className="bg-white/[0.02] backdrop-blur-3xl rounded-[40px] border border-white/5 shadow-2xl p-10 ring-1 ring-white/10">

            {/* Selection */}
            <div className="grid grid-cols-3 gap-4 mb-10">
              {OPTION_CONFIG.map(({ num, label }) => (
                <button
                  key={num}
                  onClick={() => setSelected(num)}
                  className={`
                    relative py-4 rounded-2xl border transition-all duration-300 overflow-hidden group hover:-translate-y-1 hover:scale-[1.02]
                    ${selected === num 
                      ? 'bg-white text-black border-white shadow-[0_0_40px_rgba(255,255,255,0.4)]' 
                      : 'bg-white/5 text-white/40 border-white/5 hover:border-white/30 hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]'}
                  `}
                >
                  <div className="relative z-10 text-xl font-black">{num}</div>
                  <div className="relative z-10 text-[9px] uppercase tracking-widest font-bold mt-1 opacity-60">{label}</div>
                  {selected === num && (
                    <motion.div layoutId="active-bg" className="absolute inset-0 bg-white" />
                  )}
                </button>
              ))}
            </div>

            {/* Names */}
            <div className="space-y-4 mb-10">
              {Array.from({ length: selected }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 group">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-xl group-focus-within:border-white/20 transition-colors">
                    {PLAYER_PRESETS[i].emoji}
                  </div>
                  <input
                    type="text"
                    value={names[i]}
                    onChange={(e) => {
                      const next = [...names];
                      next[i] = e.target.value;
                      setNames(next);
                    }}
                    className="flex-1 bg-transparent border-b border-white/10 py-2 text-sm font-bold tracking-wide placeholder-white/10 focus:outline-none focus:border-white transition-colors"
                    placeholder={PLAYER_PRESETS[i].name}
                  />
                </div>
              ))}
            </div>

            {/* Launch */}
            <motion.button
              onClick={handleStart}
              className="relative w-full py-5 rounded-2xl bg-gradient-to-r from-white via-blue-50 to-white text-black font-black uppercase tracking-[0.4em] text-xs shadow-[0_20px_40px_rgba(0,0,0,0.4)] transition-all duration-300 cursor-pointer overflow-hidden group"
              whileHover={{ scale: 1.02, boxShadow: '0 0 50px rgba(255,255,255,0.5), inset 0 0 20px rgba(255,255,255,0.6)' }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="relative z-10">Initialize Mission</span>
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500/30 to-transparent -translate-x-[150%] skew-x-12 group-hover:translate-x-[150%] transition-transform duration-1000 ease-in-out" />
            </motion.button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
