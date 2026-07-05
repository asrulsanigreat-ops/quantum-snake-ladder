'use client';

import { useGameStore } from '../store/gameStore';
import { playSFX } from '../hooks/useAudioEngine';
import { useTranslation } from '../i18n/useTranslation';

export default function AudioControls() {
  const musicEnabled  = useGameStore(s => s.musicEnabled);
  const sfxEnabled    = useGameStore(s => s.sfxEnabled);
  const musicVolume   = useGameStore(s => s.musicVolume);
  const sfxVolume     = useGameStore(s => s.sfxVolume);
  const setMusic      = useGameStore(s => s.setMusicEnabled);
  const setSFX        = useGameStore(s => s.setSFXEnabled);
  const setMusicVol   = useGameStore(s => s.setMusicVolume);
  const setSFXVol     = useGameStore(s => s.setSFXVolume);
  const { t } = useTranslation();

  const handleMusicToggle = () => {
    playSFX('click');
    setMusic(!musicEnabled);
  };

  const handleSFXToggle = () => {
    setSFX(!sfxEnabled);
    if (!sfxEnabled) playSFX('click'); // play click when turning ON
  };

  const handleMusicVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMusicVol(parseFloat(e.target.value));
  };

  const handleSFXVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSFXVol(parseFloat(e.target.value));
  };

  return (
    <div className="relative z-10 flex flex-col gap-3 pt-4 border-t border-white/5">
      {/* Header */}
      <h3 className="text-[11px] uppercase tracking-[0.2em] font-bold text-white/40 mb-1 text-center">
        {t('audio.header')}
      </h3>

      {/* Toggle Buttons Row */}
      <div className="flex gap-2">
        {/* Music toggle */}
        <button
          onClick={handleMusicToggle}
          onMouseEnter={() => playSFX('hover')}
          title={musicEnabled ? t('audio.musicOn') : t('audio.musicOff')}
          className={`
            flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[10px] font-bold uppercase tracking-widest
            transition-all duration-300 cursor-pointer
            ${musicEnabled
              ? 'bg-purple-600/20 border-purple-500/50 text-purple-300 shadow-[0_0_12px_rgba(168,85,247,0.35)]'
              : 'bg-white/5 border-white/10 text-white/25 shadow-none'
            }
          `}
        >
          <span className="text-base">{musicEnabled ? '🎵' : '🔇'}</span>
          <span>{t('audio.music')}</span>
        </button>

        {/* SFX toggle */}
        <button
          onClick={handleSFXToggle}
          onMouseEnter={() => playSFX('hover')}
          title={sfxEnabled ? t('audio.sfxOn') : t('audio.sfxOff')}
          className={`
            flex-1 flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-[10px] font-bold uppercase tracking-widest
            transition-all duration-300 cursor-pointer
            ${sfxEnabled
              ? 'bg-cyan-600/20 border-cyan-500/50 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.35)]'
              : 'bg-white/5 border-white/10 text-white/25 shadow-none'
            }
          `}
        >
          <span className="text-base">{sfxEnabled ? '🔊' : '🔈'}</span>
          <span>{t('audio.sfx')}</span>
        </button>
      </div>

      {/* Volume Sliders */}
      <div className="flex flex-col gap-3">
        {/* Music Volume */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-widest text-purple-400/80 font-bold">{t('audio.musicVol')}</span>
            <span className="text-[10px] font-mono text-purple-400/80">{Math.round(musicVolume * 100)}%</span>
          </div>
          <div className="relative group">
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] rounded-full bg-purple-500 pointer-events-none transition-all duration-100"
              style={{ width: `${musicVolume * 100}%` }}
            />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={musicVolume}
              onChange={handleMusicVolumeChange}
              onMouseEnter={() => playSFX('hover')}
              className="w-full h-[3px] rounded-full appearance-none cursor-pointer bg-white/10
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-4
                [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-purple-400
                [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(168,85,247,0.7)]
                [&::-webkit-slider-thumb]:border-2
                [&::-webkit-slider-thumb]:border-white/20
                [&::-webkit-slider-thumb]:transition-transform
                [&::-webkit-slider-thumb]:duration-100
                [&::-webkit-slider-thumb]:hover:scale-125
              "
            />
          </div>
        </div>

        {/* SFX Volume */}
        <div className="flex flex-col gap-1">
          <div className="flex justify-between items-center">
            <span className="text-[10px] uppercase tracking-widest text-cyan-400/80 font-bold">{t('audio.sfxVol')}</span>
            <span className="text-[10px] font-mono text-cyan-400/80">{Math.round(sfxVolume * 100)}%</span>
          </div>
          <div className="relative group">
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-[3px] rounded-full bg-cyan-400 pointer-events-none transition-all duration-100"
              style={{ width: `${sfxVolume * 100}%` }}
            />
            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={sfxVolume}
              onChange={handleSFXVolumeChange}
              onMouseEnter={() => playSFX('hover')}
              className="w-full h-[3px] rounded-full appearance-none cursor-pointer bg-white/10
                [&::-webkit-slider-thumb]:appearance-none
                [&::-webkit-slider-thumb]:w-4
                [&::-webkit-slider-thumb]:h-4
                [&::-webkit-slider-thumb]:rounded-full
                [&::-webkit-slider-thumb]:bg-cyan-400
                [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(6,182,212,0.7)]
                [&::-webkit-slider-thumb]:border-2
                [&::-webkit-slider-thumb]:border-white/20
                [&::-webkit-slider-thumb]:transition-transform
                [&::-webkit-slider-thumb]:duration-100
                [&::-webkit-slider-thumb]:hover:scale-125
              "
            />
          </div>
        </div>
      </div>
    </div>
  );
}
