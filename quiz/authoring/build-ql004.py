from pathlib import Path
import json,zipfile,hashlib,collections,re,difflib,csv,sys,shutil,unicodedata,io
import numpy as np,trimesh,vtk
from vtk.util.numpy_support import numpy_to_vtk,vtk_to_numpy,numpy_to_vtkIdTypeArray
p=Path(__file__).resolve().parent.parent; base=Path(sys.argv[1]); b=json.loads((p/'ql003-original-bank.json').read_text()); old=b['questions'][:]; profiles=json.loads((p/'topic-research-100.json').read_text()); ent={x['id']:x for x in json.loads((p/'authoring/internal.json').read_text())['entries']}; cat={t['id']:t for t in b['catalog']}; dmap=collections.defaultdict(list)
for d in b['dictionary']:
 for t in d['topics']:dmap[t].append(d['id'])
root='https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/'
food=root+'kenkou_iryou/shokuhin/syokuchu/poison/'
refs={
 'kushimoto':('環境省 串本海域公園 危険な生きもの','https://www.env.go.jp/nature/nco/kinki/kushimoto/JP/09_dangerous_animals.html'),
 'chiba':('千葉県 海の危険生物','https://www.pref.chiba.lg.jp/kankou/toukeidata/kaisuiyoku/kikenseibutu.html'),
 'worm':('静岡県水産・海洋技術研究所 ウミケムシ','https://fish-exp.pref.shizuoka.jp/izu/creature/danger61.html'),
 'centipede':('名古屋市 ムカデ・ゲジ','https://www.city.nagoya.jp/kenkofukushi/eisei/1015269/1034848/1015298/1034491/1015370.html'),
 'fusa':('CiNii・琉球大学 フサウンバチイソギンチャク研究報告','https://cir.nii.ac.jp/crid/1390282680599388032'),
 'hanabusa':('沖縄美ら海水族館 ハナブサイソギンチャク','https://churaumi.okinawa/fishbook/00000398/'),
 'iramo':('京都大学 瀬戸臨海実験所 教材標本','https://www.seto.kyoto-u.ac.jp/smbl/jissyu-specimen/'),
 'smallstone':('JAMSTEC BISMAL ヒメオニオコゼ','https://www.godac.jamstec.go.jp/bismal/j/view/9001626'),
 'sea':('沖縄県 海のキケン生物','https://www.pref.okinawa.jp/kurashikankyo/petgaiju/1018721/1005068/1005069.html'),
 'coast':('海上保安庁 海で遊ぶ時の注意','https://www6.kaiho.mlit.go.jp/watersafety/swimming/02_attention/'),
 'natural':('厚生労働省 自然毒リスクプロファイル（総覧）',food+'index.html'),
 'plant':('厚生労働省 有毒植物による食中毒',root+'kenkou_iryou/shokuhin/yuudoku/index.html'),
 'mush':('厚生労働省 自然毒リスクプロファイル（キノコ）',food+'index.html'),
 'colchicum':('厚生労働省 イヌサフラン',root+'0000058791.html'),
 'entoloma':('厚生労働省 クサウラベニタケ',root+'0000142692.html'),
 'kaen':('厚生労働省 カエンタケ',root+'0000143427.html'),
 'pleuro':('厚生労働省 スギヒラタケ',root+'0000143423.html'),
 'coconut':('沖縄県 食中毒情報（ヤシガニ）','https://www.pref.okinawa.jp/kurashikankyo/shoku/1004101/1018584/1041362.html'),
 'home':('日本中毒情報センター 飲食容器への移し替え事故','https://www.j-poison-ic.jp/general-public/accidents/pet-bottles/'),
 'homecare':('日本中毒情報センター 中毒事故が起こったら','https://www.j-poison-ic.jp/general-public/response-to-a-poisoning-accident/at-home/'),
 'child':('こども家庭庁 もしもの時の応急手当','https://www.cfa.go.jp/policies/child-safety-actions/handbook/content-7'),
 'riverdanger':('国土交通省 武雄河川事務所 危険な生き物','https://www.qsr.mlit.go.jp/takeo/livingthing/danger.html'),
 'yama':('国土交通省 河川・水辺図鑑 ヤマカガシ','https://www.qsr.mlit.go.jp/chikugo/siryo/02-kawa/01_chikugo/hatyurui/yamakagasi.html'),
 'digitalis':('厚生労働省 ジギタリス',root+'0000082060.html'),
 'bean':('厚生労働省 ベニバナインゲン',root+'0000079871_00002.html'),
 'nagazuka':('厚生労働省 魚類・卵巣毒',food+'animal_04.html'),
 'carp':('厚生労働省 魚類・胆のう毒',food+'animal_05.html'),
 'ishinagi':('厚生労働省 魚類・ビタミンA',food+'animal_det_07.html'),
 'kinshibai':('厚生労働省 巻貝・フグ毒',food+'animal_15.html'),
 'abalone':('厚生労働省 巻貝・光過敏症',food+'animal_det_16.html'),
 'neptunea':('厚生労働省 巻貝・唾液腺毒',food+'animal_det_14.html'),
 'snowflake':('厚生労働省 スノーフレーク',root+'0000082126.html'),
 'dokuzeri':('厚生労働省 ドクゼリ',root+'0000082096.html'),
 'ciguatera':('厚生労働省 シガテラ毒',food+'animal_02.html'),
 'psilocybe':('厚生労働省 ヒカゲシビレタケ',root+'0000143413.html'),
 'logasset':('Poly Haven Dead Tree Trunk CC0','https://polyhaven.com/a/dead_tree_trunk'),
 'coralasset':('Mint Brain Coral Specimen CC0','https://mint.gg/free-3d-models/brain-coral-specimen'),
}
for k,v in refs.items():b['sources']['ql4_'+k]=list(v)
new=[]; rejected=[]
def norm(s):return re.sub(r'[^\w]','',unicodedata.normalize('NFKC',s))
def add(ids,l,typ,src,prompt,opts,why,hint,model=None):
 ids=ids.split(','); l=int(l); keys=[s for s in src.split(',') if s!='internal'];assert all(t in ent for t in ids)
 matches=max(((difflib.SequenceMatcher(None,norm(prompt),norm(q['prompt'])).ratio(),q['id']) for q in b['questions']),default=(0,''))
 if matches[0]>=.80:rejected.append({'prompt':prompt,'similar_id':matches[1],'ratio':round(matches[0],3)});return
 opts=[x for x in opts if x]; assert len(set(opts))==len(opts) and len(opts)==(2 if typ=='true_false' else 4),(prompt,opts)
 sourceids=list(dict.fromkeys(['internal_'+ent[t]['src'] for t in ids]+['ql4_'+k for k in keys]));assert all(s in b['sources'] for s in sourceids)
 q={'id':f'QL4-{len(new)+1:04d}','level':l,'type':typ,'topics':ids,'primary_topic':ids[0],'prompt':prompt,'options':[{'id':str(i),'text':v} for i,v in enumerate(opts)],'answer':['0','1'] if typ=='multi' else ['0'],'explanation':why,'hint':hint,'sources':sourceids,'dictionary_ids':sorted({d for t in ids for d in dmap[t]}),'review':'editorial_candidate','origin':'QL004','basis':{'external_reference_links':['ql4_'+k for k in keys],'note':'外部資料の該当記載または内蔵教材に基づく編集候補。架空の資料読解を含む。専門監修前。'}}
 if model:q['model']=model
 b['questions'].append(q);new.append(q)
