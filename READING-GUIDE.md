# Guided reading for mechanistic interpretability

Read one short section at a time. Each stop includes something to try. The articles and ARENA notebooks open online. The math course and two-head experiment work offline.

## Lesson 1 · [Zoom In: An Introduction to Circuits](https://distill.pub/2020/circuits/zoom-in/)

Chris Olah and colleagues · Distill, 2020

Start here. Spend 15 minutes on a visual example. A feature is a pattern the network represents. A circuit is a group of components working together to do something. A polysemantic neuron responds to multiple, seemingly unrelated things.

**Try it.** Draw one connection between a simpler feature and a more complex one. What change would you predict if that connection disappeared?

## Lesson 1 · [A Comprehensive Mechanistic Interpretability Explainer & Glossary](https://www.lesswrong.com/posts/vnocLyeWXcAxtdDnP/a-comprehensive-mechanistic-interpretability-explainer-and)

Neel Nanda · LessWrong

Keep this as a lookup tool. Start with activation, residual stream and attention head. A weight persists across inputs. An activation is calculated for a particular input.

**Try it.** Point to a weight and an activation in the two-head exercise. Which changes when you switch rooms?

## Lesson 3 · [Fundamentals](https://learn.arena.education/chapter0_fundamentals/)

ARENA · 0.0 prerequisites

Optional coding bridge. Try the tensor manipulation exercises in 0.0. A tensor here is a collection of numbers indexed by one or more positions.

**Try it.** Draw a batch of two sentences with three token positions and four features per position. How many numbers are stored?

## Lesson 3 · [Essence of Linear Algebra · Vectors](https://www.3blue1brown.com/lessons/vectors/)

Grant Sanderson · 3Blue1Brown

Watch the first chapter alongside lesson 3. Return to the series for matrix multiplication in lessons 5–6 and projections in lesson 8.

**Try it.** Draw the update from [3, 4] to [2, 6]. Drag the ring to the endpoint and read the two slider values.

## Lesson 6 · [A Mathematical Framework for Transformer Circuits](https://transformer-circuits.pub/2021/framework/index.html)

Nelson Elhage and colleagues · 2021

First pass only. Read the background on the residual stream and an attention-only layer. The query–key (QK) circuit helps determine which positions a head reads. The output–value (OV) circuit describes what gets written from those positions. Leave the longer expansions for a second pass.

**Try it.** Annotate an attention head diagram with the shape of each matrix. Explain why two heads might read the same token but write different information.

## Lesson 6 · [Transformers from Scratch](https://learn.arena.education/chapter1_transformer_interp/01_transformers/)

ARENA · 1.1

Trace one token through an embedding, attention, a residual addition and the last map to scores. If PyTorch is new, begin by marking shapes on paper.

**Try it.** Find a matrix multiplication in the exercises that needs a transpose. Predict the output shape before running it.

## Lesson 8 · [In-context Learning and Induction Heads](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)

Catherine Olsson and colleagues · 2022

An induction head can help extend a pattern like A B … A with B. Focus on how a previous-token head and a later head can work together. The evidence differs between small attention-only models and larger networks.

**Try it.** Invent two sequences that separate repeating the most frequent item from copying what followed a matching item.

## Lesson 8 · [Introduction to Mechanistic Interpretability](https://learn.arena.education/chapter1_transformer_interp/02_intro_mech_interp/intro/)

ARENA · 1.2 exercises

Use the exercises notebook at the top. Find an induction head, inspect its attention pattern, then change its output. Try this before the more technical studies.

**Try it.** Compare the correct-token score with the head active and removed. Repeat on an unrelated head and a fresh sequence.

## Lesson 9 · [Eigenvectors and eigenvalues](https://www.3blue1brown.com/lessons/eigenvalues/)

Grant Sanderson · 3Blue1Brown

Watch for the lines that a transformation preserves. Expect two opposite arrows to describe the same line.

**Try it.** Pause before a transformation. Predict what happens at 45° and 135° in the lesson 9 sweep, then compare the stretch.

