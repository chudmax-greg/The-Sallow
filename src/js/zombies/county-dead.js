// ---------- the dead across the county ----------
// Near you they are real: they walk, look, chase and fight. Everywhere else they are a ledger: how many are left in each
// square of the map, and where every roaming pack is and where it is heading. The ledger keeps running while you are away.
const CELL=32,CCW=Math.ceil(MW/CELL),CCH=Math.ceil(MH_W/CELL),cellKill=new Float32Array(CCW*CCH),cellOn=new Uint8Array(CCW*CCH),cellMore=new Uint8Array(CCW*CCH),cellPopC=new Float32Array(CCW*CCH).fill(-1);
for(const [x,y,n] of SPOTS)cellMore[(y/CELL|0)*CCW+(x/CELL|0)]+=Math.round(n);for(const k in SITES){const s=SITES[k];if(s)cellMore[Math.min(CCH-1,s.y/TS/CELL|0)*CCW+(s.x/TS/CELL|0)]+=2}
// where there has been shooting. The dead round about drift toward it over the next hours: see migration.js
const cellLoud=new Float32Array(CCW*CCH);
function loudHere(x,y,rad){const tx=x/TS,ty=y/TS;if(ty>=MH_W||tx>TOWN.x0-30&&tx<=TOWN.x1&&ty>TOWN.y0-30)return;const ci=(ty/CELL|0)*CCW+(tx/CELL|0);cellLoud[ci]=Math.min(6,cellLoud[ci]+rad/900)}
const PACKS=[],PACK_MAX=11,NEWSQ=[];let packId=1,countyT=0,countyHr=0;
// 0 in the dead of night, 1 in full daylight
function daylight(c=clock){const up=clamp((c-5.3)/2,0,1),dn=clamp((20.3-c)/2.3,0,1),k=Math.min(up,dn);return k*k*(3-2*k)}
const worldHr=()=>day*24+clock;
// how many of the dead belong in a square when nobody has thinned them out
function cellPop(ci){if(cellPopC[ci]>=0)return cellPopC[ci];const x=(ci%CCW+.5)*CELL,y=((ci/CCW|0)+.5)*CELL,d=dangerAt(x,y);let p=.35+.6*d;
  for(const t of DISTRICTS)if(t.tier>0&&!t.noMap&&x>=t.x0-8&&x<=t.x1+8&&y>=t.y0-8&&y<=t.y1+8)p=Math.max(p,[0,1.3,2.5,4.2][t.tier]*(.8+.4*d));
  if(postTown(x,y))return cellPopC[ci]=0;   // its own dead are in town-dead.js
  p+=cellMore[ci];for(const s of SETTLEMENTS)if(livingAt(s.name).length&&Math.abs(s.cx/TS-x)<26+s.rx/TS*.1&&Math.abs(s.cy/TS-y)<26+s.ry/TS*.1)p=0;
  return cellPopC[ci]=p*(1.12+.4*d)}
function wakeCell(ci,g,first){cellOn[ci]=1;const own=Z.reduce((n,z)=>n+(z.cell===ci),0),want=cellPop(ci)>0?cellPop(ci)*(1.4-.4*daylight())-cellKill[ci]-own:0;
  // the same number of dead as ever, but mostly in pairs, with some threes, and fours far out. One in ten is on its own
  const far=dangerAt((ci%CCW+.5)*CELL,((ci/CCW|0)+.5)*CELL),q=Math.random(),mob=q<.1?1:q<.75?2:far<.45||q<.9?3:4,doze=Math.random()<.18;let lead=null,n=mob*(Math.floor(want/mob)+(Math.random()<want/mob-Math.floor(want/mob)?1:0)),got=0;
  const x0=ci%CCW*CELL,y0=(ci/CCW|0)*CELL;let gx=-1,gy=0;for(let t=0;n>0&&t<240&&Z.length<130;t++){let x=x0+(Math.random()*CELL|0),y=y0+(Math.random()*CELL|0);if(gx>=0&&(mob>1?got%mob>0:Math.random()<.62)){x=gx+R(-3,3);y=gy+R(-3,3)}if(!zSpotOk(x,y)||Math.hypot(x*TS-g.x,y*TS-g.y)<(first?470:640))continue;
    const z=newZombie(x*TS+16,y*TS+16);z.cell=ci;n--;if(mob>1){if(got%mob===0){lead=z;gx=x;gy=y}else z.mob=lead.id;got++}else{gx=x;gy=y}grassCame(z,g);if(mob>1?doze:Math.random()<(map[idx(x,y)]===T.FLOOR?.55:.22))makeDormant(z)}}
