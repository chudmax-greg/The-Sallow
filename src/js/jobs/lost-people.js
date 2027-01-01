// ---------- people who did not come back: hurt, dead, or up and walking again ----------
// LOST is every one of them. Anybody still alive is also a real person in G. 'out' is how it ended: home, dead, left, shot
const LOST=[];let lostSeq=1;P.keep=[];P.tell=[];P.follow=null;
const lostById=id=>id?LOST.find(l=>l.id===id):null;
const KEEPS=['a silver watch','a wedding ring on a string','a tin whistle','a pair of spectacles','a pocket Bible','a harmonica','a house key','a folded photograph','a child\'s mitten','a good pocketknife with initials on it'];
const TROUBLES=['cut','cut','ribs','scared','bite','bite'];
function pickKin(){const L=G.filter(n=>!n.dead&&!n.settlement&&!n.guard&&!n.scav&&!n.away&&!n.lostId);return L.length?pick(L):null}
const kinOf=n=>{const k=Object.entries(n.rel||{}).filter(([nm,r])=>r.trust>.1&&G.some(g=>g.name===nm&&!g.settlement)).sort((a,b)=>b[1].trust-a[1].trust)[0];const f=k?k[0]:(pickKin()||{}).name;return f===n.name?null:f||null};
function addLost(o){const l={id:lostSeq++,born:worldHr(),what:pick(KEEPS),out:null,met:0,...o};LOST.push(l);return l}
function putLost(n,l){n.lostId=l.id;n.away=null;n.escort=0;n.x=n.lx=l.x;n.y=n.ly=l.y;n.path=[];n.talkT=0;if(l.trouble!=='scared'){n.wounds=[];n.fev=null;woundNPC(n,l.trouble);if(l.trouble==='bite'&&n.fev)n.fev.h=R(2,7)}n.hp=Math.min(n.hp,npcCap(n)*.7);n.hunger=.7;n.thirst=.4}
// somebody from a notice, who you have not met before
function loseStranger(j){const p=openNear(j.site.x,j.site.y,190),r=Math.random(),state=r<.54?'hurt':r<.8?'dead':'risen',look=npcLook(j.sex,{pack:1}),l=addLost({name:j.who,first:j.first,look,x:p.x,y:p.y,state,src:'missing',job:j.id,kin:j.kin,trouble:pick(TROUBLES)});
  if(state==='hurt'){const n=joinTown({first:j.first,last:j.last,sex:j.sex,look,x:p.x,y:p.y},'resident','Townsfolk');l.npc=n.name;putLost(n,l)}return l}
// somebody from town who took a job
function loseWorker(n,j){const p=openNear(j.site.x,j.site.y,190),r=Math.random(),state=r<.45?'hurt':r<.74?'dead':'risen',l=addLost({name:n.name,first:n.first,look:n.look,x:p.x,y:p.y,state,src:'worker',risk:j.risk,kin:kinOf(n),trouble:pick(TROUBLES)});
  if(state==='hurt'){l.npc=n.name;putLost(n,l)}else removeQuiet(n);return l}
// a bounty hunter who went up against a camp and lost
function loseHunter(h,g){const p=banditOpenNear(g.x,g.y,330)||{x:g.x+200,y:g.y},r=Math.random(),state=r<.4?'hurt':r<.75?'dead':'risen',[first,...last]=h.name.split(' '),l=addLost({name:h.name,first,look:h.look,x:p.x,y:p.y,state,src:'hunter',risk:g.risk,kin:null,trouble:pick(['cut','cut','ribs'])});
  if(state==='hurt'){const n=joinTown({first,last:last.join(' '),sex:h.look.sex||'m',look:h.look,x:p.x,y:p.y},'resident','Bounty hunter');n.gun=h.gun;l.npc=n.name;putLost(n,l)}return l}
function removeQuiet(n){const i=G.indexOf(n);if(i>=0)G.splice(i,1);n.dead=true;DEAD_NPCS[n.name]=day;if(TRADE&&TRADE.n===n)closeTrade()}
// ---------- finding them ----------
const TROUBLE_LINE={cut:n=>`${n.first} has both hands pressed to a bad cut, and has for a while.`,ribs:n=>`${n.first} is on the ground and cannot take a full breath.`,scared:n=>`${n.first} has not moved from this spot in two days. There is nothing wrong you can see, except for that.`,bite:n=>`${n.first} gets up as soon as you come close. "I'm fine. I got turned around, that's all. Can we go?"`};
function meetLost(n,l){l.met=1;const open=npcOpen(n,'cut')||npcOpen(n,'ribs'),B=[];
  if(open&&P.bandages>0)B.push(['Bandage them, then walk together',()=>{helpNPC(n,'bandages');followYou(n,l)}]);B.push(['Walk with me',()=>followYou(n,l)]);B.push(['Leave them here',()=>leaveLost(n,l)]);popup(n.name,TROUBLE_LINE[l.trouble](n),B)}
