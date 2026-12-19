// ---------- gear: people want a better weapon as much as you do. They keep the best one and sell the rest ----------
const condOf=(k,dur)=>GUNS[k]?clamp(((dur&&dur.cond)??100)/100,0,1.3):MELEE[k]&&isFinite(MELEE[k].dur)?clamp((dur??MELEE[k].dur)/MELEE[k].dur,0,1):1;
const condText=(k,dur)=>k==='bow'?'Good order':`${Math.round(condOf(k,dur)*100)}% condition`;
// how much a weapon is worth carrying, which is not quite what it sells for
function gearVal(k,dur){if(!k)return 0;if(k==='bow')return 55;return valueOf(k,dur)+(GUNS[k]?60:0)}
const gearOf=n=>gearVal(n.gun,GUNS[n.gun]?{cond:n.gunCond??100,mods:n.gunSt&&n.gunSt.mods}:n.gunSt);
const wantsArms=n=>!n.dead&&!['preacher','mayor','doctor','registrar','hallkeeper'].includes(n.role)&&(n.guard||n.scav||n.settlerGuard||!!GUNS[n.gun]||(n.soul&&n.soul.courage>.48));
// shots from townspeople hurt as much as the gun they are holding
const npcDmg=n=>{const g=GUNS[n.gun];return g?clamp(Math.round(g.dmg*Math.min(4,g.pellets||1)*.85),28,80):45};
function equipNPC(n,k,dur){const old=n.gun;if(old&&(GUNS[old]||MELEE[old]&&MELEE[old].dur<1e9)&&old!=='fists')(n.spare=n.spare||[]).push({k:old,n:1,dur:GUNS[old]?{...(n.gunSt||{}),cond:Math.round(n.gunCond??100),loaded:0,mods:n.gunSt&&n.gunSt.mods||null}:n.gunSt??MELEE[old].dur});
  n.gun=k;n.gunSt=dur&&typeof dur==='object'?{...dur}:dur;n.gunCond=GUNS[k]?Math.min(100,(dur&&dur.cond)??100):100;n.cd=1}
// townspeople keep a pistol in a coat or under a counter until they need it
const showsArms=n=>!!(n.guard||n.scav||n.settler||n.act==='defend'||n.threatT>now||n.alarmT>now||n.shotT>now-3||MELEE[n.gun]);
function gotWeapon(n,k,dur){if(wantsArms(n)&&gearVal(k,dur)>gearOf(n)*1.15){equipNPC(n,k,dur);return true}n.spare=n.spare||[];if(n.spare.length<3)n.spare.push({k,n:1,dur});return false}
const wAsk=(k,dur)=>Math.max(1,Math.round(valueOf(k,dur)*.8));
// once a day, what they have no use for goes to a shop that buys weapons, or on the board
function sellSpares(n){if(!n.spare||!n.spare.length||!inOutpost(n))return;n.spare=n.spare.filter(s=>s.n>0);for(const s of n.spare.splice(0)){const shop=pick(G.filter(g=>g!==n&&!g.dead&&!g.settlement&&SHOPS[g.role]&&SHOPS[g.role].buys[GUNS[s.k]?'GUN':'MELEE'])),p=Math.max(1,Math.round(valueOf(s.k,s.dur)*.5));
    if(shop&&Math.random()<.4&&npcPay(shop,p)){n.cash=(n.cash||0)+p;(shop.stock=shop.stock||[]).push(s)}else if(MARKET.list.filter(l=>!ITEMS[l.k]).length<12)MARKET.list.push({id:MARKET.id++,seller:n.name,k:s.k,n:1,dur:s.dur,price:wAsk(s.k,s.dur),d:day});else n.spare.push(s)}}
