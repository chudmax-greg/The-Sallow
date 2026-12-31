// ---------- atmosphere: what you hear, and what is making it ----------
// The rule: the game never fakes a sound. Every one of these comes from something that is really there, so listening pays.
// The one exception is a bad fever, when you may hear people who are not in the room.
const SND={};
// turned into sound the first time it is needed, and let go again after a few quiet minutes
function sndBuf(k){const s=SND[k]||(SND[k]={});s.used=performance.now();if(!s.b&&!s.wait&&SOUND_DATA[k]&&AC){s.wait=1;const t=atob(SOUND_DATA[k]),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);const ok=b=>{s.b=b;s.wait=0},no=()=>{s.wait=0;s.bad=1};try{const p=AC.decodeAudioData(a.buffer,ok,no);if(p&&p.catch)p.catch(no)}catch(e){no()}}return s.bad?null:s.b}
function sndTidy(){const t=performance.now();for(const k in SND)if(SND[k].b&&!LAY[k]&&t-SND[k].used>2e5)delete SND[k]}
// one sound, once. at/len pick a piece of it; dull makes it sound like it is behind a wall
const SHOTS=[];
function shot(k,o={}){if(CAPT_FOR[k]&&(o.x==null||Math.hypot(o.x-P.x,o.y-P.y)<(o.range||600)*.85))capt(k,CAPT_FOR[k],o.x);const b=sndBuf(k);if(!b||!AC||MUTED)return false;const t=AC.currentTime,s=AC.createBufferSource(),g=AC.createGain(),p=AC.createStereoPanner();let vol=o.v??.5,pan=0;if(o.x!=null){const d=Math.hypot(o.x-P.x,o.y-P.y);vol*=Math.pow(clamp(1-d/(o.range||600),0,1),1.2);pan=clamp((o.x-P.x)/420,-1,1)*.8}if(vol<.004)return true;
  s.buffer=b;s.playbackRate.value=o.rate||1;let last=s;if(o.dull){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=o.dull;s.connect(f);last=f}last.connect(g);p.pan.value=pan;g.connect(p);p.connect(o.near?SFXB:AMBB);const at=o.at||0,len=Math.min(o.len||99,b.duration-at)/(o.rate||1);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.setValueAtTime(vol,t+Math.max(.02,len-.12));g.gain.linearRampToValueAtTime(0,t+len);s.start(t,at);s.stop(t+len+.05);const r={s,g,k};SHOTS.push(r);s.onended=()=>{const i=SHOTS.indexOf(r);if(i>=0)SHOTS.splice(i,1)};return true}
// a sound that keeps going. Ask for a loudness every time round; it starts, fades and stops by itself
const LAY={},DULL={wind:420};   // DULL: cut everything above this, so it moans and does not hiss
function layer(k,v,pan=0,tc=.5,rate=1){if(EAR.lv>0&&DUCKED.has(k)){v*=1-.88*EAR.lv;tc=Math.min(tc,.35)}let l=LAY[k];if(v<.002){if(!l)return;l.g.gain.setTargetAtTime(0,AC.currentTime,tc);l.v=0;l.quiet=(l.quiet||0)+.25;if(l.quiet>tc*6+1){try{l.s.stop()}catch(e){}delete LAY[k]}return}
  if(!l){const b=sndBuf(k);if(!b)return;const s=AC.createBufferSource(),g=AC.createGain(),p=AC.createStereoPanner();s.buffer=b;s.loop=true;g.gain.value=0;if(DULL[k]){const f=AC.createBiquadFilter();f.type='lowpass';f.frequency.value=DULL[k];f.Q.value=.5;s.connect(f);f.connect(g)}else s.connect(g);g.connect(p);p.connect(AMBB);s.start(0,Math.random()*b.duration);l=LAY[k]={s,g,p}}
  l.quiet=0;l.v=v;SND[k].used=performance.now();l.g.gain.setTargetAtTime(v,AC.currentTime,tc);l.p.pan.setTargetAtTime(clamp(pan,-1,1),AC.currentTime,.25);l.s.playbackRate.value=rate}
