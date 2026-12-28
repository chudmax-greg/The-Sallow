// ---------- work on the board: nine kinds of job. You do the work, then you turn it in. Other people take work too, and some of them do not come back ----------
const JOBS=[];let jobSeq=1;
const JOB={active:null,note:'',fill:20};
const JOB_KINDS=['escort','nest','missing','scrap','watch','thief','body','scout','supply'];
const SITE_NAME={mill:'the mill',barn:'the Red Barn',hill:'Hollow Hill',creek:'Salt Creek bridge',well:'the Dry Well',ridge:'Ridgeback',chapel:'the ruined chapel',turnpike:'the turnpike',elevator:'the grain elevator',depot:'the old depot'};
const siteName=k=>SITE_NAME[k]||k;
function pickSite(){const ks=Object.keys(SITES).filter(k=>SITES[k]);return ks.length?ks[(Math.random()*ks.length)|0]:null}
// one job is about one week's rent and a little over. Carrying tins pays for the tins, so it is left alone
const JOB_SCALE=.4,jobPay=(base,risk)=>Math.round(base*(base>=130?1:JOB_SCALE)*(1+risk*.3)/5)*5;
// long enough to walk there and back twice
const jobTime=s=>Math.round(900+(s?Math.hypot(s.x-B_AT.x,s.y-B_AT.y)/145*3:0));
function jobBody(name,look,x,y){return{x,y,name,look,id:7000+jobSeq,kind:'ground',meth:'shot',until:now+1e9,dir:1}}
const ERRANDS=['wants to see if the old place is still standing','left something buried there','says it will only take a minute','promised somebody they would go'];
function makeJob(kind){const id=jobSeq++,st=()=>{const s=pickSite();return s?{key:s,site:SITES[s],t:jobTime(SITES[s])}:null};
  if(kind==='escort'){const n=G.find(x=>!x.guard&&x.role!=='mayor'&&x.role!=='doctor'&&!x.dead&&!x.escort&&!x.settlement&&!x.away&&!x.lostId&&!ailHome(x)&&!jobHolds(x));const s=st();if(!n||!s)return null;
    return{id,kind,...s,title:`Walk ${n.first} to ${siteName(s.key)} and back`,who:n.name,npc:n,pay:jobPay(75,1),risk:1,desc:`${n.first} ${pick(ERRANDS)}. Stay close, wait, and bring them home.`}}
  if(kind==='nest'){const s=st();if(!s)return null;return{id,kind,...s,title:`Clear the dead at ${siteName(s.key)}`,pay:jobPay(75,2),risk:2,left:R(5,8),desc:'Put down every one of them. Somebody will go and look.'}}
  if(kind==='missing'){const s=st();if(!s)return null;const f=Math.random()<.5,[first,last]=freshName(),kin=pickKin();if(!kin)return null;
    return{id,kind,...s,title:`Find ${first} ${last}`,who:`${first} ${last}`,first,last,sex:f?'f':'m',kin:kin.name,pay:jobPay(85,2),risk:2,desc:`${first} went out to ${siteName(s.key)} and did not come back. ${kin.name} put up the notice.`}}
  if(kind==='scrap')return{id,kind,title:'Haul 20 scrap to the stash',pay:jobPay(45,1),risk:1,t:1800,base:stash,desc:'Put 20 scrap in the stash for the north wall.'};
  if(kind==='watch')return{id,kind,title:'Night watch at the board',pay:jobPay(50,1),risk:1,t:0,post:{x:B_AT.x,y:B_AT.y+20},near:0,desc:'Hold the board through the night. Trouble may come, and the dead may come through the east gate. $5 a body.'};
  if(kind==='thief'){const v=VAGRANTS.find(x=>!x.wanted);if(!v)return null;
    return{id,kind,title:`Cage the thief`,who:v.name,pay:jobPay(75,2),risk:2,t:900,desc:`${v.first} took from a stall. Get them in the cage.`}}
  if(kind==='body'){const s=st();if(!s)return null;return{id,kind,...s,title:`Put a name to the body at ${siteName(s.key)}`,pay:jobPay(45,1),risk:1,desc:'Somebody is lying out there. Cover them, and bring back whatever says who they were. Town Hall keeps the list.'}}
  if(kind==='scout'){const s=st();if(!s)return null;return{id,kind,...s,title:`Scout ${siteName(s.key)}`,pay:jobPay(40,1),risk:1,stage:1,desc:'Go and look the place over properly, then report at the board.'}}
  if(kind==='supply'){const s=st();if(!s)return null;return{id,kind,...s,title:`Carry 3 tins to ${siteName(s.key)}`,item:'food',need:3,pay:jobPay(130,1),risk:1,desc:'Leave three tins of food there for whoever is coming through. Bring your own tins.'}}
  return null}
