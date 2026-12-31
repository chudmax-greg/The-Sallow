// ---------- everybody else who is alive: the survivor's own frames, dressed as somebody else (dress-people.js) ----------
// A finished frame takes a few thousandths of a second to dress, so a worker makes them in the background and they are kept.
// Until a new frame is ready the last one of that person is shown. No worker (some browsers): made here, a few at a time.
const FOLK_CFG={keep:2600,flight:3,crew:3,slow:5,step:12,aimHold:1.7,recoil:.12,hit:.32};
const FOLK_APRON=new Set(['laundress','cook','vellCook','grocer','nurse','doctor','barkeep','vellFarmer','produce','baker','washer']);
const FKS={wk:null,sheets:new Map(),sent:new Set(),cells:new Map(),wait:new Map(),q0:[],q:[],n:0,busy:0,ids:0,at:0};
const FOLK_OF=new WeakMap();
function folkBoot(){if(FKS.wk!==null)return;FKS.wk=false;try{
  const src='const HERO_PARTS='+JSON.stringify(HERO_PARTS)+';const T=('+folkTools.toString()+')(HERO_PARTS),S=new Map();onmessage=e=>{const m=e.data;if(m.sheet){S.set(m.sheet.id,m.sheet);return}let r=null;try{r=T.pack(T.cell(m.q,S))}catch(x){}postMessage({k:m.k,r},r?[r.b]:[])}';
  const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'})),n=clamp((navigator.hardwareConcurrency||2)-1,1,FOLK_CFG.crew),W_=[];for(let i=0;i<n;i++){const w=new Worker(url);w.busy=0;W_.push(w)}
  for(const w of W_){w.onmessage=e=>{w.busy--;FKS.busy--;folkDone(e.data.k,e.data.r);folkPump()};
  w.onerror=()=>{FKS.wk=false;FKS.busy=0;for(const [k,q] of FKS.wait)if(!FKS.q.includes(k))FKS.q.push(k)}}
  // one job goes to whoever has least to do, a sheet goes to everybody
  FKS.wk={n,postMessage(m){if(m.sheet){for(const w of W_)w.postMessage(m);return}let b=W_[0];for(const w of W_)if(w.busy<b.busy)b=w;b.busy++;b.postMessage(m)}}}catch(e){FKS.wk=false}}
// one of the survivor's sheets as plain numbers. null while the picture is still loading
function folkSheet(id){if(FKS.sheets.has(id))return FKS.sheets.get(id);const A=id==='heads'?HERO_HEADS:HERO_ART[id];if(!A)return null;let r=HERO.raw[id];if(!r){r=HERO.raw[id]=new Image();r.src='data:image/png;base64,'+A.p}
  if(!r.complete||!r.naturalWidth)return null;const w=r.naturalWidth,h=r.naturalHeight,c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(r,0,0);
  const u=g.getImageData(0,0,w,h).data,d=new Int32Array(w*h);for(let i=0,j=0;i<d.length;i++,j+=4)d[i]=u[j+3]>127?u[j]<<16|u[j+1]<<8|u[j+2]:-1;const s={id,m:A.m,o:A.o,w,d};FKS.sheets.set(id,s);
  folkBoot();if(FKS.wk)FKS.wk.postMessage({sheet:s});return s}
const folkReady=id=>!!(folkSheet('heads')&&folkSheet('legs')&&folkSheet('fists')&&folkSheet(id));
function folkDone(k,r){if(k.startsWith('HERO|')){heroMade(k,r);return}const q=FKS.wait.get(k);FKS.wait.delete(k);if(!q)return;if(!r){FKS.cells.set(k,0);return}
  const c=document.createElement('canvas');c.width=r.w;c.height=r.h;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.b),r.w,r.h),0,0);
  if(FKS.cells.size>=FOLK_CFG.keep){let n=300;for(const o of FKS.cells.keys()){FKS.cells.delete(o);if(--n<=0)break}}FKS.cells.set(k,{c,ox:r.ox,oy:r.oy,w:r.w,h:r.h,e:r.e})}
