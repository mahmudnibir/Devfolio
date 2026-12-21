import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  Grid3x3,
  BoxSelect,
  Ruler,
  Crosshair,
  X,
  Copy,
  Check,
  Eye,
  Layers,
  Focus,
  FileCode2,
} from 'lucide-react';
import { useXRay } from '../../contexts/XRayContext';
import { useLab } from '../../contexts/LabContext';
import { useSound } from '../../contexts/SoundContext';
import SecretLabMenu from '../lab/SecretLabMenu';
import {
  buildCssSnippet,
  inspectElement,
  InspectedElement,
  isXRayUIElement,
} from '../../utils/xrayInspect';

interface ComponentFrameRect {
  key: string;
  name: string;
  file: string;
  top: number;
  left: number;
  width: number;
  height: number;
  isLarge: boolean;
}

const LENS_SIZE = 216;

const BoxModelDiagram: React.FC<{ info: InspectedElement }> = ({ info }) => {
  const fmt = (n: number) => (n === 0 ? '—' : `${n}`);
  return (
    <div className="font-xray-mono text-[10px] select-none">
      {/* Margin */}
      <div className="relative border border-dashed border-amber-400/55 bg-amber-500/10 px-6 py-5 rounded-md">
        <span className="absolute top-1 left-2 text-[9px] text-amber-300/80 uppercase tracking-wider">
          margin
        </span>
        <span className="absolute top-1 left-1/2 -translate-x-1/2 text-amber-200">{fmt(info.margin.top)}</span>
        <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-amber-200">{fmt(info.margin.bottom)}</span>
        <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-amber-200">{fmt(info.margin.left)}</span>
        <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-amber-200">{fmt(info.margin.right)}</span>

        {/* Padding */}
        <div className="relative border border-blue-400/60 bg-blue-500/10 px-6 py-5 rounded">
          <span className="absolute top-1 left-2 text-[9px] text-blue-300/85 uppercase tracking-wider">
            padding
          </span>
          <span className="absolute top-1 left-1/2 -translate-x-1/2 text-blue-200">{fmt(info.padding.top)}</span>
          <span className="absolute bottom-1 left-1/2 -translate-x-1/2 text-blue-200">{fmt(info.padding.bottom)}</span>
          <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-blue-200">{fmt(info.padding.left)}</span>
          <span className="absolute right-1.5 top-1/2 -translate-y-1/2 text-blue-200">{fmt(info.padding.right)}</span>

          {/* Content */}
          <div className="border border-slate-300/50 bg-[#0B1420] py-2.5 px-2 text-center rounded-sm text-slate-100">
            {info.rect.width} × {info.rect.height}
          </div>
        </div>
      </div>
    </div>
  );
};

