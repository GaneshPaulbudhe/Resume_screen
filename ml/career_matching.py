"""Evidence-aware occupation exploration, independent of historical GraphSAGE ranking."""
from collections import Counter
import hashlib
import importlib.util
import json
import math
import os
from pathlib import Path
import re
from threading import Lock

from ml.career_evidence import level, match_requirement, passages, terms, usable
from ml.skills import skill_evidence

_lock = Lock()
_cache = None
_encoder = None
_search_cache = None
METHOD = 'Local occupation retrieval with demonstrated-skill evidence'


def _root():
    return Path(os.getenv('CAREER_PROFILE_DIR', 'Datasets/esco'))


def _semantic_available():
    return (Path('Datasets/models/minilm/modules.json').is_file()
            and (_root() / 'career_index.npz').is_file()
            and (_root() / 'career_index.provenance.json').is_file()
            and all(importlib.util.find_spec(name) for name in ('torch', 'sentence_transformers', 'numpy')))


def load_profiles():
    global _cache
    if _cache is None:
        root = _root()
        metadata = json.loads((root / 'profiles.provenance.json').read_text(encoding='utf-8'))
        raw = (root / 'profiles.json').read_bytes()
        if hashlib.sha256(raw).hexdigest() != metadata['profiles_sha256']:
            raise ValueError('Career profile checksum mismatch. Reacquire the public profiles.')
        profiles = json.loads(raw)
        if len(profiles) != metadata['profiles'] or len({p['code'] for p in profiles}) != len(profiles):
            raise ValueError('Incomplete or duplicate career profiles.')
        embeddings = None
        if _semantic_available():
            import numpy as np
            index_metadata = json.loads((root / 'career_index.provenance.json').read_text(encoding='utf-8'))
            if (index_metadata['profiles_sha256'] != metadata['profiles_sha256']
                    or hashlib.sha256((root / 'career_index.npz').read_bytes()).hexdigest() != index_metadata['index_sha256']):
                raise ValueError('Career index checksum mismatch. Rebuild the public index.')
            with np.load(root / 'career_index.npz', allow_pickle=False) as data:
                embeddings = data['embeddings'].copy()
                codes = data['codes'].tolist()
            if codes != [row['code'] for row in profiles]:
                raise ValueError('Career index/profile ordering differs.')
        _cache = profiles, embeddings, metadata
    return _cache


def status():
    return {'available': all((_root() / name).is_file() for name in ('profiles.json', 'profiles.provenance.json')),
            'semantic_available': _semantic_available(), 'method': METHOD, 'predicts_outcomes': False}


def evidence_for(requirement, resume, evidence=None):
    # Preserve the existing helper's public signature for callers and tests.
    return match_requirement(requirement, passages(resume))['evidence']


def _lexical_scores(profiles, query):
    """IDF-weighted cosine over the complete catalog; common words carry little weight."""
    global _search_cache
    if _search_cache is None or _search_cache[0] is not profiles:
        documents = []
        frequencies = Counter()
        for row in profiles:
            text = (' '.join([row['title']] * 3) + ' ' + row['description'] + ' '
                    + ' '.join(s['name'] for s in row['essential']) + ' '
                    + ' '.join(s['name'] for s in row['optional']))
            counts = Counter(terms(text))
            documents.append(counts)
            frequencies.update(counts.keys())
        idf = {word: math.log((len(profiles) + 1) / (count + 1)) + 1 for word, count in frequencies.items()}
        vectors = [{word: (1 + math.log(count)) * idf[word] for word, count in doc.items()} for doc in documents]
        norms = [math.sqrt(sum(v * v for v in doc.values())) or 1 for doc in vectors]
        _search_cache = profiles, idf, vectors, norms
    _, idf, vectors, norms = _search_cache
    query_vector = {word: (1 + math.log(count)) * idf[word] for word, count in Counter(terms(query)).items() if word in idf}
    norm = math.sqrt(sum(value * value for value in query_vector.values())) or 1
    return [sum(doc.get(word, 0) * value for word, value in query_vector.items()) / (length * norm)
            for doc, length in zip(vectors, norms)]


