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

1. After lesson 3, inspect the column named across_split_relative_l2. Which measurements hold the input grouping fixed and change only the library?
2. After lesson 4, compare `matched_cosine` and `original_cosine` at layer 39, the ends of the two curves in the chart. What does a value near 1 tell you about direction? What does it leave unknown?
3. After lesson 16, decide whether the three rows of the table above let you calculate the exact full-vocabulary KL divergence.
4. After lesson 17, explain why one correct answer from each runtime cannot show that one runtime is more reliable than the other.

## Check your reasoning

The two across columns for each grouping compare libraries. For eight then one, the recorded arrays matched exactly in all layers. The nine-together comparison already differs at layer 0. This bounds where the divergence starts but does not identify a particular kernel. The last cosine values are approximately 0.9944 and 0.1702. A high value alone does not guarantee equal magnitudes or equal output scores.

The table shows one token probability per trial (the JSON files add the top five). You can calculate a binary divergence by grouping all other tokens together, but the probabilities within that group are missing. The full-vocabulary divergence remains unknown. A single correct answer is compatible with both systems having the same underlying success rate. Comparing reliability needs many independent trials on each system and a test chosen before looking.

## Where the numbers come from

The measurements were taken on 21 December 2026 (UTC) by a Codex agent session driving a custom Swift probe against a local Qwen 4 checkpoint. The full record, build notes and replay steps are kept in the author's local probe project (`oi-local/qwen/benchmarks/analysis_v1/swift_probe/`), which is not part of this course.

| Item | Value |
|---|---|
| Model | Qwen 4 35B, text only, Ollama profile `qwen4-256k-t03-k20` |
| Manifest SHA-256 | `4b987485e76605846ae0869e3e948a69ee6ad02a99d6f531b5a426c23575f2ca` |
| Hidden state | 8,192 values at the final position, after each of 40 decoder layers |
| Runner | MLX Swift LM at `0566fdf7` with test-only changes, MLX Swift 0.33.1, Swift 6.3.3, debug build |
| Matched shaders | MLX 0.32.5 `mlx.metallib` from the macOS 27 arm64 wheel, hashes in [origin.json](data/origin.json) |
| Borrowed shaders | `mlx_metal_v4/mlx.metallib` bundled with Ollama 0.40.21 |
| Machine | Apple Silicon Mac with 48 GiB unified memory |

Files in the `data` folder:

- [fixed-suffix.json](data/fixed-suffix.json) holds the borrowed-shader column of the table. Step 4 is one at a time, step 7 is nine together and step 8 is eight then one. The field `two` is the probability of the digit 2.
- [fixed-matched.json](data/fixed-matched.json) holds the matched-shader column in the same step order.
- [fixed-trace-original.json](data/fixed-trace-original.json) and [fixed-trace-matched.json](data/fixed-trace-matched.json) are the repeat runs with layer tracing.
- [compare_layers.py](data/compare_layers.py) produced [layers.csv](layers.csv) from the traced arrays. The arrays themselves were temporary and are not kept.

**Checked on 22 December 2026.** `layers.csv` and `layers.svg` here are byte-identical to the originals in the probe folder. The six table values match the JSON files. In the agent transcript, each table value appears in the probe's own output before the agent saved a reformatted copy of that output to a file, and `layers.csv` is the direct output of the comparison script. The probe folder's offline tests pass (6 of 6). The measurements were not re-run for this check, and the 35 GB of weights were not re-hashed.
