# Changelog

All notable changes to this project are listed here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/).

## [1.0.0] - 2026-12-19

First public release.

### Added

- Step-through visualizer for Python solutions: line, call and return steps, step over and out,
  breakpoints, a timeline, and narration of every step.
- Views inferred from the code: arrays, hash maps, sets, stacks, queues, heaps, grids and DP
  tables, intervals, bits, binary trees, tries, linked lists, graphs and recursion trees.
- All of the NeetCode 150, with examples, hints, a complexity quiz with measured growth charts, and
  interview notes.
- 39 prerequisite lessons, with lesson pages and embedded animations.
- A roadmap, a Playground for any Python, and an interview guide.
- Python runs in the browser (Pyodide, Python 3.14), self-hosted behind a strict CSP.
- Light and dark themes. Progress and notes are kept in the browser.
- Installable as an app (web manifest), with share previews for links.

### Fixed

- The code panel now scrolls to follow the running line. Before, indented lines never scrolled
  into view.
- Narration wraps to 3 lines (4 on phones) instead of being cut off after 2.
- The timeline no longer has a near-black track in the light theme.
- New visitors start with no problems marked solved.

[1.0.0]: https://github.com/vlad-dobrescu/algotrace/releases/tag/v1.0.0
