// ---------- bandits and bounties: daily town activity, logical groups, delayed spawning and a shared board ----------
const BOUNTIES=[],BANDIT_GROUPS=[];
const OUTLAWS=[];let oid=9000;
const B_AT={...NW.board};
const BOUNTY={open:false,note:'',active:null};
const bEl=document.getElementById('bounty');
const bountyById=id=>BOUNTIES.find(b=>b.id===id);
const groupById=id=>BANDIT_GROUPS.find(g=>g.id===id);
const BANDIT_CFG={dailyChance:0.04,minChance:0.03,maxChance:0.05,expireDays:10,safeAcceptDist:16*TS};
let bgSeq=1,bSeq=1,lastBanditDay=0,lastBanditReport=null;
const B_LEADERS=['Dutch Asher','Marta Cray','Bige Pruett','Nell Rusk','Abel Sorrel','Suke Vann','Icah Bode','Rufe Kade','Hester Lyne','Gault Merritt','Coley Mabry','Rint Sager','Ike Bode','Noma Kitt','Bram Vey','Wray Kade','Dool Hobb','Lark Phalen'];
const B_HANDS=['Coley','Mab','Rint','Suke','Bird','Hale','Ony','Tam','Wick','Bo','Essa','Dane','Kip','Ro','Sil','Vey','Job','Cade','Lin','Mose','Pike','Red','Hobb','Sis','Grey','Tull','Ike','Noma','Bram','Ciss','Dool','Fen','Lark','Stone','Wray','Hess','Ott','Ashe','Corl','Maud','Reeve','Sable','Wren','Vane','Corb','Dace','Lyle','Mott','Sloane','Teal'];
const B_NOUNS=[{n:'gang',gun:'rev',gun2:'pocketrev',lo:1,hi:3},{n:'cutthroats',gun:'pipeshot',gun2:'rev',lo:2,hi:3},{n:'raiders',gun:'piperifle',gun2:'pocketrev',lo:3,hi:4},{n:'riders',gun:'coach',gun2:'pipeshot',lo:3,hi:4},{n:'rifles',gun:'win94',gun2:'piperifle',lo:4,hi:5},{n:'killers',gun:'spring03',gun2:'win94',lo:5,hi:5}];
function openNear(x,y,r){for(let t=0;t<160;t++){const a=Math.random()*6.283,d=Math.random()*r,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    if(passN(px/TS|0,py/TS|0)&&map[idx(px/TS|0,py/TS|0)]!==T.DOOR)return{x:px,y:py}}return{x,y}}
function bearingOf(x,y){const dx=x-P.x,dy=y-P.y;const deg=(Math.atan2(dx,-dy)*180/Math.PI+360)%360;
  return{deg:Math.round(deg),dir:['N','NE','E','SE','S','SW','W','NW'][Math.round(deg/45)%8],yd:Math.round(Math.hypot(dx,dy)/16)}}
// either side of the wall
const inWarwick=(px,py,m)=>{const d=DISTRICTS[0];return px>(d.x0-m)*TS&&px<(d.x1+m)*TS&&py>(d.y0-m)*TS&&py<(d.y1+m)*TS};
function banditOpenNear(x,y,r,avoidPx,avoidPy,avoidR){for(let t=0;t<260;t++){const a=Math.random()*6.283,d=Math.sqrt(Math.random())*r,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;
    if(px<40||py<40||px>(MW-1)*TS||py>(MH_W-1)*TS)continue;
    if(inWarwick(px,py,1))continue;
    if(avoidPx!=null&&Math.hypot(px-avoidPx,py-avoidPy)<avoidR)continue;
    const tx=px/TS|0,ty=py/TS|0;if(!passN(tx,ty)||map[idx(tx,ty)]===T.DOOR)continue;return{x:px,y:py}}
  return null}
