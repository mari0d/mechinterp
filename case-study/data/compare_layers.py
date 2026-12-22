"""Compare synthetic final-position residuals after each decoder layer."""
import csv
from pathlib import Path
import sys

import numpy as np


def load(root, step):
    x = np.load(root / f'step-{step}.npy', allow_pickle=False)
    if x.shape != (40, 8192) or not np.isfinite(x).all():
        raise ValueError(f'invalid trace {root} {step} {x.shape}')
    return x.astype(np.float64)


def metrics(x, ref):
    norm = lambda a: np.linalg.norm(a, axis=1)
    return norm(x - ref) / norm(ref), (x * ref).sum(1) / (norm(x) * norm(ref))


def main(a, b):
    new, old = [dict((step, load(root, step)) for step in [7, 8]) for root in (a, b)]
    pairs = dict(matched=(new[7], new[8]), original=(old[7], old[8]),
                 across_nine=(old[7], new[7]), across_split=(old[8], new[8]))
    columns = {'layer': range(40)}
    for pair, inputs in pairs.items():
        columns[pair + '_relative_l2'], columns[pair + '_cosine'] = metrics(*inputs)
    out = csv.writer(sys.stdout, lineterminator='\n')
    out.writerow(columns)
    out.writerows(zip(*columns.values(), strict=True))


if __name__ == '__main__':
    main(*map(Path, sys.argv[1:]))
