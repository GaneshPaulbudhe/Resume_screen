"""Emit declared package licences and offline asset hashes for human review."""
import argparse
from hashlib import file_digest
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[1]


def inventory(backend):
    packages = json.loads((ROOT / 'package-lock.json').read_text(encoding='utf-8'))['packages']
    web = [{'package': path, 'version': info.get('version'), 'license': info.get('license')}
           for path, info in packages.items() if path and not info.get('dev')]
    installed = """import importlib.metadata as md, json
print(json.dumps(sorted([(
    d.name, d.version, d.metadata.get('License-Expression') or
    [v for v in d.metadata.get_all('Classifier', []) if v.startswith('License ::')] or
    (d.metadata.get('License') or '').split('\\n')[0][:100] or None)
    for d in md.distributions()], key=lambda row: row[0].lower())))"""
    api = json.loads(subprocess.check_output(
        ['docker', 'exec', backend, 'python', '-c', installed], timeout=30))
    assets = {}
    for path in [*sorted((ROOT / 'public/fonts').glob('*')), ROOT / 'data/india_salary_references.json']:
        if path.is_file():
            with path.open('rb') as stream:
                assets[path.relative_to(ROOT).as_posix()] = file_digest(stream, 'sha256').hexdigest()
    return dict(web_lockfile=web, installed_python=api, asset_sha256=assets,
                missing_web=sum(not row['license'] for row in web),
                missing_python=sum(not row[2] for row in api),
                limits='Metadata only. Inspect upstream terms, native libraries, model weights, feeds, datasets and notices separately.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--backend', default='careerlens-mtls10-backend-1')
    print(json.dumps(inventory(parser.parse_args().backend), indent=2))
