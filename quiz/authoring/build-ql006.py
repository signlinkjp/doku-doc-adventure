from pathlib import Path
import json,collections,csv,hashlib,re,unicodedata,difflib,zipfile,base64,sys
import numpy as np
import vtk
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy,numpy_to_vtkIdTypeArray
p=Path(__file__).resolve().parent.parent
b=json.loads((p/'ql005-original-bank.json').read_text()); old=b['questions'][:]; profiles=json.loads((p/'topic-research-100.json').read_text());cat={x['id']:x for x in b['catalog']};profile={x['id']:x for x in profiles}; dmap=collections.defaultdict(list)
for d in b['dictionary']:
 for t in d['topics']:dmap[t].append(d['id'])
refs={
'ql6_velella':['沖縄県 カツオノカンムリに注意','https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005068/1005043.html'],
'ql6_flowerurchin':['沖縄美ら海水族館 ラッパウニ','https://churaumi.okinawa/sp/fishbook/00000384/'],
'ql6_amami':['環境省 奄美群島の動物','https://kyushu.env.go.jp/okinawa/awcc/animal.html'],
'ql6_mamushi':['国土交通省 河川水辺図鑑 マムシ','https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/01_chikugo/hatyurui/mamusi.html'],
'ql6_octo':['指宿市 ヒョウモンダコ注意','https://www.city.ibusuki.lg.jp/main/fp/kyosei/page013847.html'],
'ql6_octoaqua':['下関市立しものせき水族館 ヒョウモンダコ','https://www.kaikyokan.com/cms/h31hyoumondakooshirase/'],
'ql6_lion':['新潟大学 ミノカサゴ','https://www.sc.niigata-u.ac.jp/sc/sadomarine/marinelife/minokasago.html'],
'ql6_lion2':['美ら海水族館 ネッタイミノカサゴ','https://churaumi.okinawa/fishbook/1459423895/'],
'ql6_lion3':['マリンピア日本海 ミノカサゴ','https://www.marinepia.or.jp/picturebook/fish/entry-11893.html'],
'ql6_krait':['環境省 エラブウミヘビ RL/RDB','https://ikilog.biodic.go.jp/rl_rdb/a/991.html'],
'ql6_brown':['国立環境研究所 ハイイロゴケグモ','https://www.nies.go.jp/biodiversity/invasive/DB/detail/70130.html'],
'ql6_oleander':['高松市 キョウチクトウ注意','https://www.city.takamatsu.kagawa.jp/smph/kurashi/kurashi/shisetsu/park/kouen2026093011965.html'],
'ql6_physalia':['沖縄美ら海水族館 カツオノエボシ','https://churaumi.okinawa/fishbook/00000407/'],
'ql6_lily':['東京都 食品衛生の窓 スズラン','https://www.hokeniryo1.metro.tokyo.lg.jp/shokuhin/dokusou/19.html'],
'ql6_onioko':['沖縄美ら海水族館 オニカサゴ','https://www.churaumi.okinawa/fishbook/1459424225/'],
'ql6_ishinagi':['厚労省 魚類 ビタミンA 概要','https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/shokuhin/syokuchu/poison/animal_07.html'],
}
b['sources'].update(refs)
# Reuse D27-C indexed geometry only, retaining source attribution and pre-release license gate.
# The archive is intentionally NOT repackaged; decoder accepts original user-supplied ZIP as an input.
zpath=Path(sys.argv[1]) if len(sys.argv)>1 else Path('/mnt/data/doku-doc-d27c-part2-wild-models.zip')
with zipfile.ZipFile(zpath) as z:
 raw=z.read('no015-d27-c/japan/web/data/wild.js')
s=raw.decode();wild={}
for m in re.finditer(r'window\.d26Data\.wild\(',s):wild.update(json.JSONDecoder().raw_decode(s[m.end():])[0])
def decimate(v,f,target):
 pts=vtk.vtkPoints();pts.SetData(numpy_to_vtk(v,deep=True));cells=vtk.vtkCellArray();cells.SetCells(len(f),numpy_to_vtkIdTypeArray(np.column_stack([np.full(len(f),3),f]).ravel(),deep=True));pd=vtk.vtkPolyData();pd.SetPoints(pts);pd.SetPolys(cells);cl=vtk.vtkCleanPolyData();cl.SetInputData(pd);cl.Update();d=vtk.vtkQuadricDecimation();d.SetInputConnection(cl.GetOutputPort());d.SetTargetReduction(max(0,1-target/len(f)));d.Update();o=d.GetOutput();return vtk_to_numpy(o.GetPoints().GetData()),vtk_to_numpy(o.GetPolys().GetData()).reshape(-1,4)[:,1:]