function countyKill(z){keptKill(z);postKill(z);if(z.cell!=null){cellKill[z.cell]++;const E=tgEnds.get(z.cell);if(E){const i=E.findIndex(e=>e.used);if(i>=0)E.splice(i,1)}}if(z.up!=null&&buildings[z.up])buildings[z.up].zDead=day}
// upper floors: some of them have somebody still inside. Once cleared, another only gets up there if the house was left open and there is one about
function upOpen(u){const b=u.base,ci=(b.y/CELL|0)*CCW+(b.x/CELL|0);if(!(b.doors||[]).some(d=>doorOpen[idx(d.x,d.y)])||!(cellPop(ci)>0)||cellHas(ci)<.5)return false;cellKill[ci]++;return true}
function updUpper(g){townDead(g);fallenTick();for(const u of UPZ){if(TOWN_UPS.has(u))continue;const b=u.base,d=Math.hypot((b.x+b.w/2)*TS-g.x,(b.y+b.h/2)*TS-g.y);
  if(!u.zOn&&d<700&&(u.zDead==null||day-u.zDead>=5&&upOpen(u))){u.zOn=1;const sp=inner(u).filter(([x,y])=>!KEPT_TILES.has(idx(x,y))&&!STAIRS.some(s=>s.lvl===u&&Math.abs(s.tx-x)<4&&Math.abs(s.ty-y)<4||s.ty===y&&s.tx===x));if(!sp.length)continue;const t=pick(sp),z=newZombie(t[0]*TS+16,t[1]*TS+16);z.up=buildings.indexOf(u);if(Math.random()<.55)makeDormant(z)}
  else if(u.zOn&&d>1500){u.zOn=0;const ui=buildings.indexOf(u);for(let i=Z.length-1;i>=0;i--)if(Z[i].up===ui&&!Z[i].grabbing)Z.splice(i,1)}}}
// ---------- roaming packs ----------
const livingAt=name=>G.filter(n=>!n.dead&&n.settlement===name);
// a place that lost everyone stands empty for a few days, then somebody new takes it on
const FELL={},NEWFOLK={};
const NEW_F=['Ida','Vera','Nan','Pearl','Hester','Lula'],NEW_M=['Otto','Virgil','Harlan','Emmett','Jude','Silas'],NEW_L=['Boone','Tackett','Marsh','Gentry','Pell','Quick','Sayre','Lowe','Stroud','Finley'];
function useNewFolk(o){for(const k in NEWFOLK)delete NEWFOLK[k];for(const k in o||{}){NEWFOLK[k]=o[k];const s=SETTLEMENT_DEFS.find(s=>s.name===k);if(s)o[k].forEach((nm,i)=>{if(nm&&s.people[i])s.people[i]={...s.people[i],name:nm}})}}
function resettle(){const g=gpos();for(const k in FELL){const d=DISTRICTS.find(q=>q.name===k),s=SETTLEMENT_DEFS.find(q=>q.name===k);if(!d||!s||!d.way||day-FELL[k]<4||Math.random()>.45||Math.hypot(d.lx*TS-g.x,d.ly*TS-g.y)<2400)continue;delete FELL[k];
    const ln=pick(NEW_L),names=s.people.map(p=>{let nm;do nm=`${pick(p.sex==='f'?NEW_F:NEW_M)} ${d.way===2?ln:pick(NEW_L)}`;while(G.some(n=>n.name===nm)||DEAD_NPCS[nm]);return nm});useNewFolk({...NEWFOLK,[k]:names});
    const bs=settlerHomes(d);s.people.forEach((p,i)=>makeSettler(s,d,p,i,bs));cellPopC.fill(-1);sendNews(`${names[0]} has taken over ${k}. The lamps are lit again.`,`Somebody is living at ${k} again. Nobody knows who.`,R(4,14))}}
