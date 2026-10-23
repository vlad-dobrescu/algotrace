import { Icon } from './chrome.tsx';

/** Keyboard shortcuts and the color key (the canvas has no legends). Opened with ? or the ? button. */
export function HelpOverlay({ onClose }: { onClose: () => void }) {
  return (
    <div className="overlay" onClick={onClose}>
      <div className="overlay-card" role="dialog" aria-label="How to use the visualizer" onClick={(e) => e.stopPropagation()}>
        <div className="overlay-head">
          <h2>How to read it</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <div className="help-grid">
          <div>
            <h3>One color, one meaning: in the code, on the canvas and in the call stack</h3>
            <ul>
              <li>
                <i className="swatch swatch-now" />
                <span>
                  <strong>Amber</strong>: the line about to run, and the call running it.
                </span>
              </li>
              <li>
                <i className="swatch swatch-wait" />
                <span>
                  <strong>Blue</strong>: calls waiting for the call they made to return. Their lines get a blue mark.
                </span>
              </li>
              <li>
                <i className="swatch swatch-done" />
                <span>
                  <strong>Green</strong>: calls that returned; the green chip is the value they handed back.
                </span>
              </li>
              <li>
                <i className="swatch swatch-ptr">root</i>
                <span>
                  <strong>Purple</strong>: a variable pointing at a node, or an index (▲) under an array cell.
                </span>
              </li>
              <li>
                <i className="swatch swatch-null" />
                <span>An empty child slot (None).</span>
              </li>
              <li>
                <i className="swatch swatch-cell swatch-read" />
                <span>Array cells: a blue outline is read by the next line, amber is written, a green flash just changed.</span>
              </li>
            </ul>
          </div>
          <div>
            <h3>Keys</h3>
            <table className="keys">
              <tbody>
                <tr><td><kbd>Space</kbd></td><td>play / pause</td></tr>
                <tr><td><kbd>→</kbd> <kbd>←</kbd></td><td>one step forward / back</td></tr>
                <tr><td><kbd>↓</kbd></td><td>step over: skip the inside of calls made on this line</td></tr>
                <tr><td><kbd>↑</kbd></td><td>step out: run until the current call returns</td></tr>
                <tr><td><kbd>B</kbd></td><td>run to the next breakpoint (click a line number to set one)</td></tr>
                <tr><td><kbd>Home</kbd> <kbd>End</kbd></td><td>first / last step</td></tr>
                <tr><td><kbd>⌘</kbd> <kbd>↵</kbd></td><td>run the code with the current inputs</td></tr>
                <tr><td><kbd>?</kbd></td><td>this help</td></tr>
              </tbody>
            </table>
            <h3>Big structures</h3>
            <p className="muted" style={{ margin: 0 }}>
              They follow the running code by themselves. Drag to pan, ⌘ + scroll or the − / + buttons to zoom, the expand button for a closer look.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
