// ---------- every menu is the same table. This file holds what they share: the size, the paper card, the clock, arrow keys ----------
// Anything on a table that can be looked at has data-ct="kind:number". tcInfo() says what its card reads, tcAct() does what its buttons say.
const TABLES=['inv','journal','mapOv','chest','trade','civic','market','bounty','bench','ov'].map(id=>document.getElementById(id));
const tLay=document.getElementById('tlay'),tCard=document.getElementById('tcard'),tMsgEl=document.getElementById('tmsg');
const tableOpen=()=>TABLES.some(e=>!e.hidden&&!e.classList.contains('talk'));
function tScale(){document.documentElement.style.setProperty('--ms',Math.max(.35,Math.min(3,Math.min(innerWidth/1370,innerHeight/830))).toFixed(4))}
addEventListener('resize',tScale);tScale();
let PLAIN=false;try{PLAIN=localStorage.getItem('sallowPlain')==='1'}catch(e){}
document.body.classList.toggle('plainType',PLAIN);
// what an item does, in as few words as it takes. Every line has to tell the player something he can use
const FACTS={food:'Fills about half your food.',pork:'Fills most of your food. Makes you thirsty.',bread:'Fills 40% of your food.',veg:'Fills a quarter of your food, and a little water.',water:'Fills about half your water. Refill at wells and waystations.',
  bandages:'Dresses one wound and stops the bleeding. Restores up to 20 health.',oil:'Fills 40% of the lantern.',repairkit:'Repairs your most worn weapon, even a broken one.',fever:'Brings a fever down for a few hours.',
  cigs:'Stamina recovers faster for 3 minutes. Costs 3 health.',cigar:'Stamina recovers faster for 7 minutes. Costs 5 health.',scrap:'Repairs and ammunition at a workbench. The wall fund takes it too.',powder:'Loads shells and cartridges at a workbench.',
  rounds:'Fits pistols, revolvers and the Thompson.',rifle:'Fits every rifle.',shells:'Fits shotguns and the spark pistol.',arrows:'Fits the bow. Can be picked up again.',flares:'For a flare pistol. The light draws the dead.',
  pwatch:'For trade.',pcap:'Somebody lost this. Somebody may know it.',cutters:'Cuts chains and padlocks quietly.',booze:'For trade.',drugs:'For trade.',grain:'The miller buys it.',flour:'The baker buys it.'};
const factOf=k=>ITEMS[k]?(ITEMS[k].furn?'Furniture for a home you own or rent.':FACTS[k]||ITEMS[k].desc):'';
const weaponText=k=>(WDESC[k]||(MELEE[k]?(MELEE[k].cls==='sharp'?'Sharp':'Blunt'):'')).split(' · ').map(t=>t.charAt(0).toUpperCase()+t.slice(1)).join('. ').replace(/\.?$/,'.');
const modsText=m=>!m?'':Object.keys(MOD_MAX).filter(k=>Math.abs(m[k])>=.02).map(k=>`<span class="${m[k]>0?'up':'red'}">${m[k]>0?'+':'−'}${Math.round(Math.abs(m[k])*100)}% ${MOD_NAME[k]}</span>`).join('<br>');
// condition from 0 to 100, or null for things that don't wear
function condPct(k,dur){if(isG(k))return k==='bow'?null:Math.round((dur&&dur.cond)??100);if(isW(k)&&isFinite(MELEE[k].dur))return Math.round(100*clamp((dur??MELEE[k].dur)/MELEE[k].dur,0,1));return null}
const condCls=c=>c<25?'low':c<55?'mid':'',condSay=c=>c<=0?'Broken':c<25?'Nearly broken':c<55?'Worn':c<80?'Used':'Good';
function thingInfo(k,dur){const i={n:nameOf(k,dur),d:factOf(k),c:condPct(k,dur)};if(isG(k)||isW(k)){i.d=weaponText(k);if(isG(k)&&k!=='bow'){i.x=`Loaded ${(dur&&dur.loaded)??0}${GUNS[k]?` of ${GUNS[k].mag}`:''}${dur&&dur.jammed?', jammed':''}`;i.h=modsText(dur&&dur.mods)}else if(i.c===0)i.by='Repair it before use.'}return i}
// one thing lying on the table: o.n how many, o.p its price, o.off faded, o.ref where it is in the pack (so it can be dragged)
function thing(ct,k,dur,o){o=o||{};const c=condPct(k,dur),r=[-7,5,4,-3,6,-2,-8,3,-5,8,2,-4][(+ct.replace(/\D/g,'')||0)%12];
  return `<button class="it${o.cls?' '+o.cls:''}${o.off?' off':''}" data-ct="${ct}"${o.ref!=null?` data-ref="${o.ref}" draggable="true"`:''} style="--r:${o.flat?0:r}deg" aria-label="${escH(nameOf(k,dur))}${o.n>1?', '+o.n:''}"><img alt="" src="${iconURL(k)}">${o.p!=null?`<span class="pr">$${o.p}</span>`:''}${o.n>1?`<span class="n">${o.n}</span>`:''}${c!=null?`<span class="cb"${o.p!=null?' style="bottom:-14px"':''}><i class="${condCls(c)}" style="width:${c}%"></i></span>`:''}</button>`}
