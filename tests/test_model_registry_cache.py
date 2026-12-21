"""Large local artifacts stay verified without blocking routine status polls."""
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from ml.model_registry import artifact_status, _checkpoint_digest


class ModelRegistryCacheTests(unittest.TestCase):
    def setUp(self):
        _checkpoint_digest.cache_clear()

    def test_unchanged_weights_hash_once_and_modified_weights_are_rejected(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            checkpoint = root / 'model.pt'
            checkpoint.write_bytes(b'original fixture')
            manifest = {
                'task': 'fixture', 'training_completed': True,
                'evaluation': {'test': {'fixture': True}}, 'version': 'fixture-v1',
                'deployment_ready': False,
                'checkpoint_sha256': hashlib.sha256(checkpoint.read_bytes()).hexdigest(),
            }
            (root / 'manifest.json').write_text(json.dumps(manifest), encoding='utf-8')
            with patch('ml.model_registry.hashlib.file_digest', wraps=hashlib.file_digest) as digest:
                self.assertTrue(artifact_status(root, 'fixture')['trained'])
                self.assertTrue(artifact_status(root, 'fixture')['trained'])
                self.assertEqual(digest.call_count, 1)
                checkpoint.write_bytes(b'changed fixture of a different size')
                changed = artifact_status(root, 'fixture')
                self.assertFalse(changed['available'])
                self.assertIn('checksum mismatch', changed['reason'])
                self.assertEqual(digest.call_count, 2)

    def test_manifest_changes_are_not_hidden_by_weight_cache(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / 'model.pt').write_bytes(b'fixture')
            manifest = {
                'task': 'fixture', 'training_completed': True,
                'evaluation': {'test': {'fixture': True}}, 'version': 'fixture-v1',
                'checkpoint_sha256': hashlib.sha256(b'fixture').hexdigest(),
            }
            path = root / 'manifest.json'
            path.write_text(json.dumps(manifest), encoding='utf-8')
            self.assertTrue(artifact_status(root, 'fixture')['trained'])
            manifest['checkpoint_sha256'] = 'invalid fixture digest'
            path.write_text(json.dumps(manifest), encoding='utf-8')
            self.assertFalse(artifact_status(root, 'fixture')['available'])


if __name__ == '__main__':
    unittest.main()
