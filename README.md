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

## Learn by moving the pictures

- In lessons 3–5 and 7–10, drag the ring on the grid or use the sliders. In lesson 9, rotate the arrow. Four angles give two lines. Explain why.
- After lesson 6, [set the 16 weights](first-experiment/workshop.html). Can you get all 64 answers right without looking at the trained model? The hint includes one possible solution.
- After lesson 12, [watch seed 2 train](first-experiment/workshop.html#training). Step 0 shows initialization. Each subsequent frame uses a recorded update from the Python model. Compare the weights, loss and scores at steps 30, 80 and 900.
- In [the patching experiment](first-experiment/first-experiment.html), follow the signed contributions through the wiring diagram. Try patching both heads before changing the room.
- In the [visual reading track](START-HERE.html#readings), follow 3Blue1Brown alongside the math, start the optional ARENA exercises in lesson 6, then try Transformer Explainer in lesson 15 and Neuronpedia after the lesson 16 readings.

## Other ways to study

- [Workbook](math/Workbook.md) and [worked solutions](math/Solutions.md) for paper practice.
- [Reading guide](READING-GUIDE.md) with a question or activity for each reading. Begin with *Zoom In*.
- [Four-week research plan](first-experiment/README.md) for moving from the toy model to an experiment of your own.
- [Qwen case study](case-study/README.md) with measured layer similarities and questions about what the evidence can establish.

The browser saves progress locally when permitted. Keep your own notes if you move the file or clear browser data. For each experiment, record your prediction, the one thing you changed, the measured result and what would change your mind.

## Maintaining the course

The generated HTML works offline without setup. From the course root, Python 3 rebuilds the math reader and Node checks the interactive calculations.

```sh
python3 -B math/build.py
node math/test.js
```

For a complete rebuild, use a Python environment with NumPy and markdown-it-py. The last command also builds formatted HTML versions of the workbook, solutions, plan and case study. The Markdown originals remain available. Rebuild in this order so the course embeds the latest experiment weights.

```sh
python3 -B first-experiment/build.py
python3 -B math/build.py
python3 -B math/companions.py
python3 -B math/verify.py
python3 -B -m unittest discover -s first-experiment
node math/test.js
```

The build checks for signed answers in the worked solutions. The tests also check the drawings and the recorded training trajectory. [CHANGES.md](CHANGES.md) records the review and improvements.
