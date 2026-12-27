// ---------- dressing people: takes one frame of the survivor's own art and puts somebody else's face, build and clothes on it ----------
// Pure pixel work, no canvas and nothing from the rest of the game but HERO_PARTS, because it also runs in a worker (see draw-people.js): a frame is an Int32Array of 134 x 112 colours (0xRRGGBB, -1 = empty) with the feet at (67,103).
// The drawing of each garment was worked out in tools/art/people (people.py, faces16.py, wardrobe.py); keep the two the same.
const folkTools=function(HERO_PARTS){
const W=134,H=112,N=W*H,K=0x120e0a,cl=(v,a,b)=>v<a?a:v>b?b:v;
const rgb=(r,g,b)=>r<<16|g<<8|b,R_=c=>c>>16,G_=c=>c>>8&255,B_=c=>c&255,lum=c=>.299*(c>>16)+.587*(c>>8&255)+.114*(c&255),sum=c=>(c>>16)+(c>>8&255)+(c&255);
const h=s=>s.split(' ').map(x=>parseInt(x,16)),hx=c=>parseInt(c.slice(1),16);
const C={brown:h('33241b 4a3528 634938 7c5f4a'),dark:h('1f1d1f 2f2c2e 423e40 575254'),boot:h('2a1f19 40302a 58443a 725a4b'),steel:h('3c3f42 5c6064 7d8286 9a9fa1'),plate:h('3c3f42 5a5e61 777c7f 969b9c'),apron:h('6c6352 8f856d b1a689 cbc0a2')};
const SK=h('6b4d3b 946e55 b98f70 d0a987'),SKB=[['cfa884',.55,.76,.96,1.08],['bd9270',.55,.76,.97,1.1],['a67653',.54,.76,.98,1.13],['8a5c3f',.54,.76,1,1.16],['6d4730',.54,.77,1,1.2],['543627',.56,.78,1,1.24]];
const SKIN=SKB.map(([c,...q])=>{const v=parseInt(c,16);return q.map(k=>rgb(...[R_(v),G_(v),B_(v)].map(x=>Math.min(232,x*k)|0)))});SKIN[1]=null;SKIN[9]=h('655949 8a7e66 aa9e7e c2b796');        // 1 = the skin he was drawn with
const HC={'#1e1a16':h('191716 292624 3b3735 4f4a46')};
const r4c=new Map();
function R4(c){if(Array.isArray(c))return c;if(C[c])return C[c];let r=r4c.get(c);if(r)return r;const v=hx(c);let b=[R_(v),G_(v),B_(v)];const m=Math.min(1,178/Math.max(1,(b[0]+b[1]+b[2])/3));b=b.map(x=>x*m);
  r=[[.5,2],[.74,3],[1,4],[1.2,8]].map(([k,q])=>rgb(...b.map(x=>cl(x*k+q,0,225)|0)));r4c.set(c,r);return r}
const hairR=c=>HC[c]||R4(c);
// ---- small tools on masks
const M=()=>new Uint8Array(N),px=(x,y)=>y*W+x;
function dil(m,e8,n=1){let a=m;for(;n--;){const o=a.slice();for(let i=0;i<N;i++){if(!a[i])continue;const x=i%W,l=x>0,r=x<W-1,u=i>=W,d=i<N-W;if(l)o[i-1]=1;if(r)o[i+1]=1;if(u)o[i-W]=1;if(d)o[i+W]=1;if(e8){if(l&&u)o[i-W-1]=1;if(r&&u)o[i-W+1]=1;if(l&&d)o[i+W-1]=1;if(r&&d)o[i+W+1]=1}}a=o}return a}
function comps(m,e8){const id=new Int32Array(N),L=[];for(let s=0;s<N;s++){if(!m[s]||id[s])continue;const c=[s];id[s]=L.length+1;for(let q=0;q<c.length;q++){const i=c[q],x=i%W;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){if(!a&&!b||!e8&&a&&b)continue;const X=x+a,j=i+a+b*W;if(X<0||X>=W||j<0||j>=N||!m[j]||id[j])continue;id[j]=id[s];c.push(j)}}L.push(c)}return L}
const pct=(v,q)=>{const p=(v.length-1)*q/100,i=Math.floor(p),f=p-i;return i+1<v.length?v[i]+(v[i+1]-v[i])*f:v[i]};
// paint a part in four shades, light where the drawing was light
function shade(o,m,R,q){const v=[];for(let i=0;i<N;i++)if(m[i])v.push(o[i]<0?0:lum(o[i]));if(!v.length)return;const s=Float64Array.from(v).sort(),t=q.map(x=>pct(s,x));let k=0;for(let i=0;i<N;i++)if(m[i]){const l=v[k++];o[i]=R[(l>=t[0])+(l>=t[1])+(l>=t[2])]}}
function ring(o){const s=M();for(let i=0;i<N;i++)s[i]=o[i]>=0&&o[i]!==K?1:0;const r=dil(s);for(let i=0;i<N;i++)if(r[i]&&!s[i]&&o[i]<0)o[i]=K;return o}
const skinOn=(o,m,S)=>{const R=SKIN[S];if(!R)return;for(let i=0;i<N;i++)if(m[i]){const l=lum(o[i]);o[i]=R[(l>=90)+(l>=125)+(l>=150)]}};
// ---- which part of him each pixel is: 1 ink, 2 skin, 3 shirt, 4 braces, 5 trousers, 6 boots, 7 what he holds
let PM=null;const pm=c=>{if(!PM){PM=new Map();const T={hair:8,skin:2,shirt:3,braces:4,trousers:5,boots:6,hat:9};for(const k in HERO_PARTS)for(const v of HERO_PARTS[k])PM.set(v,T[k])}return PM.get(c)||0};
const near=(m,i,f)=>{const x=i%W;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const X=x+a,j=i+a+b*W;if((a||b)&&X>=0&&X<W&&j>=0&&j<N&&f(m[j]))return true}return false};
function labels(a,armed){const p=M(),u=M();
  for(let i=0;i<N;i++)if(a[i]>=0){const q=pm(a[i]);p[i]=q||1;if(armed&&(!q||q>7)&&sum(a[i])>=75)u[i]=1}
  if(armed)for(const c of comps(u,1)){let big=0,x0=W,x1=0,y0=H,y1=0,tr=0,cla=0;for(const i of c){const x=i%W,y=i/W|0;if(sum(a[i])>=140)big++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;if(near(p,i,v=>v===5||v===4))tr++;if(Math.abs(R_(a[i])-B_(a[i]))<14)cla++}
    if(!big||c.length<3&&!cla){for(const i of c)p[i]=1;continue}
    const w=x1-x0+1,hh=y1-y0+1;if(y0>=76&&w<12&&hh<12&&c.length>=.4*w*hh&&tr)continue;if(y0>=91)continue;if(c.length<=4&&y0>=65&&y1<=73&&tr)continue;for(const i of c)p[i]=7}
  const k=M(),bt=M();for(let i=0;i<N;i++){k[i]=p[i]===1&&!(armed&&u[i]&&sum(a[i])<140)?1:0;bt[i]=p[i]===6?1:0}const bd=dil(bt,1);
  for(let i=0;i<N;i++){if(k[i]&&sum(a[i])>=140)p[i]=Math.abs(R_(a[i])-B_(a[i]))<14?4:bd[i]?6:5;if(p[i]>7)p[i]=armed&&i<74*W?7:5;if(p[i]===5&&i<66*W)p[i]=4}
  const s=M();for(let i=0;i<N;i++)s[i]=p[i]===2?1:0;for(const c of comps(s,1))if(c.length<10)for(const i of c)if(i>=70*W)p[i]=5;
  for(let i=0;i<N;i++)s[i]=p[i]===5?1:0;for(const c of comps(s,0))if(c.length<25)for(const i of c)if(i<84*W)p[i]=3;return p}
// ---- build: a woman is two columns narrower and two rows shorter, a heavy man wider
const df=(p,q)=>p===q?0:p<0||q<0?999:Math.abs(R_(p)-R_(q))+Math.abs(G_(p)-G_(q))+Math.abs(B_(p)-B_(q));
function best(lo,hi,f){let b=lo,v=1e9;for(let x=lo;x<=hi;x++){const c=f(x);if(c<v){v=c;b=x}}return b}
const colC=(a,x,y0,y1)=>{let n=0;for(let y=y0;y<y1;y++)if(df(a[y*W+x],a[y*W+x+1])>30)n++;return n};
const cutCol=(a,x)=>{for(let y=0;y<H;y++){const r=y*W;if(x<67)a.copyWithin(r+1,r,r+x);else a.copyWithin(r+x,r+x+1,r+W)}};
const dupCol=(a,x)=>{for(let y=0;y<H;y++){const r=y*W;if(x<67)a.copyWithin(r,r+1,r+x+1);else a.copyWithin(r+x+1,r+x,r+W-1)}};
const cutRow=(a,y)=>a.copyWithin(W,0,y*W);
function slim(L,d){const a=L[0],fb=d===0||d===4,win=fb?[[61,65],[69,73],[53,56],[78,81]]:[[62,66],[67,71]];
  win.forEach(([lo,hi],i)=>{const x=best(lo,hi,x=>i<2?colC(a,x,53,103):colC(a,x,56,80));for(const m of L)cutCol(m,x)});
  for(const [lo,hi] of [[61,66],[84,89]]){const y=best(lo,hi,y=>{let n=0;for(let x=0;x<W;x++)if(df(a[y*W+x],a[y*W+W+x])>30)n++;return n});for(const m of L)cutRow(m,y)}}
function broad(L,d){const a=L[0],fb=d===0||d===4;for(const [lo,hi] of (fb?[[61,65],[69,73],[53,56],[78,81]]:[[62,65],[67,70]])){const x=best(lo,hi,x=>colC(a,x,53,103));for(const m of L)dupCol(m,x)}}
// ---- heads
const DKN=0x4a3426,LIP=0x864c40,LIP2=0xa86858,RED=0xbe7e64,WHT=0xbab4a2,NS=0x805e48,SC=0xdab49e,MO=0x38261e,L1=0x82302c,L2=0xa0443c;
const MEN={veteran:'heavy dark mid down strong scar,stubble',scarecrow:'thin tired long flat pointed gaunt',bulldog:'heavy dark broad down wide',brawler:'angled dark bent wide strong stubble',farmhand:'flat open broad smirk round freckles',gambler:'arched dark mid smirk pointed',greenhorn:'sad open mid flat narrow',preacher:'flat tired long flat long gaunt'},
 LADIES={widow:'sad tired small lips narrow gaunt',nurse:'thin dark small lips round',drifter:'angled narrow mid full pointed scar',matron:'flat dark small lips wide rosy',homesteader:'flat dark small full round freckles',schoolmarm:'thin narrow mid thin narrow',grandmother:'thin narrow small thin round folds',barmaid:'arched dark small red round mole'};
const run=(a,b,y)=>{const o=[];for(let x=a;x<=b;x++)o.push([x,y]);return o},on=(c,...P)=>P.flatMap(p=>Array.isArray(p[0])?p.map(q=>[q[0],q[1],c]):[[p[0],p[1],c]]);
const MOUTH={flat:[on(MO,run(65,68,50)),on(MO,run(59,61,50)),on(MO,run(59,60,50))],wide:[on(MO,run(64,70,50)),on(MO,run(59,62,50)),on(MO,run(59,61,50))],
 down:[[...on(MO,run(65,69,50)),[64,51,-1],[70,51,-1]],[...on(MO,run(59,61,50)),[62,51,-1]],[...on(MO,run(59,60,50)),[61,51,-1]]],smirk:[[...on(MO,run(65,68,50)),[69,49,MO]],[[59,50,MO],[60,50,MO],[61,49,MO]],[[59,50,MO],[60,49,MO]]],
 lips:[[...on(LIP,run(66,68,49)),...on(LIP2,run(66,68,50))],[...on(LIP,run(59,60,49)),...on(LIP2,run(59,60,50))],[[59,49,LIP],[59,50,LIP2]]],full:[[...on(LIP,run(65,69,49)),...on(LIP2,run(66,68,50))],[...on(LIP,run(59,61,49)),...on(LIP2,run(59,60,50))],[...on(LIP,run(59,60,49)),[59,50,LIP2]]],
 red:[[...on(L1,run(65,69,49)),...on(L2,run(66,68,50))],[...on(L1,run(59,61,49)),...on(L2,run(59,60,50))],[...on(L1,run(59,60,49)),[59,50,L2]]],thin:[on(LIP,run(65,69,50)),on(LIP,run(59,61,50)),on(LIP,run(59,60,50))]};
