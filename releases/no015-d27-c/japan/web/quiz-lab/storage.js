/* D28-A: quiz-only persistence. Never replace window.localStorage. */
(function(root){
  'use strict';
  if(root.DokuQuizStorage && root.DokuQuizStorage.store) return;
  const PREFIX='doku.quiz.lab.', MAX_VALUE=256*1024, MAX_TOTAL=512*1024, MAX_KEYS=8;
  const bytes=s=>new TextEncoder().encode(s).length;
  const allowed=k=>typeof k==='string' && k.startsWith(PREFIX) && Array.from(k).length<=64;
  const valid=v=>{try{const o=JSON.parse(v);return typeof v==='string'&&bytes(v)<=MAX_VALUE&&o!==null&&typeof o==='object'&&!Array.isArray(o)}catch{return false}};
  const bridge=()=>{try{return root.webkit?.messageHandlers?.dokuQuizSave||null}catch{return null}};
  let local=null;
  try{const s=root.localStorage; if(s){const k='doku.quiz.probe';const old=s.getItem(k);s.setItem(k,'1');if(s.getItem(k)==='1')local=s;if(old===null)s.removeItem(k);else s.setItem(k,old)}}catch{}
  const mode=bridge()?'native':local?'local':'memory';
  const items=new Map();
  const payload=m=>JSON.stringify({version:1,items:Object.fromEntries(m)});
  const fits=m=>m.size<=MAX_KEYS&&bytes(payload(m))<=MAX_TOTAL;
  const snap=root.__dokuQuizNative;
  if(mode==='native'&&snap?.version===1&&snap.items&&typeof snap.items==='object'&&!Array.isArray(snap.items)){
    const candidate=new Map(Object.entries(snap.items));
    if([...candidate].every(([k,v])=>allowed(k)&&valid(v))&&fits(candidate))for(const [k,v] of candidate)items.set(k,v);
  }
  let posted=0,lastError='',dirty=false,pending=0;
  function push(){
    if(mode!=='native'||!dirty)return false;
    try{const h=bridge();if(!h)throw Error('native bridge unavailable');h.postMessage(payload(items));posted++;pending++;dirty=false;return true}
    catch(e){lastError=String(e);dirty=true;return false}
  }
  if(mode==='native')root.dokuQuizSaveResult=ok=>{pending=Math.max(0,pending-1);if(!ok){lastError='native write failed';dirty=true}else if(!pending&&!dirty){lastError=''}};
  const store={
    getItem(k){if(!allowed(k))return null;if(mode!=='local'&&items.has(k))return items.get(k);try{const v=local?.getItem(k)??null;return valid(v)?v:null}catch{return null}},
    setItem(k,v){if(!allowed(k)||!valid(v))throw Error('invalid quiz key or value');
      if(mode==='local'){try{local.setItem(k,v);lastError='';return}catch(e){lastError=String(e);throw e}}
      const next=new Map(items);next.set(k,v);if(!fits(next))throw Error('quiz storage limit');items.set(k,v);
      if(mode==='native'){dirty=true;push()}
    }
  };
  root.DokuQuizStorage={mode,store,flush:push,keys:()=>[...items.keys()],posts:()=>posted,error:()=>lastError,status:()=>({mode,dirty,pending,error:lastError})};
  if(mode==='native'){
    root.addEventListener('pagehide',push);
    root.document?.addEventListener('visibilitychange',()=>{if(root.document.hidden)push()});
  }
})(typeof globalThis==='undefined'?this:globalThis);