const jobHolds=n=>JOBS.some(j=>j&&(j.npc===n||j.taker&&j.taker.name===n.name));
function fillJobs(){if(NIGHT&&nHr()<30)return;   /* the one night: only what is already up */
  const ti=JOBS.findIndex(j=>j&&j.kind==='thief');if(ti>=0&&JOBS[ti]!==JOB.active&&!VAGRANTS.some(v=>v.name===JOBS[ti].who))JOBS[ti]=null; // the thief has left or been caught
  for(let i=0;i<JOB_KINDS.length;i++)if(!JOBS[i]){const j=makeJob(JOB_KINDS[i]);if(j)JOBS[i]=j}}
const dropJob=a=>{const i=JOBS.indexOf(a);if(i>=0)JOBS[i]=null;if(JOB.active===a)JOB.active=null;if(BOUNTY.open)renderBounty()};
const turnsIn=a=>a.kind==='body'||a.kind==='missing'&&a.found==='dead'?'hall':'board';
// the work itself is finished. Nobody pays until you come back and say so
function workDone(a,line){if(a.ready)return;a.ready=1;a.t=1e9;sfx('loot');const at=turnsIn(a)==='hall'?'Hand it in at Town Hall or the Land Office.':'Turn it in at the board.';msg(`${line} ${at}`);jot(`${line}`);if(a.kind==='watch')payJob(a)}
// one panel for every kind of pay: what it came to, what the town took, and that it is in the bank
function paySummary(title,rows,gross,after){const p=countyPay(gross);popup(title,'<div class="pays">'+rows.map(([l,v])=>`<span>${l}</span><b>$${v}</b>`).join('')+(p.fee?`<span>Wall fund</span><b>−$${p.fee}</b>`:'')+(p.debtPaid?`<span>Off your levy debt</span><b>−$${p.debtPaid}</b>`:'')+`<span class="tot">In your bank account</span><b class="tot">$${p.net}</b></div>`+(after?`<p>${after}</p>`:'')+`<p><small>Bank balance $${Math.round(BANK_BAL)}.</small></p>`);sfx('coins');return p}
const DONE_LINE={escort:a=>`${a.who} got home in one piece.`,nest:a=>`${cap1(siteName(a.key))} is quiet. For now.`,scrap:()=>'Twenty scrap closer to a wall that keeps the rain out.',watch:()=>'The board was still standing at dawn. So were you.',thief:a=>`${a.who} is in the cage.`,body:()=>'One more name off the list of people nobody is sure about.',scout:a=>`The watch knows what ${siteName(a.key)} looks like now.`,supply:()=>'Somebody will eat because of it.',missing:a=>a.found==='dead'?`${a.who} is accounted for. ${a.kin} still has to be told how.`:`${a.who} is home.`};
const cap1=t=>t.charAt(0).toUpperCase()+t.slice(1);
function payJob(a){const rows=[['The notice',a.pay]];let pay=a.pay;if(a.kind==='watch'&&WATCH.kills>0){const b=WATCH.kills*5;pay+=b;rows.push([`${WATCH.kills} of the dead`,b])}if(a.kind==='watch')closeWatch();
  const p=paySummary(a.title,rows,pay,DONE_LINE[a.kind](a));playerRep(2,B_AT.x,B_AT.y,'Player finished a job for the board.');jot(`Paid for a job: ${a.title.charAt(0).toLowerCase()+a.title.slice(1)}. $${p.net} in the bank.`);
  if(!P.firstGun){P.firstGun=1;const has=W.some(w=>w.owned&&w.type==='gun');   // the first job you finish for the board: the watch hands you its spare revolver
    const k='rev',st={...freshGunState({id:k}),cond:58,loaded:6};if(!has&&invAdd(k,1,st)!==0)items.push({x:P.x,y:P.y+10,kind:k,dur:st});P.rounds=(P.rounds||0)+6;
    popup('The watch\'s spare',has?'The watch captain pushes a box of cartridges across the board. "You\'ve got your own iron. Have some rounds for it."':'The watch captain sets a patched revolver on the board, six in the cylinder and six more in a paper twist. "It pulls left and it\'s seen better years. Better than a knife out there." It is in your pack, or at your feet if the pack is full.')}
  if(a.npc)a.npc.escort=0;dropJob(a);if(started)saveGame()}
