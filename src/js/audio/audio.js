// ---------- audio ----------
// ---------- sound: short effects are worked out on the spot; recordings are in atmosphere.js. Positional sounds fade with distance and pan left/right ----------
let AC=null,NB=null,MASTER=null,SFXB=null,AMBB=null,MUFF=null,MUTED=false,VOICES=0;const NZ={},LASTP={},AMB={};
function initAudio(){if(AC)return;try{AC=new (window.AudioContext||window.webkitAudioContext)();const comp=AC.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=12;comp.ratio.value=5;comp.attack.value=.004;comp.release.value=.2;
  MASTER=AC.createGain();MASTER.gain.value=MUTED?0:.85;MASTER.connect(comp);comp.connect(AC.destination);SFXB=AC.createGain();SFXB.connect(MASTER);AMBB=AC.createGain();MUFF=AC.createBiquadFilter();MUFF.type='lowpass';MUFF.frequency.value=18000;MUFF.Q.value=.4;AMBB.connect(MUFF);MUFF.connect(MASTER);
  for(const k of ['w','p','b']){const len=AC.sampleRate*2,b=AC.createBuffer(1,len,AC.sampleRate),d=b.getChannelData(0);let l=0,b0=0,b1=0,b2=0;for(let i=0;i<len;i++){const w=Math.random()*2-1;if(k==='w')d[i]=w;else if(k==='b'){l=(l+.02*w)/1.02;d[i]=l*3.5}else{b0=.99765*b0+w*.099;b1=.963*b1+w*.2965;b2=.57*b2+w*1.0526;d[i]=(b0+b1+b2+w*.1848)*.2}}NZ[k]=b}
  NB=NZ.w;ambInit()}catch(e){AC=null}}
const vEnd=n=>{VOICES++;n.onended=()=>VOICES--};
function outG(pan,bus){const g=AC.createGain();if(pan){const p=AC.createStereoPanner();p.pan.value=clamp(pan,-1,1);g.connect(p);p.connect(bus||SFXB)}else g.connect(bus||SFXB);return g}
function nz(t,dur,o){const s=AC.createBufferSource();s.buffer=NZ[o.buf||'w'];s.loop=true;s.playbackRate.value=o.rate||1;const f=AC.createBiquadFilter();f.type=o.type||'lowpass';f.frequency.setValueAtTime(o.f||1000,t);if(o.f2)f.frequency.exponentialRampToValueAtTime(o.f2,t+dur);f.Q.value=o.q||.7;
  const g=outG(o.pan);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(Math.max(.0008,o.v||.2),t+(o.a||.002));g.gain.exponentialRampToValueAtTime(.0006,t+dur);s.connect(f);f.connect(g);s.start(t,Math.random()*1.5);s.stop(t+dur+.03);vEnd(s)}
function tn(t,dur,o){const s=AC.createOscillator();s.type=o.w||'sine';s.frequency.setValueAtTime(o.f||200,t);if(o.f2)s.frequency.exponentialRampToValueAtTime(o.f2,t+dur);let last=s;if(o.lp){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.lp;s.connect(f);last=f}
  const g=outG(o.pan);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(Math.max(.0008,o.v||.15),t+(o.a||.003));g.gain.exponentialRampToValueAtTime(.0006,t+dur);last.connect(g);s.start(t);s.stop(t+dur+.03);vEnd(s)}
