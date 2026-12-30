"""Read-only checks of the restricted Compose topology. Never print environment values."""
import argparse
import json
import subprocess


def inspect(kind, name):
    return json.loads(subprocess.check_output(['docker', kind, 'inspect', name], timeout=20))[0]


def check(project, ai, gemini=False):
    failures = []
    images = {}
    expected = {'gateway': {'listener', 'edge'}, 'frontend': {'edge', 'app'}, 'backend': {'app'}}
    if ai:
        expected['backend'].add('inference')
        expected['ollama'] = {'inference'}

    if gemini:
        expected['backend'].add('demo')
        expected['gemini'] = {'demo', 'outbound'}

    def require(condition, reason):
        if not condition:
            failures.append(reason)

    for network in set.union(*expected.values()):
        info = inspect('network', project + '_' + network)
        require(info['Internal'] == (network not in ('listener', 'outbound')), network + ' network isolation')
    for service, networks in expected.items():
        info = inspect('container', project + '-' + service + '-1')
        host, config = info['HostConfig'], info['Config']
        images[service] = info['Image']
        env = dict(pair.split('=', 1) for pair in config['Env'] if '=' in pair)
        require(info['State'].get('Health', {}).get('Status') == 'healthy', service + ' health')
        require(set(info['NetworkSettings']['Networks']) == {project + '_' + n for n in networks},
                service + ' networks')
        require(host['ReadonlyRootfs'] and not host['Privileged'] and 'ALL' in host['CapDrop']
                and 'no-new-privileges:true' in host['SecurityOpt'], service + ' containment')
        require(config['User'].split(':')[0] not in ('', '0', 'root'), service + ' user')
        require(host['LogConfig']['Config'].get('max-file') == '3' or
                host['LogConfig']['Config'].get('max-file') == '2', service + ' log rotation')
        require(host['Memory'] > 0 and (host['PidsLimit'] or 0) > 0, service + ' resource limits')
        mounts = [m for m in info['Mounts'] if m['Type'] != 'tmpfs']
        allowed_mounts = {'gateway': {'/tls', '/etc/nginx/nginx.conf'}, 'backend': {'/app/Datasets/esco'},
                          'ollama': {'/cache'}, 'gemini': {'/run/secrets/gemini_demo'}}
        require(all(not m['RW'] and m['Destination'] in allowed_mounts.get(service, set())
                    for m in mounts), service + ' unexpected mount')
        if service == 'gemini':
            require(len(mounts) == 1, 'Gemini requires its own secret file')
        require(not any(env.get(key) for key in ('GEMINI_API_KEY', 'GOOGLE_API_KEY')), service + ' external AI key')
        ports = host['PortBindings'] or {}
        allowed = {'8443/tcp': [{'HostIp': '127.0.0.1', 'HostPort': '3443'}]} if service == 'gateway' else {}
        require(ports == allowed, service + ' published ports')
        if service in ('backend', 'frontend'):
            require(env.get('CAREERLENS_PUBLIC') == 'true', service + ' public safeguards')
            if gemini:
                require(env.get('CAREERLENS_FICTIONAL_DEMO') == 'true', service + ' demo activation')
        if service == 'backend':
            require((env.get('CAREERLENS_GEMINI_SERVICE') == 'true') == gemini, 'Gemini routing')
            require(env.get('CAREERLENS_JOB_FEEDS_APPROVED') == 'false', 'external feeds')
            require((env.get('CAREERLENS_HOSTED_AI') == 'true') == ai, 'inference mode')
            if ai:
                require(env.get('OLLAMA_BASE_URL') == 'http://ollama:11434' and
                        env.get('OLLAMA_NUM_THREAD') == '2', 'inference target or threads')
        if service == 'ollama':
            require(env.get('OLLAMA_NO_CLOUD') == '1' and env.get('OLLAMA_NUM_PARALLEL') == '1',
                    'inference isolation')
            require(any(m['Destination'] == '/cache' and not m['RW'] for m in info['Mounts']), 'model cache')
    print(json.dumps({'images': images, 'failed_checks': failures}, indent=2))
    return bool(failures)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--project', default='careerlens-mtls10')
    parser.add_argument('--ai', action='store_true')
    parser.add_argument('--gemini', action='store_true')
    args = parser.parse_args()
    raise SystemExit(check(args.project, args.ai, args.gemini))
