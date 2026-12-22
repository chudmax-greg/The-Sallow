// ---------- painted portraits: the same bust, repainted with ink lines and flat brushy tones ----------
const PAINT=(()=>{
const K=4,W=PW*K,H=PH*K;
const cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
const tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;const tg=tmp.getContext('2d');
const msk=document.createElement('canvas');msk.width=W;msk.height=H;const mg=msk.getContext('2d');
const cl=(v,a,b)=>v<a?a:v>b?b:v,mx=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const INK=[22,17,14];
function noiseF(seed){const r=seeded(seed),G=[];for(let i=0;i<64*64;i++)G.push(r());const gg=(i,j)=>G[((j&63)<<6)|(i&63)];
  return(x,y,s)=>{const fx=x/s,fy=y/s,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,a=gg(i,j),b=gg(i+1,j),c=gg(i,j+1),d=gg(i+1,j+1),uu=u*u*(3-2*u),vv=v*v*(3-2*v);return a+(b-a)*uu+(c-a)*vv+(a-b-c+d)*uu*vv}}
const desat=(c,t)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return mx(c,[l,l,l],t)};
function paint(L,S){
  const base=PORT.paint(L,{...S,paint:true}),A=PORT.last(),seed=((L.seed||1)>>>0)^0x9a1;const nz=noiseF(seed),nz2=noiseF(seed^77),rr=seeded(seed^4242);
  // 1. soft enlargement of the base
  // Portrait pixel-alignment pass: keep approved face shapes crisp. The previous 7px blur softened the base into a painted bust that clashed with the in-world sprites.
  g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.clearRect(0,0,W,H);g.drawImage(base,0,0,W,H);
  const im=g.getImageData(0,0,W,H),D=im.data,LYb=A.LY;
  const layN=(x,y)=>LYb[(Math.min(PH-1,y/K|0))*PW+Math.min(PW-1,x/K|0)];
  const LC={0:[0,0,0],1:[255,0,0],2:[0,255,0],3:[0,0,255],4:[255,255,0],5:[0,255,0],6:[0,255,0],7:[255,0,255]};
  {const li=mg.createImageData(PW,PH);for(let i=0;i<PW*PH;i++){const c=LC[LYb[i]]||[0,255,0];li.data[i*4]=c[0];li.data[i*4+1]=c[1];li.data[i*4+2]=c[2];li.data[i*4+3]=255}
   const sm=document.createElement('canvas');sm.width=PW;sm.height=PH;sm.getContext('2d').putImageData(li,0,0);// Preserve hard layer boundaries; blurred masks caused halos around hair, hats and shoulders.
   tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,W,H);tg.imageSmoothingEnabled=false;tg.drawImage(sm,0,0,W,H);}
  const LM=tg.getImageData(0,0,W,H).data;
  const LCE=[[0,[0,0,0]],[1,[255,0,0]],[2,[0,255,0]],[3,[0,0,255]],[4,[255,255,0]],[7,[255,0,255]]];
  const LA=new Uint8Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const n=layN(x,y);if(n===5||n===6){LA[y*W+x]=n;continue}const o=(y*W+x)*4;let best=0,bd=1e9;for(const [id,c] of LCE){const d=(LM[o]-c[0])**2+(LM[o+1]-c[1])**2+(LM[o+2]-c[2])**2;if(d<bd){bd=d;best=id}}LA[y*W+x]=best}
  const lay=(x,y)=>LA[cl(y|0,0,H-1)*W+cl(x|0,0,W-1)];
  // 2. flat painted tones: posterize with brushy, noise-bent band edges; skin goes pale with grey shadows
  const skin0=desat(A.SK[4],.35),SKP=[mx(desat(A.SK[0],.5),[40,36,38],.35),desat(A.SK[1],.45),mx(skin0,[200,190,176],.25),mx(skin0,[236,228,214],.55),[246,240,228]];
  const deadT=A.dead?.75:0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,ly=lay(x,y);let c=[D[o],D[o+1],D[o+2]];
    if(ly===0){const v=nz(x,y,40)*10;D[o]=10+v;D[o+1]=8+v*.8;D[o+2]=8+v*.7;continue}
    const l=(c[0]*.3+c[1]*.59+c[2]*.11)/255,stroke=(nz(x*.6,y*2.2,9)-.5)*.16+(nz2(x,y,3)-.5)*.05;
    if(ly===2||(ly===5&&!(c[0]>c[1]*1.6&&c[0]>60))){const t=cl(l*1.35+stroke-.08,0,.999)*5,b=Math.floor(t),f=t-b;let col=SKP[b];if(f>.82&&b<4)col=mx(col,SKP[b+1],(f-.82)*2.2);c=mx(col,c,.12)}
    else if(ly===5){const b=l>.22?1:0;c=b?[150,30,24]:[74,10,8];if(nz2(x,y,2)>.86)c=[196,72,60]}
    else if(ly===6||ly===7){c=ly===7?mx([214,204,184],c,.3):c}
    else if(ly===3){const t=cl(l*1.3+stroke*.6,0,.999),lv=[.15,.36,.64][Math.floor(t*3)],k=lv/Math.max(.04,l);c=desat(c.map(v=>cl(v*k,0,255)),.35)}
    else{const t=cl(l*1.25+stroke,0,.999),lv=[.14,.32,.55,.8][Math.floor(t*4)],cur=Math.max(1,l),k=lv/Math.max(.04,l);c=desat(c.map(v=>cl(v*k,0,255)),ly===1?.25:.35);if(ly===1&&t>.78)c=mx(c,[230,226,216],.35)}
    if(deadT)c=desat(c,deadT);
    D[o]=c[0];D[o+1]=c[1];D[o+2]=c[2]}
  // 3. ink contours wherever regions meet (soft-scaled so the lines swell and taper)
  for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){const o=(y*W+x)*4;let e=0;for(const [dx,dy] of [[2,0],[0,2],[2,2],[2,-2]]){const p=((y+dy)*W+x+dx)*4,q=((y-dy)*W+x-dx)*4;e=Math.max(e,Math.abs(LM[p]-LM[q])+Math.abs(LM[p+1]-LM[q+1])+Math.abs(LM[p+2]-LM[q+2]))}
    const th=95+(nz(x,y,16)-.5)*70;if(e>th){const a=cl((e-th)/60,0,.9);D[o]+=(INK[0]-D[o])*a;D[o+1]+=(INK[1]-D[o+1])*a;D[o+2]+=(INK[2]-D[o+2])*a}}
  {tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,W,H);tg.imageSmoothingEnabled=true;tg.filter='blur(1.6px)';tg.drawImage(base,0,0,W,H);tg.filter='none';const BD=tg.getImageData(0,0,W,H).data;
   for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(layN(x,y)!==5)continue;const o=(y*W+x)*4,r=BD[o],gg=BD[o+1];if(!(r>gg*1.45&&r>46))continue;const l=r/255,c=l>.55?[176,42,32]:l>.38?[128,22,16]:[70,8,6],gl=nz2(x,y,2)>.84&&l>.4;const cc=gl?[214,96,80]:c;D[o]=cc[0];D[o+1]=cc[1];D[o+2]=cc[2]}}
  g.putImageData(im,0,0);
  // ---- masks for clipping strokes
  const maskOf=(set)=>{const mi=mg.createImageData(W,H);for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(set.has(lay(x,y)))mi.data[(y*W+x)*4+3]=255;mg.putImageData(mi,0,0);return msk};
  const clipped=(set,fn)=>{tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,W,H);fn(tg);tg.globalCompositeOperation='destination-in';tg.drawImage(maskOf(set),0,0);tg.globalCompositeOperation='source-over';g.drawImage(tmp,0,0)};
  const P=(x,y)=>[x*K+K/2,y*K+K/2];
  // 4. hair: flowing strands, light on the lit side, ink in the shadows
  const HRc=desat(A.HR[4],.25),HRl=mx(desat(A.HR[6],.3),[236,232,222],.45),cxp=A.cx*K+K/2,crown=[cxp+(A.hair==='long'?0:-6),A.yT*K-4];
  clipped(new Set([1]),t=>{t.lineCap='round';for(let i=0;i<1600;i++){let x=rr()*W,y=rr()*H;if(lay(x,y)!==1){continue}
      let ang=Math.atan2(y-crown[1],x-crown[0]);if(y>A.yE*K)ang=Math.PI/2+(x<cxp?.25:-.25);const len=12+rr()*26,bend=(rr()-.5)*18,ex=x+Math.cos(ang)*len,ey=y+Math.sin(ang)*len;
      const lit=x<cxp-4&&y<A.yE*K;t.strokeStyle=lit&&rr()<.7?css(HRl,.5):rr()<.5?css(INK,.45+rr()*.3):css(HRc,.5);t.lineWidth=.7+rr()*1.4;t.beginPath();t.moveTo(x,y);t.quadraticCurveTo((x+ex)/2-Math.sin(ang)*bend,(y+ey)/2+Math.cos(ang)*bend,ex,ey);t.stroke()}});
  // 5. clothing folds and seams
  clipped(new Set([3,4]),t=>{t.lineCap='round';for(let i=0;i<26;i++){const x=rr()*W,y=A.sy0*K-10+rr()*(H-A.sy0*K+10);if(lay(x,y)!==3&&lay(x,y)!==4)continue;const a=Math.PI/2+(rr()-.5)*1.2,l=14+rr()*30;
      t.strokeStyle=css(INK,.35+rr()*.3);t.lineWidth=1+rr()*2;t.beginPath();t.moveTo(x,y);t.quadraticCurveTo(x+(rr()-.5)*16,y+l/2,x+Math.cos(a)*l*.3,y+l);t.stroke()}});
  // 6. the face, inked by hand
  {const F=A.F,inj=A.inj,yE=A.yE,fem=A.fem,eyeH=({narrow:1.8,wide:3.2,hooded:2.1,droopy:2.4,normal:2.6}[F.eyes]||2.6)*(fem?1.15:1);
    const stroke=(pts,w,c,a)=>{g.strokeStyle=css(c,a);g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(...pts[0]);if(pts.length===3)g.quadraticCurveTo(...pts[1],...pts[2]);else if(pts.length===4)g.bezierCurveTo(...pts[1],...pts[2],...pts[3]);else g.lineTo(...pts[1]);g.stroke()};
    const irisC=desat(A.irisC,.4),scl=mx(SKP[3],[226,222,212],.5);
    for(const s of [-1,1]){const [ex0,ey0]=s<0?A.eyL:A.eyR,cxE=ex0*K+K/2+(s<0?0:0),cyE=ey0*K+K/2+1;const hw=3.4*K,hh=eyeH*K*.62;
      if(L.eyewear==='patch'&&s===A.patchSide)continue;
      const swollen=s===A.swellSide?inj>.8?2:inj>.6?1:0:0,droop=F.eyes==='droopy'?s*-0:0;
      // socket shadow and lid crease
      g.fillStyle=css(mx(SKP[1],[60,50,56],.3),.32);g.beginPath();g.ellipse(cxE,cyE-2,hw*1.15,hh*2.1,0,0,6.283);g.fill();
      if(swollen){g.fillStyle=css([110,60,84],.6);g.beginPath();g.ellipse(cxE,cyE,hw*1.2,hh*2.2,0,0,6.283);g.fill();g.fillStyle=css([150,96,112],.5);g.beginPath();g.ellipse(cxE-3,cyE-4,hw*.8,hh*1.1,0,0,6.283);g.fill()}
      const inner=[cxE-s*hw,cyE],outer=[cxE+s*hw,cyE+(F.eyes==='droopy'?3:F.eyes==='narrow'?-1:0)];
      const openH=swollen===2?.5:swollen?hh*.5:A.dead?hh*.6:hh;
      if(swollen<2){g.save();g.beginPath();g.moveTo(...inner);g.bezierCurveTo(inner[0]+s*hw*.5,cyE-openH*1.6,outer[0]-s*hw*.5,cyE-openH*1.5,...outer);g.bezierCurveTo(outer[0]-s*hw*.4,cyE+openH*1.1,inner[0]+s*hw*.4,cyE+openH*1.1,...inner);g.closePath();
        g.fillStyle=css(scl);g.fill();g.clip();const milky=A.eyeSc&&s>0;
        g.fillStyle=css(milky?[190,190,182]:mx(irisC,[0,0,0],.2));g.beginPath();g.arc(cxE,cyE-1,hh*1.25,0,6.283);g.fill();
        g.fillStyle=css(milky?[210,210,204]:irisC);g.beginPath();g.arc(cxE-1,cyE-2,hh*.95,0,6.283);g.fill();
        if(!milky&&!A.dead){g.fillStyle=css([12,10,10]);g.beginPath();g.arc(cxE,cyE-1,hh*.5,0,6.283);g.fill();g.fillStyle=css([244,238,226]);g.beginPath();g.arc(cxE-hh*.45,cyE-hh*.7,Math.max(1.2,hh*.22),0,6.283);g.fill()}
        g.fillStyle=css(INK,.28);g.fillRect(cxE-hw,cyE-openH*2,hw*2,openH*.9);g.restore()}
      // upper lid: the heavy stroke that carries the look
      stroke([inner,[inner[0]+s*hw*.5,cyE-openH*1.65],[outer[0]-s*hw*.45,cyE-openH*1.55],[outer[0]+s*2,outer[1]+1]],swollen===2?3:F.eyes==='hooded'?4:3.2,INK,.92);
      stroke([[inner[0]+s*2,cyE-openH*2.4-2],[cxE,cyE-openH*3.1-(F.eyes==='hooded'?-2:3)],[outer[0]+s,cyE-openH*2.2]],1.4,INK,.42);
      if(swollen<2)stroke([[inner[0]+s*2,cyE+1],[cxE,cyE+openH*1.4],[outer[0]-s,outer[1]+1]],1.2,INK,.45);
      stroke([[inner[0]+s*3,cyE+openH*2.2+2],[cxE,cyE+openH*3+3],[outer[0]-s*2,cyE+openH*2]],1,mx(INK,SKP[1],.3),.3+A.inj*.3);
      if(fem){stroke([[outer[0],outer[1]],[outer[0]+s*5,outer[1]-5]],2.4,INK,.9);stroke([[outer[0]-s*4,outer[1]-openH*1.2],[outer[0]-s*1,outer[1]-openH*1.2-5]],1.6,INK,.75)}}
    // brows: brushy strokes
    const BRc=desat(A.BRc[2],.3),browY=A.yB*K+2;
    for(const s of [-1,1]){if(A.eyeSc&&s>0)continue;const shape=fem?[2,-4,1]:{flat:[0,0,0],arched:[2,-3,1],angled:[3,0,-3],heavy:[0,0,1],thin:[2,-3,1]}[F.brows]||[0,0,0],w=fem?2:{heavy:5,thin:1.8}[F.brows]||3.4;const fur=inj>.45?cl((inj-.45)*3,0,1)*4:0;
      const x0=cxp+s*1.6*K,x1=cxp+s*9*K;g.strokeStyle=css(BRc,.95);g.lineCap='round';
      for(let k=0;k<5;k++){g.lineWidth=(fem?w*.7:w)*(1-k*.12);g.beginPath();g.moveTo(x0+s*k*2,browY+shape[0]+fur+k*.3);g.quadraticCurveTo((x0+x1)/2,browY+shape[1]-1+k*.5,x1-s*k,browY+shape[2]+2+k*.4);g.stroke()}}
    // nose: one inked shadow edge, nostrils, a lit tip
    const ny=A.yN*K+K/2,nb=F.nose==='broad'?3.6*K:F.nose==='small'?2*K:2.7*K,crk=F.nose==='crooked'?K:0,nl=F.nose==='long'?K:0;
    stroke([[cxp+3,yE*K-2],[cxp+5+crk,(yE*K+ny)/2],[cxp+7+crk,ny-6+nl]],2.2,INK,.7);
    if(F.nose==='hooked')stroke([[cxp+2,yE*K+10],[cxp+8,yE*K+16],[cxp+5,ny-4]],1.6,INK,.5);
    for(const s of [-1,1])stroke([[cxp+s*nb*.55+crk,ny+nl-2],[cxp+s*nb*.75+crk,ny+nl+2],[cxp+s*nb*.3+crk,ny+nl+3]],2.2,INK,.8);
    g.fillStyle=css([248,242,232],.7);g.beginPath();g.ellipse(cxp-2+crk,ny-5+nl,2.5,2,0,0,6.283);g.fill();
    // mouth
    if(!A.wrap&&A.fac!=='beard'){const my=A.yM*K+K/2+(inj>.55?2:0),mw=A.mw*K;const fr=F.mouth==='frown'&&!fem?3:inj>.55?3:0,sm=F.mouth==='smirk'&&!fem?-3:0;
      if(A.grit){g.fillStyle=css([34,12,10]);g.beginPath();g.ellipse(cxp,my+2,mw*.8,5,0,0,6.283);g.fill();g.fillStyle=css([212,202,178]);g.fillRect(cxp-mw*.65,my-1,mw*1.3,3);g.fillRect(cxp-mw*.6,my+3,mw*1.2,2.5);g.fillStyle=css([60,30,24]);for(let k=-3;k<=3;k++)g.fillRect(cxp+k*mw*.2,my-1,1,7)}
      stroke([[cxp-mw,my+fr],[cxp-mw*.3,my-2],[cxp+mw*.3,my-2+sm*.3],[cxp+mw,my+fr+sm]],2.4,INK,.85);
      g.fillStyle=css(mx(SKP[1],[150,66,64],fem?.6:.2),fem?.8:.55);g.beginPath();g.ellipse(cxp,my+5+(fem?1:0),mw*.55,fem?4.5:3,0,0,6.283);g.fill();if(fem){g.fillStyle=css(mx(SKP[1],[140,60,60],.55),.7);g.beginPath();g.moveTo(cxp-mw*.8,my);g.quadraticCurveTo(cxp-mw*.3,my-6,cxp,my-3);g.quadraticCurveTo(cxp+mw*.3,my-6,cxp+mw*.8,my);g.closePath();g.fill()}
      stroke([[cxp-mw*.4,my+9],[cxp,my+10],[cxp+mw*.4,my+9]],1.2,INK,.35);
      if(F.mouth==='full'||fem)stroke([[cxp-mw*.5,my-3],[cxp,my-6],[cxp+mw*.5,my-3]],1.2,INK,.3)}
    if(A.fac==='stubble'&&!A.wrap){g.lineCap='round';for(let i=0;i<260;i++){const t=rr()*Math.PI,r=rr();const x=cxp+Math.cos(t)*(A.hws[A.yM]*K)*(.4+r*.6),y=A.yN*K+8+Math.sin(t)*(A.yC-A.yN)*K*.9*(.3+r*.7);if(Math.abs(y-A.yM*K)<5&&Math.abs(x-cxp)<A.mw*K)continue;g.fillStyle=css(desat(A.HR[1],.3),.22);g.fillRect(x,y,1.4,1.4)}}
    // age, hunger and wear lines
    const lines=(A.old?.75:0)+(A.gaunt?.35:0)+inj*.3;
    if(lines>.3)for(const s of [-1,1])stroke([[cxp+s*nb*.9,ny],[cxp+s*(nb+6),(ny+A.yM*K)/2+2],[cxp+s*(A.mw*K+3),A.yM*K+8]],1.5,INK,Math.min(.7,lines*.6));
    if(A.old){for(const yy of [A.yB*K-14,A.yB*K-24])stroke([[cxp-22,yy+2],[cxp,yy-2],[cxp+22,yy+2]],1.2,INK,.35);for(const s of [-1,1])for(let k=0;k<3;k++)stroke([[cxp+s*(A.ex*K+14),yE*K-4+k*5],[cxp+s*(A.ex*K+22),yE*K-6+k*6]],1,INK,.35)}
    if(A.gaunt){const ny2=A.yC*K+10;for(const s of [-1,1])stroke([[cxp+s*10,ny2],[cxp+s*14,ny2+18],[cxp+s*18,A.sy0*K]],1.6,INK,.4)}
    if(L.top==='tank'||L.top==='dress')for(const s of [-1,1])stroke([[cxp+s*14,A.sy0*K+14],[cxp+s*40,A.sy0*K+10],[cxp+s*62,A.sy0*K+16]],1.6,INK,.45);
    // the jaw and cheek planes, picked out with one dry stroke each
    for(const s of [-1,1]){const y0=yE*K+18,x0=cxp+s*(A.hws[A.yE+4]*K-6);stroke([[x0,y0],[x0-s*3,y0+18],[cxp+s*(A.hws[A.yM]*K-10),A.yM*K+16]],1.4,INK,.35)}
  }
  // 7. grade: keep it cold and pale, with a heavy vignette
  const fin=g.getImageData(0,0,W,H),FD=fin.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*4,v=1-cl(Math.hypot((x-W/2)/(W*.62),(y-H*.48)/(H*.68))-.45,0,1)*.7;FD[o]*=v;FD[o+1]*=v*.99;FD[o+2]*=v*.97}
  g.putImageData(fin,0,0);
  const out=document.createElement('canvas');out.width=W;out.height=H;out.getContext('2d').drawImage(cv,0,0);return out}
const cache=new Map();
let lastC=null,pending=null;
return{W,H,get(L,S,sync){const k=JSON.stringify(L)+'|'+[Math.round((S.inj||0)*20),Math.round((S.grime||0)*10),S.band|0,S.dead?1:0].join(',');let c=cache.get(k);
  if(c)return lastC=c;
  if(sync||!lastC){c=paint(L,S);cache.set(k,c);if(cache.size>8)cache.delete(cache.keys().next().value);return lastC=c}
  if(pending!==k){pending=k;const L2=JSON.parse(JSON.stringify(L)),S2={...S};setTimeout(()=>{if(!cache.has(k)){cache.set(k,paint(L2,S2));if(cache.size>8)cache.delete(cache.keys().next().value)}pending=null},0)}
  return lastC}};
})();

function condWord(hp,dead){return dead?'Dead':hp>=88?'Unhurt':hp>=70?'Scraped':hp>=52?'Bruised':hp>=34?'Bloodied':hp>=18?'Badly hurt':'Near death'}

