# Handoff · 2026-12-25 (UTC)

For the Claude session taking over this course. Read this, then `CHANGES.md` (newest sections at the bottom), then `README.md`.

## State

- `main` is clean and pushed. All builds and tests pass (`./check.sh --clean`), and GitHub Actions runs the same check on every push.
- The repo is **public**: https://github.com/mari0d/mechinterp, served by GitHub Pages at https://mari0d.github.io/mechinterp/. Anything you push is world-readable, so keep private or customer material out.
- Licenses: code is MIT (`LICENSE`), course content is CC BY 4.0 (`LICENSE-CONTENT`). Every page has a footer saying so.
- Commits use the GitHub no-reply email (`8285243+mari0d@users.noreply.github.com`, set in this repo's git config). GitHub rejects pushes that contain the owner's real email.
- You are the only writer in this folder. A separate Claude session works on Tern (github.com/mari0d/tern) and may review content that mentions Tern.

## Who it is for

The owner is the learner: visual and mechanical, and they prefer pictures and things to move over prose. They want concise answers. The target audience is security researchers, so analogies must be technically accurate; reverse engineering, patching and tracing fit well. Other backgrounds are served through the background picker.

## What is here

- **Lesson 00, What is an LLM?** (no problems) explains next-token prediction, why the math is needed, determinism and sampling, and what mechanistic interpretability is.
- **18 lessons with 72 checked problems,** one widget each. Lesson 18 plays the forward pass step by step and patches or ablates a head of a real trained toy model.
- **Background picker** (optional; everyday examples are the default): curious, developer, security, science, hardware. Concepts get an analogy per background as callouts (`% key` lines in the lesson sources).
- **Go further:** checked external picks, plus the side tutorials.
- **Side tutorials** (see the layout below), each with interactive widgets and its own tests. Speculative decoding was reviewed for accuracy by the Tern session.
- **Workshop and patching experiment** (`first-experiment/`), and the **Qwen case study** (`case-study/`).

## Layout

| Path | Role |
|---|---|
| `math/course.txt`, `readings.txt`, `intro.txt`, `further.txt`, `analogies.txt` | Content sources. Edit these. In lesson bodies: `##` heading, `=` formula, `>` tip, `@ name` widget, `% key` analogy callout. |
| `math/frame.js` | Shared by the course and side tutorials: drawing helpers, saved state (progress and background), analogies, body markup, widget player with Play. |
| `math/widgets.js`, `geometry.js`, `reader.js`, `reader.in`, `styles.css` | Course reader. |
| `first-experiment/train.py`, `lesson.in`, `workshop.in`, `workshop.js`, `wiring.js` | Toy model, experiment and workshop. `wiring()` takes an optional `story` for lesson 18's steps. |
| `speculative/`, `kv-cache/`, `sae/` | Side tutorials. Each has `lesson.txt` (title, goal, optional `after:` line, then the body), `reads.txt` (checked references), `widgets.js` and `test.js`. `math/side.py` builds every `index.html` from the shared template `math/side.in`; `math/sidetest.js` is the shared Node harness (`sweep()` tries every control). To add one, create the folder and add its name to `TUTORIALS` in `side.py`, the loop in `check.sh` and the list in `math/test_browser.js`. |
| `START-HERE.html`, `READING-GUIDE.md`, `math/Workbook.md`, `math/Solutions.md`, every other `.html` | Generated and tracked. Never edit by hand. |
| `index.html`, `.nojekyll` | Hand-written Pages entry. |
| `check.sh`, `.github/workflows/check.yml` | Build and test everything; CI. |
| `math/chrome.js`, `math/test_browser.js` | Headless-Chrome driver (no npm packages) and the real-browser tests. |
| `reviews/` | Persona review rounds: `site.js` lets blind personas read, operate and screenshot the site without seeing the source; `persona-round01.md` is the first round's ledger (lenses, findings, verdicts). Use the `persona-round` skill for the next round and aim it at lenses and pages not yet covered. |

## Build and test

```sh
./check.sh            # build experiment → reader → companions → side tutorials, then every test incl. Chrome
./check.sh --clean    # also fail if a rebuild changed tracked files (what CI runs)
SKIP_BROWSER=1 ./check.sh
```

System Python has no NumPy, so `check.sh` uses `uv`. It needs Node 22 or later and Chrome.

## Rules worth keeping

- The build fails if a worked solution does not state its stored answer, with the right sign.
- A widget that draws something gets a check in a test file, and you look at it in Chrome before calling it done (`math/chrome.js` can take screenshots).
- Open every new external link and check its title before adding it. Verify facts against primary sources.
- Illustrative numbers must be labelled as illustrative.
- Use targeted `git add <paths>`, log changes in `CHANGES.md`, commit when a piece is finished and passing, and push. Pages redeploys in about a minute.
- Credit the owner as "mari0d" on pages, not by their full name.

## Open items

1. ~~**Independent read of lesson 00 and `analogies.txt`.**~~ Done 2026-12-25; see `CHANGES.md`.
2. **Scheduled link check:** a weekly Action that opens every external link and opens an issue on failure.
3. **Accessibility pass:** keyboard use of every widget, contrast of the grey text, screen-reader labels.
4. **Case study measurements were never re-run;** they were checked against saved files only. This needs `~/projects/oi-local`, which is a separate project.

## Outside this folder

- `~/projects/oi-local/qwen/benchmarks/analysis_v1/swift_probe/`: the case study's source data. Read only.
- `~/projects/nsm-lm/HANDOFF.md`: an unrelated project proposal ("Zeekspeak"), handed off separately. Never commit it here.
