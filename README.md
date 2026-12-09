# Code Map

Code Map helps JavaScript and TypeScript developers spot complex, widely used files in a project before making a change.

## The problem

In a large codebase, it can be hard to know which files deserve extra care before you edit them. A complicated file that many other files depend on can have a wider impact than its size suggests. Code Map gives you a quick, local overview so you can decide where to look first.

## Try it

Open [https://abhi01-byte.github.io/code-map/](https://abhi01-byte.github.io/code-map/), choose a project folder, and explore its map in your browser.

## How it works

`danger = messiness × importance / 10`

Messiness is based on branching points per 100 lines; importance is based on how many files import a file. Both are scored from 0 to 10, and the product is rounded to one decimal place.

## What each tab does

**Risk Map** ranks supported files by their danger score and shows branch count, messiness, importance, and risk label. Select a file to inspect its code, highlighted branch lines, and the files that may be affected by a change.

**Files** lists the files loaded from the selected folder so you can see what Code Map has read.

**Stack Trace** lets you paste a stack trace and match its frames to files in the loaded project, then jump to the matching file and line.

## Privacy

Everything runs in your browser: files are not uploaded, there is no server processing your project, and there are no analytics. You can turn off Wi-Fi after opening the app and it still works.

## Run it yourself

From the project directory, run:

```sh
npm install
npm run dev
npm test
npm run build
```

## Known limits

- Scores are a prioritisation aid, not a defect predictor.
- Only JavaScript and TypeScript files are parsed.
- Parsing is regex-based, not a full AST analysis.
- Only relative imports are resolved; `tsconfig` path aliases are not.
- Very large folders may be slow to load or analyse.
- The Stack Trace tab needs a pasted trace; it cannot read your terminal.
- Import patterns or syntax outside the parser's supported patterns may be missed.
- Results depend on the files selected in the browser and do not account for runtime behaviour.

### Validated on a real codebase

On a downloaded copy of Zod, 525 files loaded without freezing, with 203 test files skipped. Before the resolver fix, Code Map found 2 imports and 593 unresolved imports, with every score at 0.0. After the fix, it found 595 imports across 322 files with 0 unresolved imports.

| Rank | File | Importers | Lines | Score | Risk |
|---|---|---:|---:|---:|---|
| 1 | `packages/zod/src/v4/core/util.ts` | 85 | 1330 | 6.0 | MEDIUM |
| 2 | `packages/zod/src/v4/core/errors.ts` | 73 | — | 4.4 | MEDIUM |
| 3 | `packages/zod/src/v4/core/checks.ts` | 71 | — | 1.7 | LOW |

## Built with Codex

Codex helped shape the project from its problem definition and plan through the UI, analysis features, and edge-case fixes. All code was reviewed and verified by running the project and its checks.
