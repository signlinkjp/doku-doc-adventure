#!/usr/bin/env python3
"""No.015-D28-F: integrate the selected CC0 models (2 LODs, alpha cutout, batched draws).

Idempotent: every anchor must appear exactly once and the module is injected once.
    python3 apply_d28f.py [release-root]
"""
import pathlib
import shutil
import sys

HERE = pathlib.Path(__file__).parent
REL = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else 'releases/no015-d27-c')
WEB = REL / 'japan' / 'web'

RENDER = [
    # 1. fragment shader: alpha cutout for foliage / leaf cards (0 = off, opaque path untouched)
    ("uniform float scan4,landLight4,alpha7;",
     "uniform float scan4,landLight4,alpha7,alphaCut;"),
    ("if(scan4>.5){base=pow(texture2D(albedo4,UV4).rgb,vec3(2.2));",
     "if(scan4>.5){vec4 tx4=texture2D(albedo4,UV4);if(alphaCut>.01&&tx4.a<alphaCut)discard;base=pow(tx4.rgb,vec3(2.2));"),
    # 2. uniform registration + default
    ("'terrainReady21','forestReady22','mossColor22','leafNR22','mossNR22'])loc[n]=gl.getUniformLocation(prog,n);",
     "'terrainReady21','forestReady22','mossColor22','leafNR22','mossNR22','alphaCut'])loc[n]=gl.getUniformLocation(prog,n);"),
    ("gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.alpha7,1);",
     "gl.uniform1f(loc.scan4,0);gl.uniform1f(loc.alpha7,1);gl.uniform1f(loc.alphaCut,0);"),
    # 2b. the scan sweep must not preload the D28-F models: residency is managed by d28fCap()
    ("function d26InitScans(){scanNames015D4=Object.keys(scanData015D4).filter(n=>!n.startsWith('wild-')).sort();initScans015D4(scanNames015D4)}",
     "function d26InitScans(){scanNames015D4=Object.keys(scanData015D4).filter(n=>!n.startsWith('wild-')&&!n.startsWith('d28f-')).sort();initScans015D4(scanNames015D4)}"),
    # 3. data bridge: the D28-F payload joins the same scan registry as the D27-C props
    ("props27c:v=>{Object.assign(scanData015D4,v);bound=null},",
     "props27c:v=>{Object.assign(scanData015D4,v);bound=null},\n"
     " models28f:v=>{Object.assign(scanData015D4,Object.fromEntries(Object.entries(v).map(([k,d])=>['d28f-'+k,d])));bound=null},"),
    # 4. per-frame counters
    ("for(const k of Object.keys(assetDraws8))delete assetDraws8[k];",
     "if(typeof sceneReset28F==='function')sceneReset28F();for(const k of Object.keys(assetDraws8))delete assetDraws8[k];"),
    # 5. draw pass: after the D27-C props so models sit on the same ground
    ("logsD27C(zone,t);understory27C(zone,t);waterD27C(zone,t);propsDetail27C(zone,t);",
     "logsD27C(zone,t);understory27C(zone,t);waterD27C(zone,t);propsDetail27C(zone,t);modelsD28F(zone,t);"),
]

INJECT_ANCHOR = "if(!d26Busy&&d26Pending.length&&!document.hidden)d26Next()},900)});"


def patch(path, edits):
    text = path.read_text(encoding='utf-8')
    for old, new in edits:
        n = text.count(old)
        assert n == 1, (path.name, n, old[:90])
        text = text.replace(old, new)
    path.write_text(text, encoding='utf-8')


def inject():
    src = (HERE / 'models-d28f.js').read_text(encoding='utf-8')
    p = WEB / 'app/render.js'
    text = p.read_text(encoding='utf-8')
    if 'No.015-D28-F' in text:
        return
    assert text.count(INJECT_ANCHOR) == 1
    p.write_text(text.replace(INJECT_ANCHOR, INJECT_ANCHOR + '\n\n' + src), encoding='utf-8')


def main():
    payload = HERE / 'models28f.js'
    (WEB / 'data').mkdir(parents=True, exist_ok=True)
    shutil.copy2(payload, WEB / 'data' / 'models28f.js')
    patch(WEB / 'app/render.js', RENDER)
    inject()
    # Keep the POT-only mipmap policy when rebuilding from pre-D28-F source.
    patch(WEB / 'app/render.js', [('if(name.startsWith("island-i-")){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);', 'if(name.startsWith("island-i-")||d28fMipEligible28G(name,img.width,img.height)){gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);}else gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);')])
    # D28-H shader changes must accompany the updated module.
    patch(WEB / 'app/render.js', [["else if(wildMotion6>4.5){","else if(wildMotion6>4.5&&wildMotion6<5.5){"],["uniform float scan4,landLight4,alpha7,alphaCut;","uniform float scan4,landLight4,alpha7,alphaCut,leafAlphaH;"],["float r4=forestR22,m4=metallic,ao4=1.;","float r4=forestR22,m4=metallic,ao4=1.,texAlphaH=1.;"],["vec4 tx4=texture2D(albedo4,UV4);if(alphaCut","vec4 tx4=texture2D(albedo4,UV4);texAlphaH=tx4.a;if(leafAlphaH>1.5&&tx4.a<.015)discard;if(alphaCut"],["bool leafIC=scan4>1.5&&surfaceD>1.5&&surfaceD<2.5;","bool leafIC=(scan4>1.5&&surfaceD>1.5&&surfaceD<2.5)||leafAlphaH>.5;"],["shade4=.49+.51*smoothstep(-.52,.58,q);","float qh=sin(world.x*1.9+world.z*.67+timeD*.12)*sin(world.z*2.1-world.x*.73);shade4=.46+.54*smoothstep(-.58,.60,q*.82+qh*.18);"],["float caustic=pow(max(0.,1.-min(abs(c1),abs(c2))),8.)*.15*max(0.,n.y)*waterD","float c3=sin(world.x*1.9-world.z*3.2+timeD*.48);float caustic=pow(max(0.,1.-min(abs(c1),abs(c2))),8.)*(.16+.07*pow(abs(c3),3.))*max(0.,n.y)*waterD"],["float outAlpha7=alpha7<.99?clamp(alpha7+edge7*.30,0.,.92):1.;","float outAlpha7=leafAlphaH>1.5?texAlphaH*alpha7:(alpha7<.99?clamp(alpha7+edge7*.30,0.,.92):1.);"],["if(alpha7<.99)srgb=mix","if(alpha7<.99&&leafAlphaH<1.5)srgb=mix"],["'forestReady22','mossColor22','leafNR22','mossNR22','alphaCut'])","'forestReady22','mossColor22','leafNR22','mossNR22','alphaCut','leafAlphaH'])"],["gl.uniform1f(loc.alphaCut,0);for(let i=1;i<=3;i++)","gl.uniform1f(loc.alphaCut,0);gl.uniform1f(loc.leafAlphaH,0);for(let i=1;i<=3;i++)"]])
    for name in ['app/render.js', 'data/models28f.js']:
        (REL / 'development' / 'web' / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(WEB / name, REL / 'development' / 'web' / name)
    ios = REL / 'japan' / 'ios' / 'DokuDoc' / 'Web'
    for name in ['app/render.js', 'data/models28f.js']:
        shutil.copy2(WEB / name, ios / name)
    print('applied; render.js', (WEB / 'app' / 'render.js').stat().st_size,
          'payload', (WEB / 'data' / 'models28f.js').stat().st_size)


main()