// ---------- the card. Hover shows it; a click pins it and brings out its buttons ----------
const TC={ref:null,pin:false};
const tcEl=ref=>{for(const e of document.querySelectorAll('[data-ct]'))if(e.dataset.ct===ref&&e.offsetParent!==null)return e;return null};
function tcClear(){TC.ref=null;TC.pin=false;tCard.hidden=true;for(const e of document.querySelectorAll('.it.sel'))e.classList.remove('sel')}
function tcShow(ref,pin){const el=tcEl(ref),i=el&&tcInfo(ref);if(!i){tcClear();return}TC.ref=ref;TC.pin=!!pin;
  for(const e of document.querySelectorAll('.it.sel'))if(e!==el)e.classList.remove('sel');el.classList.toggle('sel',TC.pin);
  tCard.innerHTML=`<h3>${escH(i.n)}</h3>${i.d?`<p>${i.d}</p>`:''}${i.c!=null?`<div class="c"><span>Condition</span><b>${condSay(i.c)}, ${i.c}%</b></div><u><i class="${condCls(i.c)}" style="width:${i.c}%"></i></u>`:''}${i.x?`<div class="c"><span>${i.x}</span></div>`:''}${i.h?`<p>${i.h}</p>`:''}${i.by?`<p class="red">${i.by}</p>`:''}${TC.pin&&i.form?i.form:''}${TC.pin&&i.b&&i.b.length?`<div class="b">${i.b.map(b=>`<button data-tb="${b[1]}">${b[0]}</button>`).join('')}</div>`:''}`;
  tCard.hidden=false;tCard.classList.toggle('pin',TC.pin);
  const L=tLay.getBoundingClientRect(),q=L.width/1320||1,r=el.getBoundingClientRect(),x0=(r.left-L.left)/q,x1=(r.right-L.left)/q,y=(r.top-L.top)/q;
  let x=x1+14;if(x+352>1322)x=x0-352-14;tCard.style.left=Math.max(0,x)+'px';tCard.style.top=clamp(y-14,20,Math.max(20,780-tCard.offsetHeight))+'px'}
