"""Checkpoint provenance remains portable across native and Docker runtimes."""
import hashlib
import json
from pathlib import Path
import tempfile
import unittest

from ml.semantic_matching import SemanticMatcher


class SemanticPathTests(unittest.TestCase):
    def test_windows_encoder_path_resolves_without_rewriting_manifest(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            encoder = root / 'models' / 'encoder'
            encoder.mkdir(parents=True)
            checkpoint = b'path-test fixture, not model weights'
            (root / 'model.pt').write_bytes(checkpoint)
            metadata = {
                'version': 'path-test', 'training_completed': True,
                'checkpoint_sha256': hashlib.sha256(checkpoint).hexdigest(),
                'evaluation': {'test': {'fixture': True}}, 'model_config': {},
                'encoder_path': str(encoder).replace('/', '\\'),
                'dataset': {'synthetic': True},
            }
            manifest = root / 'manifest.json'
            manifest.write_text(json.dumps(metadata), encoding='utf-8')
            before = manifest.read_bytes()
            matcher = SemanticMatcher(root)
            self.assertIsNone(matcher.reason)
            self.assertEqual(matcher.encoder_path, encoder)
            self.assertEqual(matcher.metadata, metadata)
            self.assertEqual(manifest.read_bytes(), before)

    def test_missing_encoder_stays_unavailable_with_valid_checkpoint(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            checkpoint = b'missing-encoder fixture'
            (root / 'model.pt').write_bytes(checkpoint)
            (root / 'manifest.json').write_text(json.dumps({
                'version': 'path-test', 'training_completed': True,
                'checkpoint_sha256': hashlib.sha256(checkpoint).hexdigest(),
                'evaluation': {'test': {'fixture': True}}, 'model_config': {},
                'encoder_path': str(root / 'missing'), 'dataset': {},
            }), encoding='utf-8')
            matcher = SemanticMatcher(root)
            self.assertIsNone(matcher.metadata)
            self.assertIn('sentence encoder is missing', matcher.reason)


if __name__ == '__main__':
    unittest.main()
