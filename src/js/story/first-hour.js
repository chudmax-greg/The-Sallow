// ---------- the first hour ----------
// P.story.beat says where the player is in it:
//   house    awake on the kitchen floor, robbed. One of the dead walks the front rooms
//   lantern  outside. Brother Ezra is coming up the field, looking for Parker
//   road     walking to Warwick with Ezra
//   alone    walking to Warwick without him
//   inside   through the gate, and not yet to the church. The world runs normally from here
//   done     over
// Everything here is really there: the knocking under the floor is Parker, the one in the front rooms and the one on the road are ordinary dead.
P.story=null;
const EZRA='Brother Ezra Cole',OPENING=['house','lantern','road','alone'];
const storyOn=()=>!!P.story&&OPENING.includes(P.story.beat);
const ezra=()=>G.find(n=>n.name===EZRA&&!n.dead);
const inFirst=(x,y)=>{const k=bIdx[idx(clamp(x/TS|0,0,MW-1),clamp(y/TS|0,0,MH-1))];return k===FIRST.at.ground[2]||k===FIRST.at.up[2]||k===FIRST.at.cellar[2]};
const storyIndoors=()=>storyOn()&&inFirst(P.x,P.y);
const CELLAR_STAIR=STAIRS.find(s=>s.to&&s.to.lvl===FIRST.c&&!s.hatch&&!s.lvl),CELLAR_HATCH=STAIRS.find(s=>s.to&&s.to.lvl===FIRST.c&&s.hatch);
const EZ={path:null,to:'',say:0,at:0};   // worked out again after a load, never saved

// ---- starting
function beginStory(skip){P.known={};P.used={};P.toldListen=1;P.crouch=false;INV.slots.fill(null);INV.lining=null;P.cash=0;W[0]=makeMelee('fists');W[1]=emptyGunSlot(1);W[2]=emptyGunSlot(2);P.slot=0;P.stolen=START_MELEE.includes(LOOK.smelee)?LOOK.smelee:'knife';RENT.active=false;RENT.balance=0;
  if(skip){P.story={beat:'done',skip:1,parker:'cellar'};day=2;clock=6;P.x=P.lx=BED.x;P.y=P.ly=BED.y+66;W[0]=makeMelee('hatchet');for(const [k,n] of [['bandages',1],['food',1],['water',1]])invAdd(k,n);INV.lining={k:'pwatch',n:1};P.fuel=60;P.lampOn=false;P.hunger=.3;P.thirst=.3;startRent();
    for(const id in LESSON)if(id!=='avoid'){learn(id);P.used[id]=2}for(const id of ['swing','dodge','shove','chest'])P.used[id]=0;npcSnap();updDuties(999);jot('New in Warwick. Everything I own is in this room.');jot(`Prudence Calloway wants $${RENT.balance} for the cottage by Day ${RENT.dueDay}.`);dayFade=2.2;return}
  P.story={beat:'house',t:0,parker:'cellar',leg:0};clock=17.5;WX.kind='clear';
  const at=fxy(8,9);P.x=P.lx=at.x+4;P.y=P.ly=at.y;P.aim=0;P.hitA=0;P.downAt=Math.max(.001,now-1);P.downT=now+4.2;P.fuel=0;P.lampOn=false;P.hunger=.42;P.thirst=.42;P.vinj=.6;P.grime=.5;P.dirty=.35;P.hp=48;P.st=60;
  P.wounds=[{k:'cut',on:0,h:WOUND.cut.hrs,clot:150},{k:'concussion',on:1,h:WOUND.concussion.hrs,clot:0}];INV.lining={k:'pwatch',n:1};
  items.length=0;const put=(x,y,k,o)=>{const p=fxy(x,y);items.push({x:p.x,y:p.y,kind:k,n:1,...o})};put(11,2,'bandages');put(6,9,'pcap');put(2,18,'poker',{dur:Math.round(MELEE.poker.dur*.6)});
  for(const c of FIRST.loot){c.story=c.place==='PANTRY'?1:0;c.searched=false}
  storyDead();storyBlood();npcSnap();updDuties(999);ezraHold();jot('They took everything but the watch. They never found the pocket in my waistband.')}