def pack(v,f):return {'vertices':np.round(v,5).tolist(),'faces':f.tolist(),'triangles':len(f)}
asset=[]
for tid in ['octo','lion','seasnake','cone','jelly','jp_lilyvalley','jp_digitalis','puffer']:
 a=wild[tid];vs=[];fs=[];offset=0
 for g in a['groups']:
  data=base64.b64decode(g['v'],validate=True);assert len(data)==g['vertices']*17
  v=np.ndarray((g['vertices'],3),dtype='<i2',buffer=data,strides=(17,2)).astype(float)/32760
  f=np.frombuffer(base64.b64decode(g['i'],validate=True),dtype='<u2').astype(np.int64).reshape(-1,3);assert len(f)==g['tri'] and f.max()<len(v)
  vs.append(v);fs.append(f+offset);offset+=len(v)
 v=np.concatenate(vs);f=np.concatenate(fs);assert len(f)==a['tri'];v=(v-(v.max(0)+v.min(0))/2)/max(np.ptp(v,axis=0));v0,f0=decimate(v,f,5500)
 mid='wild_'+tid; license=a.get('license','未確認');b['models'][mid]={**pack(v0,f0),'detail':pack(v,f),'source_path':'D27-C/data/wild.js#'+tid,'sha256':a['sha256'],'license':license,'note':'本編収録の提供素材由来・種同定と商用利用条件未確認。単色形状の内部検証用。','release_blocked':True,'source_name':a['source']}
 asset.append({'model':mid,'topic':tid,'source':a['source'],'original_sha256':a['sha256'],'source_archive_sha256':hashlib.sha256(raw).hexdigest(),'standard_triangles':len(f0),'detail_triangles':len(f),'license':license,'release_blocked':True})
# Manual overlap decisions (same learning target; don't count repetitions as new knowledge).
exclude={'marine_structure_distinguish':'marine_structure_matching と同じ構造の対応づけが重なるため保留','kerosene_documentation':'既存の相談時情報の複数正解問題と重複','octo_model_limits':'既存の形状と毒成分の区別に近く、腕のモデル表現は別途目視確認が必要','oleander_brug_flower':'新規の園芸形態組み合わせと重複','lion_fin_pattern':'既存の欠測情報と不在の区別に近い','jelly_model_volume':'別模型の同一観察論点に近い','puffer_model_single_state':'ウミヘビの静止模型の運動記録と類似'}
# Keep different questions with related facts but prevent repeating them within one session.
groups={'velella_sail':'velella_structure','velella_surface':'velella_structure','marine_structure_matching':'marine_surface_shapes','flowerurchin_pedicellaria':'marine_surface_shapes','urchin_surface_comparison':'marine_surface_shapes','mamushi_birth':'snake_reproduction','snake_reproduction_match':'snake_reproduction','yama_diet_egg':'snake_reproduction','hime_diet':'hime_ecology','hime_ecology':'hime_ecology','brug_flower_direction':'garden_form','garden_form_match':'garden_form','oleander_woody':'garden_form','eel_protein':'food_chem_class','food_chem_class_match':'food_chem_class','pantherina_recorded_shape':'pantherina_morphology','hanabusa_arm_shape':'hanabusa_morphology','hanabusa_habitat_behavior':'hanabusa_morphology','cone_model_metadata':'model_shape_vs_chemistry','digitalis_model_morphology':'model_shape_vs_chemistry'}
def norm(s):return re.sub(r'[^\w]','',unicodedata.normalize('NFKC',s))
new=[];rejected=[]
for line in (p/'authoring/ql006-questions.txt').read_text().splitlines():
 if not line or line.startswith('#'):continue
 tid,lv,typ,src,concept,stem,opts,key,exp,hint,rows,model=line.split('|');opts=opts.split(';');keys=key.split(',');sources=list(dict.fromkeys([profile[tid]['internal_source']]+src.split(',')));assert tid in cat and len(set(opts))==len(opts) and all(k in b['sources'] for k in sources),(tid,sources)
 if concept in exclude:rejected.append({'concept':concept,'prompt':stem,'reason':exclude[concept]});continue
 # Similarity is a screening method, not a guarantee of semantic equivalence.
 best=max((difflib.SequenceMatcher(None,norm(stem),norm(q['prompt']),autojunk=False).ratio(),q['id']) for q in b['questions'])
 if best[0]>=.84:rejected.append({'concept':concept,'prompt':stem,'reason':'lexical similarity','score':round(best[0],3),'prior_id':best[1]});continue
 q={'id':f'QL6-{len(new)+1:04d}','level':int(lv),'type':typ,'topics':[tid],'primary_topic':tid,'prompt':stem,'options':[{'id':str(i),'text':v} for i,v in enumerate(opts)],'answer':keys,'explanation':exp,'hint':hint,'sources':sources,'dictionary_ids':sorted(dmap[tid]),'review':'editorial_candidate','origin':'QL006','concept_group':groups.get(concept,concept),'basis':{'external_reference_links':[k for k in sources if not k.startswith('internal_')],'note':'資料と内蔵教材を基に編集。架空の調査は実測値でない。専門監修前。'}}
 if rows:q['rows']=rows.split(';');assert len(q['rows'])==len(opts)
 if model:assert model in b['models'];q['model']=model;q['release_blocked']=True
 new.append(q);b['questions'].append(q)
