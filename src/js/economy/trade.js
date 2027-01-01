// ---------- money and trade: cash is carried (and dropped when you die) unless it's in the bank ----------
P.cash=0;let BANK_BAL=0,lostCash=0,TRADE=null;const trEl=document.getElementById('trade');
const VALUE={cutters:26,rounds:2,rifle:3,shells:3,arrows:1,flares:8,scrap:1,bandages:6,oil:5,powder:2,food:30,water:8,pork:36,bread:8,veg:12,grain:4,flour:10,repairkit:14,fever:16,booze:8,drugs:12,cigs:16,cigar:48};
const GUN_V={good:70,epic:180,legendary:450},MEL_V={improvised:2,common:6,uncommon:14,rare:35,legendary:110};
function valueOf(k,dur){if(k==='bow')return 40;if(isCloth(k))return VALUE[k]*clothTide(clothOf(k).g);if(GUNS[k]){const g=GUNS[k],st=dur||{};return Math.max(5,Math.round((GUN_V[g.tier]||60)*(.4+.6*((st.cond!=null?st.cond:g.cond)/100))*(1+modScore(st.mods))))}
  if(MELEE[k]){const m=MELEE[k],f=dur!=null&&isFinite(m.dur)&&m.dur?dur/m.dur:1;return Math.max(1,Math.round((MEL_V[MTIER[k]]||5)*(.35+.65*f)))}return VALUE[k]||1}
// nobody has much to spare of these: shops keep a few, and people hold on to their own
const SCARCE={food:1,water:1,pork:1,bread:1,veg:1};
const SHOPS={  miller:{sells:{flour:[0,0]},buys:{grain:.9},mark:1.2},
  baker:{sells:{bread:[0,0]},buys:{flour:.9,grain:.6},mark:1.3},  trader:{sells:{oil:[3,7],bandages:[3,6],food:[2,4],water:[3,8],powder:[4,12],booze:[2,5],drugs:[1,3],cigs:[1,4],cigar:[0,2]},buys:{food:.6,oil:.6,bandages:.6,water:.5,powder:.5,booze:.5,drugs:.5,cigs:.85,cigar:.85},mark:1.5},
  arms:{sells:{rounds:[10,30],rifle:[8,24],shells:[6,18],arrows:[6,20],flares:[0,2]},guns:2,buys:{rounds:.6,rifle:.6,shells:.6,arrows:.5,flares:.6,GUN:.55,MELEE:.45},mark:1.6},
  grocer:{sells:{food:[3,6],water:[4,10],oil:[3,8],bandages:[3,7],powder:[3,8],repairkit:[1,3],booze:[2,5],cigs:[0,3]},buys:{cigs:.85,cigar:.85,food:.65,bread:.5,veg:.5,water:.5,oil:.6,bandages:.6,powder:.5,repairkit:.5,booze:.45,scrap:.5},mark:1.35},
  butcher:{sells:{pork:[2,5],food:[1,4]},buys:{food:.65,pork:.65},mark:1.15},
  clothier:{sells:{bandages:[5,10],oil:[3,7],water:[3,7],food:[1,3],repairkit:[1,3]},buys:{bandages:.6,oil:.55,water:.5,food:.5},mark:1.45},
  gunsmith:{sells:{rounds:[14,34],rifle:[10,28],shells:[8,20],arrows:[8,22],flares:[1,3],repairkit:[2,6],powder:[4,10]},guns:2,melee:1,buys:{rounds:.65,rifle:.65,shells:.65,arrows:.55,flares:.65,GUN:.55,MELEE:.45,repairkit:.5},mark:1.65},
  blacksmith:{sells:{scrap:[12,28],repairkit:[3,9],powder:[2,6]},melee:2,buys:{scrap:.75,MELEE:.55,GUN:.42,powder:.5,repairkit:.5},mark:1.4},
  tinker:{sells:{scrap:[10,25],repairkit:[3,8]},melee:3,buys:{scrap:.7,MELEE:.5,GUN:.42,powder:.5,repairkit:.5,cutters:.6},mark:1.4},
  produce:{sells:{veg:[4,8],food:[1,3],water:[2,6]},buys:{food:.6,water:.4,veg:.5},mark:1.2}};