function startRent(){Object.assign(RENT,defaultRent(day))}
// the way they dragged you in, and an older stain by the cellar stairs that is not yours
function storyBlood(){const a=fxy(12,9),b=fxy(8,9);for(let i=0;i<=22;i++){const u=i/22;paintBlood(a.x+(b.x-a.x)*u+Math.sin(i*1.7)*3,a.y+Math.cos(i*2.3)*3,i%3?3:5)}paintBlood(b.x-6,b.y+3,11);const c=fxy(7,9);for(let i=0;i<4;i++)paintBlood(c.x-10+i*4,c.y+14+(i%2)*5,4)}

// ---- the one in the front rooms: parlor, hall, sitting room and back, stopping at each end
const LOOP=[[2,16],[8,18],[12,18],[14,17],[12,18],[8,18]];
function plainDead(z){Object.assign(z,{kind:'shambler',profile:'shambler',style:'flailer',iq:1,weapon:null,lucid:false,hp:80,maxHp:80,r:12,sc:1,heavyRes:.8,cell:null});zedPick(z);return z}
function storyDead(){const p=fxy(14,17),z=plainDead(newZombie(p.x,p.y));z.spd=.86;z.dmgM=.75;z.story='loop';z.leg=3;z.idle=4;z.path=[];return z}
function storyMind(z,dt){
  if(z.story==='loop'){if(z.idle>0){z.idle-=dt;z.dir+=Math.sin(now*.7+z.id)*dt*.5;return true}if(followPath(z,36*z.spd,dt))return true;
    const g=LOOP[z.leg%LOOP.length],p=navPt(FIRST_AT[0]+g[0],FIRST_AT[1]+g[1]);if(Math.hypot(p.x-z.x,p.y-z.y)<26){z.idle=z.leg%3===0?6+Math.random()*2:.2;z.leg=(z.leg+1)%LOOP.length;return true}
    z.path=findPath(z.x,z.y,p.x,p.y)||[];if(!z.path.length)z.idle=1;return true}
  if(z.story==='cross'){const g=z.goal2x!=null?{x:z.goal2x,y:z.goal2y}:null;if(!g)return false;if(Math.hypot(g.x-z.x,g.y-z.y)<30){z.story='';const ci=(z.y/TS/CELL|0)*CCW+(z.x/TS/CELL|0);z.cell=ci;cellKill[ci]--;return false}
    steer(z,g.x,g.y,40*z.spd,dt);return true}
  return false}
// nobody else is about while this plays out: the squares of the map near the route stay as they are until it is over
const storyQuiet=ci=>storyOn();

// ---- the clock. It cannot run ahead of the story, and it catches up if the player was quick
function storyClock(dt){const h=gameH(dt),S=P.story;if(!storyOn())return h;let d=0;
  if(S.beat==='house')d=clock<19?Math.min(h,19-clock):0;
  else if(S.beat==='lantern')d=clock<19?Math.min(h*16,19-clock):clock<19.1?Math.min(h,19.1-clock):0;
  else{const w=storyWay(),to=w<.56?19.1+.3*w/.56:19.4+1.53*(w-.56)/.44;d=clamp(to-clock,0,dt*.09)}   // light enough to see the one on the road, dark by the gate
  S.d=d;return d}
// hunger and thirst keep the same time
const storyNeed=h=>storyOn()?Math.min(h,P.story.d||0):h;
// how far along the road to the gate you are, 0 to 1. Never goes back
function storyWay(){const S=P.story,g=GATES[0],d=Math.hypot(P.x-g.x,P.y-g.y);if(!S.far)S.far=Math.max(800,d);S.way=Math.max(S.way||0,clamp(1-(d-60)/(S.far-60),0,1));return S.way}

// ---- what the player does
function storyStairs(s){if(!P.story||s!==CELLAR_STAIR&&s!==CELLAR_HATCH)return false;sfx('thunk',.6);if(s===CELLAR_HATCH){msg('Barred on the inside. Somebody wanted it shut.');return true}
  msg(P.story.knock&&!P.story.tried?'It is wedged from below. The knocking has stopped.':'It is wedged from below.');P.story.tried=1;P.story.nextKnock=now+70;return true}