function banditTowns(){return DISTRICTS.filter(d=>d.name!=='Warwick'&&!d.noMap&&d.tier>0&&d.x0!=null)}
function townHasUnresolved(name){return BANDIT_GROUPS.some(g=>g.town===name&&(g.status==='pending'||g.status==='accepted'||g.status==='active'))}
function banditSpotFree(x,y){return !BANDIT_GROUPS.some(g=>(g.status==='pending'||g.status==='accepted'||g.status==='active')&&Math.hypot(g.x-x,g.y-y)<120)}
function banditPlaceFor(town){
  if(!town){
    const ks=Object.keys(SITES).filter(k=>SITES[k]);
    for(let t=0;t<12&&ks.length;t++){const k=pick(ks),p=banditOpenNear(SITES[k].x,SITES[k].y,180);if(p&&banditSpotFree(p.x,p.y))return{key:k,place:siteName(k),x:p.x,y:p.y}}
    const p=banditOpenNear(1500*TS,1290*TS,900);if(p&&banditSpotFree(p.x,p.y))return{key:null,place:'the county roads',x:p.x,y:p.y};
    return{key:null,place:'the county roads',x:(TOWN.cx-120)*TS,y:1484*TS};
  }
  const tx=(town.lx!=null?town.lx:(town.x0+town.x1)/2)*TS,ty=(town.ly!=null?town.ly:(town.y0+town.y1)/2)*TS;
  const sites=[];for(const k in SITES){const s=SITES[k];if(!s)continue;const d=Math.hypot(s.x-tx,s.y-ty);if(d<780)sites.push({k,s,d})}sites.sort((a,b)=>a.d-b.d);
  const farms=[];for(const b of buildings){if(b.kind!=='FARMHOUSE'&&b.kind!=='BARN')continue;const bx=(b.x+b.w/2)*TS,by=(b.y+b.h/2)*TS;if(inWarwick(bx,by,2))continue;const dx=Math.max(town.x0*TS-bx,0,bx-town.x1*TS),dy=Math.max(town.y0*TS-by,0,by-town.y1*TS),d=Math.hypot(dx,dy);if(d<95*TS)farms.push({b,bx,by,d})}farms.sort((a,b)=>a.d-b.d);
  const roll=Math.random();
  if(sites.length&&roll<.42){const c=sites[Math.min(sites.length-1,(Math.random()*Math.min(3,sites.length))|0)];const p=banditOpenNear(c.s.x,c.s.y,170);if(p&&banditSpotFree(p.x,p.y))return{key:c.k,place:siteName(c.k),x:p.x,y:p.y}}
  if(farms.length&&roll<.78){const c=farms[Math.min(farms.length-1,(Math.random()*Math.min(6,farms.length))|0)];const p=banditOpenNear(c.bx,c.by,80);if(p&&banditSpotFree(p.x,p.y))return{key:null,place:(c.b.kind==='BARN'?'an old barn':'an abandoned farmhouse')+' outside '+town.name,x:p.x,y:p.y}}
  const rx=(town.x1-town.x0)/2*TS*1.1,ry=(town.y1-town.y0)/2*TS*1.1;
  for(let t=0;t<45;t++){const a=Math.random()*6.283,px=tx+Math.cos(a)*rx,py=ty+Math.sin(a)*ry,p=banditOpenNear(px,py,95);
    if(p&&banditSpotFree(p.x,p.y)&&(p.x<town.x0*TS-16||p.x>(town.x1+1)*TS||p.y<town.y0*TS-16||p.y>(town.y1+1)*TS))return{key:null,place:'the outskirts of '+town.name,x:p.x,y:p.y}}
  const p=banditOpenNear(tx,ty,Math.max((town.x1-town.x0),(town.y1-town.y0))*TS*.5);if(p)return{key:null,place:'the outskirts of '+town.name,x:p.x,y:p.y};
  return{key:null,place:'the county roads',x:tx+300,y:ty+300};
}
function createBanditGroup(town,dayNum){
  const open=BANDIT_GROUPS.filter(g=>g.status==='pending'||g.status==='accepted'||g.status==='active');
  const used=new Set(open.map(g=>g.leader));let leader=B_LEADERS.find(n=>!used.has(n));
  if(!leader){const f=pick(['Asher','Cray','Pruett','Rusk','Sorrel','Vann','Bode','Kade','Lyne','Merritt','Hobb','Sager','Kitt','Vey','Phalen']);leader=pick(B_LEADERS).split(' ')[0]+' '+f}
  const last=leader.split(' ').slice(-1)[0];
  const tier=town?(town.tier||1):1;
  const danger=town?dangerAt(town.lx!=null?town.lx:(town.x0+town.x1)/2,town.ly!=null?town.ly:(town.y0+town.y1)/2):.25;
  const risk=clamp(Math.round(1.2+tier*.75+danger*1.1+Math.random()),1,5);
  const tpls=B_NOUNS.filter(t=>risk>=t.lo&&risk<=t.hi),tpl=tpls.length?pick(tpls):pick(B_NOUNS);
  const crew=clamp(3+risk+(tier>=3?1:0)+R(0,1),3,9);
  const pool=B_HANDS.slice(),names=[];for(let i=1;i<crew;i++){const idx=ri(0,pool.length-1);names.push(pool.splice(idx,1)[0]||('Hand '+i))}
  const pl=banditPlaceFor(town),gid='g'+(bgSeq++),bid='b'+(bSeq++),title=tpl.n==='gang'?`The ${last} gang`:`${last}'s ${tpl.n}`;
  const crewKnown=Math.random()<.7,pay=Math.max(120,Math.round((70+risk*75+crew*22+tier*25)/10)*10);
  const g={id:gid,title,leader,noun:tpl.n,memberNames:names,town:town?town.name:null,region:town?town.name:'the county',place:pl.place,siteKey:pl.key,x:pl.x,y:pl.y,risk,crew,crewKnown,gun:tpl.gun,gun2:tpl.gun2,createdDay:dayNum,status:'pending',bountyId:bid,spawned:false,resolvedDay:0,outcome:null};
  const b={id:bid,groupId:gid,title,who:leader,town:g.region,region:g.region,camp:g.place,place:g.place,site:g.siteKey||null,campXY:{x:g.x,y:g.y},crew,crewKnown,risk,pay,state:'AVAILABLE',acceptedBy:null,createdDay:dayNum,expiresDay:dayNum+BANDIT_CFG.expireDays,desc:`${leader}'s ${tpl.n} were seen at ${g.place}, near ${g.region}. ${crewKnown?crew+' armed':'Number unknown'}; threat ${riskDots(risk)}. Clear them out and collect the reward at the Warwick board.`};
  BANDIT_GROUPS.push(g);BOUNTIES.push(b);return g;
}
function dailyBanditTick(){
  const dayNum=day,report={day:dayNum,rolled:0,hit:[],created:[],fallback:false},towns=banditTowns();
  for(const town of towns){
    const roll=Math.random();report.rolled++;
    if(roll<BANDIT_CFG.dailyChance){report.hit.push(town.name);if(!townHasUnresolved(town.name)){const g=createBanditGroup(town,dayNum);report.created.push(g.bountyId)}}
  }
  if(report.created.length===0){const free=towns.filter(t=>!townHasUnresolved(t.name)),g=createBanditGroup(free.length?pick(free):null,dayNum);report.fallback=true;report.created.push(g.bountyId)}
  for(const b of BOUNTIES)if(b.state==='AVAILABLE'&&dayNum>=b.expiresDay){b.state='EXPIRED';b.closedDay=dayNum;const g=groupById(b.groupId);if(g&&!g.spawned&&g.status==='pending')g.status='expired'}
  for(let i=BOUNTIES.length-1;i>=0;i--){const b=BOUNTIES[i];if(['COMPLETED','FAILED','EXPIRED'].includes(b.state)&&dayNum-(b.closedDay||b.createdDay)>18)BOUNTIES.splice(i,1)}
  for(let i=BANDIT_GROUPS.length-1;i>=0;i--){const g=BANDIT_GROUPS[i];if((g.status==='cleared'||g.status==='expired')&&dayNum-(g.resolvedDay||g.createdDay)>18)BANDIT_GROUPS.splice(i,1)}
  lastBanditReport=report;
  if(started&&report.created.length){const ns=report.created.map(id=>bountyById(id)).filter(Boolean).map(b=>`${b.title} near ${b.town}`).join('; ');witness(B_AT.x,B_AT.y,`Somebody pins up new notices: ${ns}.`,320)}
  if(BOUNTY.open)renderBounty();if(started)saveGame();return report;
}
function advanceBanditDays(){let guard=0;while(lastBanditDay<day&&guard++<60){lastBanditDay++;dailyBanditTick()}}
function banditSafeToActivate(g){return P.dead||!!P.lvl||Math.hypot(P.x-g.x,P.y-g.y)>BANDIT_CFG.safeAcceptDist}
function spawnGroupMembers(g){
  if(OUTLAWS.some(o=>!o.dead&&o.group===g.id))return;
  const b=bountyById(g.bountyId),risk=g.risk||3,avoidP=(P&&!P.lvl&&Math.hypot(P.x-g.x,P.y-g.y)<BANDIT_CFG.safeAcceptDist+80)?P:null;
  for(let i=0;i<g.crew;i++){
    const boss=i===0,p=banditOpenNear(g.x,g.y,i?150:36,avoidP?avoidP.x:null,avoidP?avoidP.y:null,avoidP?360:0)||openNear(g.x,g.y,i?150:36),mx=boss?160+risk*8:105+risk*10;
    OUTLAWS.push({id:oid++,group:g.id,bounty:b?b.id:null,boss,name:boss?g.leader:(g.memberNames[i-1]||('Hand '+i)),x:p.x,y:p.y,home:{x:g.x,y:g.y},look:npcLook('m',{bandana:1,coat:'duster',pack:0}),hp:mx,maxHp:mx,gun:boss?g.gun:g.gun2,aim:0,aimA:0,aimT:0,aimDur:1,aimTarget:null,cd:RF(.6,1.6),clip:boss?8:6,mag:boss?8:6,ammo:boss?Math.round(R(22,30)):Math.round(R(12,18)),reloadT:0,threat:null,path:[],repath:0,lastSeen:0,moveT:0,moveGoal:null,flankA:((i&1)?1:-1)*(.55+Math.random()*.5),lx:p.x,ly:p.y,walk:0,moving:0,hurtT:0,dead:false,scan:0,retreat:0,r:12});
  }
}
function activateBanditGroup(g,b){
  if(!g)return false;
  if(g.spawned){if(b&&b.state==='ACCEPTED'){b.state='ACTIVE';b.activatedDay=day}return true}
  if(!banditSafeToActivate(g))return false;
  g.spawned=true;g.status='active';g.activatedDay=day;spawnGroupMembers(g);
  if(b&&b.state==='ACCEPTED'){b.state='ACTIVE';b.activatedDay=day}
  if(BOUNTY.open)renderBounty();if(started)saveGame();return true;
}
function tryActivateBounty(b){if(!b)return false;if(b.state==='ACTIVE')return true;if(b.state!=='ACCEPTED')return false;const g=groupById(b.groupId);return g?activateBanditGroup(g,b):false}
function completeBanditGroup(g,b){
  if(!g)return;const done=g.status==='cleared';g.status='cleared';g.resolvedDay=day;g.outcome='eliminated';
  if(b&&(b.state==='ACTIVE'||b.state==='ACCEPTED')){
    b.state='COMPLETED';b.completedDay=day;b.closedDay=day;
    if(b.acceptedBy&&b.acceptedBy.type==='player'){b.state='DONE';msg(`${b.who} is dead and the ${g.title} are broken. Collect at the Warwick board.`);jot(`Finished ${b.who} and the rest of them.`);sfx('loot')}
    else if(b.acceptedBy&&b.acceptedBy.type==='hunter'){const h=HUNTERS.find(x=>x.id===b.acceptedBy.id&&!x.dead);if(h){h.cash=(h.cash||0)+b.pay;if(h.state==='toTarget'||h.state==='fight'){h.state='return';h.t=0;h.path=[]}hunterNews(h,`${h.name} brought ${b.who} down and collected the $${b.pay}.`)} }
    if(BOUNTY.active&&BOUNTY.active.id===b.id)BOUNTY.active=null;
  }else if(b&&b.state==='AVAILABLE'&&!done){b.state='EXPIRED';b.closedDay=day;if(started&&nearYou(g.x,g.y,1200))msg(`The ${g.title} are broken. Nobody had taken the notice, so nobody gets paid.`)}
  if(BOUNTY.open)renderBounty();if(started)saveGame();
}
// whoever took it did not manage it. The gang is still there, so the notice goes back up. It pays more when somebody else has tried and failed
function failBounty(b,reason,h){
  if(!b||(b.state!=='ACCEPTED'&&b.state!=='ACTIVE'))return;const g=groupById(b.groupId),by=b.acceptedBy;
  if(BOUNTY.active&&BOUNTY.active.id===b.id)BOUNTY.active=null;
  if(!g||g.status==='cleared'){b.state='EXPIRED';b.closedDay=day}else{b.state='AVAILABLE';b.reason=reason||'the hunter gave up';b.acceptedBy=null;b.expiresDay=Math.max(b.expiresDay||0,day+6);g.status=g.spawned?'active':'pending';if(by&&by.type==='hunter')raisePay(b);if(h&&h.look)b.lostId=loseHunter(h,g).id}
  if(BOUNTY.open)renderBounty();if(started)saveGame();
}
// paid at the board, like any other work
function collectBounty(b){if(!b||b.state!=='DONE')return;b.state='COMPLETED';b.closedDay=day;paySummary(`${b.title}, finished`,[['The notice',b.pay]],b.pay,`${b.who} will not be bothering ${b.town} again.`);playerRep(4,B_AT.x,B_AT.y,'Player cleared a county bounty.');if(BOUNTY.open)renderBounty();if(started)saveGame()}
function onOutlawKilled(o){
  const g=groupById(o.group);if(!g)return;
  if(OUTLAWS.some(q=>q!==o&&!q.dead&&q.group===g.id))return;
  const b=bountyById(g.bountyId);if(g.status!=='cleared'||(b&&(b.state==='ACCEPTED'||b.state==='ACTIVE')))completeBanditGroup(g,b);
}
function updBanditSystem(){
  if(day>lastBanditDay)advanceBanditDays();
  for(const b of BOUNTIES){
    if(b.state==='ACCEPTED')tryActivateBounty(b);
    else if(b.state==='ACTIVE'){const g=groupById(b.groupId);if(!g){b.state='EXPIRED';b.closedDay=day}else if(!g.spawned&&banditSafeToActivate(g))activateBanditGroup(g,b)}
  }
  for(const g of BANDIT_GROUPS)if(g.status==='active'&&!g.spawned&&banditSafeToActivate(g))activateBanditGroup(g,bountyById(g.bountyId));
  for(const g of BANDIT_GROUPS)if(g.status==='active'&&g.spawned&&!OUTLAWS.some(o=>!o.dead&&o.group===g.id))completeBanditGroup(g,bountyById(g.bountyId));
  for(let i=OUTLAWS.length-1;i>=0;i--)if(OUTLAWS[i].dead)OUTLAWS.splice(i,1);
}
function resetBanditSystem(){BOUNTIES.length=0;BANDIT_GROUPS.length=0;OUTLAWS.length=0;HUNTERS.length=0;bgSeq=1;bSeq=1;hunterSeq=1;hunterT=12;lastBanditDay=day;lastBanditReport=null;dailyBanditTick();if(BOUNTY.open)renderBounty()}
function spawnCamp(b){return tryActivateBounty(b)}
const OUTLAW_HIT_CAP=10; // most damage one bandit shot can do to the player or an NPC
const RF=(a,b)=>a+Math.random()*(b-a); // decimal random, unlike R() which returns whole numbers
const outlawOnScreen=(x,y,m=0)=>!P.lvl&&x>=cx-m&&x<=cx+LW+m&&y>=cy-m&&y<=cy+LH+m;
function outlawAlive(t){return !!t&&(t===P?!P.dead:Z.includes(t)?true:!!((G.includes(t)||OUTLAWS.includes(t)||HUNTERS.includes(t))&&!t.dead))}
function outlawSees(o){const cand=[];if(!P.dead&&!inOutpost(P))cand.push(P);
  for(const n of G)if(!n.dead&&!inOutpost(n))cand.push(n);
  for(const h of HUNTERS)if(!h.dead&&(h.state==='toTarget'||h.state==='fight'))cand.push(h);
  for(const z of Z)if(!z.dormant&&!z.inside)cand.push(z);
  let best=null,bd=o.alertT>now?760:440;
  for(const t of cand){const d=Math.hypot(t.x-o.x,t.y-o.y);if(d>=bd)continue;
    const rng=Z.includes(t)?260:t===P?(P.lampOn?380:280):300;if(d>rng)continue;
    if(d>140&&Math.abs(angDiff(Math.atan2(t.y-o.y,t.x-o.x),o.aim))>1.5)continue;
    if(d>130&&!los(o.x,o.y,t.x,t.y))continue;bd=d;best=t}
  return best}