const PURSE={guard:[15,40],scav:[10,40],resident:[5,25],doctor:[40,80],preacher:[5,20],farmer:[10,30],barkeep:[30,70],banker:[60,120],trader:[150,260],arms:[150,260],tinker:[100,200],produce:[30,60],landlord:[90,180],registrar:[20,45],grocer:[130,230],butcher:[90,170],clothier:[100,190],gunsmith:[170,280],blacksmith:[110,200],printer:[25,55],seamstress:[8,22],labourer:[5,18],clerk:[8,22],carpenter:[15,35],laundress:[6,20],hallkeeper:[8,22]};
const WAGE={guard:12,scav:10,resident:6,doctor:15,preacher:4,farmer:8,barkeep:15,banker:20,trader:45,arms:45,tinker:30,produce:15,landlord:15,registrar:18,grocer:35,butcher:28,clothier:30,gunsmith:42,blacksmith:32,printer:16,seamstress:8,labourer:10,clerk:10,carpenter:18,laundress:8,hallkeeper:8};
// weekly pay into a bank account; scavengers have no job and live off what they sell
const SALARY={guard:60,doctor:35,banker:45,barkeep:35,trader:60,arms:60,tinker:45,produce:30,farmer:20,preacher:10,resident:12,mayor:70,scav:0,landlord:32,registrar:36,grocer:70,butcher:56,clothier:60,gunsmith:84,blacksmith:64,printer:32,seamstress:16,labourer:20,clerk:20,carpenter:36,laundress:16,hallkeeper:16};
const CASH_AT={'POOL HALL':[.35,2,12],BANK:[.6,10,40],'GENERAL STORE':[.35,2,14],SALOON:[.35,2,12],HOTEL:[.3,2,12],CAFE:[.3,1,8],MERCANTILE:[.35,2,14],'DRY GOODS':[.3,1,10],DRUGS:[.3,1,10],BAKERY:[.25,1,6],'POST OFFICE':[.3,1,8],FARMHOUSE:[.22,1,9],HOUSE:[.22,1,8],UPSTAIRS:[.3,1,12]};
const shopOpen=n=>!!SHOPS[n.role]&&(n.act==='work'||n.act==='stall');
const meleeOf=t=>{const all=Object.keys(MTIER).filter(k=>MTIER[k]===t&&MELEE[k]&&WS[k]);return all[Math.random()*all.length|0]};
const tradeDay=()=>day-(clock<6?1:0);
function stockUp(n){const sh=SHOPS[n.role];n.stock=[...(n.role==='clothier'?clothRack(n):[]),...supEntries(n)];n.late=false;if(!sh)return;n.late=n.role==='trader'&&Math.random()<.25;
  for(const k in sh.sells){const [a,b]=sh.sells[k];if(SUP.on&&SUP_KEYS.has(k))continue;if(k==='cigs'||k==='cigar'||k.startsWith('f_')){const q=k==='cigar'?(Math.random()<.35?1:0):k==='cigs'?(Math.random()<.6?Math.max(1,R(a,b)):0):R(a,b);if(q>0)n.stock.push({k,n:q});continue}   // smokes are a rare find on a shelf; furniture is made to order
    const q=k==='fever'?(n.role==='fenwickTrader'?R(a,b):Math.random()<.45?1:0):SCARCE[k]?Math.max(1,Math.round(R(a,b)*(n.role==='homeFarmer'||n.role==='produce'||n.role==='butcher'?.4:k==='water'?.42:.25)*(n.late?.5:1))):Math.max(k==='rifle'?1:4,Math.floor(R(a,b)*(n.late?.5:1)));n.stock.push({k,n:q})}
  for(let i=0,m=sh.guns?R(0,sh.guns):0;i<m;i++){const id=pick(GUN_TIER_LIST(Math.random()<.85?'good':'epic'));n.stock.push({k:id,n:1,dur:freshGunState({id})})}
  for(let i=0,m=sh.melee?R(1,sh.melee):0;i<m;i++){const k=meleeOf(Math.random()<.7?'common':'uncommon');if(k)n.stock.push({k,n:1,dur:MELEE[k].dur})}}
function scavHaul(){const o=[],add=(k,q,dur)=>q>0&&o.push({k,n:q,dur});add('scrap',R(2,5));if(Math.random()<.55)add(pick(['rounds','rifle','shells']),R(3,6));if(Math.random()<.5)add('food',R(1,2));if(Math.random()<.35)add('oil',1);if(Math.random()<.3)add('powder',R(1,2));if(Math.random()<.22)add('booze',1);if(Math.random()<.12)add('drugs',1);
  if(Math.random()<.5){const k=meleeOf(Math.random()<.75?'common':'uncommon');if(k)add(k,1,Math.round(MELEE[k].dur*(.4+Math.random()*.5)))}return o}