const hush=tc=>{for(const k in LAY){LAY[k].g.gain.setTargetAtTime(0,AC.currentTime,tc);LAY[k].v=0}for(const r of SHOTS)r.g.gain.setTargetAtTime(0,AC.currentTime,tc)};

// ---------- how much trouble you are really in, 0 to 1. Comes on fast, drains away slowly ----------
const DGR={lv:0,raw:0,why:''};
function readDanger(){let sum=0,near=0,close=1e9;for(const z of Z){if(z.dormant||z.inside)continue;const d=Math.hypot(z.x-P.x,z.y-P.y);if(d>620)continue;const w=z.kind==='brute'?1.35:z.kind==='runner'?1.15:1;
    if(z.state==='chase'&&z.tgt===P&&now-z.lastSeen<5){sum+=w*Math.pow(clamp(1-d/560,0,1),1.15);close=Math.min(close,d)}else if(d<430&&z.state!=='flee'&&(!z.held||los(z.x,z.y,P.x,P.y)))near=Math.max(near,.24*clamp(1.25-d/430,0,1))}
  for(const o of OUTLAWS)if(!o.dead&&o.alertT>now){const d=Math.hypot(o.x-P.x,o.y-P.y);if(d<700){sum+=.75*clamp(1.15-d/700,0,1);close=Math.min(close,d)}}
  let v=1-Math.exp(-1.15*sum);if(sum>0){const low=clamp((60-P.hp)/60,0,1);v+=.2*low+(P.tired?.07:0);if(close<190){let shut=0;for(let k=0;k<8;k++){const a=k*Math.PI/4;if(solidPt(P.x+Math.cos(a)*62,P.y+Math.sin(a)*62))shut++}if(shut>=4)v+=.04*(shut-3)}v*=1+.1*(1-daylight())}
  if(P.grabs.length)v=Math.max(v,.72)+.12*P.grabs.length;return clamp(Math.max(v,near),0,1)}
const dEase=(a,b)=>{const u=clamp((DGR.lv-a)/(b-a),0,1);return u*u*(3-2*u)};
function dangerLayers(){const g=.74,on=DGR.lv>.1&&!P.dead;layer('danger1',on?g*.55*dEase(.12,.45):0,0,.25);layer('danger2',on?g*.72*dEase(.35,.65):0,0,.2);layer('danger3',on?g*.8*dEase(.58,.85):0,0,.18);layer('danger4',on?g*.85*dEase(.8,1):0,0,.15)}

// ---------- what is around you ----------
const RADIOS=[];
// a few wireless sets that still find something to play. Same houses every time
function placeRadios(){const r=seeded(1931),used=new Set(),L=buildings.filter(b=>!b.upper&&!b.ww&&(b.kind==='FARMHOUSE'||b.kind==='HOMEPLACE'&&!b.lived||!b.kind&&!b.sign)&&b.w*b.h>=30&&!nearW(b.x-3,b.y-3,b.w+6,b.h+6));const near=L.filter(b=>Math.hypot(b.x-TOWN.cx,b.y-TOWN.cy)<700),pickB=A=>{for(let t=0;t<40&&A.length;t++){const b=A[r()*A.length|0];if(!used.has(b)&&inner(b).length>4){used.add(b);return b}}};
  const put=b=>{if(!b)return;const I=inner(b).filter(([x,y])=>tAt(x,y-1)===T.WALL&&!CTILE.has(y*MW+x)&&!PAPERS.some(p=>(p.x/TS|0)===x&&(p.y/TS|0)===y));const t=I.length?I[r()*I.length|0]:null;if(t)RADIOS.push({i:RADIOS.length,x:t[0]*TS+16,y:t[1]*TS+12,b:bIdx[idx(t[0],t[1])]})};
  for(let k=0;k<4;k++)put(pickB(near));for(let k=0;k<9;k++)put(pickB(L));const tv=wwB('TAVERN')[0];if(tv)put(tv)}
