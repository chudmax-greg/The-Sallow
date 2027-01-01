// ---------- main menu, saving and loading ----------
// five save slots. SLOT is the one being played; automatic saves go there.
// MAP_ID is a fingerprint of the map: saves point at containers, doors and buildings by number, so a save from a different map can't be used.
const SAVE_V=3,SLOTS=5,slotKey=n=>'sallow_save_'+n;
const BUILD=18;   // raise by one for every exe that goes to Noah
document.getElementById('mmBuild').textContent=`Build ${BUILD}`;
let DOOR0=null,MAP_ID='',SLOT=0,NEW_SLOT=0,saveWarned=false;
function captureBase(){DOOR0=doorOpen.slice();let h=0;for(const c of containers)h=(Math.imul(h,31)+c.ty*MW+c.tx)|0;for(const b of buildings)h=(Math.imul(h,31)+b.y*MW+b.x)|0;for(const st of STAIRS)h=(Math.imul(h,31)+st.ty*MW+st.tx)|0;MAP_ID=`${containers.length}.${buildings.length}.${h}`}
const ttlEl=document.getElementById('ttl'),ledeEl=document.getElementById('lede'),noteEl=document.getElementById('menuNote'),contBtn=document.getElementById('btnCont'),saveBtn=document.getElementById('btnSave'),menuBtn=document.getElementById('btnMenu'),ccBack=document.getElementById('ccBack');
const mainMenu=document.getElementById('mainMenu'),mmCont=document.getElementById('mmCont'),mmNewBtn=document.getElementById('mmNew'),mmSetBtn=document.getElementById('mmSet'),mmCredBtn=document.getElementById('mmCred'),mmQuitBtn=document.getElementById('mmQuit'),mmNote=document.getElementById('mmNote'),mmPanelWrap=document.getElementById('mmPanelWrap'),mmPT=document.getElementById('mmPT'),mmPK=document.getElementById('mmPK'),mmSetBody=document.getElementById('mmSetBody'),mmCredBody=document.getElementById('mmCredBody'),mmMuteBtn=document.getElementById('mmMute'),mmCloseBtn=document.getElementById('mmClose'),menuMusic=document.getElementById('menuMusic');
const TTL0=ttlEl.textContent,LEDE0=ledeEl.textContent,NOTE0=noteEl.textContent;
let menuMusicFade=0;
function menuTuneOn(){return !MUTED&&(!mainMenu.hidden||(!cc.hidden&&!started))}
function startMenuMusic(){const a=menuMusic;if(!a||!menuTuneOn())return;clearInterval(menuMusicFade);a.muted=false;const tgt=.5;if(a.paused){try{a.currentTime=0}catch(e){}try{a.volume=0}catch(e){}const p=a.play();if(p&&p.catch)p.catch(()=>{})}else if(a.volume>tgt){a.volume=tgt;return}let v=a.volume;if(v>=tgt)return;menuMusicFade=setInterval(()=>{v=Math.min(tgt,v+.05);try{a.volume=v}catch(e){}if(v>=tgt)clearInterval(menuMusicFade)},60)}
function stopMenuMusic(instant){const a=menuMusic;if(!a)return;clearInterval(menuMusicFade);if(instant){a.pause();try{a.currentTime=0}catch(e){}a.volume=0;return}if(a.paused)return;let v=a.volume;menuMusicFade=setInterval(()=>{v=Math.max(0,v-.06);try{a.volume=v}catch(e){}if(v<=0){a.pause();try{a.currentTime=0}catch(e){}clearInterval(menuMusicFade)}},50)}
function syncMenuMusic(){if(!menuMusic)return;if(MUTED){menuMusic.muted=true;stopMenuMusic(true);return}menuMusic.muted=false;if(menuTuneOn()&&menuMusic.paused)startMenuMusic();else if(!menuTuneOn())stopMenuMusic()}
const skipMenuTune=e=>{const t=e.target;return !!(t&&t.closest&&t.closest('#mmCont,#go,#begin,#btnCont,#saves'))};
addEventListener('pointerdown',e=>{if(menuMusic&&menuMusic.paused&&menuTuneOn()&&!skipMenuTune(e))startMenuMusic()},true);
addEventListener('keydown',e=>{if(menuMusic&&menuMusic.paused&&menuTuneOn()&&!skipMenuTune(e))startMenuMusic()},true);
// what is in a slot: null when empty, {bad:1} when it can't be loaded, otherwise the save itself
function readSlot(n){let r=null;try{r=localStorage.getItem(slotKey(n))}catch(e){return null}if(!r)return null;try{const o=JSON.parse(r);return o&&o.v===SAVE_V&&o.map===MAP_ID?o:{bad:1}}catch(e){return{bad:1}}}
function allSlots(){return Array.from({length:SLOTS},(_,i)=>({n:i+1,s:readSlot(i+1)}))}
function goodSlots(){return allSlots().filter(x=>x.s&&!x.s.bad).sort((a,b)=>b.s.t-a.s.t)}
function freeSlot(){const f=allSlots().find(x=>!x.s);return f?f.n:0}
function saveText(){const g=goodSlots();if(!g.length)return'No saved game yet.';const s=g[0].s;return g.length===1?`Saved game: day ${s.day}, ${fmtClock(s.clock)}.`:`${g.length} saved games. Latest: day ${s.day}, ${fmtClock(s.clock)}.`}
// copies the plain values of an object. Times count from when the page opened, so they are stored as 'seconds from now'
function packObj(o,times,keep){const r={};for(const k in o){const v=o[k],ty=typeof v;if(times.includes(k)){if(Number.isFinite(v))r[k]=Math.round((v-now)*100)/100}else if(ty==='number'){if(Number.isFinite(v))r[k]=Math.round(v*1000)/1000}else if(ty==='string'||ty==='boolean'||(v&&keep.includes(k)))r[k]=v}return r}
function unpackObj(o,times){const r=JSON.parse(JSON.stringify(o));for(const k of times)if(r[k]!=null)r[k]+=now;return r}
const Z_TIMES=['lastSeen','headT','armT','legT','rxLastT','riseAt','hesT','lungeCd','rxLockUntil','shoutT','slowT','flashT','hearAt','kneelT','overT','duckT','duckCd','rxShot'],V_TIMES=['askT','warnT','calm','newGoal','hurtT'];
function saveDead(){return{packs:PACKS.map(p=>packObj(p,[],['route'])),county:saveCounty(),z:Z.map(z=>{const o=packObj(z,Z_TIMES,['look','zx','lk','po','trek']);if(z.pack)o.pk=z.pack.id;return o})}}
function loadDead(d){loadCounty(d&&d.county);if(!d||!Array.isArray(d.z))return;PACKS.length=0;for(const p of d.packs||[]){PACKS.push({...p});packId=Math.max(packId,p.id+1)}
  Z.length=0;ZFALL.length=0;for(const o of d.z){const z=unpackObj(o,Z_TIMES),pk=z.pk;delete z.pk;
    Object.assign(z,{id:zid++,path:[],repath:0,target:null,tgt:null,prey:null,grabbing:false,atk:0,atkK:null,atkD:null,atkTarget:null,lunge:null,recT:0,open:0,openTile:-1,kx:0,ky:0,flashT:0,lx:z.x,ly:z.y});if(!z.lk)z.lk={x:z.x,y:z.y};
    if(z.state==='investigate')z.target={x:z.lk.x,y:z.lk.y};if(pk!=null)z.pack=PACKS.find(p=>p.id===pk);Z.push(z)}}
