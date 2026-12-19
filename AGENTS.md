# DSA Visualizer: guide for contributors and coding agents

Each LeetCode solution (Python) becomes an animated step-through: the exact
code runs under a tracer, and every executed line, call and return becomes a step. The UI highlights
the line about to run, animates whatever data structures the code uses, narrates each step and
teaches the idea (hints, complexity, interview notes). Prerequisite algorithms get a lesson page:
a short written lesson with the same animation embedded.

**The common task is adding a problem.** It takes two files and usually no `view` config at all,
because the views are inferred from how the code uses its variables (checklist below). The app
covers the NeetCode 150 roadmap; `src/core/catalog.ts` lists every problem, and the home page links
the ones that have no folder yet to LeetCode.

## Commands (run in the repository root)

| Command | What it does |
| --- | --- |
| `npm install` | once |
| `npm run dev` | dev server on http://localhost:5199 (copies Pyodide into `public/pyodide` first) |
| `npm test` | for **every problem and lesson**: validates the config, runs every example through the real tracer (Pyodide in Node), compares with `expected`, builds the scene for every step, and runs each `scale` generator at its two smallest sizes. Must pass. |
| `npm test -- 226` | the same for one problem or lesson (id, folder or slug) |
| `npm run trace -- 226 [exampleIndex]` | readable step listing: narration, stack, node states (`c`urrent/`a`ctive/`d`one/`i`dle), views, panels and "changed" chips. Review a problem without a browser. `--json` dumps the raw trace. |
| `npm run typecheck` / `npm run build` | type-check / production build into `dist/` |

**Previewing in a browser driven by an agent:** start `npm run dev` (port 5199) and open
`http://localhost:5199/#/problem/<id>`. A hidden or background browser tab barely runs animation frames, so screenshots often catch animations half-way:
take a second screenshot, or read the DOM with the JavaScript tool. After editing `src/core`, do a
full reload (`location.reload()`): hot reload can keep an analysis built by the old code.

## Routes

`#/` roadmap · `#/c/<category>` roadmap with a category open · `#/problem/<id>` dashboard ·
`#/learn` all lessons · `#/learn/<slug>` lesson page · `#/learn/<slug>/run` the lesson in the
dashboard · `#/interview` interview guide · `#/playground` any code. Old `#/226` links still work.

**Playground** (`src/pages/PlaygroundPage.tsx`, `src/core/playground.ts`): `detect()` reads pasted
code for what to call: `Solution` methods, encode/decode and serialize/deserialize pairs (run as a
round trip), design classes (`__init__` plus methods: an ops/args operation list), and top-level
functions. Its parameters become input boxes, with each kind taken from the type hint
(`Optional[TreeNode]` → tree, `p`/`q` beside `root` → treeNode). Code with top-level statements
besides definitions runs as a **script**: the tracer's `script` request flag runs the file itself
traced, and its module frame becomes `main`. The page shares `Stage` (the canvas and call stack)
and `useShortcuts` with `ProblemPage`. The code, inputs and chosen entry live in localStorage
(`lcviz.playground.*`). When you add a parameter shape, check that every solution under problems/
still gives its expected answer through the playground's driver.

## Architecture

```
problems/NNNN-slug/  and  algorithms/<slug>/      solution.py + problem.ts
   │  src/problems.ts   registry (import.meta.glob of both folders)
   │  src/core/run.ts   buildRequest()
   ▼
python/tracer.py   in Pyodide (Web Worker in the browser, plain Node in scripts/)
   │               sys.settrace → one step per event; each step = stack frames + heap snapshot.
   │               Also static analysis of the source (ast) → trace.static, and a count-only
   │               measure() mode for the complexity chart.
   ▼
Trace JSON         src/core/trace.ts
   │  src/core/facts.ts      static info → usage facts (which names index which containers, ...)
   │  src/core/analysis.ts   whole-trace precomputation: panels, views, layouts, loops
   │  src/core/scene.ts      buildScene(analysis, i) → plain data for step i
   ▼
src/ui/            React renders the scene; Motion animates between consecutive scenes. Elements
                   are keyed by stable heap ids, so the same node or cell glides to its new place.
```

