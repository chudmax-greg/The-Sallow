// ---------- the dead: the people of the county, ill and out of their minds, on the survivor's own frames ----------
// How one of them looks comes from the same dresser as the living (zedFit and zedCell in dress-people.js) and the frames from the same store (draw-people.js).
// Only the drawing is here: health, speed and attacks come from zombies.js, attacks.js and behavior.js.
// ZED_KINDS: special ones. often: how likely an ordinary unarmed walker is to be this kind. look: what he always wears. fit: what the dresser does differently.
const ZED_KINDS={blackhands:{often:1/6,fit:{black:1},look:{sex:'m',build:'gaunt',hair:'messy',hairC:'#1e1a16',facial:'none',head:'none',top:'suspenders',topC:'#74818a',shirtC:'#74818a',bottom:'pants',bottomC:'#5e4634',boots:'#5e4228',scarf:null,eyewear:'none',gloves:'none',bandolier:false,gear:[]}}};
// wander, run: how far one walks on each frame. sick: how often one standing alone doubles over. mid: from the feet to the middle of a lying body
const ZED_CFG={wander:8,run:12,strike:.1,follow:.34,down:.35,sick:.2,mid:34};
const ZED_STEP=[1,1,2,3,3,4,5,5,6,7,7,8],ZED={down:new WeakMap()};                     // the uneven steps of one who is only wandering
// which kind a new one is, once the rest of it is settled (called from setupZ)
function zedPick(z){if(z.kind!=='walker'||z.weapon||z.zx.oneArm)return;let r=Math.random();for(const k in ZED_KINDS){const K=ZED_KINDS[k];if((r-=K.often)>=0)continue;z.art=k;z.look={...z.look,...K.look};return}}
function zedFitOf(z){let F=FOLK_OF.get(z.look);if(!F||!F.zed){const f=FOLK.fitOf(z.look),K=ZED_KINDS[z.art];if(z.kind==='brute'&&!f.fem)f.sturdy=true;F={fid:++FKS.ids,zed:1,f:FOLK.zedFit(f,(z.zx.seed|0)>>>0,K&&K.fit),last:null};FOLK_OF.set(z.look,F)}return F}
const zedArmed=z=>!!(z.weapon&&HERO_ART[z.weapon]&&!z.crawler&&!z.zx.oneArm);
// ---- which frame one of them is in, from the same state the fight itself runs on
function zedPose(z,d){const arm1=z.zx.oneArm?1:0;
  if(z.crawler)return{id:'hoe',up:'af',o:{crawl:1,hy:z.moving?Math.floor(z.walk/7)%2:0,shout:z.atk>0||z.grabbing||z.recT>0?1:0}};
  if(z.kneelT>now||z.climb){const ar=zedArmed(z);return ar?{id:z.weapon,up:null,o:{armed:1,stoop:1}}:arm1?{id:'fists',up:null,o:{arm1,stoop:1}}:{id:'fists',up:'pj',o:{stoop:1}}}
  const armed=zedArmed(z),bare={id:'fists',up:null},A=(up,o)=>({id:z.weapon,up,o:{armed:1,...o}}),two=armed&&HERO_ART[z.weapon].f==='two';
  const grab=arm1?{id:'fists',up:'pj',o:{arm1,shout:1}}:{id:'hoe',up:'as',o:{shout:1}};
  if(z.grabbing||z.lunge)return armed&&!z.grabbing?A(two?'ah':'hq',{shout:1}):grab;
  if(z.atk>0&&z.atk0>0){const k=z.atkK||'swipe';if(k==='grab'||k==='lunge')return armed&&k==='lunge'?A(two?'ah':'hq',{shout:1}):grab;return armed?A(two?(k==='heavy'?'ah':'aq'):k==='heavy'?'hh':'hq',{shout:1}):{id:'hammer',up:'hq',o:{arm1,shout:1}}}
  if(z.stun>0||z.snapT>now)return armed?A(null,{sink:2,hy:1}):arm1?{...bare,o:{arm1,sink:2,hy:2}}:{id:'fists',up:'pg',o:{sink:2}};        // hands up over the face
  if(z.recT>0&&z.recDur>0){const t=z.recDur-z.recT;if(t<ZED_CFG.follow){if(z.lastK==='grab'||z.lastK==='lunge')return armed?A(null):grab;return armed?A(two?(t<ZED_CFG.strike?'as':'af'):t<ZED_CFG.strike?'hs':'hf'):{id:'hammer',up:t<ZED_CFG.strike?'hs':'hf',o:{arm1}}}}
  const hunt=z.state==='chase',base=armed?{id:z.weapon,up:null}:bare,ex=armed?{armed:1}:arm1?{arm1}:{};
  if(z.mark>.75||(z.state==='investigate'||z.state==='shadow')&&!z.moving)return{...base,leg:z.moving?1+Math.floor(z.walk/ZED_CFG.run)%8:0,o:{...ex,stoop:0,ang:-6}};             // it has heard something: up straight, listening. For a moment almost well
  if(z.moving){if(hunt){const l=Math.floor(z.walk/ZED_CFG.run)%8,o={...ex,ang:l<4?4:-3,hy:l%4===2?1:0};return armed?{...base,leg:l+1,o}:{id:'fists',up:'pj',leg:l+1,o}}
    const l=ZED_STEP[Math.floor(z.walk/ZED_CFG.wander+z.id*5)%12];return{...base,leg:l,o:{...ex,hy:l%4===3?1:0}}}
  if(hunt)return armed?{...base,leg:0,o:{...ex,stoop:1}}:{id:'fists',up:'pj',leg:0,o:ex};
  if(z.hab&&z.hab.on){const p=habitPose(z);if(p)return p}
  const t=now/2.6+z.id*.37,g=Math.floor(t),r=Math.abs(Math.sin(g*12.9898+z.id*78.233)*43758.5453)%1,u=t-g;
  if(!armed&&!arm1&&r<ZED_CFG.sick)return{id:'hoe',up:'af',o:{hy:u*6%2<1?0:1}};
  return{...base,leg:0,o:{...ex,hy:1,ang:r>.6&&u>.3&&u<.38?8:0}}}
