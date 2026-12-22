"""Build the experiment and an offline replay of every update for seed 2."""
import json
from pathlib import Path

from train import fit, report

root = Path(__file__).resolve().parent
trace = []
# NumPy installs differ in the last bits of their sums (about 1e-14 relative),
# so full-precision exports change on every machine. Nine significant digits
# hide that noise (a boundary crossing is about a 1-in-3000 event per rebuild)
# and stay far inside the 1e-7 tolerances of the tests.
DIGITS = 9


def rounded(value):
    if isinstance(value, float):
        return float(f'{value:.{DIGITS}g}')
    if isinstance(value, (list, tuple)):
        return [rounded(v) for v in value]
    if isinstance(value, dict):
        return {k: rounded(v) for k, v in value.items()}
    return value


def snapshot(step, weights, loss):
    assert step == len(trace)
    trace.append([float(loss), *(float(w) for group in weights for w in group.flat)])


def build(name, **fields):
    page = (root / (name + '.in')).read_text(encoding='utf-8')
    fields['WIRING'] = (root / 'wiring.js').read_text(encoding='utf-8')
    for key, value in fields.items():
        marker = key + '_HERE'
        assert page.count(marker) == 1
        page = page.replace(marker, value)
    dest = 'first-experiment' if name == 'lesson' else name
    (root / (dest + '.html')).write_text(page, encoding='utf-8')


data = [report(fit(seed, record=snapshot if seed == 2 else None)) for seed in range(6)]
build('lesson', WEIGHTS=json.dumps(rounded(data), separators=(',', ':')))
build('workshop', TRACE=json.dumps(rounded(trace), separators=(',', ':')),
      LAB=(root / 'workshop.js').read_text(encoding='utf-8'),
      STYLE=(root.parent / 'math/styles.css').read_text(encoding='utf-8'))
