import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useXRay } from './XRayContext';

export type DesignEra = 'pixel' | 'brutalist' | 'swiss' | 'blueprint';
export type TimeOfDay = 'day' | 'sunset' | 'night';
export type TimePreference = 'auto' | TimeOfDay;

export interface EraMeta {
  id: DesignEra;
  label: string;
  shortDesc: string;
  swatchBg: string;
  swatchInk: string;
  swatchAccent: string;
}

export const DESIGN_ERAS: EraMeta[] = [
  {
    id: 'pixel',
    label: 'Pixel Art',
    shortDesc: 'Cozy 16-bit RPG craft',
    swatchBg: '#F2EAD8',
    swatchInk: '#1F1B2E',
    swatchAccent: '#D97706',
  },
  {
    id: 'brutalist',
    label: 'Brutalist',
    shortDesc: 'Hard ink & acid highlight',
    swatchBg: '#FFFFFF',
    swatchInk: '#111111',
    swatchAccent: '#EAB308',
  },
  {
    id: 'swiss',
    label: 'Swiss Grid',
    shortDesc: 'International poster style',
    swatchBg: '#F4F3EF',
    swatchInk: '#111111',
    swatchAccent: '#DC2626',
  },
  {
    id: 'blueprint',
    label: 'Blueprint',
    shortDesc: 'Engineering X-Ray view',
    swatchBg: '#0B1420',
    swatchInk: '#E8F1FB',
    swatchAccent: '#60A5FA',
  },
];

function detectLocalTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  if (hour >= 6 && hour < 17) return 'day';
  if ((hour >= 17 && hour < 20) || (hour >= 5 && hour < 6)) return 'sunset';
  return 'night';
}

const TIME_PREF_KEY = 'nibir-time-pref-v1';

interface EraContextType {
  era: DesignEra;
  setEra: (next: DesignEra) => void;
  cycleEra: () => void;
  clearEra: () => void;
  timeOfDay: TimeOfDay;
  timePref: TimePreference;
  setTimePref: (pref: TimePreference) => void;
}

const EraContext = createContext<EraContextType | undefined>(undefined);

export const EraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [era, setEraState] = useState<DesignEra>('pixel');
  const [timePref, setTimePrefState] = useState<TimePreference>('auto');
  const [autoTime, setAutoTime] = useState<TimeOfDay>('day');
  const { enabled: xrayEnabled, viewMode: xrayViewMode, enable: enableXRay, disable: disableXRay } = useXRay();

  // Load saved time preference & check visitor local clock once per minute
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(TIME_PREF_KEY) as TimePreference | null;
      if (saved === 'auto' || saved === 'day' || saved === 'sunset' || saved === 'night') {
        setTimePrefState(saved);
      }
    } catch {
      // ignore storage errors
    }

    const syncClock = () => setAutoTime(detectLocalTimeOfDay());
    syncClock();
    const timer = window.setInterval(syncClock, 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const setTimePref = useCallback((pref: TimePreference) => {
    setTimePrefState(pref);
    try {
      window.localStorage.setItem(TIME_PREF_KEY, pref);
    } catch {
      // ignore storage errors
    }
  }, []);

  const timeOfDay: TimeOfDay = timePref === 'auto' ? autoTime : timePref;

  // Keep <html data-era="..."> and <html data-time="..."> synchronized cleanly
  useEffect(() => {
    const root = document.documentElement;
    const isBlueprintActive = xrayEnabled && xrayViewMode === 'full';
    const effectiveEra: DesignEra = isBlueprintActive ? 'blueprint' : era;

    if (effectiveEra === 'blueprint') {
      root.removeAttribute('data-era');
    } else {
      root.setAttribute('data-era', effectiveEra);
    }

    root.setAttribute('data-time', timeOfDay);

    return () => {
      root.removeAttribute('data-era');
      root.removeAttribute('data-time');
    };
  }, [era, xrayEnabled, xrayViewMode, timeOfDay]);

  const setEra = useCallback(
    (next: DesignEra) => {
      if (next === 'blueprint') {
        enableXRay('full');
        return;
      }
      setEraState(next);
      if (xrayEnabled && xrayViewMode === 'full') {
        disableXRay();
      }
    },
    [enableXRay, disableXRay, xrayEnabled, xrayViewMode]
  );

  const cycleEra = useCallback(() => {
    const active: DesignEra = xrayEnabled && xrayViewMode === 'full' ? 'blueprint' : era;
    const idx = DESIGN_ERAS.findIndex((e) => e.id === active);
    const next = DESIGN_ERAS[(idx + 1) % DESIGN_ERAS.length].id;
    setEra(next);
  }, [era, xrayEnabled, xrayViewMode, setEra]);

  const clearEra = useCallback(() => {
    setEraState('pixel');
    if (xrayEnabled && xrayViewMode === 'full') {
      disableXRay();
    }
  }, [xrayEnabled, xrayViewMode, disableXRay]);

  const activeEra: DesignEra = xrayEnabled && xrayViewMode === 'full' ? 'blueprint' : era;

  return (
    <EraContext.Provider
      value={{
        era: activeEra,
        setEra,
        cycleEra,
        clearEra,
        timeOfDay,
        timePref,
        setTimePref,
      }}
    >
      {children}
    </EraContext.Provider>
  );
};

export const useEra = (): EraContextType => {
  const context = useContext(EraContext);
  if (!context) {
    throw new Error('useEra must be used within an EraProvider');
  }
  return context;
};
