# A first month in mechanistic interpretability

Start with [Which head carries the answer?](first-experiment.html) in a browser. It runs offline, without a Python environment, model download or API key. Allow 15 minutes. For the rest of this plan, budget two or three study sessions per week and adjust to your background.

The research question is simple to state. **What computation explains a behavior, and what would change if that explanation were right?** A mechanistic explanation should help you predict the outcome of a new intervention.

## Before inspecting the trained weights

Try the [workshop](workshop.html). Fill the attention, read and output matrices. A miss lets you inspect one failing input. Then [replay seed 2](workshop.html#training) and step from one gradient update to the next. The two modes use separate weights. Your hand edits stay in this tab until you reload or leave the page.

## First experiment

The model reads a tiny table. Blue has 20 seats and Red has 40. You ask for Blue’s theatre capacity. Another run changes that one entry to 40. The outputs of the two attention heads in each run are temporary numbers called activations. Copy one number from the second run into the first and recompute the prediction. This is activation patching.

1. At seed 2, choose which head to patch based only on the attention percentages. Record your prediction.
2. Patch each head separately. Compare both the answer and the change in the signed score. A component can matter even when the final answer stays the same.
3. Try both patches together. The model combines only two numbers at this point, so the result should match the second run. This checks the implementation.
4. Keep the seed and switch to classroom capacity. Then switch to seed 5. Write the narrowest claim that explains all these observations.
5. Check the calculation under “How the calculation works”. Follow the numbers in [train.py](train.py) from attention to the final score.

**A check after trying it** — at seed 2, head 2 assigns about 90% attention to Blue and head 1 about 87%. Patching head 1 alone flips the theatre answer. Head 2 alone leaves it at 20. Both heads read mostly from the same room. They transmit different combinations of the columns. The answer also depends on how the output layer weights each head.

The toy is a trained attention network with 16 learned numbers, structured inputs and one output score per layout. Row keys are room identities. Attention depends on the query room. Each head mixes the two capacity columns into one scalar for the output layer. This deliberately simple architecture makes it possible to check every step. It has no tokenizer, language training or long-context memory. The default example was chosen to make the distinction easy to see. The six seeds and exhaustive 16-table sweep show how far that example generalizes within the toy.

## Week 1 · Understand one prediction

Use [ARENA Fundamentals, section 0.0](https://learn.arena.education/chapter0_fundamentals/) as a reference for tensor shapes, indexing, dot products and matrix multiplication. Then follow [Transformers from Scratch](https://learn.arena.education/chapter1_transformer_interp/01_transformers/) through attention, the residual stream and the final vocabulary scores.

Keep a page with three columns for tensor name, shape, and what changing one entry would mean. Draw the path from a token ID through an embedding, an attention head and the final vocabulary scores. Explain how a high score becomes a probability and where sampling begins. If the notation is new, spend a second week here.

## Week 2 · Find and test a copying mechanism

Work through [ARENA’s introduction to mechanistic interpretability](https://learn.arena.education/chapter1_transformer_interp/02_intro_mech_interp/intro/). Start with the exercises notebook linked at the top. Look for an **induction head** that helps predict B after seeing a sequence like A B … A. First record the baseline, then measure what changes when you suppress that head’s output. Compare it with other heads and test fresh random sequences. [The induction heads paper](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html) explains the mechanism and the limits of the evidence.

Aim for one plot showing how much the correct next token’s score changes. Explain why the attention pattern alone would have been insufficient.

## Week 3 · Reproduce a causal result

Try the [indirect object identification exercises](https://learn.arena.education/chapter1_transformer_interp/21_ioi/) alongside [Wang and colleagues’ GPT-2 Small paper](https://arxiv.org/abs/2211.00593). Reproduce one result about a head that helps the model pick a name. Measure the score of the right name minus that of the alternative, before and after patching. Keep names and token positions aligned. Include a same-run patch, unrelated positions and other heads.

Read [Zhang and Nanda on patching methods](https://arxiv.org/abs/2309.16042) and [Heimersheim and Nanda on interpreting interventions](https://arxiv.org/abs/2404.15255). Try changing the control prompt. Write down whether your conclusion survives.

## Week 4 · Investigate a small question of your own

A natural next project is **which components help a small language model match a room name to the correct value?** Use a small model supported by your tutorial, not the large Qwen 4 model from the case study.

- Generate paired prompts that differ in exactly one value. Verify how the tokenizer splits each candidate. For multi-token answers compare full answer log probabilities, or explicitly limit your claim to a single distinguishing token.
- First establish that the model reliably solves the baseline. Balance order, target, value and distractor. Set aside a new prompt template and fresh names for confirmation.
- Write down a prediction before looking at the results. An example is that patching the target value position has a larger effect than patching the distractor position.
- Scan layers and positions on the exploratory set. Select one small region and test it unchanged on the held-out set. Try the reverse direction and a no-change patch.
- Publish a short notebook with the data generator, expected outcomes, measured effects, one alternative explanation and an observation that would change your mind. A failed replication is useful if the controls are clear.

Before studying a model's internals, first test whether the same input gives comparable scores when processed in different ways. In the [Swift runtime experiment](../case-study/README.md), changing only a shader library changed the answer. That is a runtime diagnostic. A claim about learned behavior needs a stable runtime before intervening on internal activations.

## Rebuild and verify

The HTML contains the learned parameters and runs the forward pass locally. The build uses Python with NumPy. Tests also call Node.js to compare the page’s calculations to the Python network. No external data is needed.

```sh
python3 -B train.py
python3 -B build.py
python3 -B -m unittest -v
```

The training script uses full-batch gradient descent on 12 of the 16 tables. Four are held out. This small, deliberately bounded check covers only the two rooms, two layouts and two capacities in the exercise. The test suite checks numerical gradients and all 96 combinations of six seeds, two rooms, two layouts and four patch choices on the displayed base table.
