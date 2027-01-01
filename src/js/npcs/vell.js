// ---------- Vell: nobody has to pay, and everything goes to a vote ----------
// One chest by the church, real money in it. Once a week it is counted: the watch is paid out of it, then the lamps, then whatever was voted for, then supper.
// Most weeks are all right. A thin week means somebody off the watch and into the beans. Nothing here falls apart.
// The player is one neighbor with one vote. He is let in by a vote, he can be outvoted, and no office is ever open to him.
const VELL_CFG={every:7,hour:18,end:19.5,pay:4,oil:2,supper:3,keep:6,foodMax:40,need:5,days:2,ripe:8,beds:4,yes:12,
  chest:[941,1233],ring:[944,1236],plot:[919,1242],lamps:[[940,1236],[950,1236]],wires:[[905,1231,905,1246],[975,1231,975,1246],[907,1262,920,1262],[952,1262,960,1262]]};
// what can be voted for. n: on the slate  w: as somebody would say it  s: why they want it  did: what the log says when it is done
const VELL_BUY={
  rifle:{cost:30,n:'a second rifle for the watch',w:'the rifle',s:['Five on watch and one rifle. Do the sum.','A pitchfork is a fine thing until there are three of them.'],did:'Vell bought a second rifle for the watch.'},
  wire:{cost:12,n:'cans on a wire at the road ends',w:'the wire',s:['I want to hear them before I see them.','Cans cost nothing. Sleeping costs plenty.'],did:'Vell strung cans on a wire at the road ends.'},
  ditch:{cost:20,n:'a ditch from the well to the fields',w:'the ditch',s:['If the beans drink, we eat.','I have carried that water by hand for nine years.'],did:'Vell dug a ditch from the well to the fields.'},
  lamps:{cost:14,n:'two lamps by the church',w:'the lamps',s:['I would like to see who I am saying good evening to.','A dark road is nobody\'s friend.'],did:'Vell put up two lamps by the church.'},
  lock:{cost:6,n:'a lock for this chest',w:'the lock',s:['I don\'t like it. But it was empty, and I don\'t like that either.','We did without one until somebody made us need one.'],did:'Vell put a lock on the chest.'}};
const SAVE_W='keeping the money';
const freshVell=()=>({chest:30,food:22,meet:0,n:0,done:{},todo:null,build:null,ballot:null,vote:null,talk:{},asked:0,force:0,last:null,off:[],unpaid:[],dark:0,robbed:0,in:0,inDay:0,outDay:-99,cr:0,days:[],gaveDay:0,wk:0,dry:0,ate:0,bowls:0,work:0,plot:null,seed:0,tell:null,seen:{},names:[]});
let VELL=freshVell(),vellT=0,vellSayT=0,vellSayI=0,wireT=0;
const vellFolk=()=>G.filter(n=>n.settlement==='Vell'&&!n.dead&&!n.lostId&&!n.away);
const vellAt=(t,k=16)=>({x:t[0]*TS+16,y:t[1]*TS+k});
const inVell=(r=1500)=>!P.dead&&Math.hypot(P.x-vellAt(VELL_CFG.ring).x,P.y-vellAt(VELL_CFG.ring).y)<r;
const vellHas=k=>!!VELL.done[k];
const saveVell=()=>{vellWhen();return JSON.parse(JSON.stringify(VELL))};
function loadVell(d){VELL=Object.assign(freshVell(),d&&typeof d==='object'?JSON.parse(JSON.stringify(d)):{});vellT=0;wireT=0;for(const n of G)if(n.settlement==='Vell')n.round=null;vellWhen();vellSync()}
// the next count and meeting
function vellWhen(){if(!VELL.meet){VELL.meet=day+((4-day%7)+7)%7;if(VELL.meet<=day)VELL.meet+=7}if(!VELL.ballot)vellBallot()}
// ---- the things in the world that follow from it: chest, plot, lamps, who is on watch
function vellSync(){for(let i=stations.length-1;i>=0;i--)if(stations[i].vell)stations.splice(i,1);for(let i=torches.length-1;i>=0;i--)if(torches[i].vell)torches.splice(i,1);
  const c=vellAt(VELL_CFG.chest);stations.push({...c,kind:'vchest',label:'Look at the chest and the slate',settle:1,vell:1});
  if(VELL.in&&VELL.plot)stations.push({x:(VELL_CFG.plot[0]+2)*TS,y:(VELL_CFG.plot[1]+1)*TS,kind:'vplot',label:'See to your rows',settle:1,vell:1});
  if(vellHas('lamps')&&!VELL.dark)for(const t of VELL_CFG.lamps)torches.push({...vellAt(t,20),lamp:1,vell:1});
  const d=DISTRICTS.find(x=>x.name==='Vell');
  for(const n of G)if(n.role==='vellGuard'&&n.settlement==='Vell'){const off=VELL.off.includes(n.name);if(!n.vPost)n.vPost=n.work;n.settlerGuard=off?0:1;const was=n.work;n.work=off&&d?settlerSpot(d,-32+VELL.off.indexOf(n.name)*4,5):n.vPost;n.plan=off?sched([[7,18,'work'],[18,7,'home']]):()=>'work';if(was!==n.work)n.needPath=true}}