const t2=s=>s.split(' ').map(q=>q.split(',').map(Number)).map(([x,y,c])=>[x,y,c<0?c:-2]),t1=(a,b)=>run(a,b,51).map(([x,y])=>[x,y,-1]);
const MARK={gaunt:[t2('62,48 62,49 63,50 72,48 72,49 71,50 62,47 72,47'),t2('65,48 65,49 64,50 66,47'),t2('62,48 62,49 61,50')],folds:[t2('64,49 63,50 70,49 71,50'),t2('62,49 63,50'),t2('61,49 62,50')],
 freckles:[t2('63,47 65,47 69,47 71,47'),t2('63,47 65,47'),t2('60,47 62,47')],rosy:[on(RED,[62,47],[63,47],[71,47],[72,47]),on(RED,[64,47],[65,47]),on(RED,[61,47],[62,47])],scar:[on(SC,[71,41],[71,42],[71,43],[71,46],[71,47]),on(SC,[65,41],[65,42],[65,43],[65,46],[65,47]),on(SC,[61,42],[61,43],[61,46],[61,47])],
 stubble:[[...t1(62,72),...t2('62,50 63,50 71,50 72,50 62,49 72,49 64,49 70,49')],[...t1(60,67),...t2('64,50 65,50 66,50 66,49')],[...t1(59,64),...t2('62,50 63,50 63,49')]],mole:[[[70,49,MO]],[[62,48,MO]],[[61,48,MO]]]};
const isHair=c=>c>=0&&pm(c)===8,isHat=c=>c>=0&&pm(c)===9,isSk=c=>c>=0&&pm(c)===2;
function wipe(o,d){const [x0,x1]=[[61,73],[59,68],[57,65]][d];for(let y=39;y<52;y++)for(let x=x0;x<=x1;x++){const i=px(x,y);if(o[i]<0||y<43&&isHair(o[i]))continue;if(d===2&&x<(y===47?57:y<48||y>49?58:59))continue;if(sum(o[i])<75&&(y<43||x===x0&&d===2))continue;o[i]=SK[2]}
  if(d===0)for(let y=44;y<51;y++)o[px(73,y)]=SK[1];for(let x=x0;x<=x1;x++){const i=px(x,51);if(o[i]>=0&&sum(o[i])>=75)o[i]=SK[1]}}
function face(o,d,F,R,fem,ec,sq,shut){const [b,lid,nose,mouth,jw,mk]=F,jaw=sq?'square':jw;
  const p=(x,y,c,ov)=>{const i=px(x,y);if((o[i]>=0||ov)&&!(y<43&&isHair(o[i])))o[i]=c<0?SK[-c-1]:c};
  const L=sum(R[0])/3;let B0=L<55?R[0]:0x4a4036,B1=L<55?R[1]:0x706658;if(L<34){B0=0x1e1816;B1=0x342a26}
  const E=[[[64,-1,3],[70,1,3]],[[63,1,3],[60,-1,2]],[[59,1,3]]][d];
  E.forEach(([x,s,n],q)=>{const X=[];for(let i=0;i<n;i++)X.push(x+s*i);const Z=n===3?[...X,X[2]+s]:X;
    if(!fem){const sh=lid==='open'?-2:-1;for(const z of X)p(z,44,sh);X.forEach((z,i)=>p(z,45,(n===3?[K,ec,K]:[ec,K])[i]));for(const z of X)p(z,46,-2);if(lid==='tired'){p(X[0],46,-1);p(n===3?X[1]:X[0],46,-1)}if(lid==='open')p(X[n-1],46,-3)}
    else{for(const z of X)p(z,44,K);const sq3=lid==='narrow'?[K,ec,K]:d===0||q?[WHT,ec,K]:[ec,WHT,K];X.forEach((z,i)=>p(z,45,(n===3?sq3:[ec,K])[i]));if(lid==='tired')for(const z of X)p(z,46,-2)}
    if(b==='flat')for(const z of Z)p(z,43,fem?B1:B0);else if(b==='heavy')for(const z of Z){p(z,43,B0);p(z,42,B1)}else if(b==='thin')for(const z of X)p(z,fem?42:43,B1);else if(b==='angled')Z.forEach((z,i)=>p(z,i<2?43:42,B0));else if(b==='arched')Z.forEach((z,i)=>p(z,i===1||i===2?42:43,B1));else if(b==='sad')X.forEach((z,i)=>p(z,i===0?42:43,fem?B1:B0))});
  if(shut)E.forEach(([x,s,n])=>{for(let i=0;i<n;i++){p(x+s*i,44,-2);p(x+s*i,45,-1);p(x+s*i,46,0x3a2820)}});
  const ns=fem?-2:NS;
  if(d===0){const w={small:[67],mid:[66,67],broad:[66,67,68],long:[66,67],bent:[66,67]}[nose],y0={small:46,mid:44,broad:45,long:43,bent:43}[nose];for(let y=y0-1;y<47;y++)for(const x of w)p(x+(nose==='bent'&&y>44?1:0),y,-4);for(const x of {small:[66,67],mid:[66,67,68],broad:[65,66,67,68],long:[66,67,68],bent:[67,68,69]}[nose])p(x,47,ns);if(nose==='bent'){p(68,44,-2);p(68,45,-2)}}
  else if(d===1){for(let y=nose==='small'?46:44;y<48;y++)p(61,y,-4);if(nose!=='small'){p(60,46,-4);p(60,47,-4)}p(60,48,ns);p(61,48,ns);if('broad long bent'.includes(nose))p(58,47,-3,1);if(nose==='long'||nose==='bent')p(58,46,-3,1);if(nose==='broad')p(62,48,NS)}
  else{if('broad long bent'.includes(nose)){p(56,47,-3,1);p(57,46,-3,1)}if(nose==='bent')p(57,45,-3,1);if(nose==='broad')p(58,48,-1)}
  for(const [x,y,c] of MOUTH[mouth][d])p(x,y,c);if(mk)for(const k of mk.split(','))for(const [x,y,c] of MARK[k][d])p(x,y,c);
  const clr=(x,y)=>o[px(x,y)]=-1;
  if((jaw==='narrow'||jaw==='round'||jaw==='pointed')&&d===0){const T={round:[[51,1]],narrow:[[50,1],[51,1]],pointed:[[49,1],[50,1],[51,2]]}[jaw];for(const [y,t] of T){for(let i=0;i<t;i++){clr(60+i,y);clr(74-i,y)}p(60+t,y,K,1);p(74-t,y,K,1)}const t=T[T.length-1][1];for(let i=0;i<t;i++){clr(60+i,52);clr(74-i,52)}}
  if(jaw==='pointed'&&d===1){clr(58,51);p(59,51,K)}
  if(jaw==='wide'&&d===0){for(let y=48;y<52;y++){p(60,y,y<51?-3:-2,1);p(74,y,-2,1);p(59,y,K,1);p(75,y,K,1)}p(60,52,K,1);p(74,52,K,1)}
  if((jaw==='strong'||jaw==='wide')&&d){p(58,50,-3,1);p(58,51,-2,1);if(d===2)p(57,51,K,1);p(58,52,K,1)}
  if(jaw==='long'){const [a,e]=d===0?[62,72]:d===1?[59,66]:[59,64];for(let x=a;x<=e;x++){p(x,52,-2,1);p(x,53,K,1)}if(d===0){p(61,52,K,1);p(73,52,K,1)}else{p(58,52,K,1);p(e+1,52,K,1)}}}
const COLLAR=new Set(h('c0ae8c a89576 887559 6d5c48'));
// glasses or an eye patch, on a finished head
function eyewear(o,d,f){
  if(f.glasses&&d<3){const g=0x3a342e;for(const [a,b] of [[[61,65],[69,73]],[[62,66],[59,60]],[[58,62]]][d]){for(let x=a;x<=b;x++)for(let y=44;y<47;y++){const i=px(x,y);if(o[i]>=0&&(y!==45||x===a||x===b))o[i]=g}if(b-a>2)o[px(a+1,45)]=0xb0b6ac}for(const x of [[66,67,68],[67,68,69,70],[63,64,65,66]][d])if(o[px(x,45)]>=0)o[px(x,45)]=g}
  if(f.patch&&d<3&&!(d===2&&f.flip)){const e=f.flip&&d===1?[59,60]:[[69,72],[63,66],[59,62]][d];for(let x=e[0];x<=e[1];x++)for(let y=44;y<47;y++)if(o[px(x,y)]>=0)o[px(x,y)]=0x1a1614;for(const [x,y] of [[[68,43],[67,42],[66,41],[65,40],[73,45]],[[62,43],[61,42],[67,45],[68,45]],[[63,45],[64,45],[65,45],[58,43]]][d])if(o[px(x,y)]>=0&&o[px(x,y)]!==K)o[px(x,y)]=0x1a1614}}
// his whole head from one side. get(name) gives a head layer from the survivor's sheet
function head(d,f,got){const get=k=>{let q=got(k);if(q){q=q.slice();for(let i=0;i<N;i++)if(q[i]>=0&&sum(q[i])<75&&!pm(q[i]))q[i]=K}return q};const HR=hairR(f.hairC);let o=(get(d+'h_'+f.hair)||get(d+'h_messy')).slice();const fem=f.fem;
  if(d<=3){const q=get(d+'b_none');if(q)for(let i=0;i<N;i++)if(q[i]>=0)o[i]=q[i]}
  const col=M();for(let y=38;y<=48;y++)for(let x=0;x<W;x++){const i=px(x,y);if(o[i]>=0&&R_(o[i])>210)o[i]=SK[2]}for(let i=51*W;i<N;i++)if(COLLAR.has(o[i]))col[i]=1;
  if(d<3)wipe(o,d);const hr=M();for(let i=0;i<N;i++){hr[i]=isHair(o[i])?1:0;if(hr[i]&&d<3){const x=i%W,y=i/W|0;if(y>=43&&x>=[61,59,57][d]&&x<=[73,65,62][d])hr[i]=0}}
  const h0=o.slice();shade(o,hr,HR,[15,55,88]);
  if(d<3){const t=h0.slice();face(t,d,f.face,HR,fem,f.eye,f.facial==='beard',f.shut);for(let i=0;i<N;i++)if(t[i]!==h0[i]&&!hr[i])o[i]=t[i]}
  const sk=M();for(let i=0;i<N;i++){sk[i]=isSk(o[i])||SK.includes(o[i])?1:0;}skinOn(o,sk,f.skin);
  if((f.facial==='beard'||f.facial==='mustache')&&d!==4){const q=get(d+'b_'+f.facial);if(q){const bm=M();for(let i=0;i<N;i++)if(isHair(q[i])){bm[i]=1;o[i]=q[i]}shade(o,bm,HR,[8,52,92]);for(let i=0;i<N;i++)if(q[i]>=0&&sum(q[i])<75){o[i]=K;col[i]=0}else if(bm[i])col[i]=0}}
  if(f.hat&&f.hat!=='none'){const hel=f.hat==='helmet',nm=hel?'bowler':f.hat;let q=get(d+'t_'+nm);const cut=get(d+'c_'+nm);if(q){q=q.slice();let y0=H,y1=0;for(let i=0;i<N;i++)if(q[i]>=0){const y=i/W|0;if(y<y0)y0=y;if(y>y1)y1=y}
    const cm=M();for(let i=0;i<N;i++)cm[i]=cut&&cut[i]>=0||hel&&q[i]>=0?1:0;
    if(hel){const n=new Int32Array(N).fill(-1),keep=[];for(let y=y0;y<=y1;y++)if(y!==y0+4&&y!==y0+6&&y!==y0+8)keep.push(y);keep.forEach((y,j)=>n.set(q.subarray(y*W,y*W+W),(y1+1-keep.length+j)*W));q=n;
      for(let y=y1-3;y<y1;y++){let a=-1,b=-1;for(let x=0;x<W;x++)if(q[px(x,y)]>=0){if(a<0)a=x;b=x}if(b-a>19){const e1=q[px(a+1,y)],e2=q[px(b-1,y)];for(let k=0;k<3;k++){q[px(a-2+k,y)]=e1;q[px(b+k,y)]=e2}q[px(a-3,y)]=K;q[px(b+3,y)]=K}}
      const hh=get(d+'h_'+f.hair);for(let i=0;i<(y1-3)*W;i++)if(i<43*W&&q[i]<0&&hh&&isHair(hh[i]))o[i]=-1}
    for(let i=0;i<N;i++)if(cm[i])o[i]=-1;const T=R4(f.hatC);
    if(f.hat==='hood'&&d<3)for(let i=0;i<45*W;i++)if(o[i]>=0&&q[i]<0&&(i<42*W||d===1&&i%W<59))o[i]=T[0];
    const ht=M();for(let i=0;i<N;i++)ht[i]=isHat(q[i])?1:0;shade(q,ht,T,[18,50,88]);for(let i=0;i<N;i++){if(q[i]>=0)o[i]=q[i];if(q[i]>=0||cm[i])col[i]=0}}}
  ring(o);
  eyewear(o,d,f);
  shade(o,col,R4(f.collar),[10,40,70]);return o}
