import { useRef, useCallback, useEffect } from 'react';
import { useUserStore } from '@/store/useUserStore';

type SoundType = 'keypress' | 'error' | 'complete' | 'countdown' | 'raceStart' | 'raceFinish';

const SOUND_URLS: Record<SoundType, string> = {
  keypress: '/assets/sounds/keypress.mp3',
  error: '/assets/sounds/error.mp3',
  complete: '/assets/sounds/complete.mp3',
  countdown: '/assets/sounds/countdown.mp3',
  raceStart: '/assets/sounds/race-start.mp3',
  raceFinish: '/assets/sounds/race-finish.mp3',
};

export function useSound() {
  const audioCache = useRef<Map<SoundType, HTMLAudioElement>>(new Map());
  const { settings } = useUserStore();

  // Preload sounds
  useEffect(() => {
    if (!settings.soundEnabled) return;

    Object.entries(SOUND_URLS).forEach(([type, url]) => {
      const audio = new Audio(url);
      audio.preload = 'auto';
      audio.volume = settings.soundVolume;
      audioCache.current.set(type as SoundType, audio);
    });

    return () => {
      audioCache.current.forEach((audio) => {
        audio.pause();
        audio.src = '';
      });
      audioCache.current.clear();
    };
  }, [settings.soundEnabled]);

  // Update volume when settings change
  useEffect(() => {
    audioCache.current.forEach((audio) => {
      audio.volume = settings.soundVolume;
    });
  }, [settings.soundVolume]);

  const play = useCallback(
    (type: SoundType) => {
      if (!settings.soundEnabled) return;

      let audio = audioCache.current.get(type);
      
      if (!audio) {
        // Fallback: create audio on demand
        audio = new Audio(SOUND_URLS[type]);
        audio.volume = settings.soundVolume;
        audioCache.current.set(type, audio);
      }

      // Clone and play to allow overlapping sounds
      const clone = audio.cloneNode() as HTMLAudioElement;
      clone.volume = settings.soundVolume;
      clone.play().catch(() => {
        // Ignore autoplay errors
      });
    },
    [settings.soundEnabled, settings.soundVolume]
  );

  const playKeypress = useCallback(() => play('keypress'), [play]);
  const playError = useCallback(() => play('error'), [play]);
  const playComplete = useCallback(() => play('complete'), [play]);
  const playCountdown = useCallback(() => play('countdown'), [play]);
  const playRaceStart = useCallback(() => play('raceStart'), [play]);
  const playRaceFinish = useCallback(() => play('raceFinish'), [play]);

  return {
    play,
    playKeypress,
    playError,
    playComplete,
    playCountdown,
    playRaceStart,
    playRaceFinish,
  };
}

export default useSound;
