// ---------- NPC bounty hunters: travelers who read the Warwick board, claim one notice and hunt the group in person ----------
const HUNTERS=[];let hunterT=12,hunterSeq=1;
const HUNTER_FIRST=['Lyle','Mona','Brace','Ada','Rook','Hale','Cora','Dace','Inez','Mott','Sadie','Wendell','Opal','Silas'];
const HUNTER_LAST=['Sager','Kitt','Hobb','Vey','Phalen','Cray','Rusk','Vann','Kade','Lyne','Merritt','Bode','Sorrel'];
// how a hunt ended reaches town by word of mouth, unless you were there
function hunterNews(h,t){t=t.replace(/ The [^.]* bounty is marked failed\./,'');witness(h.x,h.y,t,700);sendNews(t,t,R(2,8))}
function removeHunter(h){const i=HUNTERS.indexOf(h);if(i>=0)HUNTERS.splice(i,1)}
function spawnHunter(){
  const first=pick(HUNTER_FIRST),last=pick(HUNTER_LAST),x=(WX0-9)*TS+16,y=(WY0+R(18,38))*TS+16;
  const h={id:'h'+(hunterSeq++),name:first+' '+last,first,look:npcLook(Math.random()<.3?'f':'m',{hat:'duster',coat:'duster',pack:0}),x,y,lx:x,ly:y,home:{x:(WX0-9)*TS+16,y:(WY0+21)*TS+16},gun:pick(['win94','piperifle','coach','rev','pipeshot']),aim:0,r:11,hp:170,maxHp:170,hurtT:0,walk:0,moving:0,state:'toBoard',t:0,path:[],repath:0,targetBountyId:null,groupId:null,targetX:0,targetY:0,travelT:0,fightT:0,cd:RF(.4,1.2),cash:0,dead:false};
  HUNTERS.push(h);return h;
}
function hunterStep(h,tx,ty,sp,dt){
  h.repath-=dt;if(h.repath<=0||!h.path||!h.path.length){h.repath=1.1;h.path=findPath(h.x,h.y,tx,ty,passN)||[]}
  while(h.path.length&&Math.hypot(h.path[0].x-h.x,h.path[0].y-h.y)<16)h.path.shift();
  if(!h.path.length){const dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy);if(d>2){h.aim=Math.atan2(dy,dx);const nx=h.x+dx/d*Math.min(d,sp*dt),ny=h.y+dy/d*Math.min(d,sp*dt);if(passN(nx/TS|0,ny/TS|0)){h.x=nx;h.y=ny}}return}
  const wp=h.path[0],ti=idx(wp.x/TS|0,wp.y/TS|0);
  if(map[ti]===T.DOOR&&!doorOpen[ti]&&Math.hypot(wp.x-h.x,wp.y-h.y)<40){doorOpen[ti]=1;sfx('door',.4,wp.x,wp.y);h.path.shift();return}
  const dx=wp.x-h.x,dy=wp.y-h.y,d=Math.hypot(dx,dy);if(d>2)h.aim=Math.atan2(dy,dx);
  if(d<=sp*dt){h.x=wp.x;h.y=wp.y;h.path.shift()}else{h.x+=dx/d*sp*dt;h.y+=dy/d*sp*dt}
}
function acceptBountyByHunter(b,h){
  if(!b||b.state!=='AVAILABLE'||b.acceptedBy||!h||h.dead||HUNTERS.indexOf(h)<0)return false;
  const g=groupById(b.groupId);if(!g||g.status==='cleared'||g.status==='accepted'||g.status==='expired')return false;
  b.acceptedBy={type:'hunter',id:h.id,name:h.name};b.state='ACCEPTED';g.status=g.spawned?'active':'accepted';
  h.targetBountyId=b.id;h.groupId=g.id;h.targetX=g.x;h.targetY=g.y;h.state='toTarget';h.t=0;h.path=[];h.repath=0;
  h.travelT=Math.max(10,Math.hypot(g.x-h.x,g.y-h.y)/62);h.fightT=R(18,34);h.cd=RF(.5,1.2);
  tryActivateBounty(b);
  witness(h.x,h.y,`${h.name} takes the ${b.title} notice off the board.`,260);
  if(BOUNTY.open)renderBounty();if(started)saveGame();return true;
}
function hunterShoot(h,t){
  if(!t||t.dead)return;const dx=t.x-h.x,dy=t.y-h.y,d=Math.hypot(dx,dy)||1,a=Math.atan2(dy,dx),spread=.035+.045*Math.min(1,d/600),acc=a+(Math.random()-.5)*spread*2;
  h.aim=a;h.shotT=now;flashes.push({x:h.x+Math.cos(a)*22,y:h.y-22+Math.sin(a)*22,l:.08});
  tracers.push({x1:h.x,y1:h.y-22,x2:h.x+Math.cos(acc)*Math.min(d,640),y2:h.y-22+Math.sin(acc)*Math.min(d,640),l:.07});
  sfx(GUNS[h.gun]&&GUNS[h.gun].falloff?'shotgun':'rifle',.85,h.x,h.y);
  const gun=GUNS[h.gun]||{},chance=clamp(.82-d/1600-(gun.falloff?0:.05),.25,.9);
  if(Math.random()<chance)hitOutlaw(t,R(24,36),acc,h);
}
function hurtHunter(h,dmg,a){
  if(!h||h.dead)return;h.hp-=dmg;h.hurtT=now;blood(h.x,h.y,5,a||0);
  if(h.hp<=0){h.dead=true;const b=bountyById(h.targetBountyId);if(b&&(b.state==='ACCEPTED'||b.state==='ACTIVE')&&b.acceptedBy&&b.acceptedBy.type==='hunter'&&b.acceptedBy.id===h.id){failBounty(b,`${h.name} was killed by the ${b.title}`,h);hunterNews(h,`${h.name} was killed at ${b.camp}. The ${b.who} bounty is marked failed.`)}else hunterNews(h,`${h.name} was killed.`);removeHunter(h)}
}
function resolveOffscreenFight(h,g,b){
  if(!g)return;if(!g.spawned&&!tryActivateBounty(b))return;
  const alive=OUTLAWS.filter(o=>!o.dead&&o.group===g.id),win=Math.random()<clamp(.64-g.risk*.07+(h.hp/h.maxHp-.75)*.25,.12,.84);
  if(win){for(const o of alive){o.hp=0;o.dead=true}completeBanditGroup(g,b);if(h.state!=='return'){h.state='return';h.t=0;h.path=[]}h.hp=Math.max(20,Math.round(h.hp-R(10,45)));hunterNews(h,`${h.name} clears ${g.place} and ends ${g.leader}.`)}
  else{const die=Math.random()<clamp(.16+g.risk*.05,.16,.5);if(die){h.dead=true;failBounty(b,`${h.name} was killed by the ${b.title}`,h);hunterNews(h,`${h.name} was killed at ${g.place}. The ${b.who} bounty is marked failed.`);removeHunter(h)}else{failBounty(b,`${h.name} was driven off`);h.hp=Math.max(18,Math.round(h.maxHp*RF(.2,.36)));h.state='retreat';h.t=0;h.path=[];hunterNews(h,`${h.name} is driven off from ${g.place}, hurt. The ${b.who} bounty is marked failed.`)}}
}
function updHunters(dt){
  hunterT-=dt;if(hunterT<=0){hunterT=R(160,360);if(HUNTERS.length<2&&Math.random()<.82&&started)spawnHunter()}
  for(const h of [...HUNTERS]){
    if(h.dead||HUNTERS.indexOf(h)<0)continue;
    if(h.cd>0)h.cd-=dt;
    if(h.state==='toBoard'){
      if(Math.hypot(h.x-B_AT.x,h.y-B_AT.y)>50)hunterStep(h,B_AT.x,B_AT.y+26,58,dt);else{h.state='read';h.t=R(2.5,4.5)}
    }else if(h.state==='read'){
      h.t-=dt;if(h.t>0)continue;
      const open=BOUNTIES.filter(b=>b.state==='AVAILABLE'&&!b.acceptedBy);
      const top=open.slice().sort((a,b)=>b.pay/Math.max(1,b.risk)-a.pay/Math.max(1,a.risk)).slice(0,3);
      const b=top.length&&Math.random()<.86?pick(top):null;
      if(b&&acceptBountyByHunter(b,h))continue;
      h.state='return';h.t=0;h.path=[];
    }else if(h.state==='toTarget'){
      const b=bountyById(h.targetBountyId);
      if(!b||b.state==='FAILED'||b.state==='EXPIRED'||b.state==='COMPLETED'){h.state='return';h.t=0;h.path=[];continue}
      tryActivateBounty(b);
      const g=groupById(h.groupId),tx=g?g.x:h.targetX,ty=g?g.y:h.targetY;
      const far=Math.hypot(P.x-h.x,P.y-h.y)>1500&&Math.hypot(P.x-tx,P.y-ty)>1500;
      if(far){const dx=tx-h.x,dy=ty-h.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,62*dt),nx=h.x+dx/d*s,ny=h.y+dy/d*s;if(passN(nx/TS|0,ny/TS|0)){h.x=nx;h.y=ny}else{h.x+=dx/d*s*.35;h.y+=dy/d*s*.35}h.aim=Math.atan2(dy,dx)}
      else hunterStep(h,tx,ty,62,dt);
      h.travelT-=dt;
      if(Math.hypot(h.x-tx,h.y-ty)<96||h.travelT<=0){if(Math.hypot(h.x-tx,h.y-ty)>170){const p=banditOpenNear(tx,ty,110);if(p){h.x=p.x;h.y=p.y}}h.state='fight';h.fightT=R(18,34);h.path=[];h.repath=0}
    }else if(h.state==='fight'){
      const b=bountyById(h.targetBountyId),g=groupById(h.groupId);
      if(!b||!g||b.state==='FAILED'||b.state==='EXPIRED'||g.status==='cleared'){h.state='return';h.t=0;h.path=[];continue}
      if(!g.spawned&&!tryActivateBounty(b))continue;
      const alive=OUTLAWS.filter(o=>!o.dead&&o.group===g.id);
      if(!alive.length){if(g.status!=='cleared')completeBanditGroup(g,b);h.state='return';h.t=0;h.path=[];continue}
      if(h.hp<h.maxHp*.28){failBounty(b,`${h.name} was hurt and pulled out`);h.state='retreat';h.t=0;h.path=[];hunterNews(h,`${h.name} is hurt and pulls out of the fight at ${g.place}. The ${b.who} bounty is marked failed.`);continue}
      const far=Math.hypot(P.x-h.x,P.y-h.y)>1300&&Math.hypot(P.x-g.x,P.y-g.y)>1300;
      if(far){h.fightT-=dt;if(h.fightT<=0)resolveOffscreenFight(h,g,b);continue}
      let tgt=null,td=560;
      for(const o of alive){const d=Math.hypot(o.x-h.x,o.y-h.y);if(d<td&&los(h.x,h.y,o.x,o.y)){td=d;tgt=o}}
      if(tgt){h.aim=Math.atan2(tgt.y-h.y,tgt.x-h.x);if(h.cd<=0){hunterShoot(h,tgt);h.cd=R(1.0,1.65)}}
      else{let ne=alive[0],nd=Math.hypot(ne.x-h.x,ne.y-h.y);for(const o of alive){const d=Math.hypot(o.x-h.x,o.y-h.y);if(d<nd){nd=d;ne=o}}hunterStep(h,ne.x,ne.y,60,dt)}
    }else if(h.state==='retreat'||h.state==='return'){
      const hx=h.home.x,hy=h.home.y;
      if(Math.hypot(P.x-h.x,P.y-h.y)>1400){const dx=hx-h.x,dy=hy-h.y,d=Math.hypot(dx,dy)||1,s=Math.min(d,62*dt);h.x+=dx/d*s;h.y+=dy/d*s}
      else if(Math.hypot(h.x-hx,h.y-hy)>70)hunterStep(h,hx,hy,58,dt);
      else{h.t=(h.t||0)+dt;if(h.t>2){removeHunter(h);continue}}
    }
    h.moving=Math.hypot(h.x-h.lx,h.y-h.ly)>.25;h.lx=h.x;h.ly=h.y;
  }
}
function mktAct(a,i){const note=t=>{MARKET.note=t;renderMarket()};if(!MARKET.open)return;
  if(a==='b'||a==='B'){const x=MARKET.buy[i];if(!x)return;const l=x.l;let cnt=a==='B'?Math.min(l.n,Math.max(1,Math.floor(P.cash/l.price))):1;
    const left=invAdd(l.k,cnt,l.dur),got=cnt-left;if(got<1){note('Your pack is full.');return}
    P.cash-=got*l.price;const s=G.find(g=>g.name===l.seller);if(s)s.cash=(s.cash||0)+got*l.price;
    l.n-=got;if(l.n<=0)MARKET.list.splice(MARKET.list.indexOf(l),1);mktBought(l.k,got);sfx('coins');note(`Bought ${got} × ${nameOf(l.k).toLowerCase()} for $${got*l.price}.`);return}
  if(a==='t'){const x=MARKET.yours[i];if(!x)return;const l=x.l;MARKET.list.splice(MARKET.list.indexOf(l),1);const left=invAdd(l.k,l.n,l.dur);if(left>0)items.push({x:P.x+R(-10,10),y:P.y+12,kind:l.k,n:left,dur:l.dur});note(`Took ${l.n} × ${nameOf(l.k).toLowerCase()} back.`);return}
  if(a==='l'||a==='L'){const r=MARKET.pack[i];if(!r)return;const el=document.getElementById('mp'+i),price=Math.max(1,Math.round(+el.value||(r.slot!=null?wAsk(r.k,r.dur):mktOffer(r.k))));if(r.slot!=null){const s=INV.slots[r.slot];if(!s||s.k!==r.k)return;INV.slots[r.slot]=null;invDirty=1;MARKET.list.push({id:MARKET.id++,seller:'You',k:r.k,n:1,dur:r.dur,price});sfx('coins');note(`Listed the ${nameOf(r.k,r.dur).toLowerCase()} at $${price}.`);return}
    const cnt=a==='L'?r.n:1,left=invRemove(r.k,cnt),got=cnt-left;if(got<1){note('You have none of that.');return}
    MARKET.list.push({id:MARKET.id++,seller:'You',k:r.k,n:got,price});sfx('coins');note(`Listed ${got} × ${nameOf(r.k).toLowerCase()} at $${price} each.`);return}}
