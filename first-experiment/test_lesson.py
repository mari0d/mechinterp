"""Numerical and browser-calculation tests for the self-contained lesson."""
import json
from pathlib import Path
import subprocess
import unittest

import numpy as np

from train import X, TRAIN, TEST, forward, fit, loss_grad, report


class LessonTests(unittest.TestCase):
    def test_gradients(self):
        params = fit(2, steps=2)
        _, grads = loss_grad(params, X[TRAIN])
        eps = 1e-5
        for p, g in zip(params, grads):
            for i in np.ndindex(p.shape):
                base = p[i]
                p[i] = base + eps
                pos = loss_grad(params, X[TRAIN])[0]
                p[i] = base - eps
                neg = loss_grad(params, X[TRAIN])[0]
                p[i] = base
                self.assertAlmostEqual((pos - neg) / (2 * eps), g[i], places=8)

    def test_browser_matches_numpy(self):
        self.assertEqual(len(set(TRAIN) & set(TEST)), 0)
        html = Path(__file__).with_name('first-experiment.html').read_text()
        js = html.split('<script>')[1].split('</script>')[0].rsplit('boot();', 1)[0]
        test = """
const results=models.map(m=>[0,1].map(room=>[0,1].map(col=>{
    const a=[[-1,-1],[1,1]], b=a.map(row=>row.slice());
    b[room][col]*=-1;
    const u=calculate(m,a,room,col),v=calculate(m,b,room,col);
    return [u.y,v.contrib[0]+u.contrib[1],u.contrib[0]+v.contrib[1],v.y];
})));
console.log(JSON.stringify([models,results]));
"""
        models, js_out = json.loads(subprocess.check_output(['node', '-e', js + test]))
        self.assertEqual(len(models), 6)
        for seed, model in enumerate(models):
            w = fit(seed)
            reference = report(w)
            self.assertEqual((model['train_correct'], model['test_correct']), (48, 16))
            self.assertEqual((reference['train_correct'], reference['test_correct']), (48, 16))
            for k in ('attention', 'mean_signed_change'):
                np.testing.assert_allclose(model[k], reference[k], atol=1e-7)
            a = X[3]
            for q, c in np.ndindex(2, 2):
                b = a.copy()
                b[q, c] *= -1
                zs = forward(w, np.stack([a, b]))[2]
                expected = [sum(zs[(i >> h) & 1, q, h] * w[2][h, c] for h in range(2))
                            for i in range(4)]
                np.testing.assert_allclose(js_out[seed][q][c], expected, atol=1e-7)
        # Default example. Head 2 attends more but head 1 flips the decision.
        att = models[2]['attention']
        self.assertGreater(att[1][0][0], att[0][0][0])
        self.assertEqual(np.sign(js_out[2][0][1]).tolist(), [-1, 1, -1, 1])


if __name__ == '__main__':
    unittest.main()
