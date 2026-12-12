"""QL-007: append authored questions to the QL-006 bank without touching the 532 existing ones.

Input : authoring/ql007-questions.txt
        topic|level|type|sources|concept|stem|choices(semicolon)|correct(zero-based comma)|explanation|hint|rows(match)|model
Output: quiz-bank.json, topic-research-100.json, coverage.json, curriculum-coverage.csv,
        semantic-review-ql007.json, distractor-audit-ql007.json
No new 3D model is created; existing QL006 models are untouched.
"""
from pathlib import Path
import json, collections, csv, re, unicodedata, difflib, hashlib, sys

p = Path(__file__).resolve().parent.parent
base = json.loads((p / 'ql006-original-bank.json').read_text())
bank = json.loads((p / 'ql006-original-bank.json').read_text())  # always rebuild from the QL-006 bank
profiles = json.loads((p / 'topic-research-100.json').read_text())
cat = {x['id']: x for x in bank['catalog']}
profile = {x['id']: x for x in profiles}
dmap = collections.defaultdict(list)
for d in bank['dictionary']:
    for t in d['topics']:
        dmap[t].append(d['id'])

NEW_TYPES = {'single', 'multi', 'true_false', 'match', 'order', 'compare', 'case', 'evidence'}
FORBIDDEN_ANSWER_WORDS = ('必ず', '絶対', '完全に安全', '毒性はない', '治療する', 'すべての個体', '必ずしも')
# Words that make the correct option stand out as an absolute claim (only checked on the key).
ABSOLUTE = ('必ず', '絶対', '完全', 'のみ', 'だけ', 'すべて')


def norm(s):
    return re.sub(r'[^\w]', '', unicodedata.normalize('NFKC', s)).lower()


def audit_options(q):
    """Heuristic distractor-quality audit. Returns (hard_failures, warnings)."""
    hard, warn = [], []
    texts = [o['text'] for o in q['options']]
    nt = [norm(t) for t in texts]
    if len(set(nt)) != len(nt):
        hard.append('duplicate option text')
    key_texts = [o['text'] for o in q['options'] if o['id'] in q['answer']]
    dis_texts = [o['text'] for o in q['options'] if o['id'] not in q['answer']]
    # An option that contains another option's full text hands out a clue.
    for i, a in enumerate(nt):
        for j, b in enumerate(nt):
            if i != j and len(b) >= 4 and b in a:
                hard.append(f'option {i} contains option {j}')
    if q['type'] in ('single', 'case', 'compare', 'evidence') and dis_texts:
        kl = max(len(t) for t in key_texts)
        dl = [len(t) for t in dis_texts]
        if max(dl) and kl > 1.8 * max(dl):
            hard.append('correct option is far longer than every distractor')
        if min(dl) and kl < 0.5 * min(dl):
            hard.append('correct option is far shorter than every distractor')
        if kl > 1.35 * max(dl):
            warn.append('correct option noticeably longer')
        for w in ABSOLUTE:
            if any(w in t for t in key_texts) and not any(w in t for t in dis_texts):
                warn.append(f'absolute word only in key: {w}')
    for w in ('すべて選べ', 'すべて選ぼう', '全て選ぼう'):
        if w in q['prompt'] and q['type'] != 'multi':
            hard.append('multi-style stem on non-multi type')
    return sorted(set(hard)), sorted(set(warn))


def rotate_options(q):
    """Deterministic rotation so the key is not always in the same slot (single-answer types)."""
    if q['type'] not in ('single', 'case', 'compare', 'evidence'):
        return q
    h = int(hashlib.sha256(q['id'].encode()).hexdigest(), 16)
    k = h % len(q['options'])
    opts = q['options'][k:] + q['options'][:k]
    q['options'] = [{'id': str(i), 'text': o['text']} for i, o in enumerate(opts)]
    oldkey = q['answer'][0]
    q['answer'] = [next(str(i) for i, o in enumerate(opts) if o['id'] == oldkey)]
    return q


