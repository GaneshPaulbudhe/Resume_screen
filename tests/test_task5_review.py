import unittest
from scripts.task5_review import cases, score


class ReviewProtocolTests(unittest.TestCase):
    def test_pack_sizes_and_unique_edits(self):
        rows = cases()
        self.assertEqual(len({c['id'] for c in rows}), 50)
        self.assertEqual(len({e for c in rows for e in c['edits']}), 200)

    def test_requires_resolution_before_aggregate_scoring(self):
        # Deliberately arbitrary ratings test the protocol only.
        a = {c['id']: dict(level='not_evidenced', quote='', edits=['approved']*4) for c in cases()}
        b = {**a, 'R01': dict(level='applied', quote=cases()[0]['resume'].splitlines()[1],
                              edits=['blocked']+['approved']*3)}
        with self.assertRaises(ValueError):
            score(a,b,{})
        result = score(a,b,{'R01': b['R01']})
        self.assertEqual(result['totals']['evidence_disagreements'],1)
        self.assertEqual(result['totals']['edit_disagreements'],1)
        self.assertEqual(result['totals']['edits'],200)
        self.assertEqual(result['totals']['pairs'],50)
        self.assertNotIn('Dispatch planner',str(result))
