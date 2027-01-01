// ---------- standing: what you have done, who knows about it, and what they make of it ----------
// A deed is a piece of news (NEWS) with `deed` on it. The people who were there know it first and it travels by word of mouth like any other news.
// Each person judges it once, when they hear it, by who it was done to and where they stand. Nobody reacts to something they have not heard.
const STAND_CFG={friend:25,trust:55,cold:-20,refuse:-50,off:.2,up:.35,see:430,hear:230,fine:25,cage:{hurt:1,kill:3},errGap:2,askGap:5,favGap:5,promise:5};
const freshStand=()=>({ring:rollRing(),strain:{},known:{},pays:[],visits:{},tried:{},round:null,nextRound:0,mark:0,extra:0,gateDay:0,quiet:0,gone:[],nextGo:0,took:0,mood:0,ties:0,err:null,errN:0,errDay:0,dunned:[],read:0,paper:0,done:0,waive:0,law:null,asks:{},fav:{},said:{},day:{},n:{},crimes:{}});
let STAND=freshStand(),standT=0,lawT=0,muttT=12;
const saveStand=()=>JSON.parse(JSON.stringify(STAND));
function loadStand(d){STAND=Object.assign(freshStand(),JSON.parse(JSON.stringify(d||{})));STAND.round=null;standT=0;lawT=0;gosH=-1;gateIn=null}
const voiceOf=n=>VOICE[n.name]||TEMPER[temperOf(n)];
function temperOf(n){if(VOICE[n.name])return VOICE[n.name].l;const s=n.soul||(n.soul=makeSoul(n));return[['kind',s.generosity],['blunt',s.courage],['joke',s.sociability],['quiet',1.02-s.sociability]].sort((a,b)=>b[1]-a[1])[0][0]}
const ofWarwick=n=>!n.settlement,byName=x=>G.find(n=>!n.dead&&n.name===x);
const quill=()=>G.find(n=>!n.dead&&n.name==='Abram Quill'),whit=()=>G.find(n=>!n.dead&&n.name==='Harlan Whitcomb'),shaw=()=>G.find(n=>!n.dead&&n.name==='Cordell Shaw');
// where somebody stands on the Mayor. Not being paid moves it, and so does what the Herald prints
function lean(n){const v=VOICE[n.name],q=v?v.q:(hashStr(n.name+'|quill')-.62)*.9;return clamp(q-STAND.mood-.08*Math.min(5,n.unpaid||0)-strainOf(n)*.003,-1,1)}
const tieOf=(n,name)=>{const r=n.rel&&n.rel[name];if(!r)return'';return r.kind==='kin'&&n.name.split(' ').pop()===name.split(' ').pop()?'family':r.kind==='kin'||r.kind==='friend'?'close':r.kind==='rival'?'rival':''};
function regard(n,d){n.opinion=clamp((n.opinion||0)+d,-100,100);return n.opinion}
const standWord=n=>{const o=n.opinion||0;return o<=STAND_CFG.refuse?'wants nothing to do with you':o<=STAND_CFG.cold?'doesn\'t like you':o<9?'hardly knows you':o<STAND_CFG.friend?'getting to know you':o<STAND_CFG.trust?'likes you':'trusts you'};
// friends give you a better price both ways. People who do not like you make you pay for it
const buyK=n=>{const o=n.opinion||0;return o>=0?1-STAND_CFG.off*Math.min(1,o/STAND_CFG.trust):1+STAND_CFG.up*Math.min(1,-o/50)};
const sellK=n=>{const o=n.opinion||0;return o>=0?1+.1*Math.min(1,o/STAND_CFG.trust):1-.25*Math.min(1,-o/50)};
const refuses=n=>(n.opinion||0)<=STAND_CFG.refuse;
// ---- a deed goes out into the world. by: who knows from the start. x,y: anybody close enough to have seen it knows too
function hears(n,r){n.knownNews=n.knownNews||[];if(!n.knownNews.includes(r.id))n.knownNews.push(r.id);judgeNews(n,r)}
function deed(k,o){const r=addNews(o.text,o.alt||o.text,null,null,null,0);r.deed=k;if(o.t)r.t=o.t;if(o.v)r.v=o.v;
  for(const n of [...G])if(!n.dead&&!n.lostId&&((o.by||[]).includes(n)||o.x!=null&&Math.hypot(n.x-o.x,n.y-o.y)<(o.rad||STAND_CFG.hear)&&!asleepNow(n)&&los(n.x,n.y-12,o.x,o.y-12)))hears(n,r);return r}