function doneJob(){const a=JOB.active;if(a)workDone(a,'Done.')}
function failJob(why){const a=JOB.active;if(!a)return;msg(`Job failed: ${a.title}. ${why}`);jot(`Failed a job: ${a.title.charAt(0).toLowerCase()+a.title.slice(1)}. ${why}`);if(a.kind==='watch')closeWatch();
  if(a.npc)a.npc.escort=0;if(a.body){const bi=BODIES.indexOf(a.body);if(bi>=0)BODIES.splice(bi,1)}dropJob(a)}
function takeJob(j){if(!j||JOB.active||j.taker)return;JOB.active=j;
  if(j.kind==='scrap')j.base=stash;
  if(j.kind==='watch'){WATCH.kills=0;WATCH.horde=null;WATCH.event=null;WATCH.fired=0;WCH.hidden=true}
  if(j.kind==='missing'&&!j.lid)j.lid=loseStranger(j).id;
  if(j.kind==='body'&&!j.body){const sx=Math.random()<.4?'f':'m',p=openNear(j.site.x,j.site.y,110);j.body=jobBody('a dead man',npcLook(sx,{pack:0}),p.x,p.y);BODIES.push(j.body)}
  if(j.kind==='thief'){const v=VAGRANTS.find(x=>x.name===j.who);if(v)v.thief=1}
  const L=lostById(j.lostId);msg(`Job taken: ${j.title}.${j.site?' It is marked on your map.':''}${L&&!L.out?` If you can, find out what happened to ${L.name}.`:''}`);jot(`Took a job: ${j.title.charAt(0).toLowerCase()+j.title.slice(1)}.`);sfx('loot');if(j.night&&P.keep.some(k=>k.lid===j.lid)){j.found='dead';workDone(j,`You already know where ${j.first} is.`)}renderBounty()}
// what there is to do at the spot, if anything
function jobPrompt(){const a=JOB.active;if(!a||a.ready||P.lvl)return null;
  if(a.kind==='scout'&&a.stage===1)return{x:a.site.x,y:a.site.y,lim:100,label:'Look the place over',dur:5,act:'Looking',go:()=>{a.stage=2;const z=Z.filter(z=>!z.dormant&&Math.hypot(z.x-a.site.x,z.y-a.site.y)<700).length;workDone(a,`You have seen ${siteName(a.key)}. ${z>6?'It is thick with them.':z>2?`You counted ${z} of the dead.`:'It is quieter than you expected.'}`)}};
  if(a.kind==='supply'){const h=invCount(a.item)>=a.need;return{x:a.site.x,y:a.site.y,lim:100,label:h?`Leave ${a.need} tins here`:`You need ${a.need} tins of food to leave here`,dur:2.5,act:'Leaving the tins',go:h?()=>{if(invCount(a.item)<a.need)return;invRemove(a.item,a.need);workDone(a,'You leave the tins under a board where the rats will not get them.')}:null}}
  if(a.kind==='body'&&a.body)return{x:a.body.x,y:a.body.y,lim:60,label:'Cover the body',dur:4,act:'Covering the body',go:()=>{const i=BODIES.indexOf(a.body);if(i>=0)BODIES.splice(i,1);a.body=null;a.what=pick(KEEPS);workDone(a,`You cover them as well as you can, and take ${a.what}.`)}};
  return null}
