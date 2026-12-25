# Mechanistic interpretability from Algebra I

Open [Start here](START-HERE.html) in your browser, or use the online copy at https://mari0d.github.io/mechinterp/. The lessons and experiments run offline without installation. The linked papers require internet access.

**For today, take 25 minutes.** Use the first exercise on the home page. Multiply the two scoring rows by the same input on paper. Before you move the second slider to zero, predict which row will win. Explain the change in one sentence. Come back to lesson 1 if the signs or fractions are confusing.

New to language models? Start with **lesson 00, What is an LLM?** It follows one prediction from text to probabilities, shows which lessons' math each step needs, and explains what the field of mechanistic interpretability does. When you finish, the **Go further** page lists books, videos, tools and current research. Side tutorials cover [speculative decoding](speculative/index.html) (how a big model writes faster without changing what it writes), [the KV cache](kv-cache/index.html) (why long prompts are slow and why prompt reuse matters) and [sparse autoencoders](sae/index.html) (how features are found).

## Choose your pace

The home page suggests nine weeks, with two new lessons and one review session per week. Take extra time on lessons 4–8. When you can compute a score and remove a vector component, try the [15-minute attention experiment](first-experiment/first-experiment.html). You can return to it after lesson 18 to measure the changes in probability.

| Lessons | Practice |
|---|---|
| 1–2 | Work through signed arithmetic, functions, powers, sums and logarithms. |
| 3–8 | Draw vectors, compute dot products and cosine similarity, multiply matrices, switch bases and remove a direction. |
| 9–10 | Find eigenvectors and use singular value decomposition (SVD) to simplify a matrix. |
| 11–13 | Trace how a small change propagates using derivatives, gradients and the chain rule. |
| 14–17 | Estimate effects and uncertainty, turn scores into probabilities, measure KL divergence and run a paired sign test. |
| 18 | Compare removing a head with copying its output from another example. |

## Learn by moving the pictures

- In lessons 3–5 and 7–10, drag the ring on the grid or use the sliders. In lesson 9, rotate the arrow. Four angles give two lines. Explain why.
- After lesson 6, [set the 16 weights](first-experiment/workshop.html). Can you get all 64 answers right without looking at the trained model? The hint includes one possible solution.
- After lesson 12, [watch seed 2 train](first-experiment/workshop.html#training). Step 0 shows initialization. Each subsequent frame uses a recorded update from the Python model. Compare the weights, loss and scores at steps 30, 80 and 900.
- In lesson 18, press Play to watch the numbers travel through the trained model step by step, then see a patch or ablation change the answer.
- In [the patching experiment](first-experiment/first-experiment.html), follow the signed contributions through the wiring diagram. Try patching both heads before changing the room.
- In the [visual reading track](START-HERE.html#readings), follow 3Blue1Brown alongside the math, start the optional ARENA exercises in lesson 6, then try Transformer Explainer in lesson 15 and Neuronpedia after the lesson 16 readings.

## Other ways to study

- [Workbook](math/Workbook.md) and [worked solutions](math/Solutions.md) for paper practice.
- [Reading guide](READING-GUIDE.md) with a question or activity for each reading. Begin with *Zoom In*.
- [Four-week research plan](first-experiment/README.md) for moving from the toy model to an experiment of your own.
- [Qwen case study](case-study/README.md) with measured layer similarities and questions about what the evidence can establish.

The browser saves progress locally when permitted. Keep your own notes if you move the file or clear browser data. For each experiment, record your prediction, the one thing you changed, the measured result and what would change your mind.

## Maintaining the course

The generated HTML works offline without setup. To rebuild everything and run every test, install [uv](https://docs.astral.sh/uv/), Node 22 or later and Chrome, then run from the course root:

```sh
./check.sh            # rebuild, then run the reader, answer, model and browser tests
./check.sh --clean    # also fail if the rebuild changed a tracked file (what GitHub runs)
SKIP_BROWSER=1 ./check.sh   # without Chrome
```

The build checks for signed answers in the worked solutions. The tests also check the drawings and the recorded training trajectory, and `math/test_browser.js` drags every plot with a real pointer in headless Chrome. [CHANGES.md](CHANGES.md) records the review and improvements.

## License

© 2026 mari0d. The repository holds two kinds of material under two licenses:

- **Course content** (lessons, explanations, analogies, widget text, the case-study write-up, and the HTML pages built from them) is licensed under [Creative Commons Attribution 4.0](LICENSE-CONTENT) (CC BY 4.0). You may share and adapt it, including commercially, as long as you give credit and link to the license.
- **Code** (build scripts, JavaScript, `train.py`, tests and `check.sh`) is licensed under the [MIT License](LICENSE).

Linked papers, videos and tools belong to their authors and keep their own licenses.
