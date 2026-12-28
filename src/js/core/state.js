// ---------- state ----------
const W=[
  {id:'club',name:'Rebar club',type:'melee',dmg:22,range:50,arc:1.9,cd:.55,owned:true},
  {id:'rev',name:'Patched revolver',type:'gun',ammo:'rounds',mag:6,loaded:6,dmg:34,pellets:1,spread:.035,rate:.32,reload:1.8,noise:520,cond:72,wear:1.3,jammed:false,owned:false},
  {id:'rev',name:'Patched revolver',type:'gun',ammo:'rounds',mag:6,loaded:0,dmg:34,pellets:1,spread:.035,rate:.32,reload:1.8,noise:520,cond:58,wear:1.3,jammed:false,owned:false,find:true}];
const BED={x:(WX0+47)*TS+16,y:(WY0+28)*TS+16};
const P={x:BED.x,y:BED.y,r:11,hp:100,st:100,stDelay:0,aim:0,cd:0,slot:1,action:null,dead:false,deadT:0,swing:0,stepT:0,tired:false,rounds:6,shells:0,scrap:0,bandages:1,food:2,water:2,hurt:0,walk:0,lx:BED.x,ly:BED.y,arrows:0,draw:0,focus:0,grime:0,band:0,vinj:0,hunger:.12,thirst:.15,cold:0,sick:0,dirty:0,warnH:0,warnT:0,warnC:0,warnS:0,atk:null,combatState:'Idle',blocking:false,shoveT:0,guard:0,blockT:0,blockHitA:0};
const G=[];
let Z=[],zid=0,stash=0,day=1,now=0,dayFade=0,running=false,started=false,shake=0,hitStop=0,mapOpen=false,mapBaseImg=null;
const parts=[],tracers=[],floats=[],rings=[],msgs=[],flashes=[];
const K={},mouse={sx:0,sy:0,wx:0,wy:0,down:false,fresh:false},cam={x:0,y:0};
const curW=()=>W[P.slot];
// a message stays up longer if it is longer. 'at' makes it wait its turn (used by the opening tips)
function msg(t,at){if(NF.on||ARENA.house)return;msgs.push({t,a:at||now,d:Math.max(6,3+t.length*.055)});if(msgs.length>80)msgs.splice(0,40)}
const HUSH=new Set(['DODGED','BLOCKED','GUARD BROKEN','WINDED','STRUGGLE','DOOR','THUD','CLANG','creak']);
function floatAt(x,y,text,col,life){if(HUSH.has(text)||NF.on||ARENA.house)return;floats.push({x,y,text,col,l:life||1.2})}