function storyPicked(k){if(!P.story)return;if(k==='pcap'&&!P.story.cap){P.story.cap=1;jot('A cap on the kitchen floor, trodden flat. Not mine. There is old blood by it that is not mine either.')}}
// the pantry: one search, always with the dice. It is never empty this once
function storySearch(c){msg('Something is jammed behind the shelf. You would have to work it loose.');openDice(c)}
function pantryLoot(c,faces){const bad=faces.filter(f=>f<=2).length,best=faces.some(f=>f>2),got=[];did('dice');
  if(best){c.searched=true;c.story=0;c.sd=day;got.push({t:'stack',k:'water',n:1});if(faces.length>1)got.push({t:'stack',k:'food',n:1})}else c.searched=false;let horde=0;
  if(bad){rings.push({x:c.x,y:c.y,r:0,max:[0,220,340,470][bad],l:1});sfx('crash',.6);for(const z of Z)if(z.story==='loop'&&z.state!=='chase'){z.state='investigate';z.target={x:c.x+R(-20,20),y:c.y+50};z.path=findPath(z.x,z.y,z.target.x,z.target.y)||[];z.lookT=0;z.triedPath=false;horde=1}}
  msg(!best?'It will not come loose, and that was loud.':bad?'It comes free, and brings a jar down with it.':'It comes free without a sound.');return{got,bad,prize:0,best:Math.max(...faces),horde}}

// ---- Brother Ezra
const ezraHold=()=>{const n=ezra();if(n){n.story=1;n.escort=now+3;n.path=[];n.talkT=0;n.goal=null}};
const ezSay=(t,d)=>{const n=ezra();if(n)bubble(n,t,d||0)};
function ezraPut(x,y){const n=ezra();if(!n)return;n.x=n.lx=x;n.y=n.ly=y;n.path=[];EZ.path=null}
function ezraFree(){const n=ezra();if(n){n.story=0;n.escort=0;n.dark=0;n.needPath=true;n.retry=0;n.act=null}}
// walk to a place by a path worked out once. True when there
function ezraGo(key,x,y,sp,dt){const n=ezra();if(!n)return false;if(EZ.to!==key||!EZ.path){EZ.to=key;EZ.path=findPath(n.x,n.y,x,y,passN,60000)||[{x,y}]}
  while(EZ.path.length>1&&Math.hypot(EZ.path[0].x-n.x,EZ.path[0].y-n.y)<10)EZ.path.shift();const w=EZ.path[0];if(!w)return true;
  const k=idx(w.x/TS|0,w.y/TS|0);if(map[k]===T.DOOR&&!doorOpen[k]&&!gateBlocks(k)){doorOpen[k]=1;sfx('door',.6,w.x,w.y)}
  const dx=w.x-n.x,dy=w.y-n.y,d=Math.hypot(dx,dy),st=sp*ailSlow(n)*dt;if(d>1)n.aim=Math.atan2(dy,dx);if(d<=st){n.x=w.x;n.y=w.y;EZ.path.shift();return!EZ.path.length}n.x+=dx/d*st;n.y+=dy/d*st;return false}
const ROAD_AT=[[FIRST_AT[0]+8,1491],[604,1491],[604,1497],[604,1507]].map(([x,y])=>[x*TS+16,y*TS+16]);
const CHURCH=wwB('CHURCH')[0],COT=(()=>{const L=PLACES.church,m=L[L.length>>1];return navPt(m[0],m[1])})(),COT2={x:COT.x+38,y:COT.y+6};
const hunted=()=>Z.some(z=>!z.dormant&&z.state==='chase'&&Math.hypot(z.x-P.x,z.y-P.y)<340);
// the talk in the field
function ezAsk(line){const S=P.story,Q=S.asked||(S.asked=[]),q=(id,b,a,j)=>Q.includes(id)?0:[b,()=>{Q.push(id);if(j)jot(j);ezAsk(a)}],B=[
    ['Can you help me?',ezOffer],
    q('who','Two men. I never saw their faces.','"Two. One of them drag a foot when he walks?" He looks back at the field. "You are not the first. You are the first I have found breathing."','Ezra has heard of the two who robbed me. One of them limps.'),
    q('parker','Who is Parker?','"Parker Way. I half raised him. He went out yesterday morning with a handcart and he should have been home for supper."','Brother Ezra is looking for Parker Way. He went out with a handcart and never came home.'),
    S.knock&&q('cellar','There is something in that cellar.','"In that house? In the dark?" He does not look at it. "No. Whatever it is has kept this long. It can keep until there is daylight."','Told Ezra about the knocking. He would not go in after it in the dark.')].filter(Boolean);
  popup(EZRA,line,B)}