| File | Role |
| --- | --- |
| `python/tracer.py` | tracer, LeetCode prelude (TreeNode, ListNode, Node for graphs / random lists, builders), input parsing, output formatting, `analyze_source` (static usage), `measure`. Stdlib only. |
| `src/core/problem.ts` | config types (the field reference below is the human version) |
| `src/core/trace.ts` | trace JSON types, including `StaticInfo` |
| `src/core/values.ts` | value formatting, node predicates, dotted paths, `{var}` templates, `evalExpr` |
| `src/core/facts.ts` | `deriveFacts(static)`: pointers, grid cells, key/loop variables, heaps, bits, recursive functions |
| `src/core/panels.ts` | container panels: discovery, classification, per-step scenes with read/write marks |
| `src/core/cursors.ts` | where each `for x in container` loop is; loop variables left over after their loop |
| `src/core/views/` | node views: `tree`, `linked`, `recursion`, `trie`, `graph` (+ `states.ts`: node states and pointer labels) |
| `src/core/layout/` | `binary-tree.ts`, `tidy.ts` (general trees), `graph.ts` (layered / force layouts, edge routing) |
| `src/core/analysis.ts`, `scene.ts` | precomputation, and the per-step scene (narration, changes, frames, code highlights) |
| `src/core/catalog.ts` | NeetCode roadmap: categories, `after` edges, grid positions, all 150 problems |
| `src/core/gen.ts` | seeded input generators for `scale` |
| `src/engine/` | Web Worker owning Pyodide (trace + measure); restarts after a 15 s timeout |
| `src/pages/` | `Home` (roadmap), `LessonsIndex`, `LessonPage`, `ProblemPage` (dashboard), `InterviewGuide` |
| `src/ui/` | `Canvas`, `Zoomable`, `Narration`, `CodePanel` (CodeMirror, breakpoints, the gliding step bar), `StackPanel`, `Controls`, `usePlayer`, `InputPanel`, `Splitter` (row and column handles), `motion.ts` (the one easing), `progress.ts` (localStorage), `StaticCode`, `Markdown`, `chrome` (top bar, nav, icons), `theme.ts`, `panels/PanelView`, `views/*View`, `tabs/*` (the Guide: Idea, Hints, Complexity, Interview; and Notes) |
| `scripts/` | `check-problems.ts` (npm test), `trace.ts`, `node-env.ts`, `copy-pyodide.mjs` |

`src/core` must stay pure TypeScript (no DOM, React or Vite APIs), with explicit `.ts` import
extensions, `import type` for types, and only erasable syntax (no enums, namespaces or constructor
parameter properties). Node runs it directly through type stripping for the scripts.

## Problems and lessons

- **Problem** (`problems/NNNN-slug/`): a LeetCode problem with its reference solution. `ProblemConfig`.
- **Lesson** (`algorithms/<slug>/`): a prerequisite algorithm (BFS on a grid, union-find, Kadane...)
  with reference code written by us, in the same teaching style. `AlgorithmConfig`: `kind:
  'algorithm'`, `blurb` (one line for the roadmap card), `order` (position in its category),
  `usedBy` (NeetCode problem ids), and the lesson page text in `lesson` (see "Adding a lesson").
  Lessons show up as "Learn first" in their category and on the Lessons page.

A problem opens in the dashboard (tabs Code, Guide, Notes). A lesson opens as a lesson page with
the animation embedded; "Open in visualizer" shows it in the dashboard without tabs. A category's lessons and problems are grouped by the `category` name,
which must be one of `CATEGORIES` in `catalog.ts` (`'Arrays & Hashing'`, `'Trees'`, `'Graphs'`,
`'1-D Dynamic Programming'`... plus `'Foundations'` for recursion and sorting).

## Adding a problem (checklist)

1. **Identify the problem.** If no number is given, infer it from the function name
   (`invertTree` → 226; check `catalog.ts`). Ask only when it's ambiguous (LCA: 235 for a BST or
   236 for a binary tree).
2. **Folder** `problems/NNNN-slug/`: 4-digit LeetCode number + the slug from
   `leetcode.com/problems/<slug>/` (the slug in `catalog.ts` is the same).
