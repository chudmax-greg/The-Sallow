// ---------- weapon classes (a test, practice fight only) ----------
// The CLASS decides how a weapon feels. A better weapon in a class is only better at the same thing: it never loses the class's weak spot, and never does another class's job.
// Built so far: stab, blade, club2. The others borrow the nearest one until they are made.
//   swings: full swings on a full bar. miss: what a miss costs on top. charge..recover: seconds. move: how much of his walk is left in each part of the swing, hold: while it is held back
//   cancel: the last stage he can still roll out of (-1: not once he has let go). arc: how wide. one: stops at the first body. react: what a full swing does to one (see WREACT)
//   dmg: shares of an ordinary one's health, for the weapon named in ref
const WCLASS={
  stab:{ref:'knife',swings:8,miss:0,charge:.3,durs:[.04,.05,.05,.09,.15],move:[.85,.85,.8,.85,.9],hold:.85,near:1,cancel:1,arc:.4,one:1,lunge:12,drain:2,react:'flinch',free:.6,
    dmg:{open:.26,head:.42,leg:.16,arm:.16,tell:.12,walk:.095,down:9,quick:.036},headAt:1,wary:0},
  blade:{ref:'machete',swings:5,miss:3,charge:.42,durs:[.06,.06,.05,.14,.22],move:[.5,.5,.45,.5,.6],hold:.55,near:.9,cancel:0,arc:1.8,lunge:16,drain:4,react:'turned',free:.6,bleed:2,several:1.5,
    dmg:{open:.34,head:.5,leg:.2,arm:.2,tell:.16,walk:.11,down:.5,quick:.045},headAt:.7,wary:.7},
  club2:{ref:'sledge',swings:3,miss:10,charge:.92,durs:[.12,.09,.05,.26,.43],move:[0,0,0,0,.15],hold:.2,near:.8,cancel:-1,arc:1.8,one:1,lunge:22,drain:7,react:'floored',walls:1,free:1,
    dmg:{open:.5,head:.6,leg:.34,arm:.34,tell:.28,walk:.15,down:.25,quick:.055},headAt:.7,wary:.4}};
const WCLASS_OF={punch:'stab',stab:'stab',thrust:'stab'};
function classOf(id){const f=(HERO_ART[id]||{}).f;return WCLASS[WCLASS_OF[f]||(f==='one'?(MELEE[id]&&MELEE[id].cls==='sharp'?'blade':'club2'):'club2')]}
const myClass=()=>NF.on?classOf(curW().id):null;
// ---- what a blow does to one, weakest first. stops: whether it breaks off what the zombie was doing
const WREACT={flinch:{t:.15},turned:{t:.6},stumble:{t:.9,stops:1},buckle:{t:1.4,stops:1},floored:{t:1.9,stops:1}};
const WSTEP={floored:'buckle',buckle:'stumble',stumble:'flinch',turned:'flinch',flinch:'flinch'};
const WR_CFG={again:4,less:.75,least:.4,head:1.33,up:1.5,slow:6,turn:[1.05,.6,.2]};
// kind: what the class would do. a: the way it is sent. part: where. Returns what really happened
function nfReact(z,kind,a,part,weak){const n=z.nf;if(z.kind==='brute')kind=WSTEP[kind];if(weak)kind=WSTEP[kind];
  if(kind==='floored'&&(z.downT>0||now<(z.nfUp||0)))kind=z.downT>0?'down':'buckle';if(kind==='down'){z.lastRx='down';return'down'}
  z.lastRx=kind;n.fl=now+.15;n.fa=a;if(kind==='flinch')return kind;
  const c=z.nfRow=now-(z.nfRowT||-9)<WR_CFG.again?(z.nfRow||0)+1:0;z.nfRowT=now;const R=WREACT[kind],t=R.t*Math.max(WR_CFG.least,Math.pow(WR_CFG.less,c))*(part==='head'?WR_CFG.head:1);z.nfLast=t;
  if(z.crawler){nfThrow(z,a,220,Math.max(t,.7));n.rk='stumble';return z.lastRx='stumble'}
  if(kind==='turned'){n.tw=now+t;n.ts=1;n.px=Math.cos(a)*150;n.py=Math.sin(a)*150;
    if(n.s==='tell'){const at=Math.atan2(P.y-z.y,P.x-z.x);n.ts=n.k==='sweep'?n.side:1;n.a=at+n.ts*WR_CFG.turn[Math.min(2,c)];n.wide=1;if(n.k==='grab'&&n.quick)n.t=Math.max(n.t,.25)}return kind}      // it still swings. Only not at you, as long as you stay where you are
  if(kind==='floored'){nfSet(z,'reel',.45);z.nf.steady=1;knockDown(z,t);z.lieA=Math.cos(a)>=0?Math.PI/2:-Math.PI/2;z.kx=Math.cos(a)*300;z.ky=Math.sin(a)*300;z.nfUp=now+t+WR_CFG.up;nfThud(1.1,z);return kind}
  nfThrow(z,a,kind==='stumble'?430:150,t);z.nf.rk=kind;return kind}
// which way a blow sends it: along the swing for something heavy, across it for a blade, a little back for a point
const nfSend=(C,aim)=>C.react==='turned'?aim+1.2:aim;
// a wide, heavy swing needs room. Does it meet a wall, a door frame or a cupboard before it gets to where he aimed?
function swingCaught(atk,C){if(!C||!C.walls)return null;const r1=atk.reach*.86;for(let a=atk.aim-atk.arc/2;a<=atk.aim+.05;a+=.1)for(let r=20;r<=r1;r+=4){const x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!solidPt(x,y))continue;const t=tAt(Math.floor(x/TS),Math.floor(y/TS));if(t===T.FENCE||t===T.OUT)continue;return{x,y,r,d:r,a,t,cause:t===T.DOOR?'door':t===T.TREE?'tree':t===T.PAL?'palisade':'hard'}}return null}
// each class has its own sound as it lands and as it cuts the air
Object.assign(SFX,{
  wc_stab:(t,v,p)=>{nz(t,.05,{type:'highpass',f:2600,v:.2*v,pan:p});nz(t+.02,.1,{f:900,v:.34*v,pan:p});tn(t,.07,{f:210,f2:110,v:.22*v,pan:p})},
  wc_blade:(t,v,p)=>{nz(t,.16,{type:'bandpass',f:3000,f2:900,q:1.2,v:.34*v,pan:p});nz(t+.03,.12,{f:600,v:.4*v,pan:p});tn(t,.1,{f:150,f2:80,v:.28*v,pan:p})},
  wc_swing_stab:(t,v,p)=>{nz(t,.07,{type:'bandpass',f:1900,f2:3000,q:1.5,v:.1*v,pan:p})},
  wc_swing_blade:(t,v,p)=>{nz(t,.17,{type:'bandpass',f:1100,f2:2700,q:1.6,v:.17*v,a:.03,pan:p})},
  wc_swing_club:(t,v,p)=>{nz(t,.36,{type:'bandpass',f:260,f2:620,q:1.1,v:.34*v,a:.1,pan:p});tn(t,.3,{f:70,f2:95,v:.12*v,a:.1,pan:p})}});