const ezGo=()=>{const S=P.story;S.beat='road';S.leg=0;S.far=0;EZ.path=null;jot('Brother Ezra is walking me to Warwick.');if(P.wounds.some(bleeding)){while(P.wounds.some(bleeding))dressWound();msg('He tears a strip off his own sleeve and ties the cut.')}ezSay('Stay close. Keep your voice down.');storySave()};
function ezOffer(){popup(EZRA,`"Warwick. There is a wall, and a cot in the church. They bar the gate at nine and they will not lift it for me either." He holds the lantern up to your face. "Can you walk?"`,[['Go with him',ezGo],
    ['I will find my own way',()=>{popup(EZRA,'"Then go south to the highway and turn east. Be inside the wall by nine." He presses a bandage into your hand. "There is a farm where this field ends. They have a well, and they are decent people."',[['Thank you',()=>{const S=P.story;S.beat='alone';S.far=0;S.leaveT=0;EZ.path=null;invAdd('bandages',1);jot('Warwick is south to the highway, then east. I have to be there by nine. The church takes people in.');storySave()}],['Wait. I will come with you',ezGo]])}]])}
// the player walks up to him. True if this was ours to answer
function storyTalk(n){const S=P.story;if(!S||S.beat==='done')return false;
  if(n.name===EZRA){if(S.beat==='lantern'){ezMeet();return true}if(S.beat==='road'){ezSay(pick(['Not here. Keep walking.','Talk when there is a wall around us.','Mind the ditch.']));return true}if(S.beat==='alone'){ezSay('South to the highway, then east. Go on.');return true}
    if(S.beat==='inside'){if(bAt(n.x,n.y)===buildings.indexOf(CHURCH))storyChurch();else ezSay('Not in the street. Come on to the church.');return true}}
  if(S.beat==='inside'&&n.role==='doctor'&&!ezra()){storyChurch();return true}
  if(n.settler&&storyOn()&&/Pruett/.test(n.name)&&!S.pruett){S.pruett=1;popup(n.name,'"Lord, look at you. Keep to the highway and go east. It is not far. Drink something first, the well is right there."');return true}
  return false}
function ezMeet(){const S=P.story;if(S.met){ezAsk('"Are you coming or not? It is getting dark."');return}S.met=1;ezAsk('A shotgun, and behind it an old man who plainly hates holding one. He looks at your face and lowers it. "You are not Parker. Lord. Who did that to you?"')}

