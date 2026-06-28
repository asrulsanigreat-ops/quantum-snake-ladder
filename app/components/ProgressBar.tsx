'use client';

import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

const PLAYER_DOT_COLOR = [
  'bg-yellow-400',
  'bg-cyan-400',
  'bg-pink-400',
  'bg-green-400',
];

export default function ProgressBar() {
  const players = useGameStore(s => s.players);
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);

  if (players.length === 0) return null;

  return (
    <div className="w-full space-y-4">
      {players.map((player, i) => {
        const isCurrent = i === currentPlayerIndex;
        return (
          <div key={player.id} className="flex items-center gap-3 relative">
            {/* Active Highlight Glow */}
            {isCurrent && (
              <div className="absolute -inset-x-3 -inset-y-2 bg-blue-500/5 rounded-xl border border-blue-500/10 -z-10" />
            )}

            {/* Avatar Placeholder (Emoji/Character) */}
            <div className={`
              w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-inner
              ${isCurrent ? 'bg-blue-500/20 ring-1 ring-blue-500/30' : 'bg-white/5'}
            `}>
              {player.emoji}
            </div>

            {/* Info */}
            <div className="flex-1 flex flex-col justify-center gap-1">
              <div className="flex justify-between items-center pr-1">
                <span className={`text-[11px] font-black uppercase tracking-widest ${isCurrent ? 'text-white' : 'text-white/40'}`}>
                  {player.name}
                </span>
                <span className={`text-[10px] font-bold ${isCurrent ? 'text-blue-300' : 'text-white/20'}`}>
                  {player.position}
                </span>
              </div>
              
              {/* Discrete Progress Indicator */}
              <div className="h-[3px] w-full bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  className={`h-full ${PLAYER_DOT_COLOR[i]}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${Math.min(player.position, 100)}%` }}
                />
              </div>
            </div>

            {/* Status Dot */}
            <div className={`w-1.5 h-1.5 rounded-full ${PLAYER_DOT_COLOR[i]} shadow-lg shadow-current`} />
          </div>
        );
      })}
    </div>
  );
}
