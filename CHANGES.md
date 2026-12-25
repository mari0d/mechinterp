# Review and changes · 22 December 2026 (UTC)

A review of the whole course, followed by fixes and new visual widgets. The state before any change is the first git commit, `Baseline: course as reviewed, before changes`.

## Review result

No mathematical errors were found and nothing was broken.

- Every worked example and all 72 problem answers in `math/course.txt` were re-derived by hand.
- `python3 -B math/build.py` and `node math/test.js` passed.
- The Python tests in `first-experiment/` passed (2 of 2) once NumPy was available. System Python has no NumPy, so they were run with `uv run --no-project --with numpy python -B -m unittest`.
- All six seeds score 48/48 on training tables and 16/16 on held-out tables. The seed-2 attention shares in the text (87.3% and 89.9%) match the weights.
- `START-HERE.html` and the experiment page load in headless Chrome.
- All 15 reading links returned HTTP 200.

## Changes made

### New pictures in the lesson widgets

Seven widgets showed only numbers. Each now draws what it computes. One more gained a shape.

| Lesson | Widget | What it now shows |
|---|---|---|
| 5 and home page | `matrix` | The input arrow, the two scoring rows, a shaded region for each winner and the dashed tie line. |
| 6 | `product` | Both matrices and the product as grids, with the active row, column and result cell highlighted. |
| 10 | `svd` | The circle of inputs of length 4 and the ellipse it becomes. The ellipse collapses to a line when the smaller stretch is dropped. |
| 12 | `gradient` | The loss curve, the slope at the start, and the step landing on the curve. Overshoot is visible. |
| 13 | `chain` | A flow diagram (x → h → s) with values going forward and slopes coming back, and the readout curve with its tangent. The gap between them is the attribution error. |
| 14 | `expectation` | Probabilities as bars on a number line, the mean as a balance point and a bracket for one standard deviation. |
| 17 | `signs` | The bar chart of sign counts under the null with the counted tail shaded. |
| 18 | `capstone` | A wiring diagram of the trained model. Line thickness shows attention and contribution. Zeroed and patched heads are marked. |

All of this is in `math/widgets.js`. The new widgets were checked by eye in headless Chrome at default and extreme slider values.

### Fixes

- **Worked solutions now state their answers.** Eight solutions explained the method without giving the final number. `math/build.py` now fails if any solution text does not contain its stored answer.
- **Build scripts read and write UTF-8 explicitly**, so they no longer depend on the platform default.
- **Case study provenance.** `case-study/README.md` now names the model, runner, shader libraries, machine and date. The raw score files and the comparison script are copied into `case-study/data/`. See that file for what was verified against the Codex agent transcript and what was not.
- **Case study question order.** The relative-L2 question pointed to lesson 8. It now points to lesson 3, where that measure is taught.
- **Lesson 3** uses 8,192 entries as its large-vector example, which matches the case study.
- **Git.** The folder is now a repository.

## Open at the end of the original review

Not done in this pass, in rough order of value for a visual or hands-on learner.

1. **Draggable arrows.** The vector, cosine, projection, eigenvector and SVD plots are still driven by sliders. Dragging the arrow tip would be more direct.
2. **Build the toy by hand.** A page where you set the 16 weights yourself to solve the room lookup, before seeing what training found.
3. **Watch training.** A step-through of `train.py` showing the weights and loss over the 900 steps.
4. **Eigenvector sweep.** Rotate an input around the circle and mark where input and output line up.
5. **Wiring diagram on the experiment page.** Lesson 18 has it. `first-experiment/first-experiment.html` does not yet.
6. **Tests for widget correctness.** `math/test.js` checks that widgets never print NaN and that stored answers are accepted. It does not check what the new drawings show.
7. **Answer tolerance is absolute** (±0.0005), so 0.0054 is accepted for 0.005.
8. **Markdown links** from the HTML course open as plain text in a browser.
9. **Case study measurements were not re-run.** The check was against saved files and the agent transcript.

## Outside material that suits visual learners

- 3Blue1Brown, *Essence of Linear Algebra* and *Essence of Calculus*, alongside lessons 3–13. His neural network series, including the attention chapters, before the experiment.
- Transformer Explainer (Georgia Tech Polo Club), a GPT-2 you can inspect in the browser.
- Neuronpedia, for browsing sparse-autoencoder features after the lesson 16 readings.
- The ARENA notebooks already in the reading list. Starting them at lesson 6 gives a hands-on track in parallel.

