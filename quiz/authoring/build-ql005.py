from pathlib import Path
import json,collections,csv,difflib,re,unicodedata,zipfile,tempfile,hashlib,math
import numpy as np,trimesh,vtk
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy,numpy_to_vtkIdTypeArray
p=Path(__file__).resolve().parent.parent
b=json.loads((p/'ql004-original-bank.json').read_text());old=b['questions'][:]; profiles=json.loads((p/'topic-research-100.json').read_text());cat={x['id']:x for x in b['catalog']}; profile={x['id']:x for x in profiles};dmap=collections.defaultdict(list)
for d in b['dictionary']:
 for t in d['topics']:dmap[t].append(d['id'])
refs={
 'ql5_scopolia':('厚生労働省 ハシリドコロ','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000079840.html'),
 'ql5_digitalis':('厚生労働省 ジギタリス概要','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000082047.html'),
 'ql5_puffer':('厚生労働省 フグ毒詳細','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_det_01.html'),
 'ql5_ciguatera':('厚生労働省 シガテラ詳細','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_det_02.html'),
 'ql5_gonzui':('沖縄美ら海水族館 ゴンズイ','https://churaumi.okinawa/sp/fishbook/00000348/'),
 'ql5_urchin':('沖縄美ら海水族館 ガンガゼ','https://churaumi.okinawa/fishbook/00000276/'),
 'ql5_stone':('沖縄美ら海水族館 オニダルマオコゼ','https://churaumi.okinawa/fishbook/00000277/'),
 'ql5_reef':('環境省 石西礁湖自然再生協議会','https://www.env.go.jp/nature/saisei/kyougi/sekisei/case.html'),
 'ql5_coral':('環境省 サンゴ礁について','https://kyushu.env.go.jp/okinawa/coremoc/sango.html'),
}
b['sources'].update({k:list(v) for k,v in refs.items()})
def norm(x):return re.sub(r'[^\w]','',unicodedata.normalize('NFKC',x))
# Manual semantic exclusions: duplicated classification, observational principles, same learning target; old IDs never deleted.
exclude={
 'russula_tree_assoc':'既存の生息環境問題と要確認：同じ発生基質の質問',
 'habu_capture_effort':'既存の調査努力補正問題と論点重複',
 'log_occlusion':'既存の欠測範囲・標本情報に関する問題との重複を抑制',
 'reef_sample_selection':'既存の調査方法・観察範囲の論点と近いので保留',
 'coral_survey_pixel':'既存QL4-0096の欠測観察と近いので保留',
 'abalone_photo_term':'既存QL4-0044と同じ光過敏症の基本概念',
 'toad_life_records':'今回の卵・繁殖期の問題と論点が重なるため保留',
 'reef_stressors_multiselect':'今回の白化・赤土・食害の問題と論点が重なるため保留',
}
new=[]; rejected=[];used=set()
for line in (p/'authoring/ql005-questions.txt').read_text().splitlines():
 if not line.strip() or line.startswith('#'):continue
 tid,lv,typ,src,concept,stem,*rest=line.split('|'); opts=rest[:4];exp,hint=rest[4:6];model=rest[6] if len(rest)>6 else None
 assert tid in cat and len(set(opts))==4 and concept not in used;used.add(concept)
 if concept in exclude:rejected.append({'concept':concept,'prompt':stem,'reason':exclude[concept]});continue
 best=max((difflib.SequenceMatcher(None,norm(stem),norm(q['prompt'])).ratio(),q['id']) for q in b['questions'])
 if best[0]>=.80:rejected.append({'concept':concept,'prompt':stem,'reason':'normalized similarity','score':round(best[0],3),'prior_id':best[1]});continue
 sources=list(dict.fromkeys([profile[tid]['internal_source']]+src.split(',')));assert all(k in b['sources'] for k in sources),(tid,sources)
 q={'id':f'QL5-{len(new)+1:04d}','level':int(lv),'type':typ,'topics':[tid],'primary_topic':tid,'prompt':stem,'options':[{'id':str(i),'text':v} for i,v in enumerate(opts)],'answer':['0','1','2'] if typ=='multi' else ['0'],'explanation':exp,'hint':hint,'sources':sources,'dictionary_ids':sorted(dmap[tid]),'review':'editorial_candidate','origin':'QL005','concept_group':concept,'basis':{'external_reference_links':[k for k in sources if not k.startswith('internal_')],'note':'架空データの数値は教材専用で実測値ではない。資料・内蔵辞典・模型に基づく編集候補。専門監修前。'}}
 if model: assert model in b['models'];q['model']=model
 new.append(q);b['questions'].append(q)