function outlawStep(o,tx,ty,sp,dt){const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d<3)return;
  const s=Math.min(d,sp*dt),nx=o.x+dx/d*s,ny=o.y+dy/d*s;
  if(passN(nx/TS|0,ny/TS|0)){o.x=nx;o.y=ny}else if(passN(nx/TS|0,o.y/TS|0))o.x=nx;else if(passN(o.x/TS|0,ny/TS|0))o.y=ny}
function outlawPathTo(o,tx,ty,sp,dt){
  o.repath-=dt;
  if(o.repath<=0||!o.path||!o.path.length){o.repath=RF(.55,.85);o.path=findPath(o.x,o.y,tx,ty,passN)||[]}
  while(o.path.length&&Math.hypot(o.path[0].x-o.x,o.path[0].y-o.y)<17)o.path.shift();
  if(!o.path.length){outlawStep(o,tx,ty,sp,dt);return}
  const wp=o.path[0],ti=idx(wp.x/TS|0,wp.y/TS|0);
  if(map[ti]===T.DOOR&&!doorOpen[ti]&&Math.hypot(wp.x-o.x,wp.y-o.y)<36){doorOpen[ti]=1;sfx('door',1,wp.x,wp.y);o.path.shift();return}
  outlawStep(o,wp.x,wp.y,sp,dt)}