## Follow-up · 22 December 2026

Verified the original review against commit `cd12033`. The original reader, workbook, solutions and reading guide rebuilt byte-for-byte. The original Node checks, two toy model tests and six offline Swift probe tests passed. The archived score files, comparison script, layer table and chart matched the copies in oi-local.

### Completed

- Added draggable arrow tips to lessons 3, 4, 5, 7, 8, 9 and 10 and the home exercise. The sliders remain available for keyboard users. Lesson 9 now has a 360° sweep with four marked alignments and a button that advances to the next one.
- Added the [16-weight challenge](first-experiment/workshop.html). It checks every room and layout in all 16 tables, counts ties as misses and lets you inspect a failing input. The hints and one worked design are optional.
- Added a [training replay](first-experiment/workshop.html#training) recorded with NumPy. It includes seed 2 at initialization and after each of 900 gradient steps. Compare the weights, loss and correct counts. Switching modes keeps the manual design separate. Reloading the page clears the design.
- Shared a wiring diagram across the workshop, lesson 18 and the original experiment. Both patch buttons update the diagram. Attention lines show the original routing and the labels mark replaced outputs.
- Expanded the guide from 15 to 22 entries, including 3Blue1Brown, Transformer Explainer and Neuronpedia. The ARENA coding path starts alongside lesson 6. All 22 URLs opened during the check.
- Added formatted offline HTML companions for the workbook, solutions, study plan and case study. The Markdown files remain editable. See [the build instructions](README.md).
- Fixed the sign check in the solution builder. The reader accepts accurate fractions and decimal answers rounded to the precision entered, with at least three places for approximations. A submitted 0.0054 no longer passes for 0.005.

### Checks and scope

The numerical verification script recomputes 72 answers and checks the case study against saved scores and layer summaries. The expanded Node tests check geometry, slider mapping, shaded tails, matrix highlights and all 60 combinations in the lesson 18 wiring diagram. The four Python tests compare the browser calculations and recorded training trajectory with NumPy. Headless Chrome exercised dragging, the sweep, editing weights, training playback, patching and narrow layouts.

The archived case study was checked offline. No Qwen inference or new Swift measurements were run. The training replay is for the small synthetic model alone. The earlier raw layer arrays are unavailable, so the archived layer summaries cannot be regenerated from them here.

## Byte-stable rebuilds · 22 December 2026

Different NumPy installs disagreed in the last bits of their sums (up to about 5e-14 relative), so every rebuild rewrote `START-HERE.html`, `first-experiment/first-experiment.html` and `first-experiment/workshop.html`.

- `first-experiment/build.py` now rounds every exported number to nine significant digits. Rebuilds with NumPy 1.26.4 and 2.5.5 produced byte-identical files, and a second rebuild leaves `git status` clean.
- Rounding cannot rule out the noise ever straddling a rounding boundary. Measured on the current data, that is about a 1-in-3000 chance per rebuild on a new machine, and it would show as a one-digit diff.
- `first-experiment/test_workshop.py` compares each recorded training step at `rtol=1e-8` instead of `1e-10`, since the stored values now carry up to 5e-10 relative rounding.
- The lesson 18 numbers in `math/course.txt` and the asserts in `math/test.js` did not change. All checks pass.

## Commit history rewritten · 22 December 2026

Before the first push to GitHub, every commit's author and committer email was changed to the GitHub no-reply address, so all hashes changed. The old and new hashes are: `7e0fa5e` → `8757f8e`, `cf6f0b5` → `cd12033`, `b8ee2f6` → `5875bf4`, `81ed2ba` → `f7a3558`, `205d89c` → `3b15f96`. References in this file and `HANDOFF.md` use the new hashes.

## Lesson 18 animation, browser tests and CI · 22 December 2026

- **Lesson 18 plays the calculation step by step.** The capstone widget has a Step slider (1–6) and a Play button: input → attention → head outputs → readout → intervention → readout again. Values that have not been computed yet are faint and shown as `?`, so you can predict before each step. Moving dots show which way numbers flow. The intervention strip under the diagram shows where the replacement comes from: the second run's head output for a patch, or zero for an ablation. Each step has a caption with the arithmetic in actual numbers. The probability bars and readout appear at the last step. Motion is switched off for readers who ask their system for reduced motion.
- `wiring()` in `first-experiment/wiring.js` takes an optional `story` argument for this. Without it, the experiment and workshop pages draw the same diagram as before.
- `math/test_visuals.js` checks every step for all 6 seeds × 2 layouts × 5 interventions: what is hidden, when the donor value and "was" score appear, and that head outputs equal (1 − 2 × share) × (sum of value weights).
- **Repeatable drag test.** `math/test_browser.js` drives headless Chrome through `math/chrome.js` (no npm packages). It drags the handle on the home page and lessons 3, 4, 5, 7, 8, 9 and 10, taps the grid, checks that drags starting outside a plot do nothing, steps the lesson 9 sweep, plays and pauses lesson 18, and checks for sideways scrolling at 390 px and 1200 px.
- **One command for everything.** `./check.sh` rebuilds in order and runs all tests. `./check.sh --clean` also fails if the rebuild changed a tracked file, which catches stale HTML companions. GitHub Actions runs it on every push (`.github/workflows/check.yml`). markdown-it-py is pinned to 4.4.0 so companion pages build identically everywhere.

## Look and feel, proofreading · 22 December 2026

- **Colour by part of the course.** Algebra (rust), linear algebra (teal), calculus (plum), probability (blue) and the final experiment (amber) each have an accent. It colours the sidebar headings, the current lesson, section markers, formula rules, widget borders and readouts.
- **Progress you can see.** A strip of 18 bars across the top of each lesson shows where you are and which lessons are finished; each bar links to its lesson. Each sidebar entry shows four dots, one for each problem solved.
- **Small touches.** Dotted-paper background, a deeper header, raised widget cards with a pulsing "Try it" marker, the home picture drawing itself in, and a tinted card for solved problems. Motion respects the reduced-motion setting; print hides the new decorations.
- **Proofreading.** Fixed 11 of 12 findings from a read-through of the workshop, research plan and case study: clearer question 4 and its answer (it referred to a run the page never described), named columns instead of "the two final cosine values", consistent "eight then one", no link to a bare folder (which fails on a web host), and clearer wording in the plan and workshop. The rendered HTML companions had no rendering defects. Not changed: the case study still names the author's local probe folder, now labelled as outside the course.

## Published · 22 December 2026

The repository is public and served by GitHub Pages at https://mari0d.github.io/mechinterp/. `index.html` redirects to `START-HERE.html`, and `.nojekyll` makes Pages serve the files as they are.

## Lesson 00 and Go further · 22 December 2026

- **Lesson 00 · What is an LLM?** (`math/intro.txt`). For someone new to language models: a model guesses the next token, everything inside is arithmetic, and that's why the course teaches math. A Play-able widget follows one prediction through six steps (text → tokens → vectors → layers → scores → probabilities). Each step names the lessons whose math it needs. One prompt is the same Blue/Red seat lookup the course's toy model learns. The numbers are illustrative and labelled that way; scores are log probabilities plus a constant, so softmax reproduces the bars exactly (tested). The lesson then explains training as gradient descent, why we open the box, what the field of mechanistic interpretability is (features, circuits, superposition; probes, patching, sparse autoencoders, attribution graphs; who works on it and why), and how the course is laid out. It has no checked problems, so the course still has 72. It also appears at the start of the printable workbook.
- New learners' home button now starts at lesson 00, and lesson 01's back link points to it.
- **Go further** (`math/further.txt`, `#further`). 15 picks in four groups: deepen the math, build and watch, frontier research, find your path. Each pick has a Read/Watch/Explore/Build tag, what it adds, and one thing to try that ties back to a lesson. All 15 links were opened and their titles checked on 22 December 2026. Harvard's Stat 110 page refused automated access, so Seeing Theory replaced it. The picks are also appended to `READING-GUIDE.md`. Linked from the home page, the end of lesson 18 and the sidebar.
- Tests: Node renders both pages and moves every lesson 00 control. `test_visuals.js` checks each prompt's data and every step. The browser test plays lesson 00 and checks both pages at phone width (52 checks).

- Lesson 00 gained "Same input, same answer?": the calculation is deterministic, sampling and temperature add randomness, and floating-point reordering on GPUs can still flip near-ties under greedy decoding (the case study is a real instance). For experiments: compare scores, use greedy text, and measure the noise floor before trusting an effect. The calculator analogy became a compiled binary, which suits the security audience.

## Examples in your own terms · 22 December 2026

- **Optional background picker** on the home page: curious newcomer (the default), software developer, security researcher, scientist or data analyst, or hardware or electronics engineer. It is saved with progress; the sidebar shows the current choice with a link to change it. With no choice made, the course uses everyday examples and never asks again.
- **Seven concepts get an analogy per background** (`math/analogies.txt`): studying a black box, patching, ablation, probes, attribution, superposition and the noise floor. Each callout starts with a one-line definition, so it also works where the lesson has not named the concept yet. They appear in lesson 00 (4), lesson 8 (probe, ablation), 13 (attribution), 16 (ablation), 17 (noise floor) and 18 (ablation, patching). The printable workbook shows the everyday version. The security versions use the compiled-binary, NOP, breakpoint and taint-tracking parallels.
- Tests: Node switches through every background and checks every callout; the browser test checks that a choice survives a reload (53 browser checks).

## Side tutorial: speculative decoding · 25 December 2026

- New page `speculative/index.html`, linked from lesson 00, the home page and Go further. It covers why decoding is memory-bound, drafting and verifying in bulk, the rejection-sampling rule that keeps the output distribution identical, the expected speedup (1 − αᵏ⁺¹)/((1 − α)(1 + ck)), where the drafts come from (Medusa, EAGLE, prompt lookup, SpecInfer), determinism (linked to the case study), a practical section on Tern's drafting (k = 1, 82–91% accepted, about 31% less time per token, three kernel fixes for bit-identical output; numbers from Tern's own docs), and the 2024 side-channel result.
- Three widgets: step through one round (greedy or sampling, two texts, fixed random draws, Play); a visual proof that kept-plus-leftover always equals the target, with 4,000 simulated runs; and a timeline race of plain against speculative decoding with k, α and c sliders.
- Shared frame: the drawing helpers, saved settings, analogies, body markup and widget player moved from `reader.js` and `widgets.js` into `math/frame.js`, used by both pages. The background choice carries over. New analogy: speculation (the security version uses CPU speculative execution). All 9 reference links were opened and their titles and authors checked.
- Tests: `speculative/test.js` checks exact losslessness for 1,000 random distributions, simulation against the target, the tokens-per-round formula against simulated rounds, known rounds for fixed draws, and every widget state. The browser test plays the round widget and checks the page at phone width (56 checks).
- Review fixes from the Tern session, each checked against the paper or Tern's docs. The side-channel paragraph now matches arXiv 2411.01076: four schemes, over 75% accuracy at telling which of 50 known prompts was sent, datastore leak over 25 tokens/s, and fixed-size padding at 230× payload. The Leviathan card now cites Section 2.3 for the rule. Tern's three fixes are described correctly: two were about summation order and one about the dense/sparse attention switch. Added the mixture-of-experts caveat, Tern's 1.37 → 1.25 plain-steps-per-round example of reading weights once, the P(reject) step in the proof, the same-α assumption, where Tern's acceptance figures come from (plus about 88% in agent sessions), a note when the proof widget rescales q, and a timeline default of c = 0.05 so it shows 2.80× on load, matching the worked example.

