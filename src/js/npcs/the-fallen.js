// ---------- the ones who did not make it ----------
// Fresh ones (FALL_AT) are people on the road like the player, a different eight in Hollow Creek each playthrough and two on the way there. Some of them get up.
// The tell is honest: flies are on every one that is really dead, and never on one that is not. Old bones (BONES_AT) have been there since 1932 and never move.
// To add one: ['id', x, y, chance it gets up] outdoors in map tiles, or ['id', building look, room letter, chance]. Never more than one to a building.
var FALLEN=[],BONES=[],fallenSeed=null;
const FALL_AT=[['bank',235,1489,.2],['yard',290,1488,.25],['pump',153,1488,.15],['well',229,1511,.2],['elm',206,1427,.2],['lane',282,1398,.35],['school',321,1489,.2],['farm',168,1392,.35],
  ['f gen','general103','K',.2],['f hotel','hotel108','h',.25],['f queen','queen121','h',.2],['f bung','bungalow124','l',.15],['f barn','barn142','Y',.35],['f ell','ell128','k',.2],['f four','foursquare114b','l',.2]];
const FALL_ROAD=[['r1',86,1492,.1],['r2',104,1491,.1],['r3',122,1492,.2]];
// the lost side of Warwick: two of these each playthrough, most of them people who went over the wall
const FALL_NW=[['nw st',NW.x+163,NW.MAIN+1,.15],['nw ctr','cafe254','S',.25],['nw rail',NW.x+176,NW.y+124,.2],['nw q','queen243m','s',.3],['nw g','gablefront264m','h',.25],['nw dep','depot271','O',.2]];
const BONES_AT=[['pyramid111b','B',0],['shotgun112b','A',1],['tenant113b','k',1],['pyramid122','k',0],['gablefront123','B',2],['shotgun126','k',1],['tenant127m','l',1],['gablefront131b','k',0],['pyramid132b','l',2],['foursquare133b','B',1],['shotgun134b','l',0],['bungalow135b','l',1],['tenant143','l',1],['cabin145','p',0],['church109','N',2],['school110','R',1],[262,1508,0],[176,1398,1],['shotgun242','k',1],['bungalow261','l',2],['tenant263','l',0],['hotel251','L',2],['foursquare244','h',1],['tenant272m','k',0],[NW.x+204,NW.y+36,1]];
// what they had on them. None of it explains anything
const FALL_SAY=['His boots are gone. Somebody got here first.','A tract in the shirt pocket, folded small. HE COMETH WITH CLOUDS.','A flask, empty. It smells of turpentine.','The coat is folded beside the body. It has been cold for weeks.','A picture of two girls on a porch. Nothing on the back.','Both hands are black to the wrist.','A railway ticket with no stops punched.','There is chalk under the fingernails.','The mouth is full of dirt.','No marks at all. As if somebody just sat down.'];
const BONE_SAY=['Work clothes, gone to threads. One hand is under the head, like a child sleeping.','A dress sewn out of sacking. You can still make out part of a word along the hem: LIEF.','A good suit. He had dressed for something.'];
const fallKey=f=>'k_bd'+f.n;
function fallTile(q,need){if(typeof q[0]==='number'||typeof q[1]==='number'){const i=typeof q[0]==='number'?0:1;for(let r=0;r<7;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=q[i]+dx,y=q[i+1]+dy;if([-1,0,1].every(k=>passZ(x+k,y)&&bIdx[idx(x+k,y)]<0&&!CTILE.has(y*MW+x+k)))return{x,y,H:null}}return null}
  const i=need?0:1,H=HOUSES.find(H=>H.town&&H.look===q[i]),L=[];if(!H)return null;for(const f of ['ground','up'])if(H.at[f]&&H.plan[f]&&!L.length)H.plan[f].forEach((r,j)=>[...r].forEach((c,a)=>{const x=H.at[f][0]+a,y=H.at[f][1]+j;if(c===q[i+1]&&[-1,0,1].every(k=>{const t=idx(x+k,y);return map[t]===T.FLOOR&&!(FURNT[t]&2)&&!KEPT_TILES.has(t)&&!CTILE.has(y*MW+x+k)&&r[a+k]===c})&&![0,1,-1].some(k=>map[idx(x+k,y-1)]===T.DOOR||map[idx(x+k,y+1)]===T.DOOR)&&!STAIRS.some(s=>Math.hypot(s.x-x*TS,s.y-y*TS)<70))L.push([x,y])}));if(!L.length)return null;const t=L[(L.length*.62)|0];return{x:t[0],y:t[1],H}}
