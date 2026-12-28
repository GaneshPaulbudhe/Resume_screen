"""Fictional Task 5 cases. These check rule behavior, not real-world accuracy."""
import unittest

from ml.requirements import qualification_summary, requirements_check


def summary(resume, job):
    return qualification_summary(requirements_check(resume, job))


def duration(resume, job='Required: 3 years of Python experience'):
    item, = [row for row in summary(resume, job)['items'] if row['kind'] == 'experience']
    return item


class QualificationGroupingTests(unittest.TestCase):
    def test_alternative_and_priority_deduplication(self):
        job = ('Preferred skills:\nJava or Python\nJS\nRequired qualifications:\n'
               'Python or Java\nJavaScript\nResponsibilities:\nSQL')
        result = summary('Built Python APIs. Learning JS.', job)
        self.assertEqual(result['counts']['required'], {'supported': 1, 'review': 1, 'missing': 0})
        self.assertEqual(result['counts']['unspecified']['missing'], 1)
        self.assertEqual(len(result['items']), 3)
        choice = result['items'][0]
        self.assertEqual(choice['alternatives'], ['Python', 'Java'])
        self.assertEqual(choice['job_quote'], 'Python or Java')
        self.assertEqual(choice['evidence'], ['Built Python APIs.'])

    def test_inline_priorities(self):
        job = 'Python required, SQL preferred. Required: Java, preferred: AWS.'
        self.assertEqual({r['requirement']: r['priority'] for r in summary('', job)['items']},
                         {'Python': 'required', 'SQL': 'preferred', 'Java': 'required', 'AWS': 'preferred'})

    def test_adjacent_choices_and_punctuation(self):
        job = 'Required: C++ or C#, SQL or Python. JavaScript required and Java preferred.'
        result = summary('Built C# services. Used SQL.', job)
        self.assertEqual(result['counts']['required'], {'supported': 2, 'review': 0, 'missing': 1})
        self.assertEqual(result['counts']['preferred']['missing'], 1)
        self.assertEqual(result['items'][0]['alternatives'], ['C++', 'C#'])

    def test_heading_with_item_specific_suffix(self):
        for job, first, second in [
                ('Required: Python, SQL preferred', 'Python', 'SQL'),
                ('Required: Python or Java, SQL preferred.', 'Python or Java', 'SQL'),
                ('Required: SQL and Python or Java preferred', 'SQL', 'Python or Java')]:
            with self.subTest(job=job):
                items = summary('', job)['items']
                self.assertEqual([(row['requirement'], row['priority']) for row in items],
                                 [(first, 'required'), (second, 'preferred')])

    def test_credential_mentions_are_never_verified(self):
        resume = "Bachelor's degree in History. PMP certification. Led a team of five."
        job = "Preferred\nPMP\nRequired\nPMP certification\nBachelor or Master in Physics\nTeam leadership"
        result = summary(resume, job)
        self.assertEqual(result['counts']['required'], {'supported': 0, 'review': 3, 'missing': 0})
        self.assertEqual({r['kind'] for r in result['items']}, {'certification', 'education', 'leadership'})
        for row in result['items']:
            self.assertIn(row['job_quote'], job)
            self.assertTrue(row['note'])
            for quote in row['evidence']:
                self.assertIn(quote, resume)

    def test_negated_credentials_and_unrelated_certifications(self):
        resume = 'No Bachelor degree. Did not lead a team. Studied SQL. AWS Certified.'
        result = summary(resume, 'Required\nBachelor degree\nLead a team\nPMP\nNo PhD required')
        self.assertEqual(result['counts']['required'], {'supported': 0, 'review': 0, 'missing': 3})
        self.assertTrue(all(not item['evidence'] for item in result['items']))

    def test_summary_does_not_change_original_qualification_status(self):
        report = requirements_check('Built Python APIs.', 'Python or Java')
        self.assertEqual(qualification_summary(report)['items'][0]['status'], 'supported')
        self.assertEqual(report['items'][0]['status'], 'applied_evidence')


class DurationTests(unittest.TestCase):
    def test_overlaps_and_other_domains(self):
        resume = ('Python developer Jan 2020 – Dec 2021. Python reporting Jan 2021 to Dec 2022.\n'
                  'SQL developer Jan 2010 to Dec 2019.')
        result = duration(resume)
        self.assertEqual(result['dated_months'], 36)
        self.assertEqual(result['status'], 'supported')
        self.assertEqual(len(result['evidence']), 2)
        self.assertEqual(duration(resume, '4 years Python experience')['status'], 'review')

    def test_duplicate_dates_only_count_once(self):
        resume = 'Python 2020-01 to 2021-12\nPython 01/2020 to 12/2021'
        self.assertEqual(duration(resume)['dated_months'], 24)

    def test_abbreviated_months(self):
        result = duration('Python developer Jan. 2020 to Dec. 2022.')
        self.assertEqual(result['dated_months'], 36)
        self.assertEqual(result['status'], 'supported')

    def test_overall_and_other_tenure_cannot_establish_domain(self):
        for source in ['8 years of experience. Learning Python.', '8 years of SQL experience. Python.',
                       '10 years overall including Python', '4 years industry experience including Python',
                       '8 years experience in recruitment, recently started Python.',
                       '8 years experience in recruitment recently started Python.',
                       '8 years experience in recruitment and Python.',
                       'Never worked with Python for 4 years.', '10 years overall experience, familiar with Python']:
            with self.subTest(source=source):
                self.assertNotEqual(duration(source)['status'], 'supported')

    def test_partial_ambiguous_and_conflicting_claims(self):
        for source in ['Python 2020-2024', 'Python 2020-present', 'Python Jan 2021 – Dec 2019',
                       'Python Jan 2022 to Dec 2099', 'Python since Jan 2020',
                       '3 years Python experience. 8 years Python experience.',
                       '5 years Python experience. Python 2021-01 to 2022-12.']:
            with self.subTest(source=source):
                self.assertEqual(duration(source)['status'], 'review')

    def test_same_claim_and_range_never_added(self):
        result = duration('Python Jan 2020 to Dec 2021. 2 years of Python experience.')
        self.assertEqual(result['status'], 'review')
        self.assertEqual(result['dated_months'], 24)

    def test_domain_in_claim_and_aliases(self):
        result = duration('3.5 years of experience with JS', '3+ years JavaScript experience')
        self.assertEqual(result['status'], 'supported')
        self.assertEqual(result['declared_years'], [3.5])
        self.assertEqual(duration('4 years of nursing experience', '3 years of nursing experience')['status'],
                         'supported')


if __name__ == '__main__':
    unittest.main()