// what you did is worth talking about, so it gets about faster than other news: at home, to whoever is working near by, and to friends in passing. Nobody hears it from nowhere
const GOSSIP={home:.5,near:.1,tie:.02,days:7,px:200};let gosH=-1;
function gossip(){const h=Math.floor(worldHr());if(h===gosH)return;const first=gosH<0;gosH=h;if(first||clock<6||clock>=23)return;const D=NEWS.filter(r=>r.deed&&day-r.day<=GOSSIP.days);if(!D.length)return;
  const T=G.filter(n=>ofWarwick(n)&&!n.dead&&!n.lostId&&!n.away&&!n.following&&inOutpost(n));
  for(const r of D){const K=T.filter(n=>(n.knownNews||[]).includes(r.id)),U=T.filter(n=>!K.includes(n));if(K.length)for(const u of U){const N=K.filter(k=>Math.hypot(k.x-u.x,k.y-u.y)<GOSSIP.px||k.homeB===u.homeB),k=(N.length?N:K)[Math.random()*(N.length||K.length)|0];{const d=Math.hypot(k.x-u.x,k.y-u.y),p=k.homeB&&k.homeB===u.homeB&&k.act==='home'&&u.act==='home'?GOSSIP.home:d<GOSSIP.px?GOSSIP.near:/family|close/.test(tieOf(k,u.name))?GOSSIP.tie:0;
      if(p&&Math.random()<p*(.6+(k.soul?k.soul.sociability:.5)*.8)){hears(u,r)}}}}}
// what one person makes of one thing you did
function judgeDeed(n,r){const t=r.t,tie=t?tieOf(n,t):'',me=n.name===t,L=ofWarwick(n)?lean(n):0,isQ=n.name==='Abram Quill',near=tie==='family'?1:tie==='close'?.55:tie==='rival'?-.3:0;
  switch(r.deed){
    case 'squeeze':return me?0:isQ?0:L*9-4-near*14;            // you collected for Quill
    case 'cover':return me?0:isQ?0:6+near*14;                   // you paid somebody's levy for them
    case 'lied':return me?0:isQ?-22:-L*7+near*10;               // you told him they were out
    case 'kept':return isQ?-38:me?0:-9;                         // you kept what you collected
    case 'gag':return t&&me?0:isQ?0:L*14-4-near*8;              // you made the Herald drop it
    case 'print':return isQ?-28:me?0:-L*14+near*4;              // you told the Herald to print it
    case 'carried':return isQ||n.role==='banker'?0:L*9-1;       // you carry his letters
    case 'waived':return isQ?0:-5+L*5-(n.unpaid?4:0);           // he let you off the levy
    case 'against':return isQ?-14:-L*5;                         // you said he was a thief
    case 'backs':return isQ?8:L*5;                              // you spoke up for him
    case 'expose':return isQ?-85:n.name==='Harlan Whitcomb'?-70:ringG(n)?-40:14-L*14-comfy(n)*12;   // the ones with most to lose thank you least
    case 'stood':return me?0:inRing(n)?-10:5-L*6+near*12-comfy(n)*4;   // you sent a collector away
    case 'bought':return me?-20:inRing(n)?0:-6-near*20;                // you paid the watch to forget something
    case 'rundown':return me?-14:near>0?-6*near:tie==='rival'?3:0;   // you ran somebody down behind their back
    case 'gave':return me?0:4+near*9;case 'home':return me?0:5+near*12;case 'word':return 7;
    case 'chest':return n.settlement==='Vell'?-38:-12;
    case 'stole':return me?0:-14-near*14;
    case 'hurt':return me?0:-12-near*26+(tie==='rival'?-2:0);case 'kill':return-36-Math.max(0,near)*45}
  return 0}