function folkPump(){if(FKS.wk){while(FKS.busy<FOLK_CFG.flight*FKS.wk.n&&FKS.q0.length+FKS.q.length){const k=FKS.q0.length?FKS.q0.shift():FKS.q.shift(),q=FKS.wait.get(k);if(!q)continue;FKS.busy++;FKS.wk.postMessage({k,q})}}
  else{const t=performance.now();if(t-FKS.at<14)return;FKS.at=t;while(FKS.q0.length+FKS.q.length&&performance.now()-t<FOLK_CFG.slow){const k=FKS.q0.length?FKS.q0.shift():FKS.q.shift(),q=FKS.wait.get(k);if(!q)continue;let r=null;try{r=FOLK.pack(FOLK.cell(q,FKS.sheets))}catch(e){}folkDone(k,r)}}
  if(FKS.q.length>400)for(const k of FKS.q.splice(300))FKS.wait.delete(k)}
// what a person wears, worked out once for each look
function folkFit(L,apron){let F=FOLK_OF.get(L);if(!F||F.apron!==!!apron){F={fid:++FKS.ids,apron:!!apron,f:FOLK.fitOf(L,apron),last:null,x:null,y:0,dist:0,mvT:-9,back:0};FOLK_OF.set(L,F)}return F}
// ask for a frame. Now (it is about to be shown) goes to the front of the line, behind anyone not seen at all yet; soon goes to the back
function folkCell(F,id,d,up,leg,fr,o,soon){o=o||{};const dx=o.dx||0,dy=o.dy||0,sink=o.sink||0,k=F.fid+'|'+id+d+(up||'')+'|'+leg+'|'+fr+'|'+dx+'|'+dy+'|'+sink+(o.dead?'x':'')+(o.nohead?'n':'')+(F.zed?'|'+[o.stoop,o.hy,o.ang,o.shout,o.armed,o.arm1,o.crawl]:'');
  const c=FKS.cells.get(k);if(c)return c;if(c===0||!folkReady(id))return null;if(!HERO_ART[id].m[d+(up||(leg?'w'+(leg-1):'i'+fr))])return null;
  if(!FKS.wait.has(k)){FKS.wait.set(k,{fid:F.fid,f:F.f,id,d,up,leg,fr,dx,dy,sink,dead:!!o.dead,nohead:!!o.nohead,stoop:o.stoop,hy:o.hy,ang:o.ang,shout:o.shout,armed:o.armed,arm1:o.arm1,crawl:o.crawl});!F.last&&!soon?FKS.q0.push(k):soon?FKS.q.push(k):FKS.q.unshift(k)}folkPump();return null}
// the frame to show now, or the last one while it is being made. A person seen for the first time also gets the rest of the walk ordered
function folkGet(F,id,d,up,leg,fr,o){const c=folkCell(F,id,d,up,leg,fr,o);if(c){F.last=c;F.lastD=d;if(!up&&leg&&FKS.wk)for(let i=1;i<3;i++)folkCell(F,id,d,null,(leg-1+i)%8+1,0,null,1);return c}
  if(F.lastD!==d&&!up){for(let i=1;i<9;i++){const q=FKS.cells.get(F.fid+'|'+id+d+'|'+i+'|0|0|0|0');if(q)return q}}return F.last}
function folkPut(c,x,y,wx,wy){const X=x-HERO_CFG.fx+c.ox,Y=y-HERO_CFG.fy+c.oy;if(wx==null)lc.drawImage(c.c,X,Y,c.w,c.h);else litDraw(c.c,X,Y,c.w,c.h,wx,wy,false)}
// how far they have walked, from where they really are: not everyone who moves counts their own steps
function folkWalk(F,x,y,aim){if(F.x!=null&&F.t!==now){const dx=x-F.x,dy=y-F.y,m=Math.hypot(dx,dy);if(m>.04&&m<30){F.dist+=m;F.mvT=now;F.back=dx*Math.cos(aim)+dy*Math.sin(aim)<-.5*m?1:0}}if(F.t!==now){F.x=x;F.y=y;F.t=now}
  if(now-F.mvT>.09||now<F.mvT)return 0;const k=Math.floor(F.dist/FOLK_CFG.step)%8;return 1+(F.back?7-k:k)}
