"""Train a two-head lookup model on the CPU and export the learned weights.

Only NumPy is required. No pretrained model or outside data is used.
"""
import itertools

import numpy as np

# Rows are keyed by name (Blue, Red). Columns are classroom and theatre.
# -1 and +1 represent 20 and 40 seats. Enumerate all 16 tables and four queries.
X = np.array(list(itertools.product([-1., 1.], repeat=4))).reshape(16, 2, 2)
# Use three quarters for training. Reserve a balanced selection of tables.
TEST = np.array([1, 4, 11, 14])
TRAIN = np.setdiff1d(np.arange(len(X)), TEST)


def forward(weights, x):
    """a[h,q,r] is attention to row r given query room q, for head h."""
    scores, values, out = weights
    a = np.exp(scores - scores.max(-1, keepdims=True))
    a /= a.sum(-1, keepdims=True)
    # For each query, each head mixes the two rows and returns a scalar.
    mix = np.einsum('hqr,brc->bqhc', a, x)
    z = np.einsum('bqhc,hc->bqh', mix, values)
    logits = z @ out
    return a, mix, z, logits


def loss_grad(weights, x):
    a, mix, z, logits = forward(weights, x)
    _, values, out = weights
    # Binary cross-entropy on the signed labels for both output columns.
    loss = np.logaddexp(0., -x * logits).mean()
    dy = -x / (1 + np.exp(x * logits)) / x.size
    do = np.einsum('bqh,bqc->hc', z, dy)
    dz = dy @ out.T
    dv = np.einsum('bqh,bqhc->hc', dz, mix)
    da = np.einsum('bqh,hc,brc->hqr', dz, values, x)
    ds = a * (da - (da * a).sum(-1, keepdims=True))
    return loss, [ds, dv, do]


def fit(seed, steps=900, record=None):
    rng = np.random.default_rng(seed)
    w = [rng.normal(0, 0.35, shape) for shape in [(2, 2, 2), (2, 2), (2, 2)]]
    for step in range(steps + 1):
        loss, grads = loss_grad(w, X[TRAIN])
        if record is not None:
            record(step, w, loss)
        if step == steps:
            break
        for param, grad in zip(w, grads):
            param -= 0.4 * grad
    return w


def report(weights):
    a, _, z, logits = forward(weights, X)
    correct = np.sign(logits) == X
    # Replace one scalar with its value when the requested cell is flipped.
    # A positive signed shift moves toward the donor answer.
    effects = np.zeros((2, 2))
    for i, table in enumerate(X):
        for room, col in itertools.product(range(2), repeat=2):
            donor = table.copy()
            donor[room, col] *= -1
            z_donor = forward(weights, donor[None])[2][0, room]
            changes = (z_donor - z[i, room]) * weights[2][:, col]
            effects[col] -= table[room, col] * changes / (2 * len(X))
    return dict(train_correct=int(correct[TRAIN].sum()), test_correct=int(correct[TEST].sum()),
                attention=a.tolist(), mean_signed_change=effects.tolist(),
                weights=[p.tolist() for p in weights])


if __name__ == '__main__':
    for seed in range(6):
        r = report(fit(seed))
        print(seed, r['train_correct'], r['test_correct'],
              np.round(r['mean_signed_change'], 2).tolist(),
              np.round(np.array(r['attention'])[:, 0, 0], 3))
