# Persona round 01 · 2026-12-25

Five blind personas, one per background in the course's picker. They saw the site only through `reviews/site.js`, which drives headless Chrome to print visible text, list and set widget controls, take screenshots and submit answers. They never read the source, which holds the answers. They ran in parallel and did not see each other's findings. Every finding was checked against the files before any fix.

| Run | Lens | Pages | Findings |
|---|---|---|---|
| persona-dana-reads-every-word-in-order | curious newcomer | home, 00, 1–3, speculative | 23 |
| persona-priya-skims-to-widgets | developer | widgets in 00, 4, 6, 13, 18, side tutorials, workshop | 15 |
| persona-marcus-checks-every-claim | security researcher | 00, 8, 13, 16–18, side tutorials, case study | 12 |
| persona-elena-audits-the-numbers | scientist | 14–18, 00, speculative, kv-cache | 10 |
| persona-kenji-maps-to-own-domain | hardware engineer | 00, side tutorials, 8, 13, 17, 18 | 14 |

No persona found a wrong headline number, a wrong statistical method or a broken calculation. The defects were in cross-references, scope, analogies, captions and widget visuals.

## Classes found

- **A · wrong pointer.** Text sends the reader to a lesson that does not teach the thing: "geometric sum (lesson 2)", "softmax (lessons 2 and 15)", and side tutorials labelled "after lesson 00" that need lessons 4 or 14–15. *Fixed*; `math/side.py` now refuses a side tutorial without an `after:` line naming its prerequisites.
- **B · analogy maps the wrong mechanism.** Marcus and Kenji independently flagged speculative decoding's leak compared to Spectre; the mechanism is data-dependent timing, not leftover microarchitectural state. Also: a Bloom-filter blocklist (it would saturate), a CPU cache for the KV cache (the KV cache lives in main memory), a scope probe on one node (features are directions across many numbers), NOP versus forcing a return value, taint tracking (which over-approximates, while gradients can miss a flow), the noise floor as a hard threshold (repeats reveal smaller effects). *All fixed* in `math/analogies.txt` and the side-tutorial text.
- **C · caption contradicts output.** The SAE packing caption described an active feature when none was active; the encode/decode caption promised exact rebuilds for inputs where none is possible; the speculative race hint did not change at settings where it no longer applied. *Fixed*, each pinned by a test.
- **D · scope missing.** The paper's 75% figure holds at temperature 0.3; fixed padding closed the leak (to chance) rather than "nearly"; the speedup formula assumes free verification; decode time per token grows with context (it doubles at 128K for Llama 3 8B); batching changes the picture; Tern's 228 s against 1.6 s is observational; "taking apart a compiled program to recover its source" overstates the field. *Fixed.*
- **E · checker feedback.** A correct answer written "x = −2" was rejected, and every wrong answer got the same "check the signs" message. *Fixed*: `x =` and `≈` prefixes are accepted, and feedback now distinguishes a sign error, a near miss and a wrong answer. Pinned in `math/test.js`.
- **F · units and display.** "0 GiB" for a 4 MiB cache, a column cut off at the right, a label overlapping a curve, a widget unable to show its own point (lesson 4 could not keep the angle while changing the length). *Fixed.*
- **G · newcomer gaps.** Undefined "reader", "Blue/Red", "coordinate" and "residual stream"; no general rule for negative exponents; the Python aside; the lesson 2 widget without a picture; the determinism section too dense for a first reading. *Fixed.*

## Verdicts by finding

Legend: F fixed · R refuted · D deferred or design call · = duplicate.

