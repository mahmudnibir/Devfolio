import React, { useEffect, useRef, useState } from 'react';
import {
  Scan,
  Orbit,
  Terminal,
  Trophy,
  Volume2,
  VolumeX,
  Check,
  X,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  FileText,
  Gamepad2,
  Clock,
  Sun,
  Sunset,
  Moon,
} from 'lucide-react';
import { DESIGN_ERAS, TimePreference, useEra } from '../../contexts/EraContext';
import { useXRay } from '../../contexts/XRayContext';
import { useLab } from '../../contexts/LabContext';
import { ACHIEVEMENTS, useSound } from '../../contexts/SoundContext';

const TIME_OPTIONS: { id: TimePreference; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'auto', label: 'Auto', icon: Clock },
  { id: 'day', label: 'Day', icon: Sun },
  { id: 'sunset', label: 'Dusk', icon: Sunset },
  { id: 'night', label: 'Night', icon: Moon },
];

const SecretLabMenu: React.FC = () => {
  const {
    labMenuOpen,
    closeLabMenu,
    toggleGravity,
    gravityActive,
    openPalette,
    openCharacterSheet,
    openArcade,
  } = useLab();
  const { enabled: xrayEnabled, toggle: toggleXRay } = useXRay();
  const { era, setEra, timePref, setTimePref, timeOfDay } = useEra();
  const { soundEnabled, toggleSound, unlocked, play } = useSound();
  const [showAchievements, setShowAchievements] = useState(false);
  const panelRef = useRef<HTMLDivElement | null>(null);

  // Dismiss on outside click (ignoring the header/footer toggle triggers)
  useEffect(() => {
    if (!labMenuOpen) {
      setShowAchievements(false);
      return;
    }

    const handlePointerDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;
      if (target.closest('[data-lab-trigger="true"]')) return;
      if (panelRef.current && !panelRef.current.contains(target)) {
        closeLabMenu();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [labMenuOpen, closeLabMenu]);

  if (!labMenuOpen) return null;

  return (
    <div
      ref={panelRef}
      data-lab-ui="true"
      data-xray-ui="true"
      data-lab-popover="true"
      role="dialog"
      aria-label="Hidden Lab menu"
      className="fixed top-[76px] right-4 sm:right-6 z-[76] w-[calc(100vw-2rem)] max-w-[320px] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-xl bg-stone-950/95 border border-stone-700 p-3 text-stone-100 custom-scrollbar"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-stone-800">
        <div className="flex items-center gap-2 min-w-0">
          <FlaskConical className="w-4 h-4 text-amber-400 shrink-0" />
          <span className="text-xs font-semibold tracking-wide text-white whitespace-nowrap">
            Secret Lab
          </span>
          <kbd className="font-xray-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-800 border border-stone-700 text-stone-300 whitespace-nowrap">
            ?
          </kbd>
        </div>
        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={() => {
            play('click');
            closeLabMenu();
          }}
          className="w-7 h-7 inline-flex items-center justify-center rounded-md text-stone-400 hover:text-white hover:bg-stone-800 transition-colors shrink-0"
          aria-label="Close Secret Lab"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Section: Interactive Modes & Cartridges */}
      <div className="space-y-1">
        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={() => {
            play('switch');
            openCharacterSheet();
          }}
          className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg border border-transparent text-stone-200 hover:bg-stone-800 hover:text-white text-left transition-colors active:scale-[0.98]"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <FileText className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-medium whitespace-nowrap">Character Sheet (PDF)</span>
          </span>
          <span className="font-xray-mono text-[10px] text-stone-400 whitespace-nowrap">CV</span>
        </button>

        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={() => {
            play('switch');
            openArcade();
          }}
          className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg border border-transparent text-stone-200 hover:bg-stone-800 hover:text-white text-left transition-colors active:scale-[0.98]"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Gamepad2 className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-medium whitespace-nowrap">Stack Breaker</span>
          </span>
          <span className="font-xray-mono text-[10px] text-emerald-400 whitespace-nowrap">PLAY</span>
        </button>

        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={() => {
            play('switch');
            closeLabMenu();
            toggleXRay();
          }}
          className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg border text-left transition-colors active:scale-[0.98] ${
            xrayEnabled
              ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
              : 'border-transparent text-stone-200 hover:bg-stone-800 hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Scan className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-medium whitespace-nowrap">
              {xrayEnabled ? 'Exit X-Ray Mode' : 'X-Ray Blueprint'}
            </span>
          </span>
          <kbd className="font-xray-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-300 shrink-0">
            X
          </kbd>
        </button>

        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={() => {
            play('switch');
            closeLabMenu();
            toggleGravity();
          }}
          className={`w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg border text-left transition-colors active:scale-[0.98] ${
            gravityActive
              ? 'bg-amber-500/15 border-amber-400/50 text-amber-200'
              : 'border-transparent text-stone-200 hover:bg-stone-800 hover:text-white'
          }`}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Orbit className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-medium whitespace-nowrap">
              {gravityActive ? 'Restore Layout' : 'Zero-Gravity Physics'}
            </span>
          </span>
          <kbd className="font-xray-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-300 shrink-0">
            G
          </kbd>
        </button>

        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={() => {
            play('click');
            openPalette('palette');
          }}
          className="w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-lg border border-transparent text-stone-200 hover:bg-stone-800 hover:text-white text-left transition-colors active:scale-[0.98]"
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <Terminal className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="text-xs font-medium whitespace-nowrap">Commands &amp; Shell</span>
          </span>
          <kbd className="font-xray-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-900 border border-stone-700 text-stone-300 shrink-0">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Section: Theme Switcher */}
      <div className="mt-3 pt-3 border-t border-stone-800">
        <div className="px-1 mb-2 font-xray-mono text-[10px] text-stone-400 uppercase tracking-wider">
          Design Era
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          {DESIGN_ERAS.map((item) => {
            const active = era === item.id;
            return (
              <button
                data-lab-control="true"
                data-xray-control="true"
                key={item.id}
                onClick={() => {
                  play('switch');
                  setEra(item.id);
                }}
                aria-pressed={active}
                className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border text-left transition-colors active:scale-[0.98] ${
                  active
                    ? 'bg-stone-800 border-amber-400/60 text-white'
                    : 'bg-stone-900/70 border-stone-800 text-stone-300 hover:border-stone-600 hover:text-white'
                }`}
              >
                <span
                  className="w-4 h-4 rounded-sm border border-stone-600 flex items-center justify-center shrink-0"
                  style={{ backgroundColor: item.swatchBg }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: item.swatchAccent }}
                  />
                </span>
                <span className="text-[11px] font-medium truncate flex-1">{item.label}</span>
                {active && <Check className="w-3 h-3 text-amber-400 shrink-0" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Section: Pixel Time-of-Day Sky */}
      <div className="mt-3 pt-3 border-t border-stone-800">
        <div className="flex items-center justify-between px-1 mb-2">
          <span className="font-xray-mono text-[10px] text-stone-400 uppercase tracking-wider">
            Pixel Sky
          </span>
          <span className="font-xray-mono text-[10px] text-amber-400 capitalize">
            {timeOfDay}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1">
          {TIME_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            const active = timePref === opt.id;
            return (
              <button
                data-lab-control="true"
                data-xray-control="true"
                key={opt.id}
                onClick={() => {
                  play('click');
                  if (era !== 'pixel') setEra('pixel');
                  setTimePref(opt.id);
                }}
                aria-pressed={active}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg border text-[10px] font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-stone-800 border-amber-400/60 text-amber-300'
                    : 'bg-stone-900/70 border-stone-800 text-stone-300 hover:border-stone-600 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Section: Achievements + Sound */}
      <div className="mt-3 pt-2.5 border-t border-stone-800 flex items-center gap-1.5">
        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={() => {
            play('click');
            setShowAchievements((s) => !s);
          }}
          aria-expanded={showAchievements}
          className="flex-1 inline-flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border border-stone-800 bg-stone-900/70 hover:bg-stone-800 text-stone-200 transition-colors whitespace-nowrap"
        >
          <span className="inline-flex items-center gap-2">
            <Trophy className={`w-3.5 h-3.5 ${unlocked.length > 0 ? 'text-amber-400' : 'text-stone-400'}`} />
            <span className="text-[11px] font-medium">Secrets</span>
            <span className="font-xray-mono text-[10px] text-amber-400 tabular-nums">
              {unlocked.length}/{ACHIEVEMENTS.length}
            </span>
          </span>
          {showAchievements ? (
            <ChevronUp className="w-3.5 h-3.5 text-stone-400" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
          )}
        </button>

        <button
          data-lab-control="true"
          data-xray-control="true"
          onClick={toggleSound}
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          title={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
          className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border transition-colors shrink-0 ${
            soundEnabled
              ? 'bg-stone-800 border-amber-400/50 text-amber-400'
              : 'bg-stone-900/70 border-stone-800 text-stone-400 hover:text-white hover:bg-stone-800'
          }`}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {showAchievements && (
        <div className="mt-2 pt-2 border-t border-stone-800/80 space-y-1">
          {ACHIEVEMENTS.map((ach) => {
            const isDone = unlocked.includes(ach.id);
            return (
              <div
                key={ach.id}
                className={`flex items-start gap-2 px-2 py-1.5 rounded-md ${
                  isDone ? 'bg-amber-500/10 text-white' : 'text-stone-500'
                }`}
              >
                <Trophy
                  className={`w-3 h-3 mt-0.5 shrink-0 ${
                    isDone ? 'text-amber-400' : 'text-stone-600'
                  }`}
                />
                <div className="min-w-0">
                  <div className={`text-[11px] font-semibold leading-tight ${isDone ? 'text-white' : 'text-stone-300'}`}>
                    {ach.title}
                  </div>
                  <div className="text-[10px] leading-snug text-stone-400">
                    {isDone ? ach.desc : ach.hint}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default SecretLabMenu;
