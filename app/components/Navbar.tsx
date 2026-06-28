'use client';

import { useGameStore } from '../store/gameStore';
import { motion } from 'framer-motion';

export default function Navbar() {
  const { theme, setTheme, resetGame } = useGameStore();

  return (
    <nav className="w-full px-4 sm:px-8 py-3 flex items-center justify-between border-b border-purple-500/30 bg-black/40 backdrop-blur-xl sticky top-0 z-40 shadow-[0_4px_30px_rgba(167,139,250,0.1)]">
      {/* Logo */}
      <div className="flex items-center gap-2">
        <motion.span 
          className="text-2xl inline-block"
          animate={{ rotate: 360 }}
          transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
        >🌌</motion.span>
        <div>
          <h1 className="text-lg sm:text-xl font-black tracking-tight bg-gradient-to-r from-purple-400 via-cyan-400 to-indigo-400 bg-clip-text text-transparent drop-shadow-[0_0_10px_rgba(167,139,250,0.5)]">
            Quantum Snake & Ladder
          </h1>
          <p className="text-[10px] text-purple-400 tracking-widest uppercase hidden sm:block opacity-80">Explore the cosmos through physics</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Theme toggle */}
        <motion.button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl bg-purple-900/40 border border-purple-700/30 text-purple-300 hover:border-purple-400 transition-all text-sm"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title="Toggle theme"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </motion.button>

        {/* Reset button */}
        <motion.button
          onClick={() => { if (confirm('Reset game? All progress will be lost.')) resetGame(); }}
          className="px-3 py-2 rounded-xl bg-red-900/30 border border-red-700/30 text-red-400 hover:border-red-500 text-xs font-semibold tracking-wider uppercase transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🔄 Reset
        </motion.button>
      </div>
    </nav>
  );
}
