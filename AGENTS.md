# Code Map Agent Guide

Code Map is a browser-based tool that helps JavaScript and TypeScript developers prioritise files to inspect before changing code. It maps local project files, imports, branching complexity, and pasted stack traces.

## Stack

- React 19 and TypeScript
- Vite
- Tailwind CSS 4
- Vitest with jsdom

## Folder map

- `src/` — application UI and analysis code
- `src/components/` — React interface components
- `src/lib/` — pure analysis helpers and their tests
- `docs/` — project documentation and daily log
- `docs/EVIDENCE.md` — release evidence, stage history, and reproduction steps
- `dist/` — generated production build output

## Working rules

- Keep `src/lib` pure and testable. Do not use browser APIs in `src/lib`.
- The danger formula is frozen: `danger = messiness × importance / 10`. Do not change it without a written reason.
- Every change must keep `npm test` and `npm run build` green.
- Commit messages must start with `Day N:`.