// a table was drawn again: keep the card on the same thing, or put it away if the thing is gone
function tcRefresh(){if(!TC.ref||tCard.contains(document.activeElement)&&document.activeElement.tagName==='INPUT')return;tcShow(TC.ref,TC.pin)}
function tcInfo(ref){const [t,a]=ref.split(':'),i=+a;
  if(t==='inv'){const s=INV.slots[i];return s&&{...thingInfo(s.k,s.dur),b:packActs(s)}}
  if(t==='eq'){const w=W[i];if(!w.owned||w.id==='fists')return{n:i===0?'Bare hands':i===1?'No long gun':'No pistol'};const k=w.type==='bow'?'bow':w.type==='gun'?gunIdOf(w):w.id;
    const f=thingInfo(k,w.type==='gun'?gunState(w):w.dur);if(w.type==='bow')f.x=`${P.arrows} arrow${P.arrows===1?'':'s'}`;return{...f,n:w.name,b:[['Put in pack','unequip']]}}
  if(t==='lin'){const s=INV.lining;return s?{...thingInfo(s.k),x:'Yours even if you go down.',b:[['Take out','take']]}:{n:'Hidden pocket',d:'Holds one small thing. It stays with you when you go down.'}}
  if(t==='wear')return{n:wornNow()[i][1]};
  if(t==='cin'||t==='cpk'){const s=CHEST&&(t==='cin'?chestSlots(CHEST.home):INV.slots)[i];return s&&thingInfo(s.k,s.dur)}
  if(t==='buy'){const r=TRADE&&TRADE.buy&&TRADE.buy[i];if(!r)return null;const no=P.cash<r.price;return{...thingInfo(r.k,r.dur),by:no?'You can\'t afford this.':'',b:no?[]:[['Buy one','b'],...(r.have>1&&P.cash>=r.price*2?[['Buy all','B']]:[])]}}
  if(t==='sell'){const r=TRADE&&TRADE.sell&&TRADE.sell[i];if(!r)return null;const n=TRADE.n,no=r.have<1?'You have none.':npcMoney(n)<r.price?`${n.first} can't afford this.`:'';return{...thingInfo(r.k,r.dur),x:r.need?`Wants ${r.max}`:thingInfo(r.k,r.dur).x,by:no,b:no?[]:[['Sell one','s'],...(r.have>1&&r.max>1&&npcMoney(n)>=r.price*2?[['Sell all','S']]:[])]}}
  if(t==='keep'){const s=INV.slots[i];return s&&TRADE&&{...thingInfo(s.k,s.dur),by:`${TRADE.n.first} doesn't buy this.`}}
  if(t==='mbuy'){const x=MARKET.buy[i];if(!x)return null;const no=P.cash<x.l.price;return{...thingInfo(x.l.k,x.l.dur),x:`Sold by ${escH(x.l.seller)}`,by:no?'You can\'t afford this.':'',b:no?[]:[['Buy one','b'],...(x.l.n>1?[['Buy all','B']]:[])]}}
  if(t==='mine'){const x=MARKET.yours[i];return x&&{...thingInfo(x.l.k,x.l.dur),x:`Listed at $${x.l.price}${x.l.n>1?' each':''}`,b:[['Take back','t']]}}
  if(t==='mpk'){const r=MARKET.pack[i];return r&&{...thingInfo(r.k,r.dur),form:`<label>Price $<input id="mp${i}" inputmode="numeric" value="${r.slot!=null?wAsk(r.k,r.dur):mktOffer(r.k)}"></label>`,b:[[r.n>1?'List one':'List','l'],...(r.n>1?[['List all','L']]:[])]}}
  if(t==='job'){const j=JOBS[i];return j&&{n:j.title,d:escH(j.desc),x:j.tries?triesText(j).trim().replace(/\.$/,''):'',h:lostLine(j)}}
  if(t==='bnt'){const b=BOUNTIES[i];return b&&{n:b.title,d:`${escH(b.who)}. ${escH(b.town)}, ${escH(b.camp)}. ${b.crewKnown?`${b.crew} armed`:'Number unknown'}.`,x:b.tries?triesText(b).trim().replace(/\.$/,''):'',h:lostLine(b)}}
  return null}
function lostLine(o){const l=lostById(o.lostId);return l&&!l.out&&!(o.taker)?`${escH(l.name)} took this and has not come back.`:''}
function tcAct(ref,act){const [t,a]=ref.split(':'),i=+a;
  if(t==='inv')packAct(act,i);else if(t==='lin'){liningTake();tcClear();renderInv()}else if(t==='eq')packAct(act,'e'+i);
  else if(t==='buy'||t==='sell'){if(TRADE)tradeAct(act,i)}
  else if(t==='mbuy'||t==='mine'||t==='mpk'){if(MARKET.open){const el=document.activeElement;if(el&&el.id==='mp'+i)el.blur();mktAct(act,i);tcClear();renderMarket()}}}