const radioOn=r=>!(P.radioOff||[]).includes(r.i);
function turnRadio(r){P.radioOff=P.radioOff||[];const i=P.radioOff.indexOf(r.i);if(i>=0){P.radioOff.splice(i,1);msg('It takes a moment to warm up. Then it finds the same tune.')}else{P.radioOff.push(r.i);msg('You turn it off. The room is very quiet.')}sfx('click')}
function drawRadio(r){const [x,y]=scr(r.x,r.y),on=radioOn(r);rect(x-13,y+6,26,4,'rgba(0,0,0,.35)');rect(x-12,y-6,24,14,'#0e0b09');rect(x-11,y-5,22,12,'#4a3020');rect(x-11,y-5,22,2,'#6a4830');rect(x-9,y+7,3,3,'#2a1c12');rect(x+6,y+7,3,3,'#2a1c12');
  rect(x-9,y-26,18,21,'#0e0b09');rect(x-7,y-28,14,3,'#0e0b09');rect(x-8,y-25,16,19,'#6a4426');rect(x-6,y-27,12,2,'#6a4426');rect(x-8,y-25,2,19,'#86592f');for(let k=0;k<4;k++)rect(x-5+k*3,y-24,2,9,'#2a1a10');rect(x-5,y-13,10,4,on?(Math.sin(now*9)+Math.sin(now*23)>1.5?'#8a6a30':'#e0b050'):'#3a2c1c');rect(x-4,y-8,2,2,'#1c120a');rect(x+2,y-8,2,2,'#1c120a')}
