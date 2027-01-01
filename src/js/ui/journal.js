// ---------- the journal: it writes itself. Also holds what people told you and the notes you have found ----------
P.journal=[];P.notes=[];P.seen={};
const JR={open:false,tab:'log',note:null},jrEl=document.getElementById('journal');
function jot(t){const l=P.journal[0];if(l&&l.t===t)return;P.journal.unshift({d:day,h:Math.round(clock*10)/10,t});if(P.journal.length>140)P.journal.length=140;if(JR.open)renderJournal()}
// the dead who stayed down, and what they had on them. None of them knew what caused it either
const NOTES=[
  ['A letter, never sent','Martha. I could not make it to Vell. My leg is bad and it is getting dark. Tell the children I was nearly there. You know what to do if I come home wrong.'],
  ['A page from a ledger','It was the water. Every house on our well went in one week. I have told them and told them. Do not drink anything that has not been boiled.'],
  ['Written on a hymn sheet','He opened the graves as He said He would. We only misjudged who would be sent back. I am not afraid. I am only tired.'],
  ['A folded paper','Walt was bit on Tuesday and dead by Friday. He got up Saturday. So it is the bite. It has to be the bite. I was bit on Monday.'],
  ['Pencil, on the back of a label','Three days on this road and I have heard someone walking behind me every night. I turn around and there is nobody. I have stopped turning around.'],
  ['A child\'s copybook','Papa says do not go in the Pruitts house. Papa says they are sick. I saw Mrs Pruitt at the window and she waved so I think she is better now.'],
  ['A doctor\'s card','Patient complained of burning in the hands and feet. No fever. No bite. Family of six, all the same. I have no name for this.'],
  ['A torn almanac page','Wet spring, wet summer. Poor year for wheat. The margin reads: buyers took the lot anyway. Nobody is asking questions this year.'],
  ['A card in a wallet','If found, please burn me. Do not bury me. I have paid Mr Gandy two dollars for the kerosene.'],
  ['A letter, water stained','The radio said a comet. The radio said a gas from Europe. Then the radio said nothing. I liked it better when it said a comet.'],
  ['Notes for a sermon','If it is a judgement, why did it take the Coopers, who never missed a Sunday, and leave the Teagues, who never came once and live on potatoes?'],
  ['Scratched on a tin plate','Told them I saw lamps in the field. No lamps. Told them I heard my brother. He is ten years dead. They have put me out until I am right again.'],
  ['A scavenger\'s list','Rooke, done. Depot, twice. Millbrook, nearly. Remember: not the house with the blue door. Remember: NOT the house with the blue door.'],
  ['A wedding photograph','On the back: Anna and Frank, 1931. Below it, in different ink: We had one good year.'],
  ['A railway telegram','HOLD ALL CARS AT CALDER STOP DO NOT UNLOAD STOP AWAIT INSTRUCTION. Nobody has written the instruction in.'],
  ['A note under a stone','He asked me to make sure of him and I did. He was my friend. If you are reading this, he is not going to get up. Leave him be.'],
  ['A guard\'s roster, folded small','Went to relieve Tom at six. Tom was not there. I did not report it, because I was late myself. Nobody has asked me yet.'],
  ['A bill of sale','One mule, sound, forty dollars. Below it, in pencil: she knew before I did. She would not go past the elevator for anything.'],
  ['A letter, never finished','You said to wait until spring and ask you then. It is spring. I am on my way. I have been practising what to say and I think I have it now.'],
  ['A list of names','Seven names. Six are crossed out. The seventh is in the same hand as the rest.'],
  ['A trader\'s account book','Flour, six sacks, paid. Third customer this month to say it tastes of pennies. Knocked a dollar off. They always come back.'],
  ['Pasted inside a hat','Property of D. Coyle. If you have this hat then you have met him. He was good company.'],
  ['Instructions, in capitals','IF THE DOG BARKS TWICE IT IS THEM. IF THE DOG STOPS BARKING IT IS ALSO THEM.'],
  ['A clipping from the Herald','WALL HOLDS NINTH WINTER. Somebody has underlined WALL, and then HOLDS, and written next to it: for who?'],
  ['A prayer card, both sides used','Front: Saint Jude, patron of lost causes. Back: 2 candles, lamp oil, ask Mabel re: bread. Do NOT tell her about the hand.'],
  ['Behind the blue door',''],['Written on a rifle sling',''],['Under the front step of the chapel',''],['On the back of a bank slip',''],['A teller\'s daybook','']];