3. **`solution.py`**: the solution **verbatim**, as it would be submitted on LeetCode. When it comes
   from someone (a contributor, an issue), don't refactor, rename or "fix" it: if it has a bug or a
   quirk, keep it, say so, and explain it in `explain`. Code from another project needs a license
   that allows it, credited in `THIRD_PARTY_NOTICES.md`; the NeetCode solutions (MIT) already are.
   For an example, see 105's `inorder[:mid + 1]`.
   Don't add TreeNode/ListNode/Node classes: the prelude provides them, plus what LeetCode
   pre-imports (`typing *`, `deque`, `defaultdict`, `Counter`, `heapq` functions, `bisect`,
   `math`, `functools.cache` / `lru_cache`, `inf`). Other helper classes LeetCode defines go in
   `prelude`.
4. **`problem.ts`**: copy the closest existing problem or lesson (same data structure) and adapt
   it. Fill **all** content fields: `explain`, `notes`, `hints`, `interview`, `complexity`,
   `scale`, `patterns` (reference below). Start with no `view`.
5. **`npm test -- <id>`** until ✓. It also fails on notes or marks that match no line, unknown
   categories, bad `complexity` strings and broken generators.
6. **`npm run trace -- <id>`** and read it as a learner would. Did the right views appear (a grid for
   the grid, a queue for the BFS queue)? Are pointers on the right cells? Are node states and
   badges meaningful? Does every executed line have a note? Keep the first example under ~200 steps.
7. **Open `#/problem/<id>`** and step through the interesting part, then glance at the Guide tab
   (idea, hints, the complexity chart must draw, interview).
8. Add `view` overrides only for what the inference gets wrong. If the same fix would help other
   problems, improve the inference instead (see "Extending").

Nothing to register: the registry globs the folders and the roadmap picks the problem up by id.

### `problem.ts` field reference

```ts
import { gen } from '../../src/core/gen.ts';            // only if `scale` uses it
import type { ProblemConfig } from '../../src/core/problem.ts';
export default { ... } satisfies ProblemConfig;      // keep `import type` + `satisfies`: Node strips them
```

- `id`, `slug`, `title`, `difficulty` (`'Easy' | 'Medium' | 'Hard'`), `category` (a catalog name).
  Optional `also: [235]`: other problems the same solution solves.
- `driver`: Python statements, run untraced in the solution's namespace. **Must assign `result`.**
  - `result = Solution().maxDepth(root)`
  - Design classes: `codec = Codec()\ndata = codec.serialize(root)\nresult = codec.deserialize(data)`
  - In-place problems: `Solution().rotate(matrix)\nresult = matrix`
  - Operation lists (MinStack, LRU Cache, Trie): inputs `ops`, `args` (kind `value`), then
    `obj = LRUCache(*args[0])\nresult = [None] + [getattr(obj, o)(*a) for o, a in zip(ops[1:], args[1:])]`,
    and `view: { hide: ['ops', 'args'] }` (see `algorithms/trie-basics`).
