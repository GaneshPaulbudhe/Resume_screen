"""One fictional review and rewrite on loopback. No credentials or candidate data."""
import argparse
from pathlib import Path
import time

import requests

from guest_smoke import run


def check_memory():
    path = Path('/proc/meminfo')
    if path.exists():
        line = next(row for row in path.read_text().splitlines() if row.startswith('MemAvailable:'))
        available = int(line.split()[1]) // 1024
        print(f'Available RAM {available} MiB', flush=True)
        if available < 1024:
            raise SystemExit('Stop Qwen and restore base. Less than 1 GiB available.')


def check(base):
    check_memory()
    print(run(base), flush=True)
    with requests.Session() as session:
        session.trust_env = False
        for operation in ('review', 'rewrite'):
            started = time.monotonic()
            response = session.post(base + '/api/workspace/ai-demo', json={'operation': operation},
                                    timeout=(3, 52), allow_redirects=False)
            elapsed = time.monotonic() - started
            response.raise_for_status()
            result = response.json()
            print(f"{operation} {result.get('provider')} {elapsed:.1f}s", flush=True)
            check_memory()
            if result.get('provider') != 'qwen' or elapsed > 50:
                raise SystemExit('Qwen missed its budget or was unavailable. Restore base.')
            if operation == 'review':
                reviewers = result['review']['reviewers']
                if len(reviewers) != 3 or not all(r['recommendations'] for r in reviewers):
                    raise SystemExit('Missing reviewer tips. Restore base.')
            elif not result.get('generated_proposal_count') or not any(
                    p['proposed'] == '- Supported SQL reporting for 4 internal teams.'
                    for p in result['proposals']):
                raise SystemExit('Missing checked edit. Restore base.')
    print('Fictional Qwen review and rewrite passed.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--port', type=int, default=3010)
    check('http://127.0.0.1:' + str(parser.parse_args().port))
