// ---------- what a fight sounds like ----------
// Warnings: one sound, one meaning. Never use these for anything else.
//   boot down, air through the teeth      bare hands, about to swing (slower and deeper: a hard one)
//   boot down, a coat creaking            a weapon, about to swing (slower: a hard one). Get out of the way
//   a gasp, then a coat rushing at you    it is going to grab you
//   running boots                         one has stopped waiting
// One going round you has no sound of its own: you hear its feet, and now and then a groan.
// Landing: never the same take twice running, and the same whoever is holding the thing.
// All made from noise and filters by tools/sound/combat_1.py to _4.py. Nothing is sampled or downloaded.
const CUE_CFG={swing:.8,armed:.8,heavy:.9,heavyarm:.9,grab:.95,rush:.5,range:520,cut:.9,chop:1,blunt:1.05,groan:4};
const CUE_N={swing:3,armed:3,grab:3,rush:3,heavy:2,heavyarm:3},FLESH_N={cut:6,chop:6,blunt:12},CUE_LAST={};let cueReady=-99;
// have them loaded before the first one is needed: a warning that turns up late is no warning
function cueLoad(){if(!AC||now-cueReady<20&&now>=cueReady)return;cueReady=now;for(const k in CUE_N)for(let i=1;i<=CUE_N[k];i++)sndBuf('cue_'+k+'_'+i);for(const k in FLESH_N)for(let i=1;i<=FLESH_N[k];i++)sndBuf(k+'_'+i)}
function takeOf(k,L){const o=L.length>1?L.filter(i=>i!==CUE_LAST[k]):L,i=o[Math.random()*o.length|0];CUE_LAST[k]=i;return i}
// each of them has its own voice, and keeps it
const cuePitch=z=>.92+((z.id*7919)%100)/100*.18;
function cue(k,z,o={}){return shot('cue_'+k+'_'+takeOf(k,Array.from({length:CUE_N[k]},(_,i)=>i+1)),{x:z.x,y:z.y,v:CUE_CFG[k]*(o.v||1),rate:cuePitch(z)*(o.rate||1),range:CUE_CFG.range,near:1})}
function cueWindup(z,kind){z.heardT=now;const rate=z.atk0&&z.atk0<.45?1.35:1,armed=z.weapon&&infArmOk(z)&&(kind==='heavy'||String(kind).startsWith('armed'));
  cue(kind==='grab'?'grab':kind==='heavy'?(armed?'heavyarm':'heavy'):armed?'armed':'swing',z,{rate:kind==='heavy'?1:rate})}

// ---- landing ----
// k: which sound. r: pitch, higher for something small and light. v: how loud. t: only these takes
// cut takes: 1 meat only, 2 rib, 3 deep in bone, 4 stuck, 5 skids along bone, 6 through and out. chop is the same six. blunt: 1-2 fist, 3-4 heavy, 5-12 with bone in it
const STAB=[1,2,6],SOFT=[1,2,3,4],BONE=[5,6,7,8,9,10,11,12];
const FLESH={
  machete:{k:'cut'},cornknife:{k:'cut',r:1.05},cleaver:{k:'cut',r:.95},billhook:{k:'cut',r:.94},hayknife:{k:'cut',r:.9},scythe:{k:'cut',r:.88},saber:{k:'cut',r:1.02},canesword:{k:'cut',r:1.12,t:[1,2,5,6]},sickle:{k:'cut',r:1.14},
  knife:{k:'cut',r:1.22,v:.75,t:STAB},trenchknife:{k:'cut',r:1.16,v:.8,t:STAB},hoofknife:{k:'cut',r:1.28,v:.7,t:STAB},razor:{k:'cut',r:1.34,v:.6,t:[1,6]},shears:{k:'cut',r:1.2,v:.72,t:STAB},huskhook:{k:'cut',r:1.24,v:.7,t:STAB},hayhook:{k:'cut',r:1.08,v:.8,t:[2,4,6]},icepick:{k:'cut',r:1.36,v:.6,t:STAB},bottle:{k:'cut',r:1.3,v:.7,t:[1,5,6]},bone:{k:'cut',r:1.1,v:.7,t:STAB},pitchfork:{k:'cut',r:.96,v:.95,t:[2,3,4,6]},poker:{k:'cut',r:1,v:.8,t:[2,4,6]},
  woodaxe:{k:'chop'},broadaxe:{k:'chop',r:.94},pulaski:{k:'chop',r:.98},hatchet:{k:'chop',r:1.18,v:.88},maul:{k:'chop',r:.88,t:[2,3,4,6]},mattock:{k:'chop',r:.95},pickaxe:{k:'chop',r:1.05,t:[2,3,4]},shovel:{k:'chop',r:1.12,v:.9},hoe:{k:'chop',r:1.2,v:.85},
  fists:{k:'blunt',r:1.1,v:.95,t:SOFT},blackjack:{k:'blunt',r:1.05,v:.8,t:SOFT},board:{k:'blunt',r:1.06},snare:{k:'blunt',v:.5,t:SOFT},knuckles:{k:'blunt',r:1.1,v:.85},
  sledge:{k:'blunt',r:.82,v:1.15,t:BONE},posthole:{k:'blunt',r:.86,v:1.1,t:BONE},singletree:{k:'blunt',r:.9,v:1.05,t:BONE},flail:{k:'blunt',r:.94,t:BONE},chain:{k:'blunt',r:.97,t:BONE},rebar:{k:'blunt',r:.96,t:BONE},pipe:{k:'blunt',r:.95,t:BONE}};
