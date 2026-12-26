// ---------- portraits: flat ink-and-brush busts, put together from drawn pieces (pictures in portrait-art.js) ----------
// Every piece is drawn once per face, already fitted to that head. A pixel there is a number, not a colour: PORT_KEY says what it is, colorsOf() what colour that is today.
// Only what he really wears and what shows from the shoulders up belongs here: shirt, braces, hat, glasses.
// Sides are fixed on purpose. The scar is over the eye on the RIGHT of the picture, like on the sprite. The black eye is on the left, so one never hides the other.
const PW=68,PH=80;
const PORT_KEY={ink:1,skin:2,shirt:3,white:4,hair:5,hat:6,cloth:7,blood:8,bruise:9,burn:10,stub:11,scar:12,lens:13,dirt:14,freck:15};
const PORT_CFG={bg:'#26201e',ink:'#140f0c',lip:.2,nose:.4,scalp:.5,eye:.6,cheek:.72};   // how hurt he must be before each wound shows
const PORT_SKIN=['#b3946c','#937857','#7f6146','#684a35','#523a2a','#443025'];
const PAINT=(()=>{
const W=136,H=160,K=PORT_KEY,raw={};
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16,n>>8&255,n&255]},mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),dim=(a,k)=>a.map(v=>v*k),cl=v=>v<0?0:v>1?1:v;
const gray=(c,t)=>{const l=c[0]*.3+c[1]*.59+c[2]*.11;return mx(c,[l,l,l],t)};
// the picture for one face as plain numbers. null while it is still loading
function sheet(f){let r=raw[f];if(!r){r=raw[f]={im:new Image()};r.im.src='data:image/png;base64,'+PORT_ART[f].p}if(r.d)return r;if(!r.im.complete||!r.im.naturalWidth)return null;
  const c=document.createElement('canvas');c.width=r.im.naturalWidth;c.height=r.im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(r.im,0,0);const d=g.getImageData(0,0,c.width,c.height).data;
  r.w=c.width;r.d=new Uint8Array(c.width*c.height);for(let i=0;i<r.d.length;i++)r.d[i]=d[i*4+3]?d[i*4]:0;r.im=null;return r}
function noiseAt(seed){const r=seeded(seed),G=[];for(let i=0;i<1024;i++)G.push(r());const at=(i,j)=>G[(j&31)<<5|i&31];
  return(x,y,s)=>{const fx=x/s,fy=y/s,i=Math.floor(fx),j=Math.floor(fy),u=fx-i,v=fy-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return(at(i,j)*(1-a)+at(i+1,j)*a)*(1-b)+(at(i,j+1)*(1-a)+at(i+1,j+1)*a)*b}}
function colorsOf(L,S,inj){let skin=rgb(PORT_SKIN[L.skin|0]||PORT_SKIN[1]);skin=mx(skin,[150,146,132],S.dead?.45:cl((inj-.45)*.4));
  let hair=dim(rgb(HERO_HAIR[L.hairC]||'#5c3f2f'),.72);if(L.age==='old')hair=mx(hair,[116,114,106],.6);
  const hat=rgb(HERO_HAT[L.headC]||L.headC||'#4c3b2c'),C=[];
  C[K.ink]=rgb(PORT_CFG.ink);C[K.skin]=skin;C[K.shirt]=rgb(wearOf(L,'shirt')[2]);C[K.white]=mx([190,176,144],skin,.3);C[K.hair]=hair;C[K.hat]=hat;C[K.cloth]=[172,156,128];C[K.blood]=[104,22,16];
  C[K.bruise]=mx([92,58,74],skin,.12);C[K.burn]=mx([150,92,80],skin,.3);C[K.stub]=mx(dim(skin,.74),hair,.16);C[K.scar]=mx([204,152,128],skin,.25);C[K.lens]=[40,34,32];C[K.dirt]=dim(skin,.78);C[K.freck]=dim(skin,.76);
  return S.dead?C.map(c=>gray(c,.55)):C}