// which ones are recent, and lie with whoever was carrying them. The rest were written in the first year and have not moved since
const ROAD_NOTES=[0,3,4,8,11,12,15,16,17,18,19,20,21,22,23,24,26,28],OLD_NOTES=[[1,['GENERAL STORE','MERCANTILE','HOUSE']],[2,['CHURCH','HOUSE']],[5,['SCHOOL','HOUSE']],[6,['DRUGS','HOUSE']],[7,['FEED & SEED','FARMHOUSE','HOUSE']],[9,['HOUSE']],[10,['CHURCH','HOUSE']],[13,['HOUSE']],[14,['DEPOT','BRICK']]];
const CORPSES=[];
// papers inside buildings, and the few that lead somewhere
const PAPERS=[],TRAILS=[];
function placeCorpses(){const rnd=seeded(5150),S=SPOTS.filter(([x,y])=>!inDist(x,y,0,0,6)).map(s=>[rnd(),s]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]).sort((a,b)=>Math.hypot(a[0]-TOWN.cx,a[1]-TOWN.cy)-Math.hypot(b[0]-TOWN.cx,b[1]-TOWN.cy)),step=Math.max(1,Math.floor(S.length/ROAD_NOTES.length));
  const first=[12,26,28],order=[...first,...ROAD_NOTES.filter(n=>!first.includes(n)).map(i=>[rnd(),i]).sort((a,b)=>a[0]-b[0]).map(a=>a[1])],near=order.splice(0,3);order.splice(1,0,near[0]);order.splice(4,0,near[1]);order.splice(6,0,near[2]);
  order.forEach((ni,i)=>{const s=S[Math.min(S.length-1,i*step)];if(!s)return;for(let t=0;t<80;t++){const x=s[0]+Math.round((rnd()-.5)*(10+t/4)),y=s[1]+Math.round((rnd()-.5)*(10+t/4));if(tAt(x,y)!==T.GROUND||tAt(x+1,y)!==T.GROUND||tAt(x-1,y)!==T.GROUND||[0,1,-1,2,-2].some(q=>[0,1,-1,2,-2].some(p=>CTILE.has((y+q)*MW+x+p))))continue;
      CORPSES.push({n:ni,x:x*TS+16,y:y*TS+20,dir:rnd()<.5?1:-1,id:8800+ni,kind:'ground',meth:'shot',look:npcLook(rnd()<.35?'f':'m',{pack:0})});break}})}