const QUILL_DEED=/^(squeeze|gag|carried|waived|backs)$/;
const LAW_DEED={hurt:1,kill:2};
function judgeNews(n,r){if(!r.deed||n.dead)return;n.judged=n.judged||[];if(n.judged.includes(r.id))return;n.judged.push(r.id);if(n.judged.length>80)n.judged.shift();
  // working for the Mayor once is an errand. Doing it again and again is a side
  const k=QUILL_DEED.test(r.deed)?Math.min(1.35,.35+.2*quillKnown(n)):1,v=judgeDeed(n,r)*k;if(v)regard(n,v);if(Math.abs(v)>=3)STAND.said[n.name]={id:r.id,v:Math.round(v)};
  if(LAW_DEED[r.deed]&&n.guard&&ofWarwick(n)&&r.v===1)lawHears(r)}
function standTick(dt){if(!started||P.dead){if(P.dead&&STAND.law&&STAND.law.defy)STAND.law=null;return}
  standT-=dt;if(standT<=0){standT=2;for(const n of G)for(const id of n.knownNews||[])if(!(n.judged||[]).includes(id)){const r=newsById(id);if(r&&r.deed)judgeNews(n,r)}}
  gossip();vellTick(dt);lawTick(dt);roundTick(dt);ringGate();mutter(dt)}
function standDay(){ringDay();vellDay();for(const nm in STAND.asks){const a=STAND.asks[nm],n=byName(nm);if(!n){delete STAND.asks[nm];continue}
    if(a.k==='parcel'&&a.kept){if(day>=a.day+2){const to=byName(a.to);for(const q of [n,to])if(q)regard(q,-32);deed('stole',{t:n.name,by:[n,to].filter(Boolean),text:`${n.first} sent ${to?to.first:a.to} something by that one from Pine Street. It never got there.`,alt:`That one from Pine Street robbed ${n.first} blind.`});delete STAND.asks[nm]}}
    else if(day>a.day+STAND_CFG.promise){regard(n,-7);STAND.n['late '+nm]=1;delete STAND.asks[nm];STAND.day['ask '+nm]=day}}
  const e=STAND.err;if(e&&day>e.day+4){const q=quill();STAND.err=null;STAND.errDay=day;if(e.k==='letter'){STAND.paper=1;if(q)regard(q,-30);msg('The Mayor will have noticed by now that his letter never arrived.')}else if(q)regard(q,-10)}
  for(const n of G)if((n.opinion||0)<0&&n.opinion>-45)n.opinion=Math.min(0,n.opinion+.5)}   // small grudges wear off in time. Big ones do not
// ---- the Mayor's money. Somebody is taking some of it, and it is really gone from the treasury and really in their account
function levyDue(due){if(leftWarwick())return Math.max(0,due-TAX.levy);if(STAND.waive>0){STAND.waive--;msg('Your name is not on the levy list this week.');return Math.max(0,due-TAX.levy)}const q=quill();if(STAND.mark>=2){STAND.mark--;STAND.extra=TAX.levy;msg('You paid the levy. The book at the hall says you did not, so you pay it again.');learn('book','Paid the levy twice. The book says I only paid once.');return due+TAX.levy}if(q&&(q.opinion||0)<=-40){msg('The Mayor has marked your levy up by half.');return due+Math.ceil(TAX.levy*.5)}return due}
// the front page. It gets some of the money back. It does not get rid of anybody: the town still needs its wall, and half of it would rather not know
function printExpose(){const T=[quill(),whit()].filter(Boolean),ed=shaw();if(!T.length)return 0;let m=0;for(const n of T){const x=Math.min(Math.round(STAND.took*RING_CFG.share[n.role==='mayor'?'mayor':'banker']),npcMoney(n));npcPay(n,x);m+=x}TAX.treasury+=m;TAX.levy=Math.max(2,TAX.levy-2);STAND.mood+=.25;STAND.done=1;STAND.quiet=day+14;STAND.mark+=3;STAND.paper=0;STAND.err=null;roundEnd();
  if(ed)regard(ed,30);const town=G.filter(n=>ofWarwick(n)&&!n.dead&&!n.lostId),by=town.filter(n=>n===ed||inRing(n)||Math.random()<.45);
  deed('expose',{t:'Abram Quill',by,text:`The Herald printed a letter in the Mayor's own hand. $${STAND.took} of the levy, shared out with the bank and some of the watch.`,alt:'The Herald printed a forged letter. That one from Pine Street wrote it.'});
  msg(`The Herald is out. The levy drops to $${TAX.levy} a week, and $${m} goes back to the town.`);jot('Gave the letter to Cordell. He printed it. Quill is still the Mayor.');return m}
