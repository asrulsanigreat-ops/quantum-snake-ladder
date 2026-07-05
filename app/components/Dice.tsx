'use client';

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import { useTranslation } from '../i18n/useTranslation';

const PLAYER_ACCENT = [
  'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.4)]',
  'text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]',
  'text-pink-400 drop-shadow-[0_0_8px_rgba(244,114,182,0.4)]',
  'text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.4)]',
];

// Rotation for each face to be on top/front
const FACE_ROTATIONS: Record<number, { x: number; y: number }> = {
  1: { x: 0, y: 0 },
  2: { x: 0, y: -90 },
  3: { x: -90, y: 0 },
  4: { x: 90, y: 0 },
  5: { x: 0, y: 90 },
  6: { x: 0, y: 180 },
};

export default function Dice() {
  const phase = useGameStore(s => s.phase);
  const diceValue = useGameStore(s => s.diceValue);
  const rollDice = useGameStore(s => s.rollDice);
  const players = useGameStore(s => s.players);
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);
  const { t } = useTranslation();

  const isRolling = phase === 'rolling';
  const canRoll = phase === 'idle';
  const currentPlayer = players[currentPlayerIndex];

  // We add multiple full rotations to make it look like it's tumbling
  const [extraRotation, setExtraRotation] = useState({ x: 0, y: 0, z: 0 });

  useEffect(() => {
    if (isRolling) {
      setExtraRotation({
        x: Math.floor(Math.random() * 5 + 5) * 360,
        y: Math.floor(Math.random() * 5 + 5) * 360,
        z: Math.floor(Math.random() * 5 + 5) * 360,
      });
    }
  }, [isRolling]);

  if (!currentPlayer) return null;

  const targetRot = FACE_ROTATIONS[diceValue] || FACE_ROTATIONS[1];
  const currentRotX = isRolling ? extraRotation.x : targetRot.x;
  const currentRotY = isRolling ? extraRotation.y : targetRot.y;
  const currentRotZ = isRolling ? extraRotation.z : 0;

  return (
    <div className="flex flex-col items-center gap-10">
      {/* Turn Indicator */}
      <div className="flex flex-col items-center gap-1 mt-4">
         <span className="text-[9px] uppercase tracking-[0.4em] text-white/30 font-black">{t('dice.currentTurn')}</span>
         <span className={`text-sm font-black uppercase tracking-widest ${PLAYER_ACCENT[currentPlayerIndex]}`}>
           {currentPlayer.name}
         </span>
      </div>

      {/* 3D Dice Wrapper */}
      <div className="relative w-24 h-24 perspective-1000">
        <motion.div
          className="w-full h-full relative preserve-3d"
          animate={{
            rotateX: currentRotX,
            rotateY: currentRotY,
            rotateZ: currentRotZ,
          }}
          transition={{
            duration: isRolling ? 0.8 : 0.4,
            ease: isRolling ? "easeOut" : "backOut"
          }}
        >
          {/* Faces */}
          {[1, 2, 3, 4, 5, 6].map((face) => (
            <div
              key={face}
              className={`absolute inset-0 w-full h-full bg-gradient-to-br from-indigo-500/90 to-purple-800 border-[1.5px] border-white/30 rounded-xl flex items-center justify-center shadow-[inset_0_0_15px_rgba(255,255,255,0.1)] backface-hidden`}
              style={{
                transform: getFaceTransform(face),
              }}
            >
              {/* Pips */}
              <div className={`grid gap-1 p-3 w-full h-full ${getPipGridClass(face)}`}>
                {Array.from({ length: face }).map((_, i) => (
                  <div key={i} className="w-full aspect-square bg-white rounded-full shadow-[0_0_5px_rgba(255,255,255,0.8)] m-auto"
                    style={{ width: face === 1 ? '40%' : '70%' }}
                  />
                ))}
              </div>
            </div>
          ))}
        </motion.div>

        {/* Shadow under dice */}
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-16 h-3 bg-black/40 blur-md rounded-full scale-x-150" />
      </div>

      {/* Roll Button */}
      <motion.button
        disabled={!canRoll}
        onClick={canRoll ? rollDice : undefined}
        className={`
          px-12 py-3.5 rounded-2xl font-black text-[12px] tracking-[0.4em] uppercase transition-all
          ${canRoll
            ? 'bg-white text-black shadow-[0_10px_25px_rgba(255,255,255,0.2)] hover:shadow-[0_15px_35px_rgba(255,255,255,0.3)] hover:-translate-y-0.5 active:translate-y-0'
            : 'bg-white/5 text-white/20 border border-white/5'
          }
        `}
      >
        {isRolling ? t('dice.rolling') : t('dice.ignition')}
      </motion.button>
    </div>
  );
}

// Helper to inject 3D styles if not in tailwind
if (typeof document !== 'undefined') {
  const styleId = 'dice-3d-styles';
  if (!document.getElementById(styleId)) {
    const style = document.createElement('style');
    style.id = styleId;
    style.innerHTML = `
      .perspective-1000 { perspective: 1000px; }
      .preserve-3d { transform-style: preserve-3d; }
      .backface-hidden { backface-visibility: hidden; }
    `;
    document.head.appendChild(style);
  }
}

function getFaceTransform(face: number): string {
  const size = 48; // half of 24rem (the dice is w-24, h-24 which is 96px usually)
  switch (face) {
    case 1: return `translateZ(${size}px)`;
    case 2: return `rotateY(90deg) translateZ(${size}px)`;
    case 3: return `rotateX(90deg) translateZ(${size}px)`;
    case 4: return `rotateX(-90deg) translateZ(${size}px)`;
    case 5: return `rotateY(-90deg) translateZ(${size}px)`;
    case 6: return `rotateY(180deg) translateZ(${size}px)`;
    default: return '';
  }
}

function getPipGridClass(face: number): string {
  switch (face) {
    case 1: return 'grid-cols-1 grid-rows-1';
    case 2: return 'grid-cols-2 grid-rows-2';
    case 3: return 'grid-cols-3 grid-rows-3';
    case 4: return 'grid-cols-2 grid-rows-2';
    case 5: return 'grid-cols-3 grid-rows-3';
    case 6: return 'grid-cols-2 grid-rows-3';
    default: return '';
  }
}
