"""Career regressions use deliberately fictional profiles; no local model required."""
import hashlib
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch

from fastapi.testclient import TestClient
import main
from ml import career_matching as career
from ml.career_evidence import match_requirement, passages, terms


def profile(code, title, skills):
    return {'code': code, 'title': title, 'description': title,
            'uri': 'https://example.org/occupation/' + code,
            'essential': [{'name': name, 'uri': 'https://example.org/skill/' + name} for name in skills], 'optional': []}


PROFILES = [profile('2512.4', 'software developer', ['Python (computer programming)', 'debug software']),
            profile('2411.1', 'accountant', ['prepare financial statements', 'Excel']),
            profile('2221.2', 'nurse', ['Patient Care'])]


class EvidenceTests(unittest.TestCase):
    def evidence(self, requirement, text):
        return match_requirement(requirement, passages(text))

    def test_distinguishes_activities_listed_skills_and_learning(self):
        self.assertEqual(self.evidence('Python', 'Developed Python applications.')['status'], 'applied')
        self.assertEqual(self.evidence('Python', 'Technical skills: Python, software design')['status'], 'mentioned')
        for text in ['Learning Python.', 'Familiar with Python.', 'I will develop Python applications.', 'Target role: Python developer.']:
            row = self.evidence('Python', text)
            self.assertEqual(row['status'], 'learning', text)
            self.assertEqual(row['evidence'], [])

    def test_negation_is_not_proficiency_and_contrast_preserves_other_skill(self):
        text = 'No Python experience but built SQL queries.'
        self.assertEqual(self.evidence('Python', text)['status'], 'not_evidenced')
        self.assertEqual(self.evidence('SQL', text)['status'], 'applied')
        self.assertEqual(self.evidence('Python', 'Never used Python.')['status'], 'not_evidenced')

    def test_activity_inflections_match_all_terms_without_tool_to_duty_inference(self):
        row = self.evidence('prepare financial statements', 'Prepared financial statements for a client.')
        self.assertEqual(row['status'], 'applied')
        self.assertEqual(row['evidence'], ['Prepared financial statements for a client.'])
        self.assertEqual(self.evidence('design SQL Server databases', 'Used SQL.')['status'], 'not_evidenced')
        self.assertEqual(self.evidence('maintain database security', 'Maintained a database.')['status'], 'not_evidenced')
        self.assertEqual(terms('nursing'), terms('nurse'))

    def test_quotes_do_not_bridge_unrelated_sentences_or_include_contact_lines(self):
        self.assertEqual(self.evidence('prepare financial statements', 'Prepared reports. Reviewed financial statements.')['evidence'], [])
        self.assertEqual(self.evidence('Python', 'python@example.org')['status'], 'not_evidenced')
        self.assertEqual(self.evidence('Go', 'I go to work.')['status'], 'not_evidenced')