const rnd=(a,b)=>a+Math.random()*(b-a);
const STEP=(f,q,dur,v,thump,buf)=>(t,V,p)=>{nz(t,dur,{type:'bandpass',f:f*rnd(.85,1.15),q,v:v*V,pan:p,buf});if(thump)tn(t,.05,{f:thump*rnd(.9,1.1),f2:thump*.6,v:.05*V,pan:p})};
const SFX={
  breath:(t,v,p)=>{nz(t,.75,{type:'bandpass',f:620,q:.8,v:.05*v,a:.28,pan:p});nz(t+.95,.9,{type:'bandpass',f:430,q:.7,v:.045*v,a:.2,pan:p})},
  click:(t,v,p)=>tn(t,.03,{w:'square',f:1500,v:.035*v,pan:p}),
  pickup:(t,v,p)=>{nz(t,.06,{type:'bandpass',f:1200,v:.1*v,pan:p});tn(t+.02,.04,{w:'triangle',f:700,v:.04*v,pan:p})},
  coins:(t,v,p)=>{for(let i=0;i<5;i++)tn(t+i*rnd(.03,.06),.07,{w:'triangle',f:rnd(2800,4600),v:.05*v,pan:p})},
  clink:(t,v,p)=>{tn(t,.14,{w:'triangle',f:rnd(1150,1350),v:.07*v,pan:p});tn(t+.03,.1,{w:'triangle',f:rnd(1750,1950),v:.045*v,pan:p});nz(t,.02,{type:'highpass',f:4000,v:.05*v,pan:p})},
  ammo:(t,v,p)=>{for(let i=0;i<3;i++)tn(t+i*.035,.016,{w:'square',f:rnd(1700,2400),v:.05*v,pan:p})},
  cloth:(t,v,p)=>nz(t,.12,{type:'bandpass',f:1600,q:.6,v:.1*v,a:.02,pan:p}),
  slosh:(t,v,p)=>{nz(t,.28,{buf:'p',f:500,f2:300,v:.14*v,a:.05,pan:p})},
  can:(t,v,p)=>{tn(t,.1,{w:'triangle',f:620,v:.07*v,pan:p});tn(t+.01,.07,{w:'triangle',f:940,v:.04*v,pan:p})},
  dry:(t,v,p)=>{tn(t,.02,{w:'square',f:2200,v:.08*v,pan:p});nz(t,.02,{type:'highpass',f:4000,v:.05*v,pan:p})},
  jam:(t,v,p)=>{tn(t,.08,{w:'square',f:320,f2:150,v:.1*v,lp:1200,pan:p});nz(t,.09,{type:'bandpass',f:900,v:.15*v,pan:p})},
  shell:(t,v,p)=>{tn(t,.015,{w:'square',f:1600,v:.06*v,pan:p});nz(t+.01,.04,{type:'bandpass',f:2500,v:.07*v,pan:p})},
  rack:(t,v,p)=>{nz(t,.05,{type:'bandpass',f:1800,v:.14*v,pan:p});tn(t+.08,.02,{w:'square',f:900,v:.09*v,pan:p});nz(t+.09,.05,{type:'bandpass',f:1200,v:.12*v,pan:p})},
  pistol:(t,v,p)=>{nz(t,.16,{f:4000,f2:900,v:.55*v,pan:p});tn(t,.1,{w:'triangle',f:180,f2:50,v:.32*v,pan:p});nz(t+.02,.7,{buf:'p',f:700,v:.08*v,a:.03,pan:p})},
  revolver:(t,v,p)=>{nz(t,.19,{f:3200,f2:700,v:.6*v,pan:p});tn(t,.12,{w:'triangle',f:140,f2:45,v:.36*v,pan:p});nz(t+.02,.8,{buf:'p',f:650,v:.09*v,a:.03,pan:p})},
  rifle:(t,v,p)=>{nz(t,.05,{type:'bandpass',f:3000,q:.8,v:.5*v,pan:p});nz(t,.35,{f:1200,f2:300,v:.55*v,pan:p});tn(t,.2,{f:110,f2:40,v:.33*v,pan:p});nz(t+.03,1.1,{buf:'p',f:500,v:.1*v,a:.04,pan:p})},
  shotgun:(t,v,p)=>{nz(t,.45,{f:2200,f2:250,v:.75*v,pan:p});tn(t,.3,{f:90,f2:35,v:.48*v,pan:p});nz(t+.03,1.2,{buf:'p',f:450,v:.13*v,a:.04,pan:p})},
  smg:(t,v,p)=>{nz(t,.1,{f:3600,f2:900,v:.45*v,pan:p});tn(t,.07,{w:'triangle',f:170,f2:60,v:.25*v,pan:p})},
  flare:(t,v,p)=>{nz(t,.06,{type:'bandpass',f:1500,v:.3*v,pan:p});nz(t+.04,1.1,{type:'highpass',f:3500,v:.06*v,a:.06,pan:p})},
  bow:(t,v,p)=>{tn(t,.22,{w:'triangle',f:240,f2:190,v:.17*v,pan:p});nz(t,.05,{type:'bandpass',f:1400,v:.1*v,pan:p})},
  arrowhit:(t,v,p)=>{nz(t,.06,{f:900,v:.3*v,pan:p});tn(t,.05,{f:200,f2:120,v:.14*v,pan:p})},
  thunk:(t,v,p)=>{nz(t,.08,{type:'bandpass',f:600,v:.3*v,pan:p});tn(t,.08,{f:150,f2:90,v:.16*v,pan:p})},
  swing:(t,v,p)=>nz(t,.16,{type:'bandpass',f:450,f2:1500,q:1.2,v:.13*v,a:.03,pan:p}),
  swingH:(t,v,p)=>nz(t,.25,{type:'bandpass',f:300,f2:900,q:1.1,v:.18*v,a:.05,pan:p}),
  whoosh:(t,v,p)=>nz(t,.2,{type:'bandpass',f:700,f2:300,q:1,v:.12*v,a:.04,pan:p}),
  hit:(t,v,p)=>{nz(t,.1,{f:320,v:.55*v,pan:p});tn(t,.09,{f:110,f2:50,v:.33*v,pan:p});nz(t,.03,{type:'bandpass',f:1800,v:.1*v,pan:p})},
  slash:(t,v,p)=>{nz(t,.07,{type:'highpass',f:2800,v:.24*v,pan:p});nz(t,.07,{f:400,v:.3*v,pan:p})},
  crunch:(t,v,p)=>{nz(t,.09,{type:'bandpass',f:1300,q:3,rate:.6,v:.35*v,pan:p});tn(t,.07,{w:'square',f:90,f2:45,v:.1*v,lp:600,pan:p});nz(t+.03,.05,{type:'bandpass',f:2100,q:2,v:.2*v,pan:p})},
  zhurt:(t,v,p)=>{tn(t,.16,{w:'sawtooth',f:140,f2:85,v:.08*v,lp:700,pan:p});nz(t,.1,{type:'bandpass',f:500,v:.05*v,pan:p})},
  zdie:(t,v,p)=>{nz(t,.55,{buf:'p',type:'bandpass',f:450,q:4,v:.13*v,a:.02,pan:p});tn(t,.5,{w:'sawtooth',f:90,f2:40,v:.07*v,lp:500,pan:p});nz(t+.28,.15,{f:200,v:.35*v,pan:p})},
  moan:(t,v,p)=>{const f=rnd(78,98);tn(t,1.4,{w:'sawtooth',f,f2:f*.78,v:.04*v,lp:520,a:.3,pan:p});tn(t,1.3,{w:'sawtooth',f:f*1.04,f2:f*.8,v:.026*v,lp:480,a:.35,pan:p});nz(t,1.2,{buf:'p',type:'bandpass',f:600,q:3,v:.018*v,a:.3,pan:p})},
  snarl:(t,v,p)=>{tn(t,.22,{w:'sawtooth',f:120,f2:95,v:.05*v,lp:700,a:.03,pan:p});nz(t,.18,{buf:'p',type:'bandpass',f:800,q:2,v:.05*v,a:.03,pan:p})},
  rise:(t,v,p)=>{tn(t,.9,{w:'sawtooth',f:70,f2:95,v:.045*v,lp:500,a:.3,pan:p});nz(t,.4,{type:'bandpass',f:1500,v:.05*v,a:.1,pan:p})},
  shout:(t,v,p)=>{tn(t,.6,{w:'sawtooth',f:170,f2:130,v:.06*v,lp:1300,a:.03,pan:p});tn(t,.6,{w:'sawtooth',f:255,f2:200,v:.03*v,lp:1600,a:.03,pan:p})},
  bite:(t,v,p)=>{nz(t,.08,{type:'bandpass',f:1400,q:1.5,v:.25*v,pan:p});nz(t+.02,.14,{f:500,v:.2*v,pan:p});tn(t,.1,{f:160,f2:90,v:.1*v,pan:p})},
  grab:(t,v,p)=>{nz(t,.25,{f:700,v:.2*v,a:.02,pan:p});tn(t,.25,{w:'sawtooth',f:115,f2:90,v:.05*v,lp:700,pan:p})},
  hurt:(t,v,p)=>{nz(t,.12,{f:260,v:.5*v,pan:p});tn(t,.14,{w:'triangle',f:170,f2:110,v:.11*v,lp:900,pan:p})},
  shove:(t,v,p)=>{nz(t,.1,{f:300,v:.42*v,pan:p});tn(t,.08,{f:120,f2:70,v:.22*v,pan:p})},
  die:(t,v,p)=>{tn(t,1.8,{f:70,f2:30,v:.3*v});nz(t,1.2,{buf:'b',f:300,v:.2*v,a:.05})},
  door:(t,v,p)=>{tn(t,.28,{w:'sawtooth',f:230,f2:330,v:.03*v,lp:1200,a:.05,pan:p});tn(t+.2,.2,{w:'sawtooth',f:330,f2:210,v:.025*v,lp:1100,pan:p});tn(t,.02,{w:'square',f:700,v:.05*v,pan:p})},
  doorshut:(t,v,p)=>{nz(t,.14,{f:220,v:.4*v,pan:p});tn(t+.01,.02,{w:'square',f:800,v:.05*v,pan:p})},
  bash:(t,v,p)=>{nz(t,.12,{f:260,v:.42*v,pan:p});nz(t,.06,{type:'bandpass',f:900,v:.12*v,pan:p})},
  crash:(t,v,p)=>{nz(t,.6,{f:1200,f2:200,v:.55*v,pan:p});for(let i=0;i<5;i++)tn(t+rnd(.02,.35),.06,{w:'triangle',f:rnd(1800,3200),v:.07*v,pan:p})},
  step_grass:STEP(2300,.8,.07,.09,90),step_dirt:STEP(900,.9,.06,.11,110),step_road:STEP(1600,1.2,.035,.09,130),step_wood:(t,v,p)=>{tn(t,.08,{w:'triangle',f:rnd(120,150),f2:90,v:.1*v,pan:p});nz(t,.05,{type:'bandpass',f:600,v:.07*v,pan:p})},
  step_crop:STEP(3400,.6,.13,.1,0),step_gravel:STEP(2200,.7,.08,.11,100),
  zstep:(t,v,p)=>nz(t,.18,{buf:'p',type:'bandpass',f:rnd(550,800),q:1.4,v:.07*v,a:.05,pan:p}),
  rummage:(t,v,p)=>{nz(t,.07,{type:'bandpass',f:rnd(800,2600),q:1.2,v:.07*v,pan:p});if(Math.random()<.3)tn(t+.02,.04,{w:'triangle',f:rnd(1800,3000),v:.03*v,pan:p})},
  rip:(t,v,p)=>{nz(t,.3,{type:'highpass',f:2500,f2:1500,v:.13*v,a:.02,pan:p});nz(t+.38,.22,{type:'highpass',f:2200,f2:1400,v:.1*v,a:.02,pan:p})},
  lamp_on:(t,v,p)=>{tn(t,.02,{w:'square',f:900,v:.05*v});nz(t+.02,.25,{type:'bandpass',f:600,v:.06*v,a:.05})},
  lamp_off:(t,v,p)=>tn(t,.02,{w:'square',f:700,v:.05*v}),
  glug:(t,v,p)=>{for(let i=0;i<4;i++)tn(t+i*.12,.07,{f:rnd(260,340),f2:200,v:.07*v});SFX.slosh(t,v*.7,p)},
  dice:(t,v,p)=>{for(let i=0;i<8;i++)tn(t+i*rnd(.04,.07),.012,{w:'square',f:rnd(1300,2500),v:.05*v});tn(t+.55,.04,{w:'triangle',f:900,v:.1*v});nz(t+.55,.03,{type:'bandpass',f:1500,v:.08*v});tn(t+.62,.03,{w:'triangle',f:820,v:.07*v})},
  stairs:(t,v,p)=>{for(let i=0;i<3;i++){SFX.step_wood(t+i*.16,v*.9,p);tn(t+i*.16+.03,.12,{w:'sawtooth',f:rnd(200,260),f2:rnd(150,200),v:.015*v,lp:900,pan:p})}},
  craft:(t,v,p)=>{for(let i=0;i<3;i++){tn(t+i*.14,.05,{w:'triangle',f:rnd(1000,1200),v:.09*v,pan:p});nz(t+i*.14,.03,{type:'bandpass',f:2500,v:.05*v,pan:p})}},
  bell:(t,v,p)=>{for(let k=0;k<3;k++)for(const [f,a] of [[523,1],[1255,.5],[1960,.35],[2610,.2]])tn(t+k*.9,2.4,{f,v:.07*a*v,a:.005,pan:p})},
  toll:(t,v,p)=>{for(let k=0;k<3;k++)for(const [f,a] of [[262,1],[628,.45],[980,.3],[1306,.15]])tn(t+k*2.2,3.4,{f,v:.06*a*v,a:.005,pan:p})},
  heart:(t,v)=>{tn(t,.17,{f:52,f2:33,v:v*1.1,a:.006});tn(t,.2,{f:36,v:v*.85,a:.006});nz(t,.1,{buf:'b',f:120,v:v*.5,a:.006});tn(t+.19,.14,{f:46,f2:31,v:v*.8,a:.006});tn(t+.19,.16,{f:34,v:v*.6,a:.006})},
  chirp:(t,v,p)=>{for(let i=0;i<3;i++)tn(t+i*.035,.014,{f:rnd(4100,4500),v:.018*v,pan:p})},
  bird:(t,v,p)=>{tn(t,.07,{f:2600,f2:3400,v:.022*v,pan:p});tn(t+.09,.06,{f:3200,f2:2400,v:.018*v,pan:p})},
  crackle:(t,v,p)=>nz(t,rnd(.008,.03),{type:'highpass',f:rnd(1500,3500),v:rnd(.04,.11)*v,pan:p}),
  creak:(t,v,p)=>tn(t,.9,{w:'sawtooth',f:140,f2:190,v:.022*v,lp:600,a:.3,pan:p})};