// ---- every frame
function storyTick(dt){const S=P.story;if(!S)return;lessonTick(dt);S.t=(S.t||0)+dt;storyKnock();if(S.beat==='done')return;if(P.dead){ezraHold();return}
  const n=ezra(),out=!P.lvl&&!inFirst(P.x,P.y),hr=hunted();if(n&&n.story)n.escort=now+3;if(!n&&S.beat!=='house'&&!S.ezDead&&S.met!=null)ezraLost();
  if(n&&n.story&&S.beat!=='house'){tickAil(n,dt);if(n.dead)return;for(const z of Z)if(!z.dormant&&!(n.dark&&z.state!=='chase')&&Math.hypot(z.x-n.x,z.y-n.y)<250&&(z.state==='chase'||Math.hypot(z.x-n.x,z.y-n.y)<90)){n.threatT=now+2;break}}
  if(S.beat==='house'){if(out)storyOutside();return}
  if(inOutpost(P)&&S.beat!=='inside'){storyInside();return}
  if(S.beat==='lantern'&&n){
    if(!S.call){S.call=1;EZ.say=now+4;msg('Somebody is calling out in the field. "Parker?"')}
    const d=Math.hypot(n.x-P.x,n.y-P.y);if(now>EZ.say&&d>90){EZ.say=now+6;ezSay(S.met?'Over here.':pick(['Parker?','Parker, is that you?','Parker! Answer me!']))}
    if(hr){if(d<220&&!(EZ.warn>now)){EZ.warn=now+9;ezSay('Behind you! Get behind me!')}if(d>150)ezraFollow(dt,96);n.aim=n.shotT>now-1?n.aim:Math.atan2(P.y-n.y,P.x-n.x);return}
    if(d>78||!los(n.x,n.y,P.x,P.y)){if(!inFirst(P.x,P.y))ezraFollow(dt,82)}else{n.aim=Math.atan2(P.y-n.y,P.x-n.x);if((!S.met||S.again)&&!worldHeld()&&!tableOpen()){S.again=0;ezMeet()}}
    if(d>1500){S.beat='alone';S.leaveT=99;jot('I heard somebody calling and I did not wait to see who.')}return}
  if(S.beat==='road'&&n){roadTick(n,S,dt,hr);return}
  if(S.beat==='alone'&&n&&n.story){S.leaveT=(S.leaveT||0)+dt;const d=Math.hypot(n.x-P.x,n.y-P.y);if(S.leaveT<40&&d<900){if(S.leaveT>1.5){ezraGo('leave',fxy(-6,-22).x,fxy(-6,-22).y,82,dt);if(now>EZ.say&&d<460){EZ.say=now+7;ezSay('Parker!')}}}else if(!S.home){S.home=1;ezraPut(COT.x,COT.y)}return}
  if(S.beat==='inside'&&n&&n.story){if(S.home||ezraGo('cot',COT.x,COT.y,86,dt)){S.home=1;n.aim=Math.PI/2;if(Math.hypot(n.x-P.x,n.y-P.y)<92&&bAt(P.x,P.y)===buildings.indexOf(CHURCH)&&!worldHeld()&&!tableOpen())storyChurch()}else if(Math.hypot(n.x-P.x,n.y-P.y)<300&&now>EZ.say){EZ.say=now+14;ezSay(pick(['This way. The church.','Nearly there.']))}}}
