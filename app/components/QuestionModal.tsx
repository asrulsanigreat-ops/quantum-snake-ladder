'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { QUESTIONS } from '../data/questions';
import { useTranslation } from '../i18n/useTranslation';

export default function QuestionModal() {
  const { phase, pendingEvent, answerQuestion, answerResult, dismissResult, players, currentPlayerIndex } = useGameStore();
  const { t } = useTranslation();

  if (phase !== 'question' && phase !== 'result') return null;
  if (!pendingEvent) return null;

  const question = QUESTIONS[pendingEvent.questionId];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative w-full max-w-lg bg-[#0a0a1a] border border-white/10 rounded-[32px] shadow-2xl overflow-hidden"
          initial={{ scale: 0.9, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        >
          {/* Header */}
          <div className={`p-6 text-center border-b border-white/5 ${pendingEvent.type === 'ladder' ? 'bg-cyan-500/10' : 'bg-pink-500/10'}`}>
            <h2 className="text-[10px] uppercase tracking-[0.4em] font-black opacity-40 mb-1 text-white">
              {pendingEvent.type === 'ladder' ? t('question.wormholeVerification') : t('question.energyFieldAnalysis')}
            </h2>
            <p className={`text-sm font-black uppercase tracking-widest ${pendingEvent.type === 'ladder' ? 'text-cyan-400' : 'text-pink-400'}`}>
              {t('question.player')} {players[currentPlayerIndex].name}
            </p>
          </div>

          <div className="p-8">
            {phase === 'question' ? (
              <>
                <p className="text-lg font-bold text-white mb-8 leading-relaxed">
                  {t(`questions.${question.id}.text`)}
                </p>

                <div className="grid grid-cols-1 gap-3">
                  {(['A', 'B', 'C', 'D'] as const).map((choice) => (
                    <button
                      key={choice}
                      onClick={() => answerQuestion(choice)}
                      className="group flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 hover:border-white/20 transition-all text-left cursor-pointer"
                    >
                      <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center text-xs font-black text-white/40 group-hover:text-white transition-colors">
                        {choice}
                      </div>
                      <span className="flex-1 text-sm font-semibold text-white/80 group-hover:text-white">
                        {t(`questions.${question.id}.choices.${choice}`)}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="text-center py-4">
                <div className={`text-6xl mb-4 ${answerResult === 'correct' ? 'text-cyan-400' : 'text-pink-400'}`}>
                  {answerResult === 'correct' ? '✓' : '✗'}
                </div>
                <h3 className={`text-2xl font-black uppercase tracking-widest mb-2 ${answerResult === 'correct' ? 'text-cyan-400' : 'text-pink-400'}`}>
                  {answerResult === 'correct' ? t('question.accessGranted') : t('question.shieldsFailed')}
                </h3>
                <p className="text-sm font-bold text-white/40 mb-6 uppercase tracking-widest">
                  {answerResult === 'correct'
                    ? (pendingEvent.type === 'ladder' ? t('question.accelerating') : t('question.distortionSync'))
                    : (pendingEvent.type === 'ladder' ? t('question.wormholeCollapsed') : t('question.fallingSpacetime'))}
                </p>
                <div className="p-6 rounded-2xl bg-white/5 border border-white/5 text-left mb-8">
                   <p className="text-sm leading-relaxed text-white/60">
                     <span className="text-white font-bold">{t('question.explanation')}</span>{' '}{t(`questions.${question.id}.explanation`)}
                   </p>
                </div>
                <button
                  onClick={dismissResult}
                  className="w-full py-4 rounded-xl bg-white text-black font-black uppercase tracking-[0.3em] text-[10px] hover:scale-105 transition-transform cursor-pointer"
                >
                  {t('question.continue')}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
