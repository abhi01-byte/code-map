# Code Map — Three-Week Plan

## Must-have (exactly 6)

1. **Browser-only folder intake:** let the user choose or drop a folder; read supported source files locally, with no upload or account.
2. **JavaScript/TypeScript file inventory:** list supported files and show a clear empty or unsupported-folder message.
3. **Import relationship scan:** identify simple relative imports between files in the folder; skip unresolved or unsupported syntax without crashing.
4. **Explainable danger score:** calculate each file's score from the formula below and show the two inputs behind it.
5. **Useful file view:** search the inventory, select a file, and view its source and direct import relationships.
6. **Basic stack trace lookup:** accept pasted text and match recognizable file paths and line numbers to files in the folder; label unmatched frames.

## Nice-to-have

- Sort or filter the file list by danger score.
- A small relationship view for the selected file and its direct neighbors.
- Line and column matching when both can be parsed reliably.
- Clear counts for skipped files and unresolved imports.

## Never in v1

- Editing, fixing, or executing source code.
- AI-generated explanations or recommendations.
- Uploading source, accounts, login, or cloud storage.
- Languages other than JavaScript and TypeScript.
- Whole-project interactive graph, automatic test impact analysis, history or git analysis, collaboration, or exports.
- Guessing at complicated aliases, build-system configuration, source maps, or every stack trace format.

## Build order

1. **Prove folder access and scope first.** Try representative folders in the intended browser and confirm files can be selected and read locally. This catches browser and folder-permission problems before building screens around an unsupported workflow.
2. **Make the file inventory.** Add supported-extension filtering, readable file paths, and useful empty/error states. Every later feature needs a trustworthy list of local files.
3. **Resolve simple relative imports.** Limit the first pass to common relative paths and extensions. This gives the risk score a concrete, inspectable basis without requiring a full build-system resolver.
4. **Add danger inputs and score.** Calculate and display the result and its inputs together. This makes prioritization explainable and lets a beginner inspect whether the inputs make sense.
5. **Add search and selected-file source view.** This turns analysis into a usable way to find and inspect a file.
6. **Add basic stack trace matching last.** It is a separate input and matching problem; keep it to common local paths and line numbers, and label misses honestly. If time is short, stop after the first five items and ship a coherent risk explorer rather than a half-finished trace tool.

## Riskiest assumption and week-one test

**Assumption:** A beginner can reliably select a project folder in the target browser and the browser can expose enough supported files for local analysis without uploading them.

**Cheapest test:** In week 1, make a throwaway browser page with a folder picker and drop zone, then try it with three small, real JS/TS folders: one flat folder, one nested folder, and one containing unrelated files. Check whether the browser exposes the expected relative paths and file contents, whether permission behavior is understandable, and whether the source stays local. Ask one beginner to perform the folder selection without coaching. Record blockers; do not build the risk UI until this works in the intended target browser.

## Danger formula

**danger = messiness (0-10) x importance (0-10) / 10**

- **LOW:** 0 to less than 3.0
- **MEDIUM:** 3.0 to less than 7.0
- **HIGH:** 7.0 to 10.0

Messiness and importance are each scored from 0 to 10. For v1, keep the inputs simple and visible: messiness is a small, documented code-size/complexity proxy; importance is based on the number of files that directly import this file, scaled to 0–10 within the selected folder. These are prioritization hints, not predictions of defects. A zero on either input yields zero danger by the formula.

## Weekly checklist

### Week 1 — Validate the foundation

- [ ] Test folder picker and drop behavior in the target browser with three representative folders.
- [ ] Confirm JS/TS files and relative paths can be read locally; record browser limitations.
- [ ] Show the file inventory, supported extensions, and empty/error states.
- [ ] Decide the documented, simple messiness proxy and importance scaling before presenting scores.
- [ ] End the week with a go/no-go decision on folder access; reduce scope if access is unreliable.

### Week 2 — Deliver the risk explorer

- [ ] Resolve common relative imports and expose unresolved relationships as skipped.
- [ ] Calculate danger scores with visible inputs and LOW, MEDIUM, HIGH labels.
- [ ] Add searchable file inventory and selected-file source view.
- [ ] Walk through one small project by hand and confirm relationships and scores are explainable.
- [ ] Keep graph polish out until these core flows are usable.

### Week 3 — Close the loop and ship

- [ ] Add basic pasted stack trace matching for common paths and line numbers.
- [ ] Mark unmatched frames clearly; avoid silently claiming a match.
- [ ] Have a beginner complete folder selection, find a risky file, inspect it, and match a trace without coaching.
- [ ] Fix only blockers in the six must-haves; move remaining defects and ideas out of v1.
- [ ] Confirm the app does not execute or upload source, then prepare a small v1 release.