// ---- hurting people. Somebody has to have seen it, or to live to tell it
function crimeSeen(n,dead){if(!n||n.attitude==='hostile'||n.settlement==='Coldharbour')return;const W=G.filter(g=>g!==n&&!g.dead&&!g.lostId&&Math.hypot(g.x-n.x,g.y-n.y)<STAND_CFG.see&&!asleepNow(g)&&los(g.x,g.y-12,n.x,n.y-12)),c=STAND.crimes[n.name];
  if(!dead&&c&&c.day===day||dead&&c&&c.dead)return;if(dead&&!W.length)return;
  STAND.crimes[n.name]={day,dead:dead?1:0};const town=ofWarwick(n);
  deed(dead?'kill':'hurt',{t:n.name,v:town?1:0,by:dead?W:[n,...W],text:dead?`That one from Pine Street killed ${n.name}.`:`That one from Pine Street went for ${n.name}.`,alt:dead?`${n.name} was killed in cold blood, and nobody did a thing.`:`${n.name} was half killed by that one from Pine Street.`})}
function lawHears(r){const k=r.deed,L=STAND.law;if(L&&(L.k==='kill'||L.k===k))return;if((STAND.settled||{})[r.id])return;STAND.law={k,t:r.t,id:r.id,day,defy:0};for(const g of G)if(g.guard&&ofWarwick(g)&&!g.dead){g.knownNews=g.knownNews||[];if(!g.knownNews.includes(r.id))g.knownNews.push(r.id)}
  lawT=now+1.5}
function lawTick(){const L=STAND.law;if(!L||now<lawT||P.lvl||TRADE||POP||OFFER||DICE||CIVIC)return;if(G.some(n=>n.pf&&n.pf.mode==='fight')||Z.some(z=>z.state==='chase'&&z.tgt===P))return;
  const g=G.filter(n=>n.guard&&ofWarwick(n)&&!n.dead&&!n.lostId&&Math.hypot(n.x-P.x,n.y-P.y)<170&&los(n.x,n.y-12,P.x,P.y-12)).sort((a,b)=>dist(a,P)-dist(b,P))[0];if(g)lawStop(g)}
function lawClear(){const L=STAND.law;if(!L)return;(STAND.settled=STAND.settled||{})[L.id]=1;STAND.law=null}
function lawStop(g){const L=STAND.law,nm=L.t,v=byName(nm),B=[],f=STAND_CFG.fine,have=P.cash+BANK_BAL>=f,good=(g.opinion||0)>=12&&!STAND.n.acc;lawT=now+40;g.talkT=3;g.aim=Math.atan2(P.y-g.y,P.x-g.x);
  if(L.k==='hurt'){if(good)B.push(['"It was an accident."',()=>{STAND.n.acc=1;lawClear();bubble(g,'Once. I can believe that once.')}]);
    B.push([`Pay $${f} to ${v?v.first:'the town'}`,()=>{if(!payFee(f))return;if(v){v.cash=(v.cash||0)+f;regard(v,14)}else TAX.treasury+=f;lawClear();sfx('coins');bubble(g,'Then that\'s the end of it.');jot(`Paid $${f} for what I did to ${nm.split(' ')[0]}.`)},!have],['One night in the cage',()=>cageYou('hurt',g)]);
    const bb=bribeBtn(g,L);if(bb)B.push(bb);B.push(['Walk away',()=>lawDefy(g)]);popup(g.name,`"I know what you did to ${nm}. We don't have much in here, but we have that. You can pay for it, or you can sit in the cage."`,B)}
  else popup(g.name,`"${nm} is dead, and it was you. Put it down. Three days in the cage, and what you are carrying goes to the family. That is a better bargain than most would give you."`,[['Go to the cage',()=>cageYou('kill',g)],bribeBtn(g,L),['Don\'t',()=>lawDefy(g)]].filter(Boolean))}
function lawDefy(g){const L=STAND.law;if(!L)return;L.defy++;regard(g,-10);if(L.k==='hurt'&&L.defy<2){bubble(g,'I\'ll ask you again. Once.');lawT=now+60;return}
  bubble(g,'Have it your way.');for(const q of G)if(q.guard&&ofWarwick(q)&&!q.dead&&!q.lostId&&dist(q,P)<520){q.pf={mode:'fight',seen:now,at:now,from:{x:q.x,y:q.y}};q.path=[];q.repath=0;q.talkT=0}lawT=now+20}
