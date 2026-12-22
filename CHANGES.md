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

## Still open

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