function updJobs(dt){JOB.fill-=dt;if(JOB.fill<=0){JOB.fill=200;fillJobs()}
  const a=JOB.active;if(!a||a.ready)return;const dP=(x,y)=>Math.hypot(P.x-x,P.y-y);
  if(a.kind==='watch'){const near=dP(a.post.x,a.post.y)<130;if(near){a.near+=dt;a.away=0}else a.away=(a.away||0)+dt;
    if(a.away>120){failJob('You left the board.');return}
    a.seen=(a.seen||0)+dt;if(a.seen>1500){failJob('Dawn came and went.');return}
    updWatch(a,dt,near);
    if(a.near>=180&&!(WATCH.horde&&Z.some(z=>z.horde))){workDone(a,'The night is over.');return}return}
  a.t-=dt;if(a.t<=0){failJob('Time ran out.');return}
  if(a.kind==='escort'){const n=a.npc;if(!n||n.dead||!G.includes(n)){failJob(`${a.who} is dead.`);return}
    n.escort=now+2;const there=Math.hypot(n.x-a.site.x,n.y-a.site.y)<150;
    if(!a.stage){if(there&&dP(a.site.x,a.site.y)<260){a.stage=1;a.wait=R(18,30);bubble(n,'This is it. Give me a minute.');msg(`${n.first} needs a little time here. Keep the dead off.`);makeNoise(n.x,n.y,320,false)}}
    else if(a.stage===1){if(dP(n.x,n.y)<420)a.wait-=dt;if(a.wait<=0){a.stage=2;bubble(n,pick(['That\'s done. Take me home.','It wasn\'t here. Let\'s go.','I shouldn\'t have come. Let\'s go.']));msg(`${n.first} is ready to go home.`)}return}
    else if(inOutpost(n)){n.escort=0;n.needPath=true;n.opinion=clamp((n.opinion||0)+10,-100,100);workDone(a,`${n.first} is home.`);return}
    if(Math.hypot(n.x-P.x,n.y-P.y)>70)walkTo(n,P.x,P.y,P.x&&dP(n.x,n.y)>260?170:118,dt);return}
  if(a.kind==='nest'){const d=dP(a.site.x,a.site.y),here=Z.filter(z=>z.nest===a.id);if(a.left==null)a.left=6;
    if(!a.woke&&d<1050&&!P.lvl){a.woke=1;for(let i=0,k=0;k<a.left&&i<120;i++){const x=a.site.x+R(-260,260),y=a.site.y+R(-260,260);if(!zSpotOk(x/TS|0,y/TS|0)||dP(x,y)<440&&i<90)continue;const z=newZombie(x,y);z.nest=a.id;k++}return}
    if(a.woke&&d<1500){a.left=here.length;if(!here.length)workDone(a,`Nothing is moving at ${siteName(a.key)}.`)}else if(a.woke&&d>2000&&!here.length&&a.left>0)a.woke=0;return}
  if(a.kind==='scrap'){if(stash-a.base>=20)workDone(a,'That is twenty.');return}
  if(a.kind==='thief'){if(PRISONER&&PRISONER.name===a.who){workDone(a,`${a.who} is in the cage.`);return}
    if(!VAGRANTS.some(v=>v.name===a.who)){failJob('The thief is gone.');return}return}}
// ---------- other people take work off the board ----------
const FREE_HANDS=['resident','labourer','scav'],NPC_CAN=['nest','missing','scrap','body','scout','supply'];
const triesText=j=>!j.tries?'':j.tries===1?'One has tried. ':j.tries===2?'Two have tried. ':`${cap1(['','','','three','four','five','six'][j.tries]||String(j.tries))} have tried. `;
// nobody managed it, so it goes back up for more
function raisePay(j){j.pay0=j.pay0||j.pay;j.pay=Math.min(j.pay0*2,Math.round(j.pay*1.25/5)*5);j.tries=(j.tries||0)+1}
function npcTakesJob(){const free=G.filter(n=>!n.dead&&!n.settlement&&FREE_HANDS.includes(n.role)&&!n.away&&!n.lostId&&!n.following&&!n.escort&&!jobHolds(n)&&inOutpost(n)&&n.hp>npcCap(n)*.7&&!npcOpen(n)&&npcFev(n)<.25),open=JOBS.filter(j=>j&&j!==JOB.active&&!j.taker&&!j.night&&NPC_CAN.includes(j.kind)&&!(j.tries>=3&&Math.random()<.6));
  if(!free.length||!open.length)return null;const n=pick(free),brave=n.soul?n.soul.courage:.5,j=pick(open.filter(j=>j.risk<2||brave>.42||j.pay>150));if(!j)return null;return sendOnJob(n,j)}
