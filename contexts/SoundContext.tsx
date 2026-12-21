import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useEra } from './EraContext';
import { useXRay } from './XRayContext';
import { useLab } from './LabContext';

export type SoundKind = 'click' | 'switch' | 'unlock' | 'drop';

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  hint: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'blueprint',
    title: 'Blueprint Architect',
    desc: 'Entered X-Ray inspection mode.',
    hint: 'Press X or click X-Ray',
  },
  {
    id: 'era',
    title: 'Time Traveler',
    desc: 'Remixed the site into another design era.',
    hint: 'Switch Era in the dock',
  },
  {
    id: 'gravity',
    title: 'Zero-G Pilot',
    desc: 'Released the layout into real physics.',
    hint: 'Press G or click Gravity',
  },
  {
    id: 'terminal',
    title: 'Console Hacker',
    desc: 'Opened the interactive Dev Shell.',
    hint: 'Press ` or open Dev Shell',
  },
  {
    id: 'skill',
    title: 'Skill Scout',
    desc: 'Inspected a node in the Skill Tree.',
    hint: 'Click any skill in Skills',
  },
  {
    id: 'konami',
    title: 'Retro Legend',
    desc: 'Entered the classic Konami Code.',
    hint: '↑ ↑ ↓ ↓ ← → ← → B A',
  },
  {
    id: 'sheet',
    title: 'Guild Scholar',
    desc: 'Inspected the printable Character Sheet résumé.',
    hint: 'Open Character Sheet in Secret Lab',
  },
  {
    id: 'arcade',
    title: 'Cartridge Champion',
    desc: 'Cleared a stage or hit 250 pts in Stack Breaker.',
    hint: 'Play Stack Breaker in Secret Lab',
  },
];

interface SoundContextType {
  soundEnabled: boolean;
  toggleSound: () => void;
  play: (kind?: SoundKind) => void;
  unlocked: string[];
  recentToast: AchievementDef | null;
  dismissToast: () => void;
  unlock: (id: string) => void;
  konamiActive: boolean;
}

const SoundContext = createContext<SoundContextType | undefined>(undefined);

const STORAGE_KEY_UNLOCKED = 'nibir-portfolio-achievements-v1';
const KONAMI_SEQ = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];

export const SoundProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { era } = useEra();
  const { enabled: xrayEnabled } = useXRay();
  const { gravityActive, paletteOpen, paletteTab } = useLab();

  const [soundEnabled, setSoundEnabled] = useState(false);
  const [konamiActive, setKonamiActive] = useState(false);
  const [recentToast, setRecentToast] = useState<AchievementDef | null>(null);
  const [unlocked, setUnlocked] = useState<string[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_UNLOCKED);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const konamiIndexRef = useRef(0);
  const initialEraRef = useRef<string | null>(null);

  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtor =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const play = useCallback(
    (kind: SoundKind = 'click') => {
      if (!soundEnabled) return;
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const isPixel = era === 'pixel';
      const isBlueprint = era === 'blueprint';

      if (kind === 'unlock') {
        // Crisp 3-note retro victory arpeggio
        const notes = [523.25, 659.25, 783.99];
        osc.type = isPixel ? 'square' : 'triangle';
        gain.gain.setValueAtTime(0.045, now);
        notes.forEach((freq, i) => {
          osc.frequency.setValueAtTime(freq, now + i * 0.065);
        });
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
        osc.start(now);
        osc.stop(now + 0.29);
        return;
      }

      if (kind === 'drop') {
        osc.type = isPixel ? 'square' : 'sine';
        osc.frequency.setValueAtTime(280, now);
        osc.frequency.exponentialRampToValueAtTime(92, now + 0.14);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.17);
        return;
      }

      if (kind === 'switch') {
        osc.type = isPixel ? 'square' : isBlueprint ? 'sine' : 'triangle';
        osc.frequency.setValueAtTime(isBlueprint ? 640 : 420, now);
        osc.frequency.exponentialRampToValueAtTime(isBlueprint ? 880 : 540, now + 0.06);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.09);
        return;
      }

      // Default tactile click
      osc.type = isPixel ? 'square' : 'triangle';
      osc.frequency.setValueAtTime(isPixel ? 520 : 380, now);
      osc.frequency.exponentialRampToValueAtTime(isPixel ? 340 : 220, now + 0.035);
      gain.gain.setValueAtTime(0.032, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      osc.start(now);
      osc.stop(now + 0.05);
    },
    [soundEnabled, era, ensureAudioContext]
  );

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        const ctx = ensureAudioContext();
        if (ctx) {
          const now = ctx.currentTime;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'square';
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(660, now + 0.045);
          gain.gain.setValueAtTime(0.035, now);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.13);
        }
      }
      return next;
    });
  }, [ensureAudioContext]);

  const dismissToast = useCallback(() => {
    setRecentToast(null);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const unlock = useCallback(
    (id: string) => {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (!def) return;
      setUnlocked((prev) => {
        if (prev.includes(id)) return prev;
        const next = [...prev, id];
        try {
          window.localStorage.setItem(STORAGE_KEY_UNLOCKED, JSON.stringify(next));
        } catch {
          // Ignore storage quota / privacy mode errors
        }
        setRecentToast(def);
        if (toastTimerRef.current !== null) {
          window.clearTimeout(toastTimerRef.current);
        }
        toastTimerRef.current = window.setTimeout(() => {
          setRecentToast(null);
          toastTimerRef.current = null;
        }, 3200);
        play('unlock');
        return next;
      });
    },
    [play]
  );

  // Automatic unlocks + subtle sound cues on major mode transitions
  useEffect(() => {
    if (xrayEnabled) {
      unlock('blueprint');
      play('switch');
    }
  }, [xrayEnabled, unlock, play]);

  useEffect(() => {
    if (initialEraRef.current === null) {
      initialEraRef.current = era;
      return;
    }
    if (era !== initialEraRef.current) {
      unlock('era');
      play('switch');
    }
  }, [era, unlock, play]);

  useEffect(() => {
    if (gravityActive) {
      unlock('gravity');
      play('drop');
    }
  }, [gravityActive, unlock, play]);

  useEffect(() => {
    if (paletteOpen && paletteTab === 'terminal') {
      unlock('terminal');
      play('click');
    }
  }, [paletteOpen, paletteTab, unlock, play]);

  // Global Konami Code listener
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const expected = KONAMI_SEQ[konamiIndexRef.current];
      const matches = e.key === expected || e.key.toLowerCase() === expected;
      if (matches) {
        konamiIndexRef.current += 1;
        if (konamiIndexRef.current === KONAMI_SEQ.length) {
          konamiIndexRef.current = 0;
          setKonamiActive(true);
          unlock('konami');
        }
      } else {
        konamiIndexRef.current = e.key === KONAMI_SEQ[0] ? 1 : 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unlock]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  return (
    <SoundContext.Provider
      value={{
        soundEnabled,
        toggleSound,
        play,
        unlocked,
        recentToast,
        dismissToast,
        unlock,
        konamiActive,
      }}
    >
      {children}
    </SoundContext.Provider>
  );
};

export const useSound = (): SoundContextType => {
  const context = useContext(SoundContext);
  if (!context) {
    throw new Error('useSound must be used within a SoundProvider');
  }
  return context;
};