// a frame, or the nearest one there is while it is being made
function zedGet(z,F,p,d){const id=folkReady(p.id)?p.id:'fists';return folkGet(F,id,d,id===p.id?p.up:null,p.leg||0,0,p.o||{})}
function zedPut(z,c,x,y){const sc=z.sc||1,X=x+(c.ox-HERO_CFG.fx)*sc,Y=y+(c.oy-HERO_CFG.fy)*sc;litDraw(c.c,X,Y,c.w*sc,c.h*sc,z.x,z.y);return z._sil=[c.c,X,Y,now,z.y,c.w*sc,c.h*sc]}
// down on one knee: the same picture from the belt up, set lower, over legs drawn for it in the same trousers and boots. cx: which way it faces across the screen
const KNEEL_PIC=new WeakMap();
function zedKneel(c,cx){const side=cx>.38?1:cx<-.38?-1:0;let M=KNEEL_PIC.get(c);if(!M)KNEEL_PIC.set(c,M={});if(M[side])return M[side];
  const pad=14,hip=77-c.oy,foot=HERO_CFG.fy-c.oy,mid=HERO_CFG.fx-c.ox+pad,drop=KNEEL.drop,w=c.w+pad*2,h=Math.max(c.h,foot+3),k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d',{willReadFrequently:true});
  g.drawImage(c.c,0,0);const src=g.getImageData(0,0,c.w,c.h).data,tone=(y0,y1)=>{const n={};let best=null,bn=0;for(let y=Math.max(0,y0);y<Math.min(c.h,y1);y++)for(let x=Math.max(0,mid-pad-9);x<Math.min(c.w,mid-pad+10);x++){const i=(y*c.w+x)*4;if(src[i+3]<200||src[i]+src[i+1]+src[i+2]<75)continue;const q=(src[i]<<16|src[i+1]<<8|src[i+2])+'';n[q]=(n[q]||0)+1;if(n[q]>bn){bn=n[q];best=+q}}return best};
  const mul=(v,m)=>`rgb(${[v>>16,v>>8&255,v&255].map(t=>Math.min(255,Math.round(t*m))).join()})`,tr=tone(hip+4,foot-9)??0x3c342c,bt=tone(foot-6,foot)??0x33261c;
  g.clearRect(0,0,w,h);const B=(x,y,W2,H2,col)=>{g.fillStyle=col;g.fillRect(side<0?mid*2-x-W2:x,y,W2,H2)},m=mid,G=foot;
  if(side){ /* the far leg: thigh down to the ground, shin out behind */ B(m-7,G-15,9,13,mul(tr,.72));B(m-17,G-6,16,5,mul(tr,.72));B(m-22,G-7,6,6,mul(bt,.8));
    /* the near one: thigh out in front, shin upright */ B(m-5,G-16,17,8,mul(tr,1.08));B(m+5,G-10,7,7,mul(tr,.9));B(m+5,G-4,10,4,mul(bt,1))}
  else{ B(m-10,G-14,9,11,mul(tr,.78));B(m-10,G-4,9,3,mul(tr,.6)); B(m,G-16,10,8,mul(tr,1.1));B(m+1,G-9,8,6,mul(tr,.85));B(m+1,G-4,9,4,mul(bt,1))}
  { /* the dark line round them */ const I=g.getImageData(0,0,w,h),D=I.data,on=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&D[(y*w+x)*4+3]===255,E=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!on(x,y)&&(on(x-1,y)||on(x+1,y)||on(x,y-1)||on(x,y+1)))E.push((y*w+x)*4);for(const i of E){D[i]=20;D[i+1]=15;D[i+2]=13;D[i+3]=254}g.putImageData(I,0,0)}
  g.drawImage(c.c,0,0,c.w,hip,pad,drop,c.w,hip);   /* belt up */
  for(const [x0,x1] of [[0,mid-pad-13],[mid-pad+13,c.w]])if(x1>x0){const H2=Math.min(c.h-hip,foot-hip-drop+2);if(H2>0)g.drawImage(c.c,x0,hip,x1-x0,H2,pad+x0,hip+drop,x1-x0,H2)}   /* a hand or a weapon hanging lower than that */
  return M[side]={c:k,ox:c.ox-pad,oy:c.oy,w,h,e:c.e&&c.e.map(([x,y])=>[x,y+drop])}}
