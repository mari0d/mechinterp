"""Rebuild the offline lesson from six repeatable CPU training runs."""
import json
from pathlib import Path
from train import fit, report

root = Path(__file__).resolve().parent
data = [report(fit(seed)) for seed in range(6)]
template = (root / 'lesson.in').read_text(encoding='utf-8')
assert template.count('WEIGHTS_HERE') == 1
(root / 'first-experiment.html').write_text(
    template.replace('WEIGHTS_HERE', json.dumps(data, separators=(',', ':'))), encoding='utf-8')