function cageYou(k,g){const days=STAND_CFG.cage[k],v=STAND.law&&STAND.law.t,nm=v||'';let paid=0;if(k==='kill'){paid=P.cash;P.cash=0;const kin=G.find(n=>!n.dead&&tieOf(n,nm)==='family');if(kin)kin.cash=(kin.cash||0)+paid;else TAX.treasury+=paid}
  lawClear();let burn=0;for(let i=0;i<days;i++){day++;advanceBanditDays();checkTax();updPropertyDay();burn+=feverSleep(24);sleepWounds(24)}clock=8;npcSnap();updDuties(999);if(burn)P.hp=Math.max(12,P.hp-burn);
  const s=openNear(CAGE.x,CAGE.y+44,40);P.lvl=null;P.x=P.lx=s.x;P.y=P.ly=s.y;P.hunger=.55;P.thirst=.45;P.cold=0;P.lampOn=false;P.fightT=-99;countySleep(24*days);dayFade=2;
  for(const n of G)if(ofWarwick(n)&&(n.opinion||0)<-10)n.opinion=Math.min(-10,n.opinion+(k==='kill'?14:18)-(tieOf(n,nm)==='family'?12:0));
  jot(days===1?`Spent a night in the cage for ${nm.split(' ')[0]}.`:`Three days in the cage for ${nm}.`);popup('The cage',days===1?'Cold iron, a bucket, and people walking past slowly. At eight somebody lifts the bar and does not say anything.':`Three days. Children come to look. Somebody throws bread, and it is hard to say how they meant it.${paid?` Your $${paid} is gone.`:''} When they let you out, nobody helps you up.`);saveGame()}
// ---- you walk past, and somebody has an opinion
const QUILL_SAY={'Cordell Shaw':'There goes the Mayor\'s pen pal.','Mabel Ward':'I wash his shirts. You carry his water. Look at the pair of us.','Amos Haskins':'You\'ve been busy for him.','Rosie Marsh':'How\'s the Mayor\'s little helper?','Mae Dunaway':'Hush, everybody. Abram\'s ears just walked in.','Etta Marsh':'I see your name come across my desk a good deal now. Next to his.','Nell Coyle':'Tell Abram the wall still has a hole in it. You see more of him than I do.','Dale Ward':'Ask him where my boards are, next time you\'re polishing his boots.','Silas Kettering':'Quill\'s errand runner. Hope it pays.','Wendell Ames':'Careful, lads, it reports back.','Millie Hargrove':'I did hope it wasn\'t true, what they say about you and the Mayor.','Harlan Whitcomb':'The Mayor speaks well of you. He does not do that often.','Sgt. Ruben Ochoa':'The office tells me you are reliable.','Cal Tibbets':'Hey, Abram\'s right hand! Put in a word about my tab, will you?','Augie Brandt':'Friend of the boss! Stand up straight, everybody.'};
const quillKnown=n=>(n.knownNews||[]).reduce((a,id)=>{const r=newsById(id);return a+(r&&QUILL_DEED.test(r.deed||'')?1:0)},0);
function mutter(dt){muttT-=dt;if(muttT>0)return;muttT=6;if(BUB.length||TRADE||P.lvl||worldHeld())return;const near=G.filter(n=>!n.dead&&!n.pf&&!n.lostId&&!n.following&&!(n.talkT>0)&&!asleepNow(n)&&Math.hypot(n.x-P.x,n.y-P.y)<190&&los(n.x,n.y-12,P.x,P.y-12)&&!((STAND.day['mut '+n.name]||0)>=worldHr()));
  for(const n of near){const o=n.opinion||0;let t='';if(quillKnown(n)>=2&&ofWarwick(n)&&Math.abs(lean(n))>.25&&QUILL_SAY[n.name]&&(lean(n)<0)===(VOICE[n.name].q<0))t=QUILL_SAY[n.name];else if(o<=-25)t=voiceOf(n).no;else if(o>=STAND_CFG.friend)t=voiceOf(n).hi;
    if(t){bubble(n,t);STAND.day['mut '+n.name]=worldHr()+R(9,20);muttT=R(16,30);return}}}