const packPlaces=()=>DISTRICTS.filter(d=>(!d.noMap&&d.lx!=null||d.name==='Warwick')&&(d.name==='Warwick'||openDist(d)));
const placeXY=d=>d.name==='Warwick'?{x:NW.AVE+1,y:NW.y-7}:{x:d.lx,y:d.ly};
function packRoute(pk,d){const g=placeXY(d),sx=pk.x/TS,sy=pk.y/TS;if(Math.hypot(g.x-sx,g.y-sy)<120)return[[g.x,g.y]];return[...roadWay(sx,sy,g.x,g.y),[g.x,g.y]]}   /* by road, so they cross the river where you would */
function packGoal(pk){const L=[];let sum=0;for(const d of packPlaces()){if(d.name===pk.goal)continue;const g=placeXY(d),dd=Math.hypot(g.x-pk.x/TS,g.y-pk.y/TS);if(dd>1700)continue;
    if(d.name==='Warwick'&&(day<3||PACKS.some(p=>p!==pk&&p.goal==='Warwick')))continue;
    const people=d.name==='Warwick'?1.6:livingAt(d.name).length?1.15:1,w=people/(1+dd/450);if(PACKS.some(p=>p!==pk&&p.goal===d.name)&&people>1)continue;sum+=w;L.push([d,w])}
  if(!L.length)return;let r=Math.random()*sum,d=L[0][0];for(const [q,w] of L){r-=w;if(r<=0){d=q;break}}pk.goal=d.name;pk.route=packRoute(pk,d);pk.wait=0;pk.rounds=0;pk.told=0}
function makePack(near){const from=DISTRICTS.filter(d=>d.tier>=2&&!d.noMap&&openDist(d)),g=gpos();for(let t=0;t<30;t++){const d=pick(from);if(Math.hypot(d.lx*TS-g.x,d.ly*TS-g.y)<2600)continue;
    const pk={id:packId++,x:d.lx*TS,y:d.ly*TS,n:d.tier===3?6+(Math.random()*6|0):4+(Math.random()*4|0),goal:d.name,route:[],wait:0,rd:0,rounds:0,told:0,live:0};pk.n0=pk.n;packGoal(pk);PACKS.push(pk);return pk}}
const packWord=n=>n>9?'A big pack':n>5?'A pack':'A small pack';
function roadName(pk){const x=pk.x/TS-TOWN.cx,y=pk.y/TS-TOWN.cy;return Math.abs(x)>Math.abs(y)*1.6?(x>0?'east':'west'):Math.abs(y)>Math.abs(x)*1.6?'north':x>0?'northeast':'northwest'}
// news takes time to walk to Warwick
function sendNews(text,alt,hrs){NEWSQ.push({at:worldHr()+hrs,text,alt})}
function packTold(pk){if(pk.told)return;const w=Math.hypot(pk.x/TS-TOWN.cx,pk.y/TS-TOWN.cy),d=DISTRICTS.find(q=>q.name===pk.goal);if(!d)return;
  const home=d.name==='Warwick';if(home?w>420:(w>1500||!livingAt(d.name).length))return;pk.told=1;
  const t=`${packWord(pk.n)} of the dead was seen on the ${roadName(pk)} road, heading for ${home?'us':pk.goal}.`,fake=pick(DISTRICTS.filter(q=>(q.way||q.tier===1&&!q.noMap)&&openDist(q))).name;
  if(home){sendNews(t,t,0);if(started&&inOutpost(P)){const gd=G.filter(n=>n.guard&&!n.dead).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];bubble(gd,`${packWord(pk.n)} on the ${roadName(pk)} road! ${pk.n>7?'God help us, they\'re coming here.':'Coming this way.'}`)}}
  else if(Math.random()<.7)sendNews(t,t.replace(pk.goal,fake),1+w/400)}