// every period (night, morning, afternoon, evening) each person wants a few different things
function refreshTrade(n){const td=tradeDay(),per=clock<6?3:clock<12?0:clock<18?1:2,key=td*4+per;
  if(n.tday!==td){if(n.tday==null){const [a,b]=PURSE[n.role]||[5,20];n.cash=R(a,b)}else if(n.settlement&&(n.settlement!=='Vell'||SHOPS[n.role])&&!(SUP.on&&SUP.farms[n.settlement]))n.cash=Math.min(((PURSE[n.role]||[0,40])[1]*1.6)|0,n.cash+(WAGE[n.role]||5));   /* only other towns still get pocket money from nowhere; Warwick and the farms live off work */n.tday=td;stockUp(n);if(n.role!=='doctor')n.wares=[];n.waresDay=-1}
  if(n.waresDay!==td){if(n.role==='farmer'){n.wares=[{k:'veg',n:R(3,6)}];n.waresDay=td}else if(n.role==='doctor'){if(!(n.wares||[]).length||td%3===0)n.wares=[{k:'fever',n:R(1,3)}];n.waresDay=td}else if(n.role==='resident'){n.wares=Math.random()<.45?[{k:pick(['oil','bandages','scrap','powder']),n:1}]:[];n.waresDay=td}else if(n.role==='scav'&&clock>=15&&inOutpost(n)){n.wares=scavHaul();n.waresDay=td}}
  if(n.tkey===key)return;n.tkey=key;const w=[],ammo=GUNS[n.gun]&&GUNS[n.gun].ammo,need=(k,q,m)=>{if(SCARCE[k]){q=Math.min(q,R(1,2));m=Math.min(m,1.1)}if(q>0&&!w.some(x=>x.k===k))w.push({k,q,m})};
  switch(n.role){
    case 'guard':if(ammo&&Math.random()<.85)need(ammo,R(4,10),1.5);if((n.gunCond||100)<75)need('repairkit',1,1.7);if(n.hp<n.maxHp||Math.random()<.35)need('bandages',R(1,2),1.6);if(per>=1&&Math.random()<.6)need('food',R(1,3),1.3);break;
    case 'scav':if(per===0||per===3){need('oil',R(1,2),1.5);if(ammo)need(ammo,R(4,8),1.4);if((n.gunCond||100)<75)need('repairkit',1,1.7);if(Math.random()<.7)need('bandages',R(1,2),1.5)}else need('food',R(1,3),1.4);break;
    case 'barkeep':need('food',R(3,6),1.3);if(per>=1)need('oil',R(1,2),1.4);break;
    case 'doctor':need('bandages',R(2,6),1.8);if(Math.random()<.4)need('oil',1,1.3);break;
    case 'preacher':need('oil',R(1,3),1.4);if(Math.random()<.5)need('food',R(2,4),1.2);break;
    case 'farmer':need('scrap',R(5,12),1.6);if(Math.random()<.4)need('powder',R(2,4),1.3);break;
    case 'resident':case 'registrar':case 'printer':case 'hallkeeper':case 'seamstress':case 'labourer':case 'clerk':case 'carpenter':case 'laundress':{const k=pick(['food','food','oil','bandages']);need(k,R(1,2),1.4);break}
    case 'landlord':need('food',R(2,4),1.3);if(per>=1)need('oil',R(1,2),1.3);break;
    case 'trader':case 'arms':case 'tinker':case 'produce':case 'grocer':case 'butcher':case 'clothier':case 'gunsmith':case 'blacksmith':if(per>=2&&Math.random()<.5)need('food',R(1,2),1.3);break}
  if(!['trader','arms','tinker','grocer','gunsmith'].includes(n.role)&&Math.random()<.55){if(Math.random()<.3)need('cigar',1,2.2);else need('cigs',R(1,3),1.9)}   // a smoke: almost everybody wants one
  n.needs=w}