function tcPrimary(){if(!TC.ref)return false;const i=tcEl(TC.ref)&&tcInfo(TC.ref);if(!i||!i.b||!i.b.length)return false;if(i.form&&!TC.pin){tcShow(TC.ref,true);return true}tcAct(TC.ref,i.b[0][1]);return true}
document.addEventListener('mouseover',e=>{if(TC.pin)return;const el=e.target.closest&&e.target.closest('[data-ct]');if(el){if(TC.ref!==el.dataset.ct||tCard.hidden)tcShow(el.dataset.ct,false)}else if(TC.ref&&!tCard.contains(e.target))tcClear()});
document.addEventListener('click',e=>{if(!e.target.closest)return;const b=e.target.closest('#tcard [data-tb]');if(b){if(TC.ref)tcAct(TC.ref,b.dataset.tb);return}if(tCard.contains(e.target))return;
  const el=e.target.closest('.it[data-ct]');if(!el||el.closest('#chest')){if(TC.pin&&!el)tcClear();return}
  if(e.detail>1)return;if(TC.pin&&TC.ref===el.dataset.ct){TC.pin=false;tcShow(el.dataset.ct,false)}else tcShow(el.dataset.ct,true)});
document.addEventListener('dblclick',e=>{const el=e.target.closest&&e.target.closest('.it[data-ct]');if(!el||el.closest('#chest'))return;tcShow(el.dataset.ct,true);tcPrimary()});
// ---------- arrow keys: move between things, or up and down a list of sections ----------
function tMove(dx,dy){const T=TABLES.find(t=>!t.hidden);if(!T)return;const L=[...T.querySelectorAll('.it[data-ct]')].filter(e=>e.offsetParent!==null);
  if(!L.length){const S=[...T.querySelectorAll('.sec')].filter(e=>e.offsetParent!==null);if(!S.length||!dy)return;let i=S.findIndex(e=>e===document.activeElement);if(i<0)i=S.findIndex(e=>e.classList.contains('on'));i=(i+dy+S.length)%S.length;S[i].focus();if(S[i].dataset.j||S[i].dataset.ps||S[i].dataset.tab)S[i].click();return}
  const cur=TC.ref&&L.find(e=>e.dataset.ct===TC.ref);if(!cur){const f=L.find(e=>e.closest('#ivg,#chIn,.cl'))||L[0];tcShow(f.dataset.ct,false);return}
  const c=cur.getBoundingClientRect(),cx0=c.left+c.width/2,cy0=c.top+c.height/2;let best=null,bs=1e9;
  for(const e of L){if(e===cur)continue;const r=e.getBoundingClientRect(),x=r.left+r.width/2-cx0,y=r.top+r.height/2-cy0,f=x*dx+y*dy,s=Math.abs(x*dy)+Math.abs(y*dx);if(f<8)continue;const sc=f+s*2.4;if(sc<bs){bs=sc;best=e}}
  if(best){best.scrollIntoView({block:'nearest'});tcShow(best.dataset.ct,false)}}
addEventListener('keydown',e=>{if(LISTEN||POP||OFFER||DICE||!TABLES.some(t=>!t.hidden))return;if(e.target&&e.target.tagName==='INPUT'){if(e.code==='Enter'&&TC.ref){e.preventDefault();e.stopImmediatePropagation();tcPrimary()}return}
  const d={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.code];
  if(d){if(mapOpen||!savesEl.hidden)return;e.preventDefault();e.stopImmediatePropagation();tMove(d[0],d[1]);return}
  if(e.code==='Enter'&&TC.ref){e.preventDefault();e.stopImmediatePropagation();if(CHEST)chestKey(TC.ref);else tcPrimary();return}
  if(kc(e.code)==='KeyX'&&invOpen&&TC.ref&&TC.ref.startsWith('inv:')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)packAct('drop',+TC.ref.slice(4))}},true);