function paint(L,S){
  const f=headFace(L),A=sheet(f);if(!A)return null;const M=PORT_ART[f].m,E=PORT_ART[f].e,inj=cl(S.inj||0),P=new Uint8Array(W*H),marks=L.marks||[],has=k=>marks.includes(k),hat=L.head&&L.head!=='none'?L.head:null,band=S.band>=1;
  const each=(k,fn)=>{const m=M[k];if(!m)return;for(let y=0;y<m[3];y++)for(let x=0;x<m[2];x++){const v=A.d[(m[1]+y)*A.w+m[0]+x];if(v)fn((m[5]+y)*W+m[4]+x,v)}};
  const put=k=>each(k,(i,v)=>P[i]=v),onSkin=k=>each(k,(i,v)=>{if(P[i]===K.skin||P[i]===K.stub)P[i]=v});
  put('bust');if(L.sex!=='f'&&L.facial==='stubble')onSkin('s_stubble');
  if(L.age==='old')for(const [x0,x1,y,b] of [[E[0]+1,E[2]-1,E[1]-22,2],[E[0]+4,E[2]-3,E[1]-28,1]])for(let x=x0|0;x<x1;x++){const i=Math.round(y+Math.sin((x-x0)/(x1-x0)*3.1)*-b)*W+x;if(P[i]===K.skin)P[i]=K.stub}
  if(has('freckles'))onSkin('m_freckles');if(has('burn'))onSkin('m_burn');if(has('bruise'))onSkin('m_bruise');
  // eyes: a little colour in the iris. A cut eye has gone milky, and so have a dead man's
  const iris=[];for(const s of [0,1]){const x0=E[s*2],y0=E[s*2+1];for(let y=-3;y<=3;y++)for(let x=-3;x<=3;x++){const i=(Math.round(y0)+y)*W+Math.round(x0)+x,q=x*x+y*y;if(q>0&&q<5&&y>=0&&P[i]===K.ink)iris.push([i,s])}}
  if(has('eyescar'))put('m_eyescar');if(has('scar'))put('m_scar');if(has('stitches'))put('m_stitches');
  if(inj>PORT_CFG.eye){put('w_eye')}if(inj>PORT_CFG.cheek)put('w_cheek');if(inj>PORT_CFG.scalp&&!band)put('w_scalp');if(inj>PORT_CFG.nose)put('w_nose');if(inj>PORT_CFG.lip)put('w_lip');
  const irisAt=new Map(iris.filter(([i,s])=>P[i]===K.ink&&!(s===0&&inj>PORT_CFG.eye)&&!(s===1&&L.eyewear==='patch')));
  if(L.sex!=='f'&&(L.facial==='beard'||L.facial==='mustache'))put('b_'+L.facial);
  if(L.eyewear==='glasses')put('e_glasses');if(L.eyewear==='patch')put('e_patch');if(hat==='facewrap')put('t_facewrap');
  // hair, less whatever the hat hides
  const hide=new Uint8Array(W*H);if(hat)each('c_'+hat,i=>hide[i]=1);each('h_'+(L.hair||'short'),(i,v)=>{if(!hide[i])P[i]=v});
  if(band)put('w_band');if(hat&&hat!=='facewrap')put('t_'+hat);
  // dirt on what is left showing
  const n=noiseAt((L.seed>>>0)^0x51ed27),gr=cl((S.grime||0)+(has('dirt')?.3:0)+inj*.2),cut=.88-.34*gr;
  const C=colorsOf(L,S,inj),eye=L.eyes?rgb(L.eyes):[62,94,122],bg=rgb(PORT_CFG.bg),c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d'),im=g.createImageData(W,H),D=im.data;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,v=P[i];let q=v?C[v]:bg;
    if(irisAt.has(i)){const milky=S.dead||irisAt.get(i)===0&&has('eyescar');q=milky?[136,132,120]:mx(eye,C[K.ink],.3)}
    else if(v===K.skin||v===K.shirt||v===K.stub){if(gr>.05&&n(x,y,11)*.75+n(x,y,4)*.25>cut)q=dim(q,.8)}
    D[i*4]=q[0];D[i*4+1]=q[1];D[i*4+2]=q[2];D[i*4+3]=255}
  g.putImageData(im,0,0);if(L.build!=='sturdy'||L.sex==='f')return c;
  const w=document.createElement('canvas');w.width=W;w.height=H;const o=w.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(c,-4,0,W+8,H);return w}   // a sturdy build fills a little more of the frame
const cache=new Map();let last=null;
// the finished picture, 136 x 160. While a face is still loading you get the last one
return{W,H,get(L,S){const k=JSON.stringify(L)+'|'+[Math.round((S.inj||0)*20),Math.round((S.grime||0)*10),S.band|0,S.dead?1:0].join(',');let c=cache.get(k);if(c)return last=c;
  c=paint(L,{...S,inj:Math.round((S.inj||0)*20)/20});if(!c)return last||(last=Object.assign(document.createElement('canvas'),{width:W,height:H}));
  cache.set(k,c);if(cache.size>8)cache.delete(cache.keys().next().value);return last=c}}})();

function condWord(hp,dead){return dead?'Dead':hp>=88?'Unhurt':hp>=70?'Scraped':hp>=52?'Bruised':hp>=34?'Bloodied':hp>=18?'Badly hurt':'Near death'}

