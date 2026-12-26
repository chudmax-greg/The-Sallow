// ---------- lessons: what the game teaches, one line at a time, at the moment it is useful ----------
// There is no list of tips at the start. A prompt shows at the bottom of the screen only while its key would help, and is gone for good once the player has done it twice.
// Everything learned is kept in the journal under "What I've learned", in the player's own words.
// To add one: a line in LESSON [group, what goes in the journal, the prompt (or 0 for none)]. Then either learn(id) where it happens, or a line in PROMPTS saying when to show it and did(id) when it is done.
P.known={};P.used={};
const LESSON_GROUPS=[['alive','Staying alive'],['fight','Fighting'],['town','The town'],['road','The road']];
const LESSON={
  move:['alive','',()=>`Move with ${kn('up')} ${kn('left')} ${kn('down')} ${kn('right')}`],
  heal:['alive','An open wound keeps bleeding and holds my health down. A bandage stops it. Then it needs time.',()=>`You are bleeding. Tie it off with ${kn('heal')}`],
  pack:['alive','',()=>`Go through your pockets with ${kn('inv')}`],
  lining:['alive','There is a hidden pocket sewn inside my waistband. It holds one small thing, and it stays with me when I go down. My pack does not.',0],
  listen:['alive','I can hear what is behind a shut door if I crouch beside it and keep still.',()=>`Crouch with ${kn('crouch')} beside a shut door and keep still to listen`],
  eye:['alive','Light and moving give me away. Low, slow and in the dark, they can look straight past me.',0],
  dice:['alive','Forcing something loose is a gamble. One die is quiet. Three are not.',0],
  water:['alive','Warwick has no well. The nearest is across the highway from the north gate.',0],
  swing:['fight','Hold to wind up a heavy swing. Tap for a quick one.',()=>'Hold the mouse button to wind up a heavy swing'],
  dodge:['fight','They rear back before they strike. That is when to move.',()=>`It is about to strike. Dodge with ${kn('dodge')}`],
  shove:['fight','When one gets close, shove it off and take the room.',()=>`Shove it back with ${kn('shove')}`],
  avoid:['fight','Ezra had a shotgun and he still got down in the ditch and waited. The fight I skip costs me nothing.',()=>`Get down with ${kn('crouch')} and let it pass`],
  loud:['fight','A gunshot brings the dead from a long way off.',0],
  gate:['town','The Warwick gates shut at nine at night and open at six.',()=>'The gates shut at nine and open at six'],
  rent:['town','The cottage is $15 a week, paid to Prudence Calloway at the boarding house on South Street.',0],
  chest:['town','What I leave in my own chest is safe. What I carry drops where I fall.',()=>'What you leave in this chest stays safe'],
  fund:['town','The town keeps 8% of county pay for the wall. The rest goes to the bank.',0],
  levy:['town','Warwick takes $4 from everybody once a week for the watch.',0],
  office:['town','Deeds, claims and property tax are all handled at the town hall on Main Street.',0],
  news:['road','Ask people for news. Some of it is true. Somebody who saw it beats somebody who heard it.',0],
  way:['road','Waystations have a bed, water and a chest. The further out I go, the worse the dead and the better the finds.',0]};
const learn=id=>{if(!LESSON[id]||P.known[id])return;P.known[id]=day;if(JR.open)renderJournal()};
const did=(id,n=1)=>{P.used[id]=(P.used[id]||0)+n;learn(id)};
const zNear=(r,f)=>Z.some(z=>!z.dormant&&!z.inside&&Math.hypot(z.x-P.x,z.y-P.y)<r&&(!f||f(z)));
const byShutDoor=()=>{const tx=P.x/TS|0,ty=P.y/TS|0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)if(tAt(tx+x,ty+y)===T.DOOR&&!doorOpen[idx(tx+x,ty+y)]&&Math.hypot((tx+x)*TS+16-P.x,(ty+y)*TS+16-P.y)<58)return true;return false};
const armedHand=()=>curW().type==='melee'&&curW().id!=='fists'&&!handsEmpty();
// first one that fits is shown
const PROMPTS=[
  ['dodge',()=>zNear(105,z=>z.atk>0&&z.tgt===P)],
  ['shove',()=>!P.grabs.length&&zNear(46,z=>z.state==='chase'&&z.tgt===P)],
  ['swing',()=>armedHand()&&!P.charge&&zNear(170,z=>z.state==='chase'&&z.tgt===P)],
  ['avoid',()=>storyHide()&&!P.crouch],
  ['heal',()=>P.bandages>0&&P.wounds.some(bleeding)&&!P.action],
  ['gate',()=>P.story&&P.story.gateT>now],
  ['chest',()=>!!CHEST],
  ['move',()=>storyOn()&&!(P.downT>now)],
  ['listen',()=>storyIndoors()&&byShutDoor()],
  ['pack',()=>storyIndoors()&&P.story.t>16&&!P.used.pack&&!invOpen&&!zNear(260,z=>z.state==='chase')]];
const HINT={id:null,a:0};let hintT=0,movedPx=0;
function lessonTick(dt){if(P.dead){HINT.on=0;return}
  if(P.moving&&!P.used.move){movedPx+=Math.hypot(P.vx||0,P.vy||0)*dt;if(movedPx>170)did('move',2)}
  if(P.crouch&&EYE.shown>.9&&(P.vx||P.vy))learn('eye');if(EAR.lv>.85&&!HINT.ear){HINT.ear=1;did('listen')}if(EAR.lv<.1)HINT.ear=0;
  hintT-=dt;if(hintT>0)return;hintT=.15;const p=PROMPTS.find(([id,f])=>(P.used[id]||0)<2&&f());HINT.on=p?1:0;if(p&&['pack','listen'].includes(p[0])){P.shown=(P.shown||0)+.15;if(P.shown>24){P.used[p[0]]=2;P.shown=0}}if(p&&HINT.id!==p[0]){HINT.id=p[0];HINT.a=0}
  if(p&&(p[0]==='gate'||p[0]==='chest')){learn(p[0]);HINT.seen=(HINT.seen||0)+.15;if(HINT.seen>6){P.used[p[0]]=2;HINT.seen=0}}}
function drawHint(){const k=.09;HINT.a=clamp(HINT.a+(HINT.on?k:-k),0,1);if(HINT.a<=0||!HINT.id)return;const t=LESSON[HINT.id][2]();ctx.font=F(600,17);const w=ctx.measureText(t).width+38,y=VH-204;ctx.globalAlpha=HINT.a;panel(VW/2-w/2,y,w,38);text(t,VW/2,y+25,'#e6d3a4',600,17,'center');ctx.globalAlpha=1}
function knownHTML(){let h='';for(const [g,n] of LESSON_GROUPS){const L=Object.keys(LESSON).filter(k=>LESSON[k][0]===g&&LESSON[k][1]&&P.known[k]);if(L.length)h+=`<h2>${n}</h2>`+L.map(k=>`<div class="ln"><div>${escH(LESSON[k][1])}</div></div>`).join('')}return h||'<p>Nothing yet.</p>'}
