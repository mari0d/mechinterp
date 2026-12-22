# Worked solutions

Use [the workbook](Workbook.md) for the questions.

## 01 · Work with numbers and functions

**1. Compute 5 − (−2) × 3.**

The product is −6. Subtracting it gives 5 + 6 = 11.

**2. Write 3/8 as a decimal.**

3 ÷ 8 = 0.375, equivalent to 37.5%.

**3. Blend 20 and 40 with shares 0.6 and 0.4 respectively.**

0.6 × 20 + 0.4 × 40 = 12 + 16 = 28.

**4. Solve 3x + 4 = −2 for x.**

3x = −6, so x = −2. Check that −6 + 4 = −2.

**Reflection**

No. The shares add to 1.6. For two identical values of 10 the sum would be 16. Divide each share by the sum to normalize them.

## 02 · Read the notation

**1. If x = [−2, 3, 1], find the sum of its squared entries.**

4 + 9 + 1 = 14. Squaring the sum would instead give 4.

**2. Find √(3² + 4²).**

√(9 + 16) = √25 = 5.

**3. Evaluate 2⁻³.**

1/2³ = 1/8 = 0.125.

**4. If ln(a) = 2 and ln(b) = 5, find ln(a/b).**

2 − 5 = −3. The ratio itself is positive even though its log is negative.

**Reflection**

exp(0) is 1 and exp increases. You need a negative exponent to get a positive number smaller than 1.

## 03 · Vectors, distances and residuals

**1. Add [2, −3] and [−4, 8].**

[2 − 4, −3 + 8] = [−2, 5].

**2. Find the length of [−5, 12].**

√(25 + 144) = √169 = 13.

**3. Normalize [6, 8] to unit length.**

The norm is 10. Divide both coordinates by 10 to get [0.6, 0.8].

**4. What is the distance from [1, 2] to [4, 6]?**

The difference is [3, 4]. Its length is 5.

**Reflection**

The zero vector. The relative change is 1 if the initial state was nonzero. There is no direction left to compare.

## 04 · Dot products and cosine similarity

**1. Find [2, −1, 3] · [4, 2, −1].**

8 − 2 − 3 = 3.

**2. Find the cosine between [1, 1] and [1, −1].**

The dot product is 0 and both norms are √2, so the result is 0.

**3. Find the cosine between [−1, 0] and [3, 4].**

−3 / (1 × 5) = −0.6.

**4. For a four-entry attention head with dot product 12, compute its scaled score.**

√4 = 2, so 12/2 = 6.

**Reflection**

No. The lengths can differ and a small change along an important direction can change which token wins. Check the actual output scores too.

## 05 · Matrices as machines for making scores

**1. A matrix has 7 rows and 3 columns. How many entries must its input vector have?**

Each row makes a dot product with 3 entries. Seven scores come out.

**2. Multiply [[1, 2], [−1, 3]] by [2, 4].**

1 × 2 + 2 × 4 = 10. The other row gives −2 + 12 = 10.

**3. Multiply [[1, 2], [−1, 3]] by [0, 1].**

The answer is the second column, [2, 3].

**4. For x = [3, 1] and token rows [2, 0] and [1, 1], find the first score minus the second.**

The scores are 6 and 4. Their difference is 2. The difference row [1, −1] gives the same result.

**Reflection**

No. Every row dotted with zero gives zero. Check for a bias or another operation.

## 06 · Matrix products, batches and transposes

**1. Give the shape of a (5 × 2) matrix times a (2 × 7) matrix. Enter rows, columns.**

The 2s match and disappear. The result has 5 rows and 7 columns.

**2. For A and B in the example, give the first row of BA.**

[2, 0] dotted with [1, 3] and [2, 4] gives 2 and 4.

**3. Transpose [[1, 2, 3], [4, 5, 6]]. Enter the new entries one row at a time.**

The three new rows are [1, 4], [2, 5] and [3, 6].

**4. Eight token rows each have width 5. A readout has 11 rows of width 5. How many scalar scores come out across the batch?**

8 × 5 times 5 × 11 gives 8 × 11, or 88 numbers.

**Reflection**

No. The inner dimensions are 4 and 3. Transposing the second matrix produces a valid 3 × 3 comparison matrix, which is a different operation.

## 07 · Coordinates and changes of basis

**1. Give the usual coordinates of 2b₁ + 3b₂ using this lesson’s basis.**

2[1, 1] + 3[1, −1] = [5, −1].

**2. Express [6, 2] in the basis b₁, b₂.**

