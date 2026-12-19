import sys
root = sys.argv[1]
def patch(path, pairs):
    s = open(root + path, encoding='utf8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (path, s.count(a), a[:70]); s = s.replace(a, b)
    open(root + path, 'w', encoding='utf8').write(s)
patch('/src/js/characters/draw-body.js', [
    ("let HEAD_AT=null;", "let CLEAN_ART=false; // true while painting in the new style: no speckle, so the finish can shade in clean bands\nlet HEAD_AT=null;"),
    ("if(w>8)sp(x0+w-2,y,1,1,r.D);if(tex)for(", "if(w>8)sp(x0+w-2,y,1,1,r.D);if(tex&&!CLEAN_ART)for("),
    ("  scx.clearRect(0,0,CW,CH);MIR=d===2;POSEX=0;POSEY=0;\n", "  scx.clearRect(0,0,CW,CH);MIR=d===2;POSEX=0;POSEY=0;CLEAN_ART=!!(st&&st.newHead);\n"),
    ("  if(!poncho){for(let k=0;k<7;k++){const y=30+Math.floor(rr()*14)", "  if(!poncho&&!CLEAN_ART){for(let k=0;k<7;k++){const y=30+Math.floor(rr()*14)"),
])
patch('/src/js/characters/draw-finish.js', [
    ("    if(y<44)k+=.02;else if(y>110)k-=.04;\n    U8[o]=U8[o]*k;U8[o+1]=U8[o+1]*k;U8[o+2]=U8[o+2]*k*.985}",
     "    if(y<44)k+=.02;else if(y>110)k-=.04;\n"
     "    if(CLEAN_ART){ // new style: four flat bands, no dither; shade leans cool and light leans warm, as on the heads\n"
     "      const k0=.76+.46*((nx*LV[0]+ny*LV[1]+nz*LV[2])/l)-(1-hv)*.08,q=k0<.68?.6:k0<.84?.8:k0<1.03?1:1.14;\n"
     "      U8[o]=U8[o]*q*(q<1?.97:1.02);U8[o+1]=U8[o+1]*q;U8[o+2]=U8[o+2]*q*(q<1?1.04:.96);continue}\n"
     "    U8[o]=U8[o]*k;U8[o+1]=U8[o+1]*k;U8[o+2]=U8[o+2]*k*.985}"),
])