// a pack and a place meet while you are somewhere else. Who wins depends on how many there are, who is armed, the walls and the hour
function packMeets(pk,d,dt){pk.rd-=dt;if(pk.rd>0)return;pk.rd=9;pk.rounds++;const folk=livingAt(d.name),home=d.name==='Warwick';if(!home&&!folk.length){pk.wait=R(60,200);pk.route=[];return}
  const wall=home?1:d.way===1?1.5:d.name==='Northgate'?1.7:d.name==='Vell'&&vellHas('wire')?1.35:1.1,def=home?13:folk.reduce((s,n)=>s+(n.settlerGuard&&GUNS[n.gun]?2.6:GUNS[n.gun]?1.5:n.settlerGuard&&MELEE[n.gun]?1:.5)*Math.max(.2,n.hp/n.maxHp),0)*wall,atk=pk.n*(.7+.5*dangerAt(d.lx||TOWN.cx,d.ly||TOWN.cy))*(1.3-.3*daylight());
  if(pk.rounds===1)pk.n0=pk.n;const size=packWord(pk.n0).toLowerCase(),walk=3+Math.hypot(d.lx-TOWN.cx,d.ly-TOWN.cy)/250;pk.n-=Math.max(1,Math.round(def*(.2+Math.random()*.3)));
  if(!home&&Math.random()<.72*atk/(atk+def*1.9)){const wt=n=>(n.settlerGuard&&GUNS[n.gun]?.35:GUNS[n.gun]?.8:MELEE[n.gun]?1.4:2.4);let tw=0;for(const n of folk)tw+=wt(n);let rr=Math.random()*tw,v=folk[0];for(const n of folk){rr-=wt(n);if(rr<=0){v=n;break}}   // the unarmed are the likeliest to be caught
    const armed=folk.some(n=>GUNS[n.gun]),deadly=pk.killedAt!==d.name&&Math.random()<(armed?.3:.55);
    if(!deadly){v.hp=Math.max(12,v.hp-R(20,45));woundNPC(v,Math.random()<.35?'bite':Math.random()<.6?'cut':'ribs');return}
    v.hp-=R(35,90);if(v.hp>0)woundNPC(v,Math.random()<.35?'bite':Math.random()<.6?'cut':'ribs');if(v.hp<=0){v.lostMsg=1;pk.killedAt=d.name;const left=folk.length-1;npcDie(v,0,'raid while you were away');if(!left){cellPopC.fill(-1);FELL[d.name]=day}
      sendNews(left?`${v.name} was killed when the dead came to ${d.name}.`:`The dead came to ${d.name}. ${v.name} was the last one there. Nobody is left.`,`${v.name} ran off from ${d.name} and left the others to the dead.`,walk)}}
  if(pk.n<=0){pk.n=0;if(!home){if(pk.n0>5||Math.random()<.35)sendNews(`${d.name} fought off ${size} of the dead.`,`${d.name} barely held. They won't hold again.`,walk)}else sendNews(`The wall guard shot ${size} of the dead off the north side.`,'They say the dead got a hand through the north wall last night.',0);return}
  if(pk.rounds>=6){pk.rounds=0;packGoal(pk)}}