// ---- what people give. Nobody is asked. It comes out of their own pocket, and some weeks they keep it
function vellGives(n,wk){const g=n.soul?n.soul.generosity:.5,m=Math.min(Math.round((1.4+5*g)*(.6+Math.random()*.8)*wk*(VELL.last&&VELL.last.kind==='thin'?1.25:1)),n.cash|0);if(m<1||Math.random()<.12+.25*(n.soul?n.soul.greed:.5))return 0;n.cash-=m;return m}
// ---- each day: the fields, a share each, and the plot
function vellDay(){vellWhen();const F=vellFolk(),hands=F.filter(n=>!n.settlerGuard).length;if(!F.length)return;
  let grow=Math.round((F.length*.6+hands*1.2)*(.7+Math.random()*.65)*(vellHas('ditch')?1.25:1));VELL.food+=grow;if(VELL.food>VELL_CFG.foodMax){VELL.chest+=VELL.food-VELL_CFG.foodMax>=4?1:0;VELL.food=VELL_CFG.foodMax}   // what nobody can eat is sold, and that goes in the chest too
  for(const n of F){if(!VELL.names.includes(n.name))VELL.names.push(n.name);if(!n.settlerGuard&&!SHOPS[n.role]&&(n.cash|0)<60)n.cash=(n.cash|0)+3}
  const p=VELL.plot;if(p&&p.n){const wet=vellHas('ditch')||WX.wet>.3,mine=p.t>=day-1;let help=null;if(!mine&&!wet&&day-p.t>2)help=F.find(n=>!n.settlerGuard&&(n.opinion||0)>=STAND_CFG.friend);const c=mine||wet||help?1:.4;p.g=Math.min(VELL_CFG.ripe,p.g+c);p.c=(p.c||0)+c;p.d=(p.d||0)+1;if(help)p.h=help.name}
  if(VELL.build&&day>=VELL.build.day)vellBuilt();
  while(VELL.meet<day)vellMeeting(VELL.meet);vellSync()}
// ---- supper for whoever lives there. Out of the store first
function vellMeal(n){if(VELL.food<1)return false;VELL.food--;return true}
// ---- the slate
function vellBallot(){VELL.vote=null;VELL.talk={};if(VELL.force==='out'&&VELL.in){VELL.ballot={k:'out'};return}if(VELL.asked&&!VELL.in){VELL.ballot={k:'in'};return}
  if(VELL.todo||VELL.build){VELL.ballot={k:'none'};return}
  const L=Object.keys(VELL_BUY).filter(k=>!vellHas(k)&&(k!=='lock'||VELL.robbed));if(!L.length){VELL.ballot={k:'none'};return}
  L.sort((a,b)=>hashStr(a+VELL.n)-hashStr(b+VELL.n));if(VELL.robbed&&L.includes('lock'))L.sort((a,b)=>(b==='lock')-(a==='lock'));VELL.ballot={k:'buy',o:L.slice(0,2)}}