def _semantic_scores(query, embeddings):
    global _encoder
    if embeddings is None:
        return None, False
    if _encoder is None:
        import torch
        from sentence_transformers import SentenceTransformer
        torch.set_num_threads(4)
        _encoder = SentenceTransformer('Datasets/models/minilm', device='cpu', local_files_only=True, trust_remote_code=False)
    ids = _encoder.tokenizer.encode(query, add_special_tokens=False)
    bounded = len(ids) > _encoder.max_seq_length - 2
    if bounded:
        query = _encoder.tokenizer.decode(ids[:_encoder.max_seq_length - 2], skip_special_tokens=True)
    vector = _encoder.encode([query], normalize_embeddings=True, show_progress_bar=False)[0]
    return (embeddings @ vector).tolist(), bounded


def _development_path(skills):
    """Offer small, source-linked exercises without assuming credentials."""
    steps = []
    for skill in skills:  # The catalogue lists essential skills first.
        if skill['status'] == 'applied':
            continue
        name = skill['name']
        if skill['status'] == 'mentioned':
            task = f'Outline a past example of “{name}” if you have one. Describe your own contribution.'
            artifact = 'A redacted work sample with your decisions and a checkable result.'
        elif re.search(r'\b(?:software|data|programming|database|code|web)\b', name, re.I):
            task = f'Build a small example using fictional data to practise “{name}”. Test one edge case.'
            artifact = 'A sample project with an input, expected output and test result.'
        else:
            task = f'Write a fictional case study about “{name}”. Identify constraints, safeguards and when supervision is required.'
            artifact = 'A written plan and a checklist for a qualified reviewer.'
        steps.append({'name': name, 'uri': skill['uri'], 'priority': skill['priority'],
                      'status': skill['status'], 'practice': task, 'artifact': artifact})
        if len(steps) == 3:
            break
    return steps


