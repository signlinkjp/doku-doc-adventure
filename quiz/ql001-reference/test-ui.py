from pathlib import Path
import json
from playwright.sync_api import sync_playwright
p=Path(__file__).parent;bank=json.loads((p/'quiz-bank.json').read_text()); lookup={q['prompt']:q for q in bank['questions']}; seen=set(); types=set();checks=0
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox']); page=b.new_page(viewport={'width':390,'height':844});errs=[];page.on('pageerror',lambda e:errs.append(str(e)));page.evaluate("Object.defineProperty(window,'localStorage',{value:{d:{},getItem(k){return this.d[k]??null},setItem(k,v){this.d[k]=v},removeItem(k){delete this.d[k]}}})");page.set_content((p/'quiz-preview.html').read_text());
 for l in range(1,5):
  for run in range(2):
   page.locator('.level').nth(l-1).click()
   for i in range(10):
    prompt=page.locator('#quizLab h2').inner_text();q=lookup[prompt];assert q['level']==l;seen.add(q['id']);types.add(q['type']);
    assert page.get_by_role('button',name='回答を確定').is_disabled()
    if q['type']=='match':
     for j,a in enumerate(q['answer']):page.locator('.pair select').nth(j).select_option(a)
    else:
     for a in q['answer']:page.locator(f'button[data-id="{a}"]').click()
    page.get_by_role('button',name='回答を確定').click();assert page.locator('#quizLab h2').inner_text()=='正解！';assert page.locator('#quizLab a').count()==len(q['sources']);page.get_by_role('button',name='次の問題').click();checks+=1
   assert page.locator('#quizLab h2').inner_text()=='学習結果';page.get_by_role('button',name='難易度選択へ').click()
 assert len(seen)==48 and len(types)==8 and not errs
 page.set_content((p/'quiz-preview.html').read_text());assert all('12/12' in x for x in page.locator('.level').all_inner_texts());print(f'PASS {checks} UI answers, {len(seen)} unique questions, {len(types)} types, all 4 levels, source links, mock storage mastery restoration, no JS errors')
 # wrong answer and hint on new clean history
 page.evaluate('localStorage.removeItem("doku.quiz.lab.QL001")');page.set_content((p/'quiz-preview.html').read_text());page.locator('.level').first.click();q=lookup[page.locator('#quizLab h2').inner_text()];page.get_by_role('button',name='ヒント').click();assert page.get_by_text(q['hint'],exact=True).count()==1;wrong=next(o['id'] for o in q['options'] if o['id'] not in q['answer']);page.locator(f'button[data-id="{wrong}"]').click();page.get_by_role('button',name='回答を確定').click();assert page.locator('#quizLab h2').inner_text()=='解説を読もう';print('PASS hint and incorrect answer feedback');b.close()