for line in (p/'authoring/ql004-questions.tsv').read_text().splitlines():
 if not line or line.startswith('#'):continue
 ids,l,t,s,q,a,x,y,z,w,h=line.split('|');add(ids,l,t,s,q,[a,x,y,z],w,h)
# Preserve original PBR assets, make separate decimated untextured preview meshes.
ad=p/'assets-ql004';ad.mkdir(exist_ok=True); shutil.copy2(base/'brain-coral-specimen.glb',ad/'brain-coral-specimen.glb');shutil.copy2(base/'dead_tree_trunk_1k.gltf.zip',ad/'dead_tree_trunk_1k.gltf.zip');logdir=ad/'dead_tree_trunk';logdir.mkdir(exist_ok=True)
with zipfile.ZipFile(ad/'dead_tree_trunk_1k.gltf.zip') as z:
 assert all(not Path(n).is_absolute() and '..' not in Path(n).parts for n in z.namelist()); z.extractall(logdir)
def getmesh(fn):
 s=trimesh.load(fn,force='scene',process=False);m=s.to_geometry();v=np.asarray(m.vertices,dtype=float);f=np.asarray(m.faces,dtype=np.int64);return v,f
def simplify(v,f,target):
 pp=vtk.vtkPoints();pp.SetData(numpy_to_vtk(v,deep=True)); cc=vtk.vtkCellArray();cc.SetCells(len(f),numpy_to_vtkIdTypeArray(np.column_stack([np.full(len(f),3),f]).ravel(),deep=True));pd=vtk.vtkPolyData();pd.SetPoints(pp);pd.SetPolys(cc);clean=vtk.vtkCleanPolyData();clean.SetInputData(pd);clean.Update();dec=vtk.vtkQuadricDecimation();dec.SetInputConnection(clean.GetOutputPort());dec.SetTargetReduction(max(0,1-target/len(f)));dec.Update();m=dec.GetOutput();v=vtk_to_numpy(m.GetPoints().GetData());f=vtk_to_numpy(m.GetPolys().GetData()).reshape(-1,4)[:,1:];return v,f