function outlawShoot(o,t){
  if(!outlawAlive(t)||o.clip<=0)return;
  const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx),moving=!!t.moving;
  const spread=(.045+.075*Math.min(1,d/650))*(o.hp<o.maxHp*.4?1.5:1)*(moving?1.25:1),acc=a+(Math.random()-.5)*spread*2;
  tracers.push({x1:o.x,y1:o.y-22,x2:o.x+Math.cos(acc)*Math.min(d,760),y2:o.y-22+Math.sin(acc)*Math.min(d,760),l:.07});
  o.shotT=now;{const m=folkMuzzle(o,a);flashes.push({x:m[0],y:m[1],l:.07})}sfx('rifle',.65,o.x,o.y);
  o.clip--;if(o.clip<=0&&o.ammo>0)o.reloadT=RF(2.2,3.4);
  makeNoise(o.x,o.y,(GUNS[o.gun]&&GUNS[o.gun].noise)||520,true,o);
  const tol=Math.max(.016,d/10500)+(Z.includes(t)?(t.r||12)*.25/d:0); // a shambling body is easier to hit than a person
  if(Math.abs(angDiff(acc,a))<tol){
    if(t===P){const dmg=Math.min(OUTLAW_HIT_CAP,R(6,10));hurtPlayer(dmg,acc)}
    else if(Z.includes(t))hitZ(t,R(16,24),acc,40,o);
    else if(HUNTERS.includes(t)){const dmg=Math.min(OUTLAW_HIT_CAP,R(6,10));hurtHunter(t,dmg,acc)}
    else if(G.includes(t)){const dmg=Math.min(OUTLAW_HIT_CAP,R(6,10));hurtNPC(t,dmg,acc)}}}