function saveJobs(){return{seq:jobSeq,fill:JOB.fill,active:JOBS.indexOf(JOB.active),list:JOBS.map(j=>{if(!j)return null;const o=packObj(j,[],j.night?['post','site']:['post']);if(j.npc)o.npcName=j.npc.name;delete o.npc;if(j.taker)o.taker={...j.taker};if(j.body)o.bodyAt={name:j.body.name,look:j.body.look,x:j.body.x,y:j.body.y};return o}),
  watch:JOB.active&&JOB.active.kind==='watch'?{kills:WATCH.kills,fired:WATCH.fired,horde:WATCH.horde?{wave:WATCH.horde.wave,left:WATCH.horde.until-now}:null}:null}}
function loadJobs(d){JOB.active=null;JOBS.length=0;closeWatchQuiet();if(!d){fillJobs();return}
  for(const o of d.list||[]){if(!o){JOBS.push(null);continue}const j=JSON.parse(JSON.stringify(o));
    if(j.key&&!SITES[j.key]){JOBS.push(null);continue}if(j.key)j.site=SITES[j.key];
    if(j.npcName){j.npc=G.find(n=>n.name===j.npcName);if(!j.npc){JOBS.push(null);continue}}
    if(j.kind==='thief'&&!VAGRANTS.some(v=>v.name===j.who)&&!(PRISONER&&PRISONER.name===j.who)){JOBS.push(null);continue}
    if(j.kind==='missing'&&!j.first){JOBS.push(null);continue}if(j.kind==='nest'&&j.left==null)j.left=6;if(j.bodyAt){const b=j.bodyAt;j.body=jobBody(b.name,b.look,b.x,b.y);j.body.id=7000+j.id;BODIES.push(j.body);delete j.bodyAt}JOBS.push(j)}
  jobSeq=Math.max(jobSeq,d.seq||1);JOB.fill=Number.isFinite(d.fill)?d.fill:20;JOB.active=JOBS[d.active]||null;
  const w=d.watch;if(w&&JOB.active){WATCH.kills=w.kills|0;WATCH.fired=w.fired|0;WATCH.horde=w.horde?{wave:w.horde.wave,until:now+w.horde.left}:null}fillJobs()}
