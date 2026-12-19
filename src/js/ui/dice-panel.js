// dev readout
const STAT_KEYS=['searches','empty','low','medium','good','epic','gambles','d1','d2','d3','zombies'];
const STATS={run:{},all:{},runT:0,wasOut:false,show:false};for(const k of STAT_KEYS){STATS.run[k]=0;STATS.all[k]=0}
const stat=(k,n=1)=>{STATS.run[k]+=n;STATS.all[k]+=n};
const devEl=document.createElement('pre');devEl.style.cssText='position:fixed;right:14px;top:62px;margin:0;padding:8px 10px;background:rgba(8,7,6,.9);border:1px solid #3a352f;color:#b8ae9a;font:12px/1.45 ui-monospace,monospace;z-index:7;pointer-events:none';devEl.hidden=true;document.body.appendChild(devEl);
let devT=0;
function tickStats(dt){const out=!inOutpost(P);if(out&&!STATS.wasOut){for(const k of STAT_KEYS)STATS.run[k]=0;STATS.runT=0}STATS.wasOut=out;if(out)STATS.runT+=dt;
  if(!STATS.show)return;devT-=dt;if(devT>0)return;devT=.25;const r=STATS.run,a=STATS.all,pct=(x,n)=>n?Math.round(x/n*100)+'%':'-';
  const line=(o)=>`searches ${o.searches}  empty ${o.empty} (${pct(o.empty,o.searches)})\n  low ${o.low}  med ${o.medium}  good ${o.good}  epic ${o.epic}\ngambles ${o.gambles}  1d ${o.d1}  2d ${o.d2}  3d ${o.d3}\nzombies called ${o.zombies}`;
  devEl.textContent=`DEV  (\` to hide)\n— this run ${Math.floor(STATS.runT/60)}:${String(Math.floor(STATS.runT%60)).padStart(2,'0')} —\n${line(r)}\n— all time —\n${line(a)}\nscrap ${P.scrap}+${stash}  pistol ${P.rounds}  rifle ${P.rifle}  shells ${P.shells}  flares ${P.flares}  arrows ${P.arrows}  powder ${P.powder}  bandages ${P.bandages}`}
// the roll panel
const diceEl=document.getElementById('dice'),dPick=document.getElementById('dPick'),dRow=document.getElementById('dRow'),dOut=document.getElementById('dOut');
let DICE=null,lastDice=0;
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
function dieEl(f,cls){const d=document.createElement('div');d.className='die'+(cls?' '+cls:'');for(let i=0;i<9;i++){const p=document.createElement('i');if(PIPS[f].includes(i))p.className='on';d.appendChild(p)}return d}
function setDie(d,f,cls){d.className='die'+(cls?' '+cls:'');[...d.children].forEach((p,i)=>p.className=PIPS[f].includes(i)?'on':'')}
function openDice(c){const pl=placeOf(c);DICE={c,phase:'pick'};document.getElementById('dT').textContent='Something\'s jammed in the back';
  document.getElementById('dS').textContent=PLACE[pl]||'';dPick.hidden=false;dRow.hidden=true;dRow.innerHTML='';
  dOut.innerHTML=(lastDice?`<b>1</b>–<b>3</b> to roll · <b>${kn('interact')}</b> rolls ${lastDice} again`:'Best die decides the find. Each 1 or 2 calls zombies, times the multiplier.')+'<br>No backing out now.';
  for(const b of dPick.children)b.setAttribute('aria-pressed',+b.dataset.n===lastDice?'true':'false');diceEl.hidden=false}
function closeDice(){DICE=null;diceEl.hidden=true}
function rollDice(n){if(!DICE||DICE.phase!=='pick'||P.action||P.dead)return;sfx('dice');lastDice=n;stat('d'+n);const c=DICE.c,faces=rollD(n);
  DICE.phase='roll';DICE.faces=faces;dPick.hidden=true;dRow.hidden=false;dRow.innerHTML='';DICE.els=faces.map(()=>{const d=dieEl(1+(Math.random()*6|0));dRow.appendChild(d);return d});
  dOut.textContent='Searching…';makeNoise(P.x,P.y,60,false);sfx('click');
  startAction('roll',1.1+n*.15,'Working it loose',()=>{if(!DICE)return;const r=lootContainer(c,faces);let used=false;DICE.els.forEach((d,i)=>{const f=faces[i];d.style.transform='';setDie(d,f,f<=2?'bad':f===6?'six':'');
      const pickd=!used&&f===r.best;if(pickd)used=true;d.style.opacity=f<=2||pickd?'1':'.4'});DICE.phase='show';DICE.t=r.got.length?1.1:2.2;DICE.offers=r.got;
    const parts=[];if(r.bad)parts.push(`<span class="r">${r.horde} coming. </span>`);
    parts.push(r.got.length?r.got.map(o=>o.epic?`<span class="g">${offerTitle(o)}</span>`:`<b>${offerTitle(o)}</b>`).join(', '):'Nothing.');dOut.innerHTML=parts.join('')})}
function tickDice(dt){if(!DICE)return;const c=DICE.c;
  if(DICE.phase==='pick'){if(P.dead)closeDice();return}
  if(DICE.phase==='roll'){if(!P.action||P.action.kind!=='roll'){closeDice();return}
    DICE.tk=(DICE.tk||0)-dt;if(DICE.tk<=0){DICE.tk=.07;for(const d of DICE.els){setDie(d,1+(Math.random()*6|0));d.style.transform=`rotate(${(Math.random()*30-15)|0}deg) translateY(${(Math.random()*-6)|0}px)`}}return}
  DICE.t-=dt;if(DICE.t<=0||dist(P,c)>80){const of=DICE.offers||[];closeDice();showOffers(of,c,null)}}
document.getElementById('oTake').onclick=()=>resolveOffer(true);document.getElementById('oUse').onclick=()=>useOffer();document.getElementById('oLeave').onclick=()=>resolveOffer(false);
dPick.addEventListener('click',e=>{const b=e.target.closest('button');if(b)rollDice(+b.dataset.n)});

