// ---------- ailments: whatever can happen to you can happen to them ----------
// Cuts bleed, ribs crack, bites bring on the same fever, and everyone needs water. They patch themselves up if they have what it takes, and sometimes they do not.
const AIL_LINES={bite:['It\'s wire. I caught it on wire. Leave it.','What are you looking at? It\'s nothing.','Don\'t tell anyone. Please. I feel fine.'],fever:['Is it hot in here? It\'s hot in here.','I\'m all right. I just need to sit a while.','Did you say something? I thought somebody said something.'],cut:['It looks worse than it is. I think.','You wouldn\'t have a bandage on you?'],ribs:['Don\'t make me laugh. It hurts when I laugh.','Every breath. Every single breath.'],gash:['Hold this. Press on it. Harder.','It went in deep. I felt it hit something.'],sprain:['Turned it on a root. I\'ll walk it off.','Slow down. I can\'t keep up on this foot.'],concussion:['Say that again? Everything\'s ringing.','Who are you? No. I know. Sorry. I know.']};
const npcOpen=(n,k)=>!!n.wounds&&n.wounds.some(w=>!w.on&&(!k||w.k===k));
const npcCap=n=>n.maxHp*(n.wounds&&n.wounds.length?Math.max(.35,1-n.wounds.reduce((s,w)=>s+WOUND[w.k].cap,0)/100):1);
const npcFev=n=>n.fev?clamp(n.fev.peak*Math.sin(Math.PI*clamp(n.fev.h/FEV.len,0,1))-.17*n.fev.care-n.fev.ease,0,1.2):0;
const ailSlow=n=>(n.wounds&&n.wounds.some(w=>w.k==='ribs')?.85:1)*(n.wounds&&n.wounds.some(w=>w.k==='sprain')?.75:1)*(npcFev(n)>.65?.75:1);
const ailHome=n=>npcFev(n)>.5||npcOpen(n,'bite');
function woundNPC(n,k){if(n.dead)return;n.wounds=n.wounds||[];if(n.wounds.length>=WOUND_MAX)return;n.wounds.push({k,on:0,h:WOUND[k].hrs,clot:150});if(nearYou(n.x,n.y,500))floatAt(n.x,n.y-96,WOUND[k].n.toUpperCase(),'#e0442c',1.6);
  if(k==='bite'){if(!n.fev)n.fev={h:0,peak:FEV.peak,ease:0,care:0};else n.fev.h=Math.min(n.fev.h,FEV.len*.3);remember(n,'danger','One of them bit me. I have told nobody.')}}
// the same odds you get for a hard hit; only the dead bite
function npcHitWound(n,dmg,dead){if(n.hp<=0)return;
  if(HITBY==='armed_machete'){if(Math.random()<.6)woundNPC(n,'gash');return}
  if(HITBY==='armed_pipe'){if(Math.random()<.6){const r=Math.random();woundNPC(n,r<.25?'concussion':r<.62?'ribs':'sprain')}return}if(dead&&Math.random()<.08){woundNPC(n,'bite');return}if(dmg>=8&&Math.random()<clamp((dmg-4)*.016,.06,.34))woundNPC(n,dmg>=15&&Math.random()<.45?'ribs':'cut')}
