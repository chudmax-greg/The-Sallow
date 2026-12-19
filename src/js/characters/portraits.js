// ---------- portrait: shoulders-up bust painted from the same look, worn down by injury ----------
const PW=68,PH=80;
const portC=document.createElement('canvas');portC.width=PW;portC.height=PH;const portX=portC.getContext('2d');
const PORT=(()=>{
const rgb=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
const mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const cl=(v,a,b)=>v<a?a:v>b?b:v;
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
const dth=(x,y)=>BAYER[(y&3)*4+(x&3)];
const SH=[34,20,30],WARM=[255,232,196];
// 7-step ramp, 0 = deepest shadow, 6 = highlight. Shadows drift purple-brown, highlights warm.
function ramp(hex,sat=1){const b=rgb(hex),o=[];for(const t of [-.82,-.62,-.42,-.2,0,.15,.3]){
  if(t<0){const c=mx(b,SH,-t*.7);o.push(c.map(v=>v*(1+t*.55)))}else o.push(mx(b,WARM,t*.75))}
  if(sat!==1)for(const c of o){const g=(c[0]+c[1]+c[2])/3;for(let i=0;i<3;i++)c[i]=g+(c[i]-g)*sat}return o}
// value noise for grime / cloth
function vnoise(seed){const r=seeded(seed),G=[];for(let i=0;i<20*24;i++)G.push(r());
  const g=(i,j)=>G[((j%24+24)%24)*20+((i%20+20)%20)];
  return(x,y,s)=>{const fx=x/s,fy=y/s,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,a=g(i,j),b=g(i+1,j),c=g(i,j+1),d=g(i+1,j+1),uu=u*u*(3-2*u),vv=v*v*(3-2*v);return a+(b-a)*uu+(c-a)*vv+(a-b-c+d)*uu*vv}}
const hsh=(a,b)=>{let h=Math.imul(a*374761393+b*668265263,1274126177);h^=h>>>13;return((h>>>0)%1000)/1000};

let D,M,LUM,MSK,FACE,rnd,LT,CLIPY=-1,LAYER=0,LY,LAST=null;
const put=(x,y,c,a=1)=>{x|=0;y|=0;if(x<0||y<0||x>=PW||y>=PH)return;if(LAYER>=0)LY[y*PW+x]=LAYER;const i=(y*PW+x)*4;if(a>=1){D[i]=c[0];D[i+1]=c[1];D[i+2]=c[2]}else{D[i]+=(c[0]-D[i])*a;D[i+1]+=(c[1]-D[i+1])*a;D[i+2]+=(c[2]-D[i+2])*a}M[y*PW+x]=1};
const get=(x,y)=>{const i=(y*PW+x)*4;return[D[i],D[i+1],D[i+2]]};
const shade=(x,y,k)=>{if(x<0||y<0||x>=PW||y>=PH)return;const i=(y*PW+x)*4;D[i]*=k;D[i+1]*=k;D[i+2]*=k};
// light from upper left, a little in front
const LV=(()=>{const v=[-.72,-.46,.52],l=Math.hypot(...v);return v.map(a=>a/l)})();
const lit=(nx,ny,nz)=>{const l=Math.hypot(nx,ny,nz)||1;return Math.max(0,((nx*LV[0]+ny*LV[1]+nz*LV[2])/l+.28)/1.28)};
function line(x0,y0,x1,y1,c,a=1){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0)))||1;for(let i=0;i<=n;i++)put(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),c,a)}
// shaded mass from a mask function; lumF gives base light, tex adds strands or weave
function mass(x0,y0,x1,y1,inside,lumF,R,tex){for(let y=Math.max(0,y0|0,CLIPY);y<=Math.min(PH-1,y1);y++)for(let x=Math.max(0,x0|0);x<=Math.min(PW-1,x1);x++){if(!inside(x,y))continue;
  let l=lumF(x,y)+(tex?tex(x,y):0);const k=cl(Math.floor(l*6.6+dth(x,y)*.6),0,6);put(x,y,R[k])}}