function stepPack(pk,dt){if(pk.wait>0){pk.wait-=dt;if(pk.wait<=0)packGoal(pk);return}
  if(!pk.route||!pk.route.length){const d=DISTRICTS.find(q=>q.name===pk.goal);if(!d){packGoal(pk);return}
    if(d.name==='Warwick'||livingAt(d.name).length){if(pk.live){if(!(pk.hit>now)){pk.hit=now+22;const w=WEAK.find(w=>w.rep&&!w.rep.fixed)||WEAK[WEAK.length-1],folk=livingAt(d.name);for(const z of Z)if(z.pack===pk&&!z.dormant&&z.state==='wander'){const at=d.name==='Warwick'?w.tiles[0]:pick(folk);z.state='investigate';z.target={x:at.x,y:at.y};z.path=findPath(z.x,z.y,z.target.x,z.target.y)||[];z.lookT=0;z.triedPath=false}}}else packMeets(pk,d,dt)}
    else pk.wait=R(90,300);return}
  const [tx,ty]=pk.route[0],dx=tx*TS-pk.x,dy=ty*TS-pk.y,d=Math.hypot(dx,dy),v=(40-10*daylight())*dt;if(d<=Math.max(8,v)){pk.x=tx*TS;pk.y=ty*TS;pk.route.shift();return}pk.x+=dx/d*v;pk.y+=dy/d*v;packTold(pk)}
function packWake(pk){pk.live=1;pk.hit=0;for(let i=0;i<pk.n&&Z.length<140;i++){let x,y,ok=false;for(let t=0;t<50&&!ok;t++){const r=40+t*8;x=pk.x+R(-r,r);y=pk.y+R(-r,r);ok=zSpotOk(x/TS|0,y/TS|0)}if(!ok)break;
    const z=newZombie(x,y);z.pack=pk;z.po={x:R(-44,44),y:R(-34,34)};if(z.kind==='runner'){z.kind='walker';z.spd=.95;z.profile='standard'}}}
function packRest(pk){let n=0;for(let i=Z.length-1;i>=0;i--)if(Z[i].pack===pk){n++;Z.splice(i,1)}pk.n=n;pk.live=0}
function updPacks(dt){const g=gpos();for(let i=PACKS.length-1;i>=0;i--){const pk=PACKS[i],d=Math.hypot(pk.x-g.x,pk.y-g.y);
    if(pk.live){const ms=Z.filter(z=>z.pack===pk);pk.n=ms.length;if(!ms.length){PACKS.splice(i,1);continue}
      const far=ms.every(z=>Math.hypot(z.x-g.x,z.y-g.y)>1900&&!z.grabbing);if(far){pk.x=ms[0].x;pk.y=ms[0].y;packRest(pk);continue}
      const calm=ms.filter(z=>z.state==='wander');if(!calm.length)continue;if(calm.filter(z=>Math.hypot(z.x-pk.x-z.po.x,z.y-pk.y-z.po.y)<120).length<calm.length*.6)continue}
    else if(d<1300&&!pk.wait&&pk.n>0){packWake(pk);continue}
    stepPack(pk,dt);if(pk.n<=0&&!pk.live)PACKS.splice(i,1)}}
