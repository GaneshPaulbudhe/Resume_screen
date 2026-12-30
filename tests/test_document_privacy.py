"""Synthetic privacy checks. No document content leaves the test process."""
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from ml.document_privacy import mask, privacy_summary
from ml.rewrite_workflow import validate_rewrite
from scripts.privacy_experiment import fixtures, offline


class DocumentPrivacyTests(unittest.TestCase):
    def test_summary_contains_no_mapping_and_masks_both_inputs(self):
        summary = privacy_summary(
            'Demo Person\nMobile: +91 00000 00000\n- Worked with test@example.org using Python.\n'
            'LinkedIn: https://example.org/d\nPAN: XXXXX0000X\nAddress: 123 Fiction Lane, Pune\n'
            'Medical history: withheld\nAadhaar: 0000 0000 0000\nPassport: Z0000000',
            'SQL role\nRecruiter: Other Person\nContact us at demo [at] example [dot] org')
        self.assertEqual(set(summary), {'counts', 'uncertain', 'resumePreview', 'jobPreview'})
        for value in ['Demo Person', '00000', 'example.org', 'XXXXX0000X', '123 Fiction',
                      'withheld', '0000', 'Z0000000', 'Other Person', '[dot]']:
            self.assertNotIn(value, str(summary))
        self.assertIn('Python', summary['resumePreview'])
        self.assertIn('SQL', summary['jobPreview'])

    def test_tokens_repeat_only_for_same_exact_value_and_no_cache(self):
        doc = mask('Demo Person\none@example.org and two@example.org and one@example.org')
        self.assertIn('[CONTACT_1] and [CONTACT_2] and [CONTACT_1]', doc.text)
        self.assertNotIn('one@example.org', repr(doc))
        self.assertEqual(mask('Other Person\ntwo@example.org').text, '[NAME_1]\n[CONTACT_1]')

    def test_placeholder_changes_and_mismatched_facts(self):
        line = '- Helped with Project Demo-01 for 4 teams at Example Partners.'
        doc = mask(line)
        self.assertIn('[PROJECT_1]', doc.text)
        self.assertIn('[EMPLOYER_1]', doc.text)
        proposed = doc.text.replace('Helped with', 'Supported')
        self.assertTrue(validate_rewrite(line, doc.restore(doc.text, proposed))['valid'])
        for value in ['', '[PROJECT_2]', '[PROJECT_1][PROJECT_1]', '[EMPLOYER_1]']:
            with self.assertRaises(ValueError):
                doc.restore(doc.text, proposed.replace('[PROJECT_1]', value))
        changed = doc.restore(doc.text, proposed.replace('4 teams', '40 teams'))
        self.assertFalse(validate_rewrite(line, changed)['valid'])

    def test_existing_tokens_and_unreadable_ocr_are_uncertain(self):
        doc = mask('Demo Person\n[CONTACT_1]\nhelp@example.org\n\ufffd')
        self.assertTrue(doc.uncertain)
        self.assertIn('[CONTACT_2]', doc.text)
        with self.assertRaises(ValueError):
            doc.restore(doc.text, doc.text)

    def test_ocr_concatenated_name_and_number(self):
        summary = privacy_summary('DemoExample\ntest999@example.org\n+910000000000\nSQL', 'SQL')
        self.assertTrue(summary['uncertain'])
        self.assertEqual(summary['resumePreview'], '[NAME_1]\n[CONTACT_1]\n[CONTACT_2]\nSQL')
        self.assertEqual(mask('SQL\nExperience').text, 'SQL\nExperience')

    def test_local_ner_reuses_supplied_pipeline_and_fails_closed(self):
        def nlp(text):
            return SimpleNamespace(ents=[SimpleNamespace(label_='PERSON', text='Demo Rao',
                                                         start_char=6, end_char=14)])
        self.assertEqual(mask('Refer Demo Rao', job=True, nlp=nlp).text, 'Refer [NAME_1]')
        self.assertTrue(mask('Refer Demo Rao', job=True, nlp=lambda _: 1/0).uncertain)

    def test_skills_dates_and_metrics_are_separate(self):
        doc = mask('Example Person\nProject Management at ExampleCo-2 (2018-2021)\n'
                   '- Helped with SQL reporting for 4 teams, not leadership.')
        self.assertIn('Project Management', doc.text)
        self.assertIn('[DATES_1]', doc.text)
        self.assertIn('4 teams, not leadership', doc.text)

    @patch('requests.Session.request', side_effect=AssertionError('External request'))
    def test_fixed_offline_experiment(self, request):
        self.assertEqual(len(set(fixtures())), 30)
        result = offline()
        self.assertLess(result['variants']['contacts']['masked'], 180)
        full = result['variants']['generalized']
        self.assertEqual(full['masked'], full['identifiers'])
        self.assertEqual(full['skills_retained'], full['skills'])
        self.assertEqual(full['agreed_with_local_duration'], full['qualifications'])
        self.assertEqual(full['restored'], 30)
        self.assertEqual(full['safe_edits'], 30)
        self.assertEqual(full['unsafe_accepted'], 0)
        request.assert_not_called()
