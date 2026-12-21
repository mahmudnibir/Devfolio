import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { isAdminPath } from '../utils/router';
import { getViewportMetrics, InspectedElement, ViewportMetrics } from '../utils/xrayInspect';

export type XRayViewMode = 'full' | 'lens';

export interface XRayLayers {
  grid: boolean;
  frames: boolean;
  spacing: boolean;
  inspect: boolean;
}

interface XRayContextType {
  enabled: boolean;
  viewMode: XRayViewMode;
  layers: XRayLayers;
  pinnedInfo: InspectedElement | null;
  viewport: ViewportMetrics;
  toggle: () => void;
  enable: (mode?: XRayViewMode) => void;
  disable: () => void;
  setViewMode: (mode: XRayViewMode) => void;
  toggleLayer: (layer: keyof XRayLayers) => void;
  setPinnedInfo: (info: InspectedElement | null) => void;
}

const XRayContext = createContext<XRayContextType | undefined>(undefined);

const DEFAULT_LAYERS: XRayLayers = {
  grid: true,
  frames: true,
  spacing: true,
  inspect: true,
};

export const XRayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [enabled, setEnabled] = useState(false);
  const [viewMode, setViewModeState] = useState<XRayViewMode>('full');
  const [layers, setLayers] = useState<XRayLayers>(DEFAULT_LAYERS);
  const [pinnedInfo, setPinnedInfo] = useState<InspectedElement | null>(null);
  const [viewport, setViewport] = useState<ViewportMetrics>(() =>
    typeof window !== 'undefined'
      ? getViewportMetrics()
      : { width: 1440, height: 900, breakpoint: 'xl', columns: 12 }
  );

  // Sync HTML data attributes for blueprint CSS theme
  useEffect(() => {
    const root = document.documentElement;
    if (enabled && viewMode === 'full') {
      root.setAttribute('data-xray', 'full');
    } else if (enabled && viewMode === 'lens') {
      root.setAttribute('data-xray', 'lens');
    } else {
      root.removeAttribute('data-xray');
    }

    root.setAttribute('data-xray-spacing', enabled && viewMode === 'full' && layers.spacing ? 'on' : 'off');

    return () => {
      root.removeAttribute('data-xray');
      root.removeAttribute('data-xray-spacing');
    };
  }, [enabled, viewMode, layers.spacing]);

  // Clear pinned element when leaving X-Ray or disabling inspect
  useEffect(() => {
    if (!enabled || !layers.inspect) {
      setPinnedInfo(null);
    }
  }, [enabled, layers.inspect]);

  // Track real viewport dimensions and breakpoint
  useEffect(() => {
    const handleResize = () => {
      setViewport(getViewportMetrics());
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const toggle = useCallback(() => {
    setEnabled((prev) => !prev);
  }, []);

  const enable = useCallback((mode?: XRayViewMode) => {
    if (mode) setViewModeState(mode);
    setEnabled(true);
  }, []);

  const disable = useCallback(() => {
    setEnabled(false);
    setPinnedInfo(null);
  }, []);

  const setViewMode = useCallback((mode: XRayViewMode) => {
    setViewModeState(mode);
    setEnabled(true);
  }, []);

  const toggleLayer = useCallback((layer: keyof XRayLayers) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  }, []);

  // Global keyboard shortcuts: X to toggle X-Ray, Escape to clear pin or exit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (isEditable) return;

      // Ignore on admin route to avoid disrupting CMS editing
      if (isAdminPath()) return;

      if (e.key === 'x' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setEnabled((prev) => !prev);
      } else if (e.key === 'X' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setEnabled((prev) => !prev);
      } else if (e.key === 'Escape' && enabled) {
        if (pinnedInfo) {
          setPinnedInfo(null);
        } else {
          setEnabled(false);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [enabled, pinnedInfo]);

  return (
    <XRayContext.Provider
      value={{
        enabled,
        viewMode,
        layers,
        pinnedInfo,
        viewport,
        toggle,
        enable,
        disable,
        setViewMode,
        toggleLayer,
        setPinnedInfo,
      }}
    >
      {children}
    </XRayContext.Provider>
  );
};

export const useXRay = (): XRayContextType => {
  const context = useContext(XRayContext);
  if (!context) {
    throw new Error('useXRay must be used within an XRayProvider');
  }
  return context;
};
