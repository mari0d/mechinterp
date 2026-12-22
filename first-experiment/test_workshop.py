"""Cross-check the standalone browser replay against the Python training rule."""
import json
from pathlib import Path
import subprocess
import unittest

import numpy as np

from train import X, TRAIN, TEST, fit, forward, loss_grad

ROOT = Path(__file__).parent


class WorkshopTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        html = (ROOT / 'workshop.html').read_text(encoding='utf-8')
        cls.script = html.split('<script>')[1].split('</script>')[0].rsplit('boot();', 1)[0]
        cls.frames = json.loads(cls.script.split('const trace=')[1].split(';')[0])

    def test_every_step(self):
        self.assertEqual(len(self.frames), 901)
        weights = fit(2, steps=0)
        for row in self.frames:
            loss, gradient = loss_grad(weights, X[TRAIN])
            # build.py stores nine significant digits, so allow 5e-10 relative error.
            np.testing.assert_allclose(row, [loss, *(v for w in weights for v in w.flat)],
                                       atol=1e-11, rtol=1e-8)
            weights = [w - 0.4 * g for w, g in zip(weights, gradient)]
        page = (ROOT / 'first-experiment.html').read_text(encoding='utf-8')
        trained = json.loads(page.split('const models=')[1].split(';')[0])[2]
        flat = np.concatenate([np.ravel(w) for w in trained['weights']])
        np.testing.assert_allclose(self.frames[-1][1:], flat, atol=1e-11)

    def test_scoring(self):
        test = """
const runs=trace.map(row=>{
  const {train,test}=check(unpack(row.slice(1)));
  return [train,test];
});
const scenarios=[design,Array(16).fill(0),design.map((v,i)=>i===0?-1:v)];
console.log(JSON.stringify([tables,[...held],runs,scenarios.map(w=>check(unpack(w)))]));
"""
        tables, held, runs, examples = json.loads(subprocess.check_output(
            ['node'], input=(self.script + test).encode('utf-8')))
        np.testing.assert_array_equal(tables, X)
        np.testing.assert_array_equal(held, TEST)
        self.assertEqual([len(x['misses']) for x in examples[:2]], [0, 64])
        self.assertGreater(len(examples[2]['misses']), 0)
        for frame, actual in zip(self.frames, runs):
            w = np.array(frame[1:])
            params = [w[:8].reshape(2, 2, 2), w[8:12].reshape(2, 2), w[12:].reshape(2, 2)]
            ok = np.sign(forward(params, X)[3]) == X
            self.assertEqual(actual, [ok[TRAIN].sum(), ok[TEST].sum()])


if __name__ == '__main__':
    unittest.main()
