import unittest
from ml.rewrite_workflow import _LIBRARY, constrained_rewrite, validate_rewrite


class WritingLibrary(unittest.TestCase):
    def test_reviewed_patterns_only(self):
        rows = _LIBRARY['patterns']
        self.assertGreaterEqual(len(rows), 150)
        self.assertEqual(len(rows), len({row['id'] for row in rows}))
        self.assertEqual(len(rows), len({row['source'] for row in rows}))
        prefixes = {'Provided support for ': 'Supported ', 'Provided assistance with ': 'Assisted with ',
                    'Was a contributor to ': 'Contributed to '}
        for row in rows:
            with self.subTest(id=row['id']):
                source = '- ' + row['source'] + '.'
                if not row['approved']:
                    self.assertIsNone(constrained_rewrite(source))
                    continue
                opening = next(p for p in prefixes if row['source'].startswith(p))
                expected = '- ' + prefixes[opening] + row['source'][len(opening):] + '.'
                self.assertEqual(constrained_rewrite(source)[0], expected)
                self.assertTrue(validate_rewrite(source, expected)['valid'])
                self.assertFalse(validate_rewrite(source, expected + ' for 40 teams')['valid'])
                self.assertIsNone(constrained_rewrite(source + ' Not in production.'))
