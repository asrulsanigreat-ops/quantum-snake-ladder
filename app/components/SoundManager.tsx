'use client';

import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore';
import {
  startBGM,
  stopBGM,
  playSFX,
  setBGMIntensity,
  setMusicVolume,
  setSFXVolume,
  setMusicEnabled as engineSetMusic,
  setSFXEnabled as engineSetSFX,
  audioSettings,
  resumeAudioContext,
} from '../hooks/useAudioEngine';

export default function SoundManager() {
  const phase          = useGameStore(s => s.phase);
  const soundTrigger   = useGameStore(s => s.soundTrigger);
  const players        = useGameStore(s => s.players);
  const currentIdx     = useGameStore(s => s.currentPlayerIndex);
  const musicEnabled   = useGameStore(s => s.musicEnabled);
  const sfxEnabled     = useGameStore(s => s.sfxEnabled);
  const musicVolume    = useGameStore(s => s.musicVolume);
  const sfxVolume      = useGameStore(s => s.sfxVolume);

  const bgmStarted = useRef(false);
  const prevPhase  = useRef(phase);

  // ── Sync store settings → engine on every change ─────────────────────────
  useEffect(() => {
    setMusicVolume(musicVolume);
  }, [musicVolume]);

  useEffect(() => {
    setSFXVolume(sfxVolume);
  }, [sfxVolume]);

  useEffect(() => {
    engineSetMusic(musicEnabled);
    audioSettings.musicEnabled = musicEnabled;
  }, [musicEnabled]);

  useEffect(() => {
    engineSetSFX(sfxEnabled);
    audioSettings.sfxEnabled = sfxEnabled;
  }, [sfxEnabled]);

  // ── Start BGM after first user interaction (autoplay policy) ─────────────
  useEffect(() => {
    const handleInteraction = () => {
      if (!bgmStarted.current) {
        bgmStarted.current = true;
        resumeAudioContext();
        if (musicEnabled) startBGM();
      }
    };
    window.addEventListener('click', handleInteraction, { once: true });
    window.addEventListener('keydown', handleInteraction, { once: true });
    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [musicEnabled]);

  // ── Fade out BGM when game ends ───────────────────────────────────────────
  useEffect(() => {
    if (phase === 'win' && prevPhase.current !== 'win') {
      stopBGM(2.0);
      bgmStarted.current = false;
    }
    if (phase === 'setup' && prevPhase.current !== 'setup') {
      stopBGM(1.0);
      bgmStarted.current = false;
    }
    prevPhase.current = phase;
  }, [phase]);

  // ── Dynamic BGM intensity based on phase & position ───────────────────────
  useEffect(() => {
    const currentPlayer = players[currentIdx];
    const pos = currentPlayer?.position ?? 0;

    if (phase === 'rolling') {
      setBGMIntensity('tense');
    } else if (pos >= 85) {
      setBGMIntensity('excited');
    } else {
      setBGMIntensity('calm');
    }
  }, [phase, players, currentIdx]);

  // ── Phase-based SFX ───────────────────────────────────────────────────────
  useEffect(() => {
    if (phase === 'rolling') playSFX('roll');
    if (phase === 'win')     playSFX('win');
  }, [phase]);

  // ── Event-based SFX (ladder, snake, step) ─────────────────────────────────
  useEffect(() => {
    if (!soundTrigger) return;
    const { effect } = soundTrigger;
    if (effect === 'step')   playSFX('step');
    if (effect === 'ladder') playSFX('ladder');
    if (effect === 'snake')  playSFX('snake');
    if (effect === 'land')   playSFX('land');
  }, [soundTrigger]);

  return null;
}