function closeWatchQuiet(){WATCH.kills=0;WATCH.fired=0;WATCH.event=null;WATCH.horde=null;WCH.hidden=true}
function saveTown(){return{vag:VAGRANTS.map(v=>packObj(v,V_TIMES,['look'])),bodies:BODIES.filter(b=>!JOBS.some(j=>j&&j.body===b)).map(b=>packObj(b,['until'],['look'])),
  prisoner:PRISONER?packObj(PRISONER,['at','hurtT'],['look']):null,exec:EXEC?{method:EXEC.method,at:EXEC.at-now,name:EXEC.name}:null,patrol:PATROL&&!PATROL.dead?PATROL.name:null,arrive:ARRIVE.t}}
function loadTown(d){VAGRANTS.length=0;BODIES.length=0;ARRIVE.list.length=0;PRISONER=null;EXEC=null;EXEC_A=null;BLEED=null;for(const n of G)n.patrolWeek=0;
  PATROL=(d&&d.patrol&&G.find(n=>n.name===d.patrol))||G.find(n=>n.guard)||null;if(PATROL)PATROL.patrolWeek=1;if(!d)return;
  for(const o of d.vag||[])VAGRANTS.push(Object.assign(unpackObj(o,V_TIMES),{path:[],repath:0,goal:null}));for(const o of d.bodies||[])BODIES.push(unpackObj(o,['until']));
  if(d.prisoner){PRISONER=unpackObj(d.prisoner,['at','hurtT']);PRISONER.anim=0;if(d.exec){PRISONER.x=CAGE.x;PRISONER.y=CAGE.y+6;EXEC={method:d.exec.method,at:now+Math.max(3,d.exec.at),cheer:[],name:d.exec.name}}}
  if(Number.isFinite(d.arrive))ARRIVE.t=d.arrive}