const optName=o=>o==='save'?SAVE_W:VELL_BUY[o].w,ballotText=()=>{const b=VELL.ballot;return!b||b.k==='none'?'':b.k==='buy'?`${b.o.map(o=>VELL_BUY[o].n+` ($${VELL_BUY[o].cost})`).join(', or ')}`:b.k==='in'?'whether you get a vote here, and some ground':'whether you can stay'};
// how much somebody wants a thing
function vellWants(n,o){const s=n.soul||(n.soul=makeSoul(n)),g=n.role==='vellGuard',T=VELL.talk[n.name],w={rifle:g?.72:s.courage*.65,wire:.3+(1-s.courage)*.5,ditch:n.role==='vellFarmer'||n.role==='vellCook'?.8:.2+s.generosity*.5,lamps:s.sociability*.85,lock:.35+s.greed*.5,save:.12+s.greed*.55}[o]||0;return w+(hashStr(n.name+o+VELL.n)-.5)*.35+(T&&T.o===o?T.d:0)}
const vellPick=n=>[...VELL.ballot.o,'save'].map(o=>[vellWants(n,o),o]).sort((a,b)=>b[0]-a[0]);
const vellYes=n=>{const o=(n.opinion||0)+(hashStr(n.name+VELL.n)-.5)*8;return VELL.ballot.k==='in'?o+Math.min(8,VELL.cr-VELL_CFG.need)>=VELL_CFG.yes:o>=-4};
// ---- six in the evening, by the church
function vellMeeting(d){const F=vellFolk(),b=VELL.ballot,was=VELL.n;let tell=[];if(!F.length){VELL.meet=d+VELL_CFG.every;return}
  // the count
  const wk=.35+Math.random()*.8;let got=0,who=0;for(const n of F){const m=vellGives(n,wk);if(m){got+=m;who++}}VELL.chest+=got;
  if(VELL.wk>0||VELL.work>0){VELL.dry=0;for(const n of F)regard(n,VELL.in?2:1)}else if(VELL.in){VELL.dry++;if(VELL.dry>=2)for(const n of F)regard(n,-3)}
  // the watch first
  const W=F.filter(n=>n.role==='vellGuard'),un=[];for(const n of W.slice().sort((a,c)=>(VELL.unpaid.includes(c.name)?1:0)-(VELL.unpaid.includes(a.name)?1:0))){if(VELL.chest>=VELL_CFG.pay){VELL.chest-=VELL_CFG.pay;n.cash=(n.cash|0)+VELL_CFG.pay+4}else un.push(n.name)}   // the other $4 is their share of the harvest, same as anybody
  VELL.unpaid=un;VELL.off=un.filter(x=>!GUNS[(byName(x)||{}).gun]).slice(0,2);VELL.dark=0;if(vellHas('lamps')){if(VELL.chest>=VELL_CFG.oil)VELL.chest-=VELL_CFG.oil;else VELL.dark=1}
  // the vote
  if(b&&b.k==='buy'){const c={};for(const o of[...b.o,'save'])c[o]=0;for(const n of F)c[vellPick(n)[0][1]]++;if(VELL.in&&VELL.vote)c[VELL.vote]++;const R0=Object.entries(c).sort((x,y)=>y[1]-x[1]),tie=R0[0][1]===R0[1][1],win=tie?'save':R0[0][0];if(win!=='save')VELL.todo={k:win};
    tell.push(`Vell voted: ${R0.filter(x=>x[1]).map(x=>`${x[1]} for ${optName(x[0])}`).join(', ')}.${tie?' A tie, so they will have to do it again.':''}`);VELL.lastVote={o:win,mine:VELL.vote,tie}}
  else if(b&&b.k==='in'){const y=F.filter(vellYes).length,ok=y*2>F.length;VELL.asked=0;if(ok)vellJoin();else VELL.outDay=day-7;tell.push(ok?`Vell voted you in, ${y} to ${F.length-y}. You have a vote, and four rows south of the road.`:`Vell voted on you, and it was ${y} for and ${F.length-y} against. They will hear you again in a few days.`)}
  else if(b&&b.k==='out'){const y=F.filter(vellYes).length;VELL.force=0;if(y*2>F.length)tell.push(`Vell voted on you. ${y} to ${F.length-y}, you can stay.`);else{vellOut();tell.push(`Vell voted on you. ${F.length-y} to ${y}, you have to give up your rows and your vote.`)}}
  // what was voted for, if the money is there. Keep a little back for the watch
  if(VELL.todo&&!VELL.build&&VELL.chest>=VELL_BUY[VELL.todo.k].cost+VELL_CFG.keep){VELL.chest-=VELL_BUY[VELL.todo.k].cost;VELL.build={k:VELL.todo.k,day:d+2};VELL.todo=null}
  const sup=!un.length&&VELL.chest>=VELL_CFG.supper+VELL_CFG.keep&&VELL.food>=F.length;if(sup){VELL.chest-=VELL_CFG.supper;VELL.food-=Math.round(F.length*.5);for(const n of F)n.hunger=0}
  VELL.last={day:d,got:got+VELL.wk,who:who+(VELL.wk?1:0),kind:un.length?'thin':sup?'good':'plain'};VELL.n=was+1;VELL.meet=d+VELL_CFG.every;VELL.wk=0;VELL.work=0;
  const here=inVell(520)&&day===d&&!P.lvl;if(here){const m=F.find(n=>n.leader)||F[0];if(un.length)bubble(m,`The chest is short. ${firstOf(un[0])}, can you do without this week?`);else if(sup)bubble(m,'That is everything. Sit down, there is supper.');else bubble(m,'That is everything. Good night, all.');
    if(sup){P.hunger=0;for(const n of F)if(dist(n,P)<420)regard(n,2);tell.push('There was supper after, and you ate with them.');if(!VELL.seen.supper){VELL.seen.supper=1;jot('Sat down to supper with all of Vell.')}}}
  VELL.ballot=null;vellBallot();vellSync();for(const n of F){n.round=null;n.needPath=true}
  if(tell.length){if(here)vellTell(tell.join(' '));else if(VELL.in||b&&b.k!=='buy')VELL.tell=tell.join(' ')}}
function vellTell(t){msg(t);if(/^Vell voted you in/.test(t))jot('Vell voted me in. I have a vote and four rows.');else if(/give up your rows/.test(t))jot('Vell voted me out.');VELL.tell=null}
function vellBuilt(){const k=VELL.build.k;VELL.build=null;VELL.done[k]=day;if(k==='rifle'){const g=vellFolk().filter(n=>n.role==='vellGuard'&&!GUNS[n.gun]).sort((a,b)=>(b.soul?b.soul.courage:0)-(a.soul?a.soul.courage:0))[0];if(g){equipNPC(g,'piperifle');VELL.off=VELL.off.filter(x=>x!==g.name)}}
  const r=addNews(VELL_BUY[k].did,VELL_BUY[k].did.replace(/\.$/,', and they argued about it for a month.'),null,null,null,0);for(const n of vellFolk())(n.knownNews=n.knownNews||[]).push(r.id);if(VELL.in&&VELL.lastVote&&VELL.lastVote.mine===k)jot(`${VELL_BUY[k].did} I voted for it.`);if(VELL.ballot&&VELL.ballot.k==='none')vellBallot()}
