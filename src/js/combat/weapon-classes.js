// ---------- weapon classes (a test, practice fight only) ----------
// The CLASS decides how a weapon feels. A better weapon in a class is only better at the same thing: it never loses the class's weak spot, and never does another class's job.
// All eight have numbers here so the whole line-up can be weighed at once (AGENTS.md has the table). ready: made and playable. The rest are a first guess: no feel, sound or practice yet.
//   lock: seconds to go from one limb to the next, once it is up (a head takes WLOCK.head as long). Raising it is all the wait there is for the first. head: what a blow to the head does (see WHEAD)
//   swings: full swings on a full bar. miss: what a miss costs on top. charge..recover: seconds. move: how much of his walk is left in each part of the swing, hold: while it is held back
//   cancel: the last stage he can still roll out of (-1: not once he has let go). arc: how wide. one: stops at the first body. react: what a full swing does to one (see WREACT)
//   dmg: shares of an ordinary one's health, for the weapon named in ref
const WCLASS={
  fists:{ref:'fists',lock:0.08,head:'daze',dazeT:3.5,swings:10,miss:0,charge:.28,durs:[.04,.05,.05,.08,.14],move:[.7,.7,.6,.7,.8],hold:.85,near:1,cancel:1,arc:.6,one:1,lunge:12,react:'flinch',free:.6,
    dmg:{open:.17,head:.17,leg:.1,arm:.1,tell:.12,walk:.1,down:.25,quick:.055,flow:0.16}},
  stab:{ready:1,ref:'knife',lock:0.1,head:'throat',swings:8,miss:0,charge:.3,durs:[.04,.05,.05,.09,.15],move:[.6,.6,.5,.6,.7],hold:.85,near:1,cancel:1,arc:.4,one:1,lunge:12,react:'flinch',free:.6,
    dmg:{open:.26,head:.2,leg:.16,arm:.16,tell:.17,walk:.15,down:.4,quick:.075,flow:0.14}},
  blade:{ready:1,ref:'machete',lock:0.15,head:'blind',swings:5,miss:3,charge:.42,durs:[.06,.06,.05,.14,.22],move:[.4,.4,.35,.4,.5],hold:.55,near:.9,cancel:0,arc:1.8,lunge:16,react:'turned',free:.6,bleed:2,several:1.5,
    dmg:{open:.34,head:.24,leg:.2,arm:.2,tell:.2,walk:.17,down:.5,quick:.075,flow:0.15}},
  club1:{ref:'hammer',lock:0.17,head:'daze',dazeT:8,swings:5,miss:4,charge:.5,durs:[.07,.06,.05,.14,.24],move:[.35,.35,.3,.35,.45],hold:.5,near:.9,cancel:0,arc:1.2,one:1,lunge:15,react:'stumble',free:.7,
    dmg:{open:.24,head:.22,leg:.17,arm:.17,tell:.17,walk:.13,down:.35,quick:.07,flow:0.14}},
  club2:{ready:1,ref:'sledge',lock:0.25,head:'crush',dazeT:8,swings:3,miss:10,charge:.92,durs:[.12,.09,.05,.26,.43],move:[0,0,0,0,.15],hold:.2,near:.8,cancel:-1,arc:1.8,one:1,lunge:22,react:'floored',walls:1,free:1,
    dmg:{open:.5,head:.3,leg:.34,arm:.34,tell:.34,walk:.25,down:.4,quick:.085,flow:0.12},butt:1},
  tool2:{ref:'woodaxe',lock:0.25,head:'crush',dazeT:4,swings:2,miss:14,charge:1,durs:[.13,.1,.05,.3,.55],move:[0,0,0,0,.1],hold:.2,near:.8,cancel:-1,arc:1.3,one:1,lunge:22,react:'buckle',walls:1,free:1,bleed:2,
    dmg:{open:.7,head:.38,leg:.5,arm:.5,tell:.45,walk:.33,down:.6,quick:.09,flow:0.13},butt:1},
  pole:{ref:'pitchfork',lock:0.18,head:'throat',swings:4,miss:5,charge:.6,durs:[.08,.06,.06,.16,.34],move:[.3,.3,.2,.3,.4],hold:.45,near:.9,cancel:0,arc:.35,one:1,lunge:20,react:'stumble',free:1,
    dmg:{open:.3,head:.22,leg:.2,arm:.2,tell:.2,walk:.18,down:.4,quick:.06,flow:0.13}},
  sweep:{ref:'scythe',lock:0.25,head:null,swings:2,miss:10,charge:.95,durs:[.14,.1,.07,.28,.5],move:[0,0,0,0,.15],hold:.25,near:.8,cancel:-1,arc:2.6,lunge:14,react:'stumble',walls:1,free:1,bleed:3,several:1.3,
    dmg:{open:.34,head:.34,leg:.34,arm:.34,tell:.28,walk:.24,down:.3,quick:.06,flow:0.11},butt:1}};
const WCLASS_IS={huskhook:'fists'};
function classOf(id){const f=(HERO_ART[id]||{}).f,sharp=MELEE[id]&&MELEE[id].cls==='sharp';return WCLASS[WCLASS_IS[id]||(f==='stab'?'stab':f==='one'?sharp?'blade':'club1':f==='two'?sharp?'tool2':'club2':f==='thrust'?'pole':f==='sweep'?'sweep':'fists')]}
// ---- help with the aim. Raise it and it takes the nearest one to the cursor; then a nudge picks the limb. The cursor itself is never moved
//   grab: how far off the cursor may be, or cone: how far off its direction. keep, lose: how near you it has to be to be taken, and to be let go. stay: how much nearer the cursor must be to another one
//   How HIGH the cursor is picks head, body or legs, however far to the side it is. slack: how far past the line a shaky hand may go before it counts, and dwell: for how long. cling: how much of your hand still shows in the crosshair, which sits on the limb
const WLOCK={head:1.4,grab:95,cone:.5,keep:190,lose:240,stay:55,still:3,slack:5,steady:.09,dwell:.09,armDwell:.16,zDwell:.12,cling:.16};
// ---- the beat: this long before its blow lands. Hit it then, with anything, and the blow is off, yours counts double, half the stamina comes back and the weapon does not wear
// The head asks for the best timing and the body for the least. That is the price of the head: miss the beat and it glances off, and you are hit
const WBEAT={head:.27,arms:.4,legs:.4,torso:.48,mul:2,back:.5};
// ---- what each part is for. head: the end of it, but only in time. torso: works at any time, knocks it back and holds up its next blow; in time it folds over, and a folded one's head is open. legs: slow, then down. arms: no grab, weaker blows
//   glance: a head hit out of time. push, lag: a body hit out of time, once between its blows. fold: seconds bent over
const WPART={glance:.45,body:.9,push:190,lag:.3,fold:1.5};
// ---- a blow to the head. None of these changes how long it warns you, only where its blow goes and how soon the next one comes
//   throat: dead in WHEAD.throat seconds, and until then it rushes you. blind: goes by what it hears. daze: its blows drift off, it staggers. crush: the end of it, on the beat or in an opening. Otherwise a daze
const WHEAD={throat:5,run:172,gap:[.05,.25],drift:.5,hearing:1.1,feel:30};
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
