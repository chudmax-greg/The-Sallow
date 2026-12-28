// ---------- night watch: a choice in the dark, then the dead come through the gate in the wall ----------
const WATCH={kills:0,event:null,horde:null,fired:0};
const WCH=document.getElementById('wch');
const WATCH_EVENTS=[
  {t:'A drunk at the board',x:'Hoyt is singing at the notice board with a bottle in his fist. He will not go home on his own.',o:[
    {l:'Take the bottle',f:()=>invAdd('booze',1)===0?'You take the bottle. Hoyt curses you and staggers off into the dark.':'Your pack is full. Hoyt laughs and keeps his bottle.'},
    {l:'Walk him to his door',f:()=>{P.cash+=6;return 'You walk Hoyt to his door. He presses $6 into your hand and thanks you.'}},
    {l:'Leave him be',f:()=>'You leave Hoyt to his song. He is still there at dawn.'}]},
  {t:'A stranger at the gate',x:'A traveller with a pack stands at the north gate and asks to come in. He has papers.',o:[
    {l:'Wave him through',f:()=>{const [first,last]=freshName(),sex=Math.random()<.5?'f':'m';joinTown({first,last,sex,look:npcLook(sex,{pack:1}),x:P.x+40,y:P.y+40},'resident','Labourer');return `You wave the traveller through. ${first} ${last} signs on as a labourer.`}},
    {l:'Turn him away',f:()=>'You send the traveller back into the dark. He does not argue.'}]},
  {t:'A hand on the stall',x:'Someone is bent over the produce stall in the dark, prying at the till.',o:[
    {l:'Grab him',f:()=>{P.cash+=12;return 'You catch his wrist. He drops $12 in coin and is gone into the dark.'}},
    {l:'Shout at him',f:()=>'You shout. He is gone before you reach the stall. Nothing is missing.'},
    {l:'Let him be',f:()=>{const lost=Math.min(P.cash,10);P.cash-=lost;return `You say nothing. In the morning the stall is short $${lost}.`}}]},
];
function startWatchEvent(){if(WATCH.event)return;const e=WATCH_EVENTS[(Math.random()*WATCH_EVENTS.length)|0];WATCH.event=e;
  document.getElementById('wchT').textContent=e.t;document.getElementById('wchX').textContent=e.x;
  document.getElementById('wchB').innerHTML=e.o.map((o,i)=>`<div class="trow"><span style="flex:0 0 30px;width:30px;min-width:30px"></span><span><b>${i+1}. ${o.l}</b></span><button data-w="${i}">Choose</button></div>`).join('');
  WCH.hidden=false;sfx('loot')}
function wchPick(i){const e=WATCH.event;if(!e||!e.o[i])return;WATCH.event=null;WCH.hidden=true;msg(`${e.t}: ${e.o[i].f()}`);sfx('coins')}
WCH.addEventListener('click',ev=>{const b=ev.target.closest('button[data-w]');if(b)wchPick(+b.dataset.w)});
function closeWatch(){WATCH.event=null;WATCH.horde=null;WCH.hidden=true;for(const z of Z)if(z.horde)z.horde=0}
function spawnHordeZombie(){const tx=ri(NW.x+104,NW.x+113),ty=ri(NW.MAIN,NW.MAIN+3),px=tx*TS+16,py=ty*TS+16;
  const r=Math.random(),weapon=r<.18?'machete':r<.36?'pipe':null,hp=weapon?90:70,look=randLook(true),zx=zombieExtras(look);
  Z.push({id:zid++,x:px,y:py,r:12,hp,maxHp:hp,weapon,state:'chase',dir:Math.PI,path:[],repath:0,target:null,lastSeen:now,lk:{x:B_AT.x,y:B_AT.y},atk:0,atkCd:0,stun:0,kx:0,ky:0,open:0,openTile:-1,idle:R(0,3),flee:0,fled:false,mark:1.3,lookT:0,spd:.9+Math.random()*.25,sx:px,sy:py,stuckT:0,
    look,zx,walk:0,lx:px,ly:py,bleed:0,v:0,horde:1});setupZ(Z[Z.length-1])}
function spawnHordeWave(){const h=WATCH.horde;if(!h)return;h.wave=(h.wave||0)+1;
  const alive=Z.filter(z=>z.horde).length,want=Math.max(0,Math.min(7,15-alive));
  for(let i=0;i<want;i++)spawnHordeZombie();
  h.until=now+26;msg(h.wave===1?'The dead are through the east gate!':'More of the dead come up Main Street!')}
function updWatch(a,dt,near){
  if(!WATCH.fired&&a.near>=30){WATCH.fired=1;startWatchEvent()}
  if(!WATCH.horde&&a.near>=90){WATCH.horde={wave:0,until:0};spawnHordeWave()}
  const h=WATCH.horde;if(!h)return;
  if(h.wave<3&&now>=h.until)spawnHordeWave();
  if(!P.dead)for(const z of Z){if(!z.horde||now-z.lastSeen<.1)continue;const sp=72*(z.crawler?.32:1)*(z.limp?.55:1);
    if(los(z.x,z.y,P.x,P.y)){steer(z,P.x,P.y,sp,dt);continue}
    // buildings in the way: they come round by the street
    z.hordeT=(z.hordeT||0)-dt;if(z.hordeT<=0||!z.path.length){z.hordeT=1.5+Math.random();z.path=findPath(z.x,z.y,P.x,P.y,passN)||[]}followPath(z,sp,dt)}}
