# Mechanistic interpretability from Algebra I

Open [Start here](START-HERE.html) in your browser. The lessons and experiments run offline without installation. The linked papers require internet access.

**For today, take 25 minutes.** Use the first exercise on the home page. Multiply the two scoring rows by the same input on paper. Before you move the second slider to zero, predict which row will win. Explain the change in one sentence. Come back to lesson 1 if the signs or fractions are confusing.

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

## Other ways to study

- [Workbook](math/Workbook.md) and [worked solutions](math/Solutions.md) for paper practice.
- [Reading guide](READING-GUIDE.md) with a question or activity for each reading. Begin with *Zoom In*.
- [Four-week research plan](first-experiment/README.md) for moving from the toy model to an experiment of your own.
- [Qwen case study](case-study/README.md) with measured layer similarities and questions about what the evidence can establish.

The browser saves progress locally when permitted. Keep your own notes if you move the file or clear browser data. For each experiment, record your prediction, the one thing you changed, the measured result and what would change your mind.

## Maintaining the course

Edit math/course.txt and math/readings.txt, then run these from this folder to regenerate the course and check its logic. Python 3 builds the course. Node runs the tests. Only the optional toy model retraining and Python tests need NumPy.

```sh
python3 -B math/build.py
node math/test.js
```

The build stops if a worked solution does not state its stored answer. The project is under git, so `git diff` shows what a rebuild changed. [CHANGES.md](CHANGES.md) records the December 2026 review, what was changed and what is still open.