a = (6 + 2)/2 = 4. b = (6 − 2)/2 = 2.

**3. What is the rank of [[1, 2], [2, 4]]?**

The second column is twice the first. Only one direction is independent, so the rank is 1.

**4. A score reads the first usual coordinate with w = [1, 0]. Give its new weight vector Bᵀw.**

The score must add the two new coordinates, so the weights are [1, 1]. For c = [3, 2] this recovers 5.

**Reflection**

No. For instance [0, 2] has new coordinates [1, −1]. The vector is the same. Its description changed.

## 08 · Projections and ablations

**1. Find the coefficient along [2, 0] for x = [6, 5].**

12 / 4 = 3. The coefficient depends on the length used for d.

**2. For that same example give the projected vector.**

3 × [2, 0] = [6, 0].

**3. Remove the [1, 1] component from [5, 1]. What remains?**

The coefficient is 6/2 = 3. Subtract [3, 3] from [5, 1] to leave [2, −2].

**4. The score is [2, −1] · x. For x = [4, 2], how much does the score drop after removing the [1, 1] component?**

The original score is 8 − 2 = 6. The new score is 2 + 1 = 3. The drop is 3.

**Reflection**

That works directly for mutually orthogonal directions. Overlapping directions can double count a shared component. An orthonormal basis avoids that problem.

## 09 · Eigenvectors and eigenvalues

**1. For the example matrix, find A[2, 2].**

Each row gives 3 × 2 + 2 = 8.

**2. If Av = [−6, 3] and v = [2, −1], what is λ?**

−6/2 = −3. Check that −3 × (−1) = 3.

**3. Find the determinant of [[3, 1], [1, 3]].**

9 − 1 = 8. Here it also equals the product 4 × 2 of the eigenvalues.

**4. A residual block maps x to x + Ax. If Av = 2v, by what factor does the block multiply v after two applications?**

One application multiplies by 1 + 2 = 3. Two give 3 × 3 = 9.

**Reflection**

Every matrix sends zero to zero, which equals λ times zero for every λ. This tells us nothing about a special direction.

## 10 · Singular value decomposition

**1. Give the singular values of [[0, 3], [2, 0]] from largest to smallest.**

The lengths are 2 and 3. Sort them in descending order.

**2. For A above compute A[1, 2].**

[3 × 2, 2 × 1] = [6, 2].

**3. What is the length of the error for [1, 2] if we keep only the top singular direction?**

The approximation is [6, 0]. The difference from [6, 2] has length 2.

**4. AᵀA has eigenvalues 16, 9 and 0. What are the singular values in order?**

√16 = 4, √9 = 3, √0 = 0. Only two directions have a nonzero stretch.

**Reflection**

No. It identifies strong amplification of a direction. Relating that direction to a concept requires examples, controls and interventions.

## 11 · From slope to derivative

**1. Find the slope between the points [2, 5] and [5, 17].**

(17 − 5)/(5 − 2) = 12/3 = 4.

**2. For f(x) = x², find f′(−3).**

The tangent slopes down at this point. 2 × (−3) = −6.

**3. For f(x) = 2x³ − 4x + 7, find f′(2).**

6 × 4 − 4 = 20.

**4. The derivative at x is 5. Estimate the output change for a step of −0.04.**

5 × (−0.04) = −0.20. This is a local estimate.

**Reflection**

No. It describes the first-order change at one point. A curve can be flat there and change rapidly elsewhere.

## 12 · Partial derivatives and gradients

**1. Find the gradient of x² + 3xy at [1, 2].**

[2 × 1 + 3 × 2, 3 × 1] = [8, 3].

**2. For gradient [4, −2] and step [0.1, 0.2], estimate the change.**

4 × 0.1 − 2 × 0.2 = 0. This cancels the first-order effect.

**3. For L(w) = (w − 3)², find the gradient at w = 5.**

10 − 6 = 4. Reducing w slightly should reduce the loss.

**4. Starting at w = 5 with gradient 4, take a descent step of learning rate 0.1. Give the new w.**

5 − 0.1 × 4 = 4.6.

**Reflection**

Each number belongs to a specific coordinate. Pairing a sensitivity with the wrong change can reverse the predicted effect.

## 13 · The chain rule and attribution

**1. If h = 2x and s = h², find ds/dx at x = 3.**

h = 6, so ds/dh = 12. Multiply by dh/dx = 2 to get 24.

**2. For s = (2x)² + 5x, find the derivative at x = 3.**