mktEl.addEventListener('click',e=>{const b=e.target.closest('button');if(b&&MARKET.open)mktAct(b.dataset.m,+b.dataset.r)});
function updMarket(dt){const td=tradeDay();
  if(MARKET.day!==td){MARKET.day=td;const pay=td===1||td%7===0;
    for(const n of G){if(pay&&SALARY[n.role]&&n.settlement&&!(SUP.on&&SUP.farms[n.settlement]))n.bank=(n.bank||0)+SALARY[n.role];   /* Warwick's public wages come from the treasury (taxes.js) */
      const sp=SHOP_PACK[n.role];if(sp){n.inv=n.inv||{};for(const k in sp)n.inv[k]=(n.inv[k]||0)+Math.round(sp[k]*(SCARCE[k]?.2:1)*RF(.7,1.2))}
      if(SHOPS[n.role])stockUp(n);
      // some of them walk up to the north well every morning and sell what they carry back
      if(['labourer','laundress','farmer','carpenter','seamstress'].includes(n.role)&&!n.settlement){n.inv=n.inv||{};n.inv.water=Math.max(4,n.inv.water||0)+R(1,2)}}
    for(const k in MARKET.bought)MARKET.bought[k]*=.35
    for(const n of G)if(n.soldK)for(const k in n.soldK)n.soldK[k]*=.5
        // unsold goods are pulled after six days and never go back in a pack, so no one re-lists the same pile for ever
    MARKET.list=MARKET.list.filter(l=>l.seller==='You'||day-(l.d==null?day:l.d)<6)}
  for(const n of G)npcSell(n);
  for(const n of G)if(n.buyCd>0)n.buyCd-=dt;
  MARKET.tick-=dt;if(MARKET.tick>0)return;MARKET.tick=3;MARKET.alt=!MARKET.alt;
  if(Math.random()<.22&&npcArms())return;if(MARKET.alt){npcShop();return}
  if(!MARKET.list.length)return;
  const inside=G.filter(n=>inOutpost(n)&&npcMoney(n)>2&&!(n.buyCd>0));if(!inside.length)return;
  const b=pick(inside),ok=MARKET.list.filter(l=>ITEMS[l.k]&&l.seller!==b.name&&npcWants(b,l.k)&&l.price<=npcMoney(b)&&l.price<=npcLimit(b,l.k)).sort((a,c)=>a.price-c.price);
  if(!ok.length)return;const l=ok[0],cap=npcLimit(b,l.k),q=Math.min(l.n,Math.max(1,Math.floor(npcMoney(b)/l.price)),l.price<=cap*.4?3:l.price<=cap*.6?2:1);
  if(!npcPay(b,q*l.price))return;b.spent=(b.spent||0)+q*l.price;b.buyCd=R(3,8)*HOUR;l.n-=q;if(l.n<=0)MARKET.list.splice(MARKET.list.indexOf(l),1);
  const s=G.find(g=>g.name===l.seller);if(l.seller==='You'){const gross=q*l.price,fee=Math.round(gross*TAX.fee),net=gross-fee;BANK_BAL+=net;TAX.treasury+=fee;TAX.collected+=fee;soldYours(b,l,q,gross,fee,net)}else if(s)s.bank=(s.bank||0)+q*l.price;
  if(l.k==='food'){b.hunger=0;b.inv=b.inv||{};b.inv.food=(b.inv.food||0)+q}else if(l.k==='bandages')b.hp=Math.min(b.maxHp,b.hp+20*q);
  else{b.inv=b.inv||{};b.inv[l.k]=(b.inv[l.k]||0)+q}
  mktBought(l.k,q);if(MARKET.open)renderMarket()}