function buildSave(){
  const pp={};for(const k in P){const v=P[k];if(!['grabs','lvl','action','dodge','_sil','atk','combatState','blocking','shoveT','guard','blockT','blockHitA','stDelay'].includes(k)&&typeof v!=='object'&&typeof v!=='function')pp[k]=v}pp.water=invCount('water');if(P.brandHot)pp.brandHot=Math.max(0,P.brandHot-now);
  const cons=[];for(let i=0;i<containers.length;i++){const c=containers[i];if(c.searched||c.gamble||c.picks)cons.push([i,c.searched?1:0,c.gamble?1:0,c.picks||0,c.sd==null?day:c.sd])}
  const doors=[];for(let i=0;i<doorOpen.length;i++)if(doorOpen[i]!==DOOR0[i])doors.push(i,doorOpen[i]);
  const walls=[];for(const r of WALL_REPAIRS)if(r.fixed||r.breached)walls.push([r.id,r.fixed?1:0,r.breached?1:0]);
  const lvlS=P.lvl?STAIRS.findIndex(st=>st.lvl===P.lvl):-1;
  return {v:SAVE_V,vell:saveVell(),bars:saveBars(),ways:saveWays(),map:MAP_ID,t:Date.now(),furn:saveFurn(),supply:saveSupply(),wx:saveWeather(),chests:JSON.parse(JSON.stringify(CHESTS)),market:{list:MARKET.list.map(l=>({...l})),bought:{...MARKET.bought},id:MARKET.id,day:MARKET.day,tick:MARKET.tick,wagon:MARKET.wagon||0},the_dead:saveDead(),jobs:saveJobs(),town:saveTown(),wounds:P.wounds.map(w=>({k:w.k,on:w.on,doc:w.doc?1:0,h:Math.round(w.h*100)/100,clot:Math.round(w.clot)})),wells:P.wells||{},lost:saveLost(),night:saveNight(),woke:saveWoke(),know:saveKnow(),stand:saveStand(),life:JSON.parse(JSON.stringify({journal:P.journal,notes:P.notes,seen:P.seen,leads:P.leads,trust:P.trust,owe:P.owe,fev:P.fev,trails:P.trails||{},radioOff:P.radioOff||[],haps:HAP,traces:saveTraces(),hapSeq,hapSeeded,leadq:LEADQ})),slept:P.slept?{...P.slept}:null,chase:BOUNTY.active?{...BOUNTY.active}:null,day,clock:Math.round(clock*100)/100,stash,bank:BANK_BAL|0,lvlS,look:JSON.parse(JSON.stringify(LOOK)),W:JSON.parse(JSON.stringify(W)),INV:JSON.parse(JSON.stringify(INV)),P:pp,items:JSON.parse(JSON.stringify(items)),cons,doors,walls,bandit:{groups:JSON.parse(JSON.stringify(BANDIT_GROUPS)),bounties:JSON.parse(JSON.stringify(BOUNTIES)),hunters:JSON.parse(JSON.stringify(HUNTERS.map(h=>{const c={...h};delete c.path;return c}))),seq:{bg:bgSeq,b:bSeq,h:hunterSeq,o:oid},lastDay:lastBanditDay},tax:JSON.parse(JSON.stringify(TAX)),estate:serializeEstate(),news:JSON.parse(JSON.stringify(NEWS)),npcs:saveNPCs(),heirs:saveHeirs(),dead:Object.keys(DEAD_NPCS),breach:[BREACH.on?1:0,WEAK.indexOf(BREACH.pt),Math.round(BREACH.clearT*10)/10]};
}
function saveGame(n){n=n||SLOT;if(!n)return false;if(P.hardcore&&P.dead)return false;try{localStorage.setItem(slotKey(n),JSON.stringify(buildSave()));saveWarned=false;return true}catch(e){console.warn('save failed',e);if(!saveWarned&&running){saveWarned=true;msg('The game could not be saved. Browser storage is full or blocked.')}return false}}
function applySave(s){
  loadFurn(s.furn);loadSupply(s.supply);loadWeather(s.wx);if(ARR.on){ARR.held=null;ARR.on=false}
  for(const k of Object.keys(LOOK))delete LOOK[k];Object.assign(LOOK,s.look||{});
  try{localStorage.setItem('fw_look_v1',JSON.stringify(LOOK))}catch(e){}
  for(const ch of FCH){ch.c=null;ch.g=null;ch.job=null;ch.pend=[];ch.log=[]}LIVE.length=0;
  items.length=0;for(const it of s.items||[])items.push({...it});
  for(const c of containers){c.searched=false;c.gamble=false;c.picks=0;c.sd=null}
  for(const st of s.cons||[]){const c=containers[st[0]];if(!c)continue;c.searched=!!st[1];c.gamble=!!st[2];c.picks=st[3]||0;c.sd=st[4]==null?s.day|0:st[4]}
  for(let i=0;i<doorOpen.length;i++)doorOpen[i]=DOOR0[i];for(const d of s.doors||[])doorOpen[d[0]]=d[1];
  for(const w of s.walls||[]){const r=WALL_REPAIRS.find(r=>r.id===w[0]);if(!r)continue;if(w[1])repairWall(r.id);else if(w[2]&&!r.breached){for(const i of r.tiles){map[i]=T.GROUND;BROKEN.delete(i);wallCache.delete(i)}r.breached=true}}
  if(s.breach&&s.breach[0]){const w=WEAK[s.breach[1]];if(w){BREACH.on=true;BREACH.pt=w;BREACH.at=w.inside;BREACH.clearT=s.breach[2]||0}}
  if(s.W){for(let i=0;i<3&&i<s.W.length;i++)W[i]=s.W[i]}
  let legacySafe=null;if(s.INV){INV.slots=Array.from({length:INV.slots.length},(_,i)=>{const x=s.INV.slots&&s.INV.slots[i];return x?{...x}:null});legacySafe=s.INV.safe&&s.INV.safe.k?{...s.INV.safe}:null}
  // Pass 5: older saves without durability on an item load at full condition; saved dur/maxDur stays per item.
  for(const w of W)if(w&&typeof w==='object'&&w.type==='melee'&&w.id!=='fists'){const m=MELEE[w.id];if(m&&isFinite(m.dur)){if(!Number.isFinite(w.maxDur)||w.maxDur<=0)w.maxDur=m.dur;if(!Number.isFinite(w.dur))w.dur=w.maxDur;w.dur=clamp(w.dur,0,w.maxDur)}}
  for(const it of INV.slots)if(it){if(isW(it.k)){const m=MELEE[it.k];if(m&&isFinite(m.dur)){if(!Number.isFinite(it.dur))it.dur=m.dur;it.dur=clamp(it.dur,0,m.dur)}}else if(isG(it.k)&&it.k!=='bow'&&(!it.dur||typeof it.dur!=='object'))it.dur={cond:100}}
  for(const k in s.P||{})P[k]=s.P[k];
  loadWays(s.ways);loadBars(s);
  if(P.hunger==null||!Number.isFinite(P.hunger))P.hunger=.12;if(P.thirst==null||!Number.isFinite(P.thirst))P.thirst=.15;if(P.cold==null||!Number.isFinite(P.cold))P.cold=0;if(P.sick==null||!Number.isFinite(P.sick))P.sick=0;if(P.dirty==null||!Number.isFinite(P.dirty))P.dirty=0;if(!Number.isFinite(P.st))P.st=STAM_CFG.max;else P.st=clamp(P.st,0,STAM_CFG.max);if(typeof P.tired!=='boolean')P.tired=P.st<=0;
  if(legacySafe){const left=invAdd(legacySafe.k,legacySafe.n||1,legacySafe.dur);if(left>0)items.push({x:P.x+R(-10,10),y:P.y+10,kind:legacySafe.k,n:left,dur:legacySafe.dur})}
  if(!s.P||s.P.water==null)invAdd('water',2);
  P.grabs=[];P.grabImm=0;P.action=null;P.dodge=null;P._sil=null;P.atk=null;P.combatState='Idle';P.blocking=false;P.shoveT=0;P.guard=0;P.blockT=0;P.blockHitA=0;P.cd=0;P.moving=false;P.grabMsgT=0;P.weakMsgT=0;P.moanT=0;P.shoveCd=0;P.swing=0;P.stDelay=0;
  P.lvl=null;if(s.lvlS>=0&&STAIRS[s.lvlS])P.lvl=STAIRS[s.lvlS].lvl||null;
  P.lx=P.x;P.ly=P.y;
  stash=s.stash|0;day=s.day|0;clock=s.clock;BANK_BAL=s.bank|0;
  if(s.tax)Object.assign(TAX,s.tax);else{TAX.levy=4;TAX.sales=.06;TAX.fee=.08;TAX.treasury=0;TAX.debt=0;TAX.collected=0;TAX.spent=0;TAX.wallFund=0;TAX.lastWeek=taxWeek();TAX.week=taxWeek()}
  invDirty=1;invSig='';dayFade=0;hitStop=0;shake=0;
  OUTLAWS.length=0;HUNTERS.length=0;BOUNTIES.length=0;BANDIT_GROUPS.length=0;
  if(s.bandit&&s.bandit.groups){
    for(const g of s.bandit.groups)BANDIT_GROUPS.push(g);
    for(const b of s.bandit.bounties||[])BOUNTIES.push(b);
    for(const h of s.bandit.hunters||[])HUNTERS.push({...h,path:[],repath:0});
    const q=s.bandit.seq||{};bgSeq=q.bg||1;bSeq=q.b||1;hunterSeq=q.h||1;oid=Math.max(9000,q.o||9000);
    lastBanditDay=s.bandit.lastDay!=null?s.bandit.lastDay:day;if(lastBanditDay>day)lastBanditDay=day;
    for(const g of BANDIT_GROUPS)if(g.spawned&&g.status==='active')spawnGroupMembers(g);
    if(BOUNTY.open)renderBounty();
  }else resetBanditSystem();
  hunterT=Math.min(hunterT||12,20);
  (useNewFolk(s.the_dead&&s.the_dead.county&&s.the_dead.county.folk),restoreNPCs(s));
  if(s.estate)restorePropertyEstate(s.estate);else initPropertyEstate(true);
  P.slept=s.slept||null;P.wounds=(s.wounds||[]).filter(w=>w&&WOUND[w.k]);P.wells=s.wells||{};{const l=s.life||{};P.journal=l.journal||[];P.notes=l.notes||[];P.seen=l.seen||{};P.leads=l.leads||[];P.trust=l.trust||{};P.owe=l.owe||{};P.fev=l.fev||null;P.trails=l.trails||{};P.radioOff=l.radioOff||[];atmoReset();P.doseT=s.P&&s.P.doseT!=null?s.P.doseT:null;clearPops();HAP.length=0;HAP.push(...(l.haps||[]));hapSeq=l.hapSeq||1;hapSeeded=l.hapSeeded||0;loadTraces(l.traces);folReset();LEADQ.length=0;LEADQ.push(...(l.leadq||[]));closeJournal()}loadLost(s.lost);loadChests(s.chests);loadTown(s.town);loadJobs(s.jobs);loadDead(s.the_dead);loadNight(s.night);loadWoke(s.woke);loadKnow(s.know);loadStand(s.stand);loadVell(s.vell);
  if(s.market){MARKET.list.length=0;for(const l of s.market.list||[])if(l.seller==='You')BANK_BAL+=l.n*l.price;else MARKET.list.push({...l});   /* an old save: what you had listed is paid for */MARKET.bought={...s.market.bought};MARKET.id=s.market.id||1;MARKET.day=s.market.day||0;MARKET.tick=s.market.tick||3;MARKET.wagon=s.market.wagon||0}
  BOUNTY.active=s.chase&&BOUNTIES.some(b=>b.id===s.chase.id&&(b.state==='ACCEPTED'||b.state==='ACTIVE'))?{...s.chase}:null;
  if(P.brandHot)P.brandHot+=now;
  if(typeof CIVIC!=='undefined'&&CIVIC)closeCivic();
  if(P.dead)respawn();
  clearPlayerSprites();
}
function showMainMenu(){const any=allSlots().some(x=>x.s),s=goodSlots().length>0;closeSaves();ttlEl.textContent=TTL0;ledeEl.textContent=LEDE0;goBtn.textContent='New game';contBtn.hidden=!s;saveBtn.hidden=true;menuBtn.hidden=true;saveAsBtn.hidden=true;noteEl.textContent=s?saveText():NOTE0;
  ov.hidden=true;cc.hidden=true;mainMenu.hidden=false;mmPanelWrap.hidden=true;mapOpen=false;mapEl.hidden=true;mapBtn.hidden=true;mmCont.disabled=!any;mmCont.setAttribute('aria-disabled',String(!any));mmCont.title=s?'Load a saved game.':'No saved game yet.';mmNote.textContent=s||!any?saveText():'Your saves are from an older version.';mmMuteBtn.textContent='Sound: '+(MUTED?'Off':'On');menuMusic.muted=MUTED;startMenuMusic()}