// every body the flies would find
function flyBodies(){const o=[],add=(x,y,n)=>{if(Math.abs(x-P.x)<760&&Math.abs(y-P.y)<760)o.push({x,y,n})};for(const c of CORPSES)add(c.x,c.y,1);for(const l of LOST)if(l.state==='dead'&&!l.out)add(l.x,l.y,1);for(const f of FALLEN)if(!f.up)add(f.x,f.y,1);for(const b of BODIES)add(b.x,b.y+(b.kind==='hang'?-20:0),1);for(const h of HAP)if(h.kind!=='person'&&Math.abs(h.x-P.x)<900&&Math.abs(h.y-P.y)<900)for(const b of sceneOf(h).b)add(h.x+b.x,h.y+b.y,1);return o}
const bAt=(x,y)=>bIdx[idx(clamp(x/TS|0,0,MW-1),clamp(y/TS|0,0,MH-1))];
const ENV={t:0,out:0,fk:0,ham:0,hamT:0,fake:30,wasIn:null,bye:0,bodies:[],gust:.4,crick:0,cdSwell:0,cdHunt:0,cdTin:8,cdCreak:20,cdUp:3,loud:-99,tins:[],tx:-1,ty:-1,hid:0};
const oldHouse=b=>b&&!b.ww&&!b.brick&&b.mat!==3;
function atmoTick(dt){if(!AC||MUTED)return;
  DGR.raw=P.dead?0:readDanger();DGR.lv+=(DGR.raw-DGR.lv)*Math.min(1,dt*(DGR.raw>DGR.lv?(P.grabs.length?2.5:.9):P.dead?2:.17));
  // the dead, when you cannot see them: they drag their feet
  let dr=0;for(const z of Z){if(z.dormant||z.state==='chase'||z.grabbing||z.kind==='runner')continue;const d=Math.hypot(z.x-P.x,z.y-P.y);if(d>470)continue;const m=Math.hypot(z.x-(z._gx??z.x),z.y-(z._gy??z.y));z._gx=z.x;z._gy=z.y;z._gw=Math.min(90,(z._gw||0)+m);
    if(z._gw>26&&(z._gt||0)<now&&dr<1&&SHOTS.filter(s=>s.k==='drag').length<3){const k=Math.random()*DRAGS.length|0;z._gt=now+1.7+Math.random()*.25;z._gw=0;dr++;z.heardT=now;shot('drag',{at:DRAGS[k],len:1.72,v:.62*(behindDoor(z)?1+.8*EAR.lv:1),x:z.x,y:z.y,range:470,dull:wallDull(z)})}}
  ENV.t-=dt;if(ENV.t>0)return;const el=.25-ENV.t;ENV.t=.25;sndTidy();
  const bi=bAt(P.x,P.y),B=bi>=0?buildings[bi]:null,inB=!!B||!!P.lvl,base=P.lvl?P.lvl.base:B,home=inOutpost(P),night=1-daylight(),dz=home?0:dangerAt(P.x/TS,P.y/TS),calm=1-.65*dEase(.5,1);
  // walking out of Warwick is like wading into cold water: it takes most of a minute to get all the way in
  const folk=G.reduce((c,n)=>c+(!n.dead&&!n.following&&n.act!=='home'&&Math.abs(n.x-P.x)<330&&Math.abs(n.y-P.y)<330?1:0),0),lived=home||!!SETTLEMENTS.find(s=>Math.hypot(s.cx-P.x,s.cy-P.y)<s.threatR*.6&&livingAt(s.name).length);
  ENV.out=clamp(ENV.out+(home?-el/3:lived?-el/8:el/48),lived&&!home?.2:0,1);const cold=ENV.out*ENV.out*(3-2*ENV.out);townLife(el,home,lived,folk,night);leaveTown(home);
  // one wind for everything: the same gust rattles the roof, turns the mill and moans in the chimney
  const gu=ENV.gust=clamp(.42+.3*Math.sin(now*.083)+.2*Math.sin(now*.031+2)+.16*Math.sin(now*.23+1),0,1);
  // the wind itself is only heard when the weather brings it, and it comes in gusts. On a still day there is none: a wind that never stops is just static
  const blow=clamp((WX.wind-.3)/.7,0,1);layer('wind',P.dead?0:blow*(.1+.75*WX.gust)*(inB?.35:1)*calm,0,1.2);
  // the hum of a bad place. More of it the further out you are, the later it is, and in empty houses
  layer('drone',P.dead||home&&DGR.lv<.1?0:((home?0:.1+.26*dz+.12*night+(inB?.13:0))*cold+.12*dEase(.05,.3))*(1-.5*dEase(.7,1)),0,1.6);
  // always something underneath: warm strings in town, a low drone with a few strings out past the walls
  layer('pad_town',P.dead?0:.34*(1-cold)*(1-.6*dEase(.3,1)),0,2.5);
  layer('pad_out',P.dead?0:(.26+.08*night)*cold*(1-.45*dEase(.4,1)),0,2.5);
  // crickets stop when one of the dead is close by, or after a shot
  let awake=1e9;for(const z of Z)if(!z.dormant&&!z.inside)awake=Math.min(awake,Math.hypot(z.x-P.x,z.y-P.y));
  const rural=urb(P.x/TS|0,P.y/TS|0)<.2&&!P.lvl,dark=clock>=19.5||clock<5.2,still=awake<540||now-ENV.loud<30;ENV.hush=still;layer('crickets',rural&&dark&&!still?(inB?.12:.62):0,0,still?.12:1.8);
  // flies: only where there really is a body
  const FB=ENV.bodies=flyBodies();let nb=null,nd=1e9;for(const b of FB){const d=Math.hypot(b.x-P.x,b.y-P.y);if(d<nd){nd=d;nb=b}}
  let fa=0,fb=0,fc=0,fp=0;if(nb&&nd<430&&!P.lvl){const n=FB.filter(b=>Math.hypot(b.x-nb.x,b.y-nb.y)<170).length,same=bAt(nb.x,nb.y)===bi,k=Math.pow(1-nd/430,1.7)*(night>.8&&!same?.45:1)*(night>.8&&bAt(nb.x,nb.y)<0?.5:1);fp=clamp((nb.x-P.x)/300,-.85,.85);if(!same)fc=.75*k;else if(n>1)fb=.6*k;else fa=.8*k}
  layer('flies_a',fa,fp,.35);layer('flies_b',fb,fp*.7,.35);layer('flies_c',fc,fp,.4);
  // windmills
  let m0=null,m1=null;mills.forEach((m,i)=>{const d=Math.hypot(m.x-P.x,m.y-P.y);if(d<820){const q={m,v:Math.pow(1-d/820,1.4)*(.25+.75*gu)*(inB?.4:1),p:clamp((m.x-P.x)/500,-.8,.8)};if(i%2){if(!m1||q.v>m1.v)m1=q}else if(!m0||q.v>m0.v)m0=q}});layer('windmill_a',m0?.5*m0.v:0,m0?m0.p:0,.7);layer('windmill_b',m1?.55*m1.v:0,m1?m1.p:0,.7);
  // wireless sets
  let rd=null;for(const r of RADIOS){if(!radioOn(r)||P.lvl&&buildings[r.b]!==P.lvl.base)continue;const d=Math.hypot(r.x-P.x,r.y-P.y);if(d<560&&(!rd||d<rd.d))rd={r,d}}layer('radio',rd?(rd.r.b===bi?.42:.14)*Math.pow(1-rd.d/560,1.3):0,rd?clamp((rd.r.x-P.x)/300,-.8,.8):0,.4);
  // wells, pumps and cellars drip
  let dp=1e9,dx=0;if(!P.lvl){for(const s of stations)if(s.kind==='water'){const d=Math.hypot(s.x-P.x,s.y-P.y);if(d<dp){dp=d;dx=s.x}}for(const c of nearCellars()){const d=Math.hypot(c.x-P.x,c.y-P.y);if(d<dp){dp=d;dx=c.x}}}layer('drip_a',dp<240?.34*(1-dp/240):0,clamp((dx-P.x)/220,-.8,.8),.5);
  // an old wooden house in the wind
  const old=oldHouse(base),big=base?clamp(base.w*base.h/90,.4,1):0;layer('groan',inB&&old&&!lived?.62*big*(.3+.7*gu)*(.6+.4*night):0,0,1.8);layer('chimney',inB&&base&&base.roof==='gable'?(lived?0:.4)*clamp(gu*1.7-.5,0,1):0,0,1.4);
  // the house breathes when something in it is asleep
  let sl=0,sx=0,sn=null;if(base&&!home)for(const z of Z){if(!z.dormant)continue;const zb=bAt(z.x,z.y);if(zb<0)continue;const q=buildings[zb];if(q!==base&&q.base!==base)continue;const up=q!==B&&!(P.lvl&&q===P.lvl),d=up?260:Math.hypot(z.x-P.x,z.y-P.y),v=clamp(1.1-d/420,0,1)*(z.held&&!los(z.x,z.y,P.x,P.y)?behindDoor(z)?.15+.85*EAR.lv:.1:1);if(v>sl){sl=v;sx=up?P.x:z.x;sn=up?null:z}}layer('pressure',.5*sl*calm,clamp((sx-P.x)/260,-.6,.6),1.2);
  // people talking on the other side of a wall: townsfolk, or the dead who still have words. Or a fever
  let mu=0,mx=0;for(const z of Z)if(z.lucid&&z.state!=='chase'){const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<430&&!los(z.x,z.y,P.x,P.y)){const v=.4*(1-d/430);if(v>mu){mu=v;mx=z.x}}}
  if(mu<.1&&!home)for(const n of G){const d=Math.hypot(n.x-P.x,n.y-P.y);if(d>240||n.dead)continue;const nb2=bAt(n.x,n.y);if(nb2<0||nb2===bi)continue;const v=.16*(1-d/240);if(v>mu){mu=v;mx=n.x}}const fv=sickLv();if(fv>.6)mu=Math.max(mu,.5*(fv-.6)/.4);layer('murmur',mu,mu&&mx?clamp((mx-P.x)/260,-.8,.8):0,1);
  dangerLayers();
  if(P.dead)return;
  feverLies(el,fv);
  // ---- single sounds
  ENV.cdTin-=el;ENV.cdCreak-=el;ENV.cdUp-=el;ENV.cdSwell-=el;ENV.cdHunt-=el;
  if(ENV.cdTin<=0&&gu>.62){ENV.cdTin=R(13,30);const t=nearTin();if(t&&shot(t.b.w*t.b.h>48?'tin_b':'tin_a',{v:.6*(inB&&t.b!==base?.5:1),x:t.x,y:t.y,range:640,dull:inB&&t.b!==base?900:0}))ENV.did='tin'}
  if(inB&&old&&!home&&ENV.cdCreak<=0){ENV.cdCreak=R(26,70)-16*gu;shot('creak',{v:.7,x:P.x+R(-160,160),y:P.y+R(-90,40),range:700})}
  if(ENV.cdUp<=0&&base){ENV.cdUp=1;const u=Z.find(z=>!z.dormant&&z.up!=null&&buildings[z.up]&&buildings[z.up].base===base&&buildings[z.up]!==P.lvl&&buildings[z.up].level>(P.lvl?P.lvl.level:1));if(u&&shot('upstairs',{v:.85,x:P.x+(u.x-(buildings[u.up].x+base.w/2)*TS)*.8,y:P.y,range:900}))ENV.cdUp=R(11,24)}
  // you have walked in on something asleep
  if(sn&&ENV.cdSwell<=0&&DGR.lv<.3&&Math.hypot(sn.x-P.x,sn.y-P.y)<270&&!sn.heard&&(!sn.held||los(sn.x,sn.y,P.x,P.y))){sn.heard=1;ENV.cdSwell=260;shot('swell_a',{v:.5})}
  // something is after you, and you cannot see it
  let hunt=0;for(const z of Z)if(z.state==='chase'&&z.tgt===P&&!z.dormant){const d=Math.hypot(z.x-P.x,z.y-P.y);if(los(z.x,z.y,P.x,P.y)&&d<420){hunt=0;break}if(d<520)hunt=1}ENV.hid=hunt?ENV.hid+el:0;if(ENV.hid>2.2&&ENV.cdHunt<=0){ENV.cdHunt=230;ENV.hid=0;shot('swell_b',{v:.5})}}
