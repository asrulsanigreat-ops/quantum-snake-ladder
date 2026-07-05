'use client';

import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BOARD_EVENTS, LADDERS, SNAKES } from '../data/board';
import { useGameStore } from '../store/gameStore';
import Astronaut from './Astronaut';
import { useTranslation } from '../i18n/useTranslation';

function buildBoardLayout(): number[][] {
  const grid: number[][] = [];
  for (let row = 0; row < 10; row++) {
    const rowSquares: number[] = [];
    for (let col = 0; col < 10; col++) {
      const base = row * 10;
      const sq = row % 2 === 0 ? base + col + 1 : base + (9 - col) + 1;
      rowSquares.push(sq);
    }
    grid.push(rowSquares);
  }
  return grid.reverse();
}

const GRID = buildBoardLayout();

// Map square number to grid coordinates {r, c}
function getSquareGridCoords(sq: number): { r: number; c: number } {
  for (let r = 0; r < 10; r++) {
    for (let c = 0; c < 10; c++) {
      if (GRID[r][c] === sq) return { r, c };
    }
  }
  return { r: 9, c: 0 };
}

// Map square number to percentage coordinates [0-100] for SVG
function getSquareCenterPerc(sq: number): { x: number; y: number } {
  const { r, c } = getSquareGridCoords(sq);
  return {
    x: c * 10 + 5,
    y: r * 10 + 5
  };
}



const DECORATIONS: { sq: number; icon: React.ReactNode }[] = [
  { sq: 2, icon: <span className="text-cyan-400/60 sm:text-lg text-sm drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">✦</span> },
  { sq: 3, icon: <span className="text-purple-400/50 sm:text-2xl text-lg drop-shadow-[0_0_8px_rgba(192,132,252,0.8)]">🪐</span> },
  { sq: 8, icon: <span className="text-pink-400/60 sm:text-base text-xs drop-shadow-[0_0_5px_rgba(236,72,153,0.8)]">⚛</span> },
  { sq: 11, icon: <span className="text-blue-300/40 sm:text-xl text-base drop-shadow-[0_0_4px_rgba(147,197,253,0.8)]">◌</span> },
  { sq: 13, icon: <span className="text-cyan-300/50 sm:text-xl text-base drop-shadow-[0_0_6px_rgba(34,211,238,0.6)]">💫</span> },
  { sq: 16, icon: <span className="text-pink-300/60 sm:text-lg text-sm drop-shadow-[0_0_4px_rgba(236,72,153,0.8)]">✺</span> },
  { sq: 21, icon: <span className="text-purple-300/40 sm:text-base text-xs drop-shadow-[0_0_3px_rgba(216,180,254,0.8)]">⋆</span> },
  { sq: 23, icon: <span className="text-cyan-400/50 sm:text-xl text-base drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">⬡</span> },
  { sq: 27, icon: <span className="text-blue-400/50 sm:text-xl text-base drop-shadow-[0_0_6px_rgba(96,165,250,0.8)]">🌑</span> },
  { sq: 30, icon: <span className="text-pink-400/50 sm:text-lg text-sm drop-shadow-[0_0_4px_rgba(236,72,153,0.8)]">◈</span> },
  { sq: 33, icon: <span className="text-cyan-200/60 sm:text-lg text-sm drop-shadow-[0_0_5px_rgba(165,243,252,0.8)]">✨</span> },
  { sq: 37, icon: <span className="text-purple-400/50 sm:text-2xl text-lg drop-shadow-[0_0_6px_rgba(192,132,252,0.8)]">🌌</span> },
  { sq: 41, icon: <span className="text-pink-300/50 sm:text-base text-xs drop-shadow-[0_0_4px_rgba(244,114,182,0.8)]">◎</span> },
  { sq: 44, icon: <span className="text-cyan-400/60 sm:text-lg text-sm drop-shadow-[0_0_5px_rgba(34,211,238,0.8)]">✦</span> },
  { sq: 48, icon: <span className="text-blue-300/60 sm:text-xl text-base drop-shadow-[0_0_6px_rgba(147,197,253,0.8)]">🌟</span> },
  { sq: 50, icon: <span className="text-purple-300/50 sm:text-lg text-sm drop-shadow-[0_0_4px_rgba(216,180,254,0.8)]">◇</span> },
  { sq: 53, icon: <span className="text-cyan-500/50 sm:text-2xl text-lg drop-shadow-[0_0_6px_rgba(6,182,212,0.8)]">🌎</span> },
  { sq: 57, icon: <span className="text-pink-400/40 sm:text-base text-xs drop-shadow-[0_0_3px_rgba(236,72,153,0.8)]">⋆</span> },
  { sq: 60, icon: <span className="text-cyan-300/60 sm:text-lg text-sm drop-shadow-[0_0_5px_rgba(103,232,249,0.8)]">⊛</span> },
  { sq: 65, icon: <span className="text-purple-400/60 sm:text-xl text-base drop-shadow-[0_0_6px_rgba(192,132,252,0.8)]">☄️</span> },
  { sq: 69, icon: <span className="text-blue-400/60 sm:text-lg text-sm drop-shadow-[0_0_5px_rgba(96,165,250,0.8)]">✨</span> },
  { sq: 72, icon: <span className="text-pink-300/50 sm:text-lg text-sm drop-shadow-[0_0_4px_rgba(244,114,182,0.8)]">⚛</span> },
  { sq: 75, icon: <span className="text-cyan-400/60 sm:text-2xl text-lg drop-shadow-[0_0_7px_rgba(34,211,238,0.8)]">🛸</span> },
  { sq: 77, icon: <span className="text-purple-300/60 sm:text-lg text-sm drop-shadow-[0_0_4px_rgba(216,180,254,0.8)]">✧</span> },
  { sq: 82, icon: <span className="text-blue-300/40 sm:text-lg text-sm drop-shadow-[0_0_3px_rgba(147,197,253,0.8)]">◌</span> },
  { sq: 86, icon: <span className="text-pink-400/60 sm:text-lg text-sm drop-shadow-[0_0_5px_rgba(236,72,153,0.8)]">✦</span> },
  { sq: 89, icon: <span className="text-cyan-300/50 sm:text-xl text-base drop-shadow-[0_0_5px_rgba(103,232,249,0.8)]">⬢</span> },
  { sq: 94, icon: <span className="text-purple-400/50 sm:text-2xl text-lg drop-shadow-[0_0_6px_rgba(192,132,252,0.8)]">🌌</span> },
  { sq: 98, icon: <span className="text-pink-300/50 sm:text-base text-xs drop-shadow-[0_0_4px_rgba(244,114,182,0.8)]">⋆</span> },
];