// a gunshot carries: packs within earshot turn toward it
function packHear(x,y,rad){for(const pk of PACKS)if(!pk.live&&Math.hypot(pk.x-x,pk.y-y)<rad*4){pk.route=[[x/TS,y/TS]];pk.wait=0;pk.goal='';pk.rounds=0}}
function countyHour(){const g=gpos();migrateHour(g);for(let i=0;i<cellLoud.length;i++)if(cellLoud[i]>0)cellLoud[i]=cellLoud[i]<.15?0:cellLoud[i]*.88;if(PACKS.length<PACK_MAX&&Math.random()<.11)makePack();if((clock|0)===9)resettle();hapHour();traceHour();refillLoot();roadRisks();jobHour()}
function updCounty(dt){updPacks(dt);countyT-=dt;if(countyT>0)return;countyT=.4;const g=gpos(),cx=g.x/TS/CELL|0,cy=g.y/TS/CELL|0,S=CELL*TS,first=!countyHr;
  if(countyHr!==(clock|0)+1){countyHr=(clock|0)+1;countyHour()}
  const gap=(x,y)=>Math.hypot(Math.max(x*S-g.x,0,g.x-(x+1)*S),Math.max(y*S-g.y,0,g.y-(y+1)*S));
  for(let y=Math.max(0,cy-3);y<=Math.min(CCH-1,cy+3);y++)for(let x=Math.max(0,cx-3);x<=Math.min(CCW-1,cx+3);x++){const ci=y*CCW+x,d=gap(x,y);if(!cellOn[ci]&&d<1000)wakeCell(ci,g,first)}
  for(let i=0;i<cellOn.length;i++)if(cellOn[i]&&gap(i%CCW,i/CCW|0)>1750){cellOn[i]=0;grassRest(i)}
  for(let i=Z.length-1;i>=0;i--){const z=Z[i];if(z.cell==null||z.grabbing||z.horde)continue;if(Math.hypot(z.x-g.x,z.y-g.y)>2100)Z.splice(i,1)}
  for(let i=Z.length-1;i>=0;i--){const z=Z[i];if(z.cell==null&&z.up==null&&!z.post&&!z.pack&&!z.turned&&!z.horde&&!z.grabbing&&z.y<MH_W*TS&&Math.hypot(z.x-g.x,z.y-g.y)>2100)Z.splice(i,1)}
  updUpper(g);hapTick(g);const t=worldHr();for(let i=NEWSQ.length-1;i>=0;i--)if(NEWSQ[i].at<=t){const q=NEWSQ.splice(i,1)[0];addNews(q.text,q.alt,null,TOWN.cx*TS,TOWN.cy*TS,900)}}
// you slept: everything goes back to the ledger and the county runs on for that many hours
function countySleep(hrs){for(const pk of PACKS)if(pk.live)packRest(pk);for(let i=Z.length-1;i>=0;i--)if(Z[i].cell!=null)Z.splice(i,1);cellOn.fill(0);const s=4;
  for(let t=0;t<hrs*HOUR;t+=s)for(let i=PACKS.length-1;i>=0;i--){stepPack(PACKS[i],s);if(PACKS[i].n<=0)PACKS.splice(i,1)}for(let h=0;h<hrs;h++){countyHour();for(const n of [...G])if(!n.dead)ailNPC(n,1)}countyHr=0}
function saveCounty(){const k=[];cellKill.forEach((v,i)=>{if(Math.abs(v)>.05)k.push([i,Math.round(v*100)/100])});const ld=[];cellLoud.forEach((v,i)=>{if(v>0)ld.push([i,Math.round(v*100)/100])});const on=[];cellOn.forEach((v,i)=>{if(v)on.push(i)});return{post:saveTownDead(),gr:saveGrass(),k,ld,on,up:UPZ.map((u,i)=>u.zDead!=null||u.zOn?[i,u.zDead==null?-99:u.zDead,u.zOn?1:0]:0).filter(Boolean),q:NEWSQ.map(q=>({...q})),fell:{...FELL},folk:{...NEWFOLK}}}
function loadCounty(c){loadTownDead(c&&c.post);loadGrass(c&&c.gr);cellKill.fill(0);cellLoud.fill(0);cellOn.fill(0);NEWSQ.length=0;for(const k in FELL)delete FELL[k];Object.assign(FELL,c&&c.fell||{});cellPopC.fill(-1);for(const u of UPZ){u.zOn=0;u.zDead=null}if(!c)return;countyHr=(clock|0)+1;for(const [i,v] of c.k||[])cellKill[i]=v;for(const [i,v] of c.ld||[])cellLoud[i]=v;for(const i of c.on||[])cellOn[i]=1;for(const [i,d,o] of c.up||[])if(UPZ[i]){UPZ[i].zDead=d===-99?null:d;UPZ[i].zOn=o}for(const q of c.q||[])NEWSQ.push(q)}
