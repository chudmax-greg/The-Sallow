// ---------- portraits: flat ink-and-brush busts, put together from drawn pieces (pictures in portrait-art.js) ----------
// Every piece is drawn once per face, already fitted to that head. A pixel there is a number, not a colour: PORT_KEY says what it is, colorsOf() what colour that is today.
// Only what he really wears and what shows from the shoulders up belongs here: shirt, braces, hat, glasses.
// Sides are fixed on purpose. The scar is over the eye on the RIGHT of the picture, like on the sprite. The black eye is on the left, so one never hides the other.
const PW=68,PH=80;
const PORT_KEY={ink:1,skin:2,shirt:3,white:4,hair:5,hat:6,cloth:7,blood:8,bruise:9,burn:10,stub:11,scar:12,lens:13,dirt:14,freck:15,over:16,overD:17,under:18,trim:19};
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
  C[K.ink]=rgb(PORT_CFG.ink);C[K.skin]=skin;{const b=baseOf(L),o=overHex(L),s=rgb(wearOf(L,'shirt')[2]);C[K.shirt]=GARMENTS[b].c&&b!=='overalls'?rgb(baseHex(L)):s;C[K.under]=rgb(baseHex(L));C[K.over]=rgb(o||'#5c4431');C[K.overD]=dim(C[K.over],.74);C[K.trim]=[176,140,84]}C[K.white]=mx([190,176,144],skin,.3);C[K.hair]=hair;C[K.hat]=hat;C[K.cloth]=[172,156,128];C[K.blood]=[104,22,16];
  C[K.bruise]=mx([92,58,74],skin,.12);C[K.burn]=mx([150,92,80],skin,.3);C[K.stub]=mx(dim(skin,.74),hair,.16);C[K.scar]=mx([204,152,128],skin,.25);C[K.lens]=[40,34,32];C[K.dirt]=dim(skin,.78);C[K.freck]=dim(skin,.76);
  return S.dead?C.map(c=>gray(c,.55)):C}
// the bust is drawn in shirt and braces. Anything else is cut out of that: flat shapes with an ink edge, inside the outline that is already there
function dressBust(P,L){const b=baseOf(L),o=overOf(L);if(b==='suspenders'&&!o)return;const at=(x,y)=>P[y*W+x],y0=112,sh=v=>v===K.shirt;
  let sx=0,n=0;for(let y=H-30;y<H-6;y++)for(let x=30;x<W-30;x++)if(at(x,y)===K.skin){sx+=x;n++}const cx=n?sx/n:W/2;
  // where the braces run: a band of ink with shirt on both sides, well away from the neck
  const br=[[],[]];for(let y=y0;y<H;y++)for(let x=1;x<W;x++){if(at(x,y)!==K.ink||!sh(at(x-1,y)))continue;let e=x;while(e<W&&at(e,y)===K.ink)e++;if(e<W&&sh(at(e,y))&&e-x>2&&e-x<13&&Math.abs((x+e)/2-cx)>25)br[(x+e)/2>cx?1:0].push([y,x,e-1]);x=e}
  const line=q=>{if(q.length<3)return null;let a=0,c=0,m=0,k=0;for(const [y,x,e] of q){a+=y;c+=(x+e)/2}a/=q.length;c/=q.length;for(const [y,x,e] of q){m+=(y-a)*((x+e)/2-c);k+=(y-a)**2}const s=k?m/k:0;return y=>c+s*(y-a)};
  const bl=line(br[0])||(()=>cx-45),bR=line(br[1])||(()=>cx+45),mid=(s,y)=>s?bR(y):bl(y),strap=b==='overalls',tank=b==='tank';
  // first the braces: gone, or the wider straps of overalls
  for(const s of [0,1])for(const [y,x,e] of br[s])for(let i=x;i<=e;i++)P[y*W+i]=K.shirt;
  // the odd ends of them, where they meet the outline of the shoulder or the edge of the picture
  for(let y=y0;y<H;y++)for(const s of [0,1]){const c=mid(s,y);for(let x=Math.round(c-7);x<=c+7;x++)if(x>0&&x<W-1&&at(x,y)===K.ink&&(sh(at(x,Math.max(0,y-1)))||sh(at(x,Math.max(0,y-2)))||sh(at(x,Math.max(0,y-3)))))P[y*W+x]=K.shirt}
  const cloth=new Uint8Array(W*H);for(let i=y0*W;i<W*H;i++)cloth[i]=sh(P[i])?1:0;
  // the little folds of the shirt collar go, for things that have no collar: short strokes of ink with cloth all round
  const noCollar=()=>{const seen=new Uint8Array(W*H);for(let i=y0*W;i<W*H;i++){if(P[i]!==K.ink||seen[i])continue;const q=[i];seen[i]=1;let edge=0;for(let k=0;k<q.length;k++){const j=q[k],x=j%W;for(const d of [-1,1,-W,W]){const t=j+d;if(t<0||t>=W*H||d===-1&&!x||d===1&&x===W-1)continue;if(P[t]===K.ink){if(!seen[t]){seen[t]=1;q.push(t)}}else if(!cloth[t])edge++}}if(q.length<260&&edge<q.length*.3)for(const j of q){P[j]=K.shirt;cloth[j]=1}}};
  const side=x=>x<cx?0:1,out=(x,y)=>side(x)?x-bR(y):bl(y)-x;               // how far outside the line of the braces, + is toward the shoulder
  if(b==='sweater'||tank)noCollar();
  if(b==='sweater'){for(let y=y0;y<H;y++)for(let x=0;x<W;x++)if(cloth[y*W+x]){let near=0;for(let r=1;r<8&&!near;r++)for(const [a,c] of [[r,0],[-r,0],[0,-r]]){const X=x+a,Y=y+c;if(X>=0&&X<W&&(P[Y*W+X]===K.skin))near=r}if(near===7)P[y*W+x]=K.ink}}
  if(tank)for(let y=y0;y<H;y++)for(let x=0;x<W;x++)if(cloth[y*W+x]){const q=Math.abs(out(x,y));P[y*W+x]=q<6?K.shirt:q<8?K.ink:y>H-5&&Math.abs(x-cx)<38?K.shirt:K.skin}
  if(strap)for(let y=y0;y<H;y++)for(let x=0;x<W;x++)if(cloth[y*W+x]){const q=Math.abs(out(x,y));if(q<6)P[y*W+x]=K.under;else if(q<8)P[y*W+x]=K.ink}
  if(!o)return;
  const wrap=o==='poncho'||o==='cloak';if(wrap)noCollar();
  for(let y=y0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(!cloth[i]&&!(P[i]===K.under))continue;const t=(y-y0)/(H-y0),q=out(x,y);let v=0;
    if(wrap){v=K.over;if(o==='cloak'){if([.3,1.1,1.9].some((a,k)=>Math.abs(q-(-20+a*22)-t*8*(k-1))<1.1)&&y>y0+22+Math.abs(q)*.2)v=K.ink;if(q<-26)v=K.overD}else{if(Math.abs(q+17)<2.2)v=K.trim;if(Math.abs(q+13.6)<1.1||Math.abs(q+20.4)<1.1)v=K.overD;if(Math.abs(q-9)<1&&y>y0+20)v=K.ink}}
    else if(o==='vest'){const a=-9-t*6;if(q>a&&q<9)v=K.over;if(Math.abs(q-a)<1.1||Math.abs(q-9)<1.2)v=K.ink;if(v===K.over&&q>5)v=K.overD}
    else if(o==='cardigan'){const a=-8-t*8;if(q>a)v=K.over;if(q>a&&q<a+5)v=K.overD;if(Math.abs(q-a)<1.1)v=K.ink;if(Math.abs(q-a-6)<.8)v=K.ink}
    else{const big=o==='greatcoat',a=-9-t*(big?12:8),w=big?17:12,lap=a+w-Math.abs(y-(H-14))*.12;if(q>a)v=K.over;if(q>lap&&q<lap+4)v=K.overD;if(Math.abs(q-a)<1.2||Math.abs(q-lap)<1.1)v=K.ink;
      if(Math.abs(y-(H-16)-(q-a)*.45)<1.1&&q>a+w*.45&&q<lap)v=K.ink;                                    // the notch
      if(o==='scrap'&&q>lap+6){const p=((x>>4)+(y>>4)*3)%5;if(p===1)v=K.under===v?v:K.overD;if(y%14===0&&x%4<2)v=K.trim}}
    if(v)P[i]=v}
  if(o==='cloak'&&P[(H-7)*W+Math.round(cx)]!==K.skin)for(let y=-3;y<=3;y++)for(let x=-4;x<=4;x++){const X=Math.round(cx)+x,Y=H-7+y;if(x*x+y*y*1.6<17)P[Y*W+X]=x*x+y*y*1.6<9?K.trim:K.ink}}
