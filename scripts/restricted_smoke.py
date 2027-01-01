"""Run only inside the isolated gateway namespace before connecting the tunnel."""
import requests
from guest_smoke import run

base = 'http://127.0.0.1:8080'
with requests.Session() as client:
    client.trust_env = False
    assert client.get(base, timeout=5).status_code == 403
    client.headers['CF-Connecting-IP'] = '192.0.2.4'
    assert client.get(base, timeout=5).status_code == 403
    # Simulates connector output. JWT authentication is tested separately at the edge.
    client.headers['Cf-Access-Jwt-Assertion'] = 'fictional-test-only'
    assert client.post(base + '/api/workspace/analyze', data=b'x' * (6 * 1024 * 1024 + 1),
                       timeout=10).status_code == 413
    print(run(base, client))
    statuses = [client.get(base + '/api/workspace/capabilities', timeout=5).status_code for _ in range(40)]
    assert 429 in statuses
    assert client.delete(base + '/api/consent', timeout=5).status_code == 204
    client.headers['CF-Connecting-IP'] = '192.0.2.5'
    assert client.get(base + '/api/workspace/capabilities', timeout=5).status_code == 200
    print('Gateway denial, upload bound, visitor limit and withdrawal passed.')
