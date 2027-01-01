// ---------- the ring: the Mayor, the bank and about half the watch ----------
// Warwick is safe, fed and crooked, and the three go together. All of it is real: money leaves one pocket and turns up in another.
// The player is never told. He sees a guard collecting, or is stopped at the gate, or is let off something he should not be.
// Most people know some of it and put up with it, because the wall holds. What it costs them is STAND.strain (0 to 100).
const RING_CFG={round:4,gate:6,hold:20,visit:26,leave:78,leaveDay:10,leaveGap:8,leaveMax:3,bribe:{hurt:15,kill:60},share:{mayor:.4,banker:.25}};
const RING_NEVER=['Nell Coyle','Dell Varner'];
// who is in it is rolled each playthrough. Two of the watch never are
function rollRing(){const mix=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return['Sgt. Ruben Ochoa',...mix(['Sgt. Wade Bristow','June Halvorsen','Ike Moss']).slice(0,2),...mix(['Augie Brandt','Tom Fairley']).slice(0,1)]}
const ringG=n=>!!n&&!!n.guard&&STAND.ring.includes(n.name);
const inRing=n=>!!n&&(n.name==='Abram Quill'||n.name==='Harlan Whitcomb'||ringG(n));
const ringGuards=()=>G.filter(n=>ringG(n)&&!n.dead&&!n.lostId&&!n.away);
const strainOf=n=>STAND.strain[n.name]||0;
function strain(n,d){if(!n||inRing(n)||!ofWarwick(n))return;STAND.strain[n.name]=clamp(strainOf(n)+d,0,100)}
// how much somebody has to lose. 1 is fed, paid and with money put by
const comfy=n=>((n.hunger||0)<.6?1/3:0)+(npcMoney(n)>=40?1/3:0)+(n.unpaid||n.rentArrears||n.taxDebt?0:1/3);
const ringFriend=()=>{const q=quill();return!!q&&!STAND.done&&((q.opinion||0)>=STAND_CFG.friend||STAND.ties>=2)};
// the first time the player sees a thing for himself, it goes in the log
function learn(k,t){if(STAND.known[k])return false;STAND.known[k]=day;jot(t);return true}
const knows=()=>Object.keys(STAND.known).length;
// ---- the weekly cut. Out of the chest before anybody is paid, and shared. When the chest runs short it is the lowest paid who go without, and then the levy goes up
function skimLevy(){if(STAND.done&&day<STAND.quiet)return;const q=quill(),w=whit(),L=ringGuards();if(!q&&!w)return;const a=Math.min(STAND.done?12:24,Math.floor(TAX.treasury*.12))+(STAND.extra||0);STAND.extra=0;if(a<1||a>TAX.treasury)return;
  TAX.treasury-=a;STAND.took+=a;let left=a;const give=(n,m)=>{if(!n||m<1)return;n.bank=(n.bank||0)+m;left-=m};give(q,Math.round(a*RING_CFG.share.mayor));give(w,Math.round(a*RING_CFG.share.banker));for(const g of L)give(g,Math.floor(a*(1-RING_CFG.share.mayor-RING_CFG.share.banker)/L.length));give(q||w,left);
  for(const n of G)if(ofWarwick(n)&&!n.dead)strain(n,2+(n.taxDebt>0?6:0)+(n.unpaid>0?8:0))}
// ---- collecting. One of the watch, off duty, walks over to somebody and stands there until the money comes out
const ROUND_SAY=[['It is that time again.','It was that time on Tuesday.'],['For the wall fund.','Which wall?'],['Same as last time.','Last time it was less.'],['You know why I am here.','It is in the drawer. Take it.'],['Nothing to worry about. Just the usual.','Keep your voice down. I have people in here.']];
const roundPool=()=>G.filter(n=>ofWarwick(n)&&!n.dead&&!n.guard&&!n.lostId&&!n.away&&!n.following&&!n.scav&&!['mayor','banker','doctor','preacher','printer','escort','courier'].includes(n.role));
function roundEnd(){const R0=STAND.round;if(R0){const g=byName(R0.g);if(g){g.round=null;g.needPath=true}}STAND.round=null}
function roundStart(){const g=ringGuards().filter(n=>n.act!=='post'&&!n.pf&&!n.hold&&inOutpost(n))[0];if(!g)return false;
  if(STAND.pays.filter(byName).length<4){const have=STAND.pays.filter(byName),pool=roundPool().filter(n=>!have.includes(n.name)).map(n=>[lean(n)*.5+Math.random(),n]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);STAND.pays=[...have,...pool.slice(0,6-have.length).map(n=>n.name)]}
  const t=STAND.pays.map(byName).filter(n=>n&&roundPool().includes(n)&&inOutpost(n)&&!n.path.length&&!(n.talkT>0)&&npcMoney(n)>=12&&!asleepNow(n)&&STAND.tried[n.name]!==day).sort((a,b)=>(STAND.visits[a.name]||0)-(STAND.visits[b.name]||0))[0];if(!t)return false;
  const s=openNear(t.x,t.y+30,34);STAND.tried[t.name]=day;g.round={x:s.x,y:s.y};STAND.round={g:g.name,t:t.name,amt:R(5,10),st:'walk',at:now,say:R(0,ROUND_SAY.length-1)};return true}
