"""Capability reporting for model artifacts; no placeholders presented as loaded AI."""
import hashlib
import json
from functools import lru_cache
from pathlib import Path


def _file_signature(path):
    stat = path.stat()
    return (stat.st_dev, stat.st_ino, stat.st_size, stat.st_mtime_ns, stat.st_ctime_ns)


@lru_cache(maxsize=32)
def _checkpoint_digest(path, signature):
    # Immutable mounted weights need one streaming verification, not a large
    # allocation/read on every health poll. File changes invalidate this key.
    root = Path(path)
    with root.open('rb') as stream:
        digest = hashlib.file_digest(stream, 'sha256').hexdigest()
    if _file_signature(root) != signature:
        raise ValueError('Checkpoint changed during verification.')
    return digest


def artifact_status(directory, task):
    root = Path(directory)
    manifest = root / 'manifest.json'
    if not manifest.is_file():
        return {'available': False, 'reason': f'No evaluated {task} artifact is installed.'}
    try:
        metadata = json.loads(manifest.read_text(encoding='utf-8'))
        if metadata.get('task') != task or not metadata.get('training_completed') or not metadata.get('evaluation', {}).get('test'):
            raise ValueError('Training, task, and held-out evaluation provenance are required.')
        checkpoint = root / metadata.get('checkpoint', 'model.pt')
        if checkpoint.parent.resolve() != root.resolve():
            raise ValueError('Checkpoint path must stay in its model directory.')
        digest = _checkpoint_digest(str(checkpoint.resolve()), _file_signature(checkpoint))
        if digest != metadata.get('checkpoint_sha256'):
            raise ValueError('Checkpoint checksum mismatch.')
        return {'available': bool(metadata.get('deployment_ready', False)), 'trained': True,
                'reason': metadata.get('deployment_reason', 'Inference integration and deployment validation are required.'),
                'version': metadata['version'], 'provenance': metadata}
    except Exception as exc:
        return {'available': False, 'reason': str(exc)}
