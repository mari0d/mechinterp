# Handoff · 2026-12-22 (UTC)

For the Claude session taking over this course. Read this, then `CHANGES.md`, then `README.md`.

## State

- Clean working tree on `main`. `5875bf4` is the last content commit; the commit after it adds only this file.
- All builds and tests pass at `5875bf4` (commands below).
- You are the only writer. The Codex session that built the course has been stopped. Do not expect anyone else to edit this folder.

## What this is

An offline course that takes a learner from Algebra I to a first mechanistic interpretability experiment. 18 lessons, 72 checked problems, one interactive widget per lesson, a toy two-head attention model, and a case study from a real Qwen 4 runtime comparison.

The owner is the learner. They describe themselves as a visual and mechanical learner, so prefer pictures and things to move over more prose. They want concise answers.

## Layout

| Path | Role |
|---|---|
| `math/course.txt`, `math/readings.txt` | Lesson and reading sources. Edit these. |
| `math/intro.txt`, `math/further.txt` | Lesson 00 ("What is an LLM?", no checked problems) and the Go further picks. Edit these. Check every new link opens before adding it. |
| `math/widgets.js`, `geometry.js`, `reader.js`, `reader.in`, `styles.css` | Reader source. |
| `first-experiment/train.py`, `lesson.in`, `workshop.in`, `workshop.js`, `wiring.js` | Toy model, patching experiment and workshop source. |
| `START-HERE.html`, `READING-GUIDE.md`, `math/Workbook.md`, `math/Solutions.md`, every other `.html` | Generated. Never edit by hand. They are tracked in git. |
| `index.html`, `.nojekyll` | Hand-written. Send GitHub Pages visitors to `START-HERE.html`; skip Jekyll. |
| `speculative/lesson.txt`, `reads.txt`, `widgets.js`, `page.in` | Side tutorial on speculative decoding. `build.py` makes `index.html`; it shares `math/frame.js`, `styles.css`, `geometry.js` and `analogies.txt` with the course. `test.js` checks its math and widgets. |
| `case-study/` | Saved measurements and write-up. `data/` holds copies of the raw score files. |

## Build and test

System Python has no NumPy; `check.sh` runs everything through `uv` in the right order.

```sh
./check.sh            # build experiment → reader → companions, then all tests incl. Chrome
./check.sh --clean    # also fail if a rebuild changed tracked files (GitHub Actions runs this)
```

Rebuild in that order, because the reader embeds the experiment's weights. To look at a page, Chrome is at `/Applications/Google Chrome.app`; `--headless=new --screenshot` works on `file://` URLs.

## Known gaps, in the order I would take them

1. ~~**Rebuilds are not byte-stable.**~~ Fixed: exports are rounded to nine significant digits. See `CHANGES.md`.
2. ~~**No repeatable drag test.**~~ Fixed: `math/test_browser.js` (driver in `math/chrome.js`).
3. ~~**HTML companions can drift.**~~ Fixed: `./check.sh --clean` in CI fails on any stale generated file.
4. ~~**Prose not proofread.**~~ Done; see `CHANGES.md`.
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