function vellJoin(){VELL.in=1;VELL.inDay=day;VELL.dry=0;VELL.seed=VELL_CFG.beds;VELL.plot={n:0,g:0,t:day};vellSync()}
function vellOut(){VELL.in=0;VELL.plot=null;VELL.cr=0;VELL.days=[];VELL.vote=null;VELL.force=0;VELL.asked=0;VELL.outDay=day;if(VELL.ballot&&VELL.ballot.k!=='buy'){VELL.ballot=null;vellBallot()}vellSync()}
const vellDid=c=>{VELL.cr+=c;if(!VELL.days.includes(day))VELL.days.push(day)};
// ---- while you are about
const WHY_NOT=['And who pays the watch while you are buying that?','We said that last month.','I am only asking what it costs.','Let them finish.'];
function vellTick(dt){if(!started)return;vellT-=dt;if(vellT<=0){vellT=1;
    if(VELL.tell&&inVell(900)&&!worldHeld()&&!TRADE)vellTell(VELL.tell);
    for(const nm of VELL.names){const c=STAND.crimes[nm];if(!c||VELL.seen['c'+nm]===c.day+'|'+c.dead)continue;VELL.seen['c'+nm]=c.day+'|'+c.dead;if(c.dead){const had=VELL.in;vellOut();VELL.outDay=day+30;if(had)VELL.tell=`Vell did not need to vote. ${nm} is dead, and your rows are somebody else's.`}else if(VELL.in&&VELL.force!=='out'){VELL.force='out';VELL.ballot=null;vellBallot()}else VELL.cr=0}
    const on=day===VELL.meet&&clock>=VELL_CFG.hour-.5&&clock<VELL_CFG.end;
    if(on){const c=vellAt(VELL_CFG.ring),F=vellFolk().filter(n=>!n.pf&&!n.following&&!(n.threatT>now)),watch=F.filter(n=>n.settlerGuard).slice(0,2);let i=0;for(const n of F){if(watch.includes(n))continue;const a=Math.PI*(.06+.88*(i++)/Math.max(1,F.length-watch.length-1));if(!n.round)n.round={x:c.x+Math.cos(a)*104,y:c.y+20+Math.sin(a)*62};else if(!n.path.length&&!(n.talkT>0)&&Math.hypot(n.x-n.round.x,n.y-n.round.y)<40)n.aim=Math.atan2(c.y-40-n.y,c.x-n.x)}}
    else if(!(wireT>now))for(const n of G)if(n.round&&n.settlement==='Vell'){n.round=null;n.needPath=true}
    if(on&&clock>=VELL_CFG.hour&&inVell(460)&&!TRADE&&!worldHeld()){vellSayT-=1;if(vellSayT<=0){vellSayT=7;const L=vellFolk().filter(n=>n.round&&!n.path.length),b=VELL.ballot,n=L[vellSayI++%Math.max(1,L.length)];if(n){let t=pick(WHY_NOT);if(b.k==='buy'){const o=vellPick(n)[0][1];t=o==='save'?pick(WHY_NOT.slice(0,3)):VELL_BUY[o].s[vellSayI%2]}else if(b.k!=='none')t=vellYes(n)?b.k==='in'?'They have put the work in. I have seen it.':'I say let it lie.':b.k==='in'?'I hardly know them. That is all I am saying.':'I don\'t want it happening twice.';bubble(n,t)}}}
    if(day>VELL.meet||day===VELL.meet&&clock>=VELL_CFG.end)vellMeeting(VELL.meet)}
  if(vellHas('wire'))vellWire()}
// cans on a wire. One of the dead has to really walk into it
function vellWire(){if(wireT>now||!inVell(1900))return;for(const z of Z){if(z.dormant)continue;for(const w of VELL_CFG.wires){const x0=w[0]*TS+16,y0=w[1]*TS+16,x1=w[2]*TS+16,y1=w[3]*TS+16;if(z.x<x0-12||z.x>x1+12||z.y<y0-12||z.y>y1+12)continue;if(Math.hypot(z.x-z.vwX,z.y-z.vwY)<60)continue;z.vwX=z.x;z.vwY=z.y;wireT=now+25;
    sfx('clink',1,z.x,z.y);capt('wire','cans rattling',z.x);makeNoise(z.x,z.y,150,false);
    for(const n of vellFolk()){n.alarmT=Math.max(n.alarmT||0,now+20);if(n.settlerGuard)n.threatT=now+20}
    for(const g of vellFolk().filter(n=>n.settlerGuard&&!n.pf).sort((a,b)=>dist(a,z)-dist(b,z)).slice(0,3)){const c=vellAt(VELL_CFG.ring),a=Math.atan2(c.y-z.y,c.x-z.x)+(Math.random()-.5),s=openNear(z.x+Math.cos(a)*120,z.y+Math.sin(a)*120,50);if(s){g.round={x:s.x,y:s.y};g.needPath=true}}return}}}