function followYou(n,l){if(P.follow&&P.follow!==n.name){msg('You already have somebody to look after.');return}n.lostId=0;n.following=l.id;P.follow=n.name;l.wait=0;bubble(n,pick(['Thank you. Stay close.','I can walk. Slow, but I can walk.','Don\'t go too fast.']));jot(`Found ${n.name}. Bringing them home.`)}
function leaveLost(n,l){l.left=1;l.at=worldHr()+R(8,28);n.following=0;n.escort=0;n.lostId=l.id;if(P.follow===n.name)P.follow=null;l.x=n.x;l.y=n.y;n.opinion=-60;bubble(n,pick(['You can\'t. You can\'t just go.','Wait. Please. Wait.']));jot(`Left ${n.name} out there.`);const a=JOB.active;if(a&&a.lid===l.id)failJob(`You left ${n.first} out there.`)}
const followNPC=()=>P.follow?G.find(n=>n.name===P.follow):null;
function updFollow(dt){const n=followNPC();if(!P.follow)return;if(!n){P.follow=null;return}const l=lostById(n.following);if(!l){P.follow=null;n.following=0;return}n.escort=now+2;tickAil(n,dt);if(n.dead)return;if(P.dead)return;
  const d=Math.hypot(n.x-P.x,n.y-P.y);if(d>2600&&!P.lvl){l.wait=1}
  if(!l.wait&&d>62&&!P.lvl)walkTo(n,P.x,P.y,(d>240?165:112)*ailSlow(n),dt);
  if(!l.hint&&npcOpen(n,'bite')){l.ht=(l.ht||0)+dt;if(l.ht>22&&d<160){l.hint=1;msg(`${n.first} is keeping one arm tight against their side. They have not said why.`)}}
  if(inOutpost(n)||l.src==='road'&&SETTLEMENTS.some(s=>livingAt(s.name).length&&Math.hypot(s.cx-n.x,s.cy-n.y)<s.threatR*.8))lostHome(n,l)}
function lostHome(n,l){P.follow=null;n.following=0;n.escort=0;n.lostId=0;n.needPath=true;l.out='home';n.opinion=clamp(Math.max(0,n.opinion||0)+30,-100,100);remember(n,'player','Player found me out there and brought me home.');deed('home',{t:n.name,by:[n],x:n.x,y:n.y,text:`That one from Pine Street went out and brought ${n.first} home.`});const bit=npcOpen(n,'bite')||npcFev(n)>.1;
  addNews(`${n.name} is home. Somebody went out and found them.`,`${n.name} came back, but they don't seem right.`,null,n.x,n.y,700);jot(`${n.name} is home.${bit?' Nobody else knows about the bite.':''}`);const k=l.kin&&G.find(g=>g.name===l.kin);if(k){k.opinion=clamp((k.opinion||0)+18,-100,100);remember(k,'player',`Player brought ${l.first} home.`)}
  const a=JOB.active;if(a&&a.lid===l.id){a.found='alive';workDone(a,`${l.name} is home.`);return}
  if(l.src==='road'){const r=Math.round(R(12,30)*(1+dangerAt(l.x/TS,l.y/TS)));P.cash+=r;sfx('coins');if(G.filter(g=>!g.settlement).length>TOWN_CAP||!inOutpost(n))n.leaving=1;popup(n.name,`"I thought nobody was coming." ${n.first} presses $${r} into your hand, and will not take it back.`);return}
  paySummary(`${l.name} is home`,[['For bringing them back',30+(l.risk||1)*12]],30+(l.risk||1)*12,`"I heard you walking and I thought you were one of them," ${l.first} says. "I nearly didn't call out."`)}
// a body with something on it that says who it was
function searchLost(l){l.out=l.out||'dead';l.state='taken';P.keep.push({who:l.name,first:l.first,what:l.what,lid:l.id,was:l.was||'dead',kin:l.kin,src:l.src,risk:l.risk||1});const a=JOB.active;jot(`Found ${l.name}. Took ${l.what}, so somebody will know.`);
  if(a&&a.lid===l.id){a.found='dead';workDone(a,`It is ${l.first}. You take ${l.what}.`)}else msg(`It is ${l.name}. You take ${l.what}. Town Hall will want to know.`)}