const ICONURL={};function iconURL(k){if(!ICONURL[k]){try{ICONURL[k]=isG(k)?eqIcon(k):itemIcon(k).toDataURL()}catch(e){ICONURL[k]=''}}return ICONURL[k]}
const nameOf=(k,dur)=>isG(k)?gunLabel(k,dur&&dur.mods):isW(k)?MELEE[k].name:ITEMS[k]?ITEMS[k].name:k;
function sellRows(n){const rows=[],sk=sellK(n);if(n.role==='banker')return rows;
  if(shopOpen(n)){const b=SHOPS[n.role].buys,seen={};
    INV.slots.forEach((s,i)=>{if(!s)return;const mult=GUNS[s.k]?b.GUN:MELEE[s.k]?b.MELEE:b[s.k];if(!mult)return;
      if(isG(s.k)||isW(s.k))rows.push({k:s.k,dur:s.dur,slot:i,have:1,max:1,price:Math.max(1,Math.round(valueOf(s.k,s.dur)*mult*sk))});
      else if(!seen[s.k]){seen[s.k]=1;rows.push({k:s.k,have:invCount(s.k),max:999,price:Math.max(1,Math.round((SUP.on&&SUP_KEYS.has(s.k)?supPrice(s.k):valueOf(s.k))*mult*sk))})}})}
  else for(const nd of n.needs||[])if(nd.q>0)rows.push({k:nd.k,need:nd,have:invCount(nd.k),max:nd.q,price:Math.max(1,Math.round(VALUE[nd.k]*nd.m*sk))});
  const db=docBuys(n);if(db)for(const k in db){const have=invCount(k);if(have>0&&!rows.some(r=>r.k===k))rows.push({k,have,max:999,price:Math.max(1,Math.round(valueOf(k)*db[k]*sk))})}
  return rows}
// shop prices carry a higher mark, but they move with what the shop has sold and how much stock is on the shelf
function shopPrice(n,k,dur){const sh=SHOPS[n.role];if(SUP.on&&SUP_KEYS.has(k))return Math.max(1,Math.round(supPrice(k)*(sh?sh.mark:1.25)*1.15));   /* chain goods: priced off what's on hand */
  const greed=n.soul?1+(n.soul.greed-.5)*.28:1;if(!sh)return Math.max(1,Math.round(valueOf(k,dur)*1.25*greed));
  const sold=(n.soldK&&n.soldK[soldKey(k)])||0,have=(n.stock||[]).filter(s=>soldKey(s.k)===soldKey(k)).reduce((a,s)=>a+s.n,0);
  const f=clamp(1+.08*sold-.04*have,1,2.8)*greed;return Math.max(1,Math.round(valueOf(k,dur)*sh.mark*f))}
function buyRows(n){const list=[...((shopOpen(n)?n.stock:n.wares)||[]),...(n.found||[]),...(n.spare||[])];return list.filter(s=>s.n>0).map(s=>({src:s,k:s.k,dur:s.dur,have:s.n,price:Math.max(1,Math.round((shopOpen(n)&&!(n.found||[]).includes(s)&&!(n.spare||[]).includes(s)?shopPrice(n,s.k,s.dur)*(n.late&&ITEMS[s.k]?1.3:1):valueOf(s.k,s.dur)*1.25)*buyK(n)))}))}
function openTrade(n){if(!n.settlement&&n.role!=='doctor'&&inOutpost(n)&&openBite()){popup(n.name,`"${pick(['Don\'t come any closer. Not with that.','Get that seen to. I\'m not dealing with you like that.','Is that a bite? Stay on that side of the room.'])}"`);return}{const l=lostById(n.lostId);if(l){meetLost(n,l);return}}refreshTrade(n);const work=n.act==='work'||n.act==='stall';
  const bank=n.role==='banker'&&work;metAt(n);if(n.lastTalkDay!==day){n.lastTalkDay=day;regard(n,1)}TRADE={n,bank,mode:!refuses(n)&&(bank||shopOpen(n))?'trade':'talk',line:stolenLine(n)||nightKinLine(n)||tkGreet(n),note:''};TRADE.opts=tkRoot(n);n.talkT=1e9;n.path.length&&(n.needPath=true);trEl.hidden=false;renderTrade();tableTick()}