function sendOnJob(n,j){const s=j.site||{x:n.x,y:n.y},hrs=j.kind==='scrap'?R(3,6):4+Math.hypot(s.x-B_AT.x,s.y-B_AT.y)/TS/120+R(1,5);j.taker={name:n.name,back:worldHr()+hrs};n.inv=n.inv||{};n.inv.water=Math.max(2,n.inv.water||0);
  if(j.site){n.away={job:j.id,ph:'out',back:j.taker.back};n.path=[];n.talkT=0}witness(B_AT.x,B_AT.y,`${n.name} takes a notice off the board: ${j.title.charAt(0).toLowerCase()+j.title.slice(1)}.`,320);if(BOUNTY.open)renderBounty();return j}
// walking out, being there, and the way home. Out of your sight it is only a clock
function awayStep(n,dt){const w=n.away,j=JOBS.find(j=>j&&j.id===w.job);if(!j||!j.site){comeHome(n);return}
  if(w.ph==='out'){const gx=GATES[0].x,gy=GATES[0].y-70;if(nearYou(n.x,n.y,900)&&inOutpost(n)){walkTo(n,gx,gy,66,dt);return}if(nearYou(n.x,n.y,900)&&!P.dead){walkTo(n,n.x+(j.site.x>n.x?300:-300),n.y-260,66,dt);return}
    if(nearYou(j.site.x,j.site.y,900))return;const p=openNear(j.site.x,j.site.y,150);n.x=n.lx=p.x;n.y=n.ly=p.y;n.path=[];w.ph='at'}}
function comeHome(n){n.away=null;n.lostId=0;n.following=0;n.escort=0;n.x=n.lx=n.home.x;n.y=n.ly=n.home.y;n.path=[];n.act=null;n.needPath=true}
const jobOdds=(n,j)=>clamp(.9-j.risk*.14+(GUNS[n.gun]?.1:0)+((n.soul?n.soul.courage:.5)-.5)*.2-(j.tries||0)*.04,.3,.93);
function npcJobEnds(j){const t=j.taker,n=G.find(g=>g.name===t.name);j.taker=null;const low=j.title.charAt(0).toLowerCase()+j.title.slice(1);
  if(!n){raisePay(j);addNews(`${t.name} never finished that job. The notice is back up, and it pays more.`,`${t.name} took the money and ran.`,null,B_AT.x,B_AT.y,500);return'gone'}
  if(Math.random()<jobOdds(n,j)){const p=Math.round(j.pay*(1-TAX.fee));n.cash=(n.cash||0)+p;TAX.treasury+=j.pay-p;TAX.collected+=j.pay-p;if(j.kind==='scrap')stash+=20;if(n.away)comeHome(n);addNews(`${n.name} finished a job for the board and got paid for it.`,`${n.name} says the job is done. Nobody went to look.`,null,B_AT.x,B_AT.y,500);JOBS[JOBS.indexOf(j)]=null;return'done'}
  raisePay(j);if(j.kind==='scrap'||Math.random()<.38){if(n.away){comeHome(n);woundNPC(n,Math.random()<.3?'ribs':'cut');n.hp*=.7}addNews(`${n.name} gave up on a job and came home with nothing.`,`${n.name} never even went. Sat behind the barn all day.`,null,B_AT.x,B_AT.y,500);return'hurt'}
  // did not come back. Whoever takes the notice next can look for them
  j.lostId=loseWorker(n,j).id;addNews(`${n.name} went out on a job and has not come back.`,`${n.name} has run off, and good riddance.`,null,B_AT.x,B_AT.y,700);return'lost'}
function jobHour(){const t=worldHr();for(const j of JOBS)if(j&&j.taker){const n=G.find(g=>g.name===j.taker.name);if(!n||t>=j.taker.back&&!(n&&n.away&&nearYou(n.x,n.y,1000)))npcJobEnds(j)}
  if(clock>=7&&clock<17&&Math.random()<.17)npcTakesJob();lostHour()}