class RankingTests(unittest.TestCase):
    def recommend(self, resume, current='', targets=None):
        with patch.object(career, 'load_profiles', return_value=(PROFILES, None, {'version': 'test'})):
            return career.recommend(resume, current, targets)

    def test_cpu_path_ranks_evidence_and_has_no_model_dependency(self):
        report = self.recommend('Prepared financial statements for clients.\nSkills: Excel')
        self.assertEqual(report['roles'][0]['role'], 'accountant')
        self.assertFalse(report['semantic_available'])
        self.assertEqual(report['roles'][0]['applied_essential_count'], 1)
        self.assertEqual(report['roles'][0]['mentioned_essential_count'], 1)
        self.assertFalse(report['experience_context']['verified'])

    def test_development_path_follows_essential_gaps_and_omits_applied_skills(self):
        role = profile('2512.4', 'software developer', ['Python', 'debug software', 'SQL'])
        role['optional'] = profile('other', 'other', ['Excel'])['essential']
        with patch.object(career, 'load_profiles', return_value=([role], None, {})):
            result = career.recommend('Developed Python applications. Learning SQL.')
        path = result['roles'][0]['development_path']
        self.assertEqual([step['name'] for step in path], ['debug software', 'SQL', 'Excel'])
        self.assertEqual(path[1]['status'], 'learning')
        self.assertEqual(path[0]['uri'], role['essential'][1]['uri'])
        self.assertTrue(all(step['practice'] and step['artifact'] for step in path))

    def test_title_context_requires_two_terms_in_one_activity(self):
        role = profile('2221.2', 'nurse responsible for general care', ['manage staff'])
        with patch.object(career, 'load_profiles', return_value=([role], None, {})):
            for text, supported in [('Provided nursing care.', True), ('Provided nursing support. Managed patient care.', False)]:
                result = career.recommend(text)['roles'][0]
                self.assertEqual(result['ranking_components']['title_support'], supported)
                self.assertEqual(result['matched_essential_count'], 0)

    def test_original_twelve_cases_remain_first(self):
        cases = json.loads(Path('evaluation/career_cases.json').read_text(encoding='utf8'))['cases']
        self.assertEqual([row['id'] for row in cases[:12]],
                         'software data accounts nursing teaching design mechanical civil cooking electrical hr database'.split())
        self.assertGreaterEqual(len(cases), 50)
        self.assertEqual(len({row['id'] for row in cases}), len(cases))

    def test_learning_and_negated_only_inputs_do_not_recommend(self):
        for text in ['Learning Python.', 'No Python experience.', 'I want to become a nurse.', 'Ada Example']:
            self.assertFalse(self.recommend(text)['available'], text)

    def test_aspirations_do_not_promote_unrelated_occupation(self):
        text = 'Developed Python applications.'
        original = self.recommend(text)
        goal = self.recommend(text + '\nI want to become a nurse and learn Patient Care.')
        self.assertEqual([r['code'] for r in original['roles']], [r['code'] for r in goal['roles']])
        self.assertNotIn('Patient Care', goal['existing_skills'])

    def test_current_role_excluded_only_for_automatic_suggestions(self):
        text = 'Developed Python applications.'
        self.assertNotIn('2512.4', [r['code'] for r in self.recommend(text, '2512.4')['roles']])
        result = self.recommend(text, '2512.4', ['2512.4', '2512.4'])
        self.assertEqual([r['code'] for r in result['roles']], ['2512.4'])

    def test_target_comparison_preserves_gaps_and_learning_without_false_credit(self):
        result = self.recommend('Skills: Excel\nLearning Python.', targets=['2512.4'])
        role = result['roles'][0]
        self.assertEqual(role['matched_essential_count'], 0)
        self.assertEqual(len(role['learning_skills']), 1)
        self.assertEqual(len(role['development']), 2)

    def test_api_retains_sources_and_reports_explicit_tenure(self):
        with patch.object(career, 'load_profiles', return_value=(PROFILES, None, {'version': 'test'})):
            response = TestClient(main.app).post('/api/career-recommendations', json={
                'resume': 'Developed Python applications for 3 years.', 'targetRoleCodes': ['2512.4']})
        self.assertEqual(response.status_code, 200)
        report = response.json()
        self.assertEqual(report['experience_context']['reported_tenure'], ['Developed Python applications for 3 years.'])
        self.assertEqual(report['roles'][0]['matched_skills'][0]['status'], 'applied')
        self.assertIn('source_uri', report['roles'][0])

    def test_catalog_integrity_and_no_semantic_assets(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            raw = json.dumps(PROFILES).encode()
            (root / 'profiles.json').write_bytes(raw)
            (root / 'profiles.provenance.json').write_text(json.dumps({
                'profiles': len(PROFILES), 'profiles_sha256': hashlib.sha256(raw).hexdigest()}))
            with patch.object(career, '_root', return_value=root), patch.object(career, '_cache', None):
                self.assertTrue(career.status()['available'])
                self.assertFalse(career.status()['semantic_available'])
                self.assertIsNone(career.load_profiles()[1])
            (root / 'profiles.json').write_bytes(b'[]')
            with patch.object(career, '_root', return_value=root), patch.object(career, '_cache', None):
                with self.assertRaisesRegex(ValueError, 'checksum'):
                    career.load_profiles()


if __name__ == '__main__':
    unittest.main()