function updOutlaws(dt){for(const o of OUTLAWS){if(o.dead)continue;
    if(o.ammo==null){o.ammo=12;o.mag=o.mag||6;o.clip=o.clip==null?o.mag:o.clip}
    if(o.lastSeen==null)o.lastSeen=0;if(o.moveT==null)o.moveT=0;if(!o.r)o.r=12;if(o.aimT==null)o.aimT=0;
    if(o.cd==null)o.cd=RF(.4,1.2);if(!o.flankA)o.flankA=((o.id&1)?1:-1)*(.55+Math.random()*.5);
    o.scan-=dt;
    if(o.scan<=0){o.scan=.3;const s=outlawSees(o);
      if(s){if(!o.threat||!outlawAlive(o.threat)){for(const q of OUTLAWS)if(!q.dead&&q!==o&&Math.hypot(q.x-o.x,q.y-o.y)<560&&(!q.threat||!outlawAlive(q.threat))){q.threat=s;q.lastSeen=now;q.lk={x:s.x,y:s.y};q.alertT=now+8}}o.threat=s;o.lastSeen=now;o.lk={x:s.x,y:s.y};o.alertT=now+6}
      else if(o.threat&&(!outlawAlive(o.threat)||now-o.lastSeen>7))o.threat=null}
    if(o.reloadT>0){o.reloadT-=dt;if(o.reloadT<=0){const take=Math.min(o.mag-o.clip,o.ammo);o.clip+=take;o.ammo-=take}}
    o.cd=Math.max(0,o.cd-dt);
    const t=o.threat&&outlawAlive(o.threat)?o.threat:null;if(!t)o.threat=null;
    if(!t){o.aimT=0;o.aimTarget=null;
      if(Math.hypot(o.x-o.home.x,o.y-o.home.y)>70)outlawPathTo(o,o.home.x,o.home.y,66,dt);
      else o.aim+=Math.sin(now*.5+o.id)*dt*.4;
    }else{
      const dx=t.x-o.x,dy=t.y-o.y,d=Math.hypot(dx,dy),ta=Math.atan2(dy,dx);
      const gun=GUNS[o.gun]||{},wide=gun.range>600,vpr=Math.max(110,Math.min(LW,LH)/2-30),pr=Math.min(wide?300:200,vpr*(wide?1:.85)),weak=o.hp<o.maxHp*.35;
      const vis=d<740&&los(o.x,o.y,t.x,t.y),onS=outlawOnScreen(o.x,o.y,0)&&outlawOnScreen(t.x,t.y,0);
      if(vis){o.lastSeen=now;o.lk={x:t.x,y:t.y}}
      o.aim+=angDiff(ta,o.aim)*Math.min(1,dt*8);
      let gx,gy;
      if(vis){
        o.moveT-=dt;
        if(o.moveT<=0||!o.moveGoal||Math.hypot(o.x-o.moveGoal.x,o.y-o.moveGoal.y)<22){o.moveT=RF(1.2,2.2);
          if(weak||d<pr*.5){const a=Math.atan2(o.y-t.y,o.x-t.x)+RF(-.3,.3);o.moveGoal={x:o.x+Math.cos(a)*150,y:o.y+Math.sin(a)*150}}
          else if(d>pr*1.15){const a=Math.atan2(o.y-t.y,o.x-t.x);o.moveGoal=d>pr*2.4?{x:t.x,y:t.y}:{x:t.x+Math.cos(a+o.flankA)*pr,y:t.y+Math.sin(a+o.flankA)*pr}}
          else{const a=Math.atan2(o.y-t.y,o.x-t.x)+(o.id&1?1:-1)*(.55+Math.random()*.55);o.moveGoal={x:t.x+Math.cos(a)*pr,y:t.y+Math.sin(a)*pr}}}
        gx=o.moveGoal.x;gy=o.moveGoal.y;
      }else{gx=o.lk.x;gy=o.lk.y}
      const gd=Math.hypot(gx-o.x,gy-o.y);
      if(gd>16&&o.aimT<=0)outlawPathTo(o,gx,gy,vis?(weak?116:d>pr*1.15?112:88):104,dt); // stand still while aiming
      // aim warning first, then the shot: both must be on screen and have a clear line
      const canShoot=vis&&onS&&o.reloadT<=0&&o.clip>0;
      if(o.aimT>0){
        if(!canShoot||o.aimTarget!==t){o.aimT=0;o.aimTarget=null;o.cd=Math.max(o.cd,.25)}
        else{o.aimT-=dt;o.aimA=ta;
          if(o.aimT<=0){o.aimT=0;o.aimTarget=null;if(outlawAlive(t)&&o.clip>0)outlawShoot(o,t);o.cd=RF(1.05,1.6)}}
      }else if(canShoot&&o.cd<=0&&d<740){o.aimT=RF(.5,.75);o.aimDur=o.aimT;o.aimA=ta;o.aimTarget=t}
    }
    o.moving=Math.hypot(o.x-o.lx,o.y-o.ly)>.25;o.lx=o.x;o.ly=o.y}}
