"""Format the offline companion pages. Requires markdown-it-py."""
from html import escape
from pathlib import Path
import re

from markdown_it import MarkdownIt

root = Path(__file__).resolve().parents[1]
style = (root / 'math/styles.css').read_text(encoding='utf-8')
md = MarkdownIt('commonmark', {'html': False}).enable('table')
for name in ['math/Workbook', 'math/Solutions', 'first-experiment/README', 'case-study/README']:
    source = (root / name).with_suffix('.md')
    raw = source.read_text(encoding='utf-8')
    title = escape(raw.splitlines()[0][2:])
    content = md.render(raw)
    content = re.sub(r'href="((?!https?:)[^"]+)\.md"', r'href="\1.html"', content)
    page = f"""<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><style>{style}
main{{overflow-wrap:anywhere}} img{{width:100%}} pre{{overflow:auto}}
h2{{scroll-margin-top:75px}} blockquote{{margin:1em 0;padding:1em;border-left:3px solid var(--brand);background:var(--mint)}}
</style>
<header><a href="../START-HERE.html">← Math studio</a><a href="../START-HERE.html#readings">Reading guide</a></header>
<main>{content}</main>
<footer class="site">© 2026 mari0d · Course content <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a> · Code <a href="https://github.com/mari0d/mechinterp/blob/main/LICENSE">MIT</a> · <a href="https://github.com/mari0d/mechinterp">Source</a></footer></html>
"""
    source.with_suffix('.html').write_text(page, encoding='utf-8')
