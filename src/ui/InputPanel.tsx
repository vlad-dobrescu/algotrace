import type { Problem } from '../core/problem.ts';
import { Icon } from './chrome.tsx';

export interface RunInfo {
  output: string | null;
  expected?: string;
  passed?: boolean;
  steps: number;
  truncated: boolean;
  error: string | null;
  stdout: string;
}

interface Props {
  problem: Problem;
  args: Record<string, string>;
  exampleIndex: number | null;
  onArg: (name: string, value: string) => void;
  onExample: (i: number) => void;
  onRun: () => void;
  running: boolean;
  engineReady: boolean;
  info: RunInfo | null;
}

const kindHint: Record<string, string> = {
  tree: 'level-order, e.g. [3,9,20,null,null,15,7]',
  treeNode: 'value of a node in the tree',
  linkedList: 'e.g. [1,2,3]',
  linkedLists: 'e.g. [[1,4,5],[1,3,4]]',
  graph: 'adjacency list, 1-indexed: [[2,4],[1,3],[2,4],[1,3]]',
  randomList: '[[val, randomIndex or null], ...]',
  value: 'JSON / Python literal',
};

export function InputPanel({ problem, args, exampleIndex, onArg, onExample, onRun, running, engineReady, info }: Props) {
  return (
    <div className="inputs">
      <form
        className="fields"
        onSubmit={(e) => {
          e.preventDefault();
          onRun();
        }}
      >
        {problem.inputs.map((inp) => (
          <div key={inp.name} className="field">
            <label htmlFor={`arg-${inp.name}`} className="field-name">
              {inp.name}
            </label>
            <input
              id={`arg-${inp.name}`}
              value={args[inp.name] ?? ''}
              placeholder={kindHint[inp.kind]}
              spellCheck={false}
              onChange={(e) => onArg(inp.name, e.target.value)}
              title={kindHint[inp.kind]}
            />
          </div>
        ))}
        <div className="input-actions">
          {problem.examples.length > 0 && (
            <select aria-label="Example input" value={exampleIndex ?? ''} onChange={(e) => e.target.value !== '' && onExample(Number(e.target.value))}>
              {exampleIndex === null && <option value="">Your input</option>}
              {problem.examples.map((ex, i) => (
                <option key={i} value={i}>
                  {ex.label ?? `Example ${i + 1}`}
                </option>
              ))}
            </select>
          )}
          <button type="submit" className="primary-btn" disabled={running || !engineReady}>
            {running ? 'Running…' : engineReady ? 'Run' : 'Loading…'}
          </button>
        </div>
      </form>
      {info && (info.error || info.truncated || info.output !== null) && (
        <div className="result">
          {info.error ? (
            <span className="result-err">{info.error}</span>
          ) : info.truncated ? (
            <span className="result-err">Stopped after {info.steps} steps (the step limit). Showing the steps so far.</span>
          ) : info.output === null ? null : (
            <>
              <span className="muted">Output</span>
              <code>{info.output}</code>
              {info.expected !== undefined &&
                (info.passed ? (
                  <span className="result-ok">
                    <Icon name="check" size={14} /> Matches expected
                  </span>
                ) : (
                  <span className="result-bad">
                    Expected <code>{info.expected}</code>
                  </span>
                ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