asset_audit=[]
for mid,fn,orig,source in [('coral_scan',ad/'brain-coral-specimen.glb',ad/'brain-coral-specimen.glb','coralasset'),('log_scan',logdir/'dead_tree_trunk_1k.gltf',ad/'dead_tree_trunk_1k.gltf.zip','logasset')]:
 v,f=getmesh(fn);tri=len(f);v,f=simplify(v,f,6000);v=(v-(v.max(axis=0)+v.min(axis=0))/2)/max(np.ptp(v,axis=0));m={'vertices':np.round(v,5).tolist(),'faces':f.tolist(),'triangles':len(f),'source_path':str(orig.relative_to(p)),'sha256':hashlib.sha256(orig.read_bytes()).hexdigest(),'license':'CC0 on source page; supplied file provenance not independently hash-matched to download','note':'実物スキャン由来の観察形状。簡略化・単色描画。種・安全性の断定不可。','source_triangles':tri};b['models'][mid]=m;asset_audit.append({k:v for k,v in m.items() if k not in ['vertices','faces']}|{'id':mid,'bytes':orig.stat().st_size,'source_url':refs[source][1]})
# Avoid duplicated unpacked PBR files; original archive includes all textures.
shutil.rmtree(logdir)
visual=[
('coral_scan','star',1,'single','coralasset','このサンゴ標本模型を回転すると、全体の形はどれに近い？',['丸みを帯びた塊','細長い一本の枝','薄い一枚の板','左右に伸びる一対のひれ'],'この標本は塊状で、表面に凹凸がある。サンゴ礁の環境を学ぶ形状資料。','正面と横から見た輪郭を比べる。'),
('coral_scan','firecoral',3,'evidence','coralasset','サンゴの標本模型をミレポラサンゴの教材と一緒に使うとき、表示に必要な情報は？',['標本模型と対象生物が別であること','模型がミレポラサンゴそのものだという表示','全サンゴの形が同一だという表示','模型の色だけで毒性が分かるという表示'],'この素材は一般の塊状サンゴ標本として扱う。ミレポラサンゴを再現するモデルではない。','標本と学習対象を区別する。'),
('log_scan','mush2',1,'single','logasset','倒木の実物由来模型で見られる、木の表面の特徴は？',['樹皮の凹凸と割れた木質の面','滑らかな人工タイルの格子','水面の波紋','均一な金属板'],'風化した樹皮と木質を表す形状である。','端と側面の両方を回して観察する。'),
('log_scan','jp_pleurocybella',3,'evidence','logasset,pleuro','倒木標本をスギヒラタケの発生環境の教材に用いる場合、表示する必要がある制約は？',['この木の樹種は模型だけでは確定していない','標本の樹種は必ずスギである','モデルにキノコがないので発生しない','模型の縮尺から実物の発生時期を決定できる'],'倒木の形状は環境の理解に役立つが、樹種や実際の発生条件は別資料で確認する。','形状と樹種の証拠を分ける。'),
('log_scan','jp_hypholoma',4,'evidence','logasset','架空の研究で倒木表面のうち日陰面と日向面の菌類の観察数を比較する。回転可能な標本のどの情報を別途記録するべき？',['実地での方位・照度と観察面積','模型の表示画面の明るさだけ','模型の保存ファイル名だけ','模型の回転ボタンを押した回数'],'モデル座標は現地の日照条件を示さない。実地の観察条件が別途必要。','回転した模型と実際の環境の違いを考える。'),
('coral_scan','star',4,'evidence','coralasset','同じサンゴ標本を異なる角度から2枚撮った画像を、独立した2個体の観察として扱ってよい？',['同じ標本IDに紐付け、別視点として扱う','撮影角度が違えば2個体とする','同じ形なら別標本も1個体にまとめる','撮影回数を生息密度とする'],'視点を変えても個体数は増えない。標本IDで重複計数を防ぐ。','観察回数と観察した個体数を区別する。')]
for mid,tid,l,typ,src,q,o,w,h in visual:add(tid,l,typ,src,q,o,w,h,mid)
# Preserve old IDs. Group broadly repeated beginner classification questions to avoid repetitive sessions.
for q in new:
 if q['level']==1 and q['type']=='single' and q['answer']==['0']:
  a=q['options'][0]['text'];group={'菌類':'basics_fungi','キノコ':'basics_fungi','毒キノコ':'basics_fungi','高等植物':'basics_plant','有毒植物':'basics_plant','有毒な植物':'basics_plant','有毒な高等植物':'basics_plant','魚類':'basics_fish','魚':'basics_fish','刺胞動物':'basics_cnidaria','巻貝':'basics_gastropod'}.get(a)
  if group:q['concept_group']=group