// ---- the clothes. a: the frame with no head. off: how far his head sits from its place. leg: [left, right, row] of his belt in the legs under this frame
const BRASS=0xa88c54;let LAST=null;
function front(o,ov,f,R,SKN){const slv=f.coat||f.over||f.knit||f.wrap,Q=f.tank?SKN:slv?R4(slv):R,m=M(),s=M();for(let i=0;i<N;i++){if(ov[i]<0)continue;const q=pm(ov[i]);o[i]=sum(ov[i])<75?K:ov[i];if(q===3||q===4)m[i]=1;else if(q===2)s[i]=1}for(let i=0;i<N;i++)if(m[i]){const l=lum(ov[i]);o[i]=Q[(l>=100)+(l>=130)+(l>=160)]}if(f.gloves==='work'){for(let i=0;i<N;i++)if(s[i]){const l=lum(ov[i]);o[i]=R4('#6a5238')[(l>=90)+(l>=125)+(l>=150)]}}else skinOn(o,s,f.skin)}
function dress(a0,d,off,f,hd,ov,leg,armed){
  const a=a0.slice(),p=labels(a,armed),raw=a.slice(),lay=[a,p,raw];let dy=off[1];if(f.fem){slim(lay,d);dy+=2}else if(f.sturdy)broad(lay,d);
  for(let i=0;i<N;i++)if(a[i]>=0&&sum(a[i])<75)a[i]=K;const o=a.slice(),is=v=>{const m=M();for(let i=0;i<N;i++)m[i]=p[i]===v?1:0;return m};
  const ink=is(1),sk=is(2),sh=is(3),br=is(4),tr=is(5),bt=is(6),wp=is(7);skinOn(o,sk,f.skin);
  let x0,x1,wy;const w1=70+off[1]+(f.fem?1:0);
  if(armed){[x0,x1,wy]=leg;if(f.fem){x0++;x1--;wy++}else if(f.sturdy){x0--;x1++}}
  else{wy=H;for(let i=67*W;i<N;i++)if(tr[i]){wy=i/W|0;break}const c=new Uint8Array(W+1);for(let y=wy+1;y<wy+6;y++)for(let x=0;x<W;x++)if(tr[px(x,y)])c[x]=1;let bl=0,s=-1;x0=61;x1=73;for(let x=0;x<=W;x++){if(c[x]&&s<0)s=x;else if(!c[x]&&s>=0){if(x-s>bl){bl=x-s;x0=s;x1=x-1}s=-1}}}
  if(d===2){if(!armed)wy=w1;x0=Math.min(x0,61);x1=Math.max(x1,72)}
  const cx=(x0+x1)/2,fx=[67,63,59,-99,-99][d],tear=M();
  {const t=M();for(let i=0;i<(wy-2)*W;i++){if(!sk[i])continue;const x=i%W;if(d===0||d===4?Math.abs(x-67)>6:d===3?x<62:x>69)t[i]=1}if(!armed)tear.set(t);else for(const c of comps(sk,1))if(c.length<12)for(const i of c)if(t[i])tear[i]=1;for(let i=0;i<N;i++)if(tear[i])sh[i]=1}
  const R=R4(f.top);shade(o,sh,R,[16,40,62]);const each=fn=>{for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)fn(i,x,y)};
  if(f.strap)shade(o,br,R4(f.strap),[30,60,95]);else{const id=dil(ink);for(let i=0;i<N;i++)if(br[i])o[i]=id[i]&&i%W>cx?R[1]:R[2];if(d>=3)for(const c of comps(ink,1))if(c.length<7)for(const i of c)if(i<wy*W)o[i]=R[1]}
  const low=f.bareLegs?SKIN[f.skin]||SK:R4(f.low),BT=R4(f.boots);shade(o,tr,low,[25,55,88]);shade(o,bt,BT,[20,50,86]);
  // hands: every patch of skin that is not his neck
  const hands=M();if(!armed){for(let i=(wy-2)*W;i<N;i++)if(sk[i]&&!tear[i])hands[i]=1}else for(const c of comps(sk,1)){let nk=0;for(const i of c)if(i<(58+dy)*W&&Math.abs(i%W-(d===1?63:d===2?62:67))<5)nk++;if(nk>c.length*.35&&d<3||nk&&c.length<16)continue;for(const i of c)if(!tear[i])hands[i]=1}
  const cs=comps(hands,1).filter(c=>c.length>12);let fwd=false,inCs=M();for(const c of cs)for(const i of c)inCs[i]=1;
  if(d===2&&cs.length){let b=-1;for(const c of cs){let s=0;for(const i of c)s+=i%W;b=Math.max(b,s/c.length)}fwd=b<66}
  const Wd=f.fem?1:f.sturdy?-1:0,tm=[[60+Wd,74-Wd],[59,69],fwd?[70,77]:[58,65],[61+Wd,74-Wd],[59+Wd,75-Wd]][d],edge=(()=>{const e=M();for(let i=0;i<N;i++)e[i]=a[i]<0?1:0;return dil(e)})();
  const tor=M();each((i,x,y)=>{if(x>=tm[0]&&x<=tm[1]&&y<=wy&&o[i]>=0&&!edge[i]&&(sh[i]||br[i]||ink[i]&&y<wy))tor[i]=1});
  const inkD=dil(ink),arms=M();for(let i=0;i<N;i++)arms[i]=(sh[i]||br[i])&&!tor[i]?1:0;
  // how far down the forearm the sleeve runs, measured from the cloth
  const cut=new Map();for(const c of cs){let b=0,sx=0;for(const i of c){b=Math.max(b,i/W|0);sx+=i%W}const g={b,mx:sx/c.length,med:pct(Float64Array.from(c.map(i=>i%W)).sort(),50),far:null};
    if(armed){const D=new Map(),S=[];for(const i of c){const x=i%W;let n=0;for(let q=-2;q<3&&!n;q++)for(let e=-2;e<3;e++){const X=x+e,j=i+e+q*W;if(X>=0&&X<W&&j>=0&&j<N&&sh[j]){n=1;break}}if(n){D.set(i,0);S.push(i)}}const m=new Set(c);for(let q=0;q<S.length;q++){const i=S[q],x=i%W;for(const [e,j] of [[-1,i-1],[1,i+1],[0,i-W],[0,i+W]])if(x+e>=0&&x+e<W&&m.has(j)&&!D.has(j)){D.set(j,D.get(i)+1);S.push(j)}}let mx=0;for(const v of D.values())mx=Math.max(mx,v);g.far=D;g.max=mx}cut.set(c,g)}
  LAST={cs,cut,hands,wy,x0,x1,wp};
  const past=(c,i)=>{const g=cut.get(c);if(!g.far)return(i/W|0)-(g.b-7);const v=g.far.get(i);return v==null?9:v-(g.max-7)};           // below 0: forearm, 0: the wrist, above: the hand
  function sleeves(Q){shade(o,arms,Q,[16,40,72]);for(const c of cs){const g=cut.get(c),z=[];for(const i of c)if(past(c,i)<=0)z.push(i);if(!g.far)each((i,x,y)=>{if(hands[i]&&!inCs[i]&&y<=g.b-6&&Math.abs(x-g.mx)<7)z.push(i)});
    for(const i of z)o[i]=Q[2];for(const i of c)if(past(c,i)===0)o[i]=Q[1];for(const i of z)if(inkD[i]&&i%W>g.med)o[i]=Q[1]}}
  const SKN=SKIN[f.skin]||SK;
  if(f.legs==='knickers'){const S=R4('#8a7f68'),z=M();each((i,x,y)=>{if(tr[i]&&y>=85)z[i]=1});shade(o,z,S,[25,55,88]);each((i,x,y)=>{if(!tr[i])return;if(y===84)o[i]=low[0];if(y===83)o[i]=low[3];if(z[i]&&(y-85)%3===2)o[i]=S[1]})}
  else if(f.legs==='breeches'){const z=M();each((i,x,y)=>{if(tr[i]&&y>=83)z[i]=1});shade(o,z,BT,[25,60,90]);each((i,x,y)=>{if(!tr[i])return;if(y===83)o[i]=BT[3];if(y===84)o[i]=BT[1];if(y===82)o[i]=low[1]})}
  else if(f.legs==='ragged'){const z=M();each((i,x,y)=>{if(tr[i]&&y>=86+x*5%4)z[i]=1});shade(o,z,SKN,[25,55,88]);each((i,x,y)=>{if(!tr[i])return;if(y===85+x*5%4)o[i]=low[0];if(Math.abs(x-x0-3)<=1&&Math.abs(y-80)<=1||Math.abs(x-x1+3)<=1&&Math.abs(y-76)<=1)o[i]=SKN[2]})}
  if(f.tank){shade(o,arms,SKN,[18,48,82]);if(d<3)each((i,x,y)=>{if(tor[i]&&Math.abs(x-fx)<=3){if(y<57+dy)o[i]=SKN[2];if(y===57+dy)o[i]=R[1]}})}
  const before=o.slice(),vis=M(),MM=M();let hem=0;const rl=new Int16Array(H).fill(-1),rr=new Int16Array(H).fill(-1);
  if(f.skirt){const Q=R4(f.skirt);hem=(f.hem||92)+(dy<3?dy:2)-(f.fem?2:0);const hand=M(),arm=M();each((i,x,y)=>{if(sk[i]&&y>=wy-2&&!tear[i])hand[i]=1});const hD=dil(hand,1);each((i,x,y)=>{arm[i]=hand[i]||ink[i]&&hD[i]||(sh[i]||br[i])&&y>=wy?1:0});
    let l0=W,l1=-1;each((i,x,y)=>{if((tr[i]||bt[i])&&y>=hem-7&&y<=hem+1){if(x<l0)l0=x;if(x>l1)l1=x}});if(l1<0){l0=x0;l1=x1}const fl=f.flare==null?3:f.flare,b0=Math.max(Math.min(l0-1,x0-fl),x0-8),b1=Math.min(Math.max(l1+1,x1+fl),x1+8);
    each((i,x,y)=>{if(y>=wy&&y<=hem&&!arm[i])o[i]=-1});const rnd=v=>{const q=Math.floor(v),e=v-q;return e<.5?q:e>.5?q+1:q%2?q+1:q},U=new Float32Array(N);
    for(let y=wy;y<=hem;y++){const t=((y-wy)/(hem-wy))**.8,l=rnd(x0+(b0-x0)*t),r=rnd(x1+(b1-x1)*t);for(let x=l;x<=r;x++){const i=px(x,y);U[i]=(x-l)/Math.max(1,r-l);if(y===hem&&((x-b0)%5+5)%5===2)continue;MM[i]=1;if(rl[y]<0)rl[y]=x;rr[y]=x}}
    each((i,x,y)=>{if(MM[i]&&!arm[i]){vis[i]=1;o[i]=Q[2]}});
    if(d===2){const s=M();each((i,x,y)=>{if((sh[i]||br[i])&&y<wy)s[i]=1});each((i,x,y)=>{if(y>=wy-2&&y<wy&&x>=x0&&x<=x1&&!arm[i]&&(o[i]<0||ink[i])){for(let q=-2;q<3;q++)if(s[i+q*W]){o[i]=R[1];break}}})}
    for(const [u,k,t0] of f.folds||[[.12,3,.25],[.27,1,.2],[.42,1,.45],[.6,1,.15],[.7,3,.5],[.8,1,.35],[.93,1,0]])for(let y=wy+Math.floor((hem-wy)*t0)+1;y<=hem;y++)if(rl[y]>=0){const i=px(rnd(rl[y]+u*(rr[y]-rl[y])),y);if(vis[i])o[i]=Q[k]}
    for(let y=wy;y<=hem;y++)if(rl[y]>=0&&vis[px(rr[y],y)])o[px(rr[y],y)]=Q[1];each((i,x,y)=>{if(vis[i]&&y>=hem-1)o[i]=x%4===1?Q[0]:Q[1]});
    if(f.open&&d<2){const op=M();each((i,x,y)=>{if(y>=wy&&y<=hem&&vis[i]&&before[i]>=0&&Math.abs(x-(fx-(d?(y-wy)*.06:0)))<=2+(y-wy)*.09)op[i]=1});const e=dil(op);for(let i=0;i<N;i++){if(op[i])o[i]=before[i];else if(e[i]&&vis[i])o[i]=Q[0]}}
    if(f.apron){const A=C.apron,[lo,hi]=[[.14,.86],[0,.66],[0,.42],[2,2],[2,2]][d],ah=hem-6,z=M(),nz=M();each((i,x,y)=>{if(vis[i]&&U[i]>=lo&&U[i]<=hi&&y<=ah)z[i]=1});each((i,x,y)=>{nz[i]=z[i]||arm[i]||y<=wy?0:1});const e=dil(nz);
      each((i,x,y)=>{if(!z[i])return;o[i]=e[i]?A[1]:A[2];if(y>wy+5)for(const u of [.35,.62])if(Math.abs(U[i]-lo-(hi-lo)*u)<.028)o[i]=A[1];if(y===ah)o[i]=A[0]});
      if(d===4){const c=Math.trunc(cx);for(const [y,x] of [[1,-1],[1,2],[2,-2],[2,3],[3,-1],[4,-1],[3,2],[5,2]])o[px(c+x,wy+y)]=A[2]}}
    for(let x=0;x<W;x++)if(vis[px(x,wy)])o[px(x,wy)]=f.apron?C.apron[3]:f.belt?R4(f.belt)[1]:Q[0]}
  if(f.over){const Q=R4(f.over);sleeves(Q);const g=x=>d===0?Math.abs(x-67)<=3:d===1?x>=x0+1&&x<=x0+5:d===2?!fwd&&x<=61:false,z=M();each((i,x,y)=>{if((sh[i]||br[i])&&!g(x)&&y<=wy+3)z[i]=1});shade(o,z,Q,[16,40,66]);const gm=M();each((i,x)=>{gm[i]=g(x)?1:0});const e=dil(gm),sD=dil(sk,1);for(let i=0;i<N;i++)if(e[i]&&z[i])o[i]=Q[3];
    const tl=[];each((i,x,y)=>{if(y>=wy&&y<=wy+4&&x>=x0-1&&x<=x1+1&&!g(x)&&o[i]>=0&&!sk[i]&&!(ink[i]&&sD[i]))tl.push([i,x,y])});for(const [i,x,y] of tl)o[i]=y===wy+4?Q[0]:y===wy+3&&x%2===0?Q[1]:Q[2]}
  const skD8=dil(sk,1);
  if(f.bib){const Q=R4(f.bib),z0=(d<3?61:65)+dy-(f.fem?2:0),bx=[[61+Wd,73-Wd],[59,67],fwd?[70,77]:[58,62],[63+Wd,74-Wd],[61+Wd,73-Wd]][d],z=M();let t=H;each((i,x,y)=>{if((sh[i]||br[i]||ink[i]&&!edge[i])&&x>=bx[0]&&x<=bx[1]&&y>=z0&&y<wy){z[i]=1;if(y<t)t=y}});
    each((i,x,y)=>{if(z[i])o[i]=x===bx[1]?Q[1]:y===t?Q[3]:Q[2]});each((i,x,y)=>{if(ink[i]&&y>=wy-1&&y<=wy+2&&x>=x0&&x<=x1&&!skD8[i])o[i]=y===wy+1?Q[1]:Q[2]});
    if(d<2&&t<H){const [a_,b_]=d?[60,64]:[64,70];each((i,x,y)=>{if(z[i]&&x>=a_&&x<=b_&&y>=t+2&&y<=t+6&&(y===t+2||y===t+6||x===a_||x===b_))o[i]=Q[1]});for(const x of bx)if(z[px(x,t)])o[px(x,t)]=BRASS}}
  if(f.vest){const Q=R4(f.vest),v=(x,y)=>Math.abs(x-fx)<=Math.max(0,(63+dy-y)*.55+.6),z=M(),vm=M();each((i,x,y)=>{if(tor[i]&&!v(x,y)&&y>=53+dy||y>=wy&&y<=wy+1&&x>=x0&&x<=x1&&!hands[i]&&o[i]>=0)z[i]=1;if(v(x,y)&&y<63+dy)vm[i]=1});const e=dil(vm);
    each((i,x,y)=>{if(z[i])o[i]=y===wy+1?Q[0]:e[i]||x>=tm[1]-1&&d!==2?Q[1]:Q[2]});if(d<2){for(let y=63+dy;y<=wy+1;y++)o[px(fx,y)]=K;for(let y=64+dy;y<wy;y+=3)o[px(fx-1,y)]=BRASS}if(d>2)each((i,x,y)=>{if(z[i]&&y===wy-4&&Math.abs(x-(d===4?67:68))<=3)o[i]=Q[1]})}
  if(f.coat){const Q=R4(f.coat);sleeves(Q);const n0=62+dy,op=f.open&&d<2,kp=(x,y)=>Math.abs(x-fx)<=Math.max(0,(n0-y)*.5)&&y<n0||op&&Math.abs(x-fx)<=2;
    each((i,x,y)=>{if(!tor[i]||kp(x,y))return;o[i]=x===tm[1]&&(d===0||d===4)?Q[1]:Q[2];if(d<3&&y<n0+1&&y>=53&&Math.abs(x-fx)<=Math.max(0,(n0-y)*.5)+2)o[i]=x>fx?Q[1]:Q[3]});
    if(d<2&&!f.open){for(let y=n0;y<wy;y++)o[px(fx,y)]=K;for(let y=n0+2;y<wy;y+=4){o[px(fx+2,y)]=f.double?BRASS:Q[3];if(f.double&&tor[px(fx-3,y)])o[px(fx-3,y)]=BRASS}}
    if(f.double&&!armed)for(const X of [[55,56,57,58,76,77,78,79],[71,72,73,74],[66,67,68,69],[56,57,58,59],[55,56,57,58,76,77,78,79]][d])for(let y=51;y<H;y++){const c=o[px(X,y)];if(c>=0&&c!==K){o[px(X,y)]=Q[3];o[px(X,y+1)]=Q[0];break}}
    if(d===0)for(let y=57+dy;y<wy;y++){o[px(59+Wd,y)]=K;o[px(75-Wd,y)]=K}
    const hD=dil(hands,1);each((i,x,y)=>{if(y>=wy-1&&y<=wy+1&&x>=x0&&x<=x1&&!hands[i]&&o[i]>=0){if(!hD[i])o[i]=Q[2];if(f.belt&&y===wy)o[i]=R4(f.belt)[1]}});
    const u=[.5,.3,null,.45,.5][d];if(u!=null&&f.skirt&&!op)for(let y=wy+(d<2?1:9);y<=hem;y++)if(rl[y]>=0){const v=rl[y]+u*(rr[y]-rl[y]),q=Math.floor(v),e=v-q,x=d===0?fx:e<.5?q:e>.5?q+1:q%2?q+1:q;if(vis[px(x,y)])o[px(x,y)]=K}}
  if(f.knit){const Q=R4(f.knit);sleeves(Q);each((i,x,y)=>{if(tor[i])o[i]=((y-dy)%5===0&&x%2===0)||x>=tm[1]-1&&d!==2?Q[1]:Q[2]});const hD=dil(hands,1);each((i,x,y)=>{if(y>=wy-1&&y<=wy+2&&x>=x0&&x<=x1&&!hands[i]&&o[i]>=0&&!hD[i])o[i]=x%2?Q[1]:Q[0]})}
  if(f.scrap){const PT=['#6e2f28','#5b6650','#8a7650','#3f4a58'],SP=[[[61,58,4,5],[69,63,5,6],[53,60,4,5],[62,69,6,5]],[[60,60,4,5],[64,67,6,5],[73,60,5,5],[60,72,4,4]],[[66,58,5,5],[62,70,5,5],[69,72,4,4],[58,62,3,5]],[[62,57,5,5],[68,64,5,6],[56,60,4,5],[63,71,5,4]],[[61,57,6,5],[69,64,5,6],[53,61,4,5],[62,70,5,5]]][d];
    const okm=M();for(let i=0;i<N;i++)okm[i]=o[i]>=0&&o[i]!==K&&!hands[i]?1:0;SP.forEach(([X,Y,w,hh],j)=>{const Q=R4(PT[j]);Y+=dy;each((i,x,y)=>{if(okm[i]&&x>=X&&x<X+w&&y>=Y&&y<Y+hh&&y<=wy+6)o[i]=(y===Y||x===X)&&(x+y)%2===0?0xc4b896:y===Y+hh-1||x===X+w-1?Q[1]:Q[2]})});
    const z=M();each((i,x,y)=>{if(o[i]>=0&&o[i]!==K&&y>=52&&y<=58+dy&&[x>=75,x>=70,x>=64&&x<=74,x<=61,x<=59][d])z[i]=1});shade(o,z,C.steel,[15,45,80]);each((i,x,y)=>{if(z[i]&&y===58+dy)o[i]=C.steel[0]})}
  if(f.bandolier&&!fwd){const t0=54+dy,t1=wy-1,[xa,xb]=[[73,61],[69,60],[65,59],[62,73],[61,73]][d];for(let y=t0;y<=t1;y++){const v=xa+(xb-xa)*(y-t0)/(t1-t0),q=Math.floor(v),e=v-q,c=e<.5?q:e>.5?q+1:q%2?q+1:q;for(let x=c-1;x<c+2;x++){const i=px(x,y);if(o[i]>=0&&!hands[i])o[i]=x!==c?C.brown[1]:y%2===0?0xb29252:C.brown[0]}}}
  if(f.gloves){const wk=f.gloves==='work',Q=R4(wk?'#6a5238':'#3e3630');for(const c of cs){const z=M();for(const i of c){const v=past(c,i);if(v>=0&&(wk||v<=4))z[i]=1}shade(o,z,Q,[18,45,85]);for(const i of c)if(past(c,i)===0)o[i]=Q[0]}}
  const held=M(),inkArm=f.wrap?dil((()=>{const m=sh.slice();for(let i=0;i<N;i++)if(sk[i])m[i]=1;return m})()):null;if(f.wrap&&armed)for(const c of comps(wp,1))if(c.length<5)for(const i of c)wp[i]=0;
  if(f.wrap){const Q=R4(f.wrap),clk=f.kind==='cloak',lo=(clk?88:74)+Math.min(dy,2),Z=M(),U=new Float32Array(N);let cL=W,cR=0;for(let y=56;y<60;y++)for(let x=0;x<W;x++)if(o[px(x,y)]>=0&&!wp[px(x,y)]){if(x<cL)cL=x;if(x>cR)cR=x}const up=armed&&(()=>{for(let i=0;i<(59+dy)*W;i++)if(wp[i])return true;return cR-cL>30})(),bc=(x0+x1)/2,hw=d===0||d===4?13:d===2?9:11;if(up){cL=Math.max(cL,Math.ceil(bc-hw));cR=Math.min(cR,Math.floor(bc+hw))}const cc=up?bc:(cL+cR)/2,sp=up?hw:d===0||d===4?16:14,fl=v=>Math.trunc(v);let l=null,r=null;const lf=new Int16Array(H).fill(-1),rt=new Int16Array(H).fill(-1);
    for(let y=52+dy;y<=lo;y++){let a_=W,b_=-1;for(let x=0;x<W;x++)if(o[px(x,y)]>=0&&!wp[px(x,y)]){if(x<a_)a_=x;b_=x}if(b_<0){a_=l==null?cL:l;b_=r==null?cR:r}a_=Math.max(a_,fl(cc-sp));b_=Math.min(b_,fl(cc+sp));l=l==null?a_:Math.min(l,a_);r=r==null?b_:Math.max(r,b_);
      for(let x=l;x<=r;x++){const i=px(x,y);U[i]=(x-l)/Math.max(1,r-l);if(clk?y===lo&&x%5===2:y>lo+3-Math.abs(x-cc)*.42)continue;if(clk&&d<2&&y>60+dy&&Math.abs(x-(d?62:67))<=(y-60-dy)*.13)continue;Z[i]=1;if(lf[y]<0)lf[y]=x;rt[y]=x}}
    if(armed){const hD=dil(wp,1,2);for(const c of comps(sk,1))if(c.some(i=>hD[i]))for(const i of c)if(cs.some(q=>q.includes(i)?past(q,i)>=0:false))held[i]=1}
    if(up){const am=M();for(let i=0;i<N;i++)if((sh[i]||br[i])&&!Z[i])am[i]=1;shade(o,am,Q,[16,40,72])}
    each((i,x,y)=>{if(up&&y<wy+4&&(sh[i]||br[i]||sk[i]||ink[i]&&inkArm[i]))return;if(y<54)return;if(clk?y<=lo&&lf[y]>=0&&(x<lf[y]||x>rt[y]):y<=lo-3&&!Z[i])o[i]=-1});const nz=M();for(let i=0;i<N;i++)nz[i]=Z[i]?0:1;const e=dil(nz);
    each((i,x,y)=>{if(Z[i])o[i]=Q[2]});for(const [u,k,y0] of [[.1,3,57],[.2,1,60],[.33,1,64],[.62,3,62],[.72,1,60],[.86,1,58],[.95,1,55]])each((i,x,y)=>{if(Z[i]&&Math.abs(U[i]-u)<.021&&y>=y0+dy)o[i]=Q[k]});
    each((i,x,y)=>{if(!Z[i])return;if(!Z[i+1])o[i]=Q[1];if(y<=54+dy)o[i]=Q[3]});
    if(!clk)for(const [k,c] of [[5,'#b08a52'],[7,'#3a2c26']])each((i,x,y)=>{if(Z[i]&&Math.abs(lo+3-Math.abs(x-cc)*.42-y-k)<.6)o[i]=R4(c)[2]});
    else if(d<2){each((i,x,y)=>{if(Z[i]&&e[i]&&y>61+dy&&Math.abs(x-(d?62:67))<6)o[i]=Q[0]})}
    each((i,x,y)=>{if(Z[i]&&!Z[i+W])o[i]=Q[0];else if(Z[i]&&Z[i+W]&&!Z[i+2*W])o[i]=Q[1]});if(d<2&&clk)for(let x=-1;x<2;x++)o[px((d?62:67)+x,56+dy)]=BRASS;
    for(let i=0;i<N;i++)if(held[i])o[i]=SKIN[f.skin]?(v=>SKIN[f.skin][(v>=90)+(v>=125)+(v>=150)])(lum(a[i])):a[i]}
  if(f.pack){const Q=R4('#6a5a40'),z=M(),t=54+dy,b=[0,69,72,73,73][d]+dy,[l,r]=[[0,0],[73,77],fwd?[72,79]:[70,77],[64,76],[59,75]][d];
    if(d<2)each((i,x,y)=>{if(tor[i]&&y>=t-1&&y<=t+13&&(d?x===59||x===60||x===68||x===69:x===61||x===62||x===72||x===73))o[i]=x%2?C.brown[1]:C.brown[2]});
    if(d)each((i,x,y)=>{if(x<l||x>r||y<t||y>b||hands[i]||d===1&&o[i]>=0&&!edge[i]&&!ink[i]||(x===l||x===r)&&(y===t||y===b))return;z[i]=1;o[i]=x===l||x===r||y===t||y===b?K:y===t+7?Q[0]:y<t+7?(y===t+1?Q[3]:Q[2]):x>=r-1?Q[1]:Q[2];if(d>2&&y>t+7&&y<t+11&&(x===l+4||x===r-4))o[i]=C.brown[1]})}
  if(f.plates){const S=C.plate;each((i,x,y)=>{if(!tor[i]||y<57+dy||y>wy-2)return;o[i]=y===64+dy?S[3]:y===wy-2||x===tm[1]||y===63+dy?S[1]:y===57+dy||x===tm[0]?S[3]:S[2];if((x===tm[0]+2||x===tm[1]-2)&&(y===60+dy||y===67+dy))o[i]=S[0]})}
  // what he holds goes back on top of the clothes, with its own outline
  if(armed){const e=dil(wp);for(let i=0;i<N;i++)if(wp[i]||e[i]&&ink[i])o[i]=raw[i]}
  ring(o);const ox=off[0];
  for(let y=0;y<H;y++){const Y=y+dy;if(Y<0||Y>=H)continue;for(let x=0;x<W;x++){const X=x+ox;if(X<0||X>=W)continue;const c=hd[px(x,y)];if(c>=0)o[px(X,Y)]=c}}
  if(f.scarf){const Q=R4(f.scarf),[a_,b_]=[[60,74],[59,71],[58,70],[60,73],[60,74]][d],t=M(),T=(x,y)=>{t[px(x+ox,y+dy)]=1};for(let y=51;y<56;y++){const q=y===51||y===55?1:0;for(let x=a_+q;x<=b_-q;x++)T(x,y)}if(d<3)for(let y=56;y<65;y++)for(let x=0;x<3;x++)T([70,64,60][d]+x,y);else if(d===3)for(let y=56;y<63;y++)for(let x=66;x<69;x++)T(x,y);
    const e=dil(t);each((i,x,y)=>{if(!t[i]){if(e[i]&&y>=51+dy&&(y>55+dy||o[i]<0))o[i]=K;return}o[i]=y>56+dy&&x===[72,66,62,68,-9][d]+ox?Q[1]:y===55+dy&&x%2===0?Q[0]:y===51+dy?Q[3]:y===53+dy&&x%3?Q[1]:Q[2]});if(armed){const e2=dil(wp);for(let i=0;i<N;i++)if((wp[i]||e2[i]&&ink[i])&&t[i])o[i]=raw[i]}}
  for(const c of comps((()=>{const m=M();for(let i=0;i<N;i++)m[i]=o[i]>=0?1:0;return m})(),1))if(c.length<14)for(const i of c)o[i]=-1;
  // an arm or a gun that passes in front of his face
  if(ov)front(o,ov,f,R,SKN);
  return o}