// killed while you were bringing them back, or on their own out there
function lostDied(n){const l=lostById(n.following||n.lostId);if(!l)return false;if(P.follow===n.name)P.follow=null;l.state='dead';l.npc=null;l.x=n.x;l.y=n.y;l.was=l.met?'withyou':'dead';l.look=n.look;if(l.met)msg(`${n.first} is gone.`);jot(`${n.name} died out there.`);return true}
function handIn(k){const i=P.keep.indexOf(k);if(i<0||nightAsks(k))return;P.keep.splice(i,1);DEAD_NPCS[k.who]=DEAD_NPCS[k.who]||day;addNews(`${k.who} is dead. Somebody brought back ${k.what}.`,`They only found ${k.what}. That proves nothing.`,null,B_AT.x,B_AT.y,700);const kn0=k.kin&&G.find(g=>g.name===k.kin&&!g.dead);if(kn0)P.tell.push({who:k.who,first:k.first,kin:k.kin,was:k.was,day});
  const a=JOB.active,end=kn0?` Somebody ought to tell ${k.kin} how it happened.`:'';if(a&&a.kind==='missing'&&a.lid===k.lid){payJob(a);return}const g=k.src==='night'?NIGHT_CFG.word:20+k.risk*8;paySummary(`${k.who}, accounted for`,[['For bringing word',g]],g,`The name goes in the book.${end}`)}
function hallButtons(n){if(n.role!=='registrar'&&n.role!=='mayor'&&n.role!=='hallkeeper')return'';let b='';P.keep.forEach((k,i)=>b+=`<button data-keep="${i}">Hand in ${k.first}'s things</button>`);const a=JOB.active;if(a&&a.ready&&a.kind==='body')b+='<button data-keep="job">Hand in what you found on the body</button>';return b}
// ---------- telling the family ----------
function tellButtons(n){return P.tell.map((t,i)=>t.kin===n.name?`<button data-tell="${i}">Tell them about ${t.first}</button>`:'').join('')}
const TRUTH={dead:t=>`You tell it the way you found it. ${t.first} was alone, and it was a while ago.`,risen:t=>`You say ${t.first} had got up again. You say you put a stop to it.`,withyou:t=>`You say you had ${t.first} with you, and you were not quick enough.`,shot:t=>`You say the watch did it at the gate, and that you were the one who handed ${t.first} over.`};
function tellKin(n,i){const t=P.tell[i];if(!t)return;const end=(d,say,lie)=>{P.tell.splice(P.tell.indexOf(t),1);n.opinion=clamp((n.opinion||0)+d,-100,100);remember(n,'player',lie?`Player told me ${t.first} did not suffer.`:`Player told me the truth about ${t.first}.`);if(lie&&t.was!=='dead'){n.lie={first:t.first,at:worldHr()+R(40,150)}}popup(n.name,say);jot(lie?`Told ${n.first} that ${t.first} went quick.`:`Told ${n.first} the truth about ${t.first}.`)};
  closeTrade();popup(n.name,`"You were there. You saw ${t.first}. How was it?"`,[['Tell the truth',()=>end(t.was==='shot'?-25:t.was==='risen'?4:9,`${TRUTH[t.was](t)} ${n.first} is quiet for a long time. "Thank you for not dressing it up."`,0)],['Say it was quick',()=>end(12,`"In their sleep, then. Near enough." ${n.first} nods, and keeps nodding. "That's something. That's something."`,1)]])}
// ---------- the watch at the gate ----------
function companionAtGate(){const n=followNPC();if(!n||!npcOpen(n,'bite')||inOutpost(n)||P.lvl)return null;for(const g of GATES){if(!g.posts.length||Math.hypot(n.x-g.x,n.y-g.y)>200||Math.hypot(P.x-g.x,P.y-g.y)>230)continue;const who=G.find(q=>q.guard&&!q.dead&&g.posts.includes(q.postIdx)&&Math.hypot(q.x-g.x,q.y-g.y)<150);if(who)return{g,who,n}}return null}
function gateStops(c){const l=lostById(c.n.following);if(!l||l.askT>now)return;l.askT=now+14;const n=c.n,B=[];if(P.bandages>0)B.push(['Bandage it. Say it was wire',()=>{helpNPC(n,'bandages');bubble(c.who,'Wire. Right. Get them inside.')}]);B.push(['Hand them to the watch',()=>handOver(n,l,c.who)]);B.push(['Step back',()=>{}]);popup(c.who.name,`"That one's bit. Look at the sleeve. They don't come in."`,B)}
function handOver(n,l,who){P.follow=null;n.following=0;n.escort=0;const a=JOB.active,mine=a&&a.lid===l.id;if(Math.random()<.62){for(const w of n.wounds||[])if(w.k==='bite'){w.on=1;w.h*=.5}if(n.fev){n.fev.doc=1;n.fev.peak-=.14}n.lostId=0;comeHome(n);n.opinion=-25;remember(n,'player','Player handed me to the watch at the gate.');l.out='home';popup(who.name,`They walk ${n.first} to the doctor with a rifle at their back. ${n.first} does not look at you.`);jot(`Handed ${n.name} to the watch. They let them live.`);if(mine){a.found='alive';workDone(a,`${l.name} is home.`)}}
  else{removeQuiet(n);sfx('rifle',.8,n.x,n.y);l.out='shot';l.state='taken';l.was='shot';P.keep.push({who:l.name,first:l.first,what:l.what,lid:l.id,was:'shot',kin:l.kin,src:l.src,risk:l.risk||1});popup(who.name,`They take ${n.first} round behind the wall. You hear one shot. ${who.first} comes back and gives you ${l.what}. "Somebody will want that."`);jot(`Handed ${n.name} to the watch. They did not let them live.`);if(mine){a.found='dead';workDone(a,`You have ${l.what}.`)}}}
