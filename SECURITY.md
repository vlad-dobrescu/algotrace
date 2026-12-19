# Security policy

## Supported versions

Only the latest release and the live site (<https://dsa-visualizer-8pa.pages.dev>) get fixes.

## How the app is built

Code you run in DSA Visualizer never leaves your browser. Python runs in Pyodide inside a Web
Worker, with no server and no network access beyond the site's own files. A run that hangs is
stopped after 15 seconds. The site sends a strict Content Security Policy (`security-headers.json`).
Your notes and progress are stored only in your browser's `localStorage`.

## Reporting a vulnerability

Please **don't open a public issue** for a security problem. Report it privately through
[GitHub's private vulnerability reporting](https://github.com/vlad-dobrescu/dsa-visualizer/security/advisories/new),
with the steps to reproduce it and the browser you used.

You'll get a reply within 7 days. Once a fix is released, the advisory is published with credit
to you, unless you'd rather stay anonymous.

Useful reports include a way to break out of the worker or the CSP, script injection through
shared inputs or problem content, and anything that sends user code or data off the page.
