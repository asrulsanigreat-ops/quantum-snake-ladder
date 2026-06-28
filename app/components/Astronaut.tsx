'use client';

import React from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';

type AnimState = 'idle' | 'moving' | 'warp' | 'fall' | 'suction' | 'release';

interface AstronautProps {
  color: string;
  animState: AnimState;
  facing: 'left' | 'right';
  isSingle: boolean; // if false, scale down slightly for clustered tiles
}

const COLOR_MAP: Record<string, { body: string; glow: string; dark: string; visor: string }> = {
  yellow: { body: '#facc15', glow: '#fef08a', dark: '#854d0e', visor: '#22d3ee' },
  cyan: { body: '#22d3ee', glow: '#a5f3fc', dark: '#155e75', visor: '#facc15' },
  pink: { body: '#f472b6', glow: '#fbcfe8', dark: '#9d174d', visor: '#22d3ee' },
  green: { body: '#4ade80', glow: '#bbf7d0', dark: '#166534', visor: '#facc15' },
};

export default function Astronaut({ color, animState, facing, isSingle }: AstronautProps) {
  const c = COLOR_MAP[color] || COLOR_MAP.yellow;
  
  // Animation Variants
  const containerVariants: Variants = {
    idle: { y: [0, -3, 0], transition: { duration: 2, repeat: Infinity, ease: 'easeInOut' } },
    moving: { y: [0, -8, 0], rotate: facing === 'right' ? [0, 10, 0] : [0, -10, 0], transition: { duration: 0.3, repeat: Infinity } },
    warp: { scale: [1, 0.4], rotate: 360, opacity: [1, 0.5], transition: { duration: 1.5, ease: 'easeInOut' } },
    fall: { rotate: [-10, 10, -10, 10, -10, 10, 0], scale: [1, 0.8, 1], transition: { duration: 1.5 } },
    suction: { scale: 0, rotate: 720, transition: { duration: 0.8, ease: 'easeInOut' } },
    release: { scale: [0, 1], rotate: [-720, 0], transition: { duration: 0.8, ease: 'easeOut' } }
  };

  const jetpackParticles = (
    <AnimatePresence>
      {animState === 'moving' && (
         <motion.div 
           initial={{ opacity: 1, scale: 0.5, y: 0 }}
           animate={{ opacity: 0, scale: 1.5, y: 15 }}
           exit={{ opacity: 0 }}
           transition={{ duration: 0.5, repeat: Infinity }}
           className="absolute bottom-[-5px] left-1/2 -translate-x-1/2 w-3 h-3 rounded-full blur-[1px]"
           style={{ backgroundColor: c.glow, boxShadow: `0 0 10px ${c.glow}` }}
         />
      )}
    </AnimatePresence>
  );

  return (
    <div className={`relative flex items-center justify-center ${isSingle ? 'w-8 h-8 sm:w-12 sm:h-12' : 'w-5 h-5 sm:w-6 sm:h-6'}`}>
      <motion.div
        className="w-full h-full relative"
        variants={containerVariants}
        animate={animState}
        style={{ transformOrigin: 'center center' }}
      >
        {/* Glow effect under the character */}
        <div 
          className="absolute inset-0 rounded-full blur-[6px] opacity-60 mix-blend-screen"
          style={{ backgroundColor: c.glow }}
        />
        
        {jetpackParticles}

        {/* SVG Astronaut */}
        <svg 
           viewBox="0 0 100 100" 
           className="w-full h-full relative z-10 drop-shadow-lg"
           style={{ transform: facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)', transition: 'transform 0.3s ease' }}
        >
          {/* Jetpack */}
          <rect x="20" y="30" width="25" height="45" rx="5" fill={c.dark} />
          {/* Main Body */}
          <rect x="35" y="45" width="45" height="35" rx="10" fill={c.body} />
          {/* Legs */}
          <rect x="40" y="70" width="12" height="20" rx="4" fill={c.body} />
          <rect x="63" y="70" width="12" height="20" rx="4" fill={c.body} />
          {/* Arms */}
          <path d="M 35 50 Q 25 60 30 70" fill="none" stroke={c.dark} strokeWidth="8" strokeLinecap="round" />
          <path d="M 80 50 Q 90 60 85 70" fill="none" stroke={c.dark} strokeWidth="8" strokeLinecap="round" />
          {/* Helmet/Head */}
          <circle cx="58" cy="35" r="22" fill={c.body} />
          {/* Visor */}
          <path d="M 50 25 C 75 25, 85 35, 75 45 C 65 50, 45 45, 45 35 C 45 30, 48 26, 50 25 Z" fill={c.visor} opacity="0.9" />
          {/* Visor Reflection */}
          <ellipse cx="65" cy="32" rx="6" ry="3" fill="#ffffff" opacity="0.6" transform="rotate(-15 65 32)" />
        </svg>
      </motion.div>
    </div>
  );
}
