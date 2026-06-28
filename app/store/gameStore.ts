'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { BOARD_EVENTS, BoardEvent } from '../data/board';

export type GamePhase =
  | 'setup'     // start screen / lobby
  | 'idle'      // waiting to roll (current player's turn)
  | 'rolling'   // dice animation
  | 'moving'    // pawn animation
  | 'question'  // question popup shown
  | 'result'    // showing answer result
  | 'event_anim'// wormhole/snake special animation event
  | 'win';      // a player reached 100

export interface Player {
  id: number;
  name: string;
  color: string;        // tailwind color token e.g. 'yellow', 'cyan', 'pink', 'green'
  emoji: string;        // pawn emoji
  position: number;
  score: number;
  totalQuestions: number;
  moveHistory: number[];
}

export const PLAYER_PRESETS: Omit<Player, 'id' | 'position' | 'score' | 'totalQuestions' | 'moveHistory'>[] = [
  { name: 'Player 1', color: 'yellow',  emoji: '🚀' },
  { name: 'Player 2', color: 'cyan',    emoji: '🛸' },
  { name: 'Player 3', color: 'pink',    emoji: '⭐' },
  { name: 'Player 4', color: 'green',   emoji: '🌙' },
];

export interface GameState {
  players: Player[];
  numPlayers: number;
  currentPlayerIndex: number;
  diceValue: number;
  phase: GamePhase;
  pendingEvent: BoardEvent | null;
  pendingDest: number;
  answerResult: 'correct' | 'incorrect' | null;
  winnerIndex: number | null;
  theme: 'dark' | 'light';
  soundTrigger: { effect: string; id: number } | null;
  floatingText: { text: string; type: 'move' | 'wormhole' | 'trap'; id: number } | null;
  trapPhase: 'none' | 'suction' | 'release';
  animatingPlayerId: number | null;
  // Audio settings
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0.0 – 1.0
  sfxVolume: number;   // 0.0 – 1.0
}

export interface GameActions {
  startGame: (numPlayers: number, playerNames: string[]) => void;
  rollDice: () => void;
  executeStepMovement: (startPos: number, endPos: number) => Promise<void>;
  executeEventAnimation: () => Promise<void>;
  finishMoving: () => void;
  answerQuestion: (choice: 'A' | 'B' | 'C' | 'D') => void;
  dismissResult: () => void;
  resetGame: () => void;
  setTheme: (t: 'dark' | 'light') => void;
  setMusicEnabled: (b: boolean) => void;
  setSFXEnabled: (b: boolean) => void;
  setMusicVolume: (v: number) => void;
  setSFXVolume: (v: number) => void;
}

const initialState: GameState = {
  players: [],
  numPlayers: 2,
  currentPlayerIndex: 0,
  diceValue: 1,
  phase: 'setup',
  pendingEvent: null,
  pendingDest: 0,
  answerResult: null,
  winnerIndex: null,
  theme: 'dark',
  soundTrigger: null,
  floatingText: null,
  trapPhase: 'none',
  animatingPlayerId: null,
  musicEnabled: true,
  sfxEnabled: true,
  musicVolume: 0.25,
  sfxVolume: 0.5,
};

