"""Build every side tutorial (DIR/index.html) from DIR/lesson.txt, reads.txt and widgets.js,
with the shared template math/side.in and the course frame. Standard library only.
Usage: python3 math/side.py            builds all tutorials listed in TUTORIALS"""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]
MATH = ROOT / 'math'
TUTORIALS = ['speculative', 'kv-cache', 'sae']

analogies = {}
for row in (MATH / 'analogies.txt').read_text(encoding='utf-8').splitlines():
    key, *texts = row.split('|')
    assert len(texts) == 6 and all(texts), key
    analogies[key] = texts
template = (MATH / 'side.in').read_text(encoding='utf-8')
shared = {name: (MATH / file).read_text(encoding='utf-8') for name, file in
          [('STYLES', 'styles.css'), ('GEOMETRY', 'geometry.js'), ('FRAME', 'frame.js')]}

for name in TUTORIALS:
    here = ROOT / name
    title, goal, *lines = (here / 'lesson.txt').read_text(encoding='utf-8').strip().splitlines()
    assert lines and lines[0].startswith('after: '), f'{name}: lesson.txt needs an "after:" line naming its prerequisites'
    after = lines.pop(0)[7:]
    lesson = dict(title=title, goal=goal, after=after, body=[line for line in lines if line])
    widgets = (here / 'widgets.js').read_text(encoding='utf-8')
    for line in lesson['body']:
        if line.startswith('% '):
            assert line[2:] in analogies, f'{name}: unknown analogy {line}'
        if line.startswith('@ '):
            assert line[2:] + ':[' in widgets, f'{name}: no widget {line}'
    reads = []
    for row in (here / 'reads.txt').read_text(encoding='utf-8').splitlines():
        kind, paper, author, url, focus = row.split('|')
        assert kind in ('Read', 'Watch', 'Explore', 'Build') and url.startswith('https://'), row
        reads.append([kind, paper, author, url, focus])
    page = template
    for key, value in [('TITLE', title), ('LESSON', json.dumps(lesson, ensure_ascii=False)), ('READS', json.dumps(reads, ensure_ascii=False)),
                       ('ANALOGIES', json.dumps(analogies, ensure_ascii=False)), ('WIDGETS', widgets), *shared.items()]:
        tag = '{{' + key + '}}'
        assert page.count(tag) == 1, tag
        page = page.replace(tag, value)
    (here / 'index.html').write_text(page, encoding='utf-8')
