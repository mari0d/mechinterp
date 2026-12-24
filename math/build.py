"""Build the offline reader, printable workbook and answer key. Standard library only."""
from pathlib import Path
import json
import re


def stated(text):
    """Numbers a worked solution states, so the stored answer can be checked against it."""
    out = []
    for token in re.findall(r'(?<![\w.])-?\d+(?:\.\d+)?(?:/\d+)?', text.replace('−', '-').replace(',', ' ')):
        top, _, bottom = token.partition('/')
        if bottom != '0':
            out.append(float(top) / float(bottom or 1))
    return out


BASE = Path(__file__).resolve().parent
ROOT = BASE.parent
chapters = []
for record in (BASE / 'course.txt').read_text(encoding='utf-8').split('@@ ')[1:]:
    title, goal, *lines = record.strip().splitlines()
    c = dict(title=title, goal=goal, body=[], problems=[], reads=[])
    for line in lines:
        if not line:
            continue
        if line.startswith('? '):
            q, a, hint, answer = line[2:].split('|')
            c['problems'].append(dict(q=q, a=[float(i) for i in a.split(',')], hint=hint, answer=answer))
        elif line.startswith('! '):
            c['reflect'], c['explain'] = line[2:].split('|')
        else:
            c['body'].append(line)
    assert len(c['problems']) == 4 and c['reflect']
    for item in c['problems']:
        seen = stated(item['answer'])
        for value in item['a']:
            assert any(abs(value - x) < 1e-10 or any(round(value, places) == x for places in range(3, 10)) for x in seen), f"solution text does not state {value}: {item['q']}"
    assert sum(line.startswith('@ ') for line in c['body']) == 1
    chapters.append(c)
assert len(chapters) == 18
# Analogies by background: key|gloss|curious|developer|security|science|hardware
analogies = {}
for row in (BASE/'analogies.txt').read_text(encoding='utf-8').splitlines():
    key, *texts = row.split('|')
    assert len(texts) == 6 and all(texts), key
    analogies[key] = texts
title, goal, *lines = (BASE/'intro.txt').read_text(encoding='utf-8').strip().splitlines()
intro = dict(title=title, goal=goal, body=[line for line in lines if line])
assert sum(line.startswith('@ ') for line in intro['body']) == 1
for line in intro['body'] + [l for c in chapters for l in c['body']]:
    if line.startswith('% '):
        assert line[2:] in analogies, 'unknown analogy ' + line
reading = ['# Guided reading for mechanistic interpretability', '',
           'Read one short section at a time. Each stop includes something to try. The articles and ARENA notebooks open online. The math course and two-head experiment work offline.', '']
for row in (BASE/'readings.txt').read_text(encoding='utf-8').splitlines():
    n, paper, author, url, focus, activity = row.split('|')
    chapters[int(n)-1]['reads'].append([paper, author, url, focus, activity])
    reading += [f'## Lesson {n} · [{paper}]({url})', '', author, '', focus, '', '**Try it.** ' + activity, '']
further = []
for row in (BASE/'further.txt').read_text(encoding='utf-8').splitlines():
    group, kind, paper, author, url, focus, activity = row.split('|')
    assert kind in ('Read', 'Watch', 'Explore', 'Build'), kind
    further.append([group, kind, paper, author, url, focus, activity])
reading += ['# Go further', '', 'For after the course, or to go deeper into any part of it.', '']
for group in dict.fromkeys(f[0] for f in further):
    reading += [f'## {group}', '']
    for _, kind, paper, author, url, focus, activity in (f for f in further if f[0] == group):
        reading += [f'### {kind} · [{paper}]({url})', '', author, '', focus, '', '**Try it.** ' + activity, '']
(ROOT/'READING-GUIDE.md').write_text('\n'.join(reading), encoding='utf-8')
book = ['# Mathematics for mechanistic interpretability', '',
        'Use pencil and paper first. Vector entries are in order. For approximate answers keep extra digits until the last step. The interactive version is [START-HERE.html](../START-HERE.html). The [solutions](Solutions.md) are separate.', '']
answers = ['# Worked solutions', '', 'Use [the workbook](Workbook.md) for the questions.', '']
def body_md(lines, anchor):
    out = []
    for line in lines:
        if line.startswith('@ '):
            line = f'[Try the interactive example for this lesson](../START-HERE.html#{anchor}).'
        elif line.startswith('= '):
            line = '`' + line[2:] + '`'
        elif line.startswith('## '):
            line = '#' + line
        elif line.startswith('% '):
            gloss, everyday = analogies[line[2:]][:2]
            line = f'> **{gloss}** In everyday terms: {everyday}'
        out.extend([line, ''])
    return out


book += [f"## 00 · {intro['title']}", '', intro['goal'], ''] + body_md(intro['body'], 'intro')
for n, c in enumerate(chapters, 1):
    header = f"## {n:02d} · {c['title']}"
    book += [header, '', c['goal'], '']
    answers += [header, '']
    book += body_md(c['body'], f'lesson-{n}')
    book += ['### Practice', '']
    for i, item in enumerate(c['problems'], 1):
        book.append(f"{i}. {item['q']}")
        answers += [f"**{i}. {item['q']}**", '', item['answer'], '']
    book += ['', '**Explain in your own words**', '', c['reflect'], '']
    answers += ['**Reflection**', '', c['explain'], '']
    for paper, _, url, focus, activity in c['reads']:
        book += [f'[{paper}]({url}) · {activity}', '']
(BASE/'Workbook.md').write_text('\n'.join(book), encoding='utf-8')
(BASE/'Solutions.md').write_text('\n'.join(answers), encoding='utf-8')
source = (ROOT/'first-experiment/first-experiment.html').read_text(encoding='utf-8')
models = json.loads(source.split('const models=')[1].split(';')[0])
page = (BASE/'reader.in').read_text(encoding='utf-8')
for name, value in [('CHAPTERS', json.dumps(chapters, ensure_ascii=False)),
                    ('MODELS', json.dumps(models)), ('FURTHER', json.dumps(further, ensure_ascii=False)), ('INTRO', json.dumps(intro, ensure_ascii=False)), ('ANALOGIES', json.dumps(analogies, ensure_ascii=False)), ('STYLES', (BASE/'styles.css').read_text(encoding='utf-8')),
                    ('GEOMETRY', (BASE/'geometry.js').read_text(encoding='utf-8')),
                    ('WIRING', (ROOT/'first-experiment/wiring.js').read_text(encoding='utf-8')),
                    ('FRAME', (BASE/'frame.js').read_text(encoding='utf-8')),
                    ('WIDGETS', (BASE/'widgets.js').read_text(encoding='utf-8')), ('READER', (BASE/'reader.js').read_text(encoding='utf-8'))]:
    tag = '{{' + name + '}}'
    assert page.count(tag) == 1
    page = page.replace(tag, value)
(ROOT/'START-HERE.html').write_text(page, encoding='utf-8')