// ---- the chest and the slate
function vellChest(){vellWhen();const L=VELL.last,b=VELL.ballot,n=VELL.meet-day,W=vellFolk().filter(g=>g.role==='vellGuard').length,when=n<=0?'this evening':n===1?'tomorrow evening':`in ${n} days`,has=P.cash;
  if(!VELL.seen.slate){VELL.seen.slate=1;jot('Vell has a chest by the church. Nobody has to put anything in it.')}
  const T=[`$${VELL.chest} in the chest. ${vellHas('lock')?'Maren has the key.':'There is no lock on it.'} The watch costs $${W*VELL_CFG.pay} a week.`];
  if(L)T.push(`Last count, ${L.who} ${L.who===1?'person':'people'} put in $${L.got}. ${L.kind==='thin'?`Not enough. ${VELL.off.length?VELL.off.map(firstOf).join(' and ')+(VELL.off.length>1?' are':' is')+' in the fields this week.':'Some of the watch went without.'}`:L.kind==='good'?'Everybody was paid, and there was supper.':'Everybody was paid.'}`);
  if(VELL.todo)T.push(`Voted for and not paid for yet: ${VELL_BUY[VELL.todo.k].n}, $${VELL_BUY[VELL.todo.k].cost}.`);if(VELL.build)T.push(`Being done now: ${VELL_BUY[VELL.build.k].n}.`);
  T.push(`They count it and vote ${when} at six.${ballotText()?` On the slate: ${ballotText()}.`:' Nothing on the slate.'}${VELL.in&&b.k==='buy'?VELL.vote?` You are down for ${optName(VELL.vote)}.`:' You have not voted.':''}`);
  const B=[['Put money in',()=>popup('The chest',`You have $${P.cash}.`,[...[1,3,5,10].map(m=>[`$${m}`,()=>vellGive(m),has<m]),['Not now']]),has<1]];
  if(VELL.in&&b.k==='buy')B.push(['Vote',()=>popup('The slate','One mark each.',[...[...b.o,'save'].map(o=>[o==='save'?'Keep the money':VELL_BUY[o].w.replace(/^the /,'The '),()=>{VELL.vote=o;sfx('click');msg(`You are down for ${optName(o)}.`)}]),['Not now']])]);
  if(!vellHas('lock')&&VELL.chest>0)B.push([`Take the $${VELL.chest}`,vellRob]);B.push(['Leave it']);popup('The chest by the church',T.map(t=>`<p>${t}</p>`).join(''),B)}
const vellSaw=()=>vellFolk().filter(n=>!asleepNow(n)&&Math.hypot(n.x-P.x,n.y-P.y)<280&&los(n.x,n.y-12,P.x,P.y-12));
function vellGive(m){if(P.cash<m)return;P.cash-=m;VELL.chest+=m;VELL.wk+=m;sfx('coins');const first=VELL.gaveDay!==day;if(first){VELL.gaveDay=day;vellDid(Math.min(3,1+m/4));for(const n of vellSaw())regard(n,Math.min(3,1+m/5))}msg(`You put in $${m}. There is $${VELL.chest} in the chest.`)}
function vellRob(){const m=VELL.chest,S=vellSaw();VELL.chest=0;P.cash+=m;VELL.robbed=day;sfx('coins');jot(S.length?`Took $${m} out of the chest in Vell. ${S[0].first} saw me do it.`:`Took $${m} out of the chest in Vell. Nobody saw.`);
  if(S.length){bubble(S[0],'That is not yours. That is everybody\'s.');VELL.cr=0;deed('chest',{by:vellFolk(),text:`That one from Pine Street emptied the chest in Vell. $${m}, in front of everybody.`});if(VELL.in){VELL.force='out';VELL.ballot=null;vellBallot()}}
  else{const r=addNews(`Somebody emptied the chest in Vell. $${m} gone.`,'They say Maren Calloway lost the Vell money at cards.',null,null,null,0);for(const n of vellFolk())(n.knownNews=n.knownNews||[]).push(r.id);if(VELL.ballot.k==='buy'&&!VELL.ballot.o.includes('lock')){VELL.ballot=null;vellBallot()}}}