function paySeller(b,l,price){if(l.seller==='You'){const fee=Math.round(price*TAX.fee),net=price-fee;BANK_BAL+=net;TAX.treasury+=fee;TAX.collected+=fee;soldYours(b,l,1,price,fee,net)}else{const s=G.find(g=>g.name===l.seller);if(s)s.cash=(s.cash||0)+price}}
// somebody with money and a poor weapon looks at what is for sale
function npcArms(){const t=worldHr();
  // dealers pick up anything on the board they can sell on
  if(Math.random()<.12){const d=pick(G.filter(n=>shopOpen(n)&&!n.settlement&&SHOPS[n.role].buys.GUN));if(d){const l=MARKET.list.find(l=>!ITEMS[l.k]&&l.seller!==d.name&&l.price<=valueOf(l.k,l.dur)*.82&&npcMoney(d)-40>l.price);if(l&&npcPay(d,l.price)){MARKET.list.splice(MARKET.list.indexOf(l),1);(d.stock=d.stock||[]).push({k:l.k,n:1,dur:l.dur});paySeller(d,l,l.price);if(MARKET.open)renderMarket();return true}
    // too dear for his own till: about once a day he has a buyer in another town, and the gun goes out on the next wagon
    if(!(MARKET.wagon>t)){const far=MARKET.list.find(l=>!ITEMS[l.k]&&l.seller!==d.name&&l.price<=valueOf(l.k,l.dur)*.82);if(far){MARKET.wagon=t+R(16,34);MARKET.list.splice(MARKET.list.indexOf(far),1);paySeller(d,far,far.price);if(MARKET.open)renderMarket();return true}}}}
  const b=pick(G.filter(n=>inOutpost(n)&&wantsArms(n)&&!(n.armCd>t)&&!(n.act==='home'&&(clock<6||clock>22))));if(!b)return false;b.armCd=t+R(3,8);
  const fights=b.guard||b.scav,have=gearOf(b),town=b.guard?Math.min(140,(TAX.treasury||0)*.6):0,purse=Math.max(0,npcMoney(b)-(fights?6:40))*(fights?1:.4)+town,keen=b.guard||b.scav?1.35:1.15,L=[];
  for(const l of MARKET.list)if(!ITEMS[l.k]&&l.seller!==b.name)L.push({k:l.k,dur:l.dur,price:l.price,l});
  for(const s of G)if(s!==b&&shopOpen(s)&&!s.settlement)for(const it of s.stock||[])if(it.n>0&&!ITEMS[it.k])L.push({k:it.k,dur:it.dur,price:shopPrice(s,it.k,it.dur),s,it});
  const ok=L.filter(o=>o.price<=purse&&gearVal(o.k,o.dur)>have*(fights||!have?1.25:2)+4&&(fights||SHOPS[b.role]||b.soul&&b.soul.courage>.58||GUNS[o.k]&&GUNS[o.k].pistol||MELEE[b.gun]&&MELEE[o.k])&&o.price<=valueOf(o.k,o.dur)*(o.s?1.9:keen)).sort((a,c)=>gearVal(c.k,c.dur)/c.price**.4-gearVal(a.k,a.dur)/a.price**.4),o=ok[0];if(!o)return false;
  // the town helps arm the watch
  {const own=Math.min(o.price,town?Math.max(0,npcMoney(b)-6):o.price);if(own>0&&!npcPay(b,own))return false;if(own<o.price)TAX.treasury-=o.price-own}
  b.spent=(b.spent||0)+o.price;b.armCd=t+(fights?R(24,60):R(140,260));if(o.l){MARKET.list.splice(MARKET.list.indexOf(o.l),1);paySeller(b,o.l,o.price)}else{o.it.n--;o.s.cash=(o.s.cash||0)+o.price}
  equipNPC(b,o.k,o.dur);bubble(b,pick(['That\'ll do nicely.','Better than what I had.','Now we\'re talking.']));if(MARKET.open)renderMarket();return true}
// your goods found a buyer. You hear about it in town; otherwise it is in the journal when you look
function soldYours(b,l,q,gross,fee,net){const t=`${b.first} bought ${q>1?q+' × ':'my '}${nameOf(l.k,l.dur).toLowerCase()} off the board for $${gross}. $${net} is in the bank, after the town's cut.`;jot(t);if(inOutpost(P))msg(t.replace('my ','your '))}
