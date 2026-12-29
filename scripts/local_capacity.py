"""Controlled localhost-only guest capacity rehearsal. Run from the repo root."""
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
import io
import json
import math
from pathlib import Path
import sys
from threading import Event
import time

import requests
from PyPDF2 import PdfReader

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from tests.test_auto_ocr import scan_pdf

BASE = 'http://127.0.0.1:3016/api/'
GRANT = dict(version='2026-12-27', adult=True, authorized=True, agreed=True)


def level(users):
    stop = Event()
    start = time.monotonic()
    scan = scan_pdf()

    def client(i):
        rows = []
        marker = f'Fictional-{i:03d}'
        line = f'- Assisted with SQL reporting for {i + 3} teams.'
        edit = dict(line=3, original=line, proposed=line.replace('Assisted with', 'Supported'))
        data = dict(resume=f'{marker}\nExperience\n{line}\nSkills\nSQL',
                    jobDescription='Analyst\nRequired: SQL reporting.')
        with requests.Session() as session:
            session.trust_env = False
            grant = session.post(BASE+'consent', json=GRANT, timeout=10)
            if grant.status_code != 200:
                stop.set()
                return [('setup', 'grant', grant.status_code, 0)]
            session.headers['X-CareerLens-Consent'] = grant.json()['token']
            try:
                n = 0
                while not stop.is_set():
                    elapsed = time.monotonic() - start
                    if elapsed >= 360:
                        break
                    phase = 'warmup' if elapsed < 60 else 'text' if elapsed < 180 else 'mixed'
                    op = ('analyze', 'audit', 'export', 'extract')[n % 4] if phase == 'mixed' else 'analyze'
                    args = {'json': data}
                    if op == 'audit':
                        args = {'json': dict(data, edit=edit)}
                    elif op == 'export':
                        args = {'json': dict(data, edits=[edit])}
                    elif op == 'extract':
                        args = {'files': {'file': ('scan.pdf', scan, 'application/pdf')}}
                    before = time.monotonic()
                    res = session.post(BASE+'workspace/'+op, timeout=60, **args)
                    duration = round((time.monotonic()-before)*1000)
                    rows.append((phase, op, res.status_code, duration))
                    if res.status_code != 200:
                        stop.set()
                        break
                    assert 'no-store' in res.headers['Cache-Control']
                    if op == 'analyze':
                        assert res.json()['resume'] == data['resume']
                    elif op == 'export':
                        text = PdfReader(io.BytesIO(res.content)).pages[0].extract_text()
                        assert marker in text and edit['proposed'] in text
                    elif op == 'audit':
                        assert res.json()['can_apply']
                    else:
                        assert 'SQL' in res.json()['text'] and 'local_ocr' in res.json()['methods']
                    n += 1
                    stop.wait(5)
            except Exception:
                stop.set()
                raise
            finally:
                withdrawal = session.delete(BASE+'consent', timeout=15)
                if withdrawal.status_code != 204:
                    rows.append(('cleanup', 'withdraw', withdrawal.status_code, 0))
                    stop.set()
        return rows

    times = defaultdict(list)
    with ThreadPoolExecutor(max_workers=users) as pool:
        for rows in pool.map(client, range(users)):
            for phase, op, status, ms in rows:
                times[f'{phase}/{op}/{status}'].append(ms)
    print(json.dumps(dict(users=users, seconds=round(time.monotonic()-start, 1),
                          stopped=stop.is_set(), count_p95ms={
                              k: [len(v), sorted(v)[math.ceil(.95*len(v))-1]] for k, v in times.items()})), flush=True)
    return stop.is_set()


if __name__ == '__main__':
    for size in (1, 5, 10, 25, 50):
        if level(size):
            time.sleep(65)
            from guest_smoke import run
            print(run(BASE.split('/api/')[0]))
            sys.exit(0)