const TRADE_SIGN={bank:'BANK',drug:'DRUGS',general:'GENERAL STORE',trading:'GENERAL STORE',church:'CHURCH',school:'SCHOOL',depot:'DEPOT',station:'DEPOT',hotel:'HOTEL',cafe:'CAFE',barn:'BARN'};
const bSign=b=>b.trade?TRADE_SIGN[b.trade]||(b.outlying?'FARMHOUSE':b.kind==='SHOP'?'SHOP':'HOUSE'):b.sign||b.kind||(b.brick?'BRICK':'HOUSE');
function placePapers(){const rnd=seeded(1932),from=(f,d)=>{const L=buildings.filter(b=>!b.upper&&b.doors&&b.doors.length&&f(b)&&openAt(b.x+b.w/2,b.y+b.h/2)&&!(d&&!(b.x>=d.x0&&b.x<=d.x1&&b.y>=d.y0&&b.y<=d.y1))&&!nearW(b.x-3,b.y-3,b.w+6,b.h+6)&&!used.has(b)&&inner(b).length>3);if(!L.length)return null;const b=L[(rnd()*L.length)|0];used.add(b);return b},used=new Set(),towns=DISTRICTS.filter(d=>d.tier>0&&!d.noMap&&!d.way&&d.name!=='Warwick'&&!SETTLEMENT_DEFS.some(s=>s.name===d.name)&&openDist(d)),TN=n=>{const d=DISTRICTS.find(d=>d.name===n);return openDist(d)?d:null};
  const spot=b=>{const I=inner(b).filter(([x,y])=>tAt(x,y)===T.FLOOR&&!CTILE.has(y*MW+x)&&!b.doors.some(d=>Math.abs(d.x-x)+Math.abs(d.y-y)<2)),t=I.length?I[(rnd()*I.length)|0]:inner(b)[0];return{x:t[0]*TS+16,y:t[1]*TS+18}},paper=(n,b,label)=>{if(!b)return null;const p=spot(b);PAPERS.push({n,...p,label:label||'Read the paper'});return b};
  OLD_NOTES.forEach(([n,signs],i)=>{const d=n===14?TN('Calder'):towns[(i*5+2)%towns.length];for(const sg of signs){const b=from(b=>bSign(b)===sg,d)||(signs.length>1||sg!=='HOUSE'?null:from(b=>bSign(b)===sg));if(b){paper(n,b);return}}const b=from(b=>signs.includes(bSign(b))||bSign(b)==='HOUSE');paper(n,b)});
  const hide=(id,need,b,x,y,label,loot)=>TRAILS.push({id,need,x,y,label,loot});
  // the house with the blue door
  {const front=b=>b.doors.some(d=>d.y===b.y+b.h-1&&d.x>b.x&&d.x<b.x+b.w-1),b=from(b=>bSign(b)==='HOUSE'&&b.w*b.h>=36&&front(b),TN('Millbrook'))||from(b=>bSign(b)==='HOUSE'&&front(b),TN('Millbrook'))||from(b=>bSign(b)==='HOUSE',TN('Millbrook'));if(b){BLUE.push(...b.doors.map(d=>idx(d.x,d.y)));paper(25,b);NOTES[25][1]='He is still in the cellar room and he still knocks at supper time. I push the plate under. Everything we saved is beneath the bed, under the short board. I could not spend it while he is knocking. Take it. Do not open the other door.';const I=inner(b),t=I[I.length-1];hide('blue',25,b,t[0]*TS+16,t[1]*TS+16,'Lift the short board',d=>[{t:'cash',n:140,why:'Coffee tin, rolled bills, a wedding band.'},{t:'stack',k:'fever',n:2},{t:'stack',k:'water',n:2}]);BLUE.house=buildings.indexOf(b)}}
  // the rifle at the bridge
  if(SITES.chapel&&SITES.creek){NOTES[26][1]='Clem. If you are reading this then I am not with you, so do what we said. Chapel first. Under the front step, where we used to put the toad.';NOTES[27][1]='Good. You remembered the toad. Now the bridge at Salt Creek. South side, under the flat stone. She is wrapped in oilcloth and she shoots a little left.';
    const c=SITES.chapel,k=SITES.creek,near=(s,r0)=>{for(let r=r0;r<14;r++)for(let a=0;a<24;a++){const x=Math.round(s.x/TS+Math.cos(a/24*6.283)*r),y=Math.round(s.y/TS+Math.sin(a/24*6.283)*r);if(tAt(x,y)===T.GROUND&&!CTILE.has(y*MW+x)&&zSpotOk(x,y))return{x:x*TS+16,y:y*TS+16}}return{x:s.x,y:s.y}},p=near(c,2),q=near(k,3);PAPERS.push({n:27,...p,label:'Feel under the step',need:26,flat:1});hide('rifle',27,null,q.x,q.y,'Lift the flat stone',()=>[{t:'gun',id:'spring03',st:{cond:96,loaded:5,mods:{dmg:.08,acc:-.04,rld:.05,rate:.04,rel:.2}}},{t:'stack',k:'rifle',n:18}])}
  // the teller who robbed his own bank
  {const bank=[TN("Harper's Ford"),TN('Ashford'),TN('Amberlea'),...towns].filter(Boolean).map(d=>from(b=>bSign(b)==='BANK',d)).find(Boolean);if(bank){const dt=DISTRICTS.find(d=>!d.noMap&&bank.x>=d.x0&&bank.x<=d.x1&&bank.y>=d.y0&&bank.y<=d.y1),nm=dt?dt.name:'the next town',farm=buildings.filter(b=>(b.kind==='FARMHOUSE'||b.outlying&&b.trade!=='barn'&&!b.lived)&&!b.upper&&!used.has(b)&&inner(b).length>3&&!HOMESTEADS.some(h=>Math.hypot((h.x??h.lx??0)-b.x,(h.y??h.ly??0)-b.y)<30)&&!DISTRICTS.some(d=>d.way&&Math.hypot(d.lx-b.x,d.ly-b.y)<40)).sort((a,b)=>Math.hypot(a.x-bank.x,a.y-bank.y)-Math.hypot(b.x-bank.x,b.y-bank.y))[0];
    if(farm){paper(29,bank,'Open the teller\'s daybook');NOTES[28][1]=`My grandfather swore the ${nm} bank was never robbed. He said the money walked out the front door in a lunch pail, and that the teller wrote it all down, because he was the kind of man who wrote everything down. Going to look for the daybook. Back by Sunday.`;
      NOTES[29][1]=`Tuesday, $200 in the pail. Wednesday, $150. Thursday they closed the doors and nobody counted. It is with my sister, at the farmhouse ${whereIs(farm.x+farm.w/2,farm.y+farm.h/2)}. Behind the loose brick by her stove. She does not know. God forgive me, I told her it was a draught.`;const I=inner(farm),t=I[0];hide('teller',29,farm,t[0]*TS+16,t[1]*TS+16,'Work the loose brick out',()=>[{t:'cash',n:260,why:'Old bills, banded and dated 1932. They still spend.'},{t:'stack',k:'rounds',n:12}])}}}}