## Lesson 10 · [Toy Models of Superposition](https://transformer-circuits.pub/2022/toy_model/index.html)

Nelson Elhage and colleagues · 2022

Look at the first low-dimensional examples. Superposition is one way to represent many features with fewer dimensions. Sparsity can make the resulting interference affordable. The toy experiments illustrate a possible mechanism, not a universal explanation of polysemanticity.

**Try it.** Draw three different feature directions in two dimensions. Which projections interfere? Why might that matter less if features rarely co-occur?

## Lesson 11 · [Essence of Calculus · The paradox of the derivative](https://www.3blue1brown.com/lessons/derivatives/)

Grant Sanderson · 3Blue1Brown

Follow two points as they approach each other. Use the series through lesson 13 to connect a local slope with the chain rule.

**Try it.** Sketch the tangent at x = 3. In the slope exercise, shrink the step and check your estimate.

## Lesson 12 · [But what is a neural network?](https://www.3blue1brown.com/lessons/neural-networks/)

Grant Sanderson · 3Blue1Brown

Start here before the training replay. Follow the neural network series through gradient descent and backpropagation.

**Try it.** Pick one network weight. Explain how changing its sign can reverse a contribution. Try it in the room model.

## Lesson 13 · [Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small](https://arxiv.org/abs/2211.00593)

Kevin Wang and colleagues · 2022 preprint

Read the task definition, the circuit diagram and the discussion of faithfulness, completeness and minimality. The proposed explanation groups 26 heads into seven classes. Treat its coverage as an empirical question. Path patching tests a particular route through a computation.

**Try it.** Predict which name wins in a fresh sentence. State what changing one path would tell you beyond changing the whole head.

## Lesson 13 · [Indirect Object Identification](https://learn.arena.education/chapter1_transformer_interp/21_ioi/)

ARENA · 1.4.1 exercises

Reproduce a small part of the name-selection experiment. Keep the clean and altered sentences aligned by token position. Start with one head.

**Try it.** Compare the correct-name score gap with a same-run patch and with a donor patch. Record a result that would weaken your explanation.

## Lesson 15 · [Towards Best Practices of Activation Patching in Language Models](https://arxiv.org/abs/2309.16042)

Fred Zhang and Neel Nanda · 2023 preprint

Study how the choice of metric and the construction of the comparison prompt affect the apparent location of a behavior.

**Try it.** Revisit one patch with both a logit gap and a probability change. What happens when the original probability is already near one?

## Lesson 15 · [Attention in transformers, step by step](https://www.3blue1brown.com/lessons/attention/)

Grant Sanderson · 3Blue1Brown

Watch before patching a head. Identify where scores become attention shares and what the values carry.

**Try it.** Draw a line between each room and each head. Which quantity changes if you alter a capacity but keep the room names fixed in the toy?

## Lesson 15 · [Transformer Explainer](https://poloclub.github.io/transformer-explainer/)

Georgia Tech · Polo Club

Follow a short example through GPT-2 in the interactive diagram. Locate the final probabilities and one attention pattern.

**Try it.** Choose a position and a head. Record the strongest link. Explain why the link alone cannot tell you what patching the head will do.

## Lesson 16 · [Towards Monosemanticity: Decomposing Language Models With Dictionary Learning](https://www.anthropic.com/research/towards-monosemanticity-decomposing-language-models-with-dictionary-learning)

Trenton Bricken and colleagues · Anthropic, 2023

A sparse autoencoder (SAE) learns to reconstruct an activation using a small number of active features from a larger collection. A sparse representation can be easier to interpret. Compare this with SVD, whose directions are perpendicular and ordered by stretch.

**Try it.** What would you measure besides reconstruction error to decide whether a particular feature has a useful interpretation?

## Lesson 16 · [A is for Absorption](https://arxiv.org/abs/2409.14507)

David Chanin and colleagues · 2024 preprint

Read this alongside the SAE work. A feature can split into narrower features. Other features can take over some cases you expected one feature to cover. An appealing label may have important exceptions.

**Try it.** Give one positive example, one negative example and one case that could reveal a missed part of a proposed feature.