const SFX_RANGE={pistol:1400,revolver:1400,rifle:1800,shotgun:1500,smg:1400,flare:900,bell:3000,toll:3200,moan:1000,crash:1000,zdie:800,crackle:520,creak:700,chirp:900,bird:900};
const SFX_GAP={zhurt:.06,hit:.03,slash:.03,crunch:.05,snarl:.08,zstep:.04,moan:.4,door:.08,crackle:.01,heart:.2,coins:.06,clink:.05,ammo:.06,pickup:.05,click:.02};
const OLD={rev:'revolver',shot:'shotgun',guard:'rifle',thud:'hit',tele:'snarl',groan:'moan',loot:'pickup',bone:'crunch'};
function sfx(k,vol=1,x,y){if(!AC||MUTED||VOICES>70)return;k=OLD[k]||k;let pan=0;if(x!=null){const d=Math.hypot(x-P.x,y-P.y);vol*=clamp(1-d/(SFX_RANGE[k]||750),0,1);pan=clamp((x-P.x)/520,-1,1)*.75}if(vol<.02)return;
  const t0=AC.currentTime;if(LASTP[k]&&t0-LASTP[k]<(SFX_GAP[k]||.02))return;LASTP[k]=t0;const r=SFX[k];if(!r)return;try{r(t0+.005,vol,pan)}catch(e){}}
