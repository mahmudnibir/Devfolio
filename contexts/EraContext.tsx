import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useXRay } from './XRayContext';

export type DesignEra = 'pixel' | 'brutalist' | 'swiss' | 'blueprint';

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

interface EraContextType {
  era: DesignEra;
  setEra: (next: DesignEra) => void;
  cycleEra: () => void;
  clearEra: () => void;
}

const EraContext = createContext<EraContextType | undefined>(undefined);

export const EraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [era, setEraState] = useState<DesignEra>('pixel');
  const { enabled: xrayEnabled, viewMode: xrayViewMode, enable: enableXRay, disable: disableXRay } = useXRay();

  // Keep <html data-era="..."> synchronized cleanly; default lands on Pixel Art
  useEffect(() => {
    const root = document.documentElement;
    const isBlueprintActive = xrayEnabled && xrayViewMode === 'full';
    const effectiveEra: DesignEra = isBlueprintActive ? 'blueprint' : era;

    if (effectiveEra === 'blueprint') {
      root.removeAttribute('data-era');
    } else {
      root.setAttribute('data-era', effectiveEra);
    }

    return () => {
      root.removeAttribute('data-era');
    };
  }, [era, xrayEnabled, xrayViewMode]);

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
    <EraContext.Provider value={{ era: activeEra, setEra, cycleEra, clearEra }}>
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
