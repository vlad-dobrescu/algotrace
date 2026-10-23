# LeetCode Visualizer

Live: https://dsa-visualizer-8pa.pages.dev

Step through your own LeetCode solutions and watch the data structures change, organized like the
NeetCode roadmap, with prerequisite lessons for the algorithms each category needs.

```bash
npm install      # first time only (Node 22.18 or newer)
npm run dev      # then open http://localhost:5199
```

Python runs inside the browser (Pyodide, Python 3.14), so you can edit the code or the inputs and press
**Run** (⌘↵). The first load takes a few seconds.

## Pages

- **Roadmap** (`#/`): the NeetCode categories as a map you can zoom (pinch, ⌘ + scroll, + / −)
  and drag. Click a category for its "Learn first" lessons and its problems. Tick the box in front
  of a problem to mark it solved (problems you have a solution for here start ticked); the bars
  count your ticks. A problem without a visualization opens on LeetCode.
- **Lessons** (`#/learn`): every prerequisite lesson, grouped by category. A lesson page explains
  the technique step by step, with a hand trace, the annotated code and its cost, and runs the
  animation inline; **Open in visualizer** shows it in the dashboard.
- **Dashboard** (a problem): code on the left, the animation on the right. Drag the line between
  them to resize, and the handle above the call stack for more canvas.
  - **Code**: the solution, the inputs (pick an example or type your own) and **Run** (⌘↵).
    **Edit** lets you change the code and run your version.
  - **Guide**: the idea, hints revealed one at a time, a complexity quiz with a chart measured on
    growing inputs, and interview notes.
  - **Notes**: your own notes, formatted (lists, `code`, code blocks).
  - **Mark solved** in the header.
- **Playground** (`#/playground`): paste any Python and watch it run. A `Solution` method, a
  design class (as LeetCode's operation list), an encode/decode pair or a plain function gets
  input boxes for its parameters, read from the type hints; a file with top-level code runs as a
  script. Your code is remembered in this browser.
- **Interview guide** (`#/interview`): the same structure for every interview, a
  "clue → pattern" table, constraints → target complexity, what to say when stuck.

## Controls

| Key | Action |
| --- | --- |
| Space | play / pause |
| → / ← | step forward / back |
| ↓ | step over: skip inside the calls made on this line |
| ↑ | step out: run until the current call returns |
| Home / End | first / last step |
| B | run to the next breakpoint (click a line number to set one) |
| ? | the color key and all shortcuts |

Big structures stay readable: each view keeps a minimum size and follows the running node. Use
− / + (or ⌘ + scroll), drag to pan, ⤢ to expand.

## Reading the picture

One color, one meaning, in the code, on the canvas and in the call stack:

- **Amber**: the line about to run, and the call running it (the bar glides from line to line).
- **Blue**: calls waiting for the call they made; their lines get a blue number.
- **Green**: calls that returned; the green chip is the value they handed back.
- **Purple**: variables pointing at a node, and index markers (▲) under array cells.
- The narration on top says what the line about to run does, and what the last line changed.

## Development

| Command | What it does |
| --- | --- |
| `npm run dev` | dev server on port 5199 |
| `npm test [-- <id>]` | traces every problem and lesson (or one) through Pyodide and checks each example's answer |
| `npm run test:unit` | unit tests (`tests/`) |
| `npm run typecheck` | TypeScript |
| `npm run build` | production build in `dist/`, including `_headers` (security headers, caching) |
| `npm run preview` | serves `dist/` on port 5198 with the same headers |
| `npm run check` | everything CI runs |

Layout: `src/` holds the app (`core/` turns a trace into scenes, `ui/` and `pages/` draw them,
`engine/` runs Pyodide in a Web Worker), `python/tracer.py` is the tracer, and `problems/` and
`algorithms/` hold one folder per problem and lesson. To add a problem or a lesson, see
[AGENTS.md](AGENTS.md).

## Deployment

It is a static site: `npm run build`, then serve `dist/`. Everything runs in the visitor's browser;
there is no server and no data leaves the page. Pyodide is self-hosted (copied from
`node_modules` into `public/pyodide`), so the CSP allows only the site's own origin.
Response headers come from `security-headers.json`.
