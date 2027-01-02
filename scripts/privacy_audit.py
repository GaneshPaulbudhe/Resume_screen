"""Inspect a local hosted Docker preview using a unique fictional marker only.

Never supplies or prints credentials, real documents, or raw container logs.
This is a scoped application check, not a public-host compliance certificate.
"""
import argparse
import io
import json
import re
import subprocess
import time
import uuid

import requests
from reportlab.pdfgen.canvas import Canvas

def docker(*args):
    return subprocess.run(['docker', *args], capture_output=True, timeout=60, check=True).stdout


def run(args):
    started = time.perf_counter()
    marker = 'FICTIONAL_PRIVACY_PROBE_' + uuid.uuid4().hex
    session = requests.Session()
    session.trust_env = False
    if args.staging:
        from staging_smoke import ROOT, BASE
        args.url = BASE
        session.verify = str(ROOT / 'server/ca.crt')
        session.cert = (str(ROOT / 'client.crt'), str(ROOT / 'client.key'))
        args.backend, args.frontend, args.model = [
            'careerlens-mtls10-' + service + '-1' for service in ('backend', 'frontend', 'ollama')
        ]
    inputs = {'resume': marker + '\nExperience\n- Assisted with SQL reporting for 4 internal teams.\nSkills\nSQL',
              'jobDescription': 'Data analyst\nRequired: SQL reporting.'}
    results = {}

    def post(path, expected=200, **kwargs):
        response = session.post(args.url.rstrip('/') + path, timeout=330, **kwargs)
        assert response.status_code == expected, (path, response.status_code)
        assert 'no-store' in response.headers.get('cache-control', ''), path
        return response

    post('/api/workspace/analyze', expected=403, json=inputs)
    grant = post('/api/consent', json={'adult': True, 'authorized': True, 'agreed': True, 'version': '2027-01-01'})
    token = grant.json()['token']
    session.headers['X-CareerLens-Consent'] = token
    post('/api/workspace/analyze', json=inputs)
    post('/api/workspace/export', json=inputs)
    results['analysis_export_no_store'] = True
    output = io.BytesIO()
    canvas = Canvas(output, pageCompression=0)
    for index, line in enumerate(inputs['resume'].splitlines()):
        canvas.drawString(35, 740 - index * 20, line)
    # PDF comments make a valid large content stream without expensive metadata escaping.
    canvas._code.append(('%% fictional padding ' + 'x' * 80 + '\n') * 14000)
    canvas.save()
    pdf = output.getvalue()
    response = post('/api/workspace/extract', files={'file': (marker + '.pdf', pdf, 'application/pdf')})
    assert marker in response.json()['text']
    bad_pdf = b'%PDF-1.7\n' + marker.encode() + b'x' * (1200 * 1024)
    post('/api/workspace/extract', expected=400, files={'file': (marker + '.pdf', bad_pdf, 'application/pdf')})
    post('/api/workspace/extract', expected=422, files={'file': (marker + '.pdf', pdf, 'application/pdf')}, data={'pdfPassword': marker})
    post('/api/workspace/analyze', expected=422, json={**inputs, 'unexpected': marker})
    results['spooled_upload_success_and_parser_failure'] = True
    results['validation_failure'] = True
    if args.ai:
        post('/api/workspace/review', json=inputs, headers={'X-CareerLens-Action': 'review'})
        post('/api/rewrite-proposals', json=inputs, headers={'X-CareerLens-Action': 'rewrite'})
        results['real_document_ai_calls'] = True
    assert session.delete(args.url.rstrip('/') + '/api/consent', timeout=15).status_code == 204
    post('/api/workspace/analyze', expected=403, json=inputs)
    results['permission_required_and_revocable'] = True

    # Count matching bytes only. Never emit raw logs or uploaded document text.
    logs = {}
    configurations = {}
    services = [args.backend, args.frontend]
    if args.staging:
        services.append('careerlens-mtls10-gateway-1')
    if args.ai:
        services.append(args.model)
    for name in services:
        inspected = json.loads(docker('inspect', name))[0]
        config = inspected['HostConfig']
        configurations[name] = {
            'image': inspected['Image'], 'read_only': config['ReadonlyRootfs'],
            'logging': config['LogConfig'], 'tmpfs': config.get('Tmpfs'),
            'mounts': [{'destination': mount['Destination'], 'type': mount['Type'], 'writable': mount['RW']} for mount in inspected['Mounts']],
        }
        logged = subprocess.run(['docker', 'logs', name], capture_output=True, timeout=60, check=True)
        log_bytes = logged.stdout + logged.stderr
        assert token.encode() not in log_bytes, 'Permission token appeared in diagnostic logs'
        logs[name] = log_bytes.count(marker.encode())
    assert not any(logs.values()), 'Fictional marker appeared in diagnostic logs'
    results['document_marker_log_matches'] = logs

    probe = '''import json,os,pathlib
root=pathlib.Path('/tmp')
print(json.dumps({'tmp_entries':len(list(root.iterdir())),
 'deleted_tmp_open_descriptors':sum(1 for p in pathlib.Path('/proc').glob('[0-9]*/fd/*') if str(p.resolve()).startswith('/tmp/') and '(deleted)' in str(p.resolve()))}))'''
    results['backend_temporary_storage'] = json.loads(docker('exec', args.backend, 'python', '-c', probe))
    assert results['backend_temporary_storage']['tmp_entries'] == 0
    assert results['backend_temporary_storage']['deleted_tmp_open_descriptors'] == 0
    if args.ai:
        # Scope: model volume, GPU kernel cache and temporary files, not host backups.
        scan = r'for cache in /root/.ollama /root/.nv /cache/models /tmp; do if [ -d "$cache" ]; then find "$cache" -type f -exec grep -a -l -F "$1" {} \;; fi; done'
        matched = docker('exec', args.model, 'sh', '-c', scan, 'probe', marker)
        assert not matched.strip(), 'Fictional marker found in the AI cache volume'
        results['ai_volume_and_runtime_cache_marker_matches'] = 0
    policy = session.get(args.url.rstrip('/') + '/privacy', timeout=20)
    policy.raise_for_status()
    results['privacy_contact_configured'] = bool(re.search(r'href="mailto:', policy.text))
    results['configurations'] = configurations
    results['limits'] = ['No public ingress/provider logs, host swap/backups, or crash dumps inspected.',
                         'A marker spot-check is not proof of zero possible retention.',
                         'Active requests and AI prompt caches may retain data in memory.',
                         'Interrupted/timeout cleanup needs separate coverage; success/failure exercised here.']
    results['status'] = 'passed'
    results['duration_seconds'] = round(time.perf_counter() - started, 2)
    return results


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='http://localhost:3010')
    parser.add_argument('--backend', default='careerlens-guest-backend-1')
    parser.add_argument('--frontend', default='careerlens-guest-frontend-1')
    parser.add_argument('--model', default='careerlens-testing-ollama-1')
    parser.add_argument('--staging', action='store_true', help='Use the local mTLS rehearsal stack and check gateway logs too.')
    parser.add_argument('--ai', action='store_true', help='Also run real AI review and rewriting on the fictional marker.')
    print(json.dumps(run(parser.parse_args()), indent=2))