// the one time the game lies to you: a fever bad enough to hear things. Nothing is there
function feverLies(el,fv){if(fv<.6){ENV.fake=R(14,30);return}ENV.fake-=el*(1+2*(fv-.6));if(ENV.fake>0)return;ENV.fake=R(24,55);const a=R(0,6.28),x=P.x+Math.cos(a)*R(130,240),y=P.y+Math.sin(a)*R(130,240),k=Math.random();ENV.lie=k<.4?'drag':k<.62?'knock':k<.82?'upstairs':'scratch';
  if(k<.4)shot('drag',{at:DRAGS[1],len:5.3,v:.7,x,y,range:460});else if(k<.62)shot('knock_a',{v:.75,x,y,range:640});else if(k<.82&&bAt(P.x,P.y)>=0)shot('upstairs',{v:.7,x,y,range:800});else shot('scratch_b',{v:.6,x,y,range:520,len:4.4})}
// inside the walls you hear people, not the dark
function townLife(el,home,lived,folk,night){const talk=lived&&folk>1&&DGR.lv<.35?Math.min(1,folk/7)*(1-.55*night):0;layer('chatter',(home?.6:.35)*talk,0,talk?1.2:.6);
  if(!home)return;const s=G.find(n=>n.role==='blacksmith'&&n.act==='work'&&!n.dead);if(!s||Math.hypot(s.x-P.x,s.y-P.y)>900)return;ENV.ham-=el;if(ENV.ham>0)return;if(ENV.hamT<=0){ENV.hamT=4+Math.random()*7|0;ENV.ham=R(5,14);return}ENV.hamT--;ENV.ham=R(.8,1.05);shot('anvil',{v:.42*R(.75,1),rate:R(.98,1.02),x:s.x,y:s.y,range:900,dull:bAt(s.x,s.y)!==bAt(P.x,P.y)?2400:0})}