// ---------- time passes for them too ----------
function lostHour(){const t=worldHr();for(let i=LOST.length-1;i>=0;i--){const l=LOST[i],n=l.npc&&G.find(g=>g.name===l.npc);
    if(n&&n.lostId===l.id){const due=l.left?l.at:l.born+(l.dead||90);if(t<due||nearYou(n.x,n.y,1200))continue;
      if(Math.random()<(l.left?.42:.3)){comeHome(n);l.out='home';if(l.left){n.opinion=-70;playerRep(-5,B_AT.x,B_AT.y,`Player left ${n.first} out there.`);addNews(`${n.name} got home alone, and says they were left out there to die.`,`${n.name} says all kinds of things since they got back.`,null,B_AT.x,B_AT.y,900)}else addNews(`${n.name} walked home on their own. They look ten years older.`,`Whoever came back, it isn't ${n.first}.`,null,B_AT.x,B_AT.y,600)}
      else{l.npc=null;l.state=Math.random()<.5?'dead':'risen';l.x=n.x;l.y=n.y;l.look=n.look;removeQuiet(n)}}
    else if(!n&&l.npc&&!l.out){l.npc=null;l.state='dead'}
    if((l.out||l.src==='road'&&!l.npc)&&t-l.born>240&&!nearYou(l.x,l.y,1500)&&!JOBS.some(j=>j&&(j.lostId===l.id||j.lid===l.id))&&!BOUNTIES.some(b=>b.lostId===l.id&&(b.state==='AVAILABLE'||b.state==='ACCEPTED'||b.state==='ACTIVE')))LOST.splice(i,1)}
  for(const n of [...G]){if(n.leaving&&!nearYou(n.x,n.y,1100)){const i=G.indexOf(n);G.splice(i,1);n.dead=true;DEAD_NPCS[n.name]=day;continue}
    if(n.lie&&t>n.lie.at){if(Math.random()<.45){n.opinion=clamp((n.opinion||0)-28,-100,100);remember(n,'player',`Player lied to me about ${n.lie.first}.`);addNews(`${n.first} found out what really happened to ${n.lie.first}.`,`${n.first} has stopped asking about ${n.lie.first}.`,null,n.x,n.y,300)}n.lie=null}}}
let lostT=0;
function updLost(dt){updFollow(dt);lostT-=dt;if(lostT>0)return;lostT=.6;if(P.lvl)return;
  for(const l of LOST){const d=Math.hypot(l.x-P.x,l.y-P.y);
    if(l.state==='risen'&&!l.out){if(!l.woke&&d<1050&&d>380){const z=newZombie(l.x,l.y);z.look={...l.look,lantern:0,pack:0};z.zx=zombieExtras(z.look);z.weapon=null;z.turned=l.name;z.keep=l.id;l.woke=1}else if(l.woke&&!Z.some(z=>z.keep===l.id))l.woke=0}
    else if(l.npc&&!l.met&&d<360){const n=G.find(g=>g.name===l.npc);if(n&&n.lostId===l.id&&!(l.callT>now)){l.callT=now+R(8,13);bubble(n,pick(['Over here!','Hello? Is that somebody?','Don\'t shoot. Please.','I\'m here. I\'m over here.']));makeNoise(n.x,n.y,130,false)}}}}
// one of them, put down: what is left is the person you were looking for
function lostPutDown(z){const l=lostById(z.keep);if(!l)return;l.state='dead';l.was='risen';l.x=z.x;l.y=z.y;msg(`That was ${l.name}.`)}
function saveLost(){return JSON.parse(JSON.stringify({list:LOST.map(l=>({...l,callT:0,askT:0})),seq:lostSeq,keep:P.keep,tell:P.tell,follow:P.follow}))}
function loadLost(d){LOST.length=0;d=d||{};LOST.push(...(d.list||[]));lostSeq=d.seq||1;P.keep=d.keep||[];P.tell=d.tell||[];P.follow=d.follow||null}
