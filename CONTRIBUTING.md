# Contributing to DSA Visualizer

Thanks for helping! Bug reports, new problems, new lessons, better views and documentation fixes
are all welcome. Please follow the [code of conduct](CODE_OF_CONDUCT.md).

## Ways to help

- **Report a bug.** [Open an issue](https://github.com/vlad-dobrescu/dsa-visualizer/issues/new/choose)
  with the problem number, the input, what you expected and what you saw. A screenshot helps a lot
  for drawing problems.
- **Add a problem** beyond the NeetCode 150, or a second solution approach.
- **Add a lesson** for a technique the roadmap doesn't teach yet.
- **Improve a view.** If a structure is drawn badly, improving the inference fixes every problem
  that uses it.

For anything big (a new view, a new page, a change to the tracer), open an issue first so we can
agree on the approach.

## Setup

You need [Node.js](https://nodejs.org) 22.18 or newer (CI uses 24; `.nvmrc` pins it).

```bash
git clone https://github.com/vlad-dobrescu/dsa-visualizer.git
cd dsa-visualizer
npm install
npm run dev          # http://localhost:5199
```

## Checks

CI runs `npm run check`. Run it before you push:

| Command | What it does |
| --- | --- |
| `npm run typecheck` | TypeScript |
| `npm run test:unit` | unit tests in `tests/` |
| `npm test` | runs every example of every problem and lesson through the real tracer (Pyodide in Node), compares the answer with `expected`, and builds the scene for every step |
| `npm test -- 226` | the same for one problem or lesson |
| `npm run trace -- 226` | a readable step listing, to review a problem without a browser |
| `npm run build` | the production build in `dist/` |

## Adding a problem

A problem is two files in `problems/NNNN-slug/`, and usually no drawing code: views are inferred
from how the code uses its variables.

1. `solution.py`: the Python solution, exactly as you'd submit it on LeetCode.
2. `problem.ts`: copy the closest existing problem (same data structure) and adapt the examples,
   explanation, line notes, hints, interview notes and complexity.
3. Run `npm test -- <id>` until it passes, then step through `#/problem/<id>` in the browser.

[AGENTS.md](AGENTS.md) has the full checklist, the `problem.ts` field reference, the teaching
style, how views are inferred, and how to add a lesson. It's written for people and for coding
agents alike, so you can point your agent at it.

**Licensing:** only submit code you wrote, or code whose license allows it (say where it comes
from in the pull request). Don't paste LeetCode's problem statements: describe the problem in
your own words.

## Pull requests

- Keep each pull request to one change, and describe what you changed and how you checked it.
- Include a screenshot or a short recording for visual changes.
- `npm run check` must pass. CI runs it, and a pull request from a branch of this repository also
  gets a preview deployment.
- By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