function ezraFollow(dt,sp){const n=ezra();EZ.at-=dt;if(EZ.at<=0||!EZ.path){EZ.at=1.4;EZ.to='you';EZ.path=findPath(n.x,n.y,P.x,P.y,passN,14000)||[]}if(EZ.path.length)ezraGo('you',P.x,P.y,sp,dt)}
function storyOutside(){const S=P.story;S.beat='lantern';S.t=0;const at=fxy(8,41),p=openNear?openNear(at.x,at.y,60):at;ezraPut(p.x,p.y);const n=ezra();if(n){n.story=1;n.gun='coach';n.gunCond=80;n.dark=0;S.met=0}else{S.beat='alone';S.ezDead=1}jot('Got out of that house on my own feet.');storySave()}
// the road: he leads, stops when you fall behind, and gets down in the ditch when he sees one
const ROAD_TALK=[[.10,'He is stubborn, is Parker. He gets that from me.'],[.2,'They hear better than they see. You remember that.'],[.33,'I have not fired this in a year. I would like to keep it that way.'],[.66,'One shot and everything for a mile turns its head.'],[.8,'Look. You can see the torches.']];
function roadTick(n,S,dt,hr){const d=Math.hypot(n.x-P.x,n.y-P.y),k=S.leg||0,w=clamp(1-(Math.hypot(n.x-GATES[0].x,n.y-GATES[0].y)-60)/Math.max(1,(S.far||6000)-60),0,1);
  if(S.cross===1){const z=Z.find(q=>q.story==='cross');S.crossT+=dt;const by=!z||z.y>ROAD_AT[0][1]+205;n.dark=1;
    if(z&&(z.state==='chase'||n.threatT>now&&z.tgt)){S.cross=2;n.dark=0;S.fought=1;return}
    if(!z&&!by||by||S.crossT>46){S.cross=3;n.dark=0;n.alarmT=0;if(z)z.story==='cross';if(!z){S.fought=1;S.cross=2;return}ezSay('There. Gone by.');ezSay('Never fight one you can let go past.',3);learn('avoid');jot('Ezra could have shot it. He got down in the ditch and waited. I will remember that.');return}
    const dy=ROAD_AT[0][1]+88;if(Math.abs(n.y-dy)>4&&S.crossT>.3)n.y+=Math.sign(dy-n.y)*Math.min(70*dt,Math.abs(dy-n.y));else if(z)n.aim=Math.atan2(z.y-n.y,z.x-n.x);return}
  if(hr){n.aim=n.shotT>now-1?n.aim:Math.atan2(P.y-n.y,P.x-n.x);if(d>170)ezraFollow(dt,100);return}
  if(S.cross===2){S.cross=3;EZ.path=null;learn('loud');ezSay('That was loud. Everything out here heard that. Move.');return}
  if(d>230){S.wait=1}else if(d<130)S.wait=0;if(S.wait){n.aim=Math.atan2(P.y-n.y,P.x-n.x);if(now>EZ.say){EZ.say=now+8;ezSay(pick(['Come on. Keep up.','Lean on something and breathe. Then come on.','I am not leaving you out here.']))}return}
  if(!S.cross&&k===1&&w>.46){const x=n.x+290,y=ROAD_AT[0][1]-330,z=plainDead(newZombie(x,y));z.kind='walker';z.profile='standard';z.spd=.95;zedPick(z);z.story='cross';z.goal2x=n.x+200;z.goal2y=ROAD_AT[0][1]+420;z.dir=Math.atan2(z.goal2y-y,z.goal2x-x);z.path=[];z.idle=0;S.cross=1;S.crossT=0;ezSay('Down. Get down.');sfx('lamp_off',.7,n.x,n.y);return}
  const said=S.said||0;if(ROAD_TALK[said]&&w>ROAD_TALK[said][0]){S.said=said+1;ezSay(ROAD_TALK[said][1]);if(said===3)learn('loud')}
  const g=ROAD_AT[Math.min(k,3)];if(k===3&&S.vouchT>now){n.aim=Math.atan2(P.y-n.y,P.x-n.x);return}if(ezraGo('road'+k,g[0],g[1],104,dt)){if(k<2)S.leg=k+1;else{if(k===2)S.leg=3;n.aim=Math.atan2(P.y-n.y,P.x-n.x);if(!S.vouch){S.vouch=1;S.vouchT=now+5.5;const gd=G.filter(q=>q.guard&&!q.dead&&Math.hypot(q.x-n.x,q.y-n.y)<300).sort((a,b)=>Math.hypot(a.x-n.x,a.y-n.y)-Math.hypot(b.x-n.x,b.y-n.y))[0];if(gd)bubble(gd,'That is Ezra. Who is the other one?');ezSay('Somebody who has had a worse day than you. Let us by.',2.6);ezSay('Go on. In.',6)}}}}
function storyInside(){const S=P.story,n=ezra(),was=S.beat;S.beat='inside';S.t=0;clock=Math.max(clock,20.97);S.gateT=now+16;learn('gate');wakeCounty();EZ.path=null;EZ.say=now+8;
  if(was==='road'&&n){if(Math.hypot(n.x-P.x,n.y-P.y)<700){n.story=1;S.home=0}else{S.home=1;ezraPut(COT.x,COT.y)}jot('Inside the wall. They bar the gate at nine.')}
  else{if(n){n.story=1;S.home=1;ezraPut(COT.x,COT.y)}const gd=G.filter(q=>q.guard&&!q.dead).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];jot('Made it inside the wall on my own.');
    if(gd)popup(gd.name,ezra()?'"Christ. Another one." The guard looks you over for bites and finds none. "Church is up the street to your right, past the first houses. Brother Ezra takes in anybody."':'"Christ. Another one." The guard looks you over for bites and finds none. "Dr. Voss is on the first street, to your left. Go and lie down before you fall down."')}
  storySave()}