// ---- from the game's own look to what gets drawn
const CT=[[.2,1,.2],[.78,1,.3],[.93,1,0]],JK=[[.93,1,0]],ALT={widow:'schoolmarm',nurse:'homesteader',drifter:'barmaid',matron:'grandmother'};
function fitOf(L,apron){const t=L.top,b=L.bottom,c=L.topC||'#8a7a62',bc=L.bottomC||'#3a3028',u=L.shirtC||'#8a7a62',fem=L.sex==='f',old=L.age==='old',f={fem,sturdy:!fem&&L.build==='sturdy',skin:L.skin==null?1:L.skin,low:bc,boots:L.boots||'boot',top:c,strap:null,hair:L.hair||'messy',hairC:old?mixHex(L.hairC==='#7a2e1a'?'#6a4c36':L.hairC,'#a3a196',L.hairC==='#1e1a16'?.5:.42):L.hairC||'#5a3e26',facial:fem?'none':L.facial||'none',hat:L.head||'none',hatC:L.headC||'#3a3a3e'};
  let fc=headFace(L);if(fem&&((L.seed|0)>>>3)%2)fc=ALT[fc]||fc;f.face=((fem?LADIES:MEN)[fc]||(fem?LADIES.nurse:MEN.veteran)).split(' ');if(f.facial==='stubble'&&!/stubble/.test(f.face[5]||''))f.face[5]=(f.face[5]?f.face[5]+',':'')+'stubble';if((L.marks||[]).includes('scar')&&!/scar/.test(f.face[5]||''))f.face[5]=(f.face[5]?f.face[5]+',':'')+'scar';if((L.marks||[]).includes('freckles')&&!/freckles/.test(f.face[5]||''))f.face[5]=(f.face[5]?f.face[5]+',':'')+'freckles';
  f.eye=hx(L.eyes||'#4a3a2a');
  if(t==='shirt');else if(t==='tank')f.tank=1;else if(t==='sweater')f.knit=c;else if(t==='cardigan'){f.top=u;f.over=c}else if(t==='vest'){f.top=u;f.vest=c}else if(t==='overalls'){f.top=u;f.bib=f.low=f.strap=c}
  else if(t==='dress'){f.skirt=c;f.low='dark';f.hem=92;f.belt='brown'}else if(t==='jacket'||t==='scrap'){f.top=f.collar=u;f.coat=f.skirt=c;f.hem=t==='scrap'?79:77;f.flare=1;f.folds=JK;if(t==='scrap')f.scrap=1}
  else if(t==='greatcoat'){f.top=u;f.coat=f.skirt=f.collar=c;f.hem=90;f.folds=CT;f.double=1;f.belt='brown'}else if(t==='duster'){f.top=f.collar=u;f.coat=f.skirt=c;f.hem=93;f.folds=CT;f.open=1}else if(t==='poncho'||t==='cloak'){f.top=u;f.wrap=c;f.kind=t}else f.strap='brown';
  if(t!=='dress'&&t!=='overalls'){if(b==='knickers'||b==='breeches'||b==='ragged')f.legs=b;if(b==='skirt'&&!f.skirt){f.skirt=bc;f.low='dark';f.hem=92;f.belt='brown'}}
  if(apron&&f.skirt&&!f.coat)f.apron=1;if(L.scarf)f.scarf=L.scarf;if(L.gloves&&L.gloves!=='none')f.gloves=L.gloves;if(L.bandolier)f.bandolier=1;if(L.eyewear==='glasses')f.glasses=1;if(L.eyewear==='patch')f.patch=1;if(L.plates)f.plates=1;if(L.pack)f.pack=1;f.collar=f.collar||f.top;return f}
