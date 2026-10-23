import type { Route } from '../route.ts';
import { MainNav, TopBar } from '../ui/chrome.tsx';
import { ConstraintGuide } from '../ui/ConstraintGuide.tsx';
import { PHASES, TOTAL_MINUTES } from '../ui/interview.ts';
import { PhaseTimer } from '../ui/PhaseTimer.tsx';
import { Rich } from '../ui/Rich.tsx';

/** Clues in a problem statement -> the pattern to try first. */
const CLUES: { clue: string; pattern: string; category: string }[] = [
  { clue: 'Sorted array, or "find a pair / triple with a sum"', pattern: 'Two pointers from both ends, or binary search', category: 'Two Pointers' },
  { clue: '"Contiguous subarray / substring" with a condition (longest, shortest, at most k)', pattern: 'Sliding window (grow right, shrink left); prefix sums for exact sums', category: 'Sliding Window' },
  { clue: '"Have I seen this before?", counting, grouping, pairs that sum to x', pattern: 'Hash map / set: O(1) lookups', category: 'Arrays & Hashing' },
  { clue: '"Next greater / smaller element", matching brackets, undo', pattern: 'Stack; monotonic stack for "next greater"', category: 'Stack' },
  { clue: 'Sorted input, or "minimum value that works" with a yes/no check', pattern: 'Binary search (on the array, or on the answer)', category: 'Binary Search' },
  { clue: '"Top k", "k-th largest", repeatedly take the smallest', pattern: 'Heap (heapq); size-k heap for top k', category: 'Heap / Priority Queue' },
  { clue: '"All combinations / permutations / subsets", "generate every"', pattern: 'Backtracking: choose, explore, un-choose', category: 'Backtracking' },
  { clue: 'Grid of cells, islands, flood fill, shortest steps in a maze', pattern: 'BFS (shortest, unweighted) or DFS on the grid', category: 'Graphs' },
  { clue: 'Prerequisites, ordering with dependencies', pattern: 'Topological sort (Kahn\'s BFS or DFS with colors)', category: 'Graphs' },
  { clue: 'Connected groups, "are these linked?", merging sets', pattern: 'Union-find, or DFS per component', category: 'Graphs' },
  { clue: 'Weighted shortest path', pattern: 'Dijkstra with a heap', category: 'Advanced Graphs' },
  { clue: '"Number of ways", "minimum cost", choices that repeat subproblems', pattern: 'Dynamic programming (memoized recursion → table)', category: '1-D Dynamic Programming' },
  { clue: 'Two strings compared character by character (edit distance, LCS)', pattern: '2-D DP table indexed by both positions', category: '2-D Dynamic Programming' },
  { clue: 'Prefix lookups over many words', pattern: 'Trie', category: 'Tries' },
  { clue: 'Intervals, meetings, overlapping ranges', pattern: 'Sort by start, then sweep', category: 'Intervals' },
  { clue: 'Tree: an answer for each subtree', pattern: 'DFS returning a value up (post-order)', category: 'Trees' },
  { clue: '"Without extra space", XOR, powers of two', pattern: 'Bit tricks', category: 'Bit Manipulation' },
];

const PYTHON = [
  '`collections.Counter(s)` counts in one line; `defaultdict(list)` builds adjacency lists.',
  '`deque` for queues: `popleft()` is O(1), `list.pop(0)` is O(n).',
  '`heapq` is a min-heap: push `-x` for a max-heap, push tuples `(priority, item)` to order by priority.',
  '`bisect_left(a, x)` is the binary search lower bound.',
  '`@cache` on a recursive function gives memoization for free (state must be hashable).',
  '`sorted(items, key=lambda x: x[1])` and `a.sort(key=...)`; tuples compare element by element.',
  'Recursion depth is limited (~1000) in Python: deep DFS on a long path may need an explicit stack.',
];

export function InterviewGuide({ go }: { go: (r: Route) => void }) {
  return (
    <div className="guide">
      <TopBar go={go}>
        <MainNav go={go} current="interview" />
      </TopBar>
      <div className="guide-body">
        <h1>The coding interview, the same way every time</h1>
        <section className="card guide-intro">
          <p>
            Interviewers grade more than the final code: how you clarify, how you reason about options, how you communicate, and how you test.
            Following one fixed structure in every interview means you never wonder "what now?", you always show those signals,
            and you have something to say even while you are still looking for the idea.
          </p>
          <p className="muted">
            Budget for a 45-minute round: {TOTAL_MINUTES} minutes of phases plus a few minutes of introductions and your questions at the end.
            Practise it out loud on every problem in this app (each problem has an <strong>Interview</strong> tab with the phases filled in).
          </p>
          <PhaseTimer />
        </section>
        <section className="guide-phases">
          {PHASES.map((p, i) => (
            <div key={p.key} className="card guide-phase">
              <div className="gp-head">
                <span className="gp-num">{i + 1}</span>
                <h2>{p.title}</h2>
                <span className="muted">~{p.minutes} min</span>
              </div>
              <p className="gp-goal">{p.goal}</p>
              <div className="gp-cols">
                <div>
                  <h3>Do</h3>
                  <ul>
                    {p.steps.map((s, k) => (
                      <li key={k}>
                        <Rich text={s} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h3>Say</h3>
                  <ul className="gp-say">
                    {p.say.map((s, k) => (
                      <li key={k}>{s}</li>
                    ))}
                  </ul>
                  <h3>Avoid</h3>
                  <ul className="gp-avoid">
                    {p.avoid.map((s, k) => (
                      <li key={k}>{s}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ))}
        </section>
        <section className="card guide-clues">
          <h2>Clue → pattern</h2>
          <p className="muted">When you are stuck in phase 4, scan the problem statement for these clues.</p>
          <table className="clues">
            <tbody>
              {CLUES.map((c) => (
                <tr key={c.clue}>
                  <td>{c.clue}</td>
                  <td>
                    <strong>{c.pattern}</strong>
                  </td>
                  <td>
                    <button className="link-btn" onClick={() => go({ page: 'home', category: c.category })}>
                      {c.category} →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <section className="card guide-clues">
          <h2>From constraints to target complexity</h2>
          <ConstraintGuide />
        </section>
        <section className="card guide-clues">
          <h2>When you are stuck</h2>
          <ol>
            <li>Say what you know out loud; the interviewer can only help with what they hear.</li>
            <li>Solve a smaller or simpler version (n = 2, sorted input, no duplicates), then generalise.</li>
            <li>Ask what work the brute force repeats; that repeated work is what a data structure should remember.</li>
            <li>Run through the clue table above.</li>
            <li>Take the hint. Using a hint well is a positive signal, not a failure.</li>
          </ol>
          <h2>Python in interviews</h2>
          <ul>
            {PYTHON.map((t) => (
              <li key={t}>
                <Rich text={t} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
