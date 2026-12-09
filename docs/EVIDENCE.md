# Release Evidence

## Release details

- Live URL: https://abhi01-byte.github.io/code-map/
- Release: v1.0.0
- Test count: 64 tests passed across 7 test files (`npm test`)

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

## What Codex did

- **Understand:** Prompt: define the problem, users, and acceptance checks; result: a PRD established the product scope and success criteria.
- **Plan:** Prompt: plan the build sequence and scoring approach; result: a project plan set the implementation order and froze the danger formula.
- **Build:** Prompt: implement the planned browser-based code map; result: folder loading, import and branch analysis, risk ranking, code inspection, blast radius, and stack trace matching shipped.
- **Test:** Prompt: cover the pure analysis helpers and edge cases; result: a test suite was added and reached 63 passing tests.
- **Review:** Prompt: review the implementation for defects and fix findings; result: three medium severity issues were fixed and the suite reached 64 passing tests.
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

- Codex model by stage (scaffold, features, tests, review, docs): not recorded in the git log or project files.
- Reasoning effort by stage: not recorded. The project record does not confirm heavy effort for the danger formula or cycle-safe blast-radius traversal, or standard effort for scaffolding and docs.
- Concrete higher-effort outcome: not recorded. The Day 6 import fix, Day 8 messiness rescale, and Day 10 trailing-segment matching are recorded as changes, but no source records that a particular effort setting changed the outcome.
- Human decisions: not recorded in the git log or project files for who chose the project idea, danger formula thresholds, or browser-only/serverless direction. The PRD documents a browser-only, no-upload product scope and the plan documents the formula, but neither attributes those choices to a person.

## Codex capabilities used

- AGENTS.md: the file is present and contains project-specific working rules; use by Codex is not recorded.
- Self-review of its own diff: recorded in the Day 12 daily log and EVIDENCE.md review entry.
- Test generation: recorded by the Day 11 commit and the Test entry above.
- Multi-file refactor: not recorded as such.
- Documentation generation: recorded by the Day 13 commit and the Document entry above.
- CI workflow authoring: not recorded. The Day 14 commit authors a GitHub Pages deploy workflow; the project files do not identify it as CI workflow authoring.