function hitOutlaw(o,dmg,a,src){if(o.dead)return;o.hp-=dmg;o.hurtT=now;blood(o.x,o.y,4,a);
  const att=src||P;if(outlawAlive(att)&&(!o.threat||!outlawAlive(o.threat))){o.threat=att;o.lastSeen=now;o.lk={x:att.x,y:att.y};o.alertT=now+6}
  if(o.hp<=0){o.dead=true;onOutlawKilled(o)}}
function riskDots(r){return '\u25cf'.repeat(r)+'\u25cb'.repeat(5-r)}
function renderBounty(){if(!BOUNTY.open)return;const $=id=>document.getElementById(id),lostNote=o=>{const l=lostById(o.lostId);return l&&!l.out?`<small class="xtra">Also: ${escH(l.name)} took this and has not come back. Find out what happened.</small>`:''};
  $('bCash').textContent=`$${P.cash}`+(BANK_BAL?` · $${Math.round(BANK_BAL)} in the bank`:'');
  const rank={DONE:-1,ACCEPTED:0,ACTIVE:0,AVAILABLE:1,COMPLETED:3,FAILED:4,EXPIRED:5},mine=b=>b.acceptedBy&&b.acceptedBy.type==='player',list=BOUNTIES.filter(b=>b.state!=='FAILED'&&b.state!=='EXPIRED'&&!(b.state==='COMPLETED'&&day-(b.closedDay||0)>1)).sort((a,b)=>((rank[a.state]??9)+(mine(a)||a.state==='AVAILABLE'?0:2))-((rank[b.state]??9)+(mine(b)||b.state==='AVAILABLE'?0:2))||b.createdDay-a.createdDay);
  $('bList').innerHTML=list.map(b=>{const i=BOUNTIES.indexOf(b),st=b.state,g=groupById(b.groupId),crewTxt=b.crewKnown?`${b.crew} armed`:'number unknown';
    const act=st==='AVAILABLE'?`<button data-b="${i}">Take</button>`:st==='DONE'?`<button data-bc="${i}" class="hot">Collect</button>`:`<button disabled>${st==='COMPLETED'?'Paid':mine(b)?'In hand':'Taken'}</button>`;
    return `<div class="trow"><img alt="" src="${eqIcon((g&&g.gun)||'rev')}"><span><b>${b.title}</b><small>${b.who} · ${b.town} · ${b.camp} · ${crewTxt}${b.acceptedBy&&!mine(b)?` · ${b.acceptedBy.name} has it`:''}</small><small style="color:#c07a52">risk ${riskDots(b.risk)}${b.tries?` · ${triesText(b).trim().replace(/\.$/,'').toLowerCase()}`:''}</small>${st==='AVAILABLE'||mine(b)?lostNote(b):''}</span><em>$${b.pay}</em>${act}</div>`}).join('')||'<p class="tnone">No notices on the board.</p>';
  const jl=document.getElementById('jList'),ix=JOBS.map((j,i)=>({j,i})).filter(o=>o.j).sort((a,b)=>(b.j===JOB.active)-(a.j===JOB.active)||!!a.j.taker-!!b.j.taker);
  if(jl)jl.innerHTML=ix.map(({j,i})=>{const on=JOB.active===j,hall=on&&j.ready&&turnsIn(j)==='hall',act=on?(j.ready&&!hall?`<button data-jt="1" class="hot">Turn in</button>`:`<button data-jd="1">Give up</button>`):j.taker?`<button disabled>Taken</button>`:`<button data-j="${i}" ${JOB.active?'disabled':''}>Take</button>`;
    return `<div class="trow${j.taker?' off':''}"><span style="flex:0 0 12px;width:12px;min-width:12px"></span><span><b>${j.title}</b><small>${j.taker?`${j.taker.name} has this one.`:(on?(j.ready?hall?'Done. Hand it in at Town Hall or the Land Office.':'Done. Turn it in here.':`In hand. ${j.desc}`):j.desc)}</small><small style="color:#c07a52">risk ${riskDots(j.risk)}${j.tries?` · ${triesText(j).trim().replace(/\.$/,'').toLowerCase()}`:''}</small>${j.taker?'':lostNote(j)}</span><em>$${j.pay}</em>${act}</div>`}).join('')||'<p class="tnone">No other work today.</p>';
  $('bMsg').textContent=BOUNTY.note||'Take a notice, do the work, and come back here to be paid. Pay goes into your bank account.'}