function closeTrade(){if(!TRADE)return;TRADE.n.talkT=1.5;TRADE=null;trEl.hidden=true}
function renderTrade(){const T0=TRADE,n=T0.n,open=shopOpen(n),$=id=>document.getElementById(id);
  $('tN').textContent=n.name;$('tT').textContent=n.title.replace(/ · /g,', ')+(SHOPS[n.role]&&!open?', closed':'')+(ailText(n)?`, ${ailText(n)}`:'')+`, ${standWord(n)}`;$('tLine').textContent=`“${T0.line}”`;
  $('tYou').textContent=`$${P.cash}`+(BANK_BAL?` and $${Math.round(BANK_BAL)} in the bank`:'');$('tThem').textContent=T0.bank?'':`${n.first} has $${npcMoney(n)}`;
  if(T0.bank){T0.sell=[];T0.buy=[];const row=(t,a,x)=>`<div class="ln"><div>${t}</div><button class="bt" data-a="${a}" data-r="10" ${x<1?'disabled':''}>$10</button><button class="bt go" data-a="${a}" data-r="0" ${x<1?'disabled':''}>All</button></div>`;
    $('tBank').innerHTML=row(`Put in the bank<small>You carry $${P.cash}</small>`,'d',P.cash)+row(`Take out<small>$${Math.round(BANK_BAL)} in the bank</small>`,'w',BANK_BAL)}
  else{T0.sell=sellRows(n);T0.buy=buyRows(n);$('tSellH').textContent=open?'For sale':'Will part with';$('tBuyH').textContent=open?`Your pack, ${packUsed()} of ${PACK_SIZE}`:'Wants right now';
    $('tSell').innerHTML=T0.buy.map((r,i)=>thing('buy:'+i,r.k,r.dur,{n:r.have,p:r.price,off:P.cash<r.price})).join('')||'<p class="none">Nothing for sale.</p>';
    const took=k=>T0.sell.some(r=>r.k===k&&r.slot==null),slots=T0.sell.map(r=>r.slot);
    $('tBuy').innerHTML=(T0.sell.map((r,i)=>thing('sell:'+i,r.k,r.dur,{n:r.have,p:r.price,off:r.have<1||npcMoney(n)<r.price})).join('')+(open||docBuys(n)?INV.slots.map((s,i)=>s&&!took(s.k)&&!slots.includes(i)?thing('keep:'+i,s.k,s.dur,{n:s.n,off:1}):'').join(''):''))||'<p class="none">Nothing right now.</p>'}
  const tk=T0.mode==='talk';$('tTalk').innerHTML=tk?(T0.opts||[]).map((o,i)=>`<button data-tk="${i}" ${o.off?'disabled':''}><kbd>${i+1}</kbd><span>${escHTML(o.t)}</span>${o.sub?`<small>${escHTML(o.sub)}</small>`:''}</button>`).join(''):'';
  $('tExtra').innerHTML=(tk?'':'<button data-talk="1">Talk</button>')+extraButtons(n)+hallButtons(n)+tellButtons(n)+(P.follow===n.name?`<button data-fol="1">${(lostById(n.following)||{}).wait?'Come with me':'Wait here'}</button><button data-fol="0">Leave them</button>`:'')+helpButtons(n)+(isDoctor(n)&&!owedTo(n)?`<button data-doc="1">${docFee()?`Have your wounds treated · $${docFee()}`:'Ask to be looked over'}</button>`:'');
  trEl.classList.toggle('bank',!!T0.bank&&!tk);trEl.classList.toggle('talk',tk);$('tMsg').innerHTML=T0.note||'';tcRefresh()}