function roundTick(dt){const r=STAND.round;if(!r){if(day<RING_CFG.round||day<STAND.nextRound||clock<9.5||clock>17||BREACH.on||STAND.done&&day<STAND.quiet)return;if(Math.random()<dt*.05)roundStart();return}
  const g=byName(r.g),t=byName(r.t);if(!g||!t||g.pf||t.pf||BREACH.on||!inOutpost(t)||!g.round){roundEnd();return}
  if(TRADE&&(TRADE.n===g||TRADE.n===t))return;
  if(r.st==='walk'){r.w=(r.w||0)+dt;if(r.w>110){roundEnd();return}if(Math.hypot(g.x-t.x,g.y-t.y)<86&&!g.path.length&&g.act==='round'){r.st='there';r.left=RING_CFG.hold;const[a,b]=ROUND_SAY[r.say];bubble(g,a);bubble(t,b,2.4)}return}
  if(Math.hypot(g.x-t.x,g.y-t.y)>150){roundEnd();return}
  g.aim=Math.atan2(t.y-g.y,t.x-g.x);if(!t.path.length)t.aim=Math.atan2(g.y-t.y,g.x-t.x);r.left-=dt;if(r.left<=0)roundPaid(g,t,r)}
const sawRound=(g,t)=>!P.dead&&!P.lvl&&Math.hypot(P.x-t.x,P.y-t.y)<260&&los(P.x,P.y-12,t.x,t.y-12);
function roundPaid(g,t,r){STAND.nextRound=day+1;const a=Math.min(r.amt,npcMoney(t));npcPay(t,a);g.cash=(g.cash||0)+a;STAND.visits[t.name]=day;strain(t,RING_CFG.visit);
  const nw=addNews(`${g.first} was round at ${t.first}'s again. ${t.first} paid.`,`${g.first} takes money off ${t.first} every week, and the Mayor gets half.`,null,null,null,0);for(const n of [t,...G.filter(n=>n!==t&&n!==g&&ofWarwick(n)&&!n.dead&&!asleepNow(n)&&Math.hypot(n.x-t.x,n.y-t.y)<200&&los(n.x,n.y-12,t.x,t.y-12))]){n.knownNews=n.knownNews||[];n.knownNews.push(nw.id);if(n!==t)strain(n,4)}
  if(sawRound(g,t)){sfx('coins',.5);learn('round',`Saw ${g.first} of the watch take $${a} off ${t.first}. ${t.first} had it ready.`)}roundEnd()}
// you spoke up. He goes, and they both remember it
function roundOff(g,t,thanks){const r=STAND.round;if(!r)return;STAND.nextRound=day+2;learn('round',`Saw ${g.first} of the watch collecting from ${t.first}.`);STAND.visits[t.name]=day;STAND.mark++;regard(g,-16);regard(t,thanks?26:8);strain(t,thanks?-12:8);deed('stood',{t:t.name,by:[g,t],x:t.x,y:t.y,text:`${g.first} came for money from ${t.first}, and that one from Pine Street sent him off.`.replace(/him/,g.look&&g.look.sex==='f'?'her':'him'),alt:'That one from Pine Street is picking fights with the watch.'});roundEnd()}
function tkRound(n,O){const r=STAND.round;if(!r||r.st!=='there')return;const g=byName(r.g),t=byName(r.t);if(!g||!t)return;const a=Math.min(r.amt,npcMoney(t)),proud=(t.soul?t.soul.courage:.5)>.5||lean(t)<-.35;
  const cover={t:`I'll cover it. $${a}.`,off:P.cash<a,sub:P.cash<a?`You have $${P.cash}`:'',f:()=>{P.cash-=a;g.cash=(g.cash||0)+a;STAND.nextRound=day+1;STAND.visits[t.name]=day;regard(t,16);regard(g,2);sfx('coins');learn('round',`Paid ${g.first} of the watch $${a} so that ${t.first} would not have to.`);roundEnd();tkSay(n===g?'It is all the same to me whose pocket it was in.':'You should not have. Now he knows you will.'.replace('he',g.look&&g.look.sex==='f'?'she':'he'))}};
  if(n===g)O.push({t:`Leave ${t.first} alone.`,f:()=>tkSay(`I am collecting. ${t.first} knows what it is for. I would think hard about how much you like coming in by that gate.`,[{t:'I\'m still standing here.',f:()=>{roundOff(g,t,proud);tkSay('So you are. All right. I will remember where you stood.')}},cover,{t:'(Let it go.)',f:()=>{regard(t,-6);regard(g,3);tkSay('There. That is how a town gets along.')}}])});
  if(n===t)O.push({t:`Do you want me to say something to ${g.first}?`,f:()=>tkSay(proud?'I would not stop you. I have been waiting two years for somebody to.':'Don\'t. Please. You will go off up the road, and I will still live here.',[{t:'(Tell the guard to go.)',f:()=>{roundOff(g,t,proud);tkSay(proud?'Did you see that? Did you see how fast? ...It will be worse next week. I don\'t care.':'I asked you not to. I asked you.')}},cover,{t:'(Stay out of it.)',f:()=>{regard(t,proud?-5:5);tkSay(proud?'No. I suppose not.':'Thank you. It is only money.')}}])})}