function warmView(){const wh=(P.lvl?MH:MH_W)*TS,ww=MW*TS,cx=clamp(P.x-LW/2,0,Math.max(0,ww-LW)),cy=clamp(P.y-24-LH/2,0,Math.max(0,wh-LH));for(let by=Math.max(0,Math.floor(cy/FCS));by<=Math.min(FCY-1,Math.floor((cy+LH)/FCS));by++)for(let bx=Math.max(0,Math.floor(cx/FCS));bx<=Math.min(FCX-1,Math.floor((cx+LW)/FCS));bx++){const ci=by*FCX+bx,ch=FCH[ci];if(!ch.g||ch.job)paintChunk(ci)}}
function loadSlot(n){const s=readSlot(n);if(!s||s.bad){mmNote.textContent='That save can\'t be loaded.';return}SLOT=n;try{applySave(s)}catch(e){console.error(e);SLOT=0;noteEl.textContent=mmNote.textContent='Could not load that saved game.';closeSaves();return}started=true;closeSaves();initAudio();warmView();resume()}
// Continue goes straight in when there is only one save, and shows the list otherwise
function continueGame(){const a=allSlots().filter(x=>x.s);if(a.length===1&&!a[0].s.bad)loadSlot(a[0].n);else if(a.length)openSaves('load')}
// New Game takes the first empty slot by itself. With none left, it asks which one to give up
function newGame(){mmNote.textContent='';const f=freeSlot();if(f){NEW_SLOT=f;openCreator()}else openSaves('new')}
const savesEl=document.getElementById('saves'),svList=document.getElementById('svList');let SV_MODE='load',SV_ASK=null;
// from the pause menu the list sits on the pause page itself; from the title screen it has its own
function openSaves(mode){SV_MODE=mode;SV_ASK=null;const here=mode==='save';(here?document.getElementById('psSave'):savesEl.querySelector('.scr')).appendChild(svList);savesEl.hidden=here;renderSaves();if(!here)document.getElementById('svClose').focus()}
function closeSaves(){savesEl.hidden=true;SV_ASK=null}
function renderSaves(){const M=SV_MODE;document.getElementById('svT').textContent={load:'Saved games',new:'New game',save:'Save to a slot'}[M];
  document.getElementById('svL').textContent={load:'Pick a game to continue.',new:'All five slots are full. Pick one to replace with your new game.',save:''}[M];
  const btn=(a,n,t,c)=>`<button data-sv="${a}" data-n="${n}"${c?' class="ghost"':''}>${t}</button>`;
  svList.innerHTML=allSlots().map(({n,s})=>{const good=s&&!s.bad,cur=started&&n===SLOT;
    const what=!s?'Empty':s.bad?'Can\'t be loaded':`Day ${s.day}, ${fmtClock(s.clock)}`,when=good?`$${((s.P&&s.P.cash)|0)+(s.bank|0)}, saved ${new Date(s.t).toLocaleString([],{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})}`:s?'Made in an older version of the game.':'';
    if(SV_ASK&&SV_ASK.n===n){const del=SV_ASK.a==='delete';return `<div class="svRow ask"><div><b>${del?'Delete':'Replace'} ${good?`your day ${s.day} game`:'this save'}?</b><small>It will be gone for good.</small></div>${btn('yes',n,del?'Delete it':'Replace it')}${btn('no',n,'Keep it',1)}</div>`}
    const acts=M==='load'?(good?btn('load',n,'Load'):'')+(s?btn('delete',n,'Delete',1):''):M==='new'?btn('replace',n,s?'Replace':'Start here'):cur?btn('save',n,'Save'):s?btn('replace',n,'Replace'):btn('save',n,'Save here');
    return `<div class="svRow${cur?' cur':''}"><div><b>Slot ${n}. ${what}${s&&s.P&&s.P.hardcore?', <span class="red">hardcore</span>':''}</b><small>${cur?'Playing now. ':''}${when}</small></div>${acts}</div>`}).join('')}