const XRayOverlay: React.FC = () => {
  const {
    enabled,
    viewMode,
    layers,
    pinnedInfo,
    viewport,
    disable,
    setViewMode,
    toggleLayer,
    setPinnedInfo,
  } = useXRay();

  const [frames, setFrames] = useState<ComponentFrameRect[]>([]);
  const [hovered, setHovered] = useState<InspectedElement | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number }>({ x: -999, y: -999 });
  const [hasMovedPointer, setHasMovedPointer] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const rafRef = useRef<number | null>(null);
  const { gravityActive } = useLab();
  const { play } = useSound();

  useEffect(() => {
    setIsTouchDevice(window.matchMedia('(pointer: coarse)').matches);
  }, []);

  // Measure live bounding boxes of every [data-xray-component] visible in viewport
  const updateFrames = useCallback(() => {
    if (!enabled || viewMode !== 'full' || !layers.frames) {
      setFrames([]);
      return;
    }

    const nodes = Array.from(document.querySelectorAll('[data-xray-component]'));
    const next: ComponentFrameRect[] = [];

    nodes.forEach((node, idx) => {
      const rect = node.getBoundingClientRect();
      // Skip off-screen or zero-size elements for smooth rendering
      if (rect.width < 24 || rect.height < 24) return;
      if (rect.bottom < -40 || rect.top > window.innerHeight + 40) return;

      const name = node.getAttribute('data-xray-component') || 'Component';
      const file = node.getAttribute('data-xray-file') || '';

      next.push({
        key: `${name}-${idx}`,
        name,
        file,
        top: Math.round(rect.top),
        left: Math.round(rect.left),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
        isLarge: rect.width >= 320 && rect.height >= 120,
      });
    });

    setFrames(next);
  }, [enabled, viewMode, layers.frames]);

  useEffect(() => {
    if (!enabled || viewMode !== 'full' || !layers.frames) {
      setFrames([]);
      return;
    }

    const schedule = () => {
      if (rafRef.current !== null) return;
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        updateFrames();
      });
    };

    updateFrames();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    const interval = window.setInterval(schedule, 600);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.clearInterval(interval);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled, viewMode, layers.frames, updateFrames]);

  // Live hover & click inspection (both Full + Inspect and Lens modes)
  useEffect(() => {
    const inspectActive = enabled && ((viewMode === 'full' && layers.inspect) || viewMode === 'lens');
    if (!inspectActive) {
      setHovered(null);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      setCursor({ x: e.clientX, y: e.clientY });
      setHasMovedPointer(true);

      const target = document.elementFromPoint(e.clientX, e.clientY);
      if (!target || isXRayUIElement(target) || target === document.documentElement || target === document.body) {
        setHovered(null);
        return;
      }
      setHovered(inspectElement(target));
    };

    const handleClick = (e: MouseEvent) => {
      // Only intercept clicks to pin elements when in Full + Inspect mode
      if (viewMode !== 'full' || !layers.inspect) return;
      const target = e.target as Element | null;
      if (!target || isXRayUIElement(target)) return;

      // Let interactive links/buttons inside nav or footer work only if modifier pressed; otherwise inspect
      e.preventDefault();
      e.stopPropagation();
      setPinnedInfo(inspectElement(target));
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('click', handleClick, true);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick, true);
    };
  }, [enabled, viewMode, layers.inspect, setPinnedInfo]);

  const handleCopyCss = async () => {
    if (!pinnedInfo) return;
    try {
      await navigator.clipboard.writeText(buildCssSnippet(pinnedInfo));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in sandboxed iframe — fail silently without alerting
    }
  };

  // Position tooltip smartly so it never clips off viewport edges
  const tooltipLeft = cursor.x + 18 + 230 > viewport.width ? cursor.x - 242 : cursor.x + 18;
  const tooltipTop = cursor.y + 18 + 110 > viewport.height ? cursor.y - 106 : cursor.y + 18;

  const gridColumns = Array.from({ length: viewport.columns });

  return (
    <div data-xray-ui="true" data-lab-ui="true">
      {/* ====================================================================
          1. FULL BLUEPRINT GRID OVERLAY
          ==================================================================== */}
      {enabled && viewMode === 'full' && layers.grid && (
        <div
          className="fixed inset-0 z-[40] pointer-events-none"
          aria-hidden="true"
        >
          <div className="container mx-auto h-full px-6 md:px-12">
            <div
              className="grid h-full gap-6"
              style={{ gridTemplateColumns: `repeat(${viewport.columns}, minmax(0, 1fr))` }}
            >
              {gridColumns.map((_, i) => (
                <div
                  key={i}
                  className="h-full border-x border-blue-400/15 bg-blue-400/[0.035] relative"
                >
                  <span className="font-xray-mono text-[9px] text-blue-300/60 absolute top-2 left-1.5">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          2. LIVE COMPONENT FRAMES & DIMENSION TAGS
          ==================================================================== */}
      {enabled && viewMode === 'full' && layers.frames && (
        <div className="fixed inset-0 z-[45] pointer-events-none overflow-hidden" aria-hidden="true">
          {frames.map((frame) => {
            const labelTop = frame.top < 24 ? frame.top + 4 : frame.top - 19;
            return (
              <div
                key={frame.key}
                className="fixed border border-blue-300/45"
                style={{
                  top: `${frame.top}px`,
                  left: `${frame.left}px`,
                  width: `${frame.width}px`,
                  height: `${frame.height}px`,
                }}
              >
                {/* Corner registration ticks */}
                <span className="absolute -top-px -left-px w-2.5 h-2.5 border-t-2 border-l-2 border-amber-400" />
                <span className="absolute -top-px -right-px w-2.5 h-2.5 border-t-2 border-r-2 border-amber-400" />
                <span className="absolute -bottom-px -left-px w-2.5 h-2.5 border-b-2 border-l-2 border-amber-400" />
                <span className="absolute -bottom-px -right-px w-2.5 h-2.5 border-b-2 border-r-2 border-amber-400" />

                {/* Component readout tag */}
                <div
                  className="fixed flex items-center gap-2 px-1.5 py-0.5 bg-[#0B1420]/95 border border-blue-300/50 text-[10px] font-xray-mono whitespace-nowrap"
                  style={{
                    top: `${labelTop}px`,
                    left: `${Math.max(4, frame.left)}px`,
                  }}
                >
                  <span className="text-amber-300 font-semibold">{`<${frame.name} />`}</span>
                  {frame.isLarge && (
                    <span className="text-blue-200/80">
                      {frame.width} × {frame.height}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ====================================================================
          3. LIVE BOX-MODEL HOVER INSPECTOR (Full + Inspect Mode)
          ==================================================================== */}
      {enabled && viewMode === 'full' && layers.inspect && hovered && !isTouchDevice && (
        <div className="fixed inset-0 z-[52] pointer-events-none" aria-hidden="true">
          {/* Margin Box */}
          <div
            className="fixed border border-dashed border-amber-400/75 bg-amber-400/10"
            style={{
              top: `${hovered.rect.top - hovered.margin.top}px`,
              left: `${hovered.rect.left - hovered.margin.left}px`,
              width: `${hovered.rect.width + hovered.margin.left + hovered.margin.right}px`,
              height: `${hovered.rect.height + hovered.margin.top + hovered.margin.bottom}px`,
            }}
          />

          {/* Element Bounding Box + Padding Highlight */}
          <div
            className="fixed border border-blue-400 bg-blue-400/10"
            style={{
              top: `${hovered.rect.top}px`,
              left: `${hovered.rect.left}px`,
              width: `${hovered.rect.width}px`,
              height: `${hovered.rect.height}px`,
              borderTopWidth: `${Math.max(1, hovered.padding.top)}px`,
              borderRightWidth: `${Math.max(1, hovered.padding.right)}px`,
              borderBottomWidth: `${Math.max(1, hovered.padding.bottom)}px`,
              borderLeftWidth: `${Math.max(1, hovered.padding.left)}px`,
              borderColor: 'rgba(96, 165, 250, 0.22)',
              outline: '1.5px solid #60A5FA',
            }}
          />

          {/* Subtle crosshair ruler guides */}
          <div
            className="fixed left-0 right-0 border-t border-dashed border-blue-300/20"
            style={{ top: `${hovered.rect.top}px` }}
          />
          <div
            className="fixed top-0 bottom-0 border-l border-dashed border-blue-300/20"
            style={{ left: `${hovered.rect.left}px` }}
          />

          {/* Compact Floating Readout */}
          <div
            className="fixed z-[55] w-[228px] bg-[#0B1420]/95 border border-blue-300/60 rounded-md px-3 py-2 font-xray-mono text-[10px] text-slate-200"
            style={{ top: `${tooltipTop}px`, left: `${tooltipLeft}px` }}
          >
            <div className="flex items-center justify-between gap-2 pb-1 mb-1 border-b border-blue-300/20">
              <span className="text-amber-300 font-semibold truncate">
                {hovered.componentName ? `<${hovered.componentName} />` : hovered.tagName}
              </span>
              <span className="text-blue-200 shrink-0">
                {hovered.rect.width}×{hovered.rect.height}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span>{hovered.tagName}{hovered.id ? `#${hovered.id}` : ''}</span>
              <span>{hovered.typography.fontSize} · w{hovered.typography.fontWeight}</span>
            </div>
            <div className="flex items-center justify-between mt-1 text-blue-300/80">
              <span className="truncate max-w-[125px]">{hovered.typography.fontFamily}</span>
              <span className="text-amber-200/90">click to pin</span>
            </div>
          </div>
        </div>
      )}

      {/* ====================================================================
          4. INTERACTIVE X-RAY LENS MODE (Cursor Loupe over Normal Site)
          ==================================================================== */}
      {enabled && viewMode === 'lens' && hasMovedPointer && (
        <div className="fixed inset-0 z-[55] pointer-events-none" aria-hidden="true">
          {/* Circular Blueprint Lens */}
          <div
            className="fixed rounded-full xray-lens-surface border-2 border-amber-400/90 overflow-hidden"
            style={{
              width: `${LENS_SIZE}px`,
              height: `${LENS_SIZE}px`,
              left: `${cursor.x - LENS_SIZE / 2}px`,
              top: `${cursor.y - LENS_SIZE / 2}px`,
            }}
          >
            {/* Crosshair axes */}
            <div className="absolute left-0 right-0 top-1/2 -translate-y-px border-t border-blue-300/50" />
            <div className="absolute top-0 bottom-0 left-1/2 -translate-x-px border-l border-blue-300/50" />
            {/* Center reticle */}
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 border border-amber-400 rounded-full" />

            {/* Live coordinates at top arc */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 font-xray-mono text-[9px] text-amber-300 bg-[#0B1420]/90 px-2 py-0.5 rounded-sm whitespace-nowrap">
              {Math.round(cursor.x)}, {Math.round(cursor.y)} px
            </div>

            {/* Live element metrics at bottom arc */}
            {hovered && (
              <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 font-xray-mono text-[9px] text-center bg-[#0B1420]/95 border border-blue-300/40 px-2.5 py-1 rounded-sm whitespace-nowrap max-w-[180px]">
                <div className="text-amber-300 font-semibold truncate">
                  {hovered.componentName ? `<${hovered.componentName} />` : hovered.tagName}
                </div>
                <div className="text-blue-200">
                  {hovered.tagName} · {hovered.rect.width}×{hovered.rect.height}
                </div>
              </div>
            )}
          </div>

          {/* Outer element wireframe outline revealed by lens */}
          {hovered && (
            <div
              className="fixed border border-dashed border-amber-400/80"
              style={{
                top: `${hovered.rect.top}px`,
                left: `${hovered.rect.left}px`,
                width: `${hovered.rect.width}px`,
                height: `${hovered.rect.height}px`,
              }}
            />
          )}

          {/* Live detailed spec card trailing lens */}
          {hovered && (
            <div
              className="fixed w-[216px] bg-[#0B1420]/95 border border-blue-300/60 rounded-md px-3 py-2 font-xray-mono text-[10px] text-slate-200"
              style={{
                left: `${
                  cursor.x + LENS_SIZE / 2 + 232 > viewport.width
                    ? cursor.x - LENS_SIZE / 2 - 228
                    : cursor.x + LENS_SIZE / 2 + 12
                }px`,
                top: `${Math.min(Math.max(12, cursor.y - 44), viewport.height - 130)}px`,
              }}
            >
              <div className="flex items-center justify-between border-b border-blue-300/20 pb-1 mb-1">
                <span className="text-amber-300 font-semibold truncate">
                  {hovered.componentName || hovered.tagName}
                </span>
                <span className="text-blue-200">{hovered.rect.width}×{hovered.rect.height}</span>
              </div>
              <div className="flex items-center justify-between text-slate-300">
                <span>Font</span>
                <span className="truncate max-w-[125px]">
                  {hovered.typography.fontFamily} {hovered.typography.fontSize}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300 mt-0.5">
                <span>Padding</span>
                <span>
                  {hovered.padding.top} {hovered.padding.right} {hovered.padding.bottom} {hovered.padding.left}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-300 mt-0.5">
                <span>Color</span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 border border-slate-400/60 rounded-sm"
                    style={{ backgroundColor: hovered.surface.color }}
                  />
                  {hovered.surface.colorHex}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle hint badge on load in Lens mode before pointer moves */}
      {enabled && viewMode === 'lens' && !hasMovedPointer && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[65] pointer-events-none bg-[#0B1420]/95 border border-amber-400/70 text-amber-200 px-4 py-2 rounded-md font-xray-mono text-xs whitespace-nowrap">
          Move cursor anywhere to X-ray elements
        </div>
      )}

      {/* ====================================================================
          5. PINNED ELEMENT INSPECTOR DRAWER (Click any element in Full Mode)
          ==================================================================== */}
      {enabled && viewMode === 'full' && pinnedInfo && (
        <aside
          className="fixed top-20 right-4 md:right-6 z-[72] w-[calc(100%-2rem)] max-w-[330px] max-h-[calc(100vh-8rem)] overflow-y-auto bg-[#0B1420]/95 border border-blue-300/60 rounded-lg text-slate-100 custom-scrollbar"
          aria-label="X-Ray Element Inspector"
        >
          {/* Drawer Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-blue-300/25">
            <div className="min-w-0">
              <div className="font-xray-mono text-xs font-semibold text-amber-300 truncate">
                {pinnedInfo.componentName ? `<${pinnedInfo.componentName} />` : `<${pinnedInfo.tagName}>`}
              </div>
              <div className="font-xray-mono text-[10px] text-blue-200/80 truncate mt-0.5">
                {pinnedInfo.componentFile || `${pinnedInfo.tagName}${pinnedInfo.id ? `#${pinnedInfo.id}` : ''}`}
              </div>
            </div>
            <button
              data-xray-control="true"
              onClick={() => setPinnedInfo(null)}
              className="p-1.5 text-slate-300 hover:text-amber-300 rounded transition-colors shrink-0"
              aria-label="Close inspector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Real Engineering Note if annotated */}
            {pinnedInfo.componentNote && (
              <div className="bg-blue-400/10 border border-blue-300/30 rounded-md p-3">
                <div className="flex items-center gap-1.5 font-xray-mono text-[10px] text-amber-300 mb-1">
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Architecture Note</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-200">
                  {pinnedInfo.componentNote}
                </p>
              </div>
            )}

            {/* Real Box Model Diagram */}
            <div>
              <div className="font-xray-mono text-[10px] text-blue-300/85 mb-2">
                Computed Box Model (px)
              </div>
              <BoxModelDiagram info={pinnedInfo} />
            </div>

            {/* Real Typography Metrics */}
            <div className="border-t border-blue-300/20 pt-3">
              <div className="font-xray-mono text-[10px] text-blue-300/85 mb-2">Typography</div>
              <dl className="grid grid-cols-2 gap-y-1.5 gap-x-3 font-xray-mono text-[11px]">
                <dt className="text-slate-400">Family</dt>
                <dd className="text-right text-slate-100 truncate">{pinnedInfo.typography.fontFamily}</dd>
                <dt className="text-slate-400">Size / Weight</dt>
                <dd className="text-right text-slate-100">
                  {pinnedInfo.typography.fontSize} / {pinnedInfo.typography.fontWeight}
                </dd>
                <dt className="text-slate-400">Line Height</dt>
                <dd className="text-right text-slate-100">{pinnedInfo.typography.lineHeight}</dd>
                <dt className="text-slate-400">Tracking</dt>
                <dd className="text-right text-slate-100">{pinnedInfo.typography.letterSpacing}</dd>
              </dl>
            </div>

            {/* Real Layout & Surface Tokens */}
            <div className="border-t border-blue-300/20 pt-3">
              <div className="font-xray-mono text-[10px] text-blue-300/85 mb-2">Layout &amp; Color</div>
              <dl className="grid grid-cols-2 gap-y-1.5 gap-x-3 font-xray-mono text-[11px]">
                <dt className="text-slate-400">Display</dt>
                <dd className="text-right text-slate-100">{pinnedInfo.surface.display}</dd>
                <dt className="text-slate-400">Radius</dt>
                <dd className="text-right text-slate-100">{pinnedInfo.surface.borderRadius}</dd>
                <dt className="text-slate-400">Gap</dt>
                <dd className="text-right text-slate-100">{pinnedInfo.surface.gap}</dd>
                <dt className="text-slate-400">Text</dt>
                <dd className="text-right text-slate-100 flex items-center justify-end gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm border border-slate-500"
                    style={{ backgroundColor: pinnedInfo.surface.color }}
                  />
                  <span className="truncate">{pinnedInfo.surface.colorHex}</span>
                </dd>
                <dt className="text-slate-400">Background</dt>
                <dd className="text-right text-slate-100 flex items-center justify-end gap-1.5">
                  <span
                    className="inline-block w-2.5 h-2.5 rounded-sm border border-slate-500"
                    style={{
                      backgroundColor:
                        pinnedInfo.surface.backgroundHex === 'transparent'
                          ? 'transparent'
                          : pinnedInfo.surface.backgroundColor,
                    }}
                  />
                  <span className="truncate">{pinnedInfo.surface.backgroundHex}</span>
                </dd>
              </dl>
            </div>

            {/* Copy CSS Action */}
            <button
              data-xray-control="true"
              onClick={handleCopyCss}
              className="w-full flex items-center justify-center gap-2 py-2 px-4 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/65 text-amber-200 font-xray-mono text-xs transition-colors active:scale-[0.98] whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Copied CSS
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  Copy Computed CSS
                </>
              )}
            </button>
          </div>
        </aside>
      )}

      {/* ====================================================================
          6. LIVE VIEWPORT READOUT BAR (Top Center when Full X-Ray Active)
          ==================================================================== */}
      {enabled && viewMode === 'full' && (
        <div
          className="fixed top-[74px] left-1/2 -translate-x-1/2 z-[62] hidden sm:flex items-center gap-3 px-3.5 py-1 bg-[#0B1420]/95 border border-blue-300/50 rounded-md font-xray-mono text-[11px] text-blue-100 whitespace-nowrap pointer-events-none"
          aria-live="polite"
        >
          <span className="text-amber-300 font-semibold">Blueprint Active</span>
          <span className="text-blue-300/40">|</span>
          <span>
            {viewport.width} × {viewport.height}px
          </span>
          <span className="text-blue-300/40">·</span>
          <span>{viewport.breakpoint}</span>
          <span className="text-blue-300/40">·</span>
          <span>{viewport.columns} cols</span>
          {layers.inspect && !isTouchDevice && (
            <>
              <span className="text-blue-300/40">|</span>
              <span className="text-blue-200/80">Click any element to inspect</span>
            </>
          )}
        </div>
      )}

      {/* ====================================================================
          7. SECRET LAB MENU (Anchored cleanly under the Header's hidden button)
          ==================================================================== */}
      <SecretLabMenu />

      {/* ====================================================================
          8. ACTIVE X-RAY INSPECTOR TOOLBAR (Shown ONLY while X-Ray is enabled)
          ==================================================================== */}
      {enabled && !gravityActive && (
        <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-[68] max-w-[calc(100vw-2rem)]">
          <nav
            data-lab-dock="true"
            aria-label="X-Ray inspector controls"
            className="flex items-center gap-1 p-1.5 rounded-xl bg-[#0B1420]/95 border border-blue-300/50 text-slate-100"
          >
            {/* Mode Switch */}
            <div className="flex items-center gap-1">
              <button
                data-xray-control="true"
                onClick={() => {
                  play('switch');
                  disable();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-lg border border-transparent text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors active:scale-[0.98] whitespace-nowrap"
                title="Exit X-Ray Mode (Esc)"
              >
                <Eye className="w-3.5 h-3.5 shrink-0" />
                <span className="hidden sm:inline">Design</span>
              </button>
              <button
                data-xray-control="true"
                onClick={() => {
                  play('click');
                  setViewMode('full');
                }}
                className={`inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-lg border text-xs font-medium transition-colors active:scale-[0.98] whitespace-nowrap ${
                  viewMode === 'full'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/60'
                    : 'border-transparent text-slate-300 hover:text-white hover:bg-white/10'
                }`}
                aria-pressed={viewMode === 'full'}
              >
                <Layers className="w-3.5 h-3.5 shrink-0" />
                <span>Full</span>
              </button>
              <button
                data-xray-control="true"
                onClick={() => {
                  play('click');
                  setViewMode('lens');
                }}
                className={`inline-flex items-center justify-center gap-1.5 px-3 h-10 rounded-lg border text-xs font-medium transition-colors active:scale-[0.98] whitespace-nowrap ${
                  viewMode === 'lens'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-400/60'
                    : 'border-transparent text-slate-300 hover:text-white hover:bg-white/10'
                }`}
                aria-pressed={viewMode === 'lens'}
              >
                <Focus className="w-3.5 h-3.5 shrink-0" />
                <span>Lens</span>
              </button>
            </div>

            {/* Layer Toggles (shown in Full mode) */}
            {viewMode === 'full' && (
              <>
                <span className="w-px h-5 bg-blue-300/25 mx-0.5 shrink-0" aria-hidden="true" />
                <div className="flex items-center gap-1">
                  <button
                    data-xray-control="true"
                    onClick={() => {
                      play('click');
                      toggleLayer('grid');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-lg border font-xray-mono text-[11px] transition-colors active:scale-[0.98] whitespace-nowrap ${
                      layers.grid
                        ? 'bg-blue-400/20 text-blue-200 border-blue-300/50'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                    aria-pressed={layers.grid}
                    title="Toggle 12-column grid"
                  >
                    <Grid3x3 className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden md:inline">Grid</span>
                  </button>
                  <button
                    data-xray-control="true"
                    onClick={() => {
                      play('click');
                      toggleLayer('frames');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-lg border font-xray-mono text-[11px] transition-colors active:scale-[0.98] whitespace-nowrap ${
                      layers.frames
                        ? 'bg-blue-400/20 text-blue-200 border-blue-300/50'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                    aria-pressed={layers.frames}
                    title="Toggle component frames"
                  >
                    <BoxSelect className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden md:inline">Frames</span>
                  </button>
                  <button
                    data-xray-control="true"
                    onClick={() => {
                      play('click');
                      toggleLayer('spacing');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-lg border font-xray-mono text-[11px] transition-colors active:scale-[0.98] whitespace-nowrap ${
                      layers.spacing
                        ? 'bg-blue-400/20 text-blue-200 border-blue-300/50'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                    aria-pressed={layers.spacing}
                    title="Toggle spacing guides"
                  >
                    <Ruler className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden md:inline">Spacing</span>
                  </button>
                  <button
                    data-xray-control="true"
                    onClick={() => {
                      play('click');
                      toggleLayer('inspect');
                    }}
                    className={`inline-flex items-center justify-center gap-1.5 px-2.5 h-10 rounded-lg border font-xray-mono text-[11px] transition-colors active:scale-[0.98] whitespace-nowrap ${
                      layers.inspect
                        ? 'bg-blue-400/20 text-blue-200 border-blue-300/50'
                        : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
                    }`}
                    aria-pressed={layers.inspect}
                    title="Toggle live DOM inspector"
                  >
                    <Crosshair className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden md:inline">Inspect</span>
                  </button>
                </div>
              </>
            )}

            <span className="w-px h-5 bg-blue-300/25 mx-0.5 shrink-0" aria-hidden="true" />

            {/* Quick Exit */}
            <button
              data-xray-control="true"
              onClick={() => {
                play('switch');
                disable();
              }}
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-transparent text-slate-300 hover:text-amber-300 hover:bg-white/10 transition-colors active:scale-[0.98] shrink-0"
              aria-label="Close X-Ray Mode"
              title="Exit X-Ray Mode (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </nav>
        </div>
      )}
    </div>
  );
};

export default XRayOverlay;
