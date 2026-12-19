// ---------- the market: townsfolk list what they can spare, and anyone with cash can buy it ----------
const MKT_AT={x:(WX0+25)*TS+16,y:(WY0+16)*TS+24};
const MARKET={list:[],bought:{},open:false,id:1,day:0,tick:3,note:'',buy:[],pack:[],yours:[]};
// what a shopkeeper keeps in the back room: over-stock above 20 goes to the market, bullets stay in the shop
const SHOP_PACK={trader:{food:1,oil:3,bandages:1,water:4,powder:3,booze:2,drugs:1},arms:{rounds:12,rifle:8,shells:8,arrows:6,flares:2},tinker:{scrap:4,powder:3,repairkit:2},produce:{food:2,water:4,veg:4},grocer:{food:3,water:5,oil:4,bandages:1,powder:3,repairkit:2,booze:2},butcher:{food:1,pork:2},clothier:{bandages:2,oil:3,water:4,food:1,repairkit:2},gunsmith:{rounds:16,rifle:10,shells:8,arrows:8,flares:2,repairkit:3,powder:4},blacksmith:{scrap:5,powder:3,repairkit:3},vellTrader:{food:2,water:6,bandages:2,scrap:3},harrowTrader:{food:1,water:4,oil:3,bandages:3,repairkit:2,rounds:10,rifle:8,shells:6},fenwickTrader:{bandages:4,drugs:2,water:5,food:1,oil:2},northTrader:{rounds:12,rifle:8,shells:6,food:1,water:3,repairkit:2}};
const mktEl=document.getElementById('market');
const npcMoney=n=>(n.cash|0)+(n.bank|0);
function npcPay(n,amt){const c=n.cash|0;if(c>=amt){n.cash=c-amt;return true}const need=amt-c;if((n.bank|0)>=need){n.bank-=need;n.cash=0;return true}return false}
// price follows the board: every unit listed pushes it down, every unit bought pushes it up, and demand fades over days
const mktListed=k=>{let n=0;for(const l of MARKET.list)if(l.k===k)n+=l.n;return n};
const mktPrice=k=>{const l=mktListed(k);return clamp(1+.06*(MARKET.bought[k]||0)-.45*l/(l+25),SCARCE[k]?.85:.5,2.4)};
const mktBought=(k,q)=>{MARKET.bought[k]=(MARKET.bought[k]||0)+q};
const mktAsk=k=>Math.max(1,Math.round((VALUE[k]||1)*(SCARCE[k]?.9:.7)*mktPrice(k)));   // what a seller asks: under the shops
const mktOffer=k=>Math.max(1,Math.round((VALUE[k]||1)*.85*mktPrice(k))); // a fair price to put on a player's goods
function listItem(seller,k,n){if(n<1||!VALUE[k])return;MARKET.list.push({id:MARKET.id++,seller,k,n,price:mktAsk(k),d:day})}
function npcWants(n,k){if(k==='food')return (n.hunger||0)>.2||Math.random()<.25;if(k==='bandages')return n.hp<n.maxHp*.85||npcOpen(n);if(k==='fever')return !!n.fev;if(k==='water')return (n.thirst||0)>.5&&Math.random()<.4;if(k==='rounds'||k==='rifle'||k==='shells')return !!n.gun;
  if(k==='repairkit')return !!(n.gun&&(n.gunCond||100)<70);
  if(k==='oil')return Math.random()<.4;if(k==='scrap')return n.role==='tinker'||n.role==='farmer';return Math.random()<.2}
// what a townsperson will pay for one unit: need sets the ceiling, and anything dearer is left on the board
function npcLimit(n,k){const v=VALUE[k]||1;
  if(k==='food')return Math.max(1,Math.round(v*((n.hunger||0)>.5?1.25:.95)));
  if(k==='bandages')return Math.max(1,Math.round(v*(n.hp<n.maxHp*.6?2:1.3)));
  if(k==='rounds'||k==='rifle'||k==='shells')return Math.max(1,Math.round(v*1.2));
  if(k==='oil')return Math.max(1,Math.round(v*1.1));
  if(k==='scrap')return Math.max(1,Math.round(v*1.0));
  return Math.max(1,Math.round(v*1.1))}