// the pose above the belt, from the same clocks the fight runs on. null = carrying what they carry
function folkUpper(n,id,d){const f=HERO_ART[id].f,v=HERO_SIDE[d];
  if(f==='pistol'||f==='long'){const s=now-(n.shotT||-9),tg=n.aimT>0&&n.aimTarget;if(!tg&&!(s>=0&&s<FOLK_CFG.aimHold))return null;const kick=s>=0&&s<FOLK_CFG.recoil;return{up:f==='pistol'?'aimr':'aims',dx:kick?-v:0,dy:kick&&!v?1:0}}
  const u=n.pfWind>0?.1:n.swingT?(now-n.swingT)/NPC_FIGHT.swing:9;if(u<0||u>1.25)return null;
  if(f==='sweep'){const a=d===0||d===1||d===7||d===4;return{up:u<.35?'aq':u<.55?(a?'mw':'mu'):u<.75?(a?'mm':'mw'):a?'me':'mt',dx:u<.35?0:v,dy:0}}
  const S=HERO_POSE[f];return S?{up:u<.35?S[1]:u<.8?S[2]:S[3],dx:u<.35?0:v,dy:0}:null}
// a living person. Returns the picture it drew, or false while there is nothing to show yet
function drawFolk(n,x,y,ng){const F=folkFit(n.look,FOLK_APRON.has(n.role)&&n.look.sex==='f'),id=ng&&HERO_ART[ng]?ng:'fists';if(!folkReady('fists'))return false;
  const sw=n.swingT&&now-n.swingT<NPC_FIGHT.swing*1.25&&now>=n.swingT||n.pfWind>0,aim=sw?n.swingA:n.aimT>0&&n.aimTarget&&n.aimA!=null?n.aimA:n.aim,d=dir8(aim),leg=folkWalk(F,n.x,n.y,aim),up=folkReady(id)?folkUpper(n,id,d):null;
  const h=Number.isFinite(n.hitA)&&now-(n.hurtT||-9)<FOLK_CFG.hit*.6&&now>=n.hurtT?2:n.pf&&n.pf.mode==='beg'?6:0;   // a hit: the knees give for a moment
  const c=folkGet(F,folkReady(id)?id:'fists',d,up&&up.up,leg,up||leg?0:Math.floor(now/.45+(n.id||0)*.37)%4,h?{...up,sink:h}:up);if(!c)return false;
  folkPut(c,x,y,n.x,n.y);return c}
// not one frame could be made in four seconds: something is wrong, so use the old drawings. Never some people in one style and some in the other
function folkLate(){FKS.t0=FKS.t0||performance.now();return !FKS.cells.size&&performance.now()-FKS.t0>4000}
// somebody who is not going anywhere: on the gallows, in the dirt. o: dead (eyes shut), nohead, sink
function folkStill(L,o){return folkReady('fists')?folkGet(folkFit(L),'fists',o&&o.d||0,o&&o.up||null,0,0,o):null}
// just the head of a front-facing person, for the block
function folkHead(L,x,y,a){const c=folkStill(L,{dead:1});if(!c)return;const sx=54-c.ox,sy=28-c.oy;lc.save();lc.translate(x,y);if(a)lc.rotate(a);lc.drawImage(c.c,sx,Math.max(0,sy),27,25,-13,-13,27,25);lc.restore()}
// where a shot leaves their gun, in world units
function folkMuzzle(n,a){const A=HERO_ART[n.gun],t=A&&A.tip&&A.tip[dir8(a)];return t?[n.x+t[0],n.y+t[1]]:[n.x+Math.cos(a)*22,n.y-22+Math.sin(a)*22]}