## License · 25 December 2026

Code is MIT (`LICENSE`) and course content is CC BY 4.0 (`LICENSE-CONTENT`, the official text from creativecommons.org). The README explains the split. Every page, including the companions, the experiment, the workshop and the side tutorial, has a footer: © 2026 mari0d · content CC BY 4.0 · code MIT · source.

## Two more side tutorials · 25 December 2026

- **The KV cache** (`kv-cache/`): queries, keys and values; why keys and values can be kept; prefill against decode; cache size (Llama 3 8B: 128 KiB per token, 16 GiB at 128K) and four ways to shrink it (shared key-value heads, fewer bits, sliding windows, DeepSeek-V2's latent attention, plus vLLM's paging); exact-prefix prompt reuse; Tern's cache-reuse numbers and determinism checks; and the cross-user cache timing leaks (Gu et al. 2025: global sharing at seven providers including OpenAI; "The Early Bird Catches the Leak", 2024). Widgets: watch the cache fill (Play, cache on or off), size the cache, and see what a given edit invalidates.
- **Sparse autoencoders** (`sae/`): superposition, the SAE objective (ReLU encoder, L1 penalty), the sparsity–fidelity trade-off, shrinkage with TopK and JumpReLU as fixes, naming features by top examples and then by intervention, Anthropic's unsafe-code and backdoor features in Claude 3 Sonnet, Gemma Scope and Neuronpedia, and cautions (splitting, absorption, dark matter). Widgets: pack features into two dimensions and read them back; a toy SAE with a threshold slider, ReLU or JumpReLU, and a live sparsity–error curve; and name three illustrative security-flavoured features step by step, one of which is misnamed by its top examples. The toy's known limit, interference between features active together, is stated where it shows.
- New analogies: cache (the security version: shared caches leak timing, as in Flush+Reload) and dictionary (recovering symbols for a stripped binary).
- Side tutorials now share one template (`math/side.in`), one builder (`math/side.py`) and one Node harness (`math/sidetest.js`). All 15 new references were opened and their titles and authors checked; the claims were checked against the abstracts or the paper text.
- Tests: each tutorial has its own `test.js` (cache arithmetic and reuse bookkeeping; interference, shrinkage and JumpReLU exactness). The browser test loads all three side tutorials at phone width and plays each one's first widget (62 checks).