// everyone decides what to keep and what to put on the board; shopkeepers only sell what they are over-stocked on
function npcSell(n){const td=tradeDay();if(n.soldDay===td||!inOutpost(n)||clock<15||!n.inv||MARKET.list.length>150)return;n.soldDay=td;sellSpares(n);
  const shop=SHOPS[n.role],keep={water:4,pork:1,bread:1,veg:1,food:(n.hunger||0)>.35?5:4,bandages:n.hp<n.maxHp*.85?2:1,fever:1,oil:1,scrap:2,powder:1};
  for(const k of Object.keys(n.inv)){let q=n.inv[k]|0;if(q<=0){delete n.inv[k];continue}
    if(shop){if(k==='rounds'||k==='rifle'||k==='shells')continue;const hold=SCARCE[k]?6:20;if(q<=hold)continue;q-=hold}
    else{const am=n.gun&&GUNS[n.gun]&&GUNS[n.gun].ammo;q=Math.max(0,q-(am&&k===am?20:(keep[k]||0)))}
    if(SCARCE[k])q=Math.min(q,2,(k==='water'?4:8)-mktListed(k));
    if(!SCARCE[k])q=Math.min(q,Math.max(0,(k==='bandages'?5:k==='scrap'?16:20)-mktListed(k)));if(q>0&&mktPrice(k)>=.7){n.inv[k]-=q;listItem(n.name,k,q)}}}
function openMarket(){MARKET.open=true;MARKET.note='';mktEl.hidden=false;renderMarket()}
function closeMarket(){if(!MARKET.open)return;MARKET.open=false;mktEl.hidden=true}
function renderMarket(){if(!MARKET.open)return;const $=id=>document.getElementById(id);
  $('mYou').textContent=`$${P.cash}`+(BANK_BAL?` · $${BANK_BAL} in the bank`:'');$('mSellers').textContent=`${MARKET.list.length} listing${MARKET.list.length===1?'':'s'}`;
  MARKET.buy=MARKET.list.map((l,i)=>({l,i})).filter(x=>x.l.seller!=='You');
  $('mBuy').innerHTML=MARKET.buy.map((x,i)=>`<div class="trow"><img alt="" src="${iconURL(x.l.k)}"><span><b>${nameOf(x.l.k,x.l.dur)}</b><small>${x.l.seller} · ${ITEMS[x.l.k]?x.l.n+' left':condText(x.l.k,x.l.dur)}</small></span><em>$${x.l.price}</em><button data-m="b" data-r="${i}" ${P.cash<x.l.price?'disabled':''}>Buy</button><button data-m="B" data-r="${i}" ${P.cash<x.l.price?'disabled':''}>All</button></div>`).join('')
    ||'<p class="tnone">Nothing listed. Scavengers bring hauls home in the afternoon.</p>';
  MARKET.yours=MARKET.list.map((l,i)=>({l,i})).filter(x=>x.l.seller==='You');
  const yours=MARKET.yours.map((x,i)=>`<div class="trow"><img alt="" src="${iconURL(x.l.k)}"><span><b>${nameOf(x.l.k,x.l.dur)}</b><small>${ITEMS[x.l.k]?x.l.n+' waiting · ':condText(x.l.k,x.l.dur)+' · '}$${x.l.price}${ITEMS[x.l.k]?' each':''}</small></span><em></em><button data-m="t" data-r="${i}">Take back</button></div>`).join('');
  const seen=new Map();MARKET.pack=[];for(let si=0;si<INV.slots.length;si++){const s=INV.slots[si];if(!s)continue;if(!ITEMS[s.k]){MARKET.pack.push({k:s.k,n:1,slot:si,dur:s.dur});continue}const r=seen.get(s.k);if(r)r.n+=s.n||1;else{const o={k:s.k,n:s.n||1};seen.set(s.k,o);MARKET.pack.push(o)}}
  const pack=MARKET.pack.map((r,i)=>`<div class="trow"><img alt="" src="${iconURL(r.k)}"><span><b>${nameOf(r.k,r.dur)}</b><small>${r.slot!=null?condText(r.k,r.dur):`you have ${r.n}`}</small></span><input id="mp${i}" value="${r.slot!=null?wAsk(r.k,r.dur):mktOffer(r.k)}" inputmode="numeric" style="width:52px;min-height:28px;background:#14110f;color:#e6c870;border:1px solid #6b6355;text-align:right;font-size:13px"><button data-m="l" data-r="${i}">List</button><button data-m="L" data-r="${i}" ${r.slot!=null?'style="visibility:hidden"':''}>All</button></div>`).join('');
  $('mSell').innerHTML=(MARKET.yours.length?`<div class="tnone" style="margin:0 0 3px">On the board</div>${yours}`:'')+(MARKET.pack.length?`<div class="tnone" style="margin:6px 0 3px">In your pack</div>${pack}`:'<p class="tnone">Nothing in your pack to list.</p>');
  $('mMsg').textContent=MARKET.note||'Prices move with what sells. Walk away or Esc to close.'}