// lying, falling or getting up: turned about the feet. s: which way (-1 left, 1 right), u: how far over, 1 = flat
function zedLie(z,c,x,y,s,u){const sc=z.sc||1;lc.save();lc.translate(Math.round(x),Math.round(y));lc.rotate(s*Math.PI/2*u);if(sc!==1)lc.scale(sc,sc);litDraw(c.c,c.ox-HERO_CFG.fx,c.oy-HERO_CFG.fy,c.w,c.h,z.x,z.y);lc.restore()}
const zedFlat=z=>({id:'fists',up:z.zx.oneArm?null:'pg',o:{dead:1,sink:4,arm1:z.zx.oneArm?1:0,nohead:z.decap?1:0}});
// the way a lying one faces: on its side or its back, always the same for the same one
const zedLieDir=z=>[0,1,2,7][((z.zx.seed|0)>>>3)%4];
function drawZombie(z){if(z.hideUntil>now)return;if(z.fresh&&z.dormant&&!z.riseT){const [bx,by]=scr(z.x,z.y);layOut(folkStill(z.look,{d:0,dead:1,sink:4}),bx,by,z.lieA,.96);return}if(z.pd&&z.dormant&&!z.riseT){const f=fallen().find(f=>f.n+1===z.pd);if(f){drawBody(f);return}}const [x,y]=scr(z.x,z.y),F=zedFitOf(z),C=ZED_CFG,sc=z.sc||1;z._eye=null;if(!folkReady('fists'))return;
  if(z.dormant||z.downT>0){const s=z.lieA<0?-1:1;let u=1;
    if(z.dormant){if(z.riseT)u=clamp(z.riseT/.7,0,1)}
    else{let D=ZED.down.get(z);if(!D||now-D.seen>.3)ZED.down.set(z,D={at:now,seen:now});D.seen=now;u=Math.min(clamp((now-D.at)/.3,.25,1),clamp(z.downT/C.down,0,1))}
    const p=zedFlat(z),up=z.dormant&&!z.riseT;if(!up)p.o={...p.o,dead:0};const c=zedGet(z,F,p,zedLieDir(z));if(c)zedLie(z,c,x-s*C.mid*u*sc+(z.riseT?R(-1,1):0),y+6*u,s,u);return}
  fshadow(x,y);const d=dir8(z.dir),p=zedPose(z,d);let c=zedGet(z,F,p,d);if(!c)return;if(z.kneelT>now||z.climb)c=zedKneel(c,Math.cos(z.dir));let ox=z.hab?habSway(z):0,oy=0;
  if(z.stun>0&&(z.rx==='stagger'||z.rx==='knockback')){const u=z.rxDur>0?clamp(z.stun/z.rxDur,0,1):1,a=Number.isFinite(z.flinchA)?z.flinchA:z.dir;ox=Math.cos(a)*7*u;oy=Math.sin(a)*4*u}
  else if(z.snapT>now&&Number.isFinite(z.flinchA)){const u=clamp((z.snapT-now)/.22,0,1)**2;ox=Math.cos(z.flinchA)*5*u;oy=Math.sin(z.flinchA)*3*u}
  else if(z.atk>0&&z.atk0>0){const u=clamp(1-z.atk/z.atk0,0,1),k=z.atkK==='grab'?1:-1,w=Math.sin(u*Math.PI*.5);ox=Math.cos(z.dir)*4*w*k+(u>.62&&u<.9?Math.sin(now*55+z.id):0);oy=Math.sin(z.dir)*2*w*k}
  else if(z.grabbing)ox=Math.sin(now*22+z.id)*.9;
  else if(z.recT>0){const u=z.recDur>0?clamp(z.recT/z.recDur,0,1):1;ox=Math.cos(z.dir)*5*u;oy=Math.sin(z.dir)*3*u}
  const S=zedPut(z,c,x+Math.round(ox),y+Math.round(oy));
  if(z.flashT>now){lc.save();lc.globalAlpha=.8;lc.drawImage(silOf(c.c,'#f4ecdc'),S[1],S[2],S[5],S[6]);lc.restore()}
  if(z.hp<z.maxHp&&!z.crawler){const q=zedFlat(z);folkCell(F,'fists',zedLieDir(z),q.up,0,0,{...q.o,nohead:0},1)}              // hurt already: have the last frame ready
  if(c.e&&c.e.length)z._eye=c.e.map(([ex,ey])=>[S[1]+(ex-c.ox)*sc,S[2]+(ey-c.oy)*sc])}
