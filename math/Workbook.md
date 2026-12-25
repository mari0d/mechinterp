# Mathematics for mechanistic interpretability

Use pencil and paper first. Vector entries are in order. For approximate answers keep extra digits until the last step. The interactive version is [START-HERE.html](../START-HERE.html). The [solutions](Solutions.md) are separate.

## 00 · What is an LLM?

See what a language model does with your words, and why reading it takes math.

### A machine that guesses the next word

A large language model (LLM), such as Claude, ChatGPT or Qwen, does one thing over and over: given some text, it guesses what comes next. To write a reply, it guesses one piece, adds it to the text and guesses again.

`"Paris is the capital of" → France 92% · the 3% · Europe 1% · …      (illustrative numbers)`

The model never sees letters or words. Every step is arithmetic on lists of numbers. That is why this is a math course: to understand what a model is doing, you have to be able to read its numbers.

[Try the interactive example for this lesson](../START-HERE.html#intro).

### Each step needs a piece of math

Every step in the widget above is a calculation you will learn to do by hand on small examples.

`Tokens          a lookup table, which is a function           lessons 1–2`

`Vectors         arrows, lengths, directions, dot products     lessons 3–4, 7`

`Layers          matrices that mix and transform vectors       lessons 5–6, 8–10`

`Scores          one dot product per word in the vocabulary    lessons 4–5`

`Probabilities   softmax, logs and comparing distributions     lessons 14–16`

### Where do the numbers come from?

Nobody types in the numbers. A model starts with billions of random ones, called weights. It practises guessing the next word on a huge amount of text. After each guess, every weight is nudged slightly in the direction that would have made the right answer more likely. Repeat this billions of times and good predictions emerge.

That nudging is gradient descent, the subject of lessons 11–13. In the workshop you can watch it happen to a model with only 16 weights.

### Same input, same answer?

Short version: usually yes, occasionally no, and experiments have to allow for that. The details follow; skip them on a first reading if you like. The calculation up to the probabilities is fixed math: the same weights and the same text give the same scores. Variation enters at the last step. A chatbot usually samples the next word in proportion to its probability, so "France" comes out about 92% of the time and "the" about 3%. A setting called temperature makes the choice more or less adventurous (lesson 15). Always taking the top word, called greedy decoding or temperature 0, removes that randomness.

`sampling: "France" about 92 times in 100 runs      greedy: "France" every time`

Even greedy runs can differ in practice. Computers round every arithmetic result, so adding the same numbers in a different order can change the last digits. Graphics chips reorder additions depending on how work is split up, for example how many requests are processed together. Usually nothing visible changes. But when two words have nearly equal scores, a tiny difference can flip which one wins, and everything written after it then diverges. The Qwen case study in this course shows both sizes of effect. With the correct GPU library, processing the final nine tokens together instead of one at a time moved the correct answer's probability from 99.9904% to 99.9857%: that is rounding. With a mismatched shader library, the same regrouping dropped it to under 0.001%: that is a runtime fault, not rounding. The input never changed in either case.

For an interpretability experiment this means: compare scores and probabilities rather than sampled text, use greedy decoding when you need text, and run the unchanged input more than once first, including under any change of batching or grouping your experiment will introduce, to see how much things move on their own. Only a change larger than that noise floor tells you anything.

> **Noise floor: how much results move when nothing was changed. Judge an effect against this variation, and use repeats: averaging many runs can reveal effects smaller than one run's noise.** In everyday terms: Like weighing yourself twice in a row: if the scale moves half a kilo on its own, a 200-gram change means nothing.

### Why open the box?

Because nobody wrote the rules, nobody knows them in advance. A model can give the right answer for a wrong reason, or rely on something we would not trust. Mechanistic interpretability looks inside to find out how an answer was actually produced.

Looking is not enough, because many internal numbers move together. The real test is an experiment: change one internal number, keep everything else the same, and measure whether the answer changes. That is what "measure how one part of a trained model changes its answer" means. In lesson 18 you will do exactly this on a small trained model.

### What is the field of mechanistic interpretability?

It is a young research field, mostly since 2020, that tries to reverse-engineer trained neural networks into steps a person can follow. It is a bit like reverse-engineering a compiled program, except that so far researchers have worked out how small pieces work, not the whole program. "Mechanistic" means it explains how the network computes an answer, not only which parts of the input mattered.

Its main ideas are features, circuits and superposition. A feature is something the network represents, such as "this text is French" or "this number is a seat count". A feature is usually treated as a direction in a vector of internal numbers, which is why vectors and projections come first in this course. A circuit is a group of components working together on a task, such as attention heads (the parts of a layer that do the weighing in step 4 of the widget) that copy a name from earlier in the text. Superposition means a network can pack more features than it has dimensions, so a single internal number carries a mix of several features at once.

> **Superposition: a set of internal numbers encodes more features than it has dimensions, so each number carries a mix of several features, and features have to be read as directions across many numbers.** In everyday terms: Like a crowded party where many conversations share one room: you can follow one voice because only a few people speak at once. When too many talk together, words start to blur.

Its main methods are probes, which read a feature out of the internal numbers; patching and ablation, which replace or remove one internal value and measure the effect; sparse autoencoders, which split internal vectors into many simpler features; and attribution graphs, which trace a path from input to answer. Lesson 8 introduces probes and ablation, lesson 13 attribution, and lessons 16 and 18 measure an ablation and a patch. Sparse autoencoders have their own side tutorial. The Go further page lists the key papers.

> **Patching: copy one internal value from a different run into this one, keep everything else fixed, and see whether the answer changes.** In everyday terms: Like two batches of dough that turned out differently: take one ingredient from the good batch, put it into the bad one, keep everything else the same, and see whether that alone fixes the bread.

People work on it because these models are now used for real decisions. Knowing how a model reaches an answer helps detect unsafe or deceptive behaviour, fix errors and decide when to trust it. It is also simply good science: a working network is a new kind of object to understand. Research groups at Anthropic, Google DeepMind and OpenAI work on it, along with universities and many independent researchers. Some of them started exactly where this course starts.

> **Studying a system nobody can explain from the inside** In everyday terms: Think of a dish you can only taste. Tasting tells you what it is like. Cooking it again while leaving out or swapping one ingredient at a time tells you what each one does. A trained model is like that dish, except its ingredients are billions of numbers.

> Lessons 1–17 teach you to read the numbers. Lesson 18 is your first experiment.

### How the course is laid out

`Lessons 1–2     algebra bridge     functions, sums, powers and logs`

`Lessons 3–10    linear algebra     the model's numbers are vectors and matrices`

`Lessons 11–13   calculus           how training sets the numbers, and how to trace an effect`

`Lessons 14–17   probability        turning scores into chances, comparing runs, testing fairly`

`Lesson 18       the experiment     change one part and measure the answer`

## 01 · Work with numbers and functions

Evaluate a rule on positive and negative inputs, then solve it backwards.

### Start with a tiny prediction

A model assigns a score to each possible answer. Imagine one score is computed by doubling an input and subtracting three. We write f(x) = 2x − 3. The name f labels the rule, x is the input, and f(x) is the output. The parentheses say which input to use. The expression 2x means 2 times x.

`f(4) = 2 × 4 − 3 = 5`

`f(−2) = 2 × (−2) − 3 = −7`

A negative number times a positive number is negative. Two negatives multiply to a positive. Subtracting a negative adds its opposite, so 3 − (−2) = 5. Use parentheses when substituting a negative number. Evaluate parentheses first, then powers, then multiplication and division from left to right, then addition and subtraction from left to right.

### Fractions and weights

A fraction a/b means a divided by b. The denominator b cannot be zero. Half and a quarter make 2/4 + 1/4 = 3/4. Dividing 3 by 4 gives 0.75. Multiply by 100 to express that as 75%.

The course's running example is a table of two rooms, Blue and Red, each with a number of seats: Blue has 20 and Red has 40. Imagine a rule that takes 75% of Blue’s value and 25% of Red’s value. Multiply each value by its share and add. The shares add to 1, so the answer lies between the two values.

`0.75 × 20 + 0.25 × 40 = 15 + 10 = 25`

### Undo a calculation

If f(x) = 9, then 2x − 3 = 9. Add 3 to both sides, giving 2x = 12. Divide both sides by 2 to find x = 6. Substitute back to check.

`f(6) = 12 − 3 = 9`

> A learned weight is a number multiplying an input. A bias is a fixed amount added to the result. In this example the weight is 2 and the bias is −3. Attention shares are a special kind of weight. Ordinary learned weights can be negative and need not sum to 1.

[Try the interactive example for this lesson](../START-HERE.html#lesson-1).

### Practice

1. Compute 5 − (−2) × 3.
2. Write 3/8 as a decimal.
3. Blend 20 and 40 with shares 0.6 and 0.4 respectively.
4. Solve 3x + 4 = −2 for x.

**Explain in your own words**

If both shares are 0.8, is their weighted sum still an average?

[Zoom In: An Introduction to Circuits](https://distill.pub/2020/circuits/zoom-in/) · Draw one connection between a simpler feature and a more complex one. What change would you predict if that connection disappeared?

[A Comprehensive Mechanistic Interpretability Explainer & Glossary](https://www.lesswrong.com/posts/vnocLyeWXcAxtdDnP/a-comprehensive-mechanistic-interpretability-explainer-and) · Point to a weight and an activation in the two-head exercise. Which changes when you switch rooms?

## 02 · Read the notation

Translate subscripts, sums, roots, exponentials and natural logs into ordinary arithmetic.

### Read a list and add its entries

Suppose x = [2, −1, 4]. A subscript is a position label. On paper we count from 1, so x₁ = 2 and x₃ = 4. Programming languages such as Python count from 0 instead, so there they are x[0] and x[2]; you will not need to write code in this course. The Greek letter Σ, pronounced sigma, asks you to add a sequence of terms. The index i is a counter.

`Σᵢ xᵢ = x₁ + x₂ + x₃ = 2 − 1 + 4 = 5`

`Σᵢ xᵢ² = 2² + (−1)² + 4² = 4 + 1 + 16 = 21`

An exponent counts repeated multiplication for whole positive powers. The square of −3 is (−3)² = 9. A square root undoes squaring and returns the nonnegative root, so √9 = 3. The square root of 2 is about 1.414. A calculator is welcome.

### Powers can shrink numbers too

For a positive base b, multiplying powers adds exponents. Dividing powers subtracts them. This explains the zero and negative exponents. Raising a positive number to the power 1/2 gives its square root.

`2³ × 2² = 2⁵ = 32`

`2³ / 2³ = 2⁰ = 1      2² / 2³ = 2⁻¹ = 1/2`

`in general b⁻ⁿ = 1 / bⁿ      2⁻² = 1 / 2² = 1/4`

### What question does a log answer?

A logarithm asks which exponent produced a number. Because 2³ = 8, log base 2 of 8 is 3. Natural logs use the number e, about 2.71828. exp(t) means e raised to the power t. The ln button on a calculator is the natural logarithm. ln grows with its input: a bigger number has a bigger log. These functions undo each other.

`exp(0) = 1      exp(1) ≈ 2.718      exp(−1) ≈ 0.368`

`ln(1) = 0      ln(e) = 1      ln(exp(−3)) = −3`

For positive a and b, ln(ab) = ln(a) + ln(b), and ln(a/b) = ln(a) − ln(b). Try 0.5 × 0.5. Its log is twice ln(0.5), about −1.3863. You can verify by computing ln(0.25). A real natural log requires a positive input. exp(t) is positive for every finite t.

> A model may multiply many small probabilities. Adding their logs carries the same information while avoiding extremely tiny intermediate products. We will use this in lesson 15.

[Try the interactive example for this lesson](../START-HERE.html#lesson-2).

### Practice

1. If x = [−2, 3, 1], find the sum of its squared entries.
2. Find √(3² + 4²).
3. Evaluate 2⁻³.
4. If ln(a) = 2 and ln(b) = 5, find ln(a/b).

**Explain in your own words**

Why is ln(0.2) negative?

## 03 · Vectors, distances and residuals

Add, scale and measure vectors, then trace a residual update.

### A list of numbers

A scalar is one number. A vector is an ordered list of numbers. To draw x = [3, 4], start at the origin [0, 0], go three units right and four up, then draw an arrow from the origin to that point. The entries are its coordinates. Negative coordinates go left or down. The hidden states in the Qwen case study are vectors with 8,192 entries. They work by the same arithmetic.

`[3, 4] + [−1, 2] = [2, 6]`

`2 × [3, 4] = [6, 8]`

Add matching entries. To scale a vector, multiply every entry by the same scalar. A negative scalar reverses the arrow. Subtracting two vectors gives the change from one to the other.

### Length from a right triangle

The horizontal and vertical components make two sides of a right triangle. The Pythagorean theorem says the square of the long side equals the sum of the squares of the other two. The Euclidean norm, written ‖x‖, extends this length rule to any number of coordinates.

`‖x‖ = √(Σᵢ xᵢ²)      ‖[3, 4]‖ = √25 = 5`

A unit vector has length 1. Divide a nonzero vector by its length to preserve its direction and get unit length. For example, [3, 4] / 5 = [0.6, 0.8]. The zero vector has no direction.

### Compare two runs

Suppose a layer starts at x = [3, 4] and adds an update u = [−1, 2]. The new state is [2, 6]. The distance moved is the length of the change, √5 ≈ 2.236. To compare this with the starting size, divide by 5. The relative change is about 0.447, or 44.7%. This ratio needs a nonzero reference.

> In a language model each token carries a running vector, called its residual stream. Each layer reads that vector and adds an update to it, just like the arrow above. Real layers also do other operations, which lesson 00 and later lessons describe. A single coordinate usually has no human-readable meaning.

[Try the interactive example for this lesson](../START-HERE.html#lesson-3).

### Practice

1. Add [2, −3] and [−4, 8].
2. Find the length of [−5, 12].
3. Normalize [6, 8] to unit length.
4. What is the distance from [1, 2] to [4, 6]?

**Explain in your own words**

If an update is exactly the negative of the current state, what is left?

[Fundamentals](https://learn.arena.education/chapter0_fundamentals/) · Draw a batch of two sentences with three token positions and four features per position. How many numbers are stored?

[Essence of Linear Algebra · Vectors](https://www.3blue1brown.com/lessons/vectors/) · Draw the update from [3, 4] to [2, 6]. Drag the ring to the endpoint and read the two slider values.

## 04 · Dot products and cosine similarity

Compute a score and separate the effect of direction from the effect of size.

### The dot product

Take two vectors of equal length in entries, multiply corresponding entries, then add the products. The result is one scalar. Dotting a vector with itself gives its squared norm.

`x = [3, 4]      y = [4, −3]`

`x · y = 3 × 4 + 4 × (−3) = 12 − 12 = 0`

When two nonzero arrows meet at a right angle their dot product is zero. We call them orthogonal. A positive dot product means the angle is less than 90 degrees. A negative dot product means it is greater. These statements do not require trigonometry to use.

### Compare directions

The cosine is a direction score between −1 and 1. For two nonzero vectors, divide the dot product by both lengths. Equivalently, normalize each vector and take their dot product.

`cos(x,y) = (x · y) / (‖x‖ × ‖y‖)`

`x = [3, 4]      y = [1, 0]      cos(x,y) = 3 / (5 × 1) = 0.6`

A cosine of 1 means same direction, 0 means perpendicular, and −1 means opposite. Multiplying y by 100 changes the dot product to 300 but leaves the cosine at 0.6.

### Measure the right thing

If x = [1, 0] and y = [10, 0], their cosine is 1 even though their distance is 9. A score that reads out the first coordinate changes tenfold. Compare distance or relative error alongside cosine.

> In standard scaled dot-product attention, a query q scores a key k using (q · k)/√d, where d is the number of entries of each. That scaling is different from normalizing both arrows. In our runtime case study, cosine instead compares internal states between runs.

[Try the interactive example for this lesson](../START-HERE.html#lesson-4).

### Practice

1. Find [2, −1, 3] · [4, 2, −1].
2. Find the cosine between [1, 1] and [1, −1].
3. Find the cosine between [−1, 0] and [3, 4].
4. For a four-entry attention head with dot product 12, compute its scaled score.

**Explain in your own words**

Does a cosine of 0.999 guarantee two model outputs match?

## 05 · Matrices as machines for making scores

Multiply a matrix by a vector and check which dimensions must match.

### Read the shape

A matrix is a rectangular table. Its shape is rows × columns. A row runs across and a column runs down. Aᵢⱼ means row i, column j. We write short vectors horizontally to save space. Unless we say otherwise, think of the entries stacked vertically as a column when multiplying.

`A = [[2, −1], [0, 3], [1, 1]]      shape 3 × 2`

`x = [4, 2]      shape 2 × 1`

Each inner pair of brackets in A is one row. Each row contains two weights and can read two inputs. Multiply each row by the same vector using the dot product.

`Row 1 gives 2 × 4 − 1 × 2 = 6`

`Row 2 gives 0 × 4 + 3 × 2 = 6`

`Row 3 gives 1 × 4 + 1 × 2 = 6`

`Ax = [6, 6, 6]      shape 3 × 1`

### A second way to see it

The first column tells you what A does to [1, 0]. The second column tells you what it does to [0, 1]. Scaling and adding these columns gives the same result as the row calculation.

`Ax = 4 × [2, 0, 1] + 2 × [−1, 3, 1] = [6, 6, 6]`

A linear map preserves addition and scaling. A(x + y) equals Ax + Ay. A(3x) equals 3Ax. Adding a fixed nonzero bias b gives the related affine rule Ax + b, which moves the zero input away from zero.

> A vocabulary readout can store one row per possible token. Two rows w₂ and w₃ give a score gap (w₂ − w₃) · x when biases are absent. That single direction measures the preference between those two tokens.

[Try the interactive example for this lesson](../START-HERE.html#lesson-5).

### Practice

1. A matrix has 7 rows and 3 columns. How many entries must its input vector have?
2. Multiply [[1, 2], [−1, 3]] by [2, 4].
3. Multiply [[1, 2], [−1, 3]] by [0, 1].
4. For x = [3, 1] and token rows [2, 0] and [1, 1], find the first score minus the second.

**Explain in your own words**

A rule sends [0, 0] to [1, 0]. Can this be a pure matrix multiplication?

## 06 · Matrix products, batches and transposes

Compose two maps and understand why machine learning code sometimes puts inputs on the left.

### Multiply rows by columns

In AB the number of columns of A must equal the number of rows of B. If A has shape m × n and B has shape n × p, the product has shape m × p. For entry (i,j), dot row i of A with column j of B. Each entry uses n products.

`A = [[1, 2], [3, 4]]      B = [[2, 0], [1, 1]]`

`Row 1 · column 1 = 1 × 2 + 2 × 1 = 4`

`Row 1 · column 2 = 1 × 0 + 2 × 1 = 2`

`Row 2 · column 1 = 3 × 2 + 4 × 1 = 10`

`Row 2 · column 2 = 3 × 0 + 4 × 1 = 4`

`AB = [[4, 2], [10, 4]]`

### Order matters

For column vectors, ABx means apply B first, then A. Check x = [1, 0]. Bx = [2, 1] and A(Bx) = [4, 10]. Reversing the order gives Ax = [1, 3], then B(Ax) = [2, 4]. The identity matrix I = [[1, 0], [0, 1]] simply passes both coordinates through.

A transpose, written Aᵀ, swaps rows and columns. Here Aᵀ = [[1, 3], [2, 4]]. It generally does not undo A. Transposing a product reverses its order, so (AB)ᵀ = BᵀAᵀ.

### A whole page of tokens

If X has one row per token and W has one row per output feature, compute XWᵀ. The transpose makes the inner dimensions line up. Row i contains all the scores for token i.

`X is 6 × 4      W is 3 × 4      Wᵀ is 4 × 3`

`XWᵀ is 6 × 3      each of six tokens gets three scores`

> In NumPy, A @ B forms the matrix product. A * B multiplies matching entries for arrays of the same shape. A residual update X + XWᵀ requires matching output and input widths. A nonlinear step between two maps usually prevents merging them into one matrix.

[Try the interactive example for this lesson](../START-HERE.html#lesson-6).

### Practice

1. Give the shape of a (5 × 2) matrix times a (2 × 7) matrix. Enter rows, columns.
2. For A and B in the example, give the first row of BA.
3. Transpose [[1, 2, 3], [4, 5, 6]]. Enter the new entries one row at a time.
4. Eight token rows each have width 5. A readout has 11 rows of width 5. How many scalar scores come out across the batch?

**Explain in your own words**

Can a (3 × 4) matrix multiply a (3 × 4) matrix directly?

[A Mathematical Framework for Transformer Circuits](https://transformer-circuits.pub/2021/framework/index.html) · Annotate an attention head diagram with the shape of each matrix. Explain why two heads might read the same token but write different information.

[Transformers from Scratch](https://learn.arena.education/chapter1_transformer_interp/01_transformers/) · Find a matrix multiplication in the exercises that needs a transpose. Predict the output shape before running it.

## 07 · Coordinates and changes of basis

Represent the same state using two different sets of reference directions.

### Build an arrow out of smaller arrows

A linear combination means scale some vectors and add them. The span of a set of vectors is everything you can make this way. In the plane, [1, 0] and [0, 1] span every point. The vectors [1, 0] and [2, 0] span only a horizontal line.

Directions are linearly independent if none can be built from a combination of the others. A basis is an independent set that spans the space. This makes every coordinate description unique. The number of vectors in a basis is the dimension. The rank of a matrix is the number of independent directions among its columns.

### Solve two equations by adding them

Take the new basis b₁ = [1, 1], b₂ = [1, −1]. Find how much of each you need to make [5, 1]. Call the amounts a and b.

`a[1, 1] + b[1, −1] = [a + b, a − b] = [5, 1]`

`a + b = 5      a − b = 1`

Add the equations. The two b terms cancel, leaving 2a = 6. This gives a = 3. Substitute into 3 + b = 5 and get b = 2. Check that 3[1, 1] + 2[1, −1] = [5, 1].

### Convert in both directions

Place the basis vectors in the columns of B. Multiplying by B turns new coordinates into familiar ones. The inverse B⁻¹ reverses this operation. The superscript here means the inverse matrix, which undoes the whole transformation. It exists for a square matrix with independent columns.

`B = [[1, 1], [1, −1]]      B⁻¹ = ½ [[1, 1], [1, −1]]`

`x = Bc      c = B⁻¹x = [(x₁ + x₂)/2, (x₁ − x₂)/2]`

Our basis directions are perpendicular but have length √2. An orthonormal basis uses mutually perpendicular unit vectors. For a square orthonormal basis matrix Q, Q⁻¹ = Qᵀ. An arbitrary basis need not preserve the usual coordinate length.

> Coordinates can change without changing what a state represents. If x = Bc and a score is wᵀx, the same score in the new coordinates is (Bᵀw)ᵀc. This is why a feature may be spread across several coordinates. Changing coordinates inside a nonlinear network requires care.

[Try the interactive example for this lesson](../START-HERE.html#lesson-7).

### Practice

1. Give the usual coordinates of 2b₁ + 3b₂ using this lesson’s basis.
2. Express [6, 2] in the basis b₁, b₂.
3. What is the rank of [[1, 2], [2, 4]]?
4. A score reads the first usual coordinate with w = [1, 0]. Give its new weight vector Bᵀw.

**Explain in your own words**

If the first coordinate is zero in one basis, must it stay zero after a basis change?

## 08 · Projections and ablations

Extract the component of a state along a direction and check what removal does.

### The shadow of a vector

A projection onto a line is the closest point on that line to the original vector. If u is a unit vector, the signed distance along the line is x · u. Multiplying by u converts this number into the projected vector. For any nonzero direction d we can avoid normalizing first.

`coefficient = (x · d) / (d · d)`

`projection p = coefficient × d      remainder r = x − p`

Why divide? The remaining vector must be perpendicular to d. Substitute r = x − c d into r · d = 0. This gives x · d − c(d · d) = 0. Solve for c.

> **Probe: read what one part holds, along one direction, without changing anything. Reading is correlation; only an intervention shows the part is actually used.** In everyday terms: Like reading a thermometer at one spot in an oven: it tells you the temperature there, not whether that spot affects the bread.

### Remove a direction

Take x = [4, 2] and d = [1, 1]. The direction has squared length 2.

`x · d = 6      coefficient = 6/2 = 3`

`p = 3[1, 1] = [3, 3]      r = [4, 2] − [3, 3] = [1, −1]`

`r · d = 1 − 1 = 0      p + r = [4, 2]`

Use both checks. The pieces should add back to x, and the remainder should be perpendicular to d. Multiplying d by any nonzero constant leaves the projection unchanged.

> **Ablation: remove one part, often by setting its output to zero, and see what stops working.** In everyday terms: Like leaving one ingredient out entirely and seeing whether the dish still works.

### Did the answer change?

Take two token rows [1, 0] and [0, 1]. Before removal, their scores are 4 and 2. Afterwards they are 1 and −1. The gap stays 2 because the projection subtracted the same amount from each score. A large internal change can leave the choice unchanged.

> An ablation deliberately removes part of a computation. A patch instead replaces an activation with one from another run. Include controls such as removing an equally sized unrelated component. Artificial changes can produce states the model seldom sees.

[Try the interactive example for this lesson](../START-HERE.html#lesson-8).

### Practice

1. Find the coefficient along [2, 0] for x = [6, 5].
2. For that same example give the projected vector.
3. Remove the [1, 1] component from [5, 1]. What remains?
4. The score is [2, −1] · x. For x = [4, 2], how much does the score drop after removing the [1, 1] component?

**Explain in your own words**

Can you add projections onto two arbitrary directions to project onto their span?

[In-context Learning and Induction Heads](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html) · Invent two sequences that separate repeating the most frequent item from copying what followed a matching item.

[Introduction to Mechanistic Interpretability](https://learn.arena.education/chapter1_transformer_interp/02_intro_mech_interp/intro/) · Compare the correct-token score with the head active and removed. Repeat on an unrelated head and a fresh sequence.

## 09 · Eigenvectors and eigenvalues

Find directions that a square matrix preserves up to scaling and see what repeated application does.

### A special direction

Most input arrows change direction when a matrix acts on them. An eigenvector v is a nonzero vector that ends up on its own line. Its eigenvalue λ (lambda) is the multiplier. A negative value reverses direction. Zero collapses the vector.

`Av = λv`

`A = [[3, 1], [1, 3]]`

`A[1, 1] = [4, 4] = 4[1, 1]`

`A[1, −1] = [2, −2] = 2[1, −1]`

The two directions have a useful interpretation. One moves both entries together and the other moves them apart. After two applications the multipliers become 4² = 16 and 2² = 4.

### Find them without guessing

For a two-by-two matrix [[a, b], [c, d]], the determinant ad − bc measures signed area scaling. If it equals zero, the columns cannot span the plane. At least one nonzero combination of them gives zero.

Rewrite Av = λv as (A − λI)v = 0. For a nonzero solution, the determinant must vanish. Subtract λ from each diagonal entry of A. Multiply the diagonal entries and subtract the product on the other diagonal.

`(3 − λ)² − 1 × 1 = 0`

`(3 − λ)² = 1      so 3 − λ is 1 or −1`

`λ = 2 or 4`

For λ = 4 the first equation reads 3x + y = 4x, so y = x. Any nonzero multiple of [1, 1] works. For λ = 2 the first equation gives y = −x. Check the second equation too.

### What if no real direction stays put?

A 90-degree rotation takes [x, y] to [−y, x]. No nonzero real vector stays on its own line. Eigenvectors are useful for many square maps, but rectangular maps even change the number of coordinates. We need a different question for those.

> If a simplified block adds Ax to x, each eigenvector of A with eigenvalue λ gets multiplied by 1 + λ. Real transformer blocks also have input-dependent nonlinear operations. Repeating a fixed matrix is an illustration.

[Try the interactive example for this lesson](../START-HERE.html#lesson-9).

### Practice

1. For the example matrix, find A[2, 2].
2. If Av = [−6, 3] and v = [2, −1], what is λ?
3. Find the determinant of [[3, 1], [1, 3]].
4. A residual block maps x to x + Ax. If Av = 2v, by what factor does the block multiply v after two applications?

**Explain in your own words**

Why exclude the zero vector?

[Eigenvectors and eigenvalues](https://www.3blue1brown.com/lessons/eigenvalues/) · Pause before a transformation. Predict what happens at 45° and 135° in the lesson 9 sweep, then compare the stretch.

## 10 · Singular value decomposition

Break a matrix into input directions, stretch factors and output directions. Use them to make a lower-rank approximation.

### What does SVD answer?

Singular value decomposition, abbreviated SVD, asks which perpendicular input directions are stretched most. Unlike the eigenvector question, the output directions can be different from the inputs. Every real matrix has an SVD, including a rectangular one.

`A = U Σ Vᵀ      Avᵢ = σᵢuᵢ`

Read from right to left. Vᵀ expresses the input along perpendicular unit directions vᵢ. The diagonal matrix Σ scales those coordinates by nonnegative numbers σᵢ, the singular values. U assembles the result along output directions uᵢ. These coordinate changes may rotate or reflect. Here capital Σ names a matrix. In an instruction to add terms, the same symbol denotes a sum.

### A matrix you can decompose by hand

Use A = [[0, 3], [2, 0]]. It sends [x, y] to [3y, 2x]. Test the unit input directions. The vertical one goes to [3, 0]. The horizontal one goes to [0, 2]. Their outputs are perpendicular. The vertical input wins with stretch 3.

`Vᵀ = [[0, 1], [1, 0]]      Σ = [[3, 0], [0, 2]]      U = I`

`[4, 1] → [1, 4] → [3, 8] → [3, 8]`

How can we find the stretches? AᵀA sends an input direction through A and then back through its transpose. It is square and symmetric. Its eigenvalues are the squared stretches. Here AᵀA = [[4, 0], [0, 9]]. The square roots are 2 and 3, conventionally listed largest first. For a positive stretch, divide Avᵢ by σᵢ to get uᵢ.

### Keep only the strongest direction

The rank equals the number of nonzero singular values. To get a rank-one approximation, keep only the largest stretch and replace 2 with zero. For any input, this gives [3y, 0]. At [4, 1] the exact result is [3, 8], so the error has length 8. The weaker direction carried most of this input.

`A₁x = σ₁u₁(v₁ · x)      retained squared matrix energy = 3²/(3² + 2²) = 9/13`

Keeping the leading directions minimizes the sum of squared matrix-entry errors at that rank. A fraction of matrix energy is not a percentage of answers preserved.

> A weight matrix can strongly amplify a direction a dataset rarely uses. Check both the singular value and how much real inputs project onto that direction. Test the task after any approximation.

[Try the interactive example for this lesson](../START-HERE.html#lesson-10).

### Practice

1. Give the singular values of [[0, 3], [2, 0]] from largest to smallest.
2. For A above compute A[1, 2].
3. What is the length of the error for [1, 2] if we keep only the top singular direction?
4. AᵀA has eigenvalues 16, 9 and 0. What are the singular values in order?

**Explain in your own words**

Can a large singular value alone identify a concept such as counting?

[Toy Models of Superposition](https://transformer-circuits.pub/2022/toy_model/index.html) · Draw three different feature directions in two dimensions. Which projections interfere? Why might that matter less if features rarely co-occur?

## 11 · From slope to derivative

Estimate how much an output changes when you nudge a single input.

### Rise divided by run

A graph pairs each input x with an output f(x). Its horizontal axis tracks x. Its vertical axis tracks f(x). The slope between two points is the change in output divided by the change in input. The symbol Δ, pronounced delta, means change.

`f(x) = 3x − 2      f(1) = 1      f(4) = 10`

`slope = Δoutput / Δinput = (10 − 1)/(4 − 1) = 3`

For a line this ratio is constant. For f(x) = x² the slope depends on where you start and how far you move.

### Zoom in on x = 3

Call a small input step h. With h = 1 you get a slope of 7. With h = 0.1 you get 6.1. With h = 0.01 you get 6.01. The value these slopes approach as the step shrinks is the derivative f′(3). Never divide by a zero step.

`[f(x + h) − f(x)]/h = [(x + h)² − x²]/h`

`[x² + 2xh + h² − x²]/h = 2x + h      for h ≠ 0`

`f′(x) = 2x      f′(3) = 6`

The expansion comes from multiplying (x + h) by (x + h). As h approaches zero the leftover h disappears. A derivative predicts a small change using Δoutput ≈ f′(x) × Δinput.

### Rules worth learning

The derivative of a constant is 0. For ax + b it is a. Differentiate a sum term by term. For positive whole n, the derivative of xⁿ is n times x raised to n − 1. exp(x) is its own derivative. The derivative of ln(x) is 1/x for positive x.

`f(x) = 2x³ − 4x + 7      f′(x) = 6x² − 4`

To check a numerical derivative, try [f(x+h) − f(x−h)]/(2h). With x² at 3 and h = 0.1, use (9.61 − 8.41)/0.2 = 6. Extremely tiny steps can lose precision on a computer.

> A sensitivity is local. At x = 0 the derivative of x² is zero, although changing x from 0 to 4 raises the output by 16. A large replacement can behave very differently from a tiny nudge.

[Try the interactive example for this lesson](../START-HERE.html#lesson-11).

### Practice

1. Find the slope between the points [2, 5] and [5, 17].
2. For f(x) = x², find f′(−3).
3. For f(x) = 2x³ − 4x + 7, find f′(2).
4. The derivative at x is 5. Estimate the output change for a step of −0.04.

**Explain in your own words**

Is a derivative of zero evidence that a component never matters?

[Essence of Calculus · The paradox of the derivative](https://www.3blue1brown.com/lessons/derivatives/) · Sketch the tangent at x = 3. In the slope exercise, shrink the step and check your estimate.

## 12 · Partial derivatives and gradients

Measure sensitivity to several inputs and take a small step to reduce an error.

### Hold the other input fixed

For f(x, y) = x² + 3xy, first change x while treating y like a fixed number. The result is a partial derivative. The curled symbol ∂ reminds us we are changing one input at a time. For the other partial, hold x fixed instead.

`∂f/∂x = 2x + 3y      ∂f/∂y = 3x`

`At [2, 1] these are 7 and 6`

The gradient ∇f collects those partial derivatives in input order. Here it is [7, 6]. A small step d changes f by approximately the dot product ∇f · d. In the usual Euclidean coordinates the gradient points toward steepest local increase.

`d = [0.01, −0.02]      predicted change = 7(0.01) + 6(−0.02) = −0.05`

The original output is 10. At [2.01, 0.98] the output is 9.9495. The actual change is −0.0505.

### Minimize a loss

A loss is a number measuring error. Suppose a model predicts w and the target is 3. Use L(w) = (w − 3)². Expand it as w² − 6w + 9. Its derivative is 2w − 6. In gradient descent, subtract a small positive learning rate times the gradient.

`w = 1      L = 4      gradient = −4      learning rate = 0.25`

`new w = 1 − 0.25 × (−4) = 2      new loss = 1`

A step that is too large can overshoot. A rate of 1.5 here gives w = 7 and loss 16. Try both rates. In two dimensions the same rule applies to each coordinate.

> During training we often differentiate the loss with respect to weights. During interpretability experiments we can freeze the weights and differentiate a score with respect to temporary internal activations.

[Try the interactive example for this lesson](../START-HERE.html#lesson-12).

### Practice

1. Find the gradient of x² + 3xy at [1, 2].
2. For gradient [4, −2] and step [0.1, 0.2], estimate the change.
3. For L(w) = (w − 3)², find the gradient at w = 5.
4. Starting at w = 5 with gradient 4, take a descent step of learning rate 0.1. Give the new w.

**Explain in your own words**

Why do the partial derivatives need an order?

[But what is a neural network?](https://www.3blue1brown.com/lessons/neural-networks/) · Pick one network weight. Explain how changing its sign can reverse a contribution. Try it in the room model.

## 13 · The chain rule and attribution

Backpropagate through a small computation and check a gradient-based prediction against an actual intervention.

### Follow the intermediate number

If a change of 1 unit in x produces 3 units of h and each unit of h changes the score by 4, the score changes by 12 per unit of x, locally. This multiplication of slopes is the chain rule.

`h = 3x + 1      s = h²      x = 1`

`Forward pass gives h = 4 and s = 16`

`ds/dh = 2h = 8      dh/dx = 3      ds/dx = 8 × 3 = 24`

Work backwards from the score. If x reaches the output through two paths, add their contributions. For s = h² + 2x the extra direct path contributes 2, giving 26. Backpropagation reuses these local derivatives while traversing a calculation in reverse.

### One training example

Set prediction p = wx + b and target t. Let L = ½(p − t)². The factor ½ cancels the 2 when differentiating the square. With x = 3, w = 2, b = 1, t = 5 we get p = 7 and L = 2.

`∂L/∂p = p − t = 2`

`∂L/∂w = (p − t)x = 6      ∂L/∂b = (p − t) × 1 = 2`

For a whole linear layer y = Wx, the gradient going back to the input is Wᵀ times the output gradient. Each input can influence several outputs. The transpose collects those paths.

### Estimate an intervention

For an activation h, replacing it by h′ gives an estimated score change of (ds/dh)(h′ − h). If h′ = 0, this is the negative of gradient times activation. Always state whether you mean the score change or the score lost.

`s = h²      h = 4      h′ = 0`

`estimated change = 8 × (−4) = −32      actual change = 0 − 16 = −16`

For a linear readout s = 3h + 1, that estimate is exact. For a nonlinear score, compare it with a measured patch. One improvement is to average gradients along a path between the two values. For h² from 4 to 0 the slope falls linearly from 8 to 0. Its average is 4 and 4 × (−4) gives the exact change.

> **Attribution: estimate how much each earlier part contributed to the final answer, then confirm the top candidates with an intervention.** In everyday terms: Like working out how much of a dish's saltiness came from each ingredient by following each one through the recipe.

> In a gradient-based attribution experiment, rank candidate components by their estimated effects. Test a few high-ranked and low-ranked candidates with actual interventions. A large gradient alone does not say how far an activation moved.

[Try the interactive example for this lesson](../START-HERE.html#lesson-13).

### Practice

1. If h = 2x and s = h², find ds/dx at x = 3.
2. For s = (2x)² + 5x, find the derivative at x = 3.
3. For the training example, change the target to 8. Find ∂L/∂w.
4. An activation changes from 2 to 5 and the local score gradient is −4. Estimate new score minus old score.

**Explain in your own words**

How would you check that your backpropagation calculation is right?

[Interpretability in the Wild: a Circuit for Indirect Object Identification in GPT-2 small](https://arxiv.org/abs/2211.00593) · Predict which name wins in a fresh sentence. State what changing one path would tell you beyond changing the whole head.

[Indirect Object Identification](https://learn.arena.education/chapter1_transformer_interp/21_ioi/) · Compare the correct-name score gap with a same-run patch and with a donor patch. Record a result that would weaken your explanation.

## 14 · Probability, averages and uncertainty

Calculate an expectation, distinguish conditional probability from independence, and measure variation across examples.

### Probability as a share

If 3 of 12 equally likely cases fail, the chance of failure is 3/12 = 0.25. The chance of passing is 1 − 0.25 = 0.75. A probability distribution lists the probabilities for mutually exclusive outcomes that cover all possibilities. They must be nonnegative and add to 1.

Suppose 6 of those 12 examples are long, and all 3 failures are long. Given that an example is long, the denominator is 6. Write P(failure given long) as P(F | L).

`P(F | L) = 3/6 = 0.5      P(L) = 6/12 = 0.5`

`P(F and L) = P(L) × P(F | L) = 0.25`

Two events are independent if knowing one leaves the chance of the other unchanged. Here P(F | L) = 0.5 differs from P(F) = 0.25. Reusing one prompt many times can tell us about that prompt under sampling. It does not create many independent examples of the task.

### Expected value

The expected value is a probability-weighted average of the outcomes. Suppose a patch raises the correct token score by 4 with probability 0.75 and lowers it by 2 with probability 0.25.

`E[X] = Σᵢ pᵢxᵢ = 0.75 × 4 + 0.25 × (−2) = 2.5`

The average can lie between outcomes. Variance measures the average squared distance from the mean. Standard deviation is its square root and uses the same units as the outcomes.

`Var(X) = 0.75(4 − 2.5)² + 0.25(−2 − 2.5)² = 6.75`

`standard deviation = √6.75 ≈ 2.598`

### Estimate from a sample

For observed changes [1, 2, 3], the sample mean is (1 + 2 + 3)/3 = 2. To estimate population variance from an independent random sample, divide the sum of squared deviations by n − 1. Estimating the mean from these same observations leaves only n − 1 deviations free to vary.

`sample variance = (1 + 0 + 1)/(3 − 1) = 1`

`sample standard deviation s = 1      estimated standard error of mean = s/√n ≈ 0.577`

Standard deviation describes variation among examples. Standard error describes uncertainty in the estimated mean under independent sampling. A small standard error cannot correct biased data collection.

> For two versions of a model tested on the same prompts, compute a difference per prompt first. Report how variable the differences are, together with their mean.

[Try the interactive example for this lesson](../START-HERE.html#lesson-14).

### Practice

1. Eight of 20 prompts are long and two of the long ones fail. Find P(failure given long).
2. A patch gives +3 with probability 0.8 and −2 otherwise. Find its expected change.
3. Compute the sample variance of [2, 4, 6].
4. There are 16 independent changes and their sample standard deviation is 4. Find the estimated standard error of their mean.

**Explain in your own words**

Why could one prompt sampled 100 times be a poor basis for a claim about all prompts?

## 15 · Softmax and log probabilities

Turn vocabulary scores into probabilities, then score a multi-token answer.

### Scores compete with each other

A logit is a raw score before conversion to probabilities. It can be any real number. Softmax makes all the weights positive by exponentiating, then divides by their sum. Increasing one score takes probability away from the others.

`pᵢ = exp(zᵢ) / Σⱼ exp(zⱼ)`

`scores [0, ln(2), ln(3)] → positive weights [1, 2, 3]`

`total = 6      probabilities [1/6, 2/6, 3/6]`

Adding the same constant to every score multiplies every positive weight by the same amount. It cancels in the division. For large scores subtract the biggest one before exponentiating.

`[1000, 1001] → [−1, 0] → [0.368, 1] → [0.269, 0.731]`

### Two choices and temperature

With scores [0, s], the probability of the second answer is the sigmoid of s. Equivalently s is the difference between two logits. A positive gap favors the second choice. At zero the two are tied.

`sigmoid(s) = 1/(1 + exp(−s))`

At positive temperature T divide each score by T before softmax. T below 1 enlarges gaps. T above 1 shrinks them. The top-ranked token stays the same unless tied. Sampling can still change the chosen token. Greedy selection directly picks the maximum.

### Score a sequence

The next token depends on what has already been written. If a model gives the digit 2 probability 0.8 and gives 0 probability 0.5 after seeing that 2, the chance of writing those two tokens in order is 0.4. No independence assumption is needed.

`ln P(20) = ln(0.8) + ln(0.5) ≈ −0.2231 − 0.6931 = −0.9163`

An exact answer may also require a stopping symbol. To compare candidates, decide where the sequence ends. Record whether you use raw model probabilities or a filtered sampling distribution.

> A common training loss is the negative log probability of the observed answer. For the two-token example the summed loss is about 0.9163. Lower is better. Compare this with the gradient of the loss in lesson 12.

[Try the interactive example for this lesson](../START-HERE.html#lesson-15).

### Practice

1. For logits [0, 0, 0, 0], give the probability assigned to one choice.
2. Find the second probability for scores [0, ln(3)].
3. At temperature 0.5, what is the scaled gap between logits 1 and 3?
4. Two successive target tokens have conditional probabilities 0.5 and 0.5. Give their total natural log probability to three decimals.

**Explain in your own words**

If two candidate answers both start with the digit 2, does the first-token score distinguish 20 from 25?

[Towards Best Practices of Activation Patching in Language Models](https://arxiv.org/abs/2309.16042) · Revisit one patch with both a logit gap and a probability change. What happens when the original probability is already near one?

[Attention in transformers, step by step](https://www.3blue1brown.com/lessons/attention/) · Draw a line between each room and each head. Which quantity changes if you alter a capacity but keep the room names fixed in the toy?

[Transformer Explainer](https://poloclub.github.io/transformer-explainer/) · Choose a position and a head. Record the strongest link. Explain why the link alone cannot tell you what patching the head will do.

## 16 · KL divergence and ablation

Measure how much a distribution changes even when the leading answer stays the same.

### Compare predictions before and after an intervention

Let P be the original probabilities and Q the probabilities after removing a component. Use the same input prefix, vocabulary, token ordering and score processing for both. Kullback–Leibler divergence, or KL, measures the average extra log loss from using Q when outcomes follow P. With natural logs its unit is the nat.

`KL(P ‖ Q) = Σᵢ Pᵢ ln(Pᵢ / Qᵢ)`

Read the formula from inside out. For each token divide the old probability by the new one. Take the natural log. Weight it by the old probability. Add the results. A token that gained probability can make a negative contribution. The total cannot be negative in exact arithmetic.

> **Ablation: remove one part, often by setting its output to zero, and see what stops working.** In everyday terms: Like leaving one ingredient out entirely and seeing whether the dish still works.

### Work both terms

Start with P = [0.8, 0.2]. After ablation Q = [0.5, 0.5]. Work with unrounded numbers until the last step.

`Token A gives 0.8 ln(0.8/0.5) ≈ 0.3760`

`Token B gives 0.2 ln(0.2/0.5) ≈ −0.1833`

`KL(P ‖ Q) ≈ 0.1927 nats      KL(Q ‖ P) ≈ 0.2231 nats`

In the reverse calculation, Q now supplies the weights too. This is why the two directions differ. KL is zero for identical distributions. It is not a distance with interchangeable arguments.

### Avoid misleading measurements

If Pᵢ = 0 that term contributes zero. If Pᵢ is positive and Qᵢ is zero, forward KL is infinite. A missing token in a top-k report may still have positive probability. You cannot recover exact full-vocabulary KL from that report alone.

For very small probabilities, use log probabilities directly. Compute log pᵢ = zᵢ − m − ln(Σⱼ exp(zⱼ − m)), with m the largest logit. Then sum Pᵢ(log pᵢ − log qᵢ). Subtracting m keeps the exponentials manageable.

> KL tells you how much the model changed. To decide if it got better, also measure the target token’s log probability or task accuracy. If a model generated different earlier text, later distributions answer different questions. Force a shared continuation when testing one step.

[Try the interactive example for this lesson](../START-HERE.html#lesson-16).

### Practice

1. Find KL(P ‖ P) for any probability distribution P.
2. For P = [0.75, 0.25] and Q = [0.5, 0.5], give forward KL to three decimals.
3. For P = [0.9, 0.1] and Q = [0.6, 0.4], give forward KL to three decimals.
4. For one token Pᵢ = 0.2 and Qᵢ = 0.4. Give its signed contribution to forward KL to three decimals.

**Explain in your own words**

Why report a correct-answer score as well as KL?

[Towards Monosemanticity: Decomposing Language Models With Dictionary Learning](https://www.anthropic.com/research/towards-monosemanticity-decomposing-language-models-with-dictionary-learning) · What would you measure besides reconstruction error to decide whether a particular feature has a useful interpretation?

[A is for Absorption](https://arxiv.org/abs/2409.14507) · Give one positive example, one negative example and one case that could reveal a missed part of a proposed feature.

[Neuronpedia · Explore features](https://www.neuronpedia.org/) · Write a label from three examples. Find a fourth that would make you revise it. Describe what evidence would establish a causal role.

## 17 · Test a claim with paired data

Choose a null hypothesis, run an exact sign test and explain what a p-value permits you to conclude.

### Design before measuring

Suppose you suspect one attention head helps select the correct room. For each independent prompt, measure the correct-token score minus a distractor score in both runs. Define the paired effect as the original gap minus the ablated gap. A positive value means removing the head hurt the margin.

State the question in advance. We will test whether positive effects are more common than negative effects among non-ties. Under the null hypothesis, a nonzero effect is equally likely to have either sign. The alternative says positives are more likely. This is a one-sided test. Do not choose the direction after seeing the data.

> **Noise floor: how much results move when nothing was changed. Judge an effect against this variation, and use repeats: averaging many runs can reveal effects smaller than one run's noise.** In everyday terms: Like weighing yourself twice in a row: if the scale moves half a kilo on its own, a 200-gram change means nothing.

### Count equally likely outcomes

Imagine eight independent non-tied effects, seven positive. Under the null each sign is like a fair coin. Two choices repeated eight times give 2⁸ = 256 equally likely sign strings. Exactly seven positives leave eight possible positions for the single negative. All eight positive gives one more case.

`one-sided p = P(7 or 8 positives under the null) = (8 + 1)/256 ≈ 0.0352`

A p-value is the probability of a result at least this extreme under the null and test assumptions. It does not give the probability that the null is true. For the two-sided version, count both equally extreme tails. Here that gives 18/256 ≈ 0.0703. Never let a doubled probability exceed 1.

### Look at magnitude as well

Take changes [0.1, 0.1, 0.2, 0.2, 0.3, 0.4, 0.5, −3]. Seven are positive, yet the mean is (1.8 − 3)/8 = −0.15. The median, the middle value after sorting or the average of the middle pair, is 0.2. The sign test asks about the frequency of signs. It cannot establish a positive mean.

### Decide how much to claim

If you chose a 0.05 cutoff and the one-sided test beforehand, 0.0352 falls below it. Report the actual p-value, sample size, tie count, direction, effect sizes and sampling design. The exact test here discards ties and assumes independent fair signs under the null. With all ties, report no informative pairs.

> Looking at 100 heads and reporting only the smallest p-value makes false positives easy. Separate discovery and confirmation prompts. If testing 100 prespecified claims together, a conservative Bonferroni cutoff is 0.05/100. Prompts made by tiny edits to one template may be correlated. Prefer independently sampled units or group by independent source.

[Try the interactive example for this lesson](../START-HERE.html#lesson-17).

### Practice

1. Six independent nonzero differences are all positive. Under fair signs, find the one-sided p-value.
2. Eight independent pairs give seven positive and one negative. Find the two-sided p-value to three decimals.
3. For paired changes [2, 1, 0, −3, 0, 4], how many non-ties enter a sign test?
4. Among 10 prespecified tests, give the Bonferroni per-test cutoff for a family cutoff of 0.05.

**Explain in your own words**

If a component is chosen because it looked impressive on these eight prompts, what should you do next?

[How to use and interpret activation patching](https://arxiv.org/abs/2404.15255) · Write a one-paragraph protocol with a baseline, intervention, matched control, metric and rule for rejecting the explanation.

## 18 · Measure a real intervention

Use the actual seed-2 model from the first experiment to connect geometry, gradients, probabilities and causal tests.

### Recreate the original prediction

Open the two-head experiment and reset it. Select Blue, Theatre and seed 2. The two room rows encode 20 seats as −1 and 40 as +1. For this layout the two scalar head outputs form a state h. The output weights w read this state with a dot product. Values below are rounded. Use the live calculations for full precision.

`h ≈ [2.662085, −1.823901]      w ≈ [−2.922967, −0.605402]`

`s = h · w ≈ −7.781188 + 1.104193 = −6.676995`

`P(40) = sigmoid(s) ≈ 0.001258      P(20) ≈ 0.998742`

Where did the first scalar come from? Head 1 gives Blue a share of about 0.872738. Its weighted input in each column is 0.872738(−1) + 0.127262(1) = −0.745476. Dotting those two equal entries with the learned row [−0.645774, −2.925212] gives about 2.662085.

### Ablate one output

Set the first head’s scalar to zero. Keep the rest fixed. This is a zero ablation. The score is now +1.104193. The answer flips from 20 to 40. The second head still contributes the same amount.

`Δs = w₁ × (0 − h₁) ≈ +7.781188`

`Q(40) ≈ 0.751045      Q(20) ≈ 0.248955`

`KL(P ‖ Q) ≈ 0.998742 ln(0.998742/0.248955) + 0.001258 ln(0.001258/0.751045)`

`KL(P ‖ Q) ≈ 1.3794 nats`

The score gradient with respect to h is exactly w. This linear final layer makes the gradient estimate exact for the change in score. The sigmoid that converts that score to a probability is nonlinear.

> **Ablation: remove one part, often by setting its output to zero, and see what stops working.** In everyday terms: Like leaving one ingredient out entirely and seeing whether the dish still works.

### Compare with a donor patch

Change Blue’s theatre capacity to 40 in a separate run. Head 1 now outputs about −2.443803. Patching that number into the original state gives a new score of about 8.24735. This intervention tests whether the donor’s internal signal can change the original answer. Zeroing the head instead tests what happens when the signal is absent.

> **Patching: copy one internal value from a different run into this one, keep everything else fixed, and see whether the answer changes.** In everyday terms: Like two batches of dough that turned out differently: take one ingredient from the good batch, put it into the bad one, keep everything else the same, and see whether that alone fixes the bread.

> Head 2 pays a little more attention to Blue. Head 1 carries more influence over this particular theatre decision. Try the classroom layout before claiming either head is generally more important.

[Try the interactive example for this lesson](../START-HERE.html#lesson-18).

### Write your first result

Before clicking, predict the winner for each ablation. Record both probabilities, each score change and the KL values. Change the layout and repeat, then try the other training seeds. Write down an example that contradicts your first generalization. These related examples reveal how the toy works. Treating every click as an independent hypothesis test would overstate the evidence.

### Practice

1. Using the displayed rounded terms, compute the original score to three decimals.
2. Set only the second head to zero. What score remains to three decimals?
3. With the first head zeroed, enter the probability of 40 as a decimal to three places.
4. For the first-head donor patch, what is the new score minus the original, to three decimals?

**Explain in your own words**

What can you defend on the evidence from just this example?

[200 Concrete Open Problems in Mechanistic Interpretability](https://www.lesswrong.com/posts/LbrPTJ4fmABEdEnLf/200-concrete-open-problems-in-mechanistic-interpretability) · Write the prediction, the smallest dataset, a comparison condition and a stopping rule. Decide what evidence would make you change your mind.