// ---- the gate. Coming in by day with a good load, when one of theirs has the post
const loadWorth=()=>INV.slots.reduce((a,s)=>a+(s?valueOf(s.k,s.dur)*(s.n||1):0),0);
let gateIn=null;
function ringGate(){const inT=inOutpost(P),was=gateIn;gateIn=inT;if(was!==false||!inT||P.dead||P.lvl||GSHUT||BREACH.on||day<RING_CFG.gate||STAND.gateDay===day||POP||TRADE||worldHeld()||Z.some(z=>z.state==='chase'&&z.tgt===P))return;
  const gt=GATES.find(g=>g.posts.length&&Math.hypot(P.x-g.x,P.y-g.y)<150);if(!gt)return;const on=G.filter(n=>n.guard&&!n.dead&&!n.pf&&n.onPost&&gt.posts.includes(n.postIdx)),g=on.find(ringG),o=on.find(n=>!ringG(n)),v=loadWorth();if(!g||v<30)return;STAND.gateDay=day;
  if(Math.random()>clamp(.2+.015*day+.15*STAND.mark,.2,.8))return;
  if(ringFriend()){bubble(g,'Go on through. The office said not to trouble you.');learn('waved',`${g.first} waved me through the gate without a look in my pack. The office said so.`);if(o)strain(o,4);return}
  const fee=clamp(Math.round(v*.1),3,15),B=[[`Pay $${fee}`,()=>{if(P.cash<fee)return;P.cash-=fee;g.cash=(g.cash||0)+fee;sfx('coins');learn('gate',`Paid ${g.first} $${fee} to bring my own pack in through the gate. It didn't go in any book.`);if(STAND.mark>0&&Math.random()<.5)STAND.mark--;bubble(g,'Much obliged. Mind the step.')},P.cash<fee]];
  if(o&&(o.opinion||0)>=12)B.push([`Look at ${o.first}`,()=>{learn('gate',`${g.first} wanted $${fee} at the gate. ${o.first} put a stop to it.`);regard(o,-3);strain(o,6);bubble(o,`Let it go, ${g.first}.`);bubble(g,'...Go on, then.',1.8)}]);
  B.push(['Walk on',()=>{STAND.mark++;regard(g,-10);learn('gate',`${g.first} wanted $${fee} to let me bring my pack in. I kept walking.`);bubble(g,'I have got a good memory for faces.');if(o){strain(o,3);bubble(o,'I didn\'t see that.',2)}}]);
  popup(g.name,`"That is a good load. There is a charge for a load like that, $${fee}. No, it is not written up anywhere. You can pay it, or you can walk on and I will remember that you did."`,B)}