const BLUE=[];
function openTrail(t){P.trails=P.trails||{};P.trails[t.id]=1;jot({blue:'Found what they had put away behind the blue door. Something knocked while I was counting it.',rifle:'Clem never came for the rifle. I did.',teller:'The teller\'s money was right where he said. His sister never knew.'}[t.id]);showOffers(t.loot(),{x:t.x,y:t.y,tx:t.x/TS|0,ty:t.y/TS|0});if(t.id==='blue')sfx('thunk',1)}
const trailOpen=t=>P.notes.includes(t.need)&&!(P.trails&&P.trails[t.id]);
function readNote(c,paper){const [t]=NOTES[c.n];if(!P.notes.includes(c.n)){P.notes.unshift(c.n);jot(paper?`Found an old paper: ${t.toLowerCase()}.`:`Found a body by the road. It had a note on it: ${t.toLowerCase()}.`);if(c.n===12||c.n>=25&&c.n<=29)jot('That one says where to look.')}JR.note=c.n;openJournal('notes');sfx('cloth',.8)}
// first time you set foot somewhere
function visitTick(g){if(P.dead)return;const x=g.x/TS,y=g.y/TS,d=DISTRICTS.find(d=>!d.noMap&&x>=d.x0&&x<=d.x1&&y>=d.y0&&y<=d.y1);if(!d||P.seen[d.name])return;P.seen[d.name]=day;if(d.name==='Warwick')return;
  jot(d.way===1?`Reached ${d.name}. A roof, a gate, and somebody else keeping watch.`:d.way===2?`Found ${d.name}. People still living out here.`:livingAt(d.name).length?`Reached ${d.name}. There are people here.`:d.tier>=3?`Reached ${d.name}. I have never seen so many roofs, or so few lamps.`:d.tier===2?`Reached ${d.name}. More houses than I can count, and something moving in most of them.`:`Reached ${d.name}. Nobody has lived here for a long time.`)}