def recommend(resume, current_role='', target_roles=None):
    with _lock:
        profiles, embeddings, metadata = load_profiles()
        by_code = {row['code']: i for i, row in enumerate(profiles)}
        if current_role and current_role not in by_code:
            raise ValueError('Select the current occupation from the catalog.')
        if target_roles and any(code not in by_code for code in target_roles):
            raise ValueError('Unknown target occupation.')
        quotes = passages(resume)
        positive = [quote for quote in quotes if usable(quote)]
        evidence = skill_evidence('\n'.join(positive))
        applied = [quote for quote in positive if level(quote) == 'applied']
        # Reuse normalized terms across thousands of catalog requirements.
        # This index lives only for the duration of this recommendation.
        quote_terms = {quote: set(terms(quote)) for quote in quotes}
        activity_terms = [quote_terms[quote] for quote in applied]
        listed = [quote for quote in positive if re.match(r'(?i)^skills?\s*:', quote)]
        if not evidence and not applied and not any(len(quote.split()) >= 4 for quote in listed):
            return {'available': False, 'reason': 'Add applied work activities or current skills. Learning goals and negated skills do not establish career evidence.'}
        # Work activities lead the bounded semantic query. Aspirations and learning
        # never become retrieval skills; selected role supplies limited context.
        context = profiles[by_code[current_role]]['title'] if current_role else ''
        query = (' '.join(applied) + ' Skills: ' + ', '.join(evidence) + '. '
                 + ' '.join(listed) + ('. Current occupation: ' + context if context else ''))
        semantic, bounded = _semantic_scores(query, embeddings)
        lexical = _lexical_scores(profiles, query)
        semantic_order = sorted(range(len(profiles)), key=lambda i: (-(semantic[i] if semantic else lexical[i]), profiles[i]['code']))
        lexical_order = sorted(range(len(profiles)), key=lambda i: (-lexical[i], profiles[i]['code']))
        candidates = ([by_code[code] for code in dict.fromkeys(target_roles)] if target_roles
                      else sorted(set(semantic_order[:60] + lexical_order[:30])))
        max_lexical = max(lexical) or 1
        results = []
        for i in candidates:
            profile = profiles[i]
            if profile['code'] == current_role and not target_roles:
                continue
            skills = []
            for group in ('essential', 'optional'):
                for skill in profile[group]:
                    skills.append({**skill, 'priority': group,
                                   **match_requirement(skill['name'], quotes, quote_terms=quote_terms)})
            matched = [s for s in skills if s['evidence']]
            essentials = [s for s in skills if s['priority'] == 'essential']
            applied_count = sum(s['status'] == 'applied' for s in essentials)
            mentioned_count = sum(s['status'] == 'mentioned' for s in essentials)
            support = (applied_count + 0.35 * mentioned_count) / max(len(essentials), 1)
            semantic_component = max(0, semantic[i]) if semantic else 0
            lexical_component = lexical[i] / max_lexical
            # Text context remains dominant; evidence cannot promote unrelated
            # occupations merely because their taxonomy has fewer requirements.
            score = ((0.65 * semantic_component + 0.27 * lexical_component) if semantic
                     else 0.92 * lexical_component) + 0.08 * support
            # Multiple title terms in one activity are stronger than a setting
            # such as "hospital" alone. This never credits a requirement.
            title_terms = terms(profile['title'])
            # Require both ends of the title. "Electrical equipment" alone
            # does not distinguish an assembler from a technician.
            title_support = bool(title_terms and title_terms[0] != title_terms[-1] and any(
                title_terms[0] in clause and title_terms[-1] in clause for clause in activity_terms))
            score += 0.15 * title_support
            essential_missing = [s for s in essentials if not s['evidence']]
            results.append({'code': profile['code'], 'role': profile['title'], 'source_uri': profile['uri'],
                'relatedness': round(semantic[i], 4) if semantic else 0.0,
                'ranking_score': round(score, 4), 'lexical_relatedness': round(lexical[i], 4),
                'ranking_components': {'semantic': round(semantic_component, 4), 'lexical': round(lexical_component, 4), 'essential_support': round(support, 4), 'title_support': title_support},
                'matched_skills': matched, 'development': essential_missing,
                'development_path': _development_path(skills),
                'learning_skills': [s for s in skills if s['status'] == 'learning'],
                'optional_skills': [s for s in skills if not s['evidence'] and s['priority'] == 'optional'],
                'essential_count': len(essentials), 'matched_essential_count': applied_count + mentioned_count,
                'applied_essential_count': applied_count, 'mentioned_essential_count': mentioned_count,
                'explanation': [f'{applied_count} essential requirements have an activity excerpt; {mentioned_count} are only mentioned.',
                                f'{len(essential_missing)} essential requirements need further evidence or development.',
                                'Confirm relevant tenure, qualifications and any required registration with the employer.']})
        results.sort(key=lambda row: (-row['ranking_score'], row['code']))
        return {'available': True, 'method': METHOD, 'ranking_version': 'evidence-hybrid-v2', 'roles': results[:5],
                'existing_skills': list(evidence), 'current_role': current_role or None,
                'source_version': 'ESCO ' + metadata.get('version', 'v1.1.2'), 'semantic_available': semantic is not None,
                'retrieval_excerpt_bounded': bounded or len(quotes) == 80,
                'experience_context': {'activity_excerpt_count': len(applied),
                    'reported_tenure': [q for q in positive if re.search(r'\b\d+(?:\.\d+)?\+?\s+years?\b|\b(?:19|20)\d{2}\s*[-–]', q, re.I)][:5],
                    'verified': False},
                'note': 'Ranked using occupation text and source-linked skill evidence. Applied means an activity is described, not independently verified proficiency. Learning-only statements are excluded from positive skill evidence. Missing evidence does not mean a skill is absent. Tenure, licences, education and Indian employer requirements need confirmation. Scores are retrieval signals, not hiring probability, readiness or career-outcome forecasts. ESCO is a European skills reference; the historical GraphSAGE experiment remains separate.'}
