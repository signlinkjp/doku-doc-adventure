from pathlib import Path
import sys,hashlib
BASE={'64c376ee920395a999dc389ec020a84ee82a68a5ba52110eb5c559e732bdba05','d438f39194fbe72d089bdaeda0f00dd318698ef464708eb1942cc40d9c077c01'}
def apply(s,code):
 def rep(a,b):
  nonlocal s
  assert s.count(a)==1, (a[:100],s.count(a))
  s=s.replace(a,b,1)
 assert hashlib.sha256(s.encode()).hexdigest() in BASE,'wrong D23-C base'
 rep('let prevRender=-1000;function render(t)',code+'\nlet prevRender=-1000;function render(t)')
 rep("if(!enabled)return;const q=S.quality||'auto',interval=soft?", "if(!enabled||document.hidden)return;const q=S.quality||'auto';if(budgetStateD23D.mode!==q||budgetStateD23D.zone!==S.zone){scaleD21=adaptD23D(q,S.zone,0,0);samplesD21.length=0;}const interval=soft?")
 rep("(q==='low'?1000/30:q==='high'?0:1000/45);if(t-prevRender<interval)return;", "(q==='high'?0:1000/30);if(t-prevRender<interval-(interval?0.8:0))return;")
 rep("d=Math.min(q==='low'?1:q==='high'?2:scaleD21,devicePixelRatio||1),w=Math.round(r.width*d),h=Math.round(r.height*d)","d=pixelRatioD23D(q,r.width,r.height,devicePixelRatio,scaleD21),w=Math.floor(r.width*d),h=Math.floor(r.height*d)")
 rep('autoD21(q,zone,perf8.frameGap,perf8.lastMs);record9(t)','scaleD21=adaptD23D(q,zone,perf8.frameGap,perf8.lastMs);record9(t)')
 rep('const vs=[[],[],[]],ox=ix*8,oz=iz*8;','const vs=[[],[],[]],ox=ix*8,oz=iz*8,nearEntriesD23D=fieldEntriesD18(zone).filter(e=>e.x>=ox-1.2&&e.x<=ox+9.2&&e.z>=oz-1.2&&e.z<=oz+9.2);')
 rep('fieldEntriesD18(zone).some(e=>Math.hypot(wx-e.x,wz-e.z)<1.2)','nearEntriesD23D.some(e=>Math.hypot(wx-e.x,wz-e.z)<1.2)')
 rep("const groups=[[],[],[],[]];for(const [i,z0,z1] of [[0,-45,-12],[1,-12,-4],[2,-4,.08]])", "const groups=Array.from({length:7},()=>[]);for(const [i,z0,z1] of [[0,-45,-22],[1,-22,-12],[2,-12,-7],[3,-7,-4],[4,-4,-2],[5,-2,.08]])")
 rep('ribbonD23C(groups[3],x,x+len,z,z+.04,.012,.014,.045)','ribbonD23C(groups[6],x,x+len,z,z+.04,.012,.014,.045)')
 rep("for(let i=0;i<3;i++)mesh(openSeaD23C[i],0,0,0,1,1,1,['#237a9c','#389fb6','#63c1cb'][i]);mesh(openSeaD23C[3]", "for(let i=0;i<6;i++)mesh(openSeaD23C[i],0,0,0,1,1,1,['#237a9c','#2b87a5','#379ab2','#45aabf','#54b8c7','#63c1cb'][i]);mesh(openSeaD23C[6]")
 return s
if __name__=='__main__':
 a,b=map(Path,sys.argv[1:]);b.write_text(apply(a.read_text(),Path(__file__).with_name('quality.js').read_text()))
