// ---------- wounds: they hold your health down until they are dressed and have had time to heal ----------
// cap: how much of your health a wound takes away. hrs: town hours a dressed wound needs to close
const WOUND={cut:{n:'Deep cut',cap:12,hrs:28},bite:{n:'Bite',cap:16,hrs:38},ribs:{n:'Cracked ribs',cap:14,hrs:44},gash:{n:'Gash',cap:15,hrs:32},sprain:{n:'Sprained ankle',cap:5,hrs:16},concussion:{n:'Concussion',cap:8,hrs:5}},WOUND_MAX=4,DOC_WOUND=12;
let HITBY=null;   // what the last blow was: an armed one leaves the wound its weapon would
const sprained=()=>P.wounds.find(w=>w.k==='sprain');
P.wounds=[];
const hpCap=()=>Math.max(35,100-P.wounds.reduce((s,w)=>s+WOUND[w.k].cap,0)-((P.hunger||0)>=1?15:0));
const bleeding=w=>(w.k==='cut'||w.k==='gash')&&!w.on&&w.clot>0;
function addWound(k){if(CHEAT.god||P.wounds.length>=WOUND_MAX)return;if(k==='bite')startFever(),jot('One of them bit me. I have told nobody.');P.wounds.push({k,on:k==='concussion'?1:0,h:WOUND[k].hrs,clot:k==='gash'?260:150});floatAt(P.x,P.y-96,WOUND[k].n.toUpperCase(),'#e0442c',1.8);
  msg(k==='gash'?`The blade went in deep. You are bleeding badly. Press ${kn('heal')} to bandage it, now.`:k==='sprain'?`Your ankle turned under you. You can't run on it. Bind it with a bandage (${kn('heal')}).`:k==='concussion'?'Your head rings. Everything swims. It will pass, given time.':k==='cut'?`That opened you up. You are bleeding. Press ${kn('heal')} to bandage it.`:k==='bite'?'It got its teeth into you. Cover it before anybody sees. The fever will come either way.':'Something cracked in your side. Breathing hurts. A tight bandage will help.')}
// hard hits can leave a wound; anything you block or shrug off does not
function woundRoll(dmg,grab){if(P.hp<=0)return;if(grab){return}
  if(HITBY==='armed_machete'){if(Math.random()<.6)addWound('gash');return}
  if(HITBY==='armed_pipe'){if(Math.random()<.6){const r=Math.random();addWound(r<.25?'concussion':r<.62?'ribs':'sprain')}return}if(dmg<8)return;if(Math.random()<clamp((dmg-4)*.016,.06,.34))addWound(dmg>=15&&Math.random()<.45?'ribs':'cut')}
function tickWounds(dt,sheltered){const h=gameH(dt),fed=(P.hunger||0)<.75&&(P.thirst||0)<.75;
  for(let i=P.wounds.length-1;i>=0;i--){const w=P.wounds[i];
    if(bleeding(w)){w.clot-=dt;if(!CHEAT.god)P.hp-=dt*(w.k==='gash'?.5:.22);w.drip=(w.drip||0)-dt;if(w.drip<=0){w.drip=1.1;paintBlood(P.x+R(-5,5),P.y+R(-2,5),2)}if(w.clot<=0)msg('The cut has stopped bleeding. It still needs dressing.')}
    if(w.on){w.h-=h*(sheltered?1:.6)*(fed?1:.5);if(w.h<=0){P.wounds.splice(i,1);msg(`${WOUND[w.k].n}: healed.`)}}}
  const cap=hpCap();if(P.hp>cap)P.hp=Math.max(cap,P.hp-dt*6);if(P.hp<=0&&!P.dead){P.hp=0;msg('You bled out.');die()}}
// a bandage goes on the worst open wound first
function dressWound(){const w=P.wounds.find(w=>bleeding(w)&&w.k==='gash')||P.wounds.find(bleeding)||P.wounds.find(w=>!w.on&&w.k==='bite')||P.wounds.find(w=>!w.on);if(!w)return null;w.on=1;w.clot=0;return w}
function sleepWounds(hrs){let left=0;for(let i=P.wounds.length-1;i>=0;i--){const w=P.wounds[i];w.clot=0;if(w.on){w.h-=hrs*1.6;if(w.h<=0){P.wounds.splice(i,1);continue}}else left++}
  P.hp=Math.min(hpCap(),Math.max(P.hp,1)+hrs*(feverLv()>.5?1.5:6));
  if(left)msg(left>1?`${left} of your wounds are still open. Sleep does nothing for them until they are dressed.`:'You have a wound that still needs dressing. Sleep does nothing for it.');else if(P.wounds.length)msg('You slept, but you are still mending. Rest, or see a doctor.')}
const isDoctor=n=>n.role==='doctor'||n.role==='fenwickTrader';
const docFee=()=>P.wounds.filter(w=>!w.doc).length*DOC_WOUND+Math.ceil((hpCap()-Math.min(P.hp,hpCap()))/10)*2+((P.sick||0)>.35?6:0)+(P.fev&&!P.fev.doc&&!P.wounds.some(w=>w.k==='bite'&&!w.doc)?6:0);
function docTreat(n){if(owedTo(n))return`"Settle what you owe first."`;const fee=docFee(),bit=P.wounds.some(w=>w.k==='bite'&&!w.doc);if(!fee)return P.fev||P.wounds.length?`${n.first} looks you over. "I have done what I can. Rest, eat, drink. The rest of it is up to you."`:`${n.first} looks you over. "Nothing wrong with you that a meal won't fix."`;if(P.cash<fee)return`"That's $${fee}. I can't buy thread with promises."`;
  P.cash-=fee;n.cash=(n.cash||0)+fee;P.wounds=P.wounds.filter(w=>w.k==='bite');for(const w of P.wounds){w.on=1;w.clot=0;if(!w.doc){w.doc=1;w.h*=.5}}if(P.fev&&!P.fev.doc){P.fev.doc=1;P.fev.peak-=.14;P.fev.h+=(FEV.len-P.fev.h)*.35}P.hp=hpCap();P.sick=Math.max(0,(P.sick||0)-.8);P.dirty=0;P.band=1;sfx('rip');return bit?`${n.first} shuts the door before she looks at it. "You caught this on fence wire. That is what you tell them." It is clean now, and it will close faster. "The fever still has to run. Stay in bed."`.replace('before she',n.look&&n.look.sex==='m'?'before he':'before she'):`${n.first} cleans, stitches and binds you up. You are fit again.`}
function woundText(){if(!P.wounds.length)return'';return P.wounds.map(w=>WOUND[w.k].n+(bleeding(w)?' (bleeding)':w.on?' (dressed)':'')).join(' · ')}