new = []
rejected = []
seen_concepts = set()
seen_prompts = set()
all_existing_prompts = [(q['id'], q['prompt']) for q in bank['questions']]
priority = {'anemone', 'anemone2', 'worm', 'hydroid', 'iramo', 'kerosene', 'pesticide'}
lines = [l for l in (p / 'authoring/ql007-questions.txt').read_text().splitlines() if l.strip() and not l.startswith('#')]
ids = set()
for lineno, line in enumerate(lines, 1):
    f = line.split('|')
    if len(f) in (10, 11):  # rows / model are optional trailing fields
        f = f + [''] * (12 - len(f))
    if len(f) != 12:
        sys.exit(f'line {lineno}: expected 12 fields, got {len(f)}')
    tid, lv, typ, src, concept, stem, opts_s, key_s, exp, hint, rows_s, model = f
    errs = []
    if tid not in cat: errs.append('unknown topic')
    if not re.fullmatch(r'\d', lv) or int(lv) not in (1, 2, 3, 4): errs.append('level')
    if typ not in NEW_TYPES: errs.append('type')
    sources = list(dict.fromkeys([profile[tid]['internal_source']] + [s for s in src.split(',') if s]))
    if any(s not in bank['sources'] for s in sources): errs.append('unknown source')
    qid = f'QL7-{len(new)+1:04d}'
    opts = opts_s.split(';')
    keys = key_s.split(',')
    if len(set(opts)) != len(opts): errs.append('duplicate options')
    if len(set(keys)) != len(keys) or any(not k.isdigit() or int(k) >= len(opts) for k in keys):
        errs.append('answer index')
    if typ in ('single', 'case', 'compare', 'evidence') and (len(opts) != 4 or len(keys) != 1): errs.append('single needs 4 options and 1 key')
    if typ == 'multi' and not (2 <= len(keys) < len(opts)): errs.append('multi keys')
    if typ == 'true_false' and (opts != ['正しい', '誤り'] or len(keys) != 1): errs.append('true_false form')
    if typ == 'match':
        if len(rows_s.split(';')) != len(opts) or sorted(int(k) for k in keys) != list(range(len(opts))):
            errs.append('match rows/permutation')
    if typ == 'order' and sorted(int(k) for k in keys) != list(range(len(opts))): errs.append('order permutation')
    if not exp or len(exp) < 15: errs.append('explanation too short')
    if not hint: errs.append('hint missing')
    if '%' in stem or '％' in stem or '%' in exp or '％' in exp: errs.append('no new statistics without a data source')
    if concept in seen_concepts: errs.append('concept group reused')
    if norm(stem) in seen_prompts: errs.append('prompt duplicated in QL007')
    for oid, op in all_existing_prompts:
        if norm(stem) == norm(op): errs.append(f'prompt identical to {oid}')
    if model and model not in bank['models']: errs.append('unknown model')
    q = {
        'id': qid, 'level': int(lv), 'type': typ, 'topics': [tid], 'primary_topic': tid,
        'prompt': stem, 'options': [{'id': str(i), 'text': v} for i, v in enumerate(opts)],
        'answer': keys, 'explanation': exp, 'hint': hint, 'sources': sources,
        'dictionary_ids': sorted(dmap[tid]), 'review': 'editorial_candidate', 'origin': 'QL007',
        'concept_group': concept,
        'basis': {
            'internal_topics': [{'id': tid, 'name': cat[tid]['name']}],
            'external_sources': [s for s in sources if not s.startswith('internal_')],
            'source_checked_date': '2026-12-12',
            'note': '内蔵教材（100教材）と既存の公的資料・辞典の記述範囲で作成。専門家監修前。',
        },
        'domain': '生物・毒の知識',
    }
    if rows_s:
        q['rows'] = rows_s.split(';')
    if model:
        q['model'] = model
        q['release_blocked'] = True
    hard, warn = audit_options(q)
    errs += hard
    if errs:
        rejected.append({'line': lineno, 'prompt': stem, 'reason': errs})
        continue
    # Lexical near-duplicate screen against every existing and accepted prompt.
    best = max((difflib.SequenceMatcher(None, norm(stem), norm(o), autojunk=False).ratio(), i)
               for i, o in all_existing_prompts + [(x['id'], x['prompt']) for x in new])
    if best[0] >= 0.84:
        rejected.append({'line': lineno, 'prompt': stem, 'reason': ['lexical similarity'], 'score': round(best[0], 3), 'prior_id': best[1]})
        continue
    if warn:
        q['basis']['distractor_notes'] = warn
    rotate_options(q)
    new.append(q)
    seen_concepts.add(concept)
    seen_prompts.add(norm(stem))

