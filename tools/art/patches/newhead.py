import sys
root = sys.argv[1]
def patch(path, pairs):
    s = open(root + path, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:70]); s = s.replace(a, b)
    open(root + path, 'w', encoding='utf8').write(s)
patch('/src/js/characters/draw-body.js', [
    ("let POSEX=0,POSEY=0;", "let POSEX=0,POSEY=0;\nlet HEAD_AT=null; // where the full-size head goes (characters/head-art.js); set by paintChar, used by HY.make"),
    ("  const X=front||back?15:16+hx,Y=4+hy,ey=Y+7,my=Y+13;\n",
     "  const X=front||back?15:16+hx,Y=4+hy,ey=Y+7,my=Y+13;\n  const NH=!!(st&&st.newHead)&&!zm;HEAD_AT=NH?{X:X+(MIR?-POSEX:POSEX),Y:Y+POSEY,mir:MIR,front,side,back}:null;\n  if(!NH){ // living people get the full-size head instead of everything down to the headwear\n"),
    ("  // ---------------- lantern\n", "  }\n  // ---------------- lantern\n"),
])
patch('/src/js/characters/draw-finish.js', [
    ("paintChar(L,d,f===3?0:f,ZX,{...st,noFace:human});if(f===3)breathShift();\n  const A=FACE_A,dy=f===3?-1:0;",
     "paintChar(L,d,f===3?0:f,ZX,{...st,noFace:human,newHead:human});if(f===3)breathShift();\n  const A=FACE_A,dy=f===3?-1:0,NHD=human?HEAD_AT:null;"),
    ("  if(human&&A&&!A.back){const F=A.FC,",
     """  if(NHD){ // ---- full-size head: stamped after the relight so its own shading stays exactly as drawn
    const v=NHD.side?HEAD_ART.side:NHD.back?HEAD_ART.back:HEAD_ART.front,hairOn=L.hair!=='bald'&&L.hair!=='buzz',hv=v.hair.fluffy;
    const s0=hx2(SKINS[L.skin]||SKINS[1]),h0=hx2(L.hairC||'#3a2a1c'),e0=hx2(L.eyes||'#3e5a7a'),stub=L.sex!=='f'&&(L.facial==='stubble'||L.facial==='beard');
    const sk3=mixc(sc(s0,.88),[150,96,84],.08),C={K:[26,18,14],5:mixc(s0,[255,238,212],.32),4:s0,3:sk3,2:mixc(sc(s0,.7),[120,70,70],.1),1:mixc(sc(s0,.51),[90,50,60],.1),
      B:mixc(sc(h0,.5),[30,24,22],.4),L:[30,22,20],W:mixc([214,204,186],s0,.15),I:e0,P:[22,18,18],M:mixc(sc(s0,.42),[96,40,40],.4),
      a:sc(h0,.52),b:sc(h0,.8),c:mixc(h0,[255,250,240],.12),e:mixc(h0,[255,250,240],.34)};C.t=stub?mixc(sk3,mixc(h0,[120,116,110],.5),.28):sk3;
    const x0=NHD.X*2-(NHD.side?10:5),y0=(NHD.Y+dy)*2-2,cut=(NHD.Y+dy+16)*2;
    for(let r=0;r<HEAD_ART.H;r++)for(let q=0;q<HEAD_ART.W;q++){let ch=v.skull[r][q];if(hairOn&&hv[r][q]!=='.')ch=hv[r][q];if(ch==='.')continue;
      let x=x0+q;const y=y0+r;if(NHD.mir)x=W2-1-x;if(x<0||y<0||x>=W2||y>=H2)continue;const o=(y*W2+x)*4;if(y>=cut&&U8[o+3])continue; // below the jaw the collar and scarf stay in front
      const c=C[ch];U8[o]=c[0];U8[o+1]=c[1];U8[o+2]=c[2];U8[o+3]=255}}
  else if(human&&A&&!A.back){const F=A.FC,"""),
])
s = open(root + '/src/load-order.txt').read(); assert s.count('characters/draw-body.js\n') == 1
open(root + '/src/load-order.txt', 'w').write(s.replace('characters/draw-body.js\n', 'characters/draw-body.js\ncharacters/head-art.js\n'))
