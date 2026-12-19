// ---------- talk: words over heads are for conversations you overhear; anything said to you is in a panel or a pop-up ----------
const BUB=[];let POP=null;const POPS=[],popEl=document.getElementById('notice');
const nearYou=(x,y,r)=>started&&!P.dead&&Math.hypot(x-P.x,y-P.y)<(r||520);
// something happens over there: you only hear of it if you were close enough to see it
function witness(x,y,t,r){if(nearYou(x,y,r))msg(t)}
function bubble(n,text,delay){if(!n||!nearYou(n.x,n.y,460))return;const at=now+(delay||0),d=Math.max(2.8,1.6+text.length*.05);for(let i=BUB.length-1;i>=0;i--)if(BUB[i].n===n&&BUB[i].at<=at&&BUB[i].end>at)BUB[i].end=at;BUB.push({n,text,at,end:at+d});if(BUB.length>8)BUB.shift()}
function drawBubbles(){for(let i=BUB.length-1;i>=0;i--)if(BUB[i].end<=now)BUB.splice(i,1);if(P.dead)return;const boxes=[];
  for(const b of BUB){if(b.at>now)continue;const [x,y]=toS(b.n.x,b.n.y-112);if(x<-40||x>VW+40||y<30||y>VH+40)continue;if(!b.wl)b.wl=wrapText(b.text,270,400,14);ctx.font=F(400,14);const w=Math.max(...b.wl.map(l=>ctx.measureText(l).width))+20,h=b.wl.length*18+12;let bx=clamp(x-w/2,8,VW-w-8),by=Math.max(8,y-h);
    for(const o of boxes)if(bx<o[0]+o[2]&&bx+w>o[0]&&by<o[1]+o[3]&&by+h>o[1])by=o[1]-h-6;boxes.push([bx,by,w,h]);
    ctx.globalAlpha=clamp(Math.min((now-b.at)*6,(b.end-now)*3),0,1);ctx.fillStyle='rgba(14,12,10,.88)';ctx.fillRect(bx,by,w,h);ctx.strokeStyle='#5a5044';ctx.lineWidth=1;ctx.strokeRect(bx+.5,by+.5,w-1,h-1);ctx.fillStyle='rgba(14,12,10,.88)';ctx.beginPath();ctx.moveTo(x-5,by+h);ctx.lineTo(x+5,by+h);ctx.lineTo(x,by+h+7);ctx.fill();b.wl.forEach((l,i)=>text(l,bx+w/2,by+19+i*18,'#d8cfbd',400,14,'center'));ctx.globalAlpha=1}}
// a pop-up stops the world until you answer it
function popup(title,html,btns){POPS.push({title,html:/^</.test(html)?html:`<p>${html}</p>`,btns:btns||[['All right']]});if(!POP)nextPop()}
function nextPop(){POP=POPS.shift()||null;popEl.hidden=!POP;if(!POP)return;document.getElementById('nT').textContent=POP.title;document.getElementById('nB').innerHTML=POP.html;document.getElementById('nBtns').innerHTML=POP.btns.map((b,i)=>`<button data-p="${i}" class="${i?'ghost':''}" ${b[2]?'disabled':''}>${b[0]}${i===0?` <kbd>${kn('interact')}</kbd>`:i===POP.btns.length-1?' <kbd>Esc</kbd>':''}</button>`).join('')}
function popPick(i){const p=POP;if(!p||!p.btns[i]||p.btns[i][2])return;sfx('click');nextPop();if(p.btns[i][1])p.btns[i][1]()}
function clearPops(){POPS.length=0;POP=null;popEl.hidden=true;BUB.length=0}
popEl.addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(b)popPick(+b.dataset.p)});
// the world holds still for pop-ups, finds and dice
const worldHeld=()=>!!(POP||OFFER||DICE);
function heldTick(dt){mouse.fresh=false;mouse.down=false;if(!DICE)return;if(P.action&&P.action.kind==='roll'){P.action.t+=dt;if(P.action.t>=P.action.dur){const a=P.action;P.action=null;a.done()}}tickDice(dt)}
// small talk between two people who happen to be standing together
const CHAT=[['You hear them last night?','I hear them every night.'],['Wall\'s holding.','It was holding yesterday, too.'],['You look tired.','I look fifty-six winters tired.'],['Any word from Vell?','Not since the last cart.'],['My mother swore it was the water.','Mine said the same about the radio.'],['Price of a tin went up again.','Then eat slower.'],
  ['He came back, you know. After three days.','That wasn\'t him.'],['You sleeping any better?','No. You?'],['Somebody\'s been at the woodpile.','Wasn\'t me. This time.'],['They say Calder still has lamps at night.','Whose lamps?'],['I\'d give my boots for a real cup of coffee.','Nobody wants your boots.'],['You ever think of leaving?','To go where?'],
  ['Preacher says it was a judgement.','Then he can explain the children.'],['Cold coming.','It always is.'],['I counted nine on the road this morning.','I stopped counting.'],['Doc\'s low on powder again.','Fenwick road must be bad.']];
let chatT=20;
function smallTalk(dt){chatT-=dt;if(chatT>0)return;chatT=R(9,20);if(!started||P.dead||clock<6||clock>=23||BUB.length||TRADE)return;const near=G.filter(n=>!n.dead&&n.attitude!=='hostile'&&!(n.talkT>0)&&!(n.alarmT>now)&&!n.path.length&&Math.hypot(n.x-P.x,n.y-P.y)<330);
  for(const a of near)for(const b of near)if(a!==b&&Math.hypot(a.x-b.x,a.y-b.y)<84&&los(P.x,P.y,a.x,a.y)){const c=pick(CHAT);bubble(a,c[0]);bubble(b,c[1],2.6);return}}
// you were close enough to hear one of them tell the other something
function overhear(a,b,r){if(!nearYou(a.x,a.y,300)||!los(P.x,P.y,a.x,a.y)||TRADE)return;bubble(a,rumorText(a,r));bubble(b,pick(['That so?','Who told you that?','Hm.','I heard different.','Wouldn\'t surprise me.','Don\'t go saying that loud.']),3);
  if(r.lead&&nearYou(a.x,a.y,200)&&!hasLead(r.id,leadText(a,r))){tellLead(a,r,1);msg(`You overheard ${a.first} talking. It is on your map.`)}}