## Lesson 16 · [Neuronpedia · Explore features](https://www.neuronpedia.org/)

Neuronpedia

After the sparse autoencoder readings, open a feature with example activations. Read the examples before accepting the feature label.

**Try it.** Write a label from three examples. Find a fourth that would make you revise it. Describe what evidence would establish a causal role.

## Lesson 17 · [How to use and interpret activation patching](https://arxiv.org/abs/2404.15255)

Stefan Heimersheim and Neel Nanda · 2024

Use this as an experimental-design checklist. An intervention can be hard to interpret if you do not know what the alternative state represents.

**Try it.** Write a one-paragraph protocol with a baseline, intervention, matched control, metric and rule for rejecting the explanation.

## Lesson 18 · [200 Concrete Open Problems in Mechanistic Interpretability](https://www.lesswrong.com/posts/LbrPTJ4fmABEdEnLf/200-concrete-open-problems-in-mechanistic-interpretability)

Neel Nanda · LessWrong

Use this as a project menu. Start with an A-rated problem, check for later work, then shrink it to one reproducible question. Difficulty estimates vary. Some projects require weeks.

**Try it.** Write the prediction, the smallest dataset, a comparison condition and a stopping rule. Decide what evidence would make you change your mind.

# Go further

For after the course, or to go deeper into any part of it.

## Side tutorials

### Explore · [Speculative decoding](speculative/index.html)

This course · side tutorial

How a big model writes faster without changing what it writes: a small model drafts, the big one checks in bulk. It uses the probability from lessons 14–15 and connects to lesson 00's section on determinism.

**Try it.** Step through one round, then make the draft as wrong as you like and watch the output stay the same.

### Explore · [The KV cache](kv-cache/index.html)

This course · side tutorial

Why the first token takes longest, why long chats slow down, how big the cache gets, and why reusing a prompt saves so much. Includes the cross-user cache timing leaks found in real APIs.

**Try it.** Size the cache for a million tokens, then shrink it four ways.

### Explore · [Sparse autoencoders](sae/index.html)

This course · side tutorial

How researchers split a model's internal vectors into features a person can name, and how naming can go wrong. Follows lessons 4, 8 and 16.

**Try it.** Raise the threshold in the toy SAE and watch sparsity trade against the rebuild; then name three features step by step.

## Deepen the math

### Read · [Mathematics for Machine Learning](https://mml-book.github.io/)

Marc Peter Deisenroth, A. Aldo Faisal and Cheng Soon Ong · Cambridge University Press, 2020 · free PDF

The textbook version of lessons 3–17: linear algebra, matrix decompositions, vector calculus and probability, all aimed at machine learning. Read chapters 2–4 after lesson 10 and chapter 5 after lesson 13.

**Try it.** Redo the SVD widget from lesson 10 by hand for a 2 × 2 matrix of your choice, then check it against chapter 4.

### Watch · [MIT 18.06 Linear Algebra](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)

Gilbert Strang · MIT OpenCourseWare, 2010 · video lectures

The classic lecture course. Strang explains with pictures of column spaces and projections. Lectures 14–16 (orthogonality and projections) and 29 (SVD) map onto lessons 8 and 10.

**Try it.** After lecture 15, explain in one sentence why removing a direction in lesson 8 is a projection.

### Explore · [Seeing Theory](https://seeing-theory.brown.edu/)

Daniel Kunin and colleagues · Brown University

Probability and statistics as interactive animations. Drag, sample and watch distributions form. It suits lessons 14–17 well.

**Try it.** In the Basic Probability chapter, flip the coin until the share of heads settles. How many flips did it take to stay within 0.05 of one half?

### Read · [Visual Information Theory](https://colah.github.io/posts/2015-09-Visual-Information/)

Christopher Olah · 2015

Entropy, cross-entropy and KL divergence drawn as areas and code lengths. This is the picture behind lessons 15 and 16.

**Try it.** Find the diagram that shows why KL is not symmetric. Connect it to the two directions you computed in lesson 16.