// ---- your rows
function vellRows(){const p=VELL.plot;if(!p)return;const have=VELL.seed+invCount('veg'),B=[];let t;if(p.h){t=`Somebody has been over your rows with a hoe. It was ${firstOf(p.h)}.`;const n=byName(p.h);if(n)regard(n,1);p.h=''}
  if(!p.n){t=(t?t+' ':'')+(have?`Bare ground, turned and ready. You have ${have} to cut up for seed.`:'Bare ground. You need vegetables to cut up for seed. Tilda may have some over.');const m=Math.min(VELL_CFG.beds,have);B.push([m?`Plant ${m} ${m===1?'row':'rows'}`:'Plant',()=>startAction('plot',3,'Planting',()=>{let k=m;const s=Math.min(k,VELL.seed);VELL.seed-=s;k-=s;if(k)invRemove('veg',k);invDirty=1;VELL.plot={n:m,g:0,c:0,d:0,t:day};sfx('cloth')}),!m])}
  else if(p.g>=VELL_CFG.ripe){const q=p.n*(2+Math.round(clamp((p.c||0)/Math.max(1,p.d||1),0,1)*1));t=(t?t+' ':'')+'They are ready to come up.';B.push(['Dig them up',()=>startAction('plot',3,'Digging',()=>{const left=invAdd('veg',q);if(left)items.push({x:P.x,y:P.y+12,kind:'veg',n:left});VELL.plot={n:0,g:0,t:day};sfx('cloth');msg(`${q} out of the ground${left?`, and ${left} more than you can carry`:''}.`);if(!VELL.seen.crop){VELL.seen.crop=1;jot('Dug up the first thing I ever grew here. Nobody came for a share of it.')}})])}
  else{const d=Math.ceil(VELL_CFG.ripe-p.g),on=p.t===day&&p.w===day;t=(t?t+' ':'')+`${p.n} ${p.n===1?'row':'rows'}. About ${d} ${d===1?'day':'days'} to go if they are looked after.${vellHas('ditch')?' The ditch does the watering.':''}`;if(!vellHas('ditch'))B.push([on?'Done for today':'Hoe and water',()=>startAction('plot',3,'Hoeing',()=>{p.t=day;p.w=day;sfx('cloth')}),on])}
  popup('Your rows',t,[...B,['Leave them']])}
// ---- talking
function vellSay(n){const L=VELL.last,nm=n.name,d=day-(L?L.day:-9);if(Math.random()<.35)return'';const S=[];
  if(VELL.off.includes(nm))S.push('The chest was short, so I am in the beans this week. Nobody is angry. The beans are glad of me.');else if(VELL.unpaid.includes(nm))S.push('No pay this week. I still stood my watch. Where else would I stand?');
  if(VELL.robbed&&day-VELL.robbed<6)S.push('We never had a lock on it. I don\'t know whether that was stupid or the best thing about us.');
  if(VELL.in&&VELL.dry>=2)S.push('I didn\'t see you at the chest again. Nobody is asking. I am only saying what I saw.');
  if(L&&d<4&&L.kind==='good')S.push('Good count this week. We had a supper, and Ruth let people have seconds.','Everybody paid, and some left over. I don\'t trust it, but I ate the pie.');
  if(VELL.todo)S.push(`We voted for ${optName(VELL.todo.k)}. Now we only have to find the money.`);if(VELL.build)S.push(`They are starting on ${optName(VELL.build.k)}. Two months of talk and two days of work.`);
  if(vellHas('ditch')&&n.role==='vellFarmer')S.push('I have not carried a bucket since that ditch went in. My arms don\'t know what to do.');if(vellHas('lamps')&&VELL.dark)S.push('No money for oil, so the lamps are out. We have seen dark before.');
  if(VELL.meet===day&&clock<18)S.push('Meeting this evening, by the church. Bring something to sit on.');return S.length?pick(S):''}