function openBounty(){BOUNTY.open=true;bEl.hidden=false;fillJobs();renderBounty()}
function closeBounty(){if(!BOUNTY.open)return;BOUNTY.open=false;bEl.hidden=true}
function takeBounty(b){if(!b||b.state!=='AVAILABLE'||b.acceptedBy)return false;const g=groupById(b.groupId);if(!g)return false;
  b.acceptedBy={type:'player',id:'player',name:'You'};b.state='ACCEPTED';g.status=g.spawned?'active':'accepted';
  const ok=tryActivateBounty(b),L=lostById(b.lostId),more=L&&!L.out?` ${L.name} went after them and did not come back. Find out what happened, if you can.`:'';
  BOUNTY.active={id:b.id,who:b.who,x:g.x,y:g.y};BOUNTY.note=`Taken: ${b.title}, at ${b.camp}. It is marked on your map.`;
  msg(`Bounty taken: ${b.who}, at ${b.camp}. It is marked on your map.${ok?'':' They are close by; give them room to show themselves.'}${more}`);jot(`Went after ${b.who}, at ${b.camp}.`);
  sfx('loot');if(BOUNTY.open)renderBounty();if(started)saveGame();return true}
bEl.addEventListener('click',e=>{const b=e.target.closest('button[data-b]');if(b)takeBounty(BOUNTIES[+b.dataset.b]);const jb=e.target.closest('button[data-j]');if(jb)takeJob(JOBS[+jb.dataset.j]);if(e.target.closest('button[data-jt]')&&JOB.active&&JOB.active.ready)payJob(JOB.active);if(e.target.closest('button[data-jd]')&&JOB.active){const a=JOB.active;popup('Give it up?',`"${a.title}" goes back on the board for somebody else.`,[['Give it up',()=>giveUpJob(a)],['Keep it']])}const bc=e.target.closest('button[data-bc]');if(bc)collectBounty(BOUNTIES[+bc.dataset.bc])});
function giveUpJob(a){if(JOB.active!==a)return;if(a.kind==='watch')closeWatch();if(a.npc){a.npc.escort=0;a.npc.needPath=true}if(a.body){const i=BODIES.indexOf(a.body);if(i>=0)BODIES.splice(i,1);a.body=null}a.ready=0;a.stage=a.kind==='scout'?1:0;a.t=a.site?jobTime(a.site):1800;if(a.kind==='escort'||a.kind==='missing'&&a.found)dropJob(a);JOB.active=null;jot(`Gave up on a job: ${a.title.charAt(0).toLowerCase()+a.title.slice(1)}.`);renderBounty()}