// being on their bad side: what you pay goes missing from the book. Ochoa can make it stop
function tkMark(n,O){if(n.name!=='Sgt. Ruben Ochoa'||STAND.mark<2)return;const c=10+STAND.mark*4;O.push({t:'The watch seems to have taken against me.',f:()=>tkSay('Has it. You have been making things difficult, and difficult things cost the town money. That can be put right. It is always only money.',[{t:`Here is $${c}.`,off:P.cash<c,sub:P.cash<c?`You have $${P.cash}`:'',f:()=>{P.cash-=c;n.cash=(n.cash||0)+c;STAND.mark=0;regard(n,8);sfx('coins');learn('ochoa',`Paid Ochoa $${c}, and the watch likes me again.`);tkSay('Then nobody is difficult. Good evening.')}},{t:'I\'ll stay difficult.',f:()=>{regard(n,-6);tkSay('People do, for a while.')}}])})}
// ---- the law, for the ones who can pay
function bribeBtn(g,L){if(!ringG(g))return null;const c=RING_CFG.bribe[L.k],v=byName(L.t);return[`Put $${c} in ${g.first}'s hand`,()=>{if(P.cash<c)return;P.cash-=c;g.cash=(g.cash||0)+c;lawClear();sfx('coins');learn('bribe',`Paid ${g.first} $${c}, and what I did to ${firstOf(L.t)} never happened.`);if(v)strain(v,20);
  const by=[v,...G.filter(n=>ofWarwick(n)&&!n.dead&&n!==g&&/family|close/.test(tieOf(n,L.t)))].filter(Boolean);deed('bought',{t:L.t,by,text:`Nothing is going to happen about ${firstOf(L.t)}. That one from Pine Street paid the watch.`});bubble(g,L.k==='kill'?'A terrible accident. I will write that down.':'I don\'t see anybody hurt. Do you?')},P.cash<c]}
// ---- people. They will not talk about it with the watch in earshot, and they do not know which of the watch to fear
const watchNear=n=>G.find(g=>g!==n&&g.guard&&!g.dead&&ofWarwick(g)&&!asleepNow(g)&&Math.hypot(g.x-n.x,g.y-n.y)<170&&los(g.x,g.y-12,n.x,n.y-12));
const HUSHED={kind:'Not now, dear. Ask me when {g} has gone by.',blunt:'With {g} standing there? Use your head.',joke:'The Mayor? Lovely man. Lovely. Is {g} still looking?',quiet:'...Not here.'};
const STRAIN_SAY={kind:['I tell the young ones that it is just how a town works. I hate hearing myself say it.','I did the sum again last night, what goes into the hall and what comes out. Then I burned the paper.'],blunt:['You learn what not to notice in here. I have got very good at it.','Everybody knows. That is what makes me sick. Everybody knows, and we say good morning.'],joke:['We have the safest wall in the county. It keeps everything in.','I would complain, but then somebody would come round and ask if I was happy.'],quiet:['I count what I have left. Then I hide some of it. Then I move it.','I used to sleep.']};
const strainLine=n=>{const s=strainOf(n);if(s<40)return'';if(STAND.visits[n.name]&&STAND.n[n.name]%4===1)return'They were round again. I had it ready in a drawer. I keep a drawer for it now.';return STRAIN_SAY[voiceOf(n).l][(STAND.n[n.name]||0)%2]};
// why they put up with it
const SHRUG={kind:'Say it is true. I sleep through the night. I did not have that before, and I won\'t be the one to knock it over.',blunt:'So he takes a cut. I have a door that locks and a wall past that. I have lived the other way.',joke:'I have been robbed by worse, and they didn\'t leave me a wall.',quiet:'It was worse before. That is all I will say.'};
const shrugs=n=>!inRing(n)&&comfy(n)>.6&&strainOf(n)<40&&Math.abs(lean(n))<.45;
// telling somebody what you have seen
function tkSaw(n,O){if(inRing(n)||!STAND.known.round&&!STAND.known.gate&&!STAND.known.bribe)return;const L=lean(n);O.push({t:'I\'ve seen the watch taking money.',f:()=>{const sh=shrugs(n);regard(n,sh?-2:L<-.15?7:1);strain(n,sh?3:8);if(Math.random()<.35)deed('against',{t:'Abram Quill',by:[n],text:'That one from Pine Street is asking about the watch and the Mayor\'s money.',alt:'That one from Pine Street wants the Mayor out.'});tkSay(sh?SHRUG[voiceOf(n).l]:n.guard?'Not all of us. I want you to know that. It is not all of us.':L<-.15?'Then it is not just me. You do start to wonder, when nobody says it.':'I wish you had not told me that. Now I have to have seen it too.')}})}
// ---- leaving
const WHERE=['Vell','Kettle Stop','Northfork'];
const STAY={kind:'Leave? And go where? People are kind in Vell, but half the watch over there is holding farm tools.',blunt:'No. Out there you are honest and dead. In here I am neither.',joke:'And miss all this? No. I am a coward with a warm bed, and I recommend it.',quiet:'I think about the road. Then I hear what is on it.'};
const GO={kind:'I have been putting things in a bag. Small things. I have not told anybody. In Vell they vote on it all, and nothing gets done, but nobody comes to the door for money.',blunt:'I\'m going. Vell, if they will have me. It is a mess over there. They argue for a month about a fence. I would like to see an argument.',joke:'I have packed twice. Both times I got as far as the gate, and there he was with his hand out. Third time lucky.',quiet:'Soon. Don\'t tell anyone.'};
const canGo=n=>['resident','labourer','laundress','seamstress','clerk','farmer'].includes(n.role)&&ofWarwick(n)&&!n.guard&&!n.lostId&&!n.away&&!n.following;
function tkLeave(n,O){if(n.guard&&ringG(n)||inRing(n)||!ofWarwick(n)||day<8||!knows()||STAND.day['go '+n.name]>day-4)return;
  O.push({t:'Do you ever think about leaving Warwick?',f:()=>{STAND.day['go '+n.name]=day;const s=strainOf(n),pack=s>=60&&canGo(n),v=voiceOf(n).l;tkSay(pack?GO[v]:STAY[v],[
    {t:pack?'Go. You would be right to.':'There are better places than this.',f:()=>{strain(n,pack?30:6);regard(n,pack?8:-1);tkSay(pack?'Then I will. I think I only wanted somebody to say it.':'Maybe. Tell me when you find one with a wall.')}},
    {t:pack?'Stay. The road will kill you.':'You are safe here. That counts.',f:()=>{strain(n,pack?-30:-6);regard(n,pack?-2:3);tkSay(pack?'...It might. I know it might. All right. A while longer.':'It does. I know it does.')}},
    ...(pack?[{t:'Here is $20, for the road.',off:P.cash<20,sub:P.cash<20?`You have $${P.cash}`:'',f:()=>{P.cash-=20;n.cash=(n.cash||0)+20;strain(n,40);regard(n,30);sfx('coins');tkSay('You don\'t know what you have done. I will have a chair for you, wherever it is.')}}]:[])])}})}
