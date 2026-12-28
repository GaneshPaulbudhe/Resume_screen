"""Fictional regression cases for evidence, coverage and revision consistency."""
import unittest
from fastapi.testclient import TestClient
import main
from ml.career_evidence import evidence_summary, skill_mentions
from ml.careerlens_engine import CareerLensEngine
from ml.skills import extract_skills


class SkillEvidenceTests(unittest.TestCase):
    def test_context_and_offsets(self):
        for separator in [' ', '\n', '\r\n']:
            for second, expected in [('Learning SQL.', 'learning'),
                                     ('SQL is listed in the skills section.', 'mentioned'),
                                     ('Used SQL.', 'applied')]:
                source = '  Built Python APIs.' + separator + second
                rows = skill_mentions(source)
                self.assertEqual([r['level'] for r in rows], ['applied', expected])
                self.assertEqual([r['quote'] for r in rows], ['Built Python APIs.', second])
                for r in rows:
                    self.assertEqual(source[r['quote_start']:r['quote_end']], r['quote'])
                    self.assertEqual(source[r['start']:r['end']], r['skill'])

    def test_contrast_repetition_and_names(self):
        source = 'Learning Python but used SQL. Built Python APIs and used SQL.'
        report = evidence_summary(source, 'Python, SQL, Python')
        self.assertEqual(report['counts']['applied'], 2)
        self.assertEqual(report['items'][0]['quote'], 'Built Python APIs')
        for source in ['Built Python APIs, learning SQL.', 'Built Python APIs while learning SQL.']:
            self.assertEqual([m['level'] for m in skill_mentions(source)], ['applied','learning'])
        self.assertEqual(extract_skills('Node.js, C++, C#, CI/CD, K8s, JS'), ['C#','C++','CI/CD','JavaScript','Kubernetes','Node.js'])
        self.assertEqual(skill_mentions('Built machine learning models.')[0]['level'], 'applied')
        self.assertEqual(skill_mentions('Python developer')[0]['level'], 'mentioned')

    def test_auxiliary_verbs_and_abbreviations(self):
        cases = [('Built Python APIs and am learning SQL.', ['applied', 'learning']),
                 ('No Python experience, now use SQL.', ['not_evidenced', 'applied'])]
        for source, expected in cases:
            self.assertEqual([m['level'] for m in skill_mentions(source)], expected)
        dates = 'Python Jan. 2020 to Dec. 2022'
        self.assertEqual(skill_mentions(dates)[0]['quote'], dates)

    def test_contact_negation_and_transfer(self):
        source = 'python@example.com https://github.com/Java\nNo SQL experience but built Postgres reports.'
        self.assertEqual(extract_skills(source), ['PostgreSQL'])
        report = evidence_summary(source, 'Python, Java, SQL and PostgreSQL')
        self.assertEqual(report['counts']['not_evidenced'], 3)
        self.assertEqual(report['counts']['applied'], 1)
        self.assertEqual(evidence_summary('Used PostgreSQL', 'SQL')['counts']['applied'], 0)

    def test_skill_coverage_is_separate(self):
        engine = CareerLensEngine()
        for source, level in [('Skills: Python, SQL','mentioned'), ('Built Python APIs and used SQL.', 'applied')]:
            result = engine.analyze_resume_jd_pair(source,'Python and SQL')
            self.assertEqual(result['analysis']['atsScore'], 100)
            self.assertEqual(result['detailed_results']['evidence_summary']['counts'][level], 2)
        result = engine.analyze_resume_jd_pair('Used Python', 'Orchard pruning')
        self.assertIsNone(result['analysis']['atsScore'])
        self.assertEqual(result['detailed_results']['evidence_summary']['items'], [])

    def test_api_parity_after_edit_and_undo(self):
        docs = {'resume': 'Fictional Analyst\nExperience\n- Assisted with SQL reporting for 4 internal teams.',
                'jobDescription': 'Required: SQL or Java\nPreferred: Python'}
        edit = {'line': 3, 'original': docs['resume'].splitlines()[-1],
                'proposed': '- Supported SQL reporting for 4 internal teams.'}
        client = TestClient(main.app)
        for changes in [[], [edit], []]:
            full = client.post('/api/optimize-preview', json={**docs, 'customEdits': changes}).json()
            guest = client.post('/api/workspace/analyze', json={**docs, 'edits': changes}).json()
            for name in ('evidence_summary', 'qualification_summary'):
                self.assertEqual(full['detailed_results'][name], guest[name])
            self.assertEqual(guest['coverage'], full['analysis']['atsScore'])
            evidence = guest['evidence_summary']
            self.assertEqual(sum(evidence['counts'].values()), 3)
            self.assertEqual(evidence['items'][0]['quote'], edit['proposed'] if changes else edit['original'])
            summary = guest['qualification_summary']
            self.assertEqual(sum(sum(counts.values()) for counts in summary['counts'].values()), 2)
            self.assertEqual(len(summary['items']), 2)
