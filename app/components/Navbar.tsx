'use client';

import { useGameStore } from '../store/gameStore';
import { motion } from 'framer-motion';
import { useTranslation } from '../i18n/useTranslation';

export default function Navbar() {
  const { theme, setTheme, resetGame } = useGameStore();
  const { t, locale, setLocale } = useTranslation();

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
            Quantum Snake &amp; Ladder
          </h1>
          <p className="text-[10px] text-purple-400 tracking-widest uppercase hidden sm:block opacity-80">{t('nav.subtitle')}</p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center gap-2">
        {/* Language Switcher */}
        <div className="flex items-center rounded-xl border border-purple-700/30 bg-purple-900/40 overflow-hidden text-[10px] font-black uppercase tracking-widest">
          <motion.button
            onClick={() => setLocale('en')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-2.5 py-2 transition-all duration-200 cursor-pointer ${
              locale === 'en'
                ? 'bg-purple-500/60 text-white shadow-inner'
                : 'text-purple-400/60 hover:text-purple-300'
            }`}
          >
            EN
          </motion.button>
          <div className="w-px h-4 bg-purple-700/40" />
          <motion.button
            onClick={() => setLocale('id')}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-2.5 py-2 transition-all duration-200 cursor-pointer ${
              locale === 'id'
                ? 'bg-purple-500/60 text-white shadow-inner'
                : 'text-purple-400/60 hover:text-purple-300'
            }`}
          >
            ID
          </motion.button>
        </div>

        {/* Theme toggle */}
        <motion.button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-xl bg-purple-900/40 border border-purple-700/30 text-purple-300 hover:border-purple-400 transition-all text-sm"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          title={t('nav.toggleTheme')}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </motion.button>

        {/* Reset button */}
        <motion.button
          onClick={() => { if (confirm(t('nav.resetConfirm'))) resetGame(); }}
          className="px-3 py-2 rounded-xl bg-red-900/30 border border-red-700/30 text-red-400 hover:border-red-500 text-xs font-semibold tracking-wider uppercase transition-all"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          🔄 {t('nav.reset')}
        </motion.button>
      </div>
    </nav>
  );
}