// townsfolk also buy from the shopkeepers, so shop money moves without the player
function npcShop(){const shops=G.filter(n=>SHOPS[n.role]&&(n.act==='work'||n.act==='stall')&&(n.stock||[]).some(s=>s.n>0));
  if(!shops.length)return;const s=pick(shops),buyers=G.filter(n=>n!==s&&inOutpost(n)&&npcMoney(n)>4);if(!buyers.length)return;
  const b=pick(buyers.filter(n=>!(n.buyCd>0)));if(!b)return;const want=(s.stock||[]).filter(it=>it.n>0&&ITEMS[it.k]&&npcWants(b,it.k));if(!want.length)return;
  const it=pick(want),price=shopPrice(s,it.k,it.dur);
  const cheap=MARKET.list.filter(l=>l.k===it.k&&l.price<=npcLimit(b,it.k)).reduce((m,l)=>Math.min(m,l.price),1e9);
  if(price>npcLimit(b,it.k)*1.7)return;  // too dear even for a sure thing
  if(cheap<=price&&Math.random()<.5)return;  // half the folk check the board first and skip a dearer shelf
  if(!npcPay(b,price))return;b.spent=(b.spent||0)+price;b.buyCd=R(3,8)*HOUR;it.n--;s.cash=(s.cash||0)+price;s.soldK=s.soldK||{};s.soldK[it.k]=(s.soldK[it.k]||0)+1;
  if(it.k==='food'){b.hunger=0;b.inv=b.inv||{};b.inv.food=(b.inv.food||0)+1}
  else if(it.k==='bandages')b.hp=Math.min(b.maxHp,b.hp+20);
  else{b.inv=b.inv||{};b.inv[it.k]=(b.inv[it.k]||0)+1}}
