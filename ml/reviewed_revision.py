"""Reconstruct legacy proposals and typed edits through the same export validation."""
from ml.local_rewriter import apply_local_edits
from ml.rewrite_workflow import apply_edits, reorder_sections
from ml.claim_auditor import audit_claim
from ml.resume_optimizer import ResumeOptimizer


def prepare_revision(resume, job, accepted, template, token='', custom=None):
    checked = (apply_local_edits(resume, job, accepted, 'original', token) if token
               else apply_edits(resume, accepted, 'original'))
    selected = checked['applied_edits'][:]
    lines, seen = resume.splitlines(), {edit['line'] for edit in selected}
    for edit in custom or []:
        item = edit.model_dump() if hasattr(edit, 'model_dump') else dict(edit)
        index = item['line'] - 1
        if index < 0 or index >= len(lines) or lines[index] != item['original']:
            raise ValueError('The typed edit is stale or belongs to a different source line.')
        if item['line'] in seen:
            raise ValueError('Select only one edit for each source line.')
        if not lines[index].lstrip().startswith(('-', '•', '●', '▪', '*')):
            raise ValueError('Typed edits must refer to an existing bullet.')
        verdict = audit_claim(item['original'], item['proposed'])
        if not verdict['can_apply']:
            raise ValueError('A typed edit is blocked or needs review. Use a supported alternative.')
        seen.add(item['line'])
        selected.append({**item, 'validation': verdict})
    for edit in selected:
        lines[edit['line'] - 1] = edit['proposed']
    revised = reorder_sections('\n'.join(lines), template)
    if len(revised) > 50000:
        raise ValueError('The revised resume exceeds 50,000 characters.')
    return {**ResumeOptimizer().prepare_resume(revised), 'method': 'Reviewed_Rewrite',
            'accepted_ids': accepted, 'applied_edits': selected, 'template': template,
            'custom_edits': [e.model_dump() if hasattr(e, 'model_dump') else e for e in custom or []],
            'note': 'Selected proposals and checked typed edits were applied. Verify the final wording before use.'}