function paint(L,S){
  const seed=(L.seed||1)>>>0;rnd=seeded(seed^0x51ed27);const R1=()=>rnd();
  const img=portX.createImageData(PW,PH);D=img.data;M=new Uint8Array(PW*PH);FACE=new Uint8Array(PW*PH);LY=new Uint8Array(PW*PH);LAYER=0;const PF=!!S.paint;
  const inj=cl(S.inj||0,0,1),fem=L.sex==='f',gaunt=L.build!=='sturdy',old=L.age==='old',young=L.age==='young';
  const F=faceOf(L,seed),noise=vnoise(seed),noise2=vnoise(seed^99);
  const side=(seed>>3)&1?1:-1; // which side wounds favour
  // ---- background: black-brown with a low lantern glow
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const d=Math.hypot((x-20)/52,(y-62)/62),v=cl(1-d,0,1);const c=mx([9,7,7],[46,32,22],v*v*.9);const g=dth(x,y)*5;const i=(y*PW+x)*4;D[i]=c[0]+g;D[i+1]=c[1]+g;D[i+2]=c[2]+g;D[i+3]=255}
  // ---- head geometry
  const SHP={oval:[15,15.3,12.2,6.5,0],round:[16,16.6,14.6,8.5,-2],square:[15.2,15.6,15,10,0],long:[14,14.2,12,6,4],narrow:[13,13.4,10.6,5.2,1]}[F.shape]||[15,15.3,12.2,6.5,0];
  let [hw0,hwC,hwJ,hwK,dl]=SHP;if(fem){hwJ-=1;hwK-=.6;hw0-=.3}if(!gaunt){hw0+=.6;hwC+=.9;hwJ+=1.2;hwK+=.6}else{hwJ-=.4}
  const cx=34,yT=11,yB=28,yE=32+(young?1:0),yN=yE+9+(dl>2?1:0),yM=yN+5+(dl>2?1:0),yC=yM+7+(dl>0?Math.round(dl/2):dl<0?-1:0);
  const hw=y=>{if(y<yT)return 0;if(y<yT+9){const t=(y-yT+.5)/9;return hw0*Math.sqrt(Math.max(0,1-(1-t)*(1-t)))}
    if(y<yE+5){const t=(y-yT-9)/(yE+5-yT-9);return hw0+(hwC-hw0)*t}
    if(y<yM){const t=(y-yE-5)/(yM-yE-5);return hwC+(hwJ-hwC)*(t*t*.6+t*.4)}
    if(y<=yC){const t=(y-yM)/(yC-yM+.01);return hwJ+(hwK-hwJ)*t*t-(t>.75?(t-.75)*hwK*1.8:0)}return 0};
  const sy0=yC+(gaunt?10:8);
  const inHead=(x,y)=>Math.abs(x+.5-cx)<=hw(y);
  const ex=7+(F.sp||0),eyL=[cx-ex,yE],eyR=[cx+ex-1,yE];
  // ---- palettes
  let skinHex=SKINS[L.skin|0]||SKINS[1];const pale=cl((inj-.45)*.55,0,.32)+(S.dead?.35:0);
  let skinC=mx(rgb(skinHex),[176,170,150],pale);if(old)skinC=mx(skinC,[170,150,130],.12);
  const SK=ramp('#'+skinC.map(v=>Math.round(cl(v,0,255)).toString(16).padStart(2,'0')).join(''),1-pale*.6);
  const hairHex=L.hairC||'#3a2a1c',HR=ramp(hairHex),HRo=old?ramp(mixHex(hairHex,'#8a8a82',.45)):HR;
  const topR=ramp(L.topC||'#6a4a30',.92),shirtR=ramp(L.shirtC||'#8a7a62',.9),headR=ramp(L.headC||'#2e2218',.92);
  const BL=[[46,6,6],[84,12,10],[118,22,18],[150,44,36]];
  // ---- hat / hood decide hair visibility and face shadow
  const hat=L.head||'none',brim=hat==='widebrim'?yB-3:hat==='fedora'?yB-4:hat==='flatcap'?yB-4:hat==='bowler'?yB-6:null;
  const hood=hat==='hood',wrap=hat==='facewrap';
  const hair=L.hair||'short',longH=hair==='long',bald=hair==='bald';
  const hairClip=hat==='widebrim'||hat==='fedora'?brim+2:hat==='bowler'||hat==='flatcap'?brim+1:hat==='beanie'?yB-3:-1;
  LAYER=1;
  // ======== BACK LAYER: long hair, ponytail, braid start, hood back
  const hairLum=(x,y)=>{const nx=(x+.5-cx)/(hw0+4),ny=(y-(yT+12))/22;return .08+.95*lit(nx*1.1,ny*.8-.15,Math.sqrt(Math.max(.05,1-nx*nx)))};
  const strands=(x,y)=>{const a=Math.atan2(y-(yT+4),x+.5-cx);return(hsh(Math.floor(a*34+(y>yE?x*.05:0)),7)-.5)*.32+(hsh(x,y)-.5)*.06};
  if(hood){LAYER=4;mass(2,0,66,PH-1,(x,y)=>{const t=(y-1)/(PH-1);const w=20+t*12+(y>sy0-4?(y-sy0+4)*.9:0);return y>=1&&Math.abs(x+.5-cx)<=w},(x,y)=>.1+.7*lit((x+.5-cx)/32,(y-36)/56-.2,.7),headR,(x,y)=>(noise(x,y,6)-.5)*.18)}
  CLIPY=hairClip;
  if(!hood&&!bald&&(longH||hair==='ponytail'||hair==='braid')){
    if(longH)mass(cx-hw0-7,yT-1,cx+hw0+7,PH-1,(x,y)=>{const dx=Math.abs(x+.5-cx);if(y<yE)return dx<=hw(y)+3.5||y<yT+6&&dx<hw0+2;const w=hw0+4+Math.min(3,(y-yE)*.12)-(y>sy0+4?(y-sy0-4)*.9:0);return dx<=w&&y<=sy0+12-((x*7)%5)*.6},hairLum,HR,strands);
    if(hair==='ponytail'){const px=cx+side*15;mass(px-6,yE-4,px+6,PH-1,(x,y)=>{const t=(y-(yE-4))/40,w=4.5-t*2.2+Math.sin(t*6)*.6;return Math.abs(x+.5-(px+side*t*3))<=w},hairLum,HRo,strands)}
  }
  CLIPY=-1;
  LAYER=2;
  // ======== NECK
  const nw=gaunt?(fem?6.5:7.5):(fem?7.5:9.5);
  mass(cx-nw-1,yN,cx+nw+1,PH-1,(x,y)=>Math.abs(x+.5-cx)<=nw+(y>66?(y-66)*.5:0),(x,y)=>{const nx=(x+.5-cx)/(nw+2);let l=.12+.62*lit(nx,0,Math.sqrt(Math.max(0,1-nx*nx)));
    for(let k=1;k<=6;k++)if(inHead(x,y-k)){l-=.42*(1-k/7);break}
    if(gaunt&&Math.abs(Math.abs(x+.5-cx)-3.5)<.8&&y>yC)l+=.08;if(!fem&&Math.abs(x+.5-cx)<1.6&&Math.abs(y-(yC+5))<1.4)l+=.12;return l-pale*.1},SK);
  LAYER=3;
  // ======== SHOULDERS / CLOTHES
  const top=L.top||'shirt';
  const shY=x=>{const d=Math.abs(x+.5-cx)-nw;return d<0?sy0-2:sy0-2+Math.pow(d/(34-nw),.75)*(gaunt?8:5.5)};
  const bodyLum=(x,y)=>{const nx=(x+.5-cx)/34,ny=(y-shY(x))/12;return .06+.86*lit(nx*1.3,-.5+cl(ny,0,1)*.5,.7)};
  const fold=(x,y)=>((noise2(x*1.2,y*.35,5)-.5)*.42+(noise(x,y,3)-.5)*.1)*(PF?.45:1);
  const body=(R,ex2)=>mass(0,sy0-4,PW-1,PH-1,(x,y)=>y>=shY(x)&&(!ex2||ex2(x,y)),bodyLum,R,fold);
  const vee=(depth,wTop,x,y)=>{const t=(y-(sy0-3))/depth;return t>=0&&t<=1&&Math.abs(x+.5-cx)<=wTop*(1-t)};
  const skinLum=(x,y)=>.1+.75*lit((x+.5-cx)/28,(y-sy0-8)/40,.7);
  if(top==='tank'||top==='dress'){mass(0,sy0-4,PW-1,PH-1,(x,y)=>y>=shY(x),(x,y)=>skinLum(x,y)+(gaunt&&Math.abs(y-(sy0+3+Math.abs(x-cx)*.12))<.7&&Math.abs(x-cx)>4&&Math.abs(x-cx)<17?.14:0)+(gaunt&&Math.abs(y-(sy0+4.5+Math.abs(x-cx)*.12))<.7&&Math.abs(x-cx)>4&&Math.abs(x-cx)<17?-.16:0),SK);
    if(top==='tank'){for(const s of [-1,1])mass(0,sy0-4,PW-1,PH-1,(x,y)=>y>=shY(x)&&Math.abs(x+.5-(cx+s*(nw+8)+s*(y-sy0)*.15))<=1.6,bodyLum,topR);mass(0,sy0+10,PW-1,PH-1,(x,y)=>y>=sy0+12-Math.cos((x-cx)/14)*3&&Math.abs(x-cx)<24,bodyLum,topR,fold)}
    else{mass(0,sy0-4,PW-1,PH-1,(x,y)=>y>=shY(x)&&(Math.abs(x+.5-cx)>20||y>=sy0+10+Math.cos((x-cx)/10)*-4),bodyLum,topR,fold)}}
  else{
    const inner=top==='vest'||top==='overalls'||top==='duster'||top==='greatcoat'||top==='jacket'||top==='scrap'||top==='cardigan';
    if(inner){body(shirtR);// shirt under, with a collar point
      for(const s of [-1,1])mass(cx-14,sy0-5,cx+14,sy0+5,(x,y)=>{const dx=(x+.5-cx)*s;return dx>0&&dx<nw+3&&y>=sy0-4+dx*.2&&y<=sy0-1+dx*.65},(x,y)=>.55+(s<0?.1:-.1),shirtR)}
    if(top==='duster'||top==='greatcoat'||top==='jacket'||top==='scrap'||top==='vest'||top==='cardigan'){
      const dv=top==='vest'?26:top==='jacket'?18:top==='scrap'?16:top==='cardigan'?22:30,wv=top==='greatcoat'?7:top==='jacket'?9:top==='cardigan'?8:12;
      body(topR,(x,y)=>top==='vest'?!(vee(dv,wv,x,y))&&(Math.abs(x+.5-cx)<21||y>sy0+4):!vee(dv,wv,x,y));
      // lapels: a lit edge and a shadowed fold
      for(const s of [-1,1]){for(let y=sy0-3;y<Math.min(PH,sy0-3+dv);y++){const t=(y-(sy0-3))/dv,xe=cx+s*wv*(1-t);put(xe+(s>0?0:-1),y,topR[s<0?6:2]);put(xe+s*2,y,topR[1]);if(top!=='vest'&&top!=='jacket'){const lx2=xe+s*(5+t*4);put(lx2,y,topR[s<0?5:1])}}}
      if(top==='greatcoat'){for(const s of [-1,1])mass(0,46,PW-1,sy0+2,(x,y)=>{const dx=(x+.5-cx)*s;return dx>nw-1&&dx<nw+6&&y>yC-4+(dx-nw)*.4&&y<sy0+2},(x,y)=>.3+(s<0?.3:0)+(hsh(x,y)-.5)*.1,topR);for(const by of [sy0+8,sy0+15])for(const s of [-1,1]){put(cx+s*6,by,[40,32,24]);put(cx+s*6,by-1,[150,130,90])}}
      if(top==='duster'){for(const s of [-1,1])mass(0,52,PW-1,sy0+1,(x,y)=>{const dx=(x+.5-cx)*s;return dx>nw-.5&&dx<nw+4&&y>yC+1+(dx-nw)*.7},(x,y)=>.35+(s<0?.25:-.05),topR)}
      if(top==='jacket'){for(let y=sy0+4;y<PH;y++)put(cx,y,topR[1]);for(const y of [sy0+8,sy0+13,sy0+18])put(cx+1,y,[184,168,128])}
      if(top==='cardigan'){for(let y=sy0+dv-3;y<PH;y++)put(cx,y,topR[1]);for(const y of [sy0+dv,sy0+dv+5,sy0+dv+10]){put(cx,y,[200,184,144]);put(cx+1,y,[150,134,100])}for(let y=sy0;y<PH;y+=2)for(let x=0;x<PW;x+=2)if(y>shY(x)+2&&Math.abs(x-cx)>wv*(1-(y-sy0+3)/dv)+2)shade(x,y,.93)}
      if(top==='vest')for(const by of [sy0+10,sy0+15,sy0+20])put(cx+wv*(1-(by-sy0+3)/dv)+2,by,[150,130,90]);
      if(top==='scrap'){const MET=ramp('#6a6a66');mass(0,sy0-6,PW-1,sy0+12,(x,y)=>{const dx=(x+.5-(cx-side*24));return Math.hypot(dx/11,(y-(sy0+2))/7)<1&&y>=shY(x)-2},(x,y)=>.2+.75*lit(-(x-(cx-side*24))/11,(y-sy0)/8-.4,.6)+(hsh(x,y)-.5)*.12,MET);
        for(let k=0;k<6;k++){const px2=cx-side*(18+k*2.5),py=sy0+8+(k%2);put(px2,py,[30,24,20])}for(let y=sy0+6;y<PH;y+=3){put(cx+side*16,y,[150,120,80]);put(cx+side*17,y+1,[40,30,20])}}}
    else if(top==='overalls'){mass(0,sy0+8,PW-1,PH-1,(x,y)=>Math.abs(x+.5-cx)<13&&y>=sy0+10,bodyLum,topR,fold);for(const s of [-1,1]){mass(0,sy0-2,PW-1,PH-1,(x,y)=>y>=shY(x)&&y<sy0+11&&Math.abs(x+.5-(cx+s*(nw+5)-s*(y-sy0)*.12))<=2.2,bodyLum,topR);put(cx+s*10,sy0+10,[200,180,120]);put(cx+s*10,sy0+9,[120,100,60])}}
    else if(top==='cloak'||top==='poncho'){body(topR);for(let k=0;k<5;k++){const x0=cx+(k-2)*12+side*3;for(let y=sy0+2;y<PH;y++)put(x0+(y-sy0)*.15*(k-2),y,topR[2],.55)}
      if(top==='cloak'){const cy2=sy0;mass(cx-3,cy2-3,cx+3,cy2+3,(x,y)=>Math.hypot(x+.5-cx,y+.5-cy2)<2.8,(x,y)=>.3+.7*lit(-(x-cx),-(y-cy2),2),ramp('#a08050'))}
      else for(let x=0;x<PW;x++)for(const yy of [sy0+12,sy0+15])if(x%3)put(x,yy,topR[x%2?1:5],.6)}
    else if(top==='hoodie'){body(topR)}
    else if(top==='sweater'){body(topR,null);mass(0,sy0-5,PW-1,sy0+2,(x,y)=>{const dx=Math.abs(x+.5-cx);return dx<nw+3&&y>=sy0-4+((dx/(nw+3))**2)*2&&y<=sy0+1},(x,y)=>.4+((x&1)?.12:-.08),topR);for(let y=sy0+2;y<PH;y++)for(let x=0;x<PW;x+=3)if(y>=shY(x))shade(x,y,.88)}
    else{body(topR);// plain shirt: collar points and buttons
      for(const s of [-1,1])mass(0,sy0-4,PW-1,sy0+7,(x,y)=>{const dx=(x+.5-cx)*s;return dx>0&&dx<nw+3&&y>=sy0-4+dx*.15&&y<=sy0+2+dx*.4&&dx>(y-sy0)*.6},(x,y)=>.6+(s<0?.15:-.15),topR);for(let y=sy0+6;y<PH;y+=5){put(cx,y,topR[1]);put(cx,y-1,topR[5])}
      // braces: two leather straps over the shoulders, brass clips
      if(top==='suspenders'){const BRc=ramp('#3a2618');for(const s of [-1,1])mass(0,sy0-4,PW-1,PH-1,(x,y)=>y>=shY(x)&&Math.abs(x+.5-(cx+s*(nw+6)-s*(y-sy0)*.08))<=1.6,(x,y)=>.25+.6*lit(-s*.4,0,.8),BRc)}}}
  if(L.bandolier){const BR=ramp('#4a3020');for(let y=sy0-2;y<PH;y++){const x0=cx-side*(27-(y-sy0)*1.25);for(let k=-2;k<=2;k++)put(x0+k,y,BR[k<0?4:k>1?1:3]);if(y%4===0){put(x0-1,y-1,[150,30,24]);put(x0,y-1,[170,40,30]);put(x0+1,y-1,[110,20,16]);put(x0,y-2,[200,170,100])}}}
  // WWI-style round identity discs on a cord
  if((L.gear||[]).includes('dogtags')&&!L.scarf){for(let y=sy0-3;y<sy0+12;y++){put(cx-5+(y-sy0+3)*.33,y,[96,80,56]);put(cx+5-(y-sy0+3)*.33,y,[80,66,46])}for(const [ox,oy,col] of [[-1,14,'#9a7a4a'],[2,16,'#8a8a7a']])mass(cx+ox-3,sy0+oy-3,cx+ox+3,sy0+oy+3,(x,y)=>Math.hypot(x+.5-cx-ox,y+.5-sy0-oy)<2.5,(x,y)=>.35+.5*lit(-(x-cx-ox),-(y-sy0-oy),1.5),ramp(col))}
  LAYER=2;
  // ======== HEAD SKIN with sculpted light
  const g=(x,y,cx2,cy2,rx,ry)=>Math.exp(-(((x-cx2)/rx)**2+((y-cy2)/ry)**2));
  const tired=.28+(gaunt?.14:0)+(old?.1:0)+inj*.35;
  const faceLum=(x,y)=>{const w=hw(y),nx=(x+.5-cx)/w,yc=(yT+yC)/2,v=(y-yc)/((yC-yT)/2);
    let ny=v*.55+(y>yM?(y-yM)/(yC-yM+1)*.6:0)+(y<yT+6?-.4:0);let l=.1+.92*lit(nx*1.15,ny,Math.sqrt(Math.max(.02,1-nx*nx)));
    for(const [ex2,ey2] of [eyL,eyR]){l-=tired*1.1*g(x,y,ex2+.5,ey2+.3,4.6,3.4);l+=.11*g(x,y,ex2+.5,yB-1.5,5,1.6)}
    for(const s of [-1,1]){l+=.1*g(x,y,cx+s*10,yE+6,3,2.2);l-=(gaunt?.3:.08)*g(x,y,cx+s*10,yE+11,2.6,3.5);if(gaunt)l-=.12*g(x,y,cx+s*13.5,yB-1,2,4)}
    // nose ridge: lit on the left, shadow on the right, dark beneath
    const crk=F.nose==='crooked'?(y-yE)/9:0,nX=cx-.5+crk;
    if(y>yE-1&&y<yN){l+=.22*g(x,y,nX-1,y,.9,9);l-=.26*g(x,y,nX+2.2,y,1.1,9)}
    l-=.36*g(x,y,cx,yN+1.2,3.2,1);l-=.2*g(x,y,cx,yM+2.8,3,1)+.08*g(x,y,cx,yM-2,5,1);
    l+=.1*g(x,y,cx-1.5,yC-3,3,1.8);
    if(brim!==null)l-=.42*cl((brim+8-y)/9,0,1);if(hood)l-=.25*cl(Math.abs(nx)-.4,0,1)*2;
    return l-pale*.08};
  const ears=!longH&&!hood&&hat!=='beanie'&&hair!=='bun'||hair==='bun';
  if(ears&&!hood){for(const s of [-1,1]){const ex0=cx+s*(hw(yE+3)+(F.bigEars?1.6:.8)),ey0=yE+5.5;mass(ex0-4,yE-1,ex0+4,yN+3,(x,y)=>Math.hypot((x+.5-ex0)/(F.bigEars?3.1:2.4),(y+.5-ey0)/(F.bigEars?6:5.2))<1,(x,y)=>{let l=.18+.6*lit(s*.8,(y-ey0)/6,.6)-(Math.abs(x+.5-ex0+s*.4)<.9&&Math.abs(y-ey0)<3?.25:0);if(brim!==null)l-=.25;return l},SK)}}
  mass(cx-hw0-2,yT,cx+hw0+2,yC+1,inHead,faceLum,SK);
  for(let y=yT;y<=yC;y++)for(let x=0;x<PW;x++)if(inHead(x,y))FACE[y*PW+x]=1;
  LAYER=6;
  // ---- wrinkles, gaunt lines, age
  if(PF){}else if(old){for(const s of [-1,1]){line(cx+s*3.5,yN-1,cx+s*6.5,yM+1,SK[2],.8);line(cx+s*(ex+4),yE-1,cx+s*(ex+6),yE-2,SK[2],.7);line(cx+s*(ex+4),yE+1,cx+s*(ex+6),yE+2,SK[2],.7)}
    for(const yy of [yB-6,yB-9])for(let x=cx-8;x<=cx+8;x++)if(hsh(x,yy)>.2)put(x,yy+Math.round(((x-cx)/8)**2),SK[3],.8);for(let x=cx-4;x<cx+5;x++)put(x,yC+4,SK[2],.5)}
  else if(gaunt&&!young)for(const s of [-1,1])line(cx+s*3.5,yN,cx+s*5.5,yM,SK[3],.6);
  // ---- eyes
  const EYE={normal:[[-1,-2,2],[0,-3,3],[1,-2,2]],narrow:[[-1,-1,1],[0,-3,3]],wide:[[-2,-1,1],[-1,-3,3],[0,-3,3],[1,-2,2]],droopy:[[-1,-2,1],[0,-3,2],[1,-1,3]],hooded:[[0,-3,3],[1,-2,2]]}[F.eyes]||[[-1,-2,2],[0,-3,3],[1,-2,2]];
  const irisC=rgb(L.eyes||'#3e5a7a'),IR=ramp(L.eyes||'#3e5a7a'),scl=mx([206,196,176],SK[3],.28),LID=mx(SK[0],[16,10,8],.6);
  const patchSide=side,swellSide=-side;
  const eyeSc=(L.marks||[]).includes('eyescar');
  const drawEye=(ex2,ey2,s)=>{const isPatch=L.eyewear==='patch'&&s===patchSide;if(isPatch)return;
    let rows=EYE.map(r=>[r[0],s>0?-r[2]:r[1],s>0?-r[1]:r[2]]);
    const swollen=s===swellSide?inj>.8?2:inj>.6?1:0:0;
    if(swollen){const PU=[[96,40,62],[70,30,50],[120,60,74]];for(let y=-4;y<=4;y++)for(let x=-5;x<=5;x++){const d=Math.hypot(x/5.4,y/4.2);if(d<1)put(ex2+x,ey2+y,PU[d<.5?2:d<.8?0:1],.55*(1-d)+.25)}
      if(swollen===2){line(ex2-3,ey2+1,ex2+3,ey2+1,LID);line(ex2-2,ey2,ex2+2,ey2,mx(SK[4],[150,80,90],.4));return}rows=[[0,-2,2],[1,-1,1]]}
    const milky=eyeSc&&s===1,dead=S.dead;
    const gaze=s*(0)+(inj>.6?0:0);const ic=[ex2+.5+gaze,ey2+.2];
    for(const [dy,a,b] of rows)for(let x=a;x<=b;x++){const X=ex2+x,Y=ey2+dy;const d=Math.hypot(X+.5-ic[0],Y+.5-ic[1]);
      let c=x===a||x===b?mx(scl,SK[1],.45):scl;if(dy===rows[0][0])c=mx(c,SK[1],.35);
      if(d<2.1&&!dead){c=d<.75?(milky?[170,170,160]:[12,10,10]):milky?mx(irisC,[190,190,180],.7):(d>1.5?IR[1]:(Y<ic[1]?IR[3]:IR[4]))}
      if(dead&&d<2)c=mx(irisC,[150,150,140],.6);
      put(X,Y,c);FACE[Y*PW+X]=1}
    if(!dead&&!milky)put(Math.round(ic[0]-1),Math.round(ic[1]-1),[240,232,214]);
    const t=rows[0][0]-1,a0=rows[0][1],b0=rows[0][2];for(let x=a0-1;x<=b0+1;x++)put(ex2+x,ey2+t+(x<a0||x>b0?1:0),LID);
    if(F.eyes==='hooded'||old)for(let x=a0-1;x<=b0+1;x++)put(ex2+x,ey2+t-1,SK[2]);
    if(fem){put(ex2+(s>0?a0-2:b0+2),ey2+t,LID);put(ex2+(s>0?a0-2:b0+2),ey2+t-1,LID,.6)}
    const lb=rows[rows.length-1][0]+1;for(let x=rows[rows.length-1][1];x<=rows[rows.length-1][2];x++)put(ex2+x,ey2+lb,SK[2],.7);
    if(tired>.35)for(let x=-2;x<=2;x++)put(ex2+x,ey2+lb+2,SK[2],cl(tired-.25,0,.7))};
  if(!PF){drawEye(eyL[0],eyL[1],-1);drawEye(eyR[0],eyR[1],1)}
  // ---- brows
  const BRW={flat:[[0,0,0,0,0,0,0,1],2],arched:[[1,0,-1,-1,-1,0,0,1],2],angled:[[1,1,0,0,-1,-1,-1,0],2],heavy:[[0,0,0,0,0,0,1,1],3],thin:[[1,0,-1,-1,-1,-1,0,1],1]}[F.brows]||[[0,0,0,0,0,0,0,1],2];
  const BRc=bald?ramp(mixHex(hairHex,'#2a2018',.5)):old?ramp(mixHex(hairHex,'#9a9890',.4)):HR;
  if(!PF)for(const s of [-1,1])for(let i=0;i<8;i++){const x=cx+s*(2+i)-(s>0?1:0),furrow=inj>.45&&i<3?(3-i)*.6*cl((inj-.45)*3,0,1):0;let y=yB+BRW[0][i]+Math.round(furrow);
    let th2=Math.max(1,BRW[1]-(fem?1:0)-(i>5?1:0));if(eyeSc&&s===1&&i>2&&i<5)continue;
    for(let k=0;k<th2;k++)put(x,y+k,BRc[k===0?3:k===1?1:0]);if(hsh(x,y)>.6)put(x,y-1,BRc[2],.6)}
  // ---- nose details
  if(!PF){const crk=F.nose==='crooked'?1:0,nb=F.nose==='broad'?3.5:F.nose==='small'?2:2.6,ty=yN+(F.nose==='long'?1:0)-1;
    put(cx-1+crk,ty-1,SK[6]);put(cx-2+crk,ty-1,SK[5],.6);
    for(const s of [-1,1]){put(cx+s*nb-(s>0?1:0)+crk,yN,mx(SK[0],[20,10,8],.5));put(cx+s*(nb+1)-(s>0?1:0)+crk,yN-1,SK[s<0?3:1])}
    put(cx+crk,yN+1,SK[1]);put(cx-1+crk,yN+1,SK[2]);
    if(F.nose==='hooked'){put(cx-1,yE+4,SK[6]);put(cx,yE+3,SK[5]);put(cx,ty+1,SK[1])}if(F.nose==='broad')for(const s of [-1,1])put(cx+s*(nb+1)-(s>0?1:0),yN,SK[1])}
  // ---- mouth
  const mw={thin:4,wide:5.5,full:4.5,frown:4,smirk:4}[F.mouth]||4;const grit=inj>.74&&!S.dead;
  const LP=mx(SK[3],[130,62,58],fem?.3:.12),LPd=mx(SK[1],[60,24,22],.35);
  if(!PF)for(let x=Math.round(cx-mw);x<=Math.round(cx+mw)-1;x++){const t=(x+.5-cx)/mw;let yo=0;if(F.mouth==='frown')yo=Math.abs(t)>.7?1:0;if(F.mouth==='smirk')yo=t>.6?-1:0;if(inj>.55&&Math.abs(t)>.75)yo=1;
    if(grit&&Math.abs(t)<.85){put(x,yM+yo,[200,190,164]);put(x,yM+yo+1,(x&1)?[160,148,120]:[60,30,24]);put(x,yM+yo-1,LPd)}
    else put(x,yM+yo,Math.abs(t)>.8?mx(LPd,SK[2],.5):LPd);
    if(Math.abs(t)<.8){put(x,yM+yo-1-(grit?1:0),LP,.7);if(F.mouth==='full'||fem)put(x,yM+yo-2-(grit?1:0),LP,.35);if(Math.abs(t)<.6)put(x,yM+yo+1+(grit?1:0),mx(LP,SK[4],.6),.55)}}if(F.cleft&&!PF)put(cx,yC-2,SK[2]);
  LAYER=1;
  // ---- facial hair
  const fac=fem?'none':L.facial||'none';
  if(fac==='beard')mass(cx-hwC-1,yE+4,cx+hwC+1,yC+5,(x,y)=>{const dx=Math.abs(x+.5-cx),w=hw(Math.min(y,yC));if(y>yC)return dx<hwK+2-(y-yC)*1.2;if(dx>w+.8)return false;if(y<yE+6)return dx>w-2.5;if(y<yN+1)return dx>w-4-(y-yE-6)*.6;return!(Math.abs(y-yM)<2.2&&dx<mw-.3)},(x,y)=>faceLum(x,Math.min(y,yC))*.75+.12,HRo,(x,y)=>(hsh(x,Math.floor(y/3)+x*7)-.5)*.32);
  if(fac==='beard'||fac==='mustache')mass(cx-mw-2,yN,cx+mw+2,yM+2,(x,y)=>{const dx=Math.abs(x+.5-cx);return y>=yN+1+(dx<1?1:0)&&y<=yM-1+(dx>mw-1?2:0)&&dx<mw+1.5},(x,y)=>.35+.4*lit(-(x-cx)/6,-.2,.8),HRo,(x,y)=>(hsh(x,9)-.5)*.3);
  if(fac==='stubble'&&!PF){for(let y=yE+6;y<=yC+1;y++)for(let x=0;x<PW;x++){if(!inHead(x,y))continue;const dx=Math.abs(x+.5-cx),w=hw(y);const zone=y>yN?(!(Math.abs(y-yM)<1.5&&dx<mw)):dx>w-3.5;if(zone&&hsh(x,y)<.3)put(x,y,mx(HR[1],SK[2],.5),.6)}}
  LAYER=2;
  // ---- marks
  const marks=L.marks||[];
  if(marks.includes('scar')){const s=-side;line(cx+s*12,yE+4,cx+s*7,yN+3,mx(SK[4],[210,160,150],.3),.75);line(cx+s*12+s*-1,yE+5,cx+s*7-s,yN+4,SK[2],.4)}
  if(eyeSc){line(cx+ex,yB-5,cx+ex+1,yE+7,mx(SK[4],[200,150,140],.35),.8);line(cx+ex+1,yB-5,cx+ex+2,yE+7,SK[2],.5)}
  if(marks.includes('burn')){const bx=cx+side*9,by=yN+1;for(let y=by-7;y<by+9;y++)for(let x=bx-7;x<bx+7;x++){if(!inHead(x,y))continue;const n=noise(x*1.3,y*1.3,3)+(1-Math.hypot((x-bx)/7,(y-by)/8))*.6;if(n>.9){const c=n>1.25?[214,150,136]:n>1.05?[168,92,76]:[110,52,42];put(x,y,mx(c,get(x,y),.25))}}}
  if(marks.includes('freckles'))for(let i=0;i<22;i++){const x=Math.round(cx+(R1()-.5)*20),y=Math.round(yE+3+R1()*6-Math.abs(x-cx)*.1);if(inHead(x,y))put(x,y,mx(SK[2],[120,70,40],.3),.8)}
  if(marks.includes('bruise')){const bx=cx-side*8,by=yC-3;for(let y=by-4;y<=by+4;y++)for(let x=bx-5;x<=bx+5;x++){const d=Math.hypot((x-bx)/5,(y-by)/4);if(d<1&&inHead(x,y))put(x,y,d<.5?[90,50,80]:[130,120,60],.4*(1-d)+.12)}}
  if(marks.includes('stitches')){const s=side,x0=cx+s*4,y0=yB-7;line(x0,y0,x0+s*6,y0+3,[60,30,30]);for(let k=0;k<4;k++){const px2=x0+s*k*1.6,py=y0+k*.6;put(px2,py-1,[40,24,20]);put(px2,py+1,[40,24,20])}}
  if(F.mole){const x=Math.round(cx-14+F.mole[0]*2.4),y=Math.round(yE+(F.mole[1]-8)*2.6);if(inHead(x,y)){put(x,y,[60,36,26]);put(x+1,y,[80,50,36],.6)}}
  LAYER=5;
  // ======== INJURY (deterministic so it builds up rather than shuffling)
  const ir=seeded(seed^0xbadd1e),I=()=>ir();
  const drip=(x,y,len,w=1)=>{let xx=x,dx=(I()-.5)*.25;for(let k=0;k<len;k++){xx+=dx+(I()-.5)*.35;const yy=y+k,ww=w*(1-k/len*.5);
      put(xx,yy,BL[2],.9);if(ww>.9)put(xx+1,yy,BL[1],.9);put(xx+(ww>.9?2:1),yy,BL[0],.55);if(k%4===1)put(xx,yy,BL[3],.7)}
    put(xx,y+len,BL[1]);put(xx+1,y+len,BL[0]);put(xx,y+len+1,BL[0],.7)};
  const smear=(bx,by,rx,ry,a)=>{for(let y=Math.floor(by-ry);y<=by+ry;y++)for(let x=Math.floor(bx-rx);x<=bx+rx;x++){const d=Math.hypot((x-bx)/rx,(y-by)/ry)+(noise(x*2,y*2,3)-.5)*.7;if(d<1&&M[y*PW+x])put(x,y,d<.4?BL[1]:d<.7?BL[2]:BL[0],a*(1.1-d))}};
  const scratch=(x,y,l,a)=>{for(let k=0;k<l;k++){const X=x+Math.cos(a)*k,Y=y+Math.sin(a)*k;put(X,Y,k===0||k===l-1?BL[1]:BL[3],.85);if(k%2)put(X+1,Y,BL[1],.45)}};
  const bruise=(bx,by,rx,ry,a)=>{for(let y=Math.floor(by-ry);y<=by+ry;y++)for(let x=Math.floor(bx-rx);x<=bx+rx;x++){const d=Math.hypot((x-bx)/rx,(y-by)/ry);if(d<1&&FACE[y*PW+x])put(x,y,d<.45?[80,36,60]:d<.75?[110,60,80]:[130,124,70],a*(1-d*.7))}};
  const sc=[[cx-side*10,yE+6,6,.5],[cx+side*5,yB-5,4,2.6],[cx-side*3,yC-2,4,-.4],[cx+side*11,yN,5,1.1]];
  if(inj>.12)scratch(...sc[0]);if(inj>.38){scratch(...sc[1]);scratch(...sc[2])}if(inj>.62)scratch(...sc[3]);
  if(inj>.2)bruise(eyL[0]+(swellSide>0?2*ex-1:0),yE+3,4.5,2.6,cl(.2+(inj-.2)*1.4,0,.7));
  if(inj>.5)bruise(cx-side*9,yM+1,4,3.5,cl((inj-.5)*1.5,0,.55));
  // brow cut with a trickle that lengthens as it gets worse
  const cutX=cx+side*(ex+1),cutY=yB-2;
  if(inj>.32){line(cutX-2,cutY,cutX+2,cutY-1,BL[1]);put(cutX,cutY,[30,4,4]);if(!(S.band>=1)){drip(cutX+side,cutY+1,Math.round(3+inj*11),inj>.55?2:1);if(inj>.5)smear(cutX,cutY,3,2,.6)}}
  if(inj>.44){put(cx+side*2,yM-1,BL[2]);put(cx+side*2,yM,BL[1]);if(inj>.6)drip(cx+side*2,yM+1,Math.round(2+inj*6))}
  if(inj>.5){const nx2=cx+(F.nose==='crooked'?1:0)-2;drip(nx2,yN+1,Math.round(2+(inj-.5)*14),1)}
  if(inj>.68){smear(cx+side*7,yB-7,6,3.5,cl((inj-.66)*3,0,.9));for(let k=0;k<3;k++){const hx=cx+side*(3+k*4),hy=yB-6+hsh(k,seed)*2;if(k<2||inj>.82)drip(hx,hy,Math.round(5+(inj-.68)*34*(.5+hsh(k,3))),k===0?2:1)}}
  if(inj>.86){smear(cx-side*8,yE+9,4,5,.6);smear(cx,yC+1,4,2,.5)}
  if(inj>.8){const gx=cx-side*10,gy=yE+8;line(gx-3,gy-2,gx+2,gy+2,BL[0]);line(gx-2,gy-2,gx+3,gy+2,BL[2]);put(gx,gy,[200,150,140],.5);drip(gx+1,gy+3,7,2)}
  if(inj>.5)for(let k=0;k<Math.floor((inj-.45)*30);k++){const x=Math.round(cx+(I()-.5)*34),y=Math.round(sy0+1+I()*(PH-sy0-2));put(x,y,BL[1]);if(I()<.4)put(x+1,y,BL[0]);if(I()<.3)put(x,y+1,BL[0])}
  if(inj>.65)for(let k=0;k<5;k++){const x=Math.round(eyL[0]+(I()-.2)*26),y=Math.round(yB-4+I()*14);if(FACE[y*PW+x])put(x,y,[250,240,230],.35)}
  LAYER=-1;
  // ---- grime
  const gr=cl((S.grime||0)+(marks.includes('dirt')?.3:0)+inj*.25,0,1)*(PF?.5:1);
  if(gr>0)for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){if(!M[y*PW+x])continue;const n=noise(x,y,4)*.65+noise2(x,y,2)*.35;if(n>1-gr*.62){const f=FACE[y*PW+x];put(x,y,f?[60,46,34]:[30,24,18],(f?.32:.22)*cl((n-(1-gr*.62))*5,0,1)+.06)}}
  LAYER=1;
  // ======== FRONT HAIR (cap, fringe, sides)
  CLIPY=hairClip;
  if(!bald&&!hood){
    const hl=y=>yB-6+(old&&!fem?2:0);
    const capT=hair==='buzz'?0:hair==='messy'?3.2:hair==='short'?2:2.6;
    const inCap=(x,y)=>{const dx=Math.abs(x+.5-cx),w=hw(Math.max(y,yT+1));if(y<yT-capT||y>yE+(longH?34:hair==='messy'?3:1))return false;
      const top=y<yT+10?Math.hypot(dx/(hw0+capT),(y-(yT+10))/(10+capT))<1:false;
      if(y<hl(x)+((dx/hw0)**2)*5)return top||dx<=w+capT;
      // sides: run down past the temple; long hair keeps going outside the face
      if(dx>w-(longH?3.2:hair==='short'?1.2:1.8)&&dx<=w+capT)return y<yE+(longH?34:1);return false};
    const spiky=(x,y)=>hair==='messy'&&y<yT+4&&hsh(x,1)<.35&&Math.abs(x-cx)<hw0;
    if(hair!=='buzz')mass(cx-hw0-5,yT-5,cx+hw0+5,longH?PH-1:yE+4,(x,y)=>inCap(x,y)||spiky(x,y)||(hair==='messy'&&y>=hl(x)&&y<hl(x)+3+((x*5)%3)&&Math.abs(x-cx)<hw0-3&&hsh(x,2)<.55)||(longH&&y>yE&&Math.abs(x+.5-cx)>hw(Math.min(y,yC))-2&&Math.abs(x+.5-cx)<hw0+4-(y>sy0?(y-sy0):0)&&y<sy0+6+(x%3)),hairLum,HRo,strands);
    else for(let y=yT-1;y<yE;y++)for(let x=0;x<PW;x++){const dx=Math.abs(x+.5-cx);if(dx<=hw(Math.max(y,yT))+.5&&y<hl(x)+((dx/hw0)**2)*5+(dx>hw(y)-2?6:0)&&hsh(x,y)<.62&&y>=hairClip)put(x,y,mx(HR[2],get(x,y),.35))}
    if(hair==='bun')mass(cx-7,yT-9,cx+7,yT+2,(x,y)=>Math.hypot(x+.5-cx,y-(yT-3))<5.8,(x,y)=>.2+.8*lit(-(x-cx)/6,-(y-yT+3)/6,.7),HRo,strands);
    if(hair==='braid'){let bx=cx-side*(hw0+1);for(let k=0;k<6;k++){const by=yE+2+k*7;bx+=-side*.6;mass(bx-4,by-4,bx+4,by+4,(x,y)=>Math.hypot((x+.5-bx)/3.4,(y-by)/4)<1,(x,y)=>.25+.7*lit(-(x-bx)/3,-(y-by)/4,.6),HRo,null);line(bx-2,by+3,bx+2,by+1,HR[0])}}
    if(hair==='ponytail'&&hairClip<0)for(let x=cx-3;x<=cx+3;x++)put(x,yT-1,HR[1]);
  }
  CLIPY=-1;
  LAYER=4;
  // ======== HEADWEAR
  const hlum=(x,y,cx2,cy2,rx,ry)=>.12+.85*lit(-(x+.5-cx2)/rx,(y-cy2)/ry-.3,.7);
  const weave=(x,y)=>((hsh(x,y)-.5)*.1+(noise(x,y,3)-.5)*.12)*(PF?.4:1);
  const dome=(x,y,ex2,cyy,ry)=>Math.hypot((x+.5-cx)/(hw0+ex2),(y+.5-cyy)/ry)<1;
  if(hat==='widebrim'){mass(cx-hw0,yT-7,cx+hw0,brim,(x,y)=>{const dx=Math.abs(x+.5-cx),w=hw0-2.5+(y-(yT-6))*.22;return y>=yT-6+(dx<3.5?1.5-dx*.3:0)+(dx>w-1.5?1:0)&&dx<=w&&y<=brim},(x,y)=>hlum(x,y,cx,yT-2,hw0,9),headR,weave);
    for(let x=cx-hw0+2;x<=cx+hw0-2;x++){put(x,brim-2,mx(headR[0],[80,24,18],.35));put(x,brim-1,headR[1])}
    mass(cx-26,brim-2,cx+26,brim+3,(x,y)=>{const dx=(x+.5-cx)/25.5,yy=brim+.5-Math.cos(dx*1.3)*1.6+(dx>0?dx*.8:0);return Math.abs(dx)<=1&&Math.abs(y-yy)<=1.4-Math.abs(dx)*.6},(x,y)=>.22+.55*lit(-(x-cx)/26,-.7,.5)-(y>brim?.2:0),headR,weave)}
  else if(hat==='bowler'){mass(cx-hw0,yT-8,cx+hw0,brim,(x,y)=>y<=brim&&dome(x,y,-1,brim,brim-yT+7),(x,y)=>hlum(x,y,cx,yT-2,hw0,9),headR,weave);mass(cx-hw0-4,brim-1,cx+hw0+4,brim+2,(x,y)=>Math.abs(x+.5-cx)<=hw0+3-(y>brim?1:0)&&y>=brim-1&&y<=brim+1,(x,y)=>.3+(y>brim?-.15:.15),headR);for(let x=cx-hw0+1;x<cx+hw0;x++)put(x,brim-2,mx(headR[1],[60,20,16],.3))}
  // fedora: pinched crown, dark ribbon, snap brim
  else if(hat==='fedora'){mass(cx-hw0,yT-7,cx+hw0,brim,(x,y)=>{const dx=Math.abs(x+.5-cx),w=hw0-3+(y-(yT-6))*.18;return y>=yT-6+(dx<2.5?1.4:0)+(dx>w-1.2?1:0)&&dx<=w&&y<=brim},(x,y)=>hlum(x,y,cx,yT-2,hw0,9)-(Math.abs(x+.5-cx)<1.4?.18:0),headR,weave);
    for(let x=cx-hw0+3;x<=cx+hw0-3;x++){put(x,brim-3,[34,24,18]);put(x,brim-2,[24,16,12]);put(x,brim-1,headR[1])}
    mass(cx-23,brim-2,cx+23,brim+3,(x,y)=>{const dx=(x+.5-cx)/22.5,yy=brim+.5-Math.cos(dx*1.5)*1.4+(Math.abs(dx)<.45?1:0);return Math.abs(dx)<=1&&Math.abs(y-yy)<=1.3-Math.abs(dx)*.5},(x,y)=>.22+.55*lit(-(x-cx)/22,-.7,.5)-(y>brim?.2:0),headR,weave)}
  else if(hat==='flatcap'||hat==='cap'){const fc=hat==='flatcap';mass(cx-hw0-2,yT-6,cx+hw0+2,brim,(x,y)=>y<=brim&&(fc?Math.hypot((x+.5-cx)/(hw0+1.5+(y-yT)*.05),(y+.5-(brim+1))/(brim-yT+5))<1&&y>=yT-4:dome(x,y,.8,brim+1,brim-yT+6)),(x,y)=>hlum(x,y,cx,yT-2,hw0,9)+(fc&&Math.abs(x-cx)<1?-.1:0),headR,weave);
    mass(cx-13,brim,cx+13,brim+3,(x,y)=>{const w=(fc?hw0-1:hw0-3)-(y-brim)*2;return Math.abs(x+.5-cx)<=w&&y<=brim+(fc?1:2)},(x,y)=>.2+(y===brim?.3:0),headR);if(!fc)put(cx,yT-4,headR[5])}
  else if(hat==='beanie'){const by=yB-5;mass(cx-hw0-2,yT-6,cx+hw0+2,by+1,(x,y)=>y<=by+1&&dome(x,y,1.6,by+2,by-yT+8),(x,y)=>hlum(x,y,cx,yT-2,hw0,9)+((x&1)?.07:-.05),headR);mass(cx-hw0-3,by-3,cx+hw0+3,by+1,(x,y)=>y>=by-3&&y<=by+1&&Math.abs(x+.5-cx)<=hw(by)+2.2,(x,y)=>.3+.5*lit(-(x-cx)/14,-.2,.6)+((x%2)?.08:-.08),headR)}
  else if(hat==='bandana'){const by=yB-7;mass(cx-hw0-1,by-3,cx+hw0+1,by+2,(x,y)=>Math.abs(x+.5-cx)<=hw(y)+1&&y>=by-2-((x-cx)/hw0)**2*1.5&&y<=by+1,(x,y)=>.3+.5*lit(-(x-cx)/14,-.2,.7)+((x+y)%4===0?-.12:0),headR);const kx=cx-side*(hw0+1);for(let k=0;k<7;k++){put(kx-side*k*.5,by+k,headR[k%2?2:4]);put(kx-side*(k*.5+1),by+k,headR[1])}}
  else if(hat==='goggles'){const gy=yB-6;for(let x=cx-hw0-1;x<=cx+hw0+1;x++){put(x,gy,[40,32,24]);put(x,gy+1,[60,48,36])}for(const s of [-1,1]){const gx=cx+s*6;mass(gx-5,gy-4,gx+5,gy+5,(x,y)=>Math.hypot(x+.5-gx,y+.5-gy)<4.6,(x,y)=>{const d=Math.hypot(x+.5-gx,y+.5-gy);return d>3.4?.35+.4*lit(-(x-gx),-(y-gy),1):.15+(x<gx&&y<gy?.55:0)},ramp('#5a6a62'))}}
  else if(hood){// hood opening shadow over hair and brow
    for(let y=yT-6;y<yC+6;y++)for(let x=0;x<PW;x++){const dx=Math.abs(x+.5-cx),w=hw(cl(y,yT+3,yC))+2.5;if(dx>w&&dx<w+6&&y<yC+4||y<yT+3&&dx<w+6&&y>yT-7){const l=.1+.5*lit(-(x-cx)/20,-(y-30)/30,.7)+(dx<w+2?-.2:0);put(x,y,headR[cl(Math.floor(l*6.6+dth(x,y)*.9),0,6)])}}
    for(let x=cx-hw0;x<=cx+hw0;x++)for(let y=yT+3;y<yB-3;y++)if(inHead(x,y)&&y<yT+4+(Math.abs(x-cx)/hw0)**2*4)put(x,y,headR[1])}
  LAYER=6;
  // eyewear over everything on the face
  if(L.eyewear==='patch'){LAYER=4;const [px2,py]=patchSide<0?eyL:eyR;mass(px2-5,py-4,px2+5,py+5,(x,y)=>Math.hypot((x+.5-px2-.5)/4.6,(y+.5-py)/3.8)<1,(x,y)=>.12+.5*lit(-(x-px2)/4,-(y-py)/4,1),ramp('#2a201a'));
    line(px2-patchSide*4,py-2,cx-patchSide*(hw0+1),yB-6,[24,18,14]);line(px2+patchSide*4,py-1,cx+patchSide*(hw0+.5),py-3,[24,18,14]);put(px2-1,py-1,[90,74,60])}
  LAYER=6;if(L.eyewear==='glasses'){for(const [gx,gy] of [eyL,eyR]){for(let a=0;a<6.283;a+=.2)put(Math.round(gx+.5+Math.cos(a)*4.3),Math.round(gy+.4+Math.sin(a)*3.5),[34,28,24]);put(gx-1,gy-1,[220,226,220],.7);put(gx-2,gy,[200,206,200],.4)}
    line(eyL[0]+4,yE-1,eyR[0]-4,yE-1,[34,28,24]);for(const s of [-1,1])line(cx+s*(ex+4.5),yE-1,cx+s*(hw(yE)+.5),yE-2,[34,28,24]);if(seed&4){line(eyR[0]-1,yE-3,eyR[0]+2,yE+2,[230,230,224])}}
  LAYER=4;if(wrap)mass(cx-hw0-2,yN-4,cx+hw0+2,sy0+6,(x,y)=>{const dx=Math.abs(x+.5-cx);return y>=yN-3+(dx<2?-1:0)&&dx<=Math.max(hw(Math.min(y,yC))+1.5,y>yC?nw+3+(y-yC)*.3:0)},(x,y)=>.2+.6*lit(-(x-cx)/16,(y-yM)/16,.8)+(Math.sin(y*1.2+x*.3)>.6?-.15:0),headR,weave);
  LAYER=3;
  // ---- scarf wraps the neck, tail hangs down the chest
  if(L.scarf&&!wrap){const SC=ramp(L.scarf,.9);mass(cx-nw-6,yC-3,cx+nw+6,sy0+6,(x,y)=>{const dx=Math.abs(x+.5-cx);return y>=yC-2+(dx<nw-1?2:0)&&y<=sy0+5-dx*.12&&dx<=nw+4.5&&!inHead(x,y)},(x,y)=>.18+.62*lit(-(x-cx)/12,(y-sy0+4)/10,.8)+(noise2(x*.7,y*2.2,3)-.5)*.5,SC,weave);
    mass(cx+side*4-4,sy0,cx+side*4+5,PH-1,(x,y)=>Math.abs(x+.5-(cx+side*(4+(y-sy0)*.12)))<=3.2&&y<=sy0+16,(x,y)=>.25+.4*lit(-side,0,.8)+(y>sy0+13&&(x&1)?-.3:0),SC,weave)}
  LAYER=7;
  // ---- bandages from patching yourself up
  if(S.band>=1){const bx=cutX,by=cutY;mass(bx-4,by-3,bx+4,by+3,(x,y)=>Math.abs(x+.5-bx)<=3.4&&Math.abs(y+.5-by)<=2.2,(x,y)=>.55+(hsh(x,y)-.5)*.2-(Math.abs(y+.5-by)>1.5?.15:0),ramp('#c8bca4'));if(inj>.4){put(bx,by,BL[2],.8);put(bx+1,by,BL[1],.6)}}
  if(S.band>=2)mass(cx-hw0-2,yB-10,cx+hw0+2,yB-4,(x,y)=>{const yy=yB-7+((x+.5-cx)/hw0)**2*2;return Math.abs(y-yy)<=1.8&&Math.abs(x+.5-cx)<=hw(Math.max(y,yT+3))+1.2},(x,y)=>.35+.5*lit(-(x-cx)/14,-.2,.7)+((x*3+y)%5===0?-.12:0),ramp('#c8bca4'));
  if(S.band>=2&&inj>.5){for(let k=0;k<5;k++)put(cx+side*(3+k),yB-7+(k%2),BL[k%2?1:2],.7)}
  if(S.band>=3)mass(cx-nw-3,yC,cx+nw+3,yC+5,(x,y)=>Math.abs(x+.5-cx)<=nw+1&&y>=yC+1&&y<=yC+4&&!inHead(x,y),(x,y)=>.45+(hsh(x,y)-.5)*.2,ramp('#c8bca4'));
  LAYER=-1;LAST={cx,yT,yB,yE,yN,yM,yC,ex,eyL,eyR,mw,F,inj,swellSide,patchSide,eyeSc,fem,old,young,gaunt,grit,hat,brim,hair,bald,hairClip,SK,HR,BRc,irisC,sy0,nw,hw0,hws:Array.from({length:PH},(_,y)=>hw(y)),side,wrap,hood,dead:!!S.dead,LY:LY.slice(),fac:fem?'none':(L.facial||'none'),band:S.band|0};
  if(PF){portX.putImageData(img,0,0);return portC}
  // ======== finish: outline, cold rim on the shadow side, grade
  const sil=M.slice();
  for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){if(sil[y*PW+x])continue;if(sil[y*PW+x+1]||sil[y*PW+x-1]||sil[(y+1)*PW+x]||sil[(y-1)*PW+x]){const i=(y*PW+x)*4;D[i]*=.35;D[i+1]*=.35;D[i+2]*=.35}}
  for(let y=1;y<PH-1;y++)for(let x=1;x<PW-1;x++){if(!sil[y*PW+x]||sil[y*PW+x+1])continue;put(x,y,[86,100,116],.35)}
  for(let y=0;y<PH;y++)for(let x=0;x<PW;x++){const i=(y*PW+x)*4,vg=1-cl(Math.hypot((x-34)/44,(y-40)/52)-.5,0,1)*.5;let r=D[i]*vg,gg=D[i+1]*vg,b=D[i+2]*vg;
    if(S.dead){const l=(r+gg+b)/3;r=l*.7+r*.3;gg=l*.82+gg*.18;b=l*.84+b*.16}D[i]=r;D[i+1]=gg;D[i+2]=b}
  portX.putImageData(img,0,0);return portC}
const cache=new Map();
return{last:()=>LAST,get(L,S){const k=JSON.stringify(L)+'|'+[Math.round((S.inj||0)*20),Math.round((S.grime||0)*10),S.band|0,S.dead?1:0].join(',');let c=cache.get(k);
  if(!c){paint(L,S);c=document.createElement('canvas');c.width=PW;c.height=PH;c.getContext('2d').drawImage(portC,0,0);cache.set(k,c);if(cache.size>6)cache.delete(cache.keys().next().value)}return c},paint};
})();