// whoever is on the gate has something to say about you going
const BYE=['Back before nine, or don\'t bother knocking.','You got everything? No? Nobody ever does.','Go on, then. Before I talk you out of it.','Better you than me.','If I see you walking funny, I\'m not opening it.','Nobody\'s making you. Well. The rent is.','I\'ll keep a light on. Try to need it.'];let byeN=Math.random()*BYE.length|0;
function leaveTown(home){if(ENV.wasIn&&!home&&!P.dead&&started&&now>ENV.bye){const g=G.filter(n=>n.guard&&!n.dead&&!n.settlement&&Math.hypot(n.x-P.x,n.y-P.y)<340).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(g){ENV.bye=now+200;bubble(g,BYE[byeN++%BYE.length],.5)}}ENV.wasIn=home}
// the gate is heavy, and you hear it whenever it really shuts
const gateShuts=g=>shot('gate_thud',{v:.8,x:g.x,y:g.y,range:1100});
function atmoReset(){DGR.lv=DGR.raw=0;ENV.out=inOutpost(P)?0:1;ENV.wasIn=null;ENV.hid=0;ENV.loud=-99;ENV.fake=30;ENV.cdSwell=ENV.cdHunt=0;for(const g of GATES)g.was=undefined;if(AC)hush(.2)}
const DRAGS=[0.06,1.88,3.58,5.28,7.08,8.86];
let cellarsL=null;const nearCellars=()=>(cellarsL=cellarsL||containers.filter(c=>c.kind==='Cellar')).filter(c=>Math.abs(c.x-P.x)<250&&Math.abs(c.y-P.y)<250).concat(HAP.filter(h=>h.kind==='cellar'&&Math.abs(h.x-P.x)<250&&Math.abs(h.y-P.y)<250));
let tinsL=null;function nearTin(){tinsL=tinsL||buildings.filter(b=>b.roof==='tin'&&!b.upper);let best=null,bd=640;for(const b of tinsL){const x=(b.x+b.w/2)*TS,y=(b.y+b.h/2)*TS,d=Math.hypot(x-P.x,y-P.y);if(d<bd){bd=d;best={b,x,y}}}return best}
// boards give under whoever steps on them, you included
function boardCreak(x,y,who){const b=buildings[bAt(x,y)]||null;if(!b||!oldHouse(b.base||b)||inOutpost({x,y})||Math.random()>(who?.05:.028))return;const c=[[0,1.5],[1.65,.85],[3.4,1.4]][Math.random()*3|0];shot('creak',{at:c[0],len:c[1],v:who?3.2:2.4,x,y,range:520})}
// a shut door with you behind it. The clever ones knock. The rest use their nails
function atDoor(z){const x=(z.openTile%MW)*TS+16,y=(z.openTile/MW|0)*TS+16,bi=bAt(P.x,P.y);if(bi<0||Math.hypot(x-P.x,y-P.y)>420||bAt(z.x,z.y)===bi)return;ENV.cdHunt=Math.max(ENV.cdHunt,25);const d=buildings[bi];if(!d||!(d.doors||[]).some(q=>q.x===z.openTile%MW&&q.y===(z.openTile/MW|0)))return;
  if(z.lucid||z.profile==='intelligent'){const wait=Math.random()<.4;if(shot('knock_a',{v:.95,x,y,range:700,len:wait?9:2.4}))z.open=wait?5.6:2.3}
  else if(z.kind==='shambler'||z.kind==='brute'){if(shot('scratch_b',{v:.8,x,y,range:560,len:4.4}))z.open=4}else if(shot('scratch_a',{v:.8,x,y,range:560,len:2.6}))z.open=2.4}
