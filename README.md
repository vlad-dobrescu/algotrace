<div align="center">

<img src="docs/assets/logo.svg" alt="DSA Visualizer logo" width="120">

# DSA Visualizer

**Watch your algorithm think, one line at a time.**

Run a LeetCode solution in your browser and see every line move the data structures:<br />
trees, linked lists, graphs, heaps, DP tables and the call stack, narrated as they change.

[![CI](https://img.shields.io/github/actions/workflow/status/vlad-dobrescu/dsa-visualizer/ci.yml?branch=main&style=flat-square&label=CI)](https://github.com/vlad-dobrescu/dsa-visualizer/actions/workflows/ci.yml)
[![GitHub stars](https://img.shields.io/github/stars/vlad-dobrescu/dsa-visualizer?style=flat-square&logo=github)](https://github.com/vlad-dobrescu/dsa-visualizer/stargazers)
[![MIT license](https://img.shields.io/badge/license-MIT-f3b74f?style=flat-square)](LICENSE)
[![150 problems](https://img.shields.io/badge/NeetCode%20150-150%20problems-6fa8ff?style=flat-square)](#whats-inside)

<a href="https://dsa-visualizer-8pa.pages.dev"><img alt="Open the visualizer" src="https://img.shields.io/badge/Open%20the%20visualizer-f3b74f?style=for-the-badge" height="40"></a> <a href="#run-it-locally"><img alt="Run it locally" src="https://img.shields.io/badge/Run%20it%20locally-2b2f36?style=for-the-badge&logo=github&logoColor=white" height="40"></a>

<br />

<img src="docs/assets/hero.jpg" alt="Binary Tree Maximum Path Sum mid-run. Line 10 is highlighted in the code. On the canvas, dfs(15) is returning 15 to its parent 20, root -10 and node 20 are outlined in blue as waiting calls, and the call stack lists each dfs frame with its local variables." width="1000" />

<sub>124. Binary Tree Maximum Path Sum, step 53 of 93. Amber is the call running now, blue the calls waiting on it, green the calls that returned.</sub>

</div>

## What it does

Most algorithm visualizers animate a canned version of the algorithm. This one runs
**the actual Python** you would submit on LeetCode, under a tracer, and turns every executed line,
call and return into a step you can play, pause, scrub and rewind.

You don't describe what to draw. It reads how your code uses each variable: a `TreeNode` becomes
a tree, `node.next` a linked list, an adjacency map a graph, `heapq` a heap, a list of lists a grid.
It draws each one and narrates what the line about to run does. Edit the code or the inputs,
press **Run**, and the animation follows your version.

Everything runs in your browser ([Pyodide](https://pyodide.org), Python 3.14). There is no server
and no account, and your code never leaves the page.

## Get started

**[Open dsa-visualizer-8pa.pages.dev](https://dsa-visualizer-8pa.pages.dev)**. Pick a category on
the roadmap, open a problem and press <kbd>Space</kbd>. The first load downloads Python, about
4 MB, then it's cached.

### Run it locally

You need [Node.js](https://nodejs.org) 22.18 or newer.

```bash
git clone https://github.com/vlad-dobrescu/dsa-visualizer.git
cd dsa-visualizer
npm install
npm run dev        # http://localhost:5199
```

It's a static site: `npm run build` writes everything to `dist/`, which any static host can
serve. See [DEPLOY.md](DEPLOY.md) for hosting your own copy.

## Showcases

### Graphs: Dijkstra's shortest paths, edge by edge

<a href="https://dsa-visualizer-8pa.pages.dev/#/problem/743"><img src="docs/assets/graph.jpg" alt="743. Network Delay Time at line 17, 'Edges out of n1'. The weighted directed graph is drawn on the left, with the min-heap, the visit set and the times list as panels on the right, and every local variable in the call stack below." width="800" /></a>

The heap, the visited set and the graph update together, so you can see why a node is skipped
the second time it's popped. [Open 743. Network Delay Time](https://dsa-visualizer-8pa.pages.dev/#/problem/743)

### A roadmap with the lessons each category needs

<a href="https://dsa-visualizer-8pa.pages.dev"><img src="docs/assets/roadmap.jpg" alt="The roadmap: 18 categories from Arrays & Hashing to Math & Geometry, linked by prerequisite edges, with each problem as a hexagon. The path to Advanced Graphs is highlighted." width="800" /></a>

The NeetCode 150, laid out as a map you can zoom and drag. Each category opens with "Learn first"
lessons. Tick problems as you solve them; your progress stays in your browser.

### Lessons that teach the technique, then run it

<a href="https://dsa-visualizer-8pa.pages.dev/#/learn/dijkstra"><img src="docs/assets/lesson.jpg" alt="The Dijkstra lesson page: the problem with its edge list and returned distances, and a table of contents covering the idea, a hand trace, the code, a template, variants, cost, common mistakes and practice problems." width="800" /></a>

39 lessons, from Big-O and recursion to union-find and topological sort. Each one has the idea, a hand trace, annotated
code, a reusable template, common mistakes and the problems that use it, with the animation
inline. [Read the Dijkstra lesson](https://dsa-visualizer-8pa.pages.dev/#/learn/dijkstra)

## How it works

1. **Your code runs under a tracer.** `python/tracer.py` records every line, call, return and the
   value of every variable, inside a Web Worker. A run that hangs is stopped after 15 seconds.
2. **The tracer reads how the source uses each name.** It looks at the source (`ast`) to see which
   variables are walked like a tree, indexed like a grid or pushed like a stack.
3. **Each step becomes a scene.** `src/core` turns the trace into a picture for every step: node
   states, pointers, changed cells, the call tree, and one sentence about what happens next.
4. **The UI animates between scenes.** Play it, step it, step over or out of calls, set
   breakpoints, or drag the timeline.

## What's inside

| | |
| --- | --- |
| **150 problems** | The whole NeetCode 150, each with a solution, several examples, hints you open one at a time, a complexity quiz with a chart measured on growing inputs, and interview notes. |
| **39 lessons** | The prerequisite techniques, each linked from the categories that need it. |
| **Playground** | Paste any Python and watch it run: a `Solution` method, a design class driven by LeetCode's operation list, or a plain script. Input boxes come from the type hints. |
| **Interview guide** | One structure for every interview, a "clue → pattern" table, and the time complexity each input size allows. |
| **Views** | Arrays with index markers, hash maps, sets, stacks, queues, heaps, grids and DP tables, intervals, bits, binary trees, tries, linked lists (including random pointers), directed and undirected weighted graphs, and recursion trees. |

## Controls

| Key | Action |
| --- | --- |
| <kbd>Space</kbd> | play / pause |
| <kbd>→</kbd> / <kbd>←</kbd> | step forward / back |
| <kbd>↓</kbd> | step over: skip inside the calls made on this line |
| <kbd>↑</kbd> | step out: run until the current call returns |
| <kbd>Home</kbd> / <kbd>End</kbd> | first / last step |
| <kbd>B</kbd> | run to the next breakpoint (click a line number to set one) |
| <kbd>⌘</kbd> <kbd>↵</kbd> | run the code with the current inputs |
| <kbd>?</kbd> | the color key and every shortcut |

**Reading the picture.** One color has one meaning everywhere, in the code, on the canvas and in
the call stack:

- **Amber**: the line about to run, and the call running it.
- **Blue**: calls waiting for a call they made; their lines get a blue number.
- **Green**: calls that returned; the green chip is the value they returned.
- **Purple**: variables pointing at a node, and index markers (▲) under array cells.

Big structures keep a readable size and follow the running node. Zoom with − / + or
<kbd>⌘</kbd> + scroll, drag to pan, or press ⤢ to expand a view.

## Documentation

- [AGENTS.md](AGENTS.md): architecture, how views are inferred, the `problem.ts` field reference,
  and step-by-step checklists for adding a problem or a lesson. It's written so a coding agent
  can follow it too.
- [CONTRIBUTING.md](CONTRIBUTING.md): development setup, the checks CI runs, and pull requests.
- [DEPLOY.md](DEPLOY.md): host your own copy (Cloudflare Pages, Netlify or any static host).
- [CHANGELOG.md](CHANGELOG.md): what changed in each release.

Report vulnerabilities through [SECURITY.md](SECURITY.md).

## Contributing

Contributions are welcome, especially new problems beyond the NeetCode 150, new lessons, and
views for structures that aren't drawn well yet. [Open an issue](https://github.com/vlad-dobrescu/dsa-visualizer/issues)
to report a bug or suggest a feature, or [send a pull request](https://github.com/vlad-dobrescu/dsa-visualizer/pulls).
Adding a problem is usually two files and no drawing code; [CONTRIBUTING.md](CONTRIBUTING.md)
walks through it.

If it helped you prepare for an interview, a ⭐ helps other people find it.

<a href="https://www.star-history.com/#vlad-dobrescu/dsa-visualizer&Date">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/svg?repos=vlad-dobrescu/dsa-visualizer&type=Date&theme=dark" />
    <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/svg?repos=vlad-dobrescu/dsa-visualizer&type=Date" />
    <img alt="DSA Visualizer star history" src="https://api.star-history.com/svg?repos=vlad-dobrescu/dsa-visualizer&type=Date" width="600" />
  </picture>
</a>

## Credits

- Most reference solutions are taken or adapted from [neetcode-gh/leetcode](https://github.com/neetcode-gh/leetcode)
  (MIT, © 2022 neetcode-gh), and the roadmap follows the [NeetCode 150](https://neetcode.io/roadmap).
- Python runs on [Pyodide](https://pyodide.org) (MPL-2.0). The editor is [CodeMirror](https://codemirror.net),
  and the fonts are [Geist](https://vercel.com/font) and [Martian Mono](https://github.com/evilmartians/mono) (OFL-1.1).

See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for the full license texts.

## Disclaimer

DSA Visualizer is an independent project. It isn't affiliated with, endorsed by or sponsored by
LeetCode or NeetCode. Problem titles and numbers refer to the public LeetCode problems for
identification only; problem statements aren't reproduced, and each problem links to its page on
LeetCode.

## License

[MIT](LICENSE) © 2026 Vlad Dobrescu. Third-party code and assets keep their own licenses; see
[THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