const fleshOf=id=>FLESH[id]||(MELEE[id]&&MELEE[id].cls==='sharp'?{k:'cut'}:{k:'blunt'});
// hard: 0 to 1, how much was behind it. A skull, a kill or everything you had always finds the bone
function flesh(id,x,y,hard=0,bone=false){const f=fleshOf(id);let T=f.t||Array.from({length:FLESH_N[f.k]},(_,i)=>i+1);
  if(bone){const B=T.filter(i=>f.k==='blunt'?i>4:i===2||i===3||i===4);if(B.length)T=B;else if(f.k==='blunt')T=BONE}
  return shot(f.k+'_'+takeOf(f.k,T),{x,y,v:CUE_CFG[f.k]*(f.v||1)*(.85+.3*hard),rate:(f.r||1)*(.95+Math.random()*.1)*(1-.05*hard),range:700,near:1})}
// what one of the dead hit somebody with: its weapon if it used it, or its hands
const deadHits=(z,kind)=>z.weapon&&infArmOk(z)&&(kind==='heavy'||String(kind).startsWith('armed'))?z.weapon:'fists';

// ---- feet and throats ----
// A step sounds when the foot comes down in the drawing, not every so many inches. The stride is widest, both boots down, on the 1st and 5th of its eight legs: see zPose in draw-dead.js
function footDown(z){if(z.crawler){if(z._sw<44)return false;z._sw=0;return true}
  const hunt=z.state==='chase'||z.state==='shadow'&&z.kind==='runner',c=hunt?Math.floor(z.walk/ZED_CFG.run/4):Math.floor((Math.floor(z.walk/ZED_CFG.wander)+z.id*5)/6),key=(hunt?1e7:0)+c;
  if(z._ft==null||Math.abs(key-z._ft)>50){z._ft=key;return false}if(key===z._ft)return false;z._ft=key;return z.moving!==false}
const inRush=z=>z.state==='chase'&&!z.crawler&&((z.pkGo||0)>now||(z.pkBurst||0)>now||z.kind==='runner');
let groanAt=0;
// in a fight they groan too, but never over a warning
function fightGroan(){if(now<groanAt&&groanAt-now<9)return;if(Z.some(z=>z.atk>0&&z.tgt===P)){groanAt=now+.3;return}groanAt=now+rnd(2.2,4.6);
  const c=Z.filter(z=>z.state==='chase'&&!z.dormant&&!z.grabbing&&Math.hypot(z.x-P.x,z.y-P.y)<420);if(c.length){const z=c[Math.random()*c.length|0];z.heardT=now;sfx('moan',CUE_CFG.groan,z.x,z.y)}}