function belt(a){const p=labels(a,false);let wy=H;for(let i=67*W;i<N;i++)if(p[i]===5){wy=i/W|0;break}const c=new Uint8Array(W+1);for(let y=wy+1;y<wy+6;y++)for(let x=0;x<W;x++)if(p[px(x,y)]===5)c[x]=1;let bl=0,s=-1,x0=61,x1=73;for(let x=0;x<=W;x++){if(c[x]&&s<0)s=x;else if(!c[x]&&s>=0){if(x-s>bl){bl=x-s;x0=s;x1=x-1}s=-1}}return[x0,x1,wy]}
const mirror=a=>{const o=new Int32Array(N);for(let y=0;y<H;y++)for(let x=0;x<W;x++)o[y*W+x]=a[y*W+W-1-x];return o};

// ---- the dead: the same people, a long while ill. Sallow, sunken, bareheaded, their clothes gone to rags (tools/art/people/dead.py)
const SAL=h('423632 65594b 8a7e66 aa9e7e c2b796'),BR=h('3a2830 543c44 705458 8a6e6a'),BLK=h('181418 261f24 342a30 42343c');
const mix2=(c,g,k,v)=>rgb(...[[R_(c),R_(g)],[G_(c),G_(g)],[B_(c),B_(g)]].map(([a,b])=>cl((a*(1-k)+b*k)*v,0,255)|0));
function dull(c,k=.3,v=.86){const G=h('342e28 4a4238 605749 726858');return R4(c).map((q,i)=>mix2(q,G[i],k,v))}
const rng=s=>{let a=(s*2654435761)>>>0||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}};
const nz=new Map();
function noise(seed,s){const k=seed+'|'+s;let o=nz.get(k);if(o)return o;const r=rng(seed+7),gw=Math.ceil(W/s)+2,gh=Math.ceil(H/s)+2,g=Float32Array.from({length:gw*gh},r);o=new Float32Array(N);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const u=x/s,v=y/s,a=u|0,b=v|0,p=u-a,q=v-b,j=b*gw+a;o[i]=(g[j]*(1-p)+g[j+1]*p)*(1-q)+(g[j+gw]*(1-p)+g[j+gw+1]*p)*q}if(nz.size>300)nz.clear();nz.set(k,o);return o}
const top=(n,m,q)=>{const v=[];for(let i=0;i<N;i++)if(m[i])v.push(n[i]);return v.length?pct(Float64Array.from(v).sort(),q):9};
// what the illness did to this one, from their own seed
function zedFit(f0,seed,o){const r=rng(seed+3),pick=a=>a[r()*a.length|0],f={...f0,skin:9,hat:'none',glasses:0,patch:0,gloves:0,plates:0,pack:0,...o};
  for(const k of ['top','low','vest','coat','skirt','over','bib','knit','wrap','strap','scarf','collar','belt'])if(f[k])f[k]=dull(f[k]);if(f.wrap){f.wrap=null}f.boots=dull(f.boots,.2,.9);
  f.zed={seed:seed%9973,tone:[0,0,0,1,2,3][f0.skin]||0,eyes:pick(['hollow','hollow','pin','pin','milk','one']),mouth:pick(['teeth','teeth','shut','slack','twist']),angle:(r()*2-1)*11,tilt:pick([-2,-1,0,1,2]),patch:pick([8,18,28,45]),black:o&&o.black};return f}