function paint(L,S){
  const f=headFace(L),A=sheet(f);if(!A)return null;const M=PORT_ART[f].m,E=PORT_ART[f].e,inj=cl(S.inj||0),P=new Uint8Array(W*H),marks=L.marks||[],has=k=>marks.includes(k),hat=L.head&&L.head!=='none'?L.head:null,band=S.band>=1;
  const each=(k,fn)=>{const m=M[k];if(!m)return;for(let y=0;y<m[3];y++)for(let x=0;x<m[2];x++){const v=A.d[(m[1]+y)*A.w+m[0]+x];if(v)fn((m[5]+y)*W+m[4]+x,v)}};
  const put=k=>each(k,(i,v)=>P[i]=v),onSkin=k=>each(k,(i,v)=>{if(P[i]===K.skin||P[i]===K.stub)P[i]=v});
  put('bust');dressBust(P,L);if(L.sex!=='f'&&L.facial==='stubble')onSkin('s_stubble');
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
    else if(v===K.skin||v===K.shirt||v===K.stub||v>=K.over){if(gr>.05&&n(x,y,11)*.75+n(x,y,4)*.25>cut)q=dim(q,.8)}
    D[i*4]=q[0];D[i*4+1]=q[1];D[i*4+2]=q[2];D[i*4+3]=255}
  g.putImageData(im,0,0);if(L.build!=='sturdy'||L.sex==='f')return c;
  const w=document.createElement('canvas');w.width=W;w.height=H;const o=w.getContext('2d');o.imageSmoothingEnabled=false;o.drawImage(c,-4,0,W+8,H);return w}   // a sturdy build fills a little more of the frame
const cache=new Map();let last=null;
// the finished picture, 136 x 160. While a face is still loading you get the last one
return{W,H,get(L,S){const k=JSON.stringify(L)+'|'+[Math.round((S.inj||0)*20),Math.round((S.grime||0)*10),S.band|0,S.dead?1:0].join(',');let c=cache.get(k);if(c)return last=c;
  c=paint(L,{...S,inj:Math.round((S.inj||0)*20)/20});if(!c)return last||(last=Object.assign(document.createElement('canvas'),{width:W,height:H}));
  cache.set(k,c);if(cache.size>8)cache.delete(cache.keys().next().value);return last=c}}})();

function condWord(hp,dead){return dead?'Dead':hp>=88?'Unhurt':hp>=70?'Scraped':hp>=52?'Bruised':hp>=34?'Bloodied':hp>=18?'Badly hurt':'Near death'}

