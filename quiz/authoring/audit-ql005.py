import json,unicodedata,re,itertools,collections,difflib
from pathlib import Path
p=Path(__file__).resolve().parent.parent;b=json.loads((p/'quiz-bank.json').read_text());qs=b['questions'];
def norm(s):return re.sub(r'[^\w]','',unicodedata.normalize('NFKC',s))
def answer(q):return tuple(sorted(norm(o['text']) for o in q['options'] if o['id'] in q['answer']))
exact=collections.defaultdict(list);related=collections.defaultdict(list)
for q in qs:
 exact[norm(q['prompt'])].append(q['id']);related[('mush3' if q['primary_topic']=='d17_entoloma' else q['primary_topic'],answer(q))].append(q)
repeated=[v for v in exact.values() if len(v)>1];queue=[]
for (topic,a),rows in related.items():
 if len(rows)<2:continue
 for u,v in itertools.combinations(rows,2):
  if u.get('concept_group') and u.get('concept_group')==v.get('concept_group'):continue
  score=difflib.SequenceMatcher(None,norm(u['prompt']),norm(v['prompt'])).ratio()
  queue.append({'primary_topic':topic,'id_a':u['id'],'id_b':v['id'],'same_correct_text':True,'stem_similarity':round(score,3),'stem_a':u['prompt'],'stem_b':v['prompt'],'disposition':'manual_review_required; matching answer alone is not semantic equivalence'})
queue.sort(key=lambda x:-x['stem_similarity']);result={'question_count':len(qs),'normalized_identical_stem_groups':repeated,'same_topic_same_answer_pairs_not_already_grouped':queue,'note':'クサウラベニタケの2教材IDを照合時のみ同一扱い。出題や保存のIDは変更しない。全意味重複の証明ではない。'};(p/'semantic-audit-all-ql005.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print('normalized identical groups',len(repeated),'manual candidate pairs',len(queue));assert not repeated
