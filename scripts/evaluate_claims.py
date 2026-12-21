"""Report aggregate edit outcomes without copying source text into the report."""
import argparse
from collections import Counter
import json
from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from ml.claim_auditor import audit_claim


def evaluate(path, kind):
    rows = [json.loads(line) for line in Path(path).read_text(encoding='utf-8').splitlines() if line.strip()]
    if not rows:
        raise ValueError('No labeled examples.')
    counts, categories, ids = Counter(), {}, set()
    valid = {'approved', 'blocked', 'needs_review'}
    for row in rows:
        if not row.get('provenance') or row.get('expected') not in valid or not row.get('id') or row['id'] in ids:
            raise ValueError('Each example needs a unique id, provenance and expected label.')
        if kind == 'human' and len(set(row.get('reviewers', []))) < 2:
            raise ValueError('Human holdout results require two distinct reviewer identifiers per example.')
        ids.add(row['id'])
        predicted = audit_claim(row['original'], row['proposed'])['status']
        key = row['expected'] + ' -> ' + predicted
        counts[key] += 1
        category = row.get('category', 'uncategorized')
        categories.setdefault(category, Counter())[key] += 1
    revision = subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip()
    dirty = bool(subprocess.check_output(['git', 'status', '--porcelain'], text=True).strip())
    return {'kind': kind, 'revision': revision, 'working_tree_dirty': dirty, 'examples': len(rows),
            'confusion_counts': dict(counts), 'categories': {k: dict(v) for k, v in categories.items()},
            'unsafe_approvals': counts['blocked -> approved'],
            'useful_edits_blocked': counts['approved -> blocked'],
            'useful_edits_uncertain': counts['approved -> needs_review'],
            'note': 'Synthetic fixtures establish regression behavior only. Human labels and sampling determine holdout validity.'}


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('dataset')
    parser.add_argument('--kind', choices=['synthetic', 'human'], required=True)
    args = parser.parse_args()
    print(json.dumps(evaluate(args.dataset, args.kind), indent=2))
