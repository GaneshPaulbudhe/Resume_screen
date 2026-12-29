"""Run only on an idle private test stack. Unloads Gemma for cold runs."""
from concurrent.futures import ThreadPoolExecutor
import subprocess
import time
import requests

BASE = 'http://127.0.0.1:8001/api/'
MODEL = 'gemma4:e4b'
SERVICE = 'careerlens-testing-ollama-1'
DATA = dict(resume='Fictional Candidate\nExperience\n- Assisted with SQL reporting for 4 internal teams.\nSkills\nSQL',
            jobDescription='Data analyst\nRequired: SQL reporting.')


def ollama(*args):
    return subprocess.check_output(['docker', 'exec', SERVICE, 'ollama', *args], text=True)


def post(path, timeout=630):
    start = time.monotonic()
    with requests.Session() as session:
        session.trust_env = False
        res = session.post(BASE+path, json=DATA, timeout=timeout)
    return res.status_code, round(time.monotonic()-start, 3)


def run():
    with ThreadPoolExecutor(max_workers=1) as pool:
        for path in ['workspace/review', 'rewrite-proposals']:
            for mode in ['cold', 'warm']:
                if mode == 'cold' and MODEL in ollama('ps'):
                    ollama('stop', MODEL)
                    for _ in range(30):
                        if MODEL not in ollama('ps'):
                            break
                        time.sleep(1)
                assert (MODEL in ollama('ps')) == (mode == 'warm')
                job = pool.submit(post, path)
                time.sleep(1)
                if not job.done():
                    print('overlap', post('rewrite-proposals'), flush=True)
                while not job.done():
                    print('baseline', post('workspace/analyze'), flush=True)
                    print(subprocess.check_output(['docker', 'stats', SERVICE, '--no-stream',
                                                   '--format', '{{.MemUsage}}'], text=True).strip(), flush=True)
                    time.sleep(3)
                print(path, mode, job.result(), ollama('ps'), flush=True)
        try:
            post('workspace/review', timeout=1)
        except requests.Timeout:
            print('client timeout, immediate retry', post('rewrite-proposals'), flush=True)
            for _ in range(75):
                time.sleep(5)
                status, duration = post('rewrite-proposals')
                if status != 503:
                    print('recovered', status, duration, 'after', (_+1)*5, 'seconds', flush=True)
                    break
            else:
                raise RuntimeError('Inference did not recover')


if __name__ == '__main__':
    run()
