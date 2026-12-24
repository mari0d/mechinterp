"""Build speculative/index.html from lesson.txt, reads.txt and the shared course frame. Standard library only."""
from pathlib import Path
import json

HERE = Path(__file__).resolve().parent
MATH = HERE.parent / 'math'
title, goal, *lines = (HERE / 'lesson.txt').read_text(encoding='utf-8').strip().splitlines()
lesson = dict(title=title, goal=goal, body=[line for line in lines if line])
analogies = {}
for row in (MATH / 'analogies.txt').read_text(encoding='utf-8').splitlines():
    key, *texts = row.split('|')
    assert len(texts) == 6 and all(texts), key
    analogies[key] = texts
widgets = (HERE / 'widgets.js').read_text(encoding='utf-8')
for line in lesson['body']:
    if line.startswith('% '):
        assert line[2:] in analogies, 'unknown analogy ' + line
    if line.startswith('@ '):
        assert line[2:] + ':[' in widgets, 'no widget ' + line
reads = []
for row in (HERE / 'reads.txt').read_text(encoding='utf-8').splitlines():
    kind, paper, author, url, focus = row.split('|')
    assert kind in ('Read', 'Watch', 'Explore', 'Build') and url.startswith('https://'), row
    reads.append([kind, paper, author, url, focus])
page = (HERE / 'page.in').read_text(encoding='utf-8')
for name, value in [('LESSON', json.dumps(lesson, ensure_ascii=False)), ('READS', json.dumps(reads, ensure_ascii=False)),
                    ('ANALOGIES', json.dumps(analogies, ensure_ascii=False)), ('STYLES', (MATH / 'styles.css').read_text(encoding='utf-8')),
                    ('GEOMETRY', (MATH / 'geometry.js').read_text(encoding='utf-8')), ('FRAME', (MATH / 'frame.js').read_text(encoding='utf-8')),
                    ('WIDGETS', widgets)]:
    tag = '{{' + name + '}}'
    assert page.count(tag) == 1, tag
    page = page.replace(tag, value)
(HERE / 'index.html').write_text(page, encoding='utf-8')