The squared path contributes 24 and the direct path contributes 5, giving 29.

**3. For the training example, change the target to 8. Find ∂L/∂w.**

(7 − 8) × 3 = −3.

**4. An activation changes from 2 to 5 and the local score gradient is −4. Estimate new score minus old score.**

−4 × (5 − 2) = −12.

**Reflection**

Change one weight by a small amount in both directions. Compare the centered numerical slope with the gradient, keeping all other inputs fixed. Try several step sizes if rounding is a concern.

## 14 · Probability, averages and uncertainty

**1. Eight of 20 prompts are long and two of the long ones fail. Find P(failure given long).**

2/8 = 0.25. The joint fraction among all prompts is 2/20 instead.

**2. A patch gives +3 with probability 0.8 and −2 otherwise. Find its expected change.**

0.8 × 3 + 0.2 × (−2) = 2.

**3. Compute the sample variance of [2, 4, 6].**

The squared deviations are 4, 0 and 4. The sample variance is 8/2 = 4.

**4. There are 16 independent changes and their sample standard deviation is 4. Find the estimated standard error of their mean.**

4/4 = 1.

**Reflection**

It samples the randomness of generation for one input. Wording, difficulty and subject matter never vary. For a broader claim, sample different inputs.

## 15 · Softmax and log probabilities

**1. For logits [0, 0, 0, 0], give the probability assigned to one choice.**

Each exponent is 1 and the total is 4, so each probability is 1/4 = 0.25.

**2. Find the second probability for scores [0, ln(3)].**

3/(1 + 3) = 0.75.

**3. At temperature 0.5, what is the scaled gap between logits 1 and 3?**

(3 − 1)/0.5 = 4.

**4. Two successive target tokens have conditional probabilities 0.5 and 0.5. Give their total natural log probability to three decimals.**

ln(0.25) = 2 ln(0.5) ≈ −1.386.

**Reflection**

No. Compare the probability of each next digit after the shared prefix and include the rest of the answer as required.

## 16 · KL divergence and ablation

**1. Find KL(P ‖ P) for any probability distribution P.**

Each ratio is 1. ln(1) = 0, so the sum is zero.

**2. For P = [0.75, 0.25] and Q = [0.5, 0.5], give forward KL to three decimals.**

0.304099 − 0.173287 ≈ 0.131 nats.

**3. For P = [0.9, 0.1] and Q = [0.6, 0.4], give forward KL to three decimals.**

0.9 ln(1.5) + 0.1 ln(0.25) ≈ 0.226 nats. The first token still wins.

**4. For one token Pᵢ = 0.2 and Qᵢ = 0.4. Give its signed contribution to forward KL to three decimals.**

0.2 ln(0.5) ≈ −0.139. A negative contribution is allowed.

**Reflection**

Moving mass toward the right answer or away from it can both produce positive KL. The target metric tells you the direction that matters to the task.

## 17 · Test a claim with paired data

**1. Six independent nonzero differences are all positive. Under fair signs, find the one-sided p-value.**

1/2⁶ = 1/64 = 0.015625.

**2. Eight independent pairs give seven positive and one negative. Find the two-sided p-value to three decimals.**

Twice 9/256 gives 18/256 ≈ 0.0703.

**3. For paired changes [2, 1, 0, −3, 0, 4], how many non-ties enter a sign test?**

Two zeros are removed. Three positives and one negative remain, so 4 enter the test.

**4. Among 10 prespecified tests, give the Bonferroni per-test cutoff for a family cutoff of 0.05.**

0.05/10 = 0.005. This is conservative and does not repair a bad study design.

**Reflection**

Freeze the head choice, metric, direction and comparison before collecting new independent prompts. Report the original eight as exploratory.

## 18 · Measure a real intervention

**1. Using the displayed rounded terms, compute the original score to three decimals.**

−7.781188 + 1.104193 ≈ −6.677.

**2. Set only the second head to zero. What score remains to three decimals?**

The remaining score is −7.781188, which still favors 20.

**3. With the first head zeroed, enter the probability of 40 as a decimal to three places.**

1/(1 + exp(−1.104193)) ≈ 0.751.

**4. For the first-head donor patch, what is the new score minus the original, to three decimals?**

Head 1 contributes about 7.143156 after replacing its activation. Subtract −7.781188 to obtain 14.924344.

**Reflection**

With this input and seed, replacing or removing head 1 flips the answer. Removing head 2 does not. These observations concern a particular decision in a tiny trained network. A claim about another input, another seed or Qwen requires new evidence.