function tradeAct(a,i){const T0=TRADE,n=T0.n;if(!T0)return;
  if(a==='d'||a==='w'){const amt=i||1e9;if(a==='d'){const m=Math.min(P.cash,amt);P.cash-=m;BANK_BAL+=m;T0.note=`Deposited $${m}.`}else{const m=Math.min(BANK_BAL,amt);BANK_BAL-=m;P.cash+=m;T0.note=`Withdrew $${m}.`}sfx('coins');renderTrade();return}
  if(a==='s'||a==='S'){const r=T0.sell[i];if(!r)return;let cnt=a==='S'?Math.min(r.have,r.max,Math.floor(npcMoney(n)/r.price)):1;if(cnt<1||r.have<1){T0.note=npcMoney(n)<r.price?`${n.first} can't afford it.`:'You don\'t have any.';renderTrade();return}
    if(r.slot!=null){INV.slots[r.slot]=null;invDirty=1;(n.stock=n.stock||[]).push({k:r.k,n:1,dur:r.dur})}else{invRemove(r.k,cnt);if(isCloth(r.k))(n.stock=n.stock||[]).push({k:r.k,n:cnt})}
    P.cash+=r.price*cnt;npcPay(n,r.price*cnt);if(!r.need)learnBuyer(r.k,n);if(n.role==='doctor'&&r.k==='fever'){const w=(n.wares=n.wares||[]).find(x=>x.k==='fever');if(w)w.n+=cnt;else n.wares.push({k:'fever',n:cnt})}if(r.need)r.need.q-=cnt;if(SUP.on){if(n.role==='miller'&&r.k==='grain')SUP.coop.grain+=cnt;else if(n.role==='baker'&&r.k==='flour')SUP.bakery.flour+=cnt;else if(n.role==='baker'&&r.k==='grain')SUP.coop.grain+=cnt}   /* what you sell into the chain stays in it */
    T0.note=`Sold ${cnt>1?cnt+' × ':''}${nameOf(r.k,r.dur).toLowerCase()} for $${r.price*cnt}.`}
  else{const r=T0.buy[i];if(!r)return;let cnt=a==='B'?Math.min(r.have,Math.floor(P.cash/r.price)):1;if(cnt<1){T0.note='You can\'t afford it.';renderTrade();return}
    const left=isG(r.k)||isW(r.k)?invAdd(r.k,1,r.dur):invAdd(r.k,cnt);const got=cnt-left;if(got<1){T0.note='Your pack is full.';renderTrade();return}
    P.cash-=r.price*got;supSale(n,r.price*got);r.src.n-=got;n.soldK=n.soldK||{};n.soldK[soldKey(r.k)]=(n.soldK[soldKey(r.k)]||0)+got;T0.note=`Bought ${got>1?got+' × ':''}${nameOf(r.k,r.dur).toLowerCase()} for $${r.price*got}.`+(left?' The rest won\'t fit.':'')}
  if(n.lastTradeDay!==day){n.lastTradeDay=day;n.opinion=clamp((n.opinion||0)+1,-100,100);remember(n,'trade','Player traded fairly with me.')}sfx('coins');renderTrade()}
trEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tk){tkPick(+b.dataset.tk);return}if(b.dataset.talk&&TRADE){TRADE.mode='talk';TRADE.note='';TRADE.opts=tkRoot(TRADE.n);renderTrade();return}if(b.dataset.desk&&TRADE){const n=TRADE.n;closeTrade();openCivic(b.dataset.desk,n);return}if(b.dataset.keep&&TRADE){const k=b.dataset.keep;closeTrade();if(k==='job')payJob(JOB.active);else handIn(P.keep[+k]);return}if(b.dataset.tell&&TRADE){tellKin(TRADE.n,+b.dataset.tell);return}if(b.dataset.fol&&TRADE){const n=TRADE.n,l=lostById(n.following);closeTrade();if(!l)return;if(b.dataset.fol==='1')l.wait=l.wait?0:1;else popup(n.name,`Leave ${n.first} out here?`,[['Stay with them'],['Leave them',()=>leaveLost(n,l)]]);return}if(b.dataset.help&&TRADE){TRADE.note=helpNPC(TRADE.n,b.dataset.help);renderTrade();return}if(b.dataset.news&&TRADE){TRADE.note=askNews(TRADE.n);renderTrade();return}if(b.dataset.owe&&TRADE){TRADE.note=payOwed(TRADE.n);sfx('coins');renderTrade();return}if(b.dataset.doc&&TRADE){TRADE.note=docTreat(TRADE.n);sfx('coins');renderTrade();return}if(TRADE&&b.dataset.a)tradeAct(b.dataset.a,+b.dataset.r)});
// every townsperson carries a pack: food, a bandage or two, and whatever their trade leaves them
for(const n of G){n.inv=n.inv||{};n.bank=n.bank==null?Math.round(R(20,90)):n.bank;n.cash=n.cash==null?R(5,15):n.cash;n.hunger=n.hunger==null?R(0,.5):n.hunger;if(n.scav)continue;
  n.inv.food=(n.inv.food||0)+R(1,3);if(Math.random()<.5)n.inv.bandages=(n.inv.bandages||0)+1;if(Math.random()<.4)n.inv.oil=(n.inv.oil||0)+1;
  if(Math.random()<.5)n.inv.scrap=(n.inv.scrap||0)+R(1,3);if(Math.random()<.35)n.inv.powder=(n.inv.powder||0)+R(1,2);
  const am=n.gun&&GUNS[n.gun]&&GUNS[n.gun].ammo;if(am)n.inv[am]=(n.inv[am]||0)+R(4,10)}