// ---- the heartbeat: replaces the old "spotted" groan. Faster and louder the more of them have eyes on you
const HB={t:0,lv:0,pulse:0};
function heartTick(dt){let c=0,near=1e9;for(const z of Z){if(z.dormant||z.state!=='chase'||now-z.lastSeen>3.5)continue;c++;near=Math.min(near,Math.hypot(z.x-P.x,z.y-P.y))}
  const low=P.hp<35&&!P.dead?(35-P.hp)/35:0;let tg=c?Math.min(1,.28+.16*(c-1)+(near<170?.22:near<340?.12:0)):0;tg=Math.max(tg,low*.55,DGR.lv>.12?.15+DGR.lv*.8:0);if(P.dead)tg=0;HB.pulse=Math.max(0,HB.pulse-dt*3.2);
  if(MUFF){const k=clamp((HB.lv-.45)/.55,0,1);MUFF.frequency.setTargetAtTime(k>0?18000*Math.pow(1-.93*k,3)+520:18000,AC.currentTime,.2)}
  HB.lv+=(tg-HB.lv)*Math.min(1,dt*(tg>HB.lv?2.2:.5));if(HB.lv<.04){HB.t=Math.min(HB.t,.3);return}
  HB.t-=dt;if(HB.t<=0){HB.t=60/(60+HB.lv*104);sfx('heart',.2+HB.lv*.8);HB.pulse=1}}
