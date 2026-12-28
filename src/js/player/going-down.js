// ---------- going down: you do not die, somebody finds you. It costs time, money and a trip back for your pack ----------
P.owe={};
const owedTo=n=>(P.owe&&P.owe[n.name])||0;
function payOwed(n){const o=owedTo(n);if(!o)return'';const m=Math.min(P.cash,o);if(!m)return`"You owe me $${o}. Come back when you have some of it."`;P.cash-=m;n.cash=(n.cash||0)+m;if(o-m>0)P.owe[n.name]=o-m;else delete P.owe[n.name];return o-m>0?`${n.first} counts it. "$${o-m} still to go."`:`${n.first} crosses your name out. "We're square."`}
function wearGear(){for(const w of W){if(!w||!w.owned)continue;if(w.type==='melee'&&isFinite(w.maxDur))w.dur=Math.max(1,w.dur-w.maxDur*.12);else if(w.type==='gun')w.cond=Math.max(8,(w.cond||0)-10)}}
// Warwick will not open up to a man with an open bite
let BITE_GATE=null,biteMsgT=0;
const openBite=()=>P.wounds.some(w=>w.k==='bite'&&!w.on);
// inside the walls anybody who sees it calls the watch: cover it or reach the doctor, or be put outside. Unseen, you can still creep about
const BITE_IN={left:0,t:0,half:0};
function updBiteInside(){const B=BITE_IN;if(now<B.t)return;B.t=now+.5;const inT=!P.dead&&!P.lvl&&inOutpost(P);
  if(!inT||!openBite()){if(B.left>0&&inT&&!P.dead)msg('It is covered. People go back to what they were doing.');B.left=0;return}
  if(BREACH.on)return;const doc=G.find(n=>n.role==='doctor'&&!n.dead);if(doc&&Math.hypot(doc.x-P.x,doc.y-P.y)<170)return;
  if(!(B.left>0)){const who=G.find(n=>!n.dead&&!n.settlement&&n.role!=='doctor'&&!(n.act==='home'&&(clock<6||clock>=22))&&Math.hypot(n.x-P.x,n.y-P.y)<(n.guard?230:165)&&los(n.x,n.y,P.x,P.y));if(!who)return;
    B.left=24;B.half=0;sfx('thunk',.6);bubble(who,who.guard?'You\'re bit! Cover that or get to the doctor. Now, or you go out the gate.':'That one\'s bit! Somebody fetch the watch!');msg(`${who.first} has seen the bite. Dress it (${kn('heal')}) or reach Dr. Voss before the watch gets to you.`);return}
  B.left-=.5;if(!B.half&&B.left<=11){B.half=1;msg('Boots on the cobbles. The watch is coming for you.')}
  if(B.left>0)return;B.left=0;if(!G.some(n=>n.guard&&!n.dead))return;const g=GATES[0];if(TRADE)closeTrade();closeChest();closeMarket();if(invOpen)toggleInv(false);P.action=null;P.x=P.lx=g.x+g.out[0]*78;P.y=P.ly=g.y+g.out[1]*78;dayFade=1.6;biteMsgT=now+6;sfx('crash',.5);
  popup('Put out of Warwick','The watch walks you out of the north gate at the end of a rifle and drops the bar behind you. Nobody will let you back in until the bite is covered.');jot('They saw the bite and put me out of Warwick.')}
function updBites(){updBiteInside();const was=BITE_GATE;BITE_GATE=null;{const c=companionAtGate();if(c){BITE_GATE=c.g;gateStops(c);return}}if(P.dead||P.lvl||!P.wounds.some(w=>w.k==='bite'&&!w.on)||inOutpost(P)||BREACH.on)return;for(const g of GATES){if(!g.posts.length||Math.hypot(P.x-g.x,P.y-g.y)>190||g.tiles.some(t=>(P.x/TS|0)===t.x&&(P.y/TS|0)===t.y))continue;const who=G.find(n=>n.guard&&!n.dead&&g.posts.includes(n.postIdx)&&(n.onPost||Math.hypot(n.x-g.x,n.y-g.y)<150));if(who)g.sawBite=now;else if(!(was===g&&now-(g.sawBite||-99)<8))continue;BITE_GATE=g;if(who&&now>biteMsgT){biteMsgT=now+9;bubble(who,pick(['Is that a bite? Stop there. Stop right there.','I can see the blood. Let me see your arm. No. No, you stay out.','You\'re bit. I\'m sorry. You know how this goes.']));msg('They will not open the gate to a bite. Cover it first.')}break}}