// the country round about goes back to its ordinary business. Nothing wakes up on top of you
function wakeCounty(){for(let i=0;i<cellOn.length;i++)if(cellOn[i]){const c=cellMid(i);if(Math.hypot(c.x-P.x,c.y-P.y)>900)cellOn[i]=0}}
function ezraLost(){const S=P.story;S.ezDead=1;S.met=null;learn('loud');jot('Ezra is dead. He was walking me home. Somebody has to tell them, and somebody has to find Parker.');items.push({x:P.x+14,y:P.y+10,kind:'bandages',n:1});if(S.beat==='road'||S.beat==='lantern'){S.beat='alone';jot('Warwick is along the highway to the east. The gate shuts at nine.')}}

// ---- the church, for now: he patches you up, and you wake on Day 2
function storyChurch(){const z=ezra();popup(z?EZRA:'Dr. Lena Voss',z?'"Sit down before you fall down." He cleans the cut and ties it off properly, and does not talk while he does it. "Sleep. We can talk when there is light."':'"Sit down before you fall down." She cleans the cut and ties it off properly. "I heard about Ezra. Sleep. There will be time for that in the morning."',[['Lie down',()=>storyMorning(0)]])}
// woken up in Warwick. found: somebody carried you here
function storyMorning(found){const S=P.story,n=ezra(),n0=S.beat;S.beat='done';S.gateT=0;for(const w of P.wounds)if(w.k!=='concussion'||w.on){w.on=1;w.clot=0}ezraFree();wakeCounty();for(const z of Z)if(z.state==='chase'){z.state='wander';z.tgt=null}
  for(let i=items.length-1;i>=0;i--)if(items[i].kind==='pack'&&items[i].fell){for(const s of items[i].stacks)invAdd(s.k,s.n||1,s.dur);items.splice(i,1)}
  const at=n?COT2:(d=>d&&d.work?{x:d.work.x,y:d.work.y}:COT2)(G.find(q=>q.role==='doctor'));P.lvl=null;P.x=P.lx=at.x;P.y=P.ly=at.y;P.crouch=false;P.slept=null;sleepUntilMorning(0,'cot',null);
  if(W[0].id==='fists'){W[0]=makeMelee('hatchet');P.slot=0}else if(invAdd('hatchet',1))items.push({x:P.x,y:P.y+14,kind:'hatchet'});clearPlayerSprites();warmView();invAdd('food',1);invAdd('water',1);invAdd('bandages',1);P.fuel=Math.max(P.fuel,60);startRent();learn('water');learn('rent');
  if(found){learn('lining');jot('Somebody carried me here.')}
  if(n){n.x=n.lx=COT.x;n.y=n.ly=COT.y;n.path=[];n.talkT=6;n.opinion=Math.max(n.opinion||0,15);if(!Q0(S,'parker'))jot('Brother Ezra is looking for Parker Way. He went out with a handcart and never came home.')}
  const who=n?EZRA:'Dr. Lena Voss';
  popup(who,(found?n?n0==='house'?'"You were on the floor of that house with one of them standing over you. I nearly left you there. God forgive me." ':'"You were lying in the field. I nearly walked past you." ':'"They found you outside the wall." ':'')+(n?'He sets a hatchet on the blanket. "That was Parker\'s spare. I am going out again as soon as I can get anybody to come with me. If you see him, tell him to come home."':'She sets a hatchet on the blanket. "That was in Ezra\'s things. He would want somebody to have it."')+'<p>There is a tin, a bottle of water and a bandage beside it. "That is more than most of them ate today. There is no well in here. The nearest is across the highway from the north gate."</p>',[['Thank you',()=>popup(who,`"You cannot stay on that cot, somebody worse will need it. Prudence Calloway has a cottage standing empty on North Street. It is yours from today. $${RENT.weekly} a week, and she wants the first of it by Day ${RENT.dueDay}. Find her at the boarding house on South Street." ${n?'He':'She'} shrugs. "There is a board on Main Street with work on it."`,[['All right',()=>{jot(`I have the cottage on North Street. Prudence Calloway wants $${RENT.balance} by Day ${RENT.dueDay}. There is work on the board on Main Street.`);storySave()}]])]])}
