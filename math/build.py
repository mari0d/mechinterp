"""Build the offline reader, printable workbook and answer key. Standard library only."""
from pathlib import Path
import json

BASE = Path(__file__).resolve().parent
ROOT = BASE.parent
chapters = []
for record in (BASE / 'course.txt').read_text().split('@@ ')[1:]:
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
    assert sum(line.startswith('@ ') for line in c['body']) == 1
    chapters.append(c)
assert len(chapters) == 18
reading = ['# Guided reading for mechanistic interpretability', '',
           'Read one short section at a time. Each stop includes something to try. The articles and ARENA notebooks open online. The math course and two-head experiment work offline.', '']
for row in (BASE/'readings.txt').read_text().splitlines():
    n, paper, author, url, focus, activity = row.split('|')
    chapters[int(n)-1]['reads'].append([paper, author, url, focus, activity])
    reading += [f'## Lesson {n} · [{paper}]({url})', '', author, '', focus, '', '**Try it.** ' + activity, '']
(ROOT/'READING-GUIDE.md').write_text('\n'.join(reading))
book = ['# Mathematics for mechanistic interpretability', '',
        'Use pencil and paper first. Vector entries are in order. For approximate answers keep extra digits until the last step. The interactive version is [START-HERE.html](../START-HERE.html). The [solutions](Solutions.md) are separate.', '']
answers = ['# Worked solutions', '', 'Use [the workbook](Workbook.md) for the questions.', '']
for n, c in enumerate(chapters, 1):
    header = f"## {n:02d} · {c['title']}"
    book += [header, '', c['goal'], '']
    answers += [header, '']
    for line in c['body']:
        if line.startswith('@ '):
            line = f'[Try the interactive example for this lesson](../START-HERE.html#lesson-{n}).'
        elif line.startswith('= '):
            line = '`' + line[2:] + '`'
        elif line.startswith('## '):
            line = '#' + line
        book.extend([line, ''])
    book += ['### Practice', '']
    for i, item in enumerate(c['problems'], 1):
        book.append(f"{i}. {item['q']}")
        answers += [f"**{i}. {item['q']}**", '', item['answer'], '']
    book += ['', '**Explain in your own words**', '', c['reflect'], '']
    answers += ['**Reflection**', '', c['explain'], '']
    for paper, _, url, focus, activity in c['reads']:
        book += [f'[{paper}]({url}) · {activity}', '']
(BASE/'Workbook.md').write_text('\n'.join(book))
(BASE/'Solutions.md').write_text('\n'.join(answers))
source = (ROOT/'first-experiment/first-experiment.html').read_text()
models = json.loads(source.split('const models=')[1].split(';')[0])
page = (BASE/'reader.in').read_text()
for name, value in [('CHAPTERS', json.dumps(chapters, ensure_ascii=False)),
                    ('MODELS', json.dumps(models)), ('STYLES', (BASE/'styles.css').read_text()),
                    ('WIDGETS', (BASE/'widgets.js').read_text()), ('READER', (BASE/'reader.js').read_text())]:
    tag = '{{' + name + '}}'
    assert page.count(tag) == 1
    page = page.replace(tag, value)
(ROOT/'START-HERE.html').write_text(page)