const FALL_SPOTS=[...FALL_AT,...FALL_ROAD,...FALL_NW].map((q,n)=>({n,id:q[0],odds:q[3],nw:n>=FALL_AT.length+FALL_ROAD.length,road:n>=FALL_AT.length&&n<FALL_AT.length+FALL_ROAD.length,at:fallTile(q)})).filter(f=>f.at);
const BONE_SPOTS=BONES_AT.map((q,n)=>({n,kind:q[q.length-1],at:fallTile(q,1)})).filter(f=>f.at);
function fallen(){if(fallenSeed===P.lootSeed)return FALLEN;fallenSeed=P.lootSeed;const h=(n,k)=>hh(n+11,k,P.lootSeed),make=f=>{const r=seeded(((P.lootSeed*131+f.n*977)|0)+7),old=Math.random;let look;Math.random=r;try{look=npcLook(h(f.n,91)<.32?'f':'m',{pack:0,lantern:0})}finally{Math.random=old}
    return{...f,x:f.at.x*TS+16,y:f.at.y*TS+20,H:f.at.H,look,up:h(f.n,92)<f.odds,dir:h(f.n,93)<.5?1:-1,id:8600+f.n,kind:'ground',meth:'shot',say:FALL_SAY[(h(f.n,94)*FALL_SAY.length)|0],near:0,on:0}},by=(a,b)=>h(a.n,90)-h(b.n,90),out=[];
  for(const f of FALL_SPOTS.filter(f=>!f.road&&!f.nw).sort(by))if(out.length<8&&!out.some(o=>Math.hypot(o.at.x-f.at.x,o.at.y-f.at.y)<14))out.push(f);out.push(...FALL_SPOTS.filter(f=>f.road).sort(by).slice(0,2),...FALL_SPOTS.filter(f=>f.nw).sort(by).slice(0,2));
  FALLEN=out.map(make);let n=0;for(const f of FALLEN)if(f.up&&++n>3)f.up=false;const say=new Set();for(const f of FALLEN){let k=FALL_SAY.indexOf(f.say);while(say.has(k)&&say.size<FALL_SAY.length)k=(k+1)%FALL_SAY.length;say.add(k);f.say=FALL_SAY[k]}
  BONES=BONE_SPOTS.filter(b=>!FALLEN.some(f=>f.H&&f.H===b.at.H)).map(b=>({...b,x:b.at.x*TS+16,y:b.at.y*TS+20,flip:hh(b.n,95,3)<.5}));return FALLEN}
const fallenReset=()=>{fallenSeed=null};
// a body in the house that is going to get up makes the place unsafe, whatever a mark would otherwise say
const fallenIn=H=>fallen().some(f=>f.H===H&&f.up);
// the ones that get up are asleep, not dead, and can be dealt with where they lie. They wait until you go through their pockets, or until you have had a look and turned your back
function fallenTick(){for(const f of fallen()){if(!f.up||P[fallKey(f)]===2)continue;const d=Math.hypot(P.x-f.x,P.y-f.y);let z=Z.find(z=>z.pd===f.n+1);
    if(d>1400){if(z&&z.dormant)Z.splice(Z.indexOf(z),1);f.on=0;continue}if(d>950&&!z)continue;
    if(!z){if(f.on){P[fallKey(f)]=2;continue}z=newZombie(f.x,f.y);z.x=f.x;z.y=f.y;z.look={...f.look,lantern:0,pack:0};z.zx=zombieExtras(z.look);z.weapon=null;z.pd=f.n+1;makeDormant(z);z.wakeRoll=false;z.lieA=f.dir*Math.PI/2;f.on=1;continue}
    f.on=1;if(!z.dormant){P[fallKey(f)]=2;z.pd=0;continue}z.wakeRoll=false;
    const same=bAt(P.x,P.y)===bAt(f.x,f.y);if(d<78&&same)f.near=now;if(f.near&&!z.riseT&&!z.riseAt&&d>92&&d<330&&now-f.near<14&&Math.cos(P.aim-Math.atan2(f.y-P.y,f.x-P.x))<-.25)z.riseAt=now+.25}}
function searchFallen(f){const z=Z.find(z=>z.pd===f.n+1);if(f.up&&z){if(z.dormant){z.riseAt=0;z.riseT=.55;sfx('rise',1,z.x,z.y)}return}if(P[fallKey(f)])return;P[fallKey(f)]=1;sfx('cloth',.8);const r=hh(f.n,96,P.lootSeed);msg(f.say);
  const o=r<.38?[]:r<.62?[{t:'cash',n:1+(hh(f.n,97,P.lootSeed)*4|0),why:'Loose in a pocket.'}]:r<.78?[{t:'stack',k:'cigs',n:1}]:r<.9?[{t:'stack',k:'bandages',n:1}]:[{t:'stack',k:'food',n:1}];if(o.length)showOffers(o,{x:f.x,y:f.y,tx:f.at.x,ty:f.at.y})}
