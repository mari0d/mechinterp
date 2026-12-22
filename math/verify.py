"""Recompute the 72 stored answers and check the archived case-study table offline."""
import csv
import json
from math import comb, exp, log, sqrt
from pathlib import Path

import numpy as np

base = Path(__file__).resolve().parent
root = base.parent
array = np.array
norm = np.linalg.norm


def cosine(x, y):
    return np.dot(x, y) / (norm(x)*norm(y))


def remove(x, d):
    return x - d * (d @ x) / (d @ d)


def kl(p, q):
    return p*log(p/q) + (1-p)*log((1-p)/(1-q))


def derivative(f, x):
    return (f(x+1e-5)-f(x-1e-5))/2e-5


def terms(table):
    model = (root / 'first-experiment/first-experiment.html').read_text(encoding='utf-8')
    data = json.loads(model.split('const models=')[1].split(';')[0])
    scores, values, out = map(array, data[2]['weights'])
    att = np.exp(scores[:, 0, :])
    att /= att.sum(axis=1, keepdims=True)
    return ((att @ table)*values).sum(axis=1)*out[:, 1]


a, b = array([[1,2],[3,4]]), array([[2,0],[1,1]])
m = array([[1,2],[-1,3]])
basis = array([[1,1],[1,-1]])
d = array([1,1])
eig = array([[3,1],[1,3]])
svd = array([[0,3],[2,0]])
u, s, v = np.linalg.svd(svd)
rank_one = s[0]*np.outer(u[:,0],v[0])
h1, h2 = terms([[-1,-1],[1,1]])
patch = terms([[-1,1],[1,1]])[0]
x, y = 1, 2
expected = [
    [5-(-2)*3, 3/8, .6*20+.4*40, (-2-4)/3],
    [np.dot([-2,3,1],[-2,3,1]), norm([3,4]), 2**-3, log(exp(2)/exp(5))],
    [array([2,-3])+[-4,8], norm([-5,12]), array([6,8])/norm([6,8]), norm(array([4,6])-[1,2])],
    [np.dot([2,-1,3],[4,2,-1]), cosine([1,1],[1,-1]), cosine([-1,0],[3,4]), 12/sqrt(4)],
    [np.empty((7,3)).shape[1], m@[2,4], m@[0,1], np.dot([2,0],[3,1])-np.dot([1,1],[3,1])],
    [(np.zeros((5,2))@np.zeros((2,7))).shape, (b@a)[0], np.arange(1,7).reshape(2,3).T.ravel(), 8*11],
    [basis@[2,3], np.linalg.solve(basis,[6,2]), np.linalg.matrix_rank([[1,2],[2,4]]), basis.T@[1,0]],
    [np.dot([6,5],[2,0])/4, array([6,5])-remove(array([6,5]),array([2,0])),
     remove(array([5,1]),d), np.dot([2,-1],array([4,2])-remove(array([4,2]),d))],
    [eig@[2,2], -6/2, np.linalg.det(eig), (1+2)**2],
    [s, svd@[1,2], norm((svd-rank_one)@[1,2]), np.sqrt([16,9,0])],
    [(17-5)/(5-2), derivative(lambda t:t*t,-3), derivative(lambda t:2*t**3-4*t+7,2), 5*(-.04)],
    [[2*x+3*y,3*x], np.dot([4,-2],[.1,.2]), 2*(5-3), 5-.1*4],
    [derivative(lambda t:(2*t)**2,3), derivative(lambda t:(2*t)**2+5*t,3), (7-8)*3, -4*(5-2)],
    [2/8, np.dot([.8,.2],[3,-2]), np.var([2,4,6],ddof=1), 4/sqrt(16)],
    [1/4, exp(log(3))/(1+exp(log(3))), (3-1)/.5, 2*log(.5)],
    [kl(.3,.3), kl(.75,.5), kl(.9,.6), .2*log(.2/.4)],
    [1/2**6, 2*sum(comb(8,k) for k in [7,8])/2**8, np.count_nonzero([2,1,0,-3,0,4]), .05/10],
    [h1+h2, h1, 1/(1+exp(-h2)), patch-h1]
]
groups = (base/'course.txt').read_text(encoding='utf-8').split('@@ ')[1:]
for lesson, (group, targets) in enumerate(zip(groups, expected, strict=True), 1):
    rows = [line for line in group.splitlines() if line.startswith('? ')]
    for row, target in zip(rows, targets, strict=True):
        stored = [float(num) for num in row.split('|')[1].split(',')]
        np.testing.assert_allclose(stored, np.atleast_1d(target), atol=1e-7, rtol=0,
                                   err_msg=f'Lesson {lesson}, {row}')
print('72 numerical answers agree with independent calculations.')

case = root/'case-study'
notes = (case/'README.md').read_text(encoding='utf-8')
columns = {}
for name in ['suffix','matched','trace-original','trace-matched']:
    rows = json.loads((case/'data'/f'fixed-{name}.json').read_text(encoding='utf-8'))
    columns[name] = {row['step']:row['two'] for row in rows}
for step in [4,7,8]:
    for name in ['suffix','matched']:
        p = 100*columns[name][step]
        assert (f'{p:.6f}%' if p < .01 else f'{p:.4f}%') in notes
for step in [7,8]:
    for name, variant in [('suffix','trace-original'),('matched','trace-matched')]:
        np.testing.assert_allclose(columns[name][step],columns[variant][step],atol=1e-9)
with (case/'layers.csv').open(encoding='utf-8') as stream:
    rows = list(csv.DictReader(stream))
assert len(rows) == 40 and all(float(row['across_split_relative_l2']) == 0 for row in rows)
for key in ['original_cosine','matched_cosine']:
    assert format(float(rows[-1][key]),'.4f') in notes
print('Archived probability and layer summaries checked. No live inference.')