function zedFace(o,d,z,hair){const S=SAL,p=(x,y,c)=>{const i=px(x,y);if(o[i]>=0)o[i]=c},[x0,x1]=[[61,73],[59,67],[57,64]][d],mx=[67,61,61][d];
  for(let y=42;y<52;y++)for(let x=x0;x<=x1;x++)if(o[px(x,y)]>=0&&!hair[px(x,y)]&&!(d===2&&x<(y===47?57:58)))p(x,y,y<47||Math.abs(x-mx)<3?S[3]:S[2]);
  [[[62,65],[69,72]],[[63,66],[59,60]],[[59,62]]][d].forEach(([a,b],n)=>{const w=b-a+1;for(let x=a;x<=b;x++){p(x,43,BR[1]);p(x,47,BR[2]);for(let y=44;y<47;y++)p(x,y,K)}if(w>3){p(a,44,BR[0]);p(b,44,BR[0]);p(a,46,BR[1]);p(b,46,BR[1])}for(let y=44;y<47;y++)if(d===0||n===0)p(b+1,y,BR[2]);
    if(z.shut){for(let x=a;x<=b;x++){p(x,44,S[2]);p(x,45,K);p(x,46,BR[1])}}else if(z.eyes==='milk'){p(a+1,45,0xb0ac96);if(w>3)p(a+2,45,0x8e8a78)}else if(z.eyes==='one'&&n===0)p(a+1,45,0xc4bea4);else if(z.eyes==='pin')p(a+(n?w-2:1),45,0xcec6a8)});
  for(const [x,y,c] of [[[67,45,S[4]],[67,46,S[4]],[66,47,BR[0]],[68,47,BR[0]],[67,47,S[2]],[67,48,S[1]]],[[61,45,S[4]],[61,46,S[4]],[60,47,BR[0]],[61,47,BR[0]],[61,48,S[1]]],[[57,47,S[2]],[58,47,BR[0]],[58,48,S[1]]]][d])p(x,y,c);
  for(const [x,y] of [[[61,48],[62,48],[62,49],[63,50],[73,48],[72,48],[72,49],[71,50]],[[65,48],[65,49],[66,48],[64,50]],[[62,48],[62,49],[63,48],[61,50]]][d])p(x,y,S[1]);for(const [x,y] of [[[61,49],[73,49]],[[66,49]],[[63,49]]][d])p(x,y,BR[1]);
  const [a,b]=[[64,70],[59,63],[58,61]][d],m=z.shout?'slack':z.mouth;
  if(m==='teeth')for(let x=a;x<=b;x++){p(x,49,x===a||x===b?S[1]:BR[1]);p(x,50,(x-a)%2?0xbeb290:K);p(x,51,S[1])}
  else if(m==='shut'){for(let x=a+1;x<b;x++)p(x,50,BR[0]);p(a,51,S[1]);p(b,51,S[1])}
  else if(m==='slack')for(let x=a+1;x<b;x++){p(x,49,K);p(x,50,K);p(x,51,BR[0])}
  else for(let x=a,i=0;x<=b;x++,i++){p(x,i<(b-a)/2?50:49,K);p(x,i<2?51:50,i%2?0xbeb290:BR[0])}}
function turn(a,deg,cx,cy){const r=-deg*Math.PI/180,c=Math.cos(r),s=Math.sin(r),o=new Int32Array(N).fill(-1);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const X=Math.round(cx+(x-cx)*c-(y-cy)*s),Y=Math.round(cy+(x-cx)*s+(y-cy)*c);if(X>=0&&X<W&&Y>=0&&Y<H)o[px(x,y)]=a[px(X,Y)]}return o}
function zedHead(d,f,get){const z=f.zed,o=head(d,{...f,skin:1,hat:'none'},get),lay=get(d+'h_'+f.hair)||get(d+'h_messy'),bl=f.facial!=='none'&&f.facial!=='stubble'&&d!==4?get(d+'b_'+f.facial):null,hr=M(),bd=M(),sk=M(),col=M();
  for(let i=0;i<N;i++){if(o[i]<0)continue;const x=i%W,y=i/W|0,ik=o[i]===K;if(y>=51&&COLLAR.has(lay[i])){col[i]=1;continue}if(ik)continue;if(bl&&isHair(bl[i])){bd[i]=1;continue}if(isHair(lay[i])&&!(d<3&&y>=43&&x>=[61,59,57][d]&&x<=[73,65,62][d])){hr[i]=1;continue}sk[i]=1}
  for(let i=0;i<N;i++)if(sk[i]){const l=lum(o[i]);o[i]=SAL[(l>=90)+(l>=125)+(l>=150)+(l>=185)]}if(f.hair==='bald'&&d>2){const bn=noise(z.seed+61,4);for(let i=0;i<N;i++)if(sk[i]&&i<51*W&&(o[i]===SAL[1]||o[i]===SAL[0]))o[i]=bn[i]>.62?SAL[1]:SAL[2]}   // a bare scalp from behind, not a cap
  const H0=dull(HC[f.hairC]||f.hairC,.35,.85);shade(o,hr,H0,[20,60,92]);shade(o,bd,H0,[20,60,92]);shade(o,col,R4(f.collar),[10,40,70]);
  // hair coming away in patches, what is left matted into strands
  const n=noise(z.seed*7+3,4),t=top(n,hr,100-z.patch),bald=M();for(let i=0;i<N;i++)if(hr[i]&&n[i]>t&&o[i-1]>=0&&o[i+1]>=0&&o[i-W]>=0&&o[i+W]>=0)bald[i]=1;const kp=M();for(let i=0;i<N;i++){kp[i]=hr[i]&&!bald[i]?1:0}const e=dil(kp),n2=noise(z.seed+50,2);
  for(let i=0;i<N;i++)if(bald[i]){o[i]=e[i]?SAL[1]:n2[i]>.6?BR[2]:SAL[2];hr[i]=0}const n3=noise(z.seed+90,1.6);for(let i=0;i<N;i++)if(hr[i]&&n3[i]>.6&&i%W%2===z.seed%2)o[i]=H0[0];
  if(d<3){const b=o.slice();for(let i=44*W;i<N;i++)hr[i]=0;zedFace(o,d,z,hr);for(let i=49*W;i<N;i++)if(bd[i])o[i]=b[i];if(bl)for(let x=[65,59,58][d];x<=[69,62,60][d];x++)o[px(x,50)]=K;
    if(!/bald|buzz|thinning/.test(f.hair)){const r=rng(z.seed+5),[x0,x1]=[[61,73],[60,67],[58,63]][d];for(let q=0;q<(d?2:4);q++){const x=x0+Math.floor(r()*(x1-x0+1)),L=2+Math.floor(r()*4);let t=-1;for(let y=0;y<46;y++)if(kp[px(x,y)])t=y;if(t>0)for(let y=t+1;y<=Math.min(t+L,49);y++)if(o[px(x,y)]>=0)o[px(x,y)]=H0[r()*2|0]}}}
  return ring(o)}
// take what the survivor was holding out of his hands. under: his legs alone, for what was behind it
function disarm(a,under){const p=labels(a,true),g=M();for(let i=0;i<N;i++)if(p[i]===7){a[i]=-1;g[i]=1}const live=M();for(let i=0;i<N;i++)live[i]=a[i]>=0&&sum(a[i])>=75?1:0;const nr=dil(live,1),was=dil(g,1);
  for(let i=0;i<N;i++)if(a[i]>=0&&!live[i]&&!nr[i])a[i]=-1;if(under)for(let i=66*W;i<N;i++)if(g[i]&&under[i]>=0)a[i]=under[i];
  // small gaps where it crossed his body close up
  for(let k=0;k<3;k++){const b=a.slice();for(let i=W;i<N-W;i++)if(a[i]<0&&was[i]){const q=[a[i-1],a[i+1],a[i-W],a[i+W]].filter(v=>v>=0);if(q.length>2)b[i]=q.find(v=>sum(v)>=75)||q[0]}a.set(b)}return a}