**Dana (newcomer):** 1 home exercise before lesson 00, F (pointer to lesson 00 added; the order is a design call). 2 "arrow" with no arrow shown, F. 3 attention labels add to 86%, F (labels down to 5%, self-share stated). 4 lesson 2 cited for softmax, F. 5 determinism too dense, F (short version first). 6 field paragraph dense, F (scoped). 7 "bank" superposition analogy, F (now the crowded party); the duplicate black-box callout on the home page, D. 8 Blue/Red and "reader" undefined, F. 9 "coordinate" in lesson 1's task, F. 10 "x = -2" rejected, F. 11 "3/8" accepted for "write as a decimal", D (fractions are accepted everywhere on purpose). 12 one message for every wrong answer, F. 13 Python aside, F. 14 negative exponent rule missing, F. 15 ln of a number between 0 and 1, F (ln is increasing). 16 lesson 2 widget without a graph, F. 17 lesson 3 jargon, F. 18 lesson 3 widget: ambiguous "distance moved" and no relative change shown, F; tick numbers and the uneven slider ranges, D (the ranges keep the sum on the grid). 19 speculative tutorial labelled "after lesson 00", F. 20 "geometric sum (lesson 2)" and "α^5", F. 21 "·" and "draw" unexplained, F. 22 proof-widget sliders at 1 and 1, R (the widget already says q is rescaled). 23 Tern jargon for newcomers, D.

**Priya (developer):** 1 race widget loses "+n" at small scale; static hint; label wrap, F. 2 SAE packing with a stale selection, F. 3 SAE encode with two features, F. 4 rebuild arrow the same colour as feature 2; sparkline without axes, F. 5 lesson 4 cannot keep the angle while changing the length, F (range ±8, grid radius 9). 6 lesson 13 never shows the new h, F. 7 lesson 6 "predict" with the answer visible, F (reworded). 8 lesson 18 label placement and mixed decimals, D (cosmetic; trailing zeros are trimmed site-wide). 9 KV size "0 GiB", F. 10 KV grid column cut off; "1× more", F. 11 proof outline crossing the legend, F. 12 round widget text shows rejected tokens at step 3, D (they are greyed until step 4). 13 SAE naming caption against its section header, F. 14 lesson 00 tag order and step-6 lesson pointer, = Dana 4. 15 workshop number inputs not exposed by the tool, D (tool gap, not a site defect).

**Marcus (security):** 1 Spectre comparison, F. 2 Bloom-filter blocklist, F. 3 temperature scope of the 75%, F. 4 padding wording, F. 5 "recover its source code", F. 6 taint versus attribution, F. 7 NOP versus return 0, F. 8 SAE encoder equal to the decoder directions, F. 9 "first large SAE study", F. 10 shared tokenizer, F ("in the classic method"). 11 SAE images-of-bypassing claim unverified, R (confirmed in the paper's text: "The unsafe code feature activates for images of people bypassing security measures"). 12 Tern figures rest on one person's logs; 23.6 against 23.7 ms, F (the two measurements are now labelled separately); single-source data, D.

**Elena (statistics):** 1 1.8/1.25 is 1.44, not 1.45; 1.377 rounds to 1.38, F. 2 independence compared the conditional with the wrong probability, F. 3 "winning score stays the same", F (top-ranked token). 4 noise floor as a hard threshold, F. 5 Tern's 228 s confounded, F. 6 generic feedback, = Dana 12. 7 "0.07" and "0.0700" rejected, F (the near-miss message now tells the reader to give three decimal places; the rule itself is a design call, D). 8 MiB and the 48 GiB budget, F (= Priya 9). 9 trimmed zeros, mixed decimals, "crosses it", F for "falls below it"; trimming, D. 10 intermittent tool error, D (harness).

**Kenji (hardware):** 1 CPU cache, F (tap delay line). 2 time per token grows with context, F. 3 batching missing, F. 4 roofline limit, F. 5 48 GiB budget, MiB, F; stacked bars and quantisation scale factors, D. 6 verify cost in the formula, F (stated; no extra slider). 7 Spectre, = Marcus 1. 8 99.9904% to 99.9857% as "only", D (the wording now calls it rounding, against the fault). 9 noise floor against a sign test, F (gloss now about variation and repeats). 10 CDMA without sparsity, F. 11 despreading against sparse recovery, F. 12 scope probe on one node, F. 13 lifting a component, F. 14 small-signal gain, F.

## What a persona round could not check

The workshop's number inputs (not exposed by the tool), touch use on phones, screen readers, and whether a real newcomer can finish the course. Three to five personas are not a sample, so convergence is a qualitative signal, not a rate.