// ---- ambient: wind always, tavern talk and fire near them; crickets at night and birds by day out in the country; distant moans; footsteps
function ambInit(){const loop=(buf,type,f,q)=>{const s=AC.createBufferSource();s.buffer=NZ[buf];s.loop=true;const fl=AC.createBiquadFilter();fl.type=type;fl.frequency.value=f;fl.Q.value=q;const g=AC.createGain();g.gain.value=0;const pn=AC.createStereoPanner();s.connect(fl);fl.connect(g);g.connect(pn);pn.connect(AMBB);s.start();return{g,fl,pn}};
  AMB.talk=loop('p','bandpass',520,1.3);AMB.fire=loop('p','highpass',1800,.5)}
const surfOf=(x,y)=>{const t=tAt(x/TS|0,y/TS|0);return t===T.FLOOR||t===T.DOOR?'step_wood':t===T.ROAD||t===T.CAR?'step_road':t===T.DIRT||t===T.FIELD?'step_dirt':t===T.CROP?'step_crop':t===T.RAIL?'step_gravel':isTall(x,y)?'step_crop':'step_grass'};
let lastHourT=null;
function audioTick(dt){if(!AC||MUTED)return;const at=AC.currentTime,set=(n,v,tc=.4)=>n.g.gain.setTargetAtTime(v,at,tc);
  heartTick(dt);
  const indoor=bIdx[idx(clamp(P.x/TS|0,0,MW-1),clamp(P.y/TS|0,0,MH-1))]>=0;
  atmoTick(dt);
  const tav=wwB('TAVERN')[0],tx=(tav.x+tav.w/2)*TS,ty=(tav.y+tav.h/2)*TS,dT=Math.hypot(tx-P.x,ty-P.y),crowd=G.filter(n=>n.act==='tavern'||n.role==='barkeep'&&n.act==='work').length;
  set(AMB.talk,crowd>=3&&!P.lvl?clamp(1-dT/520,0,1)*Math.min(1,crowd/8)*.09:0,.6);AMB.talk.pn.pan.setTargetAtTime(clamp((tx-P.x)/520,-1,1)*.6,at,.3);
  const dF=Math.hypot(FIRE.x-P.x,FIRE.y-P.y);set(AMB.fire,!P.lvl?clamp(1-dF/420,0,1)*.03:0,.3);if(dF<450&&!P.lvl&&Math.random()<dt*7)sfx('crackle',1,FIRE.x,FIRE.y);
  const night=clock>=20||clock<5,rural=urb(P.x/TS|0,P.y/TS|0)<.2&&!P.lvl&&!indoor;
  if(rural&&!night&&!ENV.hush&&clock>=6&&clock<18.5&&Math.random()<dt*.18)sfx('bird',rnd(.5,1),P.x+rnd(-700,700),P.y+rnd(-500,500));
  for(const t of torches)if(!t.lamp&&Math.abs(t.x-P.x)<300&&Math.abs(t.y-P.y)<300&&Math.random()<dt*2)sfx('crackle',.7,t.x,t.y);
  if(Math.random()<dt*.22){const c=Z.filter(z=>!z.dormant&&z.state!=='chase'&&Math.abs(z.x-P.x)<950&&Math.abs(z.y-P.y)<950);if(c.length)sfx('moan',rnd(.6,1),...(z=>[z.x,z.y])(c[Math.random()*c.length|0]))}
  // footsteps: yours, the dead's (a dragging shuffle), townsfolk
  if(!P.dead){const m=Math.hypot(P.x-(P._sx??P.x),P.y-(P._sy??P.y));P._sx=P.x;P._sy=P.y;P._sw=(P._sw||0)+m;const run=m>dt*190;if(P._sw>(run?40:30)){P._sw=0;{const sf=surfOf(P.x,P.y);sfx(sf,run?.55:.32);if(sf==='step_wood')boardCreak(P.x,P.y,0)}}}
  let zs=0;for(const z of Z){if(z.dormant||Math.abs(z.x-P.x)>300||Math.abs(z.y-P.y)>300)continue;const m=Math.hypot(z.x-(z._sx??z.x),z.y-(z._sy??z.y));z._sx=z.x;z._sy=z.y;z._sw=(z._sw||0)+m;if(z._sw>44&&zs<4){z._sw=0;zs++;sfx('zstep',.8,z.x,z.y);if(surfOf(z.x,z.y)==='step_wood')boardCreak(z.x,z.y,1)}}
  for(const n of G){if(Math.abs(n.x-P.x)>260||Math.abs(n.y-P.y)>260)continue;const m=Math.hypot(n.x-(n._sx??n.x),n.y-(n._sy??n.y));n._sx=n.x;n._sy=n.y;n._sw=(n._sw||0)+m;if(n._sw>32){n._sw=0;sfx(surfOf(n.x,n.y),.3,n.x,n.y);if(!n.settlement&&surfOf(n.x,n.y)==='step_wood')boardCreak(n.x,n.y,1)}}
  if(P.action&&P.action.kind==='search'){P._rt=(P._rt||0)-dt;if(P._rt<=0){P._rt=rnd(.14,.26);sfx('rummage',.8)}}
  // the church bell tolls at six, noon and six
  const hr=Math.floor(clock);if(lastHourT!==null&&hr!==lastHourT&&(hr===6||hr===12||hr===18)){const ch=wwB('CHURCH')[0];sfx('toll',1,(ch.x+ch.w/2)*TS,(ch.y+ch.h/2)*TS)}lastHourT=hr}
function toggleMute(){MUTED=!MUTED;if(MASTER)MASTER.gain.setTargetAtTime(MUTED?0:.85,AC.currentTime,.05);msg(MUTED?`Sound off. ${kn('mute')} turns it back on.`:'Sound on.')}
const volAt=(x,y)=>clamp(1-Math.hypot(x-P.x,y-P.y)/700,0,1);