// on two of the hoe's frames the handle is drawn in the colour of his skin. ARM: how far his hand really is from his sleeve, for each side of him
const ARM={af:[15,14,12,12,11],as:[0,15,19,13,0]};
function shorten(a,n,legs,T){const p=labels(a,true);
  // the handle is thinner than an arm: anything of his skin that a block of T x T does not fit into is handle (from behind his arms are drawn thinner)
  const fat=M();for(let y=54;y<H-4;y++)for(let x=1;x<W-4;x++){let k=1;for(let v=0;v<T&&k;v++)for(let u=0;u<T;u++)if(p[px(x+u,y+v)]!==2){k=0;break}if(k)for(let v=0;v<T;v++)for(let u=0;u<T;u++)fat[px(x+u,y+v)]=1}
  const wide=dil(fat);for(let i=54*W;i<N;i++)if(p[i]===2&&!wide[i])p[i]=22;
  const D=new Int16Array(N).fill(-1),Q=[];for(let i=W;i<N-W;i++)if(p[i]===2&&i>54*W&&[i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1].some(j=>p[j]===3||p[j]===4)){D[i]=0;Q.push(i)}
  for(let q=0;q<Q.length;q++){const i=Q[q];for(const j of [i-1,i+1,i-W,i+W,i-W-1,i-W+1,i+W-1,i+W+1])if(j>0&&j<N&&D[j]<0&&p[j]===2){D[j]=D[i]+1;Q.push(j)}}
  const k=M();for(let i=0;i<N;i++)if(p[i]===22||p[i]===2&&i>54*W&&(D[i]<0||D[i]>n)){k[i]=1;a[i]=-1}const kd=dil(k,1),lv=M();for(let i=0;i<N;i++)lv[i]=a[i]>=0&&sum(a[i])>=75?1:0;const nr=dil(lv,1);for(let i=0;i<N;i++){if(kd[i]&&a[i]>=0&&!lv[i]&&!nr[i])a[i]=-1;if(kd[i]&&a[i]<0&&legs[i]>=0)a[i]=legs[i]}}
// fingers: the hands he fights with are closed, these are open and feeling for you
function fingers(o,c,g,S){let b=null,v=-1;for(const i of c){const q=g.far?g.far.get(i)||0:i/W|0;if(q>v){v=q;b=i}}let sx=0,sy=0,n=0;for(const i of c){sx+=i%W;sy+=i/W|0;n++}const bx=b%W,by=b/W|0;let ux=bx-sx/n,uy=by-sy/n;const m=Math.hypot(ux,uy)||1;ux/=m;uy/=m;const w=M();
  [[-1.7,3,.25],[0,4,0],[1.7,3,-.25]].forEach(([k,L,q],j)=>{for(let t=0;t<=L;t+=.5){const x=Math.round(bx-uy*k+ux*t+(-uy)*q*-t),y=Math.round(by+ux*k+uy*t+ux*q*-t);if(x>1&&x<W-2&&y>1&&y<H-2){o[px(x,y)]=t>L-1.6?S[1]:S[2];w[px(x,y)]=1}}});return w}
function zedBody(a,d,off,f,ov,lb,up,held){const z=f.zed;let o=dress(a,d,off,f,fresh(),null,lb,!!up||held);const {cs,cut,wy}=LAST,dy=off[1]+(f.fem?2:0),S9=SKIN[9],tone=noise(z.seed+7,3);
  for(const c of cs){const g=cut.get(c),down=up==='af',fw=!!g.far&&!down;let lo=0;for(const i of c)lo=Math.max(lo,i/W|0);if(!fw&&lo<74)continue;for(const i of c){if(o[i]<0||o[i]===K)continue;const q=fw?g.max-(g.far.get(i)??g.max):lo-(i/W|0),l=lum(o[i]),k=(l>=80)+(l>=120)+(l>=150);if(z.black&&q<=(fw?12:8))o[i]=BLK[k];else if(z.black&&q<=(fw?14:10))o[i]=BR[1];else if(q<=3)o[i]=BR[k];else if(o[i]===S9[3])o[i]=tone[i]>.62?S9[1]:S9[2]}
    if((fw||down)&&up!=='pg'&&!held)fingers(o,c,down?{}:g,z.black?BLK:BR)}
  if(up==='af'&&d===4)for(let i=60*W;i<N;i++)if(LAST.hands[i]&&!cs.some(c=>c.includes(i))&&o[i]>=0&&o[i]!==K)o[i]=z.black?BLK[2]:BR[2];
  // dirt ground in, and a rip or two that stays where it is as they move
  const n=noise(z.seed+11,6),cl_=i=>o[i]>=0&&o[i]!==K&&!SAL.includes(o[i])&&!BR.includes(o[i])&&!BLK.includes(o[i])&&!LAST.wp[i];for(let i=54*W;i<N;i++)if(n[i]>.66&&cl_(i))o[i]=mix2(o[i],0x34281c,.22,.95);
  const r=rng(z.seed+d*13);for(let q=0;q<2;q++){const X=62+Math.floor(r()*11),Y=(q?76:60)+Math.floor(r()*7)+dy,L=3+Math.floor(r()*2),sl=r()<.5?-1:1;for(let v=-L;v<=L;v++){const c=X+Math.round(sl*v/3),w=Math.abs(v)<L-1?1:0;for(let u=-w-1;u<=w+1;u++){const i=px(c+u,Y+v);if(i<0||i>=N||!cl_(i))continue;if(Math.abs(u)<=w&&Math.abs(v)<L)o[i]=u<0||Math.abs(v)===L-1?SAL[1]:SAL[2];else if(u===-w-1||Math.abs(v)===L)o[i]=mix2(o[i],0,0,.45)}}}
  return ring(o)}
// an arm gone at the elbow. Always his left, so the one that reaches for you is the one he still has
function lopped(a,d,up,legs){const p=labels(a,true),sk=M();for(let i=54*W;i<N;i++)sk[i]=p[i]===2?1:0;let cs=comps(sk,1).filter(c=>c.length>7&&c.some(i=>(i/W|0)>60)&&!c.every(i=>i<57*W));if(!cs.length)return;
  const mx=c=>{let s=0;for(const i of c)s+=i%W;return s/c.length},hi=up?d<4:d<3||d===7,big=!up&&(d===2);cs.sort((u,v)=>big?u.length-v.length:mx(u)-mx(v));if(cs.length<2&&d===6&&!up)return;
  const c=hi||big?cs[cs.length-1]:cs[0],k=M();for(const i of c)k[i]=1;const near8=dil(k,1),lv=M();for(const i of c)a[i]=-1;for(let i=0;i<N;i++)lv[i]=a[i]>=0&&sum(a[i])>=75?1:0;const nr=dil(lv,1);for(let i=0;i<N;i++){if(near8[i]&&a[i]>=0&&!lv[i]&&!nr[i])a[i]=-1;if(near8[i]&&a[i]<0&&legs[i]>=0)a[i]=legs[i]}
  for(let q=0;q<2;q++){const b=a.slice();for(let i=W;i<N-W;i++)if(a[i]<0&&k[i]){const v=[a[i-1],a[i+1],a[i-W],a[i+W]].filter(v=>v>=0);if(v.length>2)b[i]=v.find(u=>sum(u)>=75)||v[0]}a.set(b)}}
// legs gone: what is above the belt, down on its hands, with the rest dragged behind it
function crawl(o,d,wy){const up=fresh(),lg=fresh(),sk=M();for(let i=0;i<N;i++)sk[i]=SAL.includes(o[i])||BR.includes(o[i])||BLK.includes(o[i])?1:0;const arm=M();for(const c of comps(sk,1))if(c.some(i=>i<(wy+1)*W)||c.length>9&&c.some(i=>BR.includes(o[i])||BLK.includes(o[i])))for(const i of c)arm[i]=1;const e=dil(arm,1);
  for(let i=0;i<N;i++)if(o[i]>=0){if(i<(wy+2)*W||arm[i]||e[i]&&o[i]===K)up[i]=o[i];if(i>=(wy+1)*W&&!arm[i]&&!(e[i]&&o[i]===K))lg[i]=o[i]}const lc_=comps((()=>{const m=M();for(let i=0;i<N;i++)m[i]=lg[i]>=0?1:0;return m})(),1),lb_=Math.max(0,...lc_.map(c=>c.length));for(const c of lc_)if(c.length<lb_*.45)for(const i of c)lg[i]=-1;ring(lg);
  const r=fresh(),drop=17;if(d&&d<4){const g=[0,118,88,52][d],t=turn(lg,-g,67,wy);for(let y=0;y<H-drop;y++)for(let x=0;x<W;x++){const c=t[px(x,y)],X=x+(d===3?1:3),Y=y+drop+(d===3?-6:0);if(c>=0&&X<W&&Y<H&&Y>=0)r[px(X,Y)]=c}}
  else if(d===4)for(let y=wy;y<H;y++){const Y=wy+drop-8+Math.round((y-wy)*.55);if(Y<H)for(let x=0;x<W;x++)if(lg[px(x,y)]>=0)r[px(x,Y)]=lg[px(x,y)]}
  const dr=d===4?drop-6:drop;for(let y=0;y<H-dr;y++)for(let x=0;x<W;x++)if(up[px(x,y)]>=0)r[px(x,y+dr)]=up[px(x,y)];ring(r);for(const c of comps((()=>{const m=M();for(let i=0;i<N;i++)m[i]=r[i]>=0?1:0;return m})(),1))if(c.length<16)for(const i of c)r[i]=-1;return r}
const TONE=[1,.8,.66,.55],DARK=TONE.map(k=>{const m=new Map();if(k<1)for(const c of [...SAL,0x3a2820])m.set(c,mix2(c,0x3a2a20,.12,k));return m});
let EYES=[];
// how the head sits: hung forward off the shoulders, never quite straight
// down on one knee: everything above the belt drops by the length of a shin, and new legs go under it in the colours he already has on.
// d: 0 toward you, 1 half left, 2 left, 3 half away, 4 away (the others are mirrored). Front leg first: hip, knee, foot; then the one on the ground: hip, knee, toe
const KNEEL=[[[62,91],[59,90],[59,99],[72,91],[74,100],[74,98]],[[64,91],[54,91],[53,99],[71,92],[73,100],[80,97]],[[65,91],[53,91],[52,99],[69,92],[71,100],[83,100]],[[64,91],[57,89],[56,95],[70,92],[72,99],[79,101]],[[62,91],[60,90],[60,95],[72,91],[74,97],[74,101]]];
function kneel(o,d,wy){const cut=Math.round(wy)+3,drop=13,r=fresh(),pick=(y0,y1)=>{const c=[];for(let y=y0;y<y1;y++)for(let x=50;x<86;x++){const v=o[px(x,y)];if(v>=0&&v!==K)c.push(v)}c.sort((a,b)=>lum(a)-lum(b));const at=k=>c.length?c[Math.min(c.length-1,Math.floor(c.length*k))]:0x3a3028;return[at(.15),at(.5),at(.85)]},T=pick(84,94),B=pick(98,103);
  const limb=(a,b,r0,r1,C)=>{const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1]))*2+1;for(let k=0;k<=n;k++){const u=k/n,X=a[0]+(b[0]-a[0])*u,Y=a[1]+(b[1]-a[1])*u,R=r0+(r1-r0)*u;for(let y=Math.ceil(Y-R);y<=Y+R;y++)for(let x=Math.ceil(X-R);x<=X+R;x++){if(y>103||y<0)continue;const e=((x-X)**2+(y-Y)**2)/(R*R);if(e<=1){const s=(x-X)*.6+(y-Y);r[px(x,y)]=s>R*.45?C[0]:s<-R*.4?C[2]:C[1]}}}};
  const [h1,k1,f1,h2,k2,f2]=KNEEL[d],toe=[-1,-5,-7,-4,0][d],back=[0,3,4,2,0][d];
  if(d<3){limb(h2,k2,4,3.6,T);limb(k2,[f2[0]-back,f2[1]],3.2,2.8,T);limb([f2[0]-back,f2[1]],f2,3,2.6,B)}
  limb(h1,k1,4,4,T);limb(k1,f1,3.8,3,T);limb([f1[0],f1[1]+1],[f1[0]+toe,f1[1]+2],3,2.4,B);
  if(d>2){limb(h2,k2,4,3.8,T);limb(k2,f2,3.4,3,T);limb(f2,[f2[0]+back,f2[1]],3.2,3,B)}
  for(let y=0;y<cut;y++)for(let x=0;x<W;x++){const v=o[px(x,y)];if(v>=0&&y+drop<H)r[px(x,y+drop)]=v}ring(r);return r}
