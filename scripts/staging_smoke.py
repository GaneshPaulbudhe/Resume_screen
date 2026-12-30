"""Local mTLS rehearsal with disposable, one-day identities. No cloud credentials."""
import argparse
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path

import requests

from guest_smoke import run

ROOT = Path(__file__).resolve().parents[1] / 'tmp' / 'staging-mtls'
BASE = 'https://localhost:3443'


def prepare():
    from cryptography import x509
    from cryptography.hazmat.primitives import hashes, serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    from cryptography.x509.oid import ExtendedKeyUsageOID, NameOID

    now = datetime.now(timezone.utc)
    ROOT.mkdir(mode=0o700, exist_ok=False, parents=True)
    server = ROOT / 'server'
    server.mkdir(mode=0o700)
    pem = serialization.Encoding.PEM

    def issue(name, issuer=None, signer=None):
        key = ec.generate_private_key(ec.SECP256R1())
        subject = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, name)])
        builder = (x509.CertificateBuilder().subject_name(subject)
                   .issuer_name(issuer.subject if issuer else subject)
                   .serial_number(x509.random_serial_number()).public_key(key.public_key())
                   .not_valid_before(now - timedelta(minutes=1)).not_valid_after(now + timedelta(days=1))
                   .add_extension(x509.BasicConstraints(ca=issuer is None, path_length=None), critical=True))
        builder = builder.add_extension(x509.SubjectKeyIdentifier.from_public_key(key.public_key()), critical=False)
        builder = builder.add_extension(x509.KeyUsage(
            digital_signature=True, content_commitment=False, key_encipherment=False, data_encipherment=False,
            key_agreement=False, key_cert_sign=issuer is None, crl_sign=issuer is None,
            encipher_only=False, decipher_only=False), critical=True)
        if issuer:
            builder = builder.add_extension(x509.AuthorityKeyIdentifier.from_issuer_public_key(
                issuer.public_key()), critical=False)
            purpose = ExtendedKeyUsageOID.SERVER_AUTH if name == 'localhost' else ExtendedKeyUsageOID.CLIENT_AUTH
            builder = builder.add_extension(x509.ExtendedKeyUsage([purpose]), critical=True)
            if name == 'localhost':
                builder = builder.add_extension(x509.SubjectAlternativeName([x509.DNSName(name)]), critical=False)
        return key, builder.sign(signer or key, hashes.SHA256())

    signer, ca = issue('CareerLens disposable test CA')
    (server / 'ca.crt').write_bytes(ca.public_bytes(pem))
    for name, folder, stem in [('localhost', server, 'server'), ('tester', ROOT, 'client')]:
        key, cert = issue(name, ca, signer)
        (folder / (stem + '.crt')).write_bytes(cert.public_bytes(pem))
        path = folder / (stem + '.key')
        path.touch(mode=0o600, exist_ok=False)
        path.write_bytes(key.private_bytes(pem, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
    # The signing key is ephemeral. On Linux set STAGING_GATEWAY_UID to the non-root owner.
    print('Disposable local credentials prepared. Keep client.key off the gateway.')


def check_sessions(session):
    """Five tabs behind a single proxy, with distinct fictional documents."""
    tokens = []
    try:
        for _ in range(5):
            grant = session.post(BASE + '/api/consent', json=dict(
                version='2026-12-27', adult=True, authorized=True, agreed=True), timeout=10)
            grant.raise_for_status()
            tokens.append(grant.json()['token'])
        assert len(set(tokens)) == 5
        for _ in range(8):
            for i, token in enumerate(tokens):
                session.headers['X-CareerLens-Consent'] = token
                text = f'Fictional {i}\nExperience\n- Built SQL reports for {i+1} teams.'
                result = session.post(BASE + '/api/workspace/analyze',
                                      json=dict(resume=text, jobDescription='Analyst. Required: SQL reporting.'),
                                      timeout=20)
                result.raise_for_status()
                assert result.json()['resume'] == text
            # Respect the independent per-certificate edge budget.
            time.sleep(5)
        print('40 interleaved analyses from five sessions passed.')
    finally:
        for token in tokens:
            session.headers['X-CareerLens-Consent'] = token
            session.delete(BASE + '/api/consent', timeout=10).raise_for_status()


def check(sessions=False):
    with requests.Session() as session:
        session.trust_env = False
        session.verify = str(ROOT / 'server/ca.crt')
        assert session.get(BASE + '/health', timeout=10).status_code in (400, 403)
    with requests.Session() as session:
        session.trust_env = False
        session.verify = str(ROOT / 'server/ca.crt')
        session.cert = (str(ROOT / 'client.crt'), str(ROOT / 'client.key'))
        response = session.get(BASE + '/health', timeout=15)
        response.raise_for_status()
        health = response.json()
        assert health['public'] and health['service'] == 'CareerLens API'
        assert health['capabilities']['ocr']
        assert 'no-store' in response.headers['Cache-Control']
        if sessions:
            check_sessions(session)
        else:
            print(run(BASE, session))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--prepare', action='store_true')
    parser.add_argument('--sessions', action='store_true')
    args = parser.parse_args()
    if args.prepare:
        prepare()
    else:
        check(args.sessions)
