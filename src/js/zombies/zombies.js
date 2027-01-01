// ---------- zombies ----------
const CLOTH=['#4a3f36','#3b4245','#54463a','#3f3a44','#4d4a3a','#3a2f2a'];
function newZombie(px,py){const d=dangerAt(px/TS,Math.min(MH_W-1,py/TS)),r=Math.random(),arm=.14+.34*d,weapon=r<arm*.5?'machete':r<arm?'pipe':null,hp=weapon?90:70,look=randLook(true),zx=zombieExtras(look);
  Z.push({id:zid++,x:px,y:py,r:12,hp,maxHp:hp,weapon,state:'wander',dir:Math.random()*6.28,path:[],repath:0,target:null,lastSeen:-99,lk:{x:0,y:0},atk:0,atkCd:0,stun:0,kx:0,ky:0,open:0,openTile:-1,idle:R(0,3),flee:0,fled:false,mark:0,lookT:0,spd:.9+Math.random()*.25,sx:px,sy:py,stuckT:0,
    look,zx,walk:0,lx:px,ly:py,bleed:0,v:0});return setupZ(Z[Z.length-1],d)}
// one more of the dead, just out of sight of the given spot (or of the player)
function spawnZombie(far,near){const c=near||gpos(),lo=near?480:900,hi=near?820:1400;for(let t=0;t<300;t++){const a=Math.random()*6.283,d=R(lo,hi),x=Math.floor((c.x+Math.cos(a)*d)/TS),y=Math.floor((c.y+Math.sin(a)*d)/TS);if(zSpotOk(x,y))return newZombie(x*TS+16,y*TS+16)}}
const zSpotOk=(x,y)=>x>=0&&y>=0&&x<MW&&y<MH_W&&passZ(x,y)&&map[idx(x,y)]!==T.DOOR&&!KEPT_TILES.has(idx(x|0,y|0))&&!(bIdx[idx(x|0,y|0)]>=0&&buildings[bIdx[idx(x|0,y|0)]].town)&&!(x>=TOWN.x0-5&&x<=TOWN.x1+6&&y>=TOWN.y0-5&&y<=TOWN.y1+6);
const LUCID_LINES=['Get off my land!','You get out of my house!','Where\'s my wife? What did you do with her?','Thief! You\'re the one that\'s been taking it!','Who are you? Who let you in?','Don\'t you touch me! Don\'t touch me!','I know you! I know what you did!','It burns... my hands, it burns...','So hungry... so hungry...','Help me. Please. Somebody help me.','Where\'d you put them? Where is everybody?','Mama? Mama, is that you?'];
// archetypes: shamblers are slow, runners lunge, brutes hit like a truck and shrug off hits
// further from Warwick there are more runners and brutes, and all of them are harder to put down
function setupZ(z,d){if(d==null)d=.12;const r=Math.random(),rn=.05+.15*d,br=rn+.03+.2*d;
  if(r<rn){z.kind='runner';z.spd=1.3+Math.random()*.2;z.hp=z.maxHp=55;z.weapon=null;z.dmgM=.9}
  else if(r<br){z.kind='brute';z.spd=.78+Math.random()*.1;z.hp=z.maxHp=Math.round(z.hp*1.8);z.dmgM=1.5;z.r=14;z.sc=1.12;z.heavyRes=.45}
  else if(r<.6){z.kind='walker';z.spd=.9+Math.random()*.2;z.dmgM=1}
  else{z.kind='shambler';z.spd=.7+Math.random()*.18;z.dmgM=.85}
    z.dmgM*=.9+Math.random()*.25;
  {const t=Math.min(1,Math.max(0,d/.7));z.spd*=.85+.15*t;z.dmgM*=.8+.2*t} // the safer country's dead are a little slower (-15%) and hit softer (-20%); from danger .7 up, full strength
  if(Math.random()<.01+.04*d){z.lucid=true;z.spd*=1.1;z.shoutT=0}
  if(z.kind==='brute')z.profile='brute';
  else if(z.kind==='runner')z.profile='runner';
  else if(z.kind==='shambler')z.profile='shambler';
  else if(z.lucid)z.profile='intelligent';
  else{const q=Math.random();z.profile=q<.26?'aggressive':q<.5?'intelligent':'standard'}
  z.iq=z.profile==='shambler'?1:(z.profile==='intelligent'?3:(Math.random()<.5?1:2));
  if(z.kind==='runner')z.style='lunger';else if(z.kind==='brute')z.style='brute';
  else{const q=Math.random();z.style=q<.3?'flailer':q<.58?'grabber':q<.72?'lunger':'stalker';if(z.style==='stalker'&&z.kind!=='shambler'){z.iq=3;z.profile='intelligent'}else if(z.style==='stalker')z.style='grabber'}
  z.hp=z.maxHp=Math.round(z.maxHp*(1.25+.75*d));z.dmgM*=1.15+.55*d;z.heavyRes=(z.heavyRes||1)*.8;
  zedPick(z);
  return z
}
const zDmg=(z,b)=>Math.round(b*(z.dmgM||1)*(z.armBroken?.5:1)*(z.armT>now?.7:1)*(z.crawler?.8:1)*(1+.15*(1-daylight())));