// ---- the picture of old bones: what is left inside the clothes
let boneArt=null,sackArt=null;const BONE_ART=k=>(boneArt||(boneArt=[0,1,2].map(kind=>inked(68,30,f=>{const B='#978c70',H='#b0a688',D='#6c634c',K='#1b1611',C=['#3d4650','#8f866a','#2e2b2a'][kind],R0=(x,y,w,h,c)=>f(x,y,w,h,c);
  // skull, rolled onto its cheek, the jaw dropped away from it
  R0(3,8,8,1,H);R0(1,9,11,2,H);R0(0,11,12,5,B);R0(1,16,10,2,B);R0(3,18,6,1,D);R0(2,12,3,3,K);R0(7,13,2,2,K);R0(5,15,1,2,K);R0(9,17,2,1,D);R0(8,20,5,2,D);R0(12,18,2,3,D);for(const x of [8,10])R0(x,19,1,1,H);
  // neck and the shoulder of the coat
  R0(13,13,2,2,B);R0(16,12,2,2,B);
  for(let x=0;x<21;x++){const a=x<3?3-x:0,e=x>17?x-17:0;R0(18+x,6+a+(x%7===5?1:0),1,17-a*2-e,x%5===4?tone(C,-14):C)}R0(20,6,15,1,tone(C,14));
  // the cloth has gone over the chest, and the ribs are in the hole
  R0(23,10,11,9,K);R0(22,12,13,5,K);R0(22,14,13,1,D);for(let k=0;k<4;k++){const x=24+k*3;R0(x,10,1,2,B);R0(x-1,12,1,2,B);R0(x-1,15,1,2,B);R0(x,17,1,2,D)}
  // one arm flung up, one under it
  R0(22,3,2,3,C);R0(24,1,9,3,C);R0(24,1,9,1,tone(C,14));R0(33,1,7,2,B);R0(33,1,2,1,H);R0(40,0,2,1,B);R0(41,2,3,1,B);R0(40,3,2,1,D);R0(27,23,6,3,C);R0(33,24,6,2,D);R0(39,25,2,1,B);R0(39,23,3,1,D);
  if(kind===1){for(let x=0;x<15;x++)R0(39+x,6+(x%5===3?1:0)-(x>8?1:0),1,17+(x>8?2:0)-(hh(x,3,5)*3|0),x%4===3?tone(C,-14):C);R0(39,6,9,1,tone(C,14));for(const [x,y] of [[42,18],[44,18],[47,19],[49,19],[41,10],[45,12],[50,9]])R0(x,y,1,y>15?3:1,'#59667a');R0(54,8,7,2,B);R0(54,8,2,2,H);R0(54,18,6,2,D);R0(61,7,4,3,D);R0(60,17,4,3,D)}
  else{for(let x=0;x<16;x++){R0(39+x,6+(x>9?1:0),1,6,x%6===5?tone(C,-14):C);R0(39+x,15+(x>5?1:0)+(x>11?1:0),1,6,x%6===2?tone(C,-14):C)}R0(39,6,10,1,tone(C,14));R0(45,8,3,2,K);R0(45,8,3,1,B);R0(55,8,4,2,B);R0(55,18,3,2,D);R0(59,6,6,5,'#231c15');R0(59,6,6,1,'#3a2f24');R0(58,16,6,5,'#231c15')}
  // boards show dark where it lay
  }))))[k];
// ---- empty flour sacks, washed and folded, in the church storeroom
const SACK_NOTE=NOTES.push(['Flour sacks, washed and folded','Forty or fifty of them, stacked by size. Somebody had started cutting one into a child\'s dress and pinned the sleeve.\n\nThe print has not all washed out. RELIEF FLOUR. NOT TO BE SOLD.\n\nA card on top, in a careful hand: Take what you need for curtains and bedding. There is plenty more coming.'])-1;
const SACKS=(()=>{const t=fallTile(['church109','K'],1);if(!t)return null;const s={x:t.x*TS+16,y:t.y*TS+20};PAPERS.push({n:SACK_NOTE,x:s.x,y:s.y+8,label:'Look through the folded sacks',flat:1});return s})();
const SACK_ART=()=>sackArt||(sackArt=inked(46,30,f=>{for(const [x,y,w,n] of [[0,12,22,4],[23,6,22,6]])for(let k=0;k<n;k++){const c=k%2?'#a89e80':'#b5ab8c';f(x+(k%3),y+k*4,w-(k%3),4,c);f(x+(k%3),y+k*4,w-(k%3),1,tone(c,18));f(x+(k%3),y+k*4+3,w-(k%3),1,tone(c,-34))}for(const [x,y] of [[4,13],[9,13],[13,13],[28,7],[33,7],[37,7]])f(x,y,3,2,'#56657a')}));
function drawFallenAll(cx,cy,vw,vh,addE){const list=fallen(),here=bAt(P.x,P.y),see=o=>Math.abs(o.x-cx-vw/2)<vw/2+80&&Math.abs(o.y-cy-vh/2)<vh/2+80&&bAt(o.x,o.y)===here&&!(here>=0&&(darkRooms().get(idx(o.x/TS|0,o.y/TS|0))||0)>.9);
  for(const b of BONES)if(see(b))addE(b.y/TS|0,()=>{const [x,y]=scr(b.x,b.y),im=BONE_ART(b.kind);lc.save();lc.translate(x,y-8);if(b.flip)lc.scale(-1,1);lc.drawImage(im,-im.width/2,-im.height/2);lc.restore()},b.y-22);
  for(const f of list)if(!f.up&&see(f))addE(f.y/TS|0,()=>drawBody(f),f.y);
  if(SACKS&&see(SACKS))addE(SACKS.y/TS|0,()=>{const [x,y]=scr(SACKS.x,SACKS.y);const im=SACK_ART();lc.drawImage(im,x-im.width/2,y-im.height+4)},SACKS.y)}
