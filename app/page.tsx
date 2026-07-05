'use client';

import Board from './components/Board';
import Dice from './components/Dice';
import Minimap from './components/Minimap';
import ProgressBar from './components/ProgressBar';
import QuestionModal from './components/QuestionModal';
import WinScreen from './components/WinScreen';
import SoundManager from './components/SoundManager';
import AudioControls from './components/AudioControls';
import StartScreen from './components/StartScreen';
import { useGameStore } from './store/gameStore';
import { useTranslation } from './i18n/useTranslation';
import { motion } from 'framer-motion';

export default function Home() {
  const theme = useGameStore(s => s.theme);
  const phase = useGameStore(s => s.phase);
  const resetGame = useGameStore(s => s.resetGame);
  const players = useGameStore(s => s.players);
  const { t } = useTranslation();
  const gameActive = phase !== 'setup';

  return (
    <div className={`w-full min-h-[calc(100vh-64px)] p-4 sm:p-6 flex flex-col lg:flex-row gap-6 ${theme === 'light' ? 'invert hue-rotate-180' : ''} transition-all duration-700`}>

      {/* Background */}
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-900/15 via-black to-black pointer-events-none -z-10" />

      {/* Board area */}
      <div className="flex-1 flex flex-col items-center justify-center">
        {gameActive
          ? <Board />
          : (
            <div className="text-center text-purple-600 text-sm mt-20 space-y-2">
              <div className="text-5xl mb-4">🌌</div>
              <p>{t('home.launchPrompt')}</p>
            </div>
          )
        }
      </div>

      {/* Sidebar */}
      {gameActive && (
        <div className="w-full lg:w-[320px] flex flex-col gap-6 p-6 rounded-3xl bg-black/60 backdrop-blur-2xl border border-purple-500/20 shadow-[0_0_50px_rgba(88,28,135,0.3)] self-start sticky top-[70px] relative overflow-hidden">
          <div className="absolute inset-0 nebula-bg opacity-30 pointer-events-none mix-blend-screen" />

          {/* Header Finish (Icon) */}
          <div className="relative z-10 flex flex-col items-center gap-2 pb-4 border-b border-white/5">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-950 to-blue-900/40 flex items-center justify-center text-3xl shadow-lg ring-1 ring-white/10">
              🌌
            </div>
            <span className="text-[10px] uppercase tracking-[0.3em] font-bold text-blue-300 opacity-60">{t('home.destination')}</span>
          </div>

          {/* Players List */}
          <div className="relative z-10 flex flex-col gap-4">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-white/40 mb-1">{t('home.players')}</h3>
            <ProgressBar />
          </div>

          {/* Dice & Roll Section */}
          <div className="relative z-10 flex flex-col gap-4 pt-4 border-t border-white/5">
            <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-white/40 mb-1 text-center">{t('home.engine')}</h3>
            <Dice />
          </div>

          {/* Minimap (Compact) */}
          <div className="relative z-10 pt-4 border-t border-white/5">
             <Minimap />
          </div>

          {/* Audio Controls */}
          <AudioControls />

          {/* Sidebar Footer Link */}
          <button
            onClick={() => { if (confirm(t('home.abortConfirm'))) resetGame(); }}
            className="relative z-10 w-full mt-2 py-3 rounded-xl text-[10px] font-black uppercase tracking-[0.2em] text-red-400 border border-red-500/20 bg-red-500/5 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/50 hover:shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all cursor-pointer shadow-lg"
          >
            {t('home.abortMission')}
          </button>
        </div>
      )}

      {/* Overlays */}
      <StartScreen />
      <QuestionModal />
      <WinScreen />
      <SoundManager />
    </div>
  );
}
