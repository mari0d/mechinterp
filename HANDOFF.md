# Handoff · 2026-12-22 (UTC)

For the Claude session taking over this course. Read this, then `CHANGES.md`, then `README.md`.

## State

- Clean working tree on `main`. `b8ee2f6` is the last content commit; the commit after it adds only this file.
- All builds and tests pass at `b8ee2f6` (commands below).
- You are the only writer. The Codex session that built the course has been stopped. Do not expect anyone else to edit this folder.

## What this is

An offline course that takes a learner from Algebra I to a first mechanistic interpretability experiment. 18 lessons, 72 checked problems, one interactive widget per lesson, a toy two-head attention model, and a case study from a real Qwen 4 runtime comparison.

The owner is the learner. They describe themselves as a visual and mechanical learner, so prefer pictures and things to move over more prose. They want concise answers.

## Layout

| Path | Role |
|---|---|
| `math/course.txt`, `math/readings.txt` | Lesson and reading sources. Edit these. |
| `math/widgets.js`, `geometry.js`, `reader.js`, `reader.in`, `styles.css` | Reader source. |
| `first-experiment/train.py`, `lesson.in`, `workshop.in`, `workshop.js`, `wiring.js` | Toy model, patching experiment and workshop source. |
| `START-HERE.html`, `READING-GUIDE.md`, `math/Workbook.md`, `math/Solutions.md`, every other `.html` | Generated. Never edit by hand. They are tracked in git. |
| `case-study/` | Saved measurements and write-up. `data/` holds copies of the raw score files. |

## Build and test

System Python has no NumPy, so use `uv`. In zsh, define a function; a command stored in a variable will not word-split.

```sh
py() { uv run -q --no-project --with numpy --with markdown-it-py python -B "$@"; }
py first-experiment/build.py      # experiment and workshop, embeds weights
python3 -B math/build.py          # reader, workbook, solutions, reading guide
py math/companions.py             # HTML copies of the Markdown companions
node math/test.js                 # reader, answers, drawings
py math/verify.py                 # recomputes all 72 answers independently
py -m unittest discover -s first-experiment
```

Rebuild in that order, because the reader embeds the experiment's weights. To look at a page, Chrome is at `/Applications/Google Chrome.app`; `--headless=new --screenshot` works on `file://` URLs.

## Known gaps, in the order I would take them

1. **Rebuilds are not byte-stable.** The embedded weights differ in the last digit (about 1e-15) between NumPy installs, so three generated files show noise in `git diff`. Rounding the weights on export in `first-experiment/build.py` should fix it. The lesson 18 numbers in `course.txt` and the asserts in `math/test.js` depend on those weights, so re-run everything after.
2. **No repeatable drag test.** Real mouse drags were checked once by hand through the Chrome DevTools protocol on lessons 3, 4, 5, 7, 8, 9 and 10. The Node tests cover the coordinate mapping only.
3. **HTML companions can drift.** Nothing fails if a `.md` is edited and `math/companions.py` is not re-run.
4. **Prose not proofread.** The new workshop text and the four generated companion pages were not read line by line.
5. **Case study measurements were not re-run.** They were checked against saved files and the agent transcript only. See the provenance section in `case-study/README.md`.

## Rules worth keeping

- The build fails if a worked solution does not state its stored answer, with the right sign. If you change a problem, change its answer text too.
- A widget that draws something should get a check in `math/test_visuals.js`.
- Look at a new widget in a browser before calling it done. The Node tests use a fake DOM and cannot see layout.
- Record what you change in `CHANGES.md`, and commit when a piece of work is finished and passing.

## Outside this folder

- The case study's source data, build notes and replay steps live in `~/projects/oi-local/qwen/benchmarks/analysis_v1/swift_probe/`. That project is separate. Read it if needed; do not edit it from here. Its `HANDOFF.md` describes an unfinished Ollama versus Swift comparison that is not part of this course.
- The Codex transcript that produced the course and the measurements is `~/.codex/sessions/2026/12/13/rollout-2026-12-13T17-37-27-*.jsonl` (about 45 MB; search it, do not read it whole).

## Suggested first action

Run the build and test block above to confirm a green start, then take gap 1.
