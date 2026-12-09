from pathlib import Path
import sys

def apply(s,code):
 def rep(a,b):
  nonlocal s
  assert s.count(a)==1, a[:100]
  s=s.replace(a,b,1)
 rep('let prevRender=-1000;function render(t)',code+'\nlet prevRender=-1000;function render(t)')
 rep('scenery9(zone,t);coastalDetailD23(zone,t);museumDetailD23(zone);','scenery9(zone,t);coastalDetailD23(zone,t);museumDetailD23(zone);extraD23C(zone,t);')
 rep('float caustic=pow(max(0.,1.-abs(c1*c2)),7.)*.16*max(0.,n.y)*waterD;', 'float caustic=pow(max(0.,1.-min(abs(c1),abs(c2))),8.)*.15*max(0.,n.y)*waterD*(1.-smoothstep(6.,19.,dist));')
 return s
if __name__=='__main__':
 a,b=map(Path,sys.argv[1:]);b.write_text(apply(a.read_text(),Path(__file__).with_name('scenery.js').read_text()))