function zedCell(q,S){if(q.d>4&&!q.armed&&!q.arm1){const r=mirror(zedCell({...q,d:8-q.d},S));EYES=EYES.map(([x,y])=>[W-1-x,y]);return r}   // their hands are empty, so right is simply left turned round
  const flip=q.d>4,d=flip?8-q.d:q.d,A=S.get(q.id),lg=S.get('legs'),bob=q.leg?BOB[q.leg-1]:0,f=flip!==!!q.f.flip?{...q.f,flip}:q.f,z=f.zed;let a=fresh(),dx=0,dy=0,m;
  const L=fresh();blit(L,lg,lg.m[q.d+''+q.leg],0,0);if(q.up){a=L.slice();dx=q.dx||0;dy=(q.dy||0)+bob;m=A.m[q.d+q.up]}else m=A.m[q.d+(q.leg?'w'+(q.leg-1):'i'+(q.fr||0))];
  blit(a,A,m,dx,dy);let off=[m.length>6?m[6]+dx:0,m.length>6?m[7]+dy:bob],ov=null;if(m.length>8){ov=fresh();blit(ov,A,A.o[m[8]],dx,dy);const p=labels(ov,true);if(!q.armed)for(let i=0;i<N;i++)if(p[i]===7||p[i]===5||p[i]===4&&sum(ov[i])>=140&&Math.abs(R_(ov[i])-B_(ov[i]))<14)ov[i]=-1;const lv=M();if(!q.armed)for(let i=0;i<N;i++)lv[i]=ov[i]>=0&&sum(ov[i])>=75?1:0;for(const c of comps(lv,1))if(c.length<6)for(const i of c){lv[i]=0;ov[i]=-1}const nr=dil(lv,1);if(!q.armed)for(let i=0;i<N;i++)if(ov[i]>=0&&!lv[i]&&!nr[i])ov[i]=-1}
  if(q.up==='pj'&&(q.d===1||q.d===7)){const x0=q.d===1?m[4]+dx:m[4]+dx+m[2]-9;for(let y=50;y<72;y++)for(let x=x0;x<x0+9;x++){const i=px(x,y);if(pm(a[i])===3){const l=lum(a[i]);a[i]=SK[(l>=100)+(l>=130)+(l>=160)]}}}   // this fist was coloured in as sleeve on his sheet
  if(q.id!=='fists'&&!q.armed)disarm(a,L);if(q.arm1)lopped(a,q.d,q.up,L);const ar=ARM[q.up]&&ARM[q.up][d];if(ar)shorten(a,ar,L,d===4||d===1&&q.up==='as'?3:4);if(q.up==='as'&&d===0)for(let i=71*W;i<N;i++)a[i]=L[i];let lb=belt(L);if(flip){a=mirror(a);if(ov)ov=mirror(ov);off=[-off[0],off[1]];lb=belt(mirror(L))}
  let o=zedBody(a,d,off,f,ov,lb,q.up,!!q.armed);const wy0=LAST.wy;const HS=S.get('heads'),get=n=>{let l=layers.get(n);if(l===undefined){l=null;if(HS.m[n]){l=fresh();blit(l,HS,HS.m[n],0,0)}layers.set(n,l)}return l},hk=q.fid+'z'+q.d+(q.dead?'x':'')+(q.shout?'o':'');
  let hd=q.nohead?fresh():heads.get(hk);if(!hd){hd=zedHead(d,{...f,zed:{...z,shut:q.dead,shout:q.shout}},get);if(heads.size>400)heads.clear();heads.set(hk,hd)}
  // everything above the belt slides forward, one shoulder lower than the other
  const bent=Math.abs(off[1])>5||q.up==='pg',st=q.stoop!=null?q.stoop:bent?0:3,s=[0,-1,-1,1,0][d],wy=70,sh=y=>Math.round(s*st*Math.max(0,wy-y)/18);
  if(s&&st){const r=o.slice(),slide=(a,y)=>{const k=sh(y),b=a.slice(y*W,y*W+W);for(let x=0;x<W;x++)a[y*W+x]=x-k>=0&&x-k<W?b[x-k]:-1};for(let y=0;y<wy;y++){slide(o,y);if(ov)slide(ov,y)}}
  else if(st&&!q.up){const rt=z.seed%2===0;for(let y=83;y>1;y--)for(let x=rt?76:0;x<(rt?W:59);x++)o[px(x,y)]=o[px(x,y-2)];ring(o)}
  const hx_=s*(st?st+1:0)+(d===0||d===4?z.tilt*(d?-1:1):0)+off[0]+(q.hx||0),hy=(st?d===4?4:3:1)+off[1]+(f.fem?2:0)+(q.hy||0);
  let ang=(d===0||d===1?z.angle:d===4?-z.angle:0)+(q.ang||0)*(s||1);if(Math.abs(ang)>3)hd=turn(hd,ang,67,52);
  EYES=d>2||q.dead||q.nohead?[]:[[[63,45],[70,45]],[[64,45],[59,45]],[[60,45]]][d].map(([x,y])=>{const r=ang*Math.PI/180,X=x-67,Y=y-52;return[Math.round(67+X*Math.cos(r)-Y*Math.sin(r))+hx_,Math.round(52+X*Math.sin(r)+Y*Math.cos(r))+hy+(q.crawl?17:0)]});
  if(q.nohead)for(let x=-3;x<4;x++)for(let y=-1;y<3;y++){const i=px(67+off[0]+x+(st?s*3:0),54+dy+y);if(o[i]>=0||y>0)o[i]=y<1?0x3a1612:SAL[1]}
  if(st&&d>0&&d<4&&!q.nohead){const x1=67+hx_+(d<3?1:-1),x0=67+off[0]+s*st*.7+(d<3?2:-2);for(let y=50+dy;y<60+dy;y++){const t=(y-50-dy)/9,c=x1+(x0-x1)*t;for(let x=Math.trunc(c-4);x<Math.trunc(c+5);x++){const i=px(x,y);if(o[i]>=0&&(o[i]!==K||y>57+dy))continue;o[i]=x>c+1?SAL[1]:SAL[2]}}ring(o)}
  for(let y=0;y<H;y++){const Y=y+hy;if(Y<0||Y>=H||d===4&&st&&y>=52)continue;for(let x=0;x<W;x++){const X=x+hx_;if(X<0||X>=W)continue;const c=hd[px(x,y)];if(c>=0)o[px(X,Y)]=c}}
  if(ov&&!q.nohead)front(o,ov,f,R4(f.top),SKIN[9]);ring(o);
  for(const c of comps((()=>{const m=M();for(let i=0;i<N;i++)m[i]=o[i]>=0?1:0;return m})(),1))if(c.length<22)for(const i of c)o[i]=-1;
  if(q.crawl)o=crawl(o,d,wy0);else if(q.kneel){o=kneel(o,d,wy0);EYES=EYES.map(([x,y])=>[x,y+13])}const tn=DARK[z.tone||0];if(tn.size)for(let i=0;i<N;i++){const c=tn.get(o[i]);if(c!==undefined)o[i]=c}
  if(flip){o=mirror(o);EYES=EYES.map(([x,y])=>[W-1-x,y])}EYES=EYES.map(([x,y])=>[x,y+(q.sink||0)]);for(let k=0;k<(q.sink||0);k++){const y=SINK[k%SINK.length];o.copyWithin(W,0,y*W);o.fill(-1,0,W)}return o}
// ---- one finished frame, from the survivor's own sheets. S: his sheets by id {m,o,w,d}. q: {fid,f,id,d (0-7),up,leg,fr,dx,dy,sink,dead}
const BOB=[1,1,0,0,1,1,0,0],SINK=[86,92,83,95,80,89,78,98,74,71,68];
function blit(o,s,m,dx,dy){if(!m)return;const [sx,sy,w,h0,ox,oy]=m;for(let y=0;y<h0;y++){const Y=oy+dy+y;if(Y<0||Y>=H)continue;for(let x=0;x<w;x++){const X=ox+dx+x;if(X<0||X>=W)continue;const c=s.d[(sy+y)*s.w+sx+x];if(c>=0)o[Y*W+X]=c}}}
const layers=new Map(),heads=new Map(),belts=new Map(),fresh=()=>new Int32Array(N).fill(-1);
function cell(q,S){EYES=[];if(q.f.zed)return zedCell(q,S);const flip=q.d>4,d=flip?8-q.d:q.d,A=S.get(q.id),lg=S.get('legs'),bob=q.leg?BOB[q.leg-1]:0;let a=fresh(),dx=0,dy=0,m;
  if(q.up){blit(a,lg,lg.m[q.d+''+q.leg],0,0);dx=q.dx||0;dy=(q.dy||0)+bob;m=A.m[q.d+q.up]}else m=A.m[q.d+(q.leg?'w'+(q.leg-1):'i'+(q.fr||0))];
  blit(a,A,m,dx,dy);let off=[m.length>6?m[6]+dx:0,m.length>6?m[7]+dy:bob],ov=null;if(m.length>8){ov=fresh();blit(ov,A,A.o[m[8]],dx,dy)}
  const bk=q.d+'|'+q.leg;let lb=belts.get(bk);if(!lb){let l=fresh();blit(l,lg,lg.m[q.d+''+q.leg],0,0);if(flip)l=mirror(l);belts.set(bk,lb=belt(l))}
  if(flip){a=mirror(a);if(ov)ov=mirror(ov);off=[-off[0],off[1]]}
  const f=flip!==!!q.f.flip?{...q.f,flip}:q.f,hk=q.fid+'|'+q.d+(q.dead?'x':'');let hd=q.nohead?fresh():heads.get(hk);
  if(!hd){const HS=S.get('heads'),get=n=>{let l=layers.get(n);if(l===undefined){l=null;if(HS.m[n]){l=fresh();blit(l,HS,HS.m[n],0,0)}layers.set(n,l)}return l};hd=head(d,q.dead?{...f,shut:1}:f,get);if(heads.size>400)heads.clear();heads.set(hk,hd)}
  let r=dress(a,d,off,f,hd,q.nohead?null:ov,lb,q.id!=='fists'||!!q.up);if(flip)r=mirror(r);
  for(let k=0;k<(q.sink||0);k++){const y=SINK[k%SINK.length];r.copyWithin(W,0,y*W);r.fill(-1,0,W)}
  return r}
// the numbers become a picture's bytes: most fit a smaller one, a long gun held out needs the whole cell
const BOX=[22,12,90,94];
function pack(r){let x0=W,x1=0,y0=H,y1=0;for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++)if(r[i]>=0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const [bx,by,bw,bh]=BOX,sm=x0>=bx&&x1<bx+bw&&y0>=by&&y1<by+bh,ox=sm?bx:0,oy=sm?by:0,w=sm?bw:W,h0=sm?bh:H,u=new Uint32Array(w*h0);
  for(let y=0;y<h0;y++)for(let x=0;x<w;x++){const v=r[(y+oy)*W+x+ox];if(v>=0)u[y*w+x]=(255<<24|(v&255)<<16|(v&0xff00)|v>>16)>>>0}return{ox,oy,w,h:h0,b:u.buffer,e:EYES}}
return{W,H,N,head,dress,fitOf,belt,mirror,cell,pack,zedFit,eyewear,slim,broad,blit,isHair}};
const FOLK=folkTools(HERO_PARTS);