# Current-source D27C habitat crosswalk; not a claim of independent verification.
audit=json.loads((p/'authoring/d27c-habitat-audit.json').read_text());assert len(audit['habitats'])==76 and set(audit['habitats'])<=set(cat)
for pr in profiles:
 tid=pr['id']; qs=[q for q in new if tid in q['topics']]; r=sorted({k for q in qs for k in q['basis']['external_reference_links'] if k not in ['ql4_logasset','ql4_coralasset']});pr.update({'ql004_question_ids':[q['id'] for q in qs],'ql004_reference_ids':r,'ql004_fact_notes':[q['explanation'] for q in qs if q['basis']['external_reference_links']],'d27c_habitat':audit['habitats'].get(tid),'d27c_class':'wild' if tid in audit['habitats'] else 'exhibit','ql004_status':'public_reference_attached' if r else 'internal_or_prior_only'})
(p/'topic-research-100.json').write_text(json.dumps(profiles,ensure_ascii=False,indent=2));(p/'asset-audit-ql004.json').write_text(json.dumps(asset_audit,ensure_ascii=False,indent=2));(p/'near-duplicate-rejections-ql004.json').write_text(json.dumps(rejected,ensure_ascii=False,indent=2));b['version']='QL004';(p/'quiz-bank.json').write_text(json.dumps(b,ensure_ascii=False,separators=(',',':')))
counts=collections.Counter(q['primary_topic'] for q in b['questions']); levels=collections.Counter(q['level'] for q in b['questions']); old_missing={x['id'] for x in profiles if x['status']!='new_reference_attached'};now={x['id'] for x in profiles if x['ql004_reference_ids']};stats={'questions':len(b['questions']),'new':len(new),'levels':dict(levels),'types':dict(collections.Counter(q['type'] for q in b['questions'])),'models':len(b['models']),'model_questions':sum('model' in q for q in b['questions']),'remaining':1200-len(b['questions']),'prior_uncovered_public_ref':len(old_missing),'new_ref_in_prior_uncovered':len(old_missing&now),'remaining_public_ref':sorted(old_missing-now),'new_reference_topics':len(now),'beginner_primary_covered':len({q['primary_topic'] for q in b['questions'] if q['level']==1}),'rejected':len(rejected),'source_urls_in_new':len({b['sources'][s][1] for q in new for s in q['sources'] if s.startswith('ql4_')})};(p/'coverage.json').write_text(json.dumps(stats,ensure_ascii=False,indent=2));print(stats)
with (p/'curriculum-coverage.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f);w.writerow(['ID','教材','主対象問題数','初級','中級','上級','博士級','12問まで不足','QL004公的参照','D27C区分']);
 for t in profiles:
  qs=[q for q in b['questions'] if q['primary_topic']==t['id']];w.writerow([t['id'],t['name'],len(qs),*[sum(q['level']==i for q in qs) for i in range(1,5)],max(0,12-len(qs)),len(t['ql004_reference_ids']),t['d27c_class']])