const docHere=()=>G.find(d=>d.role==='doctor'&&!d.dead);
function ailDeath(n,how,alt){n.lostMsg=1;const home=n.settlement,nm=n.name;witness(n.x,n.y,`${nm} ${how}.`,620);npcDie(n,0,how);if(home&&!livingAt(home).length){cellPopC.fill(-1);FELL[home]=day}sendNews(home?`${nm} of ${home} ${how}.`:`${nm} ${how}.`,alt,home?R(4,12):0)}
// h: how many town hours have gone by
function ailNPC(n,h){if(n.lostId)return;const safe=n.settler||inOutpost(n)||!!n.away&&!nearYou(n.x,n.y,1000),far=!nearYou(n.x,n.y,900);n.thirst=Math.min(1.25,(n.thirst||0)+h*SURV.thirst);   /* same thirst as the player (SURV in player/survival.js) */
  if(n.thirst>=1){n.inv=n.inv||{};if(safe){if(npcPay(n,1))wellFee(n);n.thirst=0;if(n.scav)n.inv.water=Math.max(2,n.inv.water||0)}else if((n.inv.water||0)>0){n.inv.water--;n.thirst=0}else n.hp-=h*HOUR*SURV.parch*n.maxHp/100}   /* parched: the same drain as the player, scaled to their health */
  const W0=n.wounds;if(W0&&W0.length){const calm=!(n.threatT>now-6);
    for(let i=W0.length-1;i>=0;i--){const w=W0[i];
      if((w.k==='cut'||w.k==='gash')&&!w.on&&w.clot>0){w.clot-=h*HOUR;n.hp-=h*HOUR*(w.k==='gash'?.5:.22);if((!far||!inOutpost(n))&&Math.random()<.5)paintBlood(n.x+R(-5,5),n.y+R(-2,5),2)}
      if(!w.on&&calm){w.t=(w.t||0)+h;if(w.t>.2){w.t=0;n.inv=n.inv||{};if((n.inv.bandages||0)>0){n.inv.bandages--;w.on=1}else if(safe&&Math.random()<.5&&npcPay(n,6)){w.on=1;const dc=G.find(d=>d.role==='doctor'&&!d.dead);if(dc&&inOutpost(n))dc.cash=(dc.cash||0)+6}}}
      if(w.on){w.h-=h*(safe?1:.6)*((n.hunger||0)<.8?1:.5);if(w.h<=0)W0.splice(i,1)}}
    // a bite in town does not stay a secret for ever
    if(!n.biteTold&&!n.settlement&&npcOpen(n,'bite')&&inOutpost(n)&&Math.random()<h*.25){n.biteTold=1;addNews(`${n.first} has been bitten, and is hiding it.`,`${n.first} has something wrong with one arm.`,null,n.x,n.y,320)}
    const cap=npcCap(n);if(n.hp>cap)n.hp=Math.max(cap,n.hp-h*40)}else if(n.biteTold&&!n.fev)n.biteTold=0;
  const f=n.fev;if(f){const want=(safe?.5:0)+((n.hunger||0)<.8&&(n.thirst||0)<.9?.5:0);f.care+=(want-f.care)*Math.min(1,h/3);f.h+=h*(1+.7*f.care);f.ease=Math.max(0,f.ease-h*.06);const l=npcFev(n),doc=!n.settlement&&inOutpost(n)&&docHere();
    if(doc&&doc!==n&&!f.doc&&l>.3&&Math.random()<h&&npcPay(n,DOC_WOUND)){f.doc=1;doc.cash=(doc.cash||0)+DOC_WOUND;f.peak-=.14;f.h+=(FEV.len-f.h)*.35;for(const w of n.wounds||[])if(w.k==='bite'){w.on=1;w.h*=.5}}
    if(l>.6&&f.ease<.05){n.inv=n.inv||{};const st=doc&&(doc.wares||[]).find(s=>s.k==='fever'&&s.n>0);if((n.inv.fever||0)>0){n.inv.fever--;f.ease=.38}else if(n.role==='fenwickTrader'||n.role==='doctor')f.ease=.38;else if(st&&npcPay(n,20)){st.n--;doc.cash=(doc.cash||0)+20;f.ease=.38}}
    n.hp-=sickDrain(l)*h*HOUR*n.maxHp/100;if(f.h>=FEV.len){n.fev=null;remember(n,'talk','I had the fever and it broke. I did not die of it.')}}
  if(n.hp<=0&&!n.dead){if(f&&sickDrain(npcFev(n))>0)ailDeath(n,'died of a fever',`${n.name} was bitten, and somebody made sure of it before the fever could.`);else if(npcOpen(n,'cut'))ailDeath(n,'bled out',`${n.name} was cut up by somebody, and nobody will say who.`);else ailDeath(n,n.scav&&!inOutpost(n)?'went down on the road':'died of their wounds',`${n.name} just sat down and did not get up.`)}}
function tickAil(n,dt){n.ailT=(n.ailT||0)+dt;if(n.ailT<1)return;const t=n.ailT;n.ailT=0;ailNPC(n,gameH(t))}
// work outside the walls is dangerous whether you are watching or not
function roadRisks(){for(const n of [...G])if(n.scav&&!n.dead&&!inOutpost(n)&&!nearYou(n.x,n.y,1100)){const r=Math.random();if(r<.022)for(let k=0;k<4;k++)trBlood(n.x+R(-22,22),n.y+R(-12,12),R(3,6));   /* it happened somewhere: the place shows it */
    if(r<.006)woundNPC(n,'bite');else if(r<.022)woundNPC(n,Math.random()<.3?'ribs':'cut')}}
function ailText(n){const o=[];if(npcOpen(n,'cut'))o.push('bleeding');if(npcOpen(n,'bite'))o.push('hiding one arm');if(npcFev(n)>.45)o.push('flushed and sweating');if(n.wounds&&n.wounds.some(w=>w.k==='ribs'))o.push('holding their side');if(!o.length&&n.wounds&&n.wounds.length)o.push('bandaged');return o.join(', ')}
function ailLine(n){const k=npcOpen(n,'bite')?'bite':npcFev(n)>.45?'fever':npcOpen(n,'cut')?'cut':n.wounds&&n.wounds.some(w=>w.k==='ribs')?'ribs':null;return k&&Math.random()<.75?pick(AIL_LINES[k]):null}
// you can help, if you can spare it
function helpButtons(n){let b='';if(npcOpen(n)&&P.bandages>0)b+='<button data-help="bandages">Give a bandage</button>';if(npcFev(n)>.35&&n.fev.ease<.05&&P.fever>0)b+='<button data-help="fever">Give fever powder</button>';return b}
function helpNPC(n,k){if(P[k]<=0)return'';if(k==='bandages'){const w=n.wounds.find(w=>!w.on&&w.k==='cut')||n.wounds.find(w=>!w.on);if(!w)return'';w.on=1}else{if(!n.fev)return'';n.fev.ease=.38}invRemove(k,1);sfx('cloth');n.opinion=clamp((n.opinion||0)+12,-100,100);remember(n,'player','Player helped me when I was hurt.');jot(k==='fever'?`Gave ${n.first} a fever powder.`:`Patched up ${n.first}.`);return`${n.first} looks at you for a moment. "I won't forget that."`}
