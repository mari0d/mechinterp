# When a runtime difference looks like model behavior

A model had to decide if a room with 20 seats met a 25-seat threshold. A nearby row described another room with 40 seats. Before investigating what the network represented, we checked whether processing the same input in different groups gave comparable scores.

## The control

The custom Swift test processed 446 prompt tokens in groups of eight. It then supplied a fixed nine-token start to the answer. The correct next token was the digit 2. Each trial used a fresh cache. No token was sampled for this measurement.

| Final nine tokens | Swift with shaders borrowed from Ollama | Swift with the matching MLX shaders |
|---|---:|---:|
| One at a time | 99.9904% | 99.9904% |
| All nine together | 0.000843% | 99.9857% |
| Eight, then one | 99.9812% | 99.9812% |

Only the shader library in the test build changed for the first comparison. Repeating the comparison with layer tracing reproduced the effect. The library mismatch affected our custom Swift build. This does not show a fault in how Ollama uses its own library.

## Try the mathematics

Use the [recorded values](layers.csv) and the chart. Each hidden state is a vector of 8,192 numbers for the final token. Each curve compares nine together with eight then one using the same library. Layer numbering starts at zero.

![Similarity of the final token states across chunk sizes](layers.svg)

1. After lesson 4, compare the two final cosine values. What does a value near 1 tell you about direction? What does it leave unknown?
2. After lesson 8, inspect the column named across_split_relative_l2. Which measurements hold the input grouping fixed and change only the library?
3. After lesson 16, decide whether the three rows of the table above let you calculate the exact full-vocabulary KL divergence.
4. After lesson 17, explain why one successful long run in Swift cannot establish that it is more reliable than Ollama.

## Check your reasoning

The last cosine values are approximately 0.9944 and 0.1702. A high value alone does not guarantee equal magnitudes or equal output scores. The two across columns for each grouping compare libraries. For the split suffix the recorded arrays matched exactly in all layers. The nine-together comparison already differs at layer 0. This bounds where the divergence starts but does not identify a particular kernel.

Only one token probability is shown for each trial. You can calculate a binary divergence by grouping all other tokens together, but the probabilities within that group are missing. The full-vocabulary divergence remains unknown. The earlier comparison involved different cache states and sampling controls. A single correct sample is compatible with both systems having the same underlying success rate.