export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      startGame: (numPlayers, playerNames) => {
        const players: Player[] = Array.from({ length: numPlayers }, (_, i) => ({
          id: i,
          name: playerNames[i] || PLAYER_PRESETS[i].name,
          color: PLAYER_PRESETS[i].color,
          emoji: PLAYER_PRESETS[i].emoji,
          position: 0,
          score: 0,
          totalQuestions: 0,
          moveHistory: [],
        }));
        set({ players, numPlayers, phase: 'idle', currentPlayerIndex: 0, winnerIndex: null, diceValue: 1, soundTrigger: null, floatingText: null });
      },

      rollDice: () => {
        const { phase } = get();
        if (phase !== 'idle') return;
        const value = Math.floor(Math.random() * 6) + 1;
        set({ diceValue: value, phase: 'rolling' });

        setTimeout(() => {
          const { players, currentPlayerIndex } = get();
          const current = players[currentPlayerIndex];
          let next = current.position + value;
          if (next >= 100) next = 100;
          set({ phase: 'moving', pendingDest: next, floatingText: { text: `+${value}`, type: 'move', id: Date.now() } });
          get().executeStepMovement(current.position, next);
        }, 800);
      },

      executeStepMovement: async (startPos, endPos) => {
        for (let i = startPos + 1; i <= endPos; i++) {
          await new Promise(r => setTimeout(r, 300));
          const { players, currentPlayerIndex } = get();
          const updatedPlayers = [...players];
          updatedPlayers[currentPlayerIndex] = { 
             ...updatedPlayers[currentPlayerIndex], 
             position: i, 
             moveHistory: [...updatedPlayers[currentPlayerIndex].moveHistory, i]
          };
          set({ 
            players: updatedPlayers, 
            soundTrigger: { effect: 'step', id: Date.now() }
          });
        }
        await new Promise(r => setTimeout(r, 300));
        get().finishMoving();
      },

      executeEventAnimation: async () => {
        const { players, currentPlayerIndex, pendingEvent, answerResult } = get();
        if (!pendingEvent) return;
        
        const correct = answerResult === 'correct';
        const isWormhole = pendingEvent.type === 'ladder';
        const isTrap = pendingEvent.type === 'snake';
        const effectName = isWormhole ? 'ladder' : 'snake';
        const floatMsg = isWormhole ? 'Wormhole Activated!' : 'Energy Trap!';
        
        set({ 
           soundTrigger: { effect: effectName, id: Date.now() },
           floatingText: { text: floatMsg, type: isWormhole ? 'wormhole' : 'trap', id: Date.now() }
        });

        if (isTrap && !correct) {
          set({ trapPhase: 'suction', animatingPlayerId: currentPlayerIndex });
          await new Promise(r => setTimeout(r, 800)); // suction duration
          set({ soundTrigger: { effect: 'fall', id: Date.now() } });
        }
        
        await new Promise(r => setTimeout(r, 100)); // allow states to apply
        
        const current = players[currentPlayerIndex];
        let newPosition = current.position;
        if (isWormhole) {
          newPosition = correct ? pendingEvent.to : current.position;
        } else if (isTrap) {
          newPosition = correct ? current.position : pendingEvent.to;
        }

        const updatedPlayers = [...players];
        updatedPlayers[currentPlayerIndex] = { 
           ...updatedPlayers[currentPlayerIndex], 
           position: newPosition,
           moveHistory: [...updatedPlayers[currentPlayerIndex].moveHistory, newPosition]
        };
        
        if (isTrap && !correct) {
          set({ players: updatedPlayers, trapPhase: 'release' });
          await new Promise(r => setTimeout(r, 800)); // release duration
          set({ trapPhase: 'none', animatingPlayerId: null });
        } else {
          set({ players: updatedPlayers });
          await new Promise(r => setTimeout(r, 1500)); // duration of animation
        }
        
        const { numPlayers } = get();
        if (newPosition === 100) {
           set({ phase: 'win', winnerIndex: currentPlayerIndex, pendingEvent: null, answerResult: null, floatingText: null });
        } else {
           set({ phase: 'idle', pendingEvent: null, answerResult: null, currentPlayerIndex: (currentPlayerIndex + 1) % numPlayers, floatingText: null });
        }
      },

      finishMoving: () => {
        const { pendingDest, currentPlayerIndex } = get();
        if (pendingDest === 100) {
          set({ phase: 'win', winnerIndex: currentPlayerIndex });
          return;
        }

        const event = BOARD_EVENTS[pendingDest];
        if (event) {
          set({ pendingEvent: event, phase: 'question' });
        } else {
          const { numPlayers } = get();
          set({ phase: 'idle', pendingEvent: null, currentPlayerIndex: (currentPlayerIndex + 1) % numPlayers, floatingText: null });
        }
      },

      answerQuestion: (choice) => {
        const { pendingEvent, players, currentPlayerIndex } = get();
        if (!pendingEvent) return;

        const { QUESTIONS } = require('../data/questions');
        const question = QUESTIONS[pendingEvent.questionId];
        const correct = question.answer === choice;

        const updatedPlayers = players.map((p, i) =>
          i === currentPlayerIndex
            ? { ...p, score: p.score + (correct ? 1 : 0), totalQuestions: p.totalQuestions + 1 }
            : p
        );

        set({
          players: updatedPlayers,
          answerResult: correct ? 'correct' : 'incorrect',
          phase: 'result',
        });
      },

      dismissResult: () => {
        const { players, currentPlayerIndex, numPlayers, pendingEvent, answerResult } = get();
        const current = players[currentPlayerIndex];

        let willAnimate = false;
        if (pendingEvent) {
           const correct = answerResult === 'correct';
           if (pendingEvent.type === 'ladder' && correct) willAnimate = true;
           if (pendingEvent.type === 'snake' && !correct) willAnimate = true;
        }

        if (willAnimate) {
           set({ phase: 'event_anim' });
           get().executeEventAnimation();
        } else {
           if (current.position === 100) {
             set({ phase: 'win', winnerIndex: currentPlayerIndex, pendingEvent: null, answerResult: null, floatingText: null });
           } else {
             set({
               phase: 'idle',
               pendingEvent: null,
               answerResult: null,
               currentPlayerIndex: (currentPlayerIndex + 1) % numPlayers,
               floatingText: null
             });
           }
        }
      },

      resetGame: () => {
        const { theme, musicEnabled, sfxEnabled, musicVolume, sfxVolume } = get();
        set({ ...initialState, theme, musicEnabled, sfxEnabled, musicVolume, sfxVolume });
      },

      setTheme: (theme) => set({ theme }),

      setMusicEnabled: (musicEnabled) => set({ musicEnabled }),
      setSFXEnabled: (sfxEnabled) => set({ sfxEnabled }),
      setMusicVolume: (musicVolume) => set({ musicVolume }),
      setSFXVolume: (sfxVolume) => set({ sfxVolume }),
    }),
    {
      name: 'quantum-snake-ladder-game',
      partialize: (state) => ({
        players: state.players,
        numPlayers: state.numPlayers,
        currentPlayerIndex: state.currentPlayerIndex,
        phase: state.phase,
        theme: state.theme,
        winnerIndex: state.winnerIndex,
        diceValue: state.diceValue,
        musicEnabled: state.musicEnabled,
        sfxEnabled: state.sfxEnabled,
        musicVolume: state.musicVolume,
        sfxVolume: state.sfxVolume,
      }),
    }
  )
);