# Attach shape-only questions to otherwise unused models (not counted if not linked to a question).
# Preserve all models, including those reserved for further authoring.
for t in profiles:
 qs=[q for q in new if q['primary_topic']==t['id']];t['ql006_question_ids']=[q['id'] for q in qs];t['ql006_reference_ids']=sorted({s for q in qs for s in q['basis']['external_reference_links']});t['ql006_fact_notes']=[q['explanation'] for q in qs]
b['version']='QL006';(p/'quiz-bank.json').write_text(json.dumps(b,ensure_ascii=False,separators=(',',':')));(p/'topic-research-100.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2));(p/'asset-audit-ql006.json').write_text(json.dumps(asset,ensure_ascii=False,indent=2));(p/'semantic-review-ql006.json').write_text(json.dumps({'rejected':rejected,'groups':groups,'limitations':'Targeted manual review + lexical screening. Not exhaustive semantic equivalence.'},ensure_ascii=False,indent=2))
counts=collections.Counter(q['primary_topic'] for q in b['questions']);oldcounts=collections.Counter(q['primary_topic'] for q in old)
stats={'questions':len(b['questions']),'new':len(new),'levels':dict(collections.Counter(q['level'] for q in b['questions'])),'new_levels':dict(collections.Counter(q['level'] for q in new)),'types':dict(collections.Counter(q['type'] for q in b['questions'])),'new_types':dict(collections.Counter(q['type'] for q in new)),'new_topics':len({q['primary_topic'] for q in new}),'models':len(b['models']),'new_models':len(asset),'used_models':len({q['model'] for q in b['questions'] if 'model' in q}),'model_questions':sum('model' in q for q in b['questions']),'new_model_questions':sum('model' in q for q in new),'remaining':1200-len(b['questions']),'rejected':len(rejected),'old_min':min(oldcounts.values()),'min':min(counts.values()),'old_under4':sum(n<4 for n in oldcounts.values()),'under4':sum(n<4 for n in counts.values()),'total_deficit_12':sum(max(0,12-n) for n in counts.values()),'source_urls_in_new':len({b['sources'][s][1] for q in new for s in q['sources'] if not s.startswith('internal_')}),'new_source_urls':len({v[1] for v in refs.values()}-{v[1] for v in json.loads((p/'ql005-original-bank.json').read_text())['sources'].values()})};(p/'coverage.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2));print(stats)
with (p/'curriculum-coverage.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['ID','教材','主対象問題数','初級','中級','上級','博士級','12問まで不足','QL006新規','D27C区分']);
 for t in profiles:
  qs=[q for q in b['questions'] if q['primary_topic']==t['id']];w.writerow([t['id'],t['name'],len(qs),*[sum(q['level']==i for q in qs) for i in range(1,5)],max(0,12-len(qs)),sum(q['origin']=='QL006' for q in qs),t['d27c_class']])