const hrsText=h=>h>=48?`about ${Math.round(h/24)} days`:h>=1.5?`about ${Math.round(h)} hours`:'an hour or so';
const HURTS={bite:'People will turn you away until it is covered.',ribs:'You tire faster.',sprain:'You can\'t run.',concussion:'Everything swims.'};
// where each kind of wound sits on the chart: [x, y, half width, half height]. A second one of the same kind takes the next place
const HURT_AT={cut:[[218,196,20,24],[102,258,20,24],[186,330,24,24],[136,150,26,20]],gash:[[186,326,26,26],[100,196,20,26],[159,250,34,20],[226,262,20,24]],bite:[[122,150,24,20],[226,250,20,24],[136,360,24,24],[196,150,22,20]],ribs:[[159,204,42,27],[159,204,34,20],[159,204,42,27],[159,204,34,20]],sprain:[[186,466,20,18],[132,466,20,18],[186,466,20,18],[132,466,20,18]],concussion:[[159,78,30,24],[159,78,30,24],[159,78,30,24],[159,78,30,24]]};
let hpSig='';
function healthRows(){const roof=!!P.lvl||inOutpost(P)||bIdx[idx(P.x/TS|0,P.y/TS|0)]>=0,fed=(P.hunger||0)<.75&&(P.thirst||0)<.75,rate=(roof?1:.6)*(fed?1:.5),L=[],eat=['veg','bread','food','pork'].some(k=>P[k]>0),seen={};
  for(const w of P.wounds){const o=WOUND[w.k],n=seen[w.k]=(seen[w.k]||0)+1,x=HURTS[w.k];L.push({t:o.n,r:`−${o.cap} health`,bad:!w.on,at:HURT_AT[w.k]&&HURT_AT[w.k][(n-1)%4],s:w.on?`${w.k==='concussion'?'':'Bandaged. '}Heals in ${hrsText(w.h/rate)}.${x&&w.k!=='bite'?' '+x:''}${w.doc?' Seen by a doctor.':''}`:`${bleeding(w)?'Bleeding. ':''}Needs a bandage.${x?' '+x:''}`,b:w.on?null:P.bandages>0?['Bandage','heal']:null})}
  const f=P.fev,l=feverLv();if(f)L.push({t:feverWord(l)||'Fever, held down',r:f.h<FEV.len*.5?'Getting worse':'Past the worst',bad:l>=.65,s:`Breaks in ${hrsText((FEV.len-f.h)/feverRate(f))}.${f.ease>.05?' The powder is working.':''}${f.care>.75?'':' Rest indoors, eat and drink.'}`,b:P.fever>0&&f.ease<.05?['Take powder','powder']:null});
  else if((P.sick||0)>=.12)L.push({t:feverWord(P.sick),r:'',bad:P.sick>=.65,s:'From dirt and cold. Get clean, get warm, rest indoors.'});
  if((P.hunger||0)>=.75)L.push({t:P.hunger>=1?'Starving':'Hungry',r:'No healing',bad:1,s:'Eat to start healing again.',b:eat?['Eat','eat']:null});
  if((P.thirst||0)>=.75)L.push({t:P.thirst>=1?'Parched':'Thirsty',r:'No healing',bad:1,s:'Drink to start healing again.',b:P.water>0?['Drink','drink']:null});
  if((P.cold||0)>=.6)L.push({t:'Chilled',r:'',s:'Get out of the night air.'});if((P.dirty||0)>=.5)L.push({t:'Filthy',r:'',s:'Dirt makes you ill. A bandage cleans off the worst.',b:P.bandages>0&&!P.wounds.some(w=>!w.on)?['Clean up','heal']:null});
  return L}