// killed: the knees go, then over, arms still up round the head. The last 40 stay as they fell; older ones are only the picture on the ground
function drawZedFall(c){const z=c.z,F=zedFitOf(z),[x,y]=scr(z.x,z.y),u=clamp((now-c.t0)/FALL_CFG.dur,0,1),e=u<.22?0:((u-.22)/.78)**2,p=zedFlat(z);if(!folkReady('fists'))return;
  const buck=u<.22&&!z.decap,d=buck?dir8(z.dir):zedLieDir(z),q=buck?zedPose({...z,stun:1,atk:0,grabbing:false,lunge:null},d):p,cl=z.decap?zedNow(F,p.id,d,p.up,p.o):zedGet(z,F,q,d);if(cl)zedLie(z,cl,x,y+6*e,c.s,e);if(z.decap)zedHeadAt(z,F,x+c.s*(20+u*70),y+8-Math.sin(u*Math.PI)*34,c.s*(u*6+2))}
// only the head, for one who has lost it
function zedHeadAt(z,F,x,y,a){const c=folkCell(F,'fists',1,null,0,0,{dead:1});if(!c)return;lc.save();lc.translate(x,y);lc.rotate(a);lc.drawImage(c.c,52-c.ox,29-c.oy,27,26,-13,-13,27,26);lc.restore()}
// the same picture on the ground itself, made at once if it has to be
function zedNow(F,id,d,up,o){if(!folkReady(id))return null;const c=folkCell(F,id,d,up,0,0,o);if(c)return c;const was=F.now&&F.now[id+d+up+JSON.stringify(o)];if(was)return was;const r=FOLK.pack(FOLK.cell({fid:F.fid,f:F.f,id,d,up,leg:0,fr:0,...o},FKS.sheets)),k=document.createElement('canvas');k.width=r.w;k.height=r.h;k.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.b),r.w,r.h),0,0);return(F.now=F.now||{})[id+d+up+JSON.stringify(o)]={c:k,ox:r.ox,oy:r.oy,w:r.w,h:r.h}}
function zedCorpse(c){const z=c.z,F=zedFitOf(z),sc=z.sc||1,x=Math.round(z.x),y=Math.round(z.y),cr=z.crawler,mx=cr?x:x+Math.round(c.s*ZED_CFG.mid*sc);
  for(let i=-6;i<=6;i++){const w=Math.round(22*Math.sqrt(1-(i/6)**2));fr(mx-w,y+(cr?-2:6)+i,w*2,1,i<0?'#3a0c08':'#4a100c')}
  const put=(src,sx,sy,sw,sh,X,Y,a)=>{const k=document.createElement('canvas');k.width=k.height=190;const g=k.getContext('2d');g.imageSmoothingEnabled=false;g.translate(95,95);if(a)g.rotate(a);if(sc!==1)g.scale(sc,sc);g.drawImage(src.c,sx-src.ox,sy-src.oy,sw,sh,X,Y,sw,sh);return k};
  const at=(k,X,Y)=>fr(X-95,Y-95,190,190,k),H=HERO_CFG;
  if(cr){const b=zedNow(F,'hoe',dir8(z.dir),'af',{crawl:1,dead:1,nohead:z.decap?1:0});if(b)at(put(b,b.ox,b.oy,b.w,b.h,b.ox-H.fx,b.oy-H.fy),x,y)}
  else{const p=zedFlat(z),b=zedNow(F,p.id,zedLieDir(z),p.up,p.o);if(b)at(put(b,b.ox,b.oy,b.w,b.h,b.ox-H.fx,b.oy-H.fy,c.s*Math.PI/2),x,y+6)}
  if(z.decap){const h=zedNow(F,'fists',1,null,{dead:1});if(h)at(put(h,52,29,27,26,-13,-13,c.s*8),x+c.s*90,y+8)}}
