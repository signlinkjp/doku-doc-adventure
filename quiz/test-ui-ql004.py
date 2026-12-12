from pathlib import Path
import json,math
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;bank=json.loads((p/'quiz-bank.json').read_text()); lookup={q['prompt']:q for q in bank['questions']}; seen=set();types=set();models=set();answers=0
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']);page=b.new_page(viewport={'width':390,'height':844});errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.evaluate("Object.defineProperty(window,'localStorage',{value:{d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v}}})")
 page.set_content((p/'quiz-preview.html').read_text());
 for l in range(1,5):
  total=sum(q['level']==l for q in bank['questions'])
  for run in range(total):
   page.locator('.level').nth(l-1).evaluate('(el)=>el.click()')
   for i in range(10):
    if page.locator('#quizLab h2').inner_text()=='学習結果':break
    prompt=page.locator('#quizLab h2').inner_text();q=lookup[prompt];assert q['level']==l;seen.add(q['id']);types.add(q['type']);assert page.get_by_role('button',name='回答を確定').is_disabled()
    if q.get('model'):
     canvas=page.locator('.observation canvas');assert canvas.count()==1; before=canvas.evaluate('c=>c.toDataURL()');page.get_by_role('button',name='右回転',exact=True).evaluate('(e)=>e.click()');after=canvas.evaluate('c=>c.toDataURL()');assert before!=after; models.add(q['model'])
    page.evaluate('q=>{if(q.type==="match"){document.querySelectorAll(".pair select").forEach((s,i)=>{s.value=q.answer[i];s.dispatchEvent(new Event("change"))})}else q.answer.forEach(a=>document.querySelector(`button[data-id="${a}"]`).click());}',q)
    assert not page.get_by_role('button',name='回答を確定').is_disabled();page.get_by_role('button',name='回答を確定').evaluate('(e)=>e.click()');assert page.locator('#quizLab h2').inner_text()=='正解！';assert page.locator('#quizLab a').count()==len(q['sources']);
    if q['dictionary_ids']: assert page.locator('details').count()==1
    page.get_by_role('button',name='次の問題').evaluate('(e)=>e.click()');answers+=1
   assert page.locator('#quizLab h2').inner_text()=='学習結果';page.get_by_role('button',name='難易度選択へ').evaluate('(e)=>e.click()')
   if sum(1 for x in seen if next(q for q in bank['questions'] if q['id']==x)['level']==l)==total:break
  print('PASS level',l,'all',total,'questions seen',flush=True)
 assert len(seen)==len(bank['questions']) and len(models)==len(bank['models']) and len(types)==8 and not errs, (len(seen),models,types,errs)
 page.get_by_role('button',name='毒成分・作用辞典（50項目）').click();assert page.locator('.lex-card').count()==50;page.get_by_role('searchbox').fill('テトロドトキシン');assert page.locator('.lex-card').count()==1;page.get_by_role('button',name='難易度選択へ').click();print('PASS dictionary 50 entries + search + answer links',flush=True)
 page.locator('#quizLab select').select_option('star');assert any('/0' not in s for s in page.locator('.level').all_inner_texts());page.locator('#quizLab select').select_option('');page.get_by_text('3D観察問題だけ',exact=True).click();assert all(not page.locator('.level').nth(i).is_disabled() for i in range(4));page.get_by_text('3D観察問題だけ',exact=True).click();print('PASS topic and 3D filters',flush=True)
 page.set_content((p/'quiz-preview.html').read_text());assert all(f'{sum(q["level"]==l for q in bank["questions"])}/{sum(q["level"]==l for q in bank["questions"])}' in page.locator('.level').nth(l-1).inner_text() for l in range(1,5));print('PASS mock storage restore and all mastered',flush=True)
 print('PASS',answers,'answer operations;',len(seen),'unique;',len(types),'types;',len(models),'rotating 3D meshes; no JS errors',flush=True);b.close()