function renderHealth(){const L=healthRows(),el=document.getElementById('hpRows'),h=L.map(q=>`<div class="hr"><div><h2 class="${q.bad?'red':''}">${q.t}</h2><span>${q.r}</span></div><div><span>${q.s}</span>${q.b?`<button class="bt" data-hp="${q.b[1]}">${q.b[0]}</button>`:''}</div></div>`).join('')||'<div class="hr"><div><h2>Nothing wrong</h2></div></div>';if(h===hpSig&&el.innerHTML)return;hpSig=h;el.innerHTML=h;inkHealth(L)}
// circle each wound and run a line to what it says
function inkHealth(L){L=L||healthRows();const el=document.getElementById('hpRows');let s='';[...el.children].forEach((r,i)=>{const a=L[i]&&L[i].at;if(!a)return;const y=32+r.offsetTop+31-el.scrollTop;s+=`<ellipse cx="${a[0]}" cy="${a[1]}" rx="${a[2]}" ry="${a[3]}"/>`;if(y>30&&y<530)s+=`<path d="M${a[0]+a[2]} ${a[1]}L${318-i*9} ${y}L364 ${y}"/>`});document.getElementById('hpInk').innerHTML=s}
document.getElementById('hpRows').addEventListener('scroll',()=>inkHealth());
// what is due, and when. The nearest one also shows under the clock
function duesList(){const L=[],d=(n)=>n<=0?'today':n===1?'tomorrow':`in ${n} days`;
  if(RENT.active){if(RENT.balance>0){const late=day-RENT.dueDay;L.push({n:late>0?-late:RENT.dueDay-day,t:`Rent $${RENT.balance}`,s:RENT.evicted?'Locked out until it is paid in full.':late>0?`${late} day${late>1?'s':''} late. Prudence changes the locks at five.`:`Due Day ${RENT.dueDay}, ${d(RENT.dueDay-day)}.`,w:'Pay Prudence Calloway at the boarding house.',now:RENT.dueDay-day<=1})}
    L.push({n:RENT.nextChargeDay-day,t:`Next rent $${RENT.weekly}`,s:`Added on Day ${RENT.nextChargeDay}, ${d(RENT.nextChargeDay-day)}.`})}
  const lv=(taxWeek()+1)*7+1;if(!leftWarwick())L.push({n:lv-day,t:`Weekly levy $${TAX.levy}`,s:`Taken on Day ${lv}, ${d(lv-day)}. It comes out of your pocket or the bank on its own.`});if(TAX.debt>0)L.push({n:0,t:`Levy debt $${TAX.debt}`,s:'Comes off your pay for county work.'});
  for(const p of PROPERTIES)if(p.playerOwned&&p.registered){const due=(p.taxDue||0)+(p.taxArrears||0);L.push(due>0?{n:p.taxArrears>0?-1:p.taxDueDay-day,t:`Property tax $${due}`,s:`${p.name}. ${p.taxArrears>0?'Overdue.':`Due Day ${p.taxDueDay}, ${d(p.taxDueDay-day)}.`}`,w:'Pay at the Town Hall or the bank.',now:p.taxArrears>0||p.taxDueDay-day<=2}:{n:PROP_TAX.nextCycleDay-day,t:'Property tax',s:`${p.name}. Nothing owed. Next assessed on Day ${PROP_TAX.nextCycleDay}.`})}
  for(const k in P.owe||{})L.push({n:0,t:`${k} $${P.owe[k]}`,s:'For patching you up. No treatment and no bed there until it is paid.',now:0});return L.sort((a,b)=>a.n-b.n)}
