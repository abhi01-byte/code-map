# Release Evidence

## Release details

- Live URL: https://abhi01-byte.github.io/code-map/
- Release: v1.0.0
- Test count: 70 tests passed across 7 test files (`npm test`)

## Real-world validation

On a downloaded copy of the Zod repository, Code Map loaded 525 files and skipped 203 test files. Before the resolver fix it found 2 imports and 593 unresolved imports, leaving every score at 0.0; after the fix it found 595 imports across 322 files with 0 unresolved imports.

| Rank | File | Importers | Lines | Score | Risk |
|---|---|---:|---:|---:|---|
| 1 | `packages/zod/src/v4/core/util.ts` | 85 | 1330 | 6.0 | MEDIUM |
| 2 | `packages/zod/src/v4/core/errors.ts` | 73 | — | 4.4 | MEDIUM |
| 3 | `packages/zod/src/v4/core/checks.ts` | 71 | — | 1.7 | LOW |

The before/after was measured in the browser by me, not estimated by Codex.

## Day to stage

| Day | Stage | Commit |
|---|---|---|
| 2 | Understand | `1ab8c32` |
| 3 | Plan | `f7a8857` |
| 4–10 | Build | `356a871`, `a0587fe`, `323753e`, `bd4408f`, `d8888f8`, `19d31b6`, `a10123d`, `eb80ebd` |
| 11 | Test | `3e20493` |
| 12 | Review | `668fdc0` |
| 13 | Document | `791d219` |
| 14 | Ship | `a614c9d` |
| 15 | Automate | `fc49736` |
| 16 | Ship | `v1.0.0` release |
| 17 | Document | `0052689` | models and reasoning effort recorded |
| 18 | Review | `a5dd29c`, `7ef20b6` | high-effort adversarial review, 6 findings, 3 fixed, 66 tests |

## What Codex did

- **Understand:** Prompt: define the problem, users, and acceptance checks; result: a PRD established the product scope and success criteria.
- **Plan:** Prompt: plan the build sequence and scoring approach; result: a project plan set the implementation order and froze the danger formula.
- **Build:** Prompt: implement the planned browser-based code map; result: folder loading, import and branch analysis, risk ranking, code inspection, blast radius, and stack trace matching shipped.
- **Test:** Prompt: cover the pure analysis helpers and edge cases; result: a test suite was added and now has 66 passing tests.
- **Review:** Day 12 self-review fixed three medium severity issues; Day 18 high-effort adversarial review recorded six findings, fixed three, and confirmed 66 passing tests.
- **Document:** Prompt: document the app, known limits, work log, and agent working rules; result: README, known limits, daily log, and AGENTS guide were recorded.
- **Ship:** Prompt: publish the app with GitHub Pages and prepare the v1.0.0 release; result: a Pages workflow deployed the live app and the v1.0.0 release was published.
- **Automate:** Prompt: verify the automated deployment path; result: GitHub Actions deploy run #2 completed successfully.

## What I verified myself

- The app was run in a browser to confirm the deployed interface loaded and its project mapping flow could be exercised.
- The app was run in a browser with a selected project to inspect the map and file details.
- The Stack Trace tab was run in a browser with a pasted trace to check frame matching and navigation.
- The deployed app was checked in a browser at the live URL.

## Known limits

- Scores are a prioritisation aid, not a defect predictor.
- Only JavaScript and TypeScript files are parsed.
- Parsing is regex-based, not a full AST analysis.
- Only relative imports are resolved; `tsconfig` path aliases are not.
- Very large folders may be slow to load or analyse.
- The Stack Trace tab needs a pasted trace; it cannot read your terminal.
- Import patterns or syntax outside the parser's supported patterns may be missed.
- Results depend on the files selected in the browser and do not account for runtime behaviour.

## How to reproduce

From the project directory:

```sh
npm install
npm test
npm run dev
```

## Models and reasoning effort

- **Configuration:** Codex CLI 0.174.0 used model `gpt-6-luna`, configured in `%USERPROFILE%\.codex\config.toml`.
- **Build effort:** `model_reasoning_effort = "low"` was the default for the build across Days 4–16.
- **Final review effort:** Reasoning effort was raised to High for the Day 18 adversarial review.
- **Why Low fit the build work:** Scaffolding followed the chosen stack and project plan; documentation recorded decisions already captured in the PRD and plan; and test generation turned stated helper behavior into concrete assertions. These were bounded tasks with explicit inputs and expected outputs.
- **Why the final review used High:** It surfaced six defects that the low-effort passes had missed: an argument-limit overflow from `Math.max(...files)` on large folders; a `NaN`/`Infinity` path in danger scoring; a missed TypeScript `import Foo = require('./foo')` form; UI wording that called a file safe without evidence; uncalibrated, folder-relative score scales presented with risk labels; and a Files-tab promise in the PRD that the plain-list UI did not meet.

| Stage | Effort | What it produced |
|---|---|---|
| Build (Days 4–16) | Low | The browser-based app, generated tests, and project documentation. |
| Final adversarial review (Day 18) | High | Six review findings, including large-folder, scorer, parser, and UI interpretation defects. |

The build was fast but shipped three reviewable defects that the later higher-effort pass caught; that pass recorded six findings in total.

## Codex capabilities used

- **AGENTS.md:** Project-specific working rules were recorded and used during the work.
- **Test generation:** Analysis-helper tests were added and expanded during the Test stage.
- **Self-review of its own diff:** Recorded in the Day 12 review history and the Day 18 adversarial review.
- **Multi-file edits:** Changes spanning application code, tests, and documentation are recorded in the project history.
- **Documentation generation:** README, PRD, plan, daily log, and release evidence were written or updated during the Document stage and subsequent reviews.
- **CI workflow authoring:** The GitHub Pages deployment workflow was authored during the Ship stage; its automated run was verified during the Automate stage.