const Q0=(S,id)=>(S.asked||[]).includes(id);

// ---- the knocking. It is Parker, so it stops when he hears you try the stairs, and it goes on after the opening is over
function storyKnock(){const S=P.story;if(S.parker!=='cellar'||!CELLAR_STAIR||P.dead||P.lvl)return;const d=Math.hypot(CELLAR_STAIR.x-P.x,CELLAR_STAIR.y-P.y);if(d>420||!inFirst(P.x,P.y)){S.nextKnock=Math.max(S.nextKnock||0,now+3);return}
  if(S.beat==='house'&&!S.knock&&(S.t<15||!P.used.move))return;if(now<(S.nextKnock||0)||Z.some(z=>z.state==='chase'))return;
  S.nextKnock=now+(S.tried?75:42)+Math.random()*14;for(let i=0;i<3;i++)setTimeout0(()=>{sfx('thunk',.55,CELLAR_STAIR.x,CELLAR_STAIR.y);makeNoise(CELLAR_STAIR.x,CELLAR_STAIR.y,30,false)},i*.62);capt('under','three knocks, under the floor',CELLAR_STAIR.x);
  if(!S.knock){S.knock=1;msg('Three knocks. Under the floor.');jot('Something knocked under the kitchen floor. Three times.')}}

// ---- the parts the rest of the game asks about
const storyHide=()=>!!P.story&&P.story.beat==='road'&&P.story.cross===1;
function storyLine(){const S=P.story;if(!S)return'';return S.beat==='lantern'&&S.met&&!POP?'Brother Ezra is waiting':S.beat==='road'?'Follow Brother Ezra to Warwick':S.beat==='alone'?'Warwick: south to the highway, then east':S.beat==='inside'?(ezra()?'Brother Ezra is at the church':'Dr. Voss is on Second Street'):''}
// the world comes up out of black at the start
function storyFade(){const S=P.story;if(!S||S.beat!=='house'||S.t>6.5)return;const k=clamp(1-(S.t-1.6)/4.6,0,1);ctx.fillStyle=`rgba(0,0,0,${(k*k*(3-2*k)).toFixed(3)})`;ctx.fillRect(0,0,VW,VH)}
function storyRing(){if(!AC||MUTED)return;const t=AC.currentTime,g=AC.createGain();g.connect(AMBB);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.05,t+.5);g.gain.setValueAtTime(.05,t+2.5);g.gain.exponentialRampToValueAtTime(.0004,t+10);for(const f of [5230,5262,7840]){const o=AC.createOscillator(),q=AC.createGain();o.frequency.value=f;q.gain.value=f>6000?.18:.4;o.connect(q);q.connect(g);o.start(t);o.stop(t+10.2)}for(const at of [2.4,5.1,7.6])setTimeout0(()=>sfx('breath',1.1),at)}
// ---- saving
const storySave=()=>{if(started&&SLOT&&!P.dead)saveGame()};
function storyPack(){const S=P.story;if(!S)return null;const n=ezra(),o={...S,gateT:0,vouchT:0,nextKnock:0};if(n&&n.story)o.ez=[Math.round(n.x),Math.round(n.y),n.dark?1:0];return JSON.parse(JSON.stringify(o))}
function storyLoad(o){P.story=o||null;EZ.path=null;EZ.say=0;for(const c of FIRST.loot)c.story=0;if(!o){return}if(storyOn()){for(const c of FIRST.loot)c.story=c.place==='PANTRY'&&!c.searched?1:0;storyBlood()}
  const n=ezra();if(o.beat==='lantern'&&o.met)o.again=1;if(n&&o.beat!=='done'){n.story=1;n.escort=now+3;if(o.ez){n.x=n.lx=o.ez[0];n.y=n.ly=o.ez[1];n.dark=o.ez[2]}if(o.beat!=='house')n.gun=n.gun||'coach'}}
