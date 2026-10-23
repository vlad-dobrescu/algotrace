import { useState } from 'react';
import { Icon } from './chrome.tsx';
import { SPEEDS, type Player } from './usePlayer.ts';

interface Props {
  player: Player;
  skipNull: boolean;
  onSkipNull: (v: boolean) => void;
  showSkipNull: boolean;
  disabled: boolean;
  breakpoints: number;
}

/** The transport bar: step back, play, step forward, the timeline, speed. Step over / out are on ↓ / ↑. */
export function Controls({ player: p, skipNull, onSkipNull, showSkipNull, disabled, breakpoints }: Props) {
  const max = Math.max(0, p.visibleCount - 1);
  const [menu, setMenu] = useState(false);
  return (
    <div className="controls">
      <div className="ctl-group">
        <button className="icon-btn" onClick={p.prev} disabled={disabled || !p.canPrev} aria-label="Step back" title="Step back (←)">
          <Icon name="stepBack" />
        </button>
        <button className="play-btn" onClick={p.toggle} disabled={disabled} title={p.playing ? 'Pause (Space)' : 'Play (Space)'}>
          <Icon name={p.playing ? 'pause' : 'play'} size={16} />
          {p.playing ? 'Pause' : 'Play'}
        </button>
        <button className="icon-btn" onClick={p.next} disabled={disabled || !p.canNext} aria-label="Step forward" title="Step forward (→)">
          <Icon name="stepFwd" />
        </button>
      </div>
      {breakpoints > 0 && (
        <button className="icon-btn" onClick={p.toBreakpoint} disabled={disabled || !p.canNext} aria-label="Run to the next breakpoint" title="Run to the next breakpoint (B)">
          <Icon name="toBreak" />
        </button>
      )}
      <input
        type="range"
        className="scrub"
        min={0}
        max={max}
        value={p.position}
        disabled={disabled}
        onChange={(e) => p.seek(Number(e.target.value))}
        aria-label="Timeline"
        style={{ ['--pct' as string]: `${max ? (p.position / max) * 100 : 0}%` }}
      />
      <span className="step-count">{disabled ? '–' : `${p.position + 1} / ${p.visibleCount}`}</span>
      <select className="speed" value={p.speed} onChange={(e) => p.setSpeed(Number(e.target.value))} aria-label="Speed in steps per second" title="Steps per second">
        {SPEEDS.map((s) => (
          <option key={s} value={s}>
            {s}/s
          </option>
        ))}
      </select>
      {showSkipNull && (
        <div
          className="menu-anchor"
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenu(false);
          }}
        >
          <button className="icon-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label="Playback options" title="Playback options">
            <Icon name="settings" />
          </button>
          {menu && (
            <div className="menu menu-up">
              <label className="check-row">
                <input type="checkbox" checked={skipNull} onChange={(e) => onSkipNull(e.target.checked)} />
                <span>
                  Skip calls on None
                  <span className="muted">Hide the base-case calls on empty children</span>
                </span>
              </label>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