function dueLine(){if(!started)return'';const o=duesList().find(o=>o.now);return o?`${o.t} · ${o.n<0?'overdue':o.n===0?'due today':'due tomorrow'}`.replace(/due tomorrow/,o.n>1?`due in ${o.n} days`:'due tomorrow'):''}
function owedHTML(){return duesList().map(o=>`<div class="ln"><div><b>${escH(o.t)}</b><small>${escH(o.s)}${o.w&&o.now!==undefined?' '+o.w:''}</small></div>${o.now?'<span class="red">Due</span>':''}</div>`).join('')||'<p>You owe nothing.</p>'}
const owedNow=()=>{let n=Math.max(0,RENT.active?RENT.balance:0)+TAX.debt;for(const p of PROPERTIES)if(p.playerOwned&&p.registered)n+=(p.taxDue||0)+(p.taxArrears||0);for(const k in P.owe||{})n+=P.owe[k];return Math.round(n)};
// opened from outside the menu (a note on a body, say), it brings the menu up with it
function openJournal(tab){if(!MENU.open){openMenu(tab||'journal');return}if(tab){menuShow(tab);return}JR.open=true;jrEl.hidden=false;renderJournal()}
function closeJournal(){JR.open=false;JR.note=null;jrEl.hidden=true}
const escH=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
function renderJournal(){const $=i=>document.getElementById(i),hp=MENU.tab==='health';$('jrHealth').hidden=!hp;$('jrMain').hidden=hp;if(hp){hpSig='';renderHealth();return}
  if(!JR_SECS.includes(JR.tab))JR.tab='log';const open=P.leads.filter(l=>l.state==='open').length,owe=owedNow(),ln=(a,b,c)=>`<div class="ln${c?' '+c:''}"><div>${a}</div>${b||''}</div>`;
  $('jrTabs').innerHTML=[['log','Log',''],['leads','Rumors',open||''],['notes','Notes',P.notes.length||''],['owed','Debts',owe?`<i class="red">$${owe}</i>`:'']].map(([k,l,n])=>`<button class="sec${JR.tab===k?' on':''}" data-j="${k}"><span>${l}</span><i>${n}</i></button>`).join('');let h='';
  if(JR.tab==='log'){let d=-1;for(const e of P.journal){if(e.d!==d){d=e.d;h+=`<h2>Day ${d}</h2>`}h+=ln(escH(e.t),`<span class="dim">${fmtClock(e.h)}</span>`)}h=h||'<p>Nothing written yet.</p>'}
  else if(JR.tab==='leads'){const st={open:'Not checked',true:'True',late:'Picked over',false:'Nothing there',mine:'You got it first'};
    h=P.leads.map((l,i)=>ln(`${l.state==='open'||l.state==='true'?escH(l.text):`<s>${escH(l.text)}</s>`}<small>${escH(l.who)}, day ${l.day}</small>`,`<span class="${l.state==='open'?'red':''}">${st[l.state]}</span>${l.state==='open'?`<button class="bt" data-lead="${i}">Show on map</button>`:''}`,l.state==='open'?'':'old')).join('')||'<p>No rumors yet. Ask people for news.</p>';
    const T=Object.entries(P.trust);if(T.length)h+='<h2>Who to believe</h2>'+T.map(([n,[a,b]])=>ln(escH(n),`<span>right ${a}, wrong ${b}</span>`)).join('')}
  else if(JR.tab==='owed'){const pr=promises();h=(pr.length?'<h2>Promised</h2>'+pr.map(([a,b])=>ln(`<b>${escH(a)}</b>`,`<span class="dim">${escH(b)}</span>`)).join('')+'<h2>Money</h2>':'')+owedHTML()}
  else{const L=JR.note!=null?[JR.note,...P.notes.filter(n=>n!==JR.note)]:P.notes;h=L.map(n=>`<div class="jn"><b>${escH(NOTES[n][0])}</b><span>${escH(NOTES[n][1])}</span></div>`).join('')||'<p>No notes yet. Search the dead and old houses.</p>'}
  $('jrB').innerHTML=h;$('jrB').scrollTop=0}
jrEl.addEventListener('click',e=>{const b=e.target.closest('button[data-j]');if(b){JR.tab=b.dataset.j;JR.note=null;renderJournal();return}const m=e.target.closest('button[data-lead]');if(m){const l=P.leads[+m.dataset.lead];if(l)showOnMap(l.x,l.y);return}
  const a=e.target.closest('button[data-hp]');if(a){tMsgT=now;const k=a.dataset.hp;if(k==='heal')heal();else if(k==='eat')eatFood();else if(k==='drink')drinkWater();else if(k==='powder')usePack('fever');renderHealth()}});
placeCorpses();placePapers();placeRadios();