// the world has stopped, so let the fear go quiet with it
let atmoHeld=false;function atmoHold(h){if(!AC||h===atmoHeld)return;atmoHeld=h;if(h)hush(.25);else for(const k in LAY)LAY[k].quiet=0}
// nothing plays while you are looking at something else
document.addEventListener('visibilitychange',()=>{if(AC)document.hidden?AC.suspend():AC.resume()});
// flies you can see
function drawFlies(){const t=now;for(const b of ENV.bodies){const bx=b.x-cx,by=b.y-cy;if(bx<-40||by<-40||bx>LW+40||by>LH+40||bAt(b.x,b.y)>=0&&bAt(b.x,b.y)!==bAt(P.x,P.y))continue;const n=daylight()>.2||bAt(b.x,b.y)>=0?6:3,[x,y]=scr(b.x,b.y);for(let k=0;k<n;k++){const a=t*(2.1+k*.37)+k*2.4+b.x,q=t*(3.3+k*.5)+k;if(Math.sin(t*.7+k*1.9+b.x)>.75)continue;rect(Math.round(x+Math.sin(a)*(10+3*k)+Math.sin(q*2.7)*5),Math.round(y-14+Math.cos(q)*9+Math.sin(a*3.1)*4),2,2,k%3===1&&Math.sin(t*31+k)>.2?'#6c6a5a':'#0a0806')}}}
