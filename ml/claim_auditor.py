"""Conservative document comparisons. Approval is narrower than detecting a change."""
from collections import Counter
import re

from ml.local_rewriter import check_facts
from ml.rewrite_workflow import constrained_rewrite
from ml.skills import extract_skills


def audit_claim(original, proposed):
    changes = []

    def changed(kind, before, after, message):
        if Counter(before) != Counter(after):
            changes.append({'kind': kind, 'before': before, 'after': after, 'message': message})

    numbers = r'[+-]?\d+(?:[.,]\d+)*(?:\s*%|\+)?|\b(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred)\b'
    changed('quantity', re.findall(numbers, original.casefold()), re.findall(numbers, proposed.casefold()),
            'Numbers or dates changed. Keep the source amounts and dates.')
    units = r'\b(?:million|billion|thousand|users|customers|teams|projects|services|invoices|patients|students|requests|samples|stores|hours|days|weeks|months|years|ms|seconds)\b|[$€£₹¥%]'
    changed('units', re.findall(units, original.casefold()), re.findall(units, proposed.casefold()),
            'Units or currencies changed. A matching number alone does not preserve a metric.')
    changed('skills', sorted(extract_skills(original)), sorted(extract_skills(proposed)),
            'Recognized skills changed. An edit cannot establish new skill evidence.')
    qualifiers = r'\b(?:not|no|never|without|only|basic|beginner|learning|familiar|approximately|about|up to|under|over|less than|more than|failed)\b'
    changed('qualifiers', re.findall(qualifiers, original.casefold()), re.findall(qualifiers, proposed.casefold()),
            'Negation, proficiency or qualifying wording changed.')
    supporting = re.findall(r'\b(?:helped|assisted|supported|support|contributed|collaborated)\b', original, re.I)
    ownership = r'\b(?:led|owned|managed|directed|architected|spearheaded|supervised|headed|developed|built)\b'
    added_ownership = re.findall(ownership, proposed, re.I)
    if supporting and added_ownership and not re.search(ownership, original, re.I):
        changes.append({'kind': 'responsibility', 'before': supporting, 'after': added_ownership,
                        'message': 'The edit adds leadership or ownership beyond the supporting role in the source.'})
    approved = constrained_rewrite(original)
    allowed = original == proposed or bool(approved and approved[0] == proposed)
    # No unfamiliar paraphrase is treated as a fabrication just because a rule cannot approve it.
    status = 'blocked' if changes else 'approved' if allowed else 'needs_review'
    structural = check_facts(original, proposed)
    if status == 'approved' and not structural['valid']:
        status = 'needs_review'
    return {'status': status, 'can_apply': status == 'approved', 'original': original,
            'proposed': proposed, 'evidence': original, 'changes': changes,
            'reason': ' '.join(item['message'] for item in changes) if changes else
                'This is an approved wording transformation; the remaining source text is identical.' if allowed else
                'This wording is outside the supported transformations. Meaning needs review; no factual violation was established.',
            'alternative': approved[0] if approved else original,
            'limit': 'Compares the proposed text with this document. It does not verify that the original claims happened.'}