// Precompute sets for fast lookup
const LADDER_STARTS = new Set(LADDERS.map(l => l.from));
const LADDER_ENDS   = new Set(LADDERS.map(l => l.to));
const SNAKE_STARTS  = new Set(SNAKES.map(s => s.from));
const SNAKE_ENDS    = new Set(SNAKES.map(s => s.to));

export default function Board() {
  const players = useGameStore(s => s.players);
  const phase = useGameStore(s => s.phase);
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);
  const pendingEvent = useGameStore(s => s.pendingEvent);
  const floatingText = useGameStore(s => s.floatingText);
  const trapPhase = useGameStore(s => s.trapPhase);
  const animatingPlayerId = useGameStore(s => s.animatingPlayerId);
  const { t } = useTranslation();

  const svgPaths = useMemo(() => {
    return (
      <svg className="absolute inset-0 w-full h-full pointer-events-none overflow-visible">
        <defs>
          <filter id="glow-blue" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          <filter id="glow-pink" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ladders (Wormholes) */}
        {LADDERS.map((l, i) => {
          const start = getSquareCenterPerc(l.from);
          const end = getSquareCenterPerc(l.to);
          return (
            <g key={`ladder-${i}`}>
              <line
                x1={`${start.x}%`} y1={`${start.y}%`}
                x2={`${end.x}%`} y2={`${end.y}%`}
                stroke="rgba(34, 211, 238, 0.4)"
                strokeWidth="6"
                strokeDasharray="2,4"
              />
              <circle
                cx={`${start.x}%`} cy={`${start.y}%`} r="3%"
                fill="transparent" stroke="rgba(34, 211, 238, 0.8)"
                strokeWidth="2" filter="url(#glow-blue)"
                className="animate-pulse"
              />
              <circle
                cx={`${end.x}%`} cy={`${end.y}%`} r="3%"
                fill="transparent" stroke="rgba(34, 211, 238, 0.8)"
                strokeWidth="2" filter="url(#glow-blue)"
              />
            </g>
          );
        })}

        {/* Snakes (Cosmic Energy) */}
        {SNAKES.map((s, i) => {
          const start = getSquareCenterPerc(s.from);
          const end = getSquareCenterPerc(s.to);
          const cp1x = start.x + (end.x - start.x) / 3 + (i % 2 === 0 ? 10 : -10);
          const cp1y = start.y + (end.y - start.y) / 3;
          const cp2x = start.x + 2 * (end.x - start.x) / 3 + (i % 2 === 0 ? -10 : 10);
          const cp2y = start.y + 2 * (end.y - start.y) / 3;

          return (
            <g key={`snake-${i}`}>
              <path
                d={`M ${start.x} ${start.y} C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${end.x} ${end.y}`}
                fill="transparent"
                stroke="rgba(236, 72, 153, 0.5)"
                strokeWidth="4"
                filter="url(#glow-pink)"
                vectorEffect="non-scaling-stroke"
                className="opacity-60"
              />
              <circle
                cx={`${start.x}%`} cy={`${start.y}%`} r="2.5%"
                fill="rgba(0,0,0,0.8)" stroke="rgba(236, 72, 153, 0.7)"
                strokeWidth="1.5"
                filter="url(#glow-pink)"
              />
              <circle
                cx={`${end.x}%`} cy={`${end.y}%`} r="2.5%"
                fill="rgba(0,0,0,0.8)" stroke="rgba(236, 72, 153, 0.7)"
                strokeWidth="1.5"
                filter="url(#glow-pink)"
              />
            </g>
          );
        })}
      </svg>
    );
  }, []);

  return (
    <div className="relative w-full max-w-[700px] aspect-square mx-auto select-none p-4">
      {/* Background Glows */}
      <div className="absolute inset-0 bg-purple-900/10 rounded-3xl blur-3xl -z-10" />

      <div className="relative w-full h-full bg-black/40 backdrop-blur-xl border-2 border-purple-900/40 rounded-xl overflow-hidden shadow-2xl shadow-purple-950/50">
        {/* SVG Layer */}
        {svgPaths}

        {/* Grid Layer */}
        <div className="grid grid-cols-10 grid-rows-10 h-full w-full">
          {GRID.map((row) =>
            row.map((sq) => {
              const deco = DECORATIONS.find(d => d.sq === sq);
              const playersHere = players.filter(p => p.position === sq && sq > 0);

              const isCurrentPlayerTile = phase !== 'setup' && phase !== 'win' && sq === players[currentPlayerIndex]?.position;

              return (
                <div
                  key={sq}
                  className={`relative flex items-center justify-center border-[0.5px] border-blue-500/10 hover:bg-blue-400/5 transition-colors duration-300 ${isCurrentPlayerTile ? 'bg-white/10 ring-[1px] ring-white/30 z-10 rounded-lg shadow-[0_0_15px_rgba(255,255,255,0.1)]' : ''}`}
                >
                  {/* Square Number */}
                  <span className="absolute top-1 left-1 text-[8px] sm:text-[11px] font-bold text-blue-100/30 opacity-70">
                    {sq}
                  </span>

                  {/* Ambient Decorations */}
                  {deco && (
                    <div className="absolute inset-0 flex items-center justify-center select-none pointer-events-none z-0">
                      {deco.icon}
                    </div>
                  )}

                  {/* Wormhole Entry (Ladder Start) */}
                  {LADDER_STARTS.has(sq) && (
                    <div className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center pointer-events-none select-none">
                      <div className="relative w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border border-cyan-400/40 blur-[1px] animate-ping" style={{ animationDuration: '3s' }} />
                        <div className="absolute inset-0 rounded-full border-[1.5px] border-cyan-400 drop-shadow-[0_0_5px_rgba(34,211,238,0.8)] shadow-[0_0_10px_rgba(34,211,238,0.5)_inset]" />
                        <div className="absolute inset-[-4px] rounded-full animate-spin" style={{ animationDuration: '4s' }}>
                          <div className="absolute top-0 left-1/2 w-1 h-1 bg-cyan-200 rounded-full shadow-[0_0_4px_rgba(165,243,252,1)]" />
                          <div className="absolute bottom-0 right-1/4 w-0.5 h-0.5 bg-blue-300 rounded-full shadow-[0_0_4px_rgba(147,197,253,1)]" />
                        </div>
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-100 shadow-[0_0_8px_2px_rgba(34,211,238,1)]" />
                      </div>
                      <span className="mt-0.5 text-[5px] sm:text-[6px] font-bold text-cyan-300 leading-none tracking-tight hidden sm:block uppercase drop-shadow-[0_0_4px_rgba(34,211,238,0.8)]">{t('board.entry')}</span>
                    </div>
                  )}

                  {/* Wormhole Exit (Ladder End) */}
                  {!LADDER_STARTS.has(sq) && LADDER_ENDS.has(sq) && (
                    <div className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center pointer-events-none select-none">
                      <div className="relative w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-t-2 border-cyan-400 rotate-45 shadow-[0_-3px_5px_rgba(34,211,238,0.8)] opacity-80" />
                        <div className="text-cyan-200 drop-shadow-[0_0_5px_rgba(34,211,238,1)] text-[10px] sm:text-[12px] transform -translate-y-0.5">⬆</div>
                      </div>
                      <span className="mt-0.5 text-[5px] sm:text-[6px] font-bold text-cyan-300 leading-none tracking-tight hidden sm:block uppercase drop-shadow-[0_0_4px_rgba(34,211,238,0.8)]">{t('board.exit')}</span>
                    </div>
                  )}

                  {/* Energy Trap Head (Snake Start) */}
                  {SNAKE_STARTS.has(sq) && (
                    <div className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center pointer-events-none select-none">
                      <div className="relative w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
                        <div className="absolute inset-[-2px] rounded-full bg-gradient-to-r from-pink-600 via-purple-600 to-red-600 blur-[4px] opacity-70 animate-pulse" />
                        <div className="absolute inset-0 rounded-[40%_60%_70%_30%/40%_50%_60%_50%] border border-pink-500/80 shadow-[0_0_8px_rgba(236,72,153,0.8)] animate-spin" style={{ animationDuration: '3s', animationDirection: 'reverse' }} />
                        <div className="absolute inset-0 rounded-[60%_40%_30%_70%/60%_30%_70%_40%] border border-red-500/60 shadow-[0_0_8px_rgba(239,68,68,0.6)] animate-spin" style={{ animationDuration: '2s' }} />
                        <div className="absolute inset-0 opacity-80 animate-spin flex items-center justify-center" style={{ animationDuration: '1.5s' }}>
                          <svg viewBox="0 0 24 24" className="w-[120%] h-[120%] text-pink-400 drop-shadow-[0_0_2px_rgba(236,72,153,0.8)]">
                            <path d="M12 2C16 4 18 8 12 12C6 16 8 20 12 22" fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="1" />
                            <path d="M2 12C4 8 8 6 12 12C16 18 20 16 22 12" fill="none" stroke="currentColor" strokeWidth="0.5" strokeOpacity="1" />
                          </svg>
                        </div>
                        <div className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-black shadow-[0_0_6px_2px_rgba(192,34,238,0.6)_inset] z-10 border-[0.5px] border-purple-800 animate-pulse" style={{ animationDuration: '0.5s' }} />
                      </div>
                      <span className="mt-0.5 text-[5px] sm:text-[6px] font-bold text-pink-400 leading-none tracking-tight hidden sm:block uppercase drop-shadow-[0_0_4px_rgba(236,72,153,0.8)]">{t('board.trap')}</span>
                    </div>
                  )}

                  {/* Energy Trap Exit (Snake End) */}
                  {!SNAKE_STARTS.has(sq) && SNAKE_ENDS.has(sq) && (
                    <div className="absolute bottom-1 right-1 sm:bottom-1.5 sm:right-1.5 flex flex-col items-center pointer-events-none select-none">
                      <div className="relative w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center">
                        <div className="absolute inset-0 rounded-full border-b-2 border-red-500 -rotate-45 shadow-[0_3px_5px_rgba(239,68,68,0.8)] opacity-80" />
                        <div className="text-pink-300 drop-shadow-[0_0_5px_rgba(236,72,153,1)] text-[10px] sm:text-[12px] transform translate-y-0.5">⬇</div>
                      </div>
                      <span className="mt-0.5 text-[5px] sm:text-[6px] font-bold text-pink-300 leading-none tracking-tight hidden sm:block uppercase drop-shadow-[0_0_4px_rgba(236,72,153,0.8)]">{t('board.fall')}</span>
                    </div>
                  )}

                  {/* Square 100 Special View */}
                  {sq === 100 && (
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 to-blue-900/20 flex flex-col items-center justify-center">
                      <span className="text-[20px] sm:text-[32px] font-black glow-text text-white mb-1">100</span>
                      <span className="text-[8px] uppercase tracking-[0.2em] text-cyan-400 font-bold">{t('board.finish')}</span>
                    </div>
                  )}

                  {/* Players */}
                  {playersHere.length > 0 && (
                    <div className="absolute inset-0 flex flex-wrap items-center justify-center gap-0.5 p-1 z-20">
                      {playersHere.map(player => {
                        const isCurrent = player.id === currentPlayerIndex;
                        const isMoving = phase === 'moving' && isCurrent;
                        const isEventAnim = phase === 'event_anim' && isCurrent;
                        const isWormholeAnim = isEventAnim && pendingEvent?.type === 'ladder';
                        const isSnakeAnim = isEventAnim && pendingEvent?.type === 'snake';
                        
                        const r = Math.floor((sq - 1) / 10);
                        const facing = r % 2 === 0 ? 'right' : 'left';
                        const isAnimatingThisPlayer = animatingPlayerId === player.id;
                        const animState = (isAnimatingThisPlayer && trapPhase !== 'none') ? trapPhase : isWormholeAnim ? 'warp' : isSnakeAnim ? 'fall' : isMoving ? 'moving' : 'idle';
                        
                        let transitionProps: any = { 
                          type: 'spring', stiffness: 300, damping: 20,
                          layout: { type: 'spring', stiffness: 300, damping: 20 }
                        };
                        
                        if (isWormholeAnim || isSnakeAnim) {
                          transitionProps = { 
                            duration: 1.5, ease: 'easeInOut',
                            layout: { duration: 1.5, ease: 'easeInOut' }
                          };
                        } else if (isMoving) {
                          transitionProps = { 
                            type: 'spring', bounce: 0.5, duration: 0.3,
                            layout: { type: 'spring', bounce: 0.5, duration: 0.3 }
                          };
                        }

                        return (
                          <motion.div
                            key={player.id}
                            layoutId={`pawn-${player.id}`}
                            className="absolute z-20 flex items-center justify-center pointer-events-none"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={transitionProps}
                          >
                            <Astronaut 
                              color={player.color}
                              animState={animState}
                              facing={facing}
                              isSingle={playersHere.length === 1}
                            />
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Floating Text */}
      <AnimatePresence>
        {floatingText && (
          <motion.div
            key={floatingText.id}
            initial={{ opacity: 0, scale: 0.5, y: 0 }}
            animate={{ opacity: 1, scale: 1, y: -80 }}
            exit={{ opacity: 0, scale: 1.2, filter: 'blur(4px)' }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className={`absolute inset-0 m-auto w-max h-max z-50 text-[16px] sm:text-2xl font-black italic tracking-widest bg-black/60 px-6 py-3 rounded-full border ${floatingText.type === 'wormhole' ? 'text-cyan-400 border-cyan-400/50' : floatingText.type === 'trap' ? 'text-pink-400 border-pink-400/50' : 'text-yellow-400 border-yellow-400/50'} shadow-2xl backdrop-blur-md pointer-events-none drop-shadow-[0_0_10px_rgba(255,255,255,0.3)]`}
          >
            {t(floatingText.text)}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Legend below board */}
      <div className="flex justify-center gap-6 mt-4 text-[10px] sm:text-xs">
        <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-widest">
          <div className="w-3 h-3 rounded-full border border-cyan-400 glow-border-cyan" />
          {t('board.wormhole')}
        </div>
        <div className="flex items-center gap-2 text-pink-400 font-bold uppercase tracking-widest">
          <div className="w-3 h-3 rounded-full border border-pink-400 glow-border-purple" />
          {t('board.energyTrap')}
        </div>
      </div>
    </div>
  );
}