# Group explicit existing and new overlapping concepts without changing learning record IDs.
groups={
 'reef_survey_effort':['QL3-0040','QL3-0041'], # related method, conservative within-round group, not duplicate claim
 'species_taxonomy_ambiguity':['QL3-0044','QL4-0095'],
 'cause_unknown_hydrangea':['QL-4-038','QL2-0110','QL2-0140','QL-4-046'],
 'photo_identification_limits':['QL-3-029','QL2-0073'],
 'coral_duplicate_observation':['QL4-0118','QL3-0042'],
 'marine_observation_data_missing':['QL4-0112','QL3-0043','QL4-0096'],
 'venom_vs_allergy':['QL2-0098','QL2-0111'],
 'unknown_toxin_pleuro':['QL-3-027','QL4-0097'],
 'food_toxin_classification':['QL-4-040','QL2-0108','QL2-0092'],
 'tamasudare_family':['QL2-0085','QL4-0082'],
 'aconite_misidentification':['QL-2-016','QL4-0054'],
 'dokuzeri_family':['QL3-0026','QL4-0057'],
 'cone_taxonomy':['QL2-0013','QL4-0004'],
 'research_recall_precision':['habu_sensor_false_positive','habu_sensor_recall'],
 'coral_stressor_evidence':['reef_multiple_stressors','reef_red_soil'],
}
group_changes=[]
for g,keys in groups.items():
 for q in b['questions']:
  if q['id'] in keys or q.get('concept_group') in keys:
   if q.get('concept_group')!=g:group_changes.append({'id':q['id'],'previous':q.get('concept_group'),'new':g});q['concept_group']=g
# Geometry detail from the original CC0-labelled scans. Keep original normalised base geometry unchanged.
def mesh(fn):
 s=trimesh.load(fn,force='scene',process=False);m=s.to_geometry();return np.asarray(m.vertices,dtype=float),np.asarray(m.faces,dtype=np.int64)
def decimate(v,f,target):
 pts=vtk.vtkPoints();pts.SetData(numpy_to_vtk(v,deep=True));cells=vtk.vtkCellArray();cells.SetCells(len(f),numpy_to_vtkIdTypeArray(np.column_stack([np.full(len(f),3),f]).ravel(),deep=True));pd=vtk.vtkPolyData();pd.SetPoints(pts);pd.SetPolys(cells);cl=vtk.vtkCleanPolyData();cl.SetInputData(pd);cl.Update();d=vtk.vtkQuadricDecimation();d.SetInputConnection(cl.GetOutputPort());d.SetTargetReduction(max(0,1-target/len(f)));d.Update();o=d.GetOutput();return vtk_to_numpy(o.GetPoints().GetData()),vtk_to_numpy(o.GetPolys().GetData()).reshape(-1,4)[:,1:]
asset=[]
with tempfile.TemporaryDirectory() as tmp:
 tmp=Path(tmp)
 with zipfile.ZipFile(p/'assets-ql004/dead_tree_trunk_1k.gltf.zip') as z:z.extractall(tmp)
 for mid,fn,target in [('coral_scan',p/'assets-ql004/brain-coral-specimen.glb',19500),('log_scan',tmp/'dead_tree_trunk_1k.gltf',18000)]:
  v,f=mesh(fn);orig=len(f);center=(v.max(0)+v.min(0))/2;scale=max(np.ptp(v,axis=0));
  if len(f)>target:v,f=decimate(v,f,target)
  v=(v-center)/scale; detail={'vertices':np.round(v,5).tolist(),'faces':f.tolist(),'triangles':len(f)};b['models'][mid]['detail']=detail
  asset.append({'model':mid,'original_triangles':orig,'standard_triangles':b['models'][mid]['triangles'],'detail_triangles':len(f),'source_sha256':b['models'][mid]['sha256'],'render':'untextured CPU geometry; no new external binary'})
# Source/evidence registry; no claim of full medical audit.
for x in profiles:
 qs=[q for q in new if x['id'] in q['topics']];x['ql005_question_ids']=[q['id'] for q in qs];x['ql005_reference_ids']=sorted({s for q in qs for s in q['basis']['external_reference_links']});x['ql005_fact_notes']=[q['explanation'] for q in qs]
b['version']='QL005';(p/'quiz-bank.json').write_text(json.dumps(b,ensure_ascii=False,separators=(',',':')));(p/'topic-research-100.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2));(p/'asset-audit-ql005.json').write_text(json.dumps(asset,ensure_ascii=False,indent=2));(p/'semantic-review-ql005.json').write_text(json.dumps({'rejected':rejected,'session_group_changes':group_changes,'limitations':'Manual targeted semantic review plus lexical screening; not exhaustive semantic equivalence.'},ensure_ascii=False,indent=2))
levels=collections.Counter(q['level'] for q in b['questions']);counts=collections.Counter(q['primary_topic'] for q in b['questions']);stats={'questions':len(b['questions']),'new':len(new),'levels':dict(levels),'new_levels':dict(collections.Counter(q['level'] for q in new)),'types':dict(collections.Counter(q['type'] for q in b['questions'])),'new_topics':len({q['primary_topic'] for q in new}),'models':len(b['models']),'detail_models':len(asset),'model_questions':sum('model' in q for q in b['questions']),'new_model_questions':sum('model' in q for q in new),'remaining':1200-len(b['questions']),'rejected':len(rejected),'group_changes':len(group_changes),'source_urls_in_new':len({b['sources'][s][1] for q in new for s in q['sources'] if not s.startswith('internal_')}),'new_source_urls':len({v[1] for v in refs.values()}-{v[1] for v in json.loads((p/'ql004-original-bank.json').read_text())['sources'].values()})};(p/'coverage.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2));print(stats)
with (p/'curriculum-coverage.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['ID','教材','主対象問題数','初級','中級','上級','博士級','12問まで不足','QL005新規','D27C区分']);
 for t in profiles:
  qs=[q for q in b['questions'] if q['primary_topic']==t['id']];w.writerow([t['id'],t['name'],len(qs),*[sum(q['level']==i for q in qs) for i in range(1,5)],max(0,12-len(qs)),sum(q['origin']=='QL005' for q in qs),t['d27c_class']])