## Second-reader review of lesson 00 and the analogies · 25 December 2026

An independent review on a separate model (Fable); each finding was checked against the files before being applied.
- Lesson 00: the determinism example now separates the two effects in the case study, rounding (99.9904% → 99.9857% with the correct library) and a runtime fault (under 0.001% with the mismatched one), instead of presenting the fault as rounding. The methods pointer is corrected: probes and ablation are in lesson 8 and attribution in lesson 13, lessons 16 and 18 measure an ablation and a patch, and sparse autoencoders have a side tutorial. Lesson 17 was wrongly listed. Also: "attention heads" is introduced where first used; the noise-floor advice includes changes in batching or grouping (plain reruns can show zero variation); "mostly since 2020"; features "usually treated as" directions; superposition as a mix of features, not context-dependent meanings.
- Lesson 00 widget: layers are "mostly matrix multiplications, with simple non-linear steps between them"; attention also looks at the token itself and differs per layer; the Scores step no longer shows a score for the grouped "other words" row.
- Analogies: superposition no longer uses bit flags, tagged unions or time-division buses, which have no interference and so are the opposite of superposition. It now uses Bloom filters and feature hashing (developer), a Bloom-filter indicator blocklist with false positives (security) and overloaded CDMA (hardware). The dictionary analogies now go from few numbers to many features, approximately, and no longer imply that names come out (function recovery leaves sub_401000-style names). Security patching overwrites a register with the value from a donor run, rather than editing the program. The attribution gloss says "estimate, then confirm", and taint tracking notes that attribution also sizes each flow. The security cache analogy states that leaks need a cache shared between users. Black-box analogies say billions of numbers, matching lesson 00. The everyday patching analogy is clearer.
- The SAE tutorial no longer calls looking at top examples "a probe"; it says that, like a probe, it only reads.

## Persona round 01 · 25 December 2026

Five blind personas, one per background (newcomer, developer, security researcher, scientist, hardware engineer), reviewed the site through `reviews/site.js` without reading any source. They reported 74 findings; each was verified before fixing, and the full ledger with verdicts is in `reviews/persona-round01.md`. No wrong headline number, statistical method or calculation was found. The fixes, by class:
- Wrong pointers (lesson 2 cited for a geometric sum and for softmax; side tutorials labelled "after lesson 00"). Side tutorials must now declare their prerequisites, and the build refuses one that doesn't.
- Analogies that mapped the wrong mechanism, foremost the Spectre comparison for speculative decoding's leak, which two personas flagged independently; ten other analogy fixes.
- Captions that contradicted widget output; missing scope (paper temperature, padding, verification cost, decode time growing with context, batching, an observational comparison); the checker now accepts "x = −2" and gives specific feedback.
- Display and newcomer fixes: MiB units, a real graph for lesson 2, lesson 4 able to show a same-direction vector, lesson 13 showing the new activation, a plain short version of lesson 00's determinism section, definitions for the running example and the residual stream, the negative-exponent rule.
- New regression checks pin the checker, the captions, the units and the prerequisite rule.