function savePick(n){if(SV_MODE==='new'){NEW_SLOT=n;closeSaves();openCreator();return}
  const ok=saveGame(n);if(ok)SLOT=n;closeSaves();renderSaves();noteEl.textContent=ok?`Game saved to slot ${n}.`:'Could not save (browser storage is full or blocked).'}
svList.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n=+b.dataset.n,a=b.dataset.sv;
  if(a==='load'){loadSlot(n);return}if(a==='save'){savePick(n);return}
  if(a==='delete'||a==='replace'){if(a==='replace'&&!readSlot(n)){savePick(n);return}SV_ASK={a,n};renderSaves();const y=svList.querySelector('[data-sv=no]');if(y)y.focus();return}
  if(a==='no'){SV_ASK=null;renderSaves();return}
  if(a==='yes'){const was=SV_ASK.a;SV_ASK=null;if(was==='delete'){try{localStorage.removeItem(slotKey(n))}catch(e){}renderSaves();if(!started){const g=allSlots().some(x=>x.s);mmCont.disabled=!g;mmCont.setAttribute('aria-disabled',String(!g));mmNote.textContent=saveText()}}else savePick(n)}});
document.getElementById('svClose').addEventListener('click',closeSaves);
contBtn.addEventListener('click',continueGame);
let mmPanelOpen=null;
function openMenuPanel(which){const set=which==='settings';mmPK.textContent='The Sallow';mmPT.textContent=set?'Settings':'Credits';mmSetBody.hidden=!set;mmCredBody.hidden=set;mmMuteBtn.textContent='Sound: '+(MUTED?'Off':'On');mmPanelWrap.hidden=false}
function closeMenuPanel(){if(mmPanelWrap.hidden)return;const back=mmPanelOpen==='settings'?mmSetBtn:mmCredBtn;mmPanelWrap.hidden=true;mmPanelOpen=null;if(!mainMenu.hidden)back.focus()}
mmCont.addEventListener('click',continueGame);
mmNewBtn.addEventListener('click',newGame);
mmSetBtn.addEventListener('click',()=>{mmPanelOpen='settings';openMenuPanel('settings');mmMuteBtn.focus()});
mmCredBtn.addEventListener('click',()=>{mmPanelOpen='credits';openMenuPanel('credits');mmCloseBtn.focus()});
mmQuitBtn.addEventListener('click',()=>{mmNote.textContent='Close this tab or window to quit.';try{window.close()}catch(e){}});
mmCloseBtn.addEventListener('click',closeMenuPanel);
mmPanelWrap.addEventListener('mousedown',e=>{if(e.target===mmPanelWrap)closeMenuPanel()});
mmMuteBtn.addEventListener('click',()=>{if(!AC)initAudio();if(AC)toggleMute();else MUTED=!MUTED;mmMuteBtn.textContent='Sound: '+(MUTED?'Off':'On');syncMenuMusic()});
const saveAsBtn=document.getElementById('btnSaveAs');saveAsBtn.addEventListener('click',()=>openSaves('save'));
saveBtn.addEventListener('click',()=>{noteEl.textContent=saveGame()?`Game saved to slot ${SLOT}.`:'Could not save (browser storage is full or blocked).'});
menuBtn.addEventListener('click',()=>{if(started)saveGame();location.reload()});
ccBack.addEventListener('click',()=>{cc.hidden=true;showMainMenu()});