// somebody who has gone really lives in the other place now
function settleIn(n,place){const d=DISTRICTS.find(x=>x.name===place),s=SETTLEMENTS.find(x=>x.name===place);if(!d||!s)return false;const i=Math.abs(Math.floor(hashStr(n.name)*7)),bs=settlerHomes(d),hb=bs.length?bs[i%bs.length]:null,w=settlerSpot(d,-4+i*1.5,2);
  Object.assign(n,{moved:place,settlement:place,settler:1,attitude:s.attitude,settlerGuard:0,work:w,homeB:hb,home:(hb&&tileFromInner(hb,i+3))||w,plan:sched([[7,18,'work'],[18,7,'home']]),title:`Came from Warwick, lives at ${place}`,rentArrears:0,unpaid:0,taxDebt:0,path:[],act:null,goal:null,needPath:true,stall:null});return true}
function someoneGoes(){if(day<RING_CFG.leaveDay||day<STAND.nextGo||STAND.gone.length>=RING_CFG.leaveMax)return;const n=G.filter(n=>canGo(n)&&!n.dead&&strainOf(n)>=RING_CFG.leave&&!STAND.asks[n.name]&&!(STAND.err&&STAND.err.t===n.name)&&!nearYou(n.x,n.y,760)).sort((a,b)=>strainOf(b)-strainOf(a))[0];if(!n)return;
  const at=WHERE.filter(w=>SETTLEMENTS.some(s=>s.name===w)),place=at[0]==='Vell'&&Math.random()<.7?'Vell':pick(at);if(!place||!settleIn(n,place))return;if(TRADE&&TRADE.n===n)closeTrade();n.x=n.lx=n.home.x;n.y=n.ly=n.home.y;
  STAND.gone.push(n.name);STAND.nextGo=day+RING_CFG.leaveGap;delete STAND.strain[n.name];const r=addNews(`${n.first} has gone. Packed in the night and went to ${place}.`,`${n.first} was run out of Warwick by the watch.`,null,null,null,0);for(const g of G)if(ofWarwick(g)&&!g.dead&&tieOf(g,n.name)){(g.knownNews=g.knownNews||[]).push(r.id);strain(g,10)}
  if(inOutpost(P))msg(`${n.name}'s things are gone. People say ${place}.`)}
function ringDay(){if(!STAND.ring.length)STAND.ring=rollRing();
  if(ringGuards().length<3){const g=G.find(n=>n.guard&&ofWarwick(n)&&!n.dead&&!ringG(n)&&!RING_NEVER.includes(n.name));if(g)STAND.ring.push(g.name)}
  for(const nm in STAND.strain){const n=byName(nm);if(!n||!ofWarwick(n)){delete STAND.strain[nm];continue}strain(n,-(.5+1.5*comfy(n)))}someoneGoes()}
