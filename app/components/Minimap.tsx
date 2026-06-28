'use client';

import { BOARD_EVENTS } from '../data/board';
import { useGameStore } from '../store/gameStore';

function buildMiniGrid(): number[][] {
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

const MINI_GRID = buildMiniGrid();

const PLAYER_MINI_COLORS = ['bg-yellow-400', 'bg-cyan-400', 'bg-pink-400', 'bg-green-400'];

export default function Minimap() {
  const players = useGameStore(s => s.players);
  const currentPlayerIndex = useGameStore(s => s.currentPlayerIndex);

  if (players.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-end">
        <h3 className="text-[10px] uppercase tracking-[0.3em] font-bold text-white/40">Radar</h3>
        <div className="flex gap-1.5 items-center">
            {players.map((p, i) => (
               <div key={p.id} className={`w-1 h-1 rounded-full ${PLAYER_MINI_COLORS[i]} ${i === currentPlayerIndex ? 'animate-ping' : ''}`} />
            ))}
        </div>
      </div>

      <div className="grid grid-cols-10 gap-[1px] p-2 bg-black/40 rounded-xl border border-white/5">
        {MINI_GRID.map((row) =>
          row.map((sq) => {
            const event = BOARD_EVENTS[sq];
            const isLadder = event?.type === 'ladder';
            const isSnake = event?.type === 'snake';
            const playersHere = players.filter(p => p.position === sq && sq > 0);
            const isCurrentHere = playersHere.some(p => p.id === currentPlayerIndex);

            // Determine color
            let bg = 'bg-white/5';
            if (isLadder) bg = 'bg-cyan-500/20';
            if (isSnake) bg = 'bg-pink-500/20';
            if (playersHere.length > 0) {
              bg = isCurrentHere ? 'bg-white' : 'bg-white/40';
            }

            return (
              <div
                key={sq}
                className={`aspect-square rounded-[1px] transition-colors duration-500 ${bg} ${isCurrentHere ? 'shadow-[0_0_5px_white]' : ''}`}
              />
            );
          })
        )}
      </div>
    </div>
  );
}