## Build and watch

### Watch · [Neural Networks: Zero to Hero](https://karpathy.ai/zero-to-hero.html)

Andrej Karpathy · video series

Builds backpropagation, then a small GPT, from an empty file, line by line. It is the best next step after the workshop's 16 weights.

**Try it.** Watch the first video (micrograd). Trace one gradient by hand exactly as in lesson 13, then check it against his code.

### Watch · [How might LLMs store facts](https://www.3blue1brown.com/lessons/mlp)

Grant Sanderson · 3Blue1Brown, 2024

The MLP layer visualised, ending with superposition: why many features can share fewer dimensions.

**Try it.** Pause at the superposition section. Relate "nearly perpendicular" to the cosine you measured in lesson 4.

### Build · [TransformerLens](https://github.com/TransformerLensOrg/TransformerLens)

Neel Nanda and contributors · open-source library

The standard Python library for this research. It loads GPT-2-style models and lets you cache, read and patch any activation.

**Try it.** Reproduce the lesson 18 experiment on GPT-2 small: patch one attention head's output from a second prompt and measure the change in the correct token's log probability.

### Build · [nnsight](https://nnsight.net/)

NDIF · open-source library

Another way to read and edit activations. It works with almost any PyTorch model, and it can run very large models remotely.

**Try it.** Run its tutorial, then compare how it and TransformerLens express the same patch.

## Frontier research

### Read · [Scaling Monosemanticity](https://transformer-circuits.pub/2024/scaling-monosemanticity/index.html)

Adly Templeton and colleagues · Anthropic, 2024

Sparse autoencoders applied to a production model, finding millions of interpretable features and steering behaviour with them. It follows on from the lesson 16 reading.

**Try it.** Pick one feature from the paper's examples. Write how you would test that it causes a behaviour, not just correlates with it.

### Read · [On the Biology of a Large Language Model](https://transformer-circuits.pub/2025/attribution-graphs/biology.html)

Jack Lindsey and colleagues · Anthropic, 2025

Attribution graphs trace how a model goes from prompt to answer, including planning ahead in poems and multi-step reasoning. It is heavily illustrated.

**Try it.** Choose one case study. Redraw its graph in the style of the lesson 18 wiring diagram: inputs, intermediate features, output.

### Read · [Progress measures for grokking via mechanistic interpretability](https://arxiv.org/abs/2301.05217)

Neel Nanda and colleagues · ICLR 2023

A small transformer fully reverse-engineered: it learned modular addition using rotations, which is Fourier math. Watch it switch from memorising to generalising during training.

**Try it.** Compare their training curves with your workshop replay. What would a "progress measure" for the 16-weight model be?

### Read · [Locating and Editing Factual Associations in GPT](https://arxiv.org/abs/2202.05262)

Kevin Meng and colleagues · NeurIPS 2022

Causal tracing, which is activation patching across every layer and position, used to locate where a fact is stored, then edit it.

**Try it.** Their main figure is a grid of patching effects. Explain what one bright cell means in lesson 18's terms.

### Read · [Open Problems in Mechanistic Interpretability](https://arxiv.org/abs/2501.16496)

Lee Sharkey and colleagues · 2025 preprint

A map of what is unsolved, written by many groups in the field. Use it to choose a question.

**Try it.** Mark three open problems you could start on with a small model and a laptop.

## Find your path

### Read · [How To Become A Mechanistic Interpretability Researcher](https://www.alignmentforum.org/posts/jP9KDyMkchuv6tHwm/how-to-become-a-mechanistic-interpretability-researcher)

Neel Nanda · AI Alignment Forum

A practical plan from learning the basics to running and writing up your own projects.

**Try it.** Write down a two-week mini-project using the advice on scoping small.

### Build · [ARENA · full curriculum](https://learn.arena.education/)

ARENA

The whole hands-on course: transformers, interpretability, sparse autoencoders and more, as exercises with solutions. The course links individual chapters; this is the full list.

**Try it.** Choose the next chapter after the ones linked in lessons 6–13 and schedule two sessions for it.