const BEND={kind:['Well, if you think so. I hadn\'t looked at it like that.','I hear you. But I have slept on it already.'],blunt:['Fine. That makes sense. Don\'t let it go to your head.','No. Ask me about something else.'],joke:['Go on, then. I only picked the other one because it was nearer.','Ha! No. But I liked how you said it.'],quiet:['...All right.','No.']};
function tkVell(n,O){vellWhen();const b=VELL.ballot,nm=n.name,v=voiceOf(n).l;
  if(n.leader&&!daily('how '+nm).on)O.push({t:'How do things get decided here?',f:()=>{daily('how '+nm).set();tkSay('By everybody, slowly. Nobody has to pay. There is a chest by the church, and you put in what you can, or you don\'t. Once a week we count it, pay the watch, and vote on what is left. I hold the slate. That is all an elder does.')}});
  if(n.leader&&!VELL.in&&!VELL.asked)O.push({t:'Could I have a place here?',f:()=>{const w=VELL.cr<VELL_CFG.need,d=VELL.days.length<VELL_CFG.days;if(day<VELL.outDay+10&&VELL.outDay>-90){tkSay('Not yet. People have only just finished talking about you. Let some days go by.');return}
      if(w||d){tkSay(w?'I don\'t decide that, and they don\'t know you. Tilda can always use somebody in the fields. Put in a day or two, and put something in the chest if you have it. Then ask me again.':'One good day is a good day. Come back and do another.');return}
      VELL.asked=1;VELL.ballot=null;vellBallot();jot('Asked for a place in Vell. They will vote on it.');const k=VELL.meet-day;tkSay(`Then I will write it on the slate. They vote ${k<=0?'this evening':k===1?'tomorrow evening':`in ${k} days`}. You don\'t get a vote on that one. Talk to people. Let them have a look at you.`)}});
  if(b.k==='buy'&&!n.newcomer)O.push({t:'How are you going to vote?',f:()=>{const L=vellPick(n),o=L[0][1];tkSay(o==='save'?'I am for keeping it. There is always a worse week coming.':VELL_BUY[o].s[Math.floor(hashStr(nm+VELL.n)*2)],[...(VELL.talk[nm]?[]:L.slice(1).map(([w,k])=>({t:k==='save'?'I think we should keep the money.':`I'd sooner see ${optName(k)}.`,f:()=>{const gap=L[0][0]-w,ok=gap<.05+Math.max(0,n.opinion||0)/130;VELL.talk[nm]={o:ok?k:'',d:ok?gap+.02:0};if(!ok)regard(n,-1);tkSay(BEND[v][ok?0:1])}}))),{t:'Fair enough.',f:()=>tkSay(v==='joke'?'It is, isn\'t it? That is what is wrong with it.':'We will see on the night.')}])}});
  if(b.k==='in'&&!daily('me '+nm).on)O.push({t:'Will you vote for me?',f:()=>{daily('me '+nm).set();const y=vellYes(n);tkSay(y?{kind:'I was going to anyway.',blunt:'Yes. You work. That is enough.',joke:'I might. There is nobody else to vote for.',quiet:'Yes.'}[v]:{kind:'I would like to know you a bit better first, dear.',blunt:'No. I don\'t know you, and you are asking me for ground.',joke:'Ask me again when I can remember your face.',quiet:'I don\'t know you.'}[v])}});
  if(n.role==='vellFarmer'&&!SHOPS[n.role]&&nm==='Tilda Marsh'){if(VELL.workDay!==day&&clock>=6&&clock<16)O.push({t:'Put me to work. (Three hours)',f:()=>vellWork(n)});
    if(VELL.in&&VELL.plot&&!VELL.plot.n&&VELL.seed+invCount('veg')<1)O.push({t:'Could you spare anything to plant?',f:()=>{VELL.seed=2;regard(n,-1);tkSay('Two. They have eyes on them already, so cut them small. Give me two back when yours come up, or don\'t.')}})}
  if(n.role==='vellCook'&&VELL.ate!==day&&(P.hunger||0)>.25)O.push({t:'Is there anything in the pot?',f:()=>{if(VELL.food<1){tkSay('I scraped it this morning. There is nothing in it but the spoon.');return}if(!VELL.in&&VELL.bowls>VELL.cr+2){tkSay('You have had a few out of this pot now. Go and ask Tilda for a hoe, and then come back and I will fill it to the top.');return}
      VELL.ate=day;VELL.bowls++;VELL.food--;P.hunger=Math.max(0,(P.hunger||0)-.6);sfx('can');tkSay(VELL.in?'There is always a bowl for you. Sit down.':'Here. Nobody goes past hungry. What you do about it afterwards is up to you.')}})}
function vellWork(n){if(Z.some(z=>z.state==='chase')){tkSay('Not with that about.');return}closeTrade();VELL.workDay=day;VELL.work++;clock+=3;npcSnap();updDuties(999);P.hunger=Math.min(.95,(P.hunger||0)+3*SURV.hunger*1.3);P.thirst=Math.min(.95,(P.thirst||0)+3*SURV.thirst);countySleep(3);dayFade=2;VELL.food+=4;const l=invAdd('veg',2);vellDid(2.5);regard(n,5);for(const q of vellFolk())if(q!==n)regard(q,2);
  msg(`Three hours with a hoe.${l<2?` Tilda gives you ${2-l===1?'one':'two'} out of the row.`:''}`);if(!VELL.seen.work){VELL.seen.work=1;jot('Hoed beans in Vell with Tilda. It was the first day in a while that nobody wanted anything.')}}