- `inputs`, in order. `kind`:
  - `tree`: level-order list `[3,9,20,null,null,15,7]` → TreeNode root
  - `treeNode`: a value → the node with that value in the earlier tree input named by `tree` (LCA's `p`, `q`)
  - `linkedList`: `[1,2,3]` → ListNode head; `cycle: 'pos'` links the tail to node #pos (Linked List Cycle)
  - `linkedLists`: `[[1,4,5],[1,3,4]]` → list of heads (Merge k Sorted Lists)
  - `graph`: 1-indexed adjacency list → `Node` 1 (Clone Graph)
  - `randomList`: `[[7,null],[13,0]]` → `Node` head with `.random` (Copy List with Random Pointer)
  - `value`: any JSON or Python literal as is (lists, ints, strings, booleans)
- `output`: same names (`tree` = level-order list, `treeNode` = its val, ...) or `value`.
- `examples`: LeetCode's official examples (with `expected` as JSON text) plus one or two that show
  the interesting case. Keep inputs small (about 15 nodes / 30 cells): each step snapshots the heap,
  and runs stop at 3000 steps (`MAX_STEPS` in `run.ts`).
- `explain`: `summary`, `steps[]`, optional `example`, `time`, `space`, optional `watch[]`.
  Inline `` `code` ``, `**bold**` and `*italic*` render. Written in the teaching style below.
- `notes`: one per executable line, `{ match, text }`, where `match` is a substring of that line
  (first matching note wins). Use `exact: true` for bare lines such as `return`. Shown in the
  narration while that line is about to run.
- `patterns`: short tags (`'DFS'`, `'Two pointers'`, `'Monotonic stack'`).
- `hints`: 3–4 strings, **progressive**: a nudge first, the near-solution last. They are revealed
  one at a time; never put the full code in a hint.
- `interview` (problems only): `clarify[]` (questions to ask, with the usual answer in
  parentheses), `edgeCases[]`, `bruteForce` (the obvious solution and its cost), `optimize` (the
  bottleneck and the insight that removes it), optional `followUps[]`.
- `complexity`: `{ time: 'O(n)', space: 'O(h)' }`, for the quiz. Use the same notation as
  `explain`: `O(1)`, `O(log n)`, `O(h)`, `O(n)`, `O(n log n)`, `O(m·n)`, `O(n²)`, `O(2ⁿ)`.
- `scale`: inputs of growing size for the measured chart: `{ inputs: { variant: (n, rand) => args },
  sizes?, note? }`. Use `gen` helpers (`gen.ints`, `gen.sorted`, `gen.string`, `gen.tree.complete
  / skewed / random / bst / balancedBst / skewedBst / orders`, `gen.grid`, `gen.intervals`,
  `gen.edges`, `gen.dag`). Pick variants that show the best and worst case (balanced vs path-shaped
  tree). Default sizes are 8–256; set `sizes` when n is a value (Climbing Stairs) or the input is
  quadratic (grids).
- `view`: only what the inference gets wrong (next sections).
- `prelude`: Python run before the solution, for classes LeetCode defines (e.g. `Interval`).

### Teaching style (explain, notes, hints, lessons)

The same voice everywhere, and short: every sentence has to teach something.

The reader is preparing for coding interviews, often coming from another language (C++, Java) to
Python. Explanations teach; they are not terse verdicts:
- Define each term the first time it appears (post-order, monotonic stack, relaxation...).
- Use numbered steps, each saying what it does and **why** it works.
- Include a small hand-traced example with real numbers.
- Give time/space with the reasoning: say what n and h are and where the cost comes from.
- Notes are one sentence: what the line does and why. Use plain words and no hype.
- Point out Python idioms a C++ programmer may not know (`heapq` is a min-heap, tuple swaps,
  `defaultdict`, slicing copies).

## How views are inferred

The tracer records every value generically, and `trace.static` says how the source uses each name.
From that, every step draws:

**Node views** (one zoomable box each, sized to stay readable, following the running node):

| View | Appears when | Notes |
| --- | --- | --- |
| Binary tree | objects with `left`, `right` and a value field | every tree reachable from any frame; disconnected trees side by side; dashed slots for empty children |
| Linked list | objects with `next` | `fixed` layout (nodes stay where they first appeared; reversal reads well) or `chain` (relaid each step; default when nodes have `prev`) |
| Trie | objects whose `children` is a dict or list | characters on the edges; double ring = word end (any `True` boolean field such as `end` / `isEnd`, or a non-empty `word` field); counters shown under the node |
| Graph | a dict / list of lists shaped like an adjacency list (or named `adj`, `graph`...), `Node` objects with `neighbors`, or a parent array named `par` / `parent` / `uf` (drawn as a union-find forest) | directed graphs are layered left to right, undirected ones use a force layout; edges bend around other nodes; sets / queues / visit lists of node ids become colored rings or tints; dicts or lists keyed by node become `name=value` labels (indegree, dist, rank) |
| Recursion tree | a recursive function whose calls aren't about tree/list nodes (sorting, backtracking, memoized DP) | up to 400 calls; labels are the arguments unless `callLabel` says otherwise |

Node states: **current** (amber) = what the running call is about · **active** (blue) = what waiting
calls are about · **done** (green, with the return value as a badge). "About" = the node-valued
parameters that vary between calls (LCA's `p`/`q` never change, so they don't count); a `None`
passed as `x.left` lights up that empty slot.

**Panels** (every other container in scope), classified in this order:

1. `view.arrays[name].as`, if given
2. `str` → string; an int used with bit operators (`&`, `|`, `^`, `<<`, `>>`, `~`) → bits
3. `dict` → hash map; `set` → set
4. used with `heapq` functions (or named `heap`, `pq`, `h`...) → min-heap, with its tree drawn below
5. a list of lists of scalars indexed as `x[r][c]` (or named `grid`, `board`, `dp`, `matrix`...) → grid
6. a list of [start, end] pairs (or named `intervals`, `meetings`...) → intervals on a number line
7. `popleft` / `appendleft` / `pop(0)`, a `deque`, or named `q` / `queue` → queue
8. named `stack` / `stk` / `st` → stack
9. other lists of lists → rows (short pairs stay compact cells)
10. anything else → array

On top of that:
- **Pointers**: a name used as a subscript (`nums[i]`, `dp[i - 1]`) becomes an index marker under
  that array; `for i in range(len(nums))` and `enumerate(nums)` too. Names like `l`, `r`, `lo`,
  `hi`, `mid` join in once the array has a subscript pointer.
- **Loop cursors**: `for x in nums` / `for start, end in intervals` marks the item being processed.
- **Windows**: pointer pairs `l/r`, `lo/hi`, `low/high`, `left/right`, `start/end`, `L/R` shade the
  cells between them.
- **Grid cells**: `grid[r][c]` and tuple keys `(r, c)` mark cells; sets, queues and dicts of
  coordinates are drawn as overlays on the grid instead of separate panels (`visit`, `dist`).
- **Marks**: each access on the line about to run is evaluated, so cells get read / write /
  membership-check / delete outlines before the line runs.
- **Changes**: every step is diffed against the previous one: changed cells flash and the
  narration lists "last line changed" chips (`res[1]: -1 → 2`).
- Loop variables stop pointing once their loop has finished (until they are reassigned).
- Aliases like `heap = self.heap` share one panel. `self` and `result` are hidden.

### `view` overrides

| Want | Config |
| --- | --- |
| hide a variable from the canvas | `hide: ['ops', 'args']` |
| force a panel type, rename, hide | `arrays: { name: { as: 'stack', label: 'stack', hidden: true } }` |
| a panel for a path, not a variable | `arrays: { stack: { expr: 'obj.stack' } }` (prefer the driver's variable: it stays visible between method calls) |
| extra index markers / none / a window | `arrays: { vals: { pointers: [{ label: 'i', expr: 'self.i' }], noAutoPointers: true, window: ['l', 'r'] } }` |
| which params a call is about | `subjects: { dfs: ['node'] }` |
| text under the current node | `subjectLabel: { valid: '({left}, {right})' }` (`{path}` placeholders) |
| no return badges | `badges: false` (when the return value is just the node: 226, 105) |
| no empty-child slots | `showNulls: false` |
| visit order for iterative code | `marks: [{ at: 'k -= 1', node: 'cur', badge: 'order' }]` |
| recursion tree on / off, its labels | `recursion: true \| false`, `callLabel: { backtrack: '{path}', sort: '{lo}..{hi}' }` |
| linked list layout | `linked: 'chain' \| 'fixed'` |
| a graph the inference misses | `graph: { adj: 'adj', nodes: 'n', directed: true }`, `{ edges: 'edges' }`, `{ parent: 'par' }`, or `false` |

## Adding a lesson

Same files under `algorithms/<slug>/` (folder name = `slug`). The code is ours, so write it for
clarity: short functions, names the inference understands (`q` for a queue, `heap`, `l`/`r`),
and a docstring-free style matching LeetCode. Give it a small `examples` list, `blurb`, `order`,
`usedBy`, `notes`, `complexity`, `scale` (no `interview` or `hints`), and:

- `explain` (`LessonExplain`): `summary` (the task the code solves), `time`, `space`. Show the
  counting: `'O(n log n): … 17 levels for n = 10⁵ … about 1.7·10⁶ steps'`.
- `lesson` (`LessonText`), the lesson page:
  - `why`: the problem the technique solves and what the obvious way costs, with numbers.
  - `terms`: `[term, meaning]` pairs for every word the steps use.
  - `steps`: `{ title, text }`, one per step of the method, each saying what to do and why it is right.
  - `trace`: `{ caption, head, rows, note? }`, a hand trace of `examples[0]` (the input the embedded
    animation runs). **Run the code and check every row**; a wrong trace teaches the wrong thing.
  - `idea`: the intuition in plain words (an analogy is fine), before any code.
  - `template`: `{ code, note? }`, the general Python shape to adapt in an interview, with `...` or
    comments for the problem-specific parts, plus the common variations in a few lines.
  - `variants`: `[name, what changes]` pairs, naming the NeetCode problems that use each.
  - `spot`: clues in a problem statement that point here. `pitfalls`: mistakes that cost time.
    `edgeCases`: inputs that break careless code, each with what the code must do.
  - `followUps`: `[question, answer]` pairs, the questions interviewers ask next (complexity and
    why, "can you do better", "what if the input changes").
  - `takeaway`: the one sentence to remember.
  - Every lesson has all of these. Write for someone who has never seen the topic, but keep every
    sentence teaching something.
- The page also shows the code with each line's `notes` text beside it, so write notes that read
  well on their own.

Look at `sliding-window`, `union-find` and `dp-memo-table` for the shape. A lesson's position in
its category is `order`; renumber its siblings when a new one belongs in front of them.

## Extending

Prefer improving inference over adding `view` config: one fix helps every future problem.

- **Inference rule** (a name pattern, a usage pattern): usage facts live in `facts.ts` (from
  `UsageVisitor` in `tracer.py`); panel classification in `discoverPanels` in `panels.ts`; graph
  detection in `prepareGraphs` in `views/graph.ts`. Add a lesson or problem that exercises it and run
  `npm test`.
- **New input/output kind**: `parse_input` / `format_output` (+ prelude builders) in
  `python/tracer.py`, the `InputKind` / `OutputKind` unions in `problem.ts`, hint text in
  `src/ui/InputPanel.tsx`.
- **New node view**:
  1. `src/core/views/<name>.ts`: `prepare<Name>(an)` (detect by object shape, lay out once over the
     whole run so nothing jumps) and `build<Name>(an, index)` returning a scene with `kind`, `key`,
     `title`, `width`, `height`, `focus`.
  2. Call `prepare` at the end of `analyze()` and add the scene to `ViewScene` / `buildScene` in `scene.ts`.
  3. A React view in `src/ui/views/` with keyed `motion` elements (copy `TrieView`), mounted in
     `ViewBody` in `Canvas.tsx`. There are no legends: reuse the node state classes
     (`node-current` / `-active` / `-done`) so the colors mean what the `?` overlay says.
- **New panel type**: a `PanelKind`, a classification rule and a `<type>Panel` builder in
  `panels.ts`, and a component in `PanelView.tsx`.
- **Tracer changes**: keep `python/tracer.py` stdlib-only and runnable by plain CPython
  (`python3 python/tracer.py < request.json`). Update `src/core/trace.ts` when the JSON changes.

**Known gaps**: matrices of strings bigger than ~12×12 get cramped (use `scale` sizes, not
examples, for big inputs); segment trees and Fenwick trees draw as plain arrays; there is no
2-D view for interval DP beyond the grid panel; generators (`yield`) narrate resumes as calls.

## Gotchas

- Pyodide is pinned (`314.0.7` = Python 3.14) and loaded at runtime from `public/pyodide` (not bundled).
- `co_positions` columns are UTF-8 byte offsets; the tracer converts them to characters.
- `MotionConfig reducedMotion="never"` is deliberate: the animation is the point of the tool.
- The keyboard handler runs in the capture phase so ⌘↵ runs code instead of CodeMirror inserting a line.
- `__init__` frames called from traced code are skipped (constructing a node is not a step), as are
  comprehensions, generator expressions and lambdas.
- localStorage: per problem or lesson (notes, hints opened, quiz answers, last visit) under
  `lcviz.progress.v1`; solved ticks by LeetCode id under `lcviz.solved.v1` (a problem with a folder
  counts as solved until it is unticked); theme, speed and pane sizes under `lcviz.*`.
- Smooth animation rules: every Motion transition uses `tween()` from `src/ui/motion.ts` (with only
  a duration, Motion picks a spring that overshoots), CSS color changes use `var(--step)` and
  `var(--ease)`, and nothing may change the layout per step (the narration's height is set per run
  from its longest sentences, the panels area never shrinks during a run, and a wide canvas puts
  the panels beside the structure). Mount `Canvas` with `key` = the run.
- Canvas layout: structures split the height in proportion to their size; panels below them are
  capped and scroll inside their area (the canvas itself should not scroll); a view whose layout
  keeps room for later nodes passes `drawn` (or `used`) so Zoomable centres what is drawn. Pointer
  pills and edge weights in GraphView/TrieView go through `ui/views/labels.ts`, which moves them off
  other labels.
- Lesson pages build "Your turn" questions automatically from the run's `if`/`elif`/`while` tests
  (`core/lessonRun.ts`, evaluated by `core/condition.ts`); `npm test` fails if an evaluation
  disagrees with the trace.
