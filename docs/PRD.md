# Code Map — Product Requirements

## 1. Problem

Joining a team with an undocumented JavaScript or TypeScript codebase makes even a small change feel risky because the new developer cannot quickly see which files are central or fragile. When a bug report includes a stack trace, they also have to guess where each frame maps into the source they were given. Code Map lets them inspect a local folder to find likely change risks and locate stack-trace frames without sending source code anywhere.

## 2. What people do today, and why it fails

Developers commonly search filenames and text, click through imports by hand, read whatever documentation exists, ask teammates, and paste stack traces into an editor or debugger. These methods depend on prior knowledge, complete docs, or time from busy teammates; they reveal relationships only one file at a time and make it easy to miss a file used throughout the project. A stack trace may refer to a different path or line numbering than the local source, and manually matching every frame is slow and error-prone. General-purpose code hosts and analysis services can help, but require setting up a repository or sharing source, which is a poor fit for a quick, private inspection of a folder.

## 3. User stories

1. As a developer new to a team, I want to drop a source folder into Code Map, so that I can begin exploring without setting up a repository or build.
2. As a developer assessing a change, I want to see files with many incoming or outgoing relationships, so that I can identify likely high-impact places to edit.
3. As a developer unfamiliar with a project, I want to see how files connect to one another, so that I can follow important paths through the codebase.
4. As a developer investigating an incident, I want to paste a stack trace, so that I can find the corresponding source files and frames.
5. As a developer debugging a failure, I want stack-trace matches to show the relevant file and line when available, so that I can open the likely location directly.
6. As a developer reviewing a risky file, I want to see why Code Map flagged it, so that I can judge the signal instead of relying on an unexplained score.
7. As a developer handling private source, I want analysis to happen in my browser, so that the folder is not uploaded to a service.
8. As a developer checking a project quickly, I want unsupported files and analysis limitations to be clear, so that I know what the results do and do not cover.

## 4. Explicitly out of scope

- **Code fixing:** Code Map helps a person inspect and navigate code; automatic edits would change the tool from analysis into a code-modification workflow and could introduce unreviewed behavior.
- **AI:** The product should provide explainable results from source structure and matching rules. AI-generated interpretations are unnecessary for the core job and could make risk findings harder to verify.
- **Running the code:** Execution can have side effects and requires project-specific dependencies and configuration. Code Map is for static inspection of a dropped folder.
- **Uploads:** Source stays on the user's device; sending it to a server would violate the browser-only, private inspection model.
- **Login:** A local inspection tool should work immediately without accounts, identity setup, or storing user profiles.
- **Languages beyond JavaScript and TypeScript:** Supporting more languages requires language-specific parsing and analysis. The first version focuses on `.js`, `.jsx`, `.mjs`, `.cjs`, `.ts`, `.tsx`, `.mts`, and `.cts` source files.

## 5. App tabs

1. **Risk Map** — A navigable overview of the analyzed files, with higher-risk or highly connected files made easy to spot. Selecting a file shows the signals behind its risk ranking and the files connected to it. Risk is a prioritization aid, not a guarantee that a change will break.
2. **Files** — A searchable, filterable file list with each file's risk indicators and supported source details. Selecting a file opens its source context and lets the user move to related files.
3. **Stack Trace** — A text area for pasting a stack trace and a results view that maps recognizable frames to files in the dropped folder, showing line and column when available. Unmatched frames are identified as unmatched rather than silently omitted.

## 6. Acceptance checks (manual)

1. Open the app and drop a folder containing JavaScript or TypeScript files. Confirm that it reports the folder's files and presents analysis without asking for an account or project setup.
2. In **Risk Map**, select a file marked as risky. Confirm that the app shows the signals behind its ranking and lets you inspect connected files.
3. In **Files**, search for a known filename and select it. Confirm that the matching file is shown and that its source context or related-file navigation is available.
4. Paste a stack trace containing a path and line number for a file in the folder. Confirm that the frame maps to that file and line, and that a frame with no matching local file is visibly marked unmatched.
5. Drop a folder containing a non-JavaScript/TypeScript file alongside supported source files. Confirm that the supported files can still be inspected and the unsupported file is clearly identified or excluded with an explanation.