if rejected:
    print('REJECTED', len(rejected))
    for r in rejected[:20]:
        print(' -', r['line'], r['prompt'][:40], r['reason'])
    sys.exit(1)

for q in new:
    bank['questions'].append(q)

for t in profiles:
    qs = [q for q in new if q['primary_topic'] == t['id']]
    t['ql007_question_ids'] = [q['id'] for q in qs]
    t['ql007_reference_ids'] = sorted({s for q in qs for s in q['basis']['external_sources']})
    t['ql007_fact_notes'] = [q['explanation'] for q in qs]

bank['version'] = 'QL007'
(p / 'quiz-bank.json').write_text(json.dumps(bank, ensure_ascii=False, separators=(',', ':')))
(p / 'topic-research-100.json').write_text(json.dumps(profiles, ensure_ascii=False, indent=2))

# Distractor audit over the whole bank (questions added by QL007 are audited strictly; older ones reported).
audit = []
for q in bank['questions']:
    hard, warn = audit_options(q)
    audit.append({'id': q['id'], 'origin': q['origin'], 'hard': hard, 'warn': warn})
(p / 'distractor-audit-ql007.json').write_text(json.dumps({
    'new_questions_with_warnings': sum(1 for a in audit if a['origin'] == 'QL007' and a['warn']),
    'new_questions_with_failures': sum(1 for a in audit if a['origin'] == 'QL007' and a['hard']),
    'bank_failures': [a for a in audit if a['hard']],
    'bank_warnings': [a for a in audit if a['warn'] and not a['hard']],
    'note': 'Heuristic checks only (duplicate text, containment, length giveaway, absolute wording). No semantic proof.',
}, ensure_ascii=False, indent=1))

counts = collections.Counter(q['primary_topic'] for q in bank['questions'])
oldcounts = collections.Counter(q['primary_topic'] for q in base['questions'])
stats = {
    'version': 'QL007',
    'questions': len(bank['questions']),
    'new': len(new),
    'levels': dict(sorted(collections.Counter(q['level'] for q in bank['questions']).items())),
    'new_levels': dict(sorted(collections.Counter(q['level'] for q in new).items())),
    'types': dict(collections.Counter(q['type'] for q in bank['questions'])),
    'new_types': dict(collections.Counter(q['type'] for q in new)),
    'new_topics': len({q['primary_topic'] for q in new}),
    'old_min': min(oldcounts.values()),
    'min': min(counts.values()),
    'old_under4': sum(n < 4 for n in oldcounts.values()),
    'under4': sum(n < 4 for n in counts.values()),
    'old_under5': sum(n < 5 for n in oldcounts.values()),
    'under5': sum(n < 5 for n in counts.values()),
    'priority_topics': {t: counts[t] for t in sorted(priority)},
    'dictionary': len(bank['dictionary']),
    'models': len(bank['models']),
    'concept_groups_in_new': len({q['concept_group'] for q in new}),
    'answer_slot_distribution': dict(sorted(collections.Counter(q['answer'][0] for q in new if q['type'] in ('single', 'case', 'compare', 'evidence')).items())),
    'warning_questions': sum(1 for q in new if q['basis'].get('distractor_notes')),
    'rejected': len(rejected),
}
(p / 'coverage.json').write_text(json.dumps(stats, ensure_ascii=False, indent=2))
print(json.dumps(stats, ensure_ascii=False, indent=1))

with (p / 'curriculum-coverage.csv').open('w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['ID', '教材', '主対象問題数', '初級', '中級', '上級', '博士級', '12問まで不足', 'QL007新規', 'D27C区分'])
    for t in profiles:
        qs = [q for q in bank['questions'] if q['primary_topic'] == t['id']]
        w.writerow([t['id'], t['name'], len(qs), *[sum(q['level'] == i for q in qs) for i in range(1, 5)],
                    max(0, 12 - len(qs)), sum(q['origin'] == 'QL007' for q in qs), t['d27c_class']])