// ---------- several times a second: the clock, how you are doing, what just happened, and shutting the table when you are hit ----------
const cashText=()=>`<b>$${Math.round(P.cash)}</b>${BANK_BAL>0?` &nbsp; $${Math.round(BANK_BAL)} in the bank`:''}`;
const setH=(el,h)=>{if(el&&el._h!==h){el._h=h;el.innerHTML=h}};
function closeTables(){if(MENU.open)closeMenu();closeChest();if(TRADE)closeTrade();if(CIVIC)closeCivic();closeMarket();closeBounty();if(benchOpen)closeBench()}
let tHurt=0,tMsgT=0;
function needsHTML(){const h=P.hunger||0,t=P.thirst||0,b=(n,v,c,w,bad)=>`<div${bad?' class="bad"':''}>${n}<span>${w}</span><u><i style="width:${Math.round(100*clamp(v,0,1))}%;background:${c}"></i></u></div>`;
  return b('Health',P.hp/100,'#a8301f',`${Math.max(0,Math.ceil(P.hp))}${hpCap()<100?` of ${hpCap()}`:''}`,P.hp<35)+b('Food',1-h,'#c89a3a',h>=1?'Starving':h>=.75?'Hungry':h>=.45?'Peckish':'Fed',h>=.75)+b('Water',1-t,'#6f8aa0',t>=1?'Parched':t>=.75?'Thirsty':t>=.45?'Dry':'Fine',t>=.75)}
function tableTick(){const hit=P.hurt>0&&running;if(hit&&!tHurt&&TABLES.some(t=>!t.hidden))closeTables();tHurt=hit;
  const open=tableOpen();if(!open&&!TABLES.some(t=>!t.hidden)){if(TC.ref)tcClear();setH(tMsgEl,'');return}
  if(TC.ref&&!tcEl(TC.ref))tcClear();
  const clk=started?`Day ${day}, ${fmtClock(clock)} &nbsp; ${cashText()}`:'';for(const e of document.querySelectorAll('.tclock'))setH(e,clk);
  for(const e of document.querySelectorAll('.tnd'))if(e.offsetParent!==null)setH(e,needsHTML());
  for(const c of document.querySelectorAll('.tpor'))if(c.offsetParent!==null){const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,272,320);g.drawImage(PAINT.get(LOOK,portraitState()),0,0,272,320)}
  if(invOpen)packTick();if(JR.open&&MENU.tab==='health')renderHealth();
  let m='';if(open&&ov.hidden&&!mapOpen){if(P.action)m=`${P.action.label}…`;else for(let i=msgs.length-1;i>=0;i--){const q=msgs[i];if(q.a<=now&&now-q.a<Math.min(q.d,7)&&q.a>=tMsgT){m=escH(q.t);break}}}setH(tMsgEl,m)}
setInterval(tableTick,100);
// ---------- pause: one list, one page ----------
let PS='save';
function pauseTo(s){PS=s;for(const b of ov.querySelectorAll('[data-ps]'))b.classList.toggle('on',b.dataset.ps===s);document.getElementById('psSave').hidden=s!=='save';document.getElementById('psSnd').hidden=s!=='snd';document.getElementById('psKey').hidden=s!=='key';if(s==='save')openSaves('save');pauseToggles()}
function pauseToggles(){const v={mute:!MUTED,capt:CAPTIONS,plain:PLAIN};for(const b of ov.querySelectorAll('[data-pt]')){const on=v[b.dataset.pt];b.textContent=on?'On':'Off';b.classList.toggle('go',on)}}
ov.addEventListener('click',e=>{const s=e.target.closest('[data-ps]');if(s){pauseTo(s.dataset.ps);return}const b=e.target.closest('[data-pt]');if(!b)return;const k=b.dataset.pt;
  if(k==='mute')toggleMute();else if(k==='capt')document.getElementById('mmCapt').click();else{PLAIN=!PLAIN;document.body.classList.toggle('plainType',PLAIN);try{localStorage.setItem('sallowPlain',PLAIN?'1':'0')}catch(x){}}pauseToggles()});
