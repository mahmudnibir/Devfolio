import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { isAdminPath } from '../utils/router';

export type GravityMode = 'normal' | 'zero' | 'invert';
export type PaletteTab = 'palette' | 'terminal';

interface LabContextType {
  gravityActive: boolean;
  gravityMode: GravityMode;
  shakeTick: number;
  paletteOpen: boolean;
  paletteTab: PaletteTab;
  labMenuOpen: boolean;
  labDiscovered: boolean;
  characterSheetOpen: boolean;
  arcadeOpen: boolean;
  startGravity: (mode?: GravityMode) => void;
  stopGravity: () => void;
  toggleGravity: () => void;
  setGravityMode: (mode: GravityMode) => void;
  triggerShake: () => void;
  openPalette: (tab?: PaletteTab) => void;
  closePalette: () => void;
  setPaletteTab: (tab: PaletteTab) => void;
  openLabMenu: () => void;
  closeLabMenu: () => void;
  toggleLabMenu: () => void;
  openCharacterSheet: () => void;
  closeCharacterSheet: () => void;
  openArcade: () => void;
  closeArcade: () => void;
}

const DISCOVERED_KEY = 'nibir-lab-discovered-v1';
const LabContext = createContext<LabContextType | undefined>(undefined);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [gravityActive, setGravityActive] = useState(false);
  const [gravityMode, setGravityModeState] = useState<GravityMode>('normal');
  const [shakeTick, setShakeTick] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteTab, setPaletteTab] = useState<PaletteTab>('palette');
  const [labMenuOpen, setLabMenuOpen] = useState(false);
  const [labDiscovered, setLabDiscovered] = useState(true);
  const [characterSheetOpen, setCharacterSheetOpen] = useState(false);
  const [arcadeOpen, setArcadeOpen] = useState(false);

  useEffect(() => {
    try {
      setLabDiscovered(window.localStorage.getItem(DISCOVERED_KEY) === '1');
    } catch {
      setLabDiscovered(false);
    }
  }, []);

  const markDiscovered = useCallback(() => {
    setLabDiscovered(true);
    try {
      window.localStorage.setItem(DISCOVERED_KEY, '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const openLabMenu = useCallback(() => {
    markDiscovered();
    setPaletteOpen(false);
    setCharacterSheetOpen(false);
    setArcadeOpen(false);
    setLabMenuOpen(true);
  }, [markDiscovered]);

  const closeLabMenu = useCallback(() => {
    setLabMenuOpen(false);
  }, []);

  const toggleLabMenu = useCallback(() => {
    setLabMenuOpen((prev) => {
      if (!prev) {
        markDiscovered();
        setPaletteOpen(false);
        setCharacterSheetOpen(false);
        setArcadeOpen(false);
      }
      return !prev;
    });
  }, [markDiscovered]);

  const openCharacterSheet = useCallback(() => {
    markDiscovered();
    setLabMenuOpen(false);
    setPaletteOpen(false);
    setArcadeOpen(false);
    setCharacterSheetOpen(true);
  }, [markDiscovered]);

  const closeCharacterSheet = useCallback(() => {
    setCharacterSheetOpen(false);
  }, []);

  const openArcade = useCallback(() => {
    markDiscovered();
    setLabMenuOpen(false);
    setPaletteOpen(false);
    setCharacterSheetOpen(false);
    setArcadeOpen(true);
  }, [markDiscovered]);

  const closeArcade = useCallback(() => {
    setArcadeOpen(false);
  }, []);

  const startGravity = useCallback((mode?: GravityMode) => {
    if (mode) setGravityModeState(mode);
    setPaletteOpen(false);
    setLabMenuOpen(false);
    setCharacterSheetOpen(false);
    setArcadeOpen(false);
    setGravityActive(true);
  }, []);

  const stopGravity = useCallback(() => {
    setGravityActive(false);
    setGravityModeState('normal');
  }, []);

  const toggleGravity = useCallback(() => {
    setGravityActive((prev) => {
      if (prev) {
        setGravityModeState('normal');
        return false;
      }
      setPaletteOpen(false);
      setLabMenuOpen(false);
      setCharacterSheetOpen(false);
      setArcadeOpen(false);
      return true;
    });
  }, []);

  const setGravityMode = useCallback((mode: GravityMode) => {
    setGravityModeState(mode);
    setLabMenuOpen(false);
    setGravityActive(true);
  }, []);

  const triggerShake = useCallback(() => {
    setShakeTick((n) => n + 1);
  }, []);

  const openPalette = useCallback((tab: PaletteTab = 'palette') => {
    setLabMenuOpen(false);
    setCharacterSheetOpen(false);
    setArcadeOpen(false);
    setPaletteTab(tab);
    setPaletteOpen(true);
  }, []);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
  }, []);

  // Global shortcuts: Cmd/Ctrl+K (Palette), ` (Terminal), ? (Secret Lab), G (Gravity), Esc (Close)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isAdminPath()) return;

      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setLabMenuOpen(false);
        setCharacterSheetOpen(false);
        setArcadeOpen(false);
        setPaletteOpen((prev) => {
          if (!prev) setPaletteTab('palette');
          return !prev;
        });
        return;
      }

      if (e.key === 'Escape') {
        if (arcadeOpen) {
          e.preventDefault();
          setArcadeOpen(false);
          return;
        }
        if (characterSheetOpen) {
          e.preventDefault();
          setCharacterSheetOpen(false);
          return;
        }
        if (labMenuOpen) {
          e.preventDefault();
          setLabMenuOpen(false);
          return;
        }
        if (paletteOpen) {
          e.preventDefault();
          setPaletteOpen(false);
          return;
        }
        if (gravityActive) {
          e.preventDefault();
          setGravityActive(false);
          setGravityModeState('normal');
        }
        return;
      }

      if (isEditable || arcadeOpen || characterSheetOpen) return;

      if (e.key === '?' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        toggleLabMenu();
        return;
      }

      if (e.key === '`' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setLabMenuOpen(false);
        setPaletteOpen((prev) => {
          if (prev && paletteTab === 'terminal') return false;
          setPaletteTab('terminal');
          return true;
        });
        return;
      }

      if (
        (e.key === 'g' || e.key === 'G') &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !paletteOpen
      ) {
        e.preventDefault();
        setLabMenuOpen(false);
        setGravityActive((prev) => {
          if (prev) {
            setGravityModeState('normal');
            return false;
          }
          return true;
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [paletteOpen, paletteTab, gravityActive, labMenuOpen, arcadeOpen, characterSheetOpen, toggleLabMenu]);

  return (
    <LabContext.Provider
      value={{
        gravityActive,
        gravityMode,
        shakeTick,
        paletteOpen,
        paletteTab,
        labMenuOpen,
        labDiscovered,
        characterSheetOpen,
        arcadeOpen,
        startGravity,
        stopGravity,
        toggleGravity,
        setGravityMode,
        triggerShake,
        openPalette,
        closePalette,
        setPaletteTab,
        openLabMenu,
        closeLabMenu,
        toggleLabMenu,
        openCharacterSheet,
        closeCharacterSheet,
        openArcade,
        closeArcade,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export const useLab = (): LabContextType => {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error('useLab must be used within a LabProvider');
  }
  return context;
};