// ---- giving up the cottage. Somebody with a place in Vell and nothing in Warwick owes Warwick nothing
const leftWarwick=()=>!!VELL.in&&!RENT.active&&!PROPERTIES.some(p=>p.playerOwned&&p.registered);
function tkGiveUp(n,O){if(n.role!=='landlord'||!ofWarwick(n)||!VELL.in||!RENT.active)return;const o=RENT.balance;O.push({t:'I\'m giving up the cottage. I have a place in Vell.',off:o>0,sub:o>0?`You owe $${o}`:'',f:()=>tkSay('Vell. Well. They will have you digging. Leave the key on the nail, and take what you want out of the chest before I let it.',[{t:'(Give her the key.)',f:()=>{RENT.active=false;RENT.balance=0;RENT.overdueSince=null;RENT.history.push({day,type:'left',note:'Gave up the cottage.'});sfx('clink');jot('Gave Prudence the key to the cottage. No more rent, and no more levy.');tkSay('That is that, then. You were not the worst of them.')}},{t:'I\'ll keep it a while longer.',f:()=>tkSay('I thought you might.')}])})}
// ---- pictures
function drawVell(s){if(s.kind!=='vchest')return;const [x,y]=scr(s.x,s.y+12);rect(x-20,y-1,42,4,'rgba(0,0,0,.35)');
    rect(x-19,y-22,38,23,'#0e0b09');rect(x-18,y-21,36,21,'#5c4630');rect(x-18,y-21,36,8,'#74593c');rect(x-18,y-21,36,2,'#8a6c48');rect(x-18,y-13,36,1,'#2a1e14');rect(x-13,y-21,3,21,'#3c3c38');rect(x+10,y-21,3,21,'#3c3c38');rect(x-18,y-2,36,2,'#3e2e20');if(vellHas('lock')){rect(x-3,y-15,6,7,'#0e0b09');rect(x-2,y-14,4,5,'#8a8a80')}
    rect(x+26,y-44,3,46,'#0e0b09');rect(x+27,y-44,1,45,'#5a4630');rect(x+16,y-52,24,21,'#0e0b09');rect(x+17,y-51,22,19,'#6a5238');rect(x+19,y-49,18,15,'#2c302e');for(let i=0;i<4;i++)rect(x+21,y-47+i*3,6+(i*5%9),1,'#a8aca0')}
function drawRows(){const [px,py]=scr(VELL_CFG.plot[0]*TS,VELL_CFG.plot[1]*TS);
  rect(px,py,128,66,'#3a2c20');for(let r=0;r<4;r++){const ry=py+3+r*16;rect(px+2,ry,124,6,'#4c3a2a');rect(px+2,ry,124,2,'#5c4835');rect(px+2,ry+8,124,5,'#2c2118')}
  for(const [a,b] of [[-2,-2],[127,-2],[-2,66],[127,66]]){rect(px+a,py+b-12,4,14,'#0e0b09');rect(px+a+1,py+b-11,2,12,'#7a6244')}rect(px+1,py-9,126,1,'#8a8068');if(vellHas('ditch')){rect(px-40,py+72,172,6,'#2a2018');rect(px-40,py+74,172,3,'#4a5c60')}
}
function drawCrop(r){const p=VELL.plot,[px,py]=scr(VELL_CFG.plot[0]*TS,VELL_CFG.plot[1]*TS),f=clamp(p.g/VELL_CFG.ripe,0,1),h=4+13*f|0;for(let i=0;i<8;i++){const k=(i*7+r*5)%3,gx=px+9+i*15+(k-1)*2,gy=py+8+r*16;rect(gx-1,gy-h-1,4,h+1,'#16190e');rect(gx,gy-h,2,h,'#4e6a34');if(f>.25){rect(gx-4,gy-h+1,4,3,'#3e5428');rect(gx+2,gy-h+3,4,3,'#5e7a3c')}if(f>.6){rect(gx-5,gy-h+6,5,3,'#4e6a34');rect(gx+2,gy-h-2,3,3,'#6e8a44')}}}
function vellExtras(addE,x0,y0,w,h){const p=VELL.plot,X0=VELL_CFG.plot[0]*TS,Y0=VELL_CFG.plot[1]*TS;if(VELL.in&&p&&X0+180>x0&&X0-60<x0+w&&Y0+100>y0&&Y0-40<y0+h){addE(VELL_CFG.plot[1]-1,drawRows,Y0-1);for(let r=0;r<(p.n||0);r++){const Y=Y0+8+r*16;addE(Y/TS|0,()=>drawCrop(r),Y)}}
  if(!vellHas('wire'))return;for(const q of VELL_CFG.wires){const ax=q[0]*TS+16,ay=q[1]*TS+16,bx=q[2]*TS+16,by=q[3]*TS+16;if(bx<x0-60||ax>x0+w+60||by<y0-60||ay>y0+h+60)continue;const up=ax===bx,len=up?by-ay:bx-ax,n=Math.round(len/112);
    for(let i=0;i<=n;i++){const X=up?ax:ax+len*i/n,Y=up?ay+len*i/n:ay,f=i<n?len/n:0;addE(Y/TS|0,()=>{const [x,y]=scr(X,Y);if(f){for(let k=4;k<f;k+=4){const s=Math.sin(k/f*Math.PI)*4|0;up?rect(x,y-20+k+s,1,4,'#8a8a80'):rect(x+k,y-20+s,4,1,'#8a8a80')}for(let k=1;k<4;k++){const u=f*k/4,s=(Math.sin(k/4*Math.PI)*4|0)+1,cx0=up?x:x+u,cy0=up?y-20+u:y-20+s;rect(cx0-3,cy0,6,8,'#0e0b09');rect(cx0-2,cy0+1,4,6,k%2?'#8c8678':'#7a5a44')}}rect(x-2,y-24,5,25,'#0e0b09');rect(x-1,y-23,3,23,'#6a5238');rect(x-1,y-23,1,23,'#86694a')},Y)}}}
