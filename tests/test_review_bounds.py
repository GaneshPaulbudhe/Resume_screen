"""Deterministic release checks for fictional review data and bounded inference."""
import json
import os
import unittest
from unittest.mock import Mock, patch

from integrations.local_llm import LocalModelError, OllamaClient
from ml.local_review import LocalReport, review_documents
from ml.local_rewriter import RewriteBatch, generate_proposals


def output(*alignments):
    return {
        'reviewers': [{'persona': name, 'rubric': 'Scope', 'strengths': [], 'concerns': [],
                       'recommendations': []}
                      for name in ('ATS & structure', 'Technical evidence', 'Recruiter clarity')],
        'alignment': list(alignments), 'job_flags': [], 'career_options': [], 'entities': []
    }


def claim(job, resume, explanation='Matching evidence.', status='evidenced'):
    return dict(job_quote=job, resume_quote=resume, status=status, explanation=explanation)


class ReviewBounds(unittest.TestCase):
    def test_model_schema_and_uncooperative_provider_overflow(self):
        schema = LocalReport.model_json_schema()
        for field, bound in [('alignment', 4), ('career_options', 2), ('entities', 8)]:
            self.assertEqual(schema['properties'][field]['maxItems'], bound)
        self.assertEqual(RewriteBatch.model_json_schema()['properties']['edits']['maxItems'], 4)
        skills = ['SQL', 'Python', 'Java', 'Excel', 'AWS', 'Docker']
        jobs = [f'Use {s}.' for s in skills]
        work = [f'Used {s} for reporting.' for s in skills]
        resume = 'Example Analyst, Pune\n' + '- Checked weekly reports for ₹250 discrepancies.\n' * 180 + '\n'.join(work)
        job = 'Required qualifications\n' + '\n'.join(jobs)
        provider = Mock(return_value=output(*(claim(j, r) for j, r in zip(jobs, work))))
        result = review_documents(resume, job, provider, 'test:1')
        self.assertEqual(provider.call_args.args[1]['resume'], resume)
        self.assertEqual(provider.call_args.args[2], schema)
        self.assertEqual(result['model'], 'test:1')
        self.assertEqual(len(result['reviewers']), 3)
        self.assertEqual([a['job_quote'] for a in result['alignment']], jobs[:4])
        self.assertEqual(result['rejected_unverified_items'], 2)
        self.assertEqual({a['status'] for a in result['alignment']}, {'evidenced'})

    def test_exact_quotes_cannot_upgrade_uncertain_qualifications(self):
        resume = 'Used SQL for 4 projects.\nLearning Python.\nNo Excel experience.\n5 years of experience.'
        job = 'Use SQL.\nUse Python.\nUse Excel.\n3 years of experience.'
        raw = output(claim('Use SQL.', 'Used SQL for 4 projects.', 'Led 40 projects.'),
                     claim('Use Python.', 'Learning Python.'),
                     claim('Use Excel.', 'Excel'),
                     claim('3 years of experience.', '5 years of experience.'))
        raw['reviewers'][0]['strengths'] = [dict(statement='Used Excel.', evidence=['Excel'])]
        result = review_documents(resume, job, Mock(return_value=raw), 'test')
        self.assertFalse(result['reviewers'][0]['strengths'])
        self.assertEqual([a['status'] for a in result['alignment']], ['unverified']*3 + ['evidenced'])
        self.assertNotIn('Led 40', str(result))

    def test_job_only_strength_and_contradictory_missing_quote_dropped(self):
        resume = 'Helped with SQL reporting for 4 teams.'
        job = 'Lead a team.\nUse SQL.\nUse Docker.'
        raw = output(claim('Lead a team.', resume), claim('Use SQL.', resume, status='not_evidenced'),
                     claim('Use Docker.', '', status='not_evidenced'))
        for reviewer, statement, quote in zip(raw['reviewers'], ['Lead a team.', 'Led 4 teams.', 'Used Docker.'],
                                             ['Lead a team.', resume, resume]):
            reviewer['strengths'] = [dict(statement=statement, evidence=[quote])]
        result = review_documents(resume, job, Mock(return_value=raw), 'test')
        self.assertEqual(result['rejected_unverified_items'], 4)
        self.assertEqual([a['status'] for a in result['alignment']], ['unverified', 'not_evidenced'])
        self.assertFalse(any(r['strengths'] for r in result['reviewers']))

    def test_learning_snippet_and_false_negative_are_rejected(self):
        raw = output(claim('Use SQL.', '', status='not_evidenced'))
        raw['reviewers'][0]['strengths'] = [dict(statement='Developed SQL dashboards.', evidence=['SQL'])]
        result = review_documents('Learning SQL.', 'Use SQL.', Mock(return_value=raw), 'test')
        self.assertFalse(result['reviewers'][0]['strengths'])
        raw['reviewers'][0]['strengths'] = [dict(statement='Used SQL.', evidence=['Used SQL for 4 projects.'])]
        result = review_documents('Used SQL for 4 projects.', 'Use SQL.', Mock(return_value=raw), 'test')
        self.assertTrue(result['reviewers'][0]['strengths'])
        self.assertFalse(result['alignment'])

    def test_rewrite_label_and_invalid_metric(self):
        source = '- Helped with SQL reporting for 4 teams.'
        raw = {'edits':[{'line':1, 'original':source, 'proposed':'- Led SQL reporting for 40 teams.',
                         'reason':'Exaggerated.'}]}
        result = generate_proposals(source, 'SQL', generate=Mock(return_value=raw), model='test:1', exact_only=True)
        self.assertEqual(result['model'], 'test:1')
        self.assertEqual(result['rejected'], 1)
        self.assertEqual(result['generated_proposal_count'], 0)


class ThreadConfiguration(unittest.TestCase):
    def test_automatic_and_explicit_threads_after_timeout(self):
        client = OllamaClient()
        reply = {'message': {'content': json.dumps({'edits': []})}}
        for value in ('', '2'):
            with self.subTest(value=value), patch.dict(os.environ, {'OLLAMA_NUM_THREAD': value}), \
                    patch.object(client, 'status', return_value={'available':True}), \
                    patch.object(client, '_request', side_effect=[LocalModelError('timeout'), reply]) as send:
                with self.assertRaises(LocalModelError):
                    client.generate('Review', {}, {})
                self.assertEqual(client.generate('Rewrite', {}, {}), {'edits': []})
                for call in send.call_args_list:
                    options = call.args[1]['options']
                    if value:
                        self.assertEqual(options['num_thread'], 2)
                    else:
                        self.assertNotIn('num_thread', options)

    def test_invalid_threads_block_requests(self):
        for value in ('-1', '0', '257', 'two'):
            client = OllamaClient()
            with self.subTest(value=value), patch.dict(os.environ, {'OLLAMA_NUM_THREAD':value}), \
                    patch.object(client, '_request') as send:
                with self.assertRaisesRegex(LocalModelError, 'OLLAMA_NUM_THREAD'):
                    client.generate('Review', {}, {})
                send.assert_not_called()
