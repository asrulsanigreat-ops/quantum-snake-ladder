'use client';

import { useGameStore } from '../store/gameStore';

export default function DevTools() {
  const setPos = (pos: number) => {
    const players = useGameStore.getState().players;
    if (players.length === 0) return;
    const currentIndex = useGameStore.getState().currentPlayerIndex;
    const updated = players.map((p, i) => i === currentIndex ? { ...p, position: pos } : p);
    useGameStore.setState({ players: updated, phase: 'idle' });
  };

  return (
    <div className="fixed bottom-2 right-2 flex gap-2 opacity-10 hover:opacity-100 transition-opacity bg-black/50 p-2 rounded z-50">
      <button onClick={() => setPos(98)} className="text-[10px] text-white">→ 98</button>
      <button onClick={() => setPos(28)} className="text-[10px] text-cyan-400">→ Wormhole (28)</button>
      <button onClick={() => setPos(95)} className="text-[10px] text-red-400">→ Trap (95)</button>
    </div>
  );
}
