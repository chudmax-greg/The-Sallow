const cv=document.getElementById('c'),ctx=cv.getContext('2d'),ov=document.getElementById('ov'),goBtn=document.getElementById('go');
const mapEl=document.getElementById('mapOv'),mapCanvas=document.getElementById('mapCanvas'),mapBtn=document.getElementById('mapBtn'),mapClose=document.getElementById('mapClose'),mapWrap=document.querySelector('.mapWrap'),mapIn=document.getElementById('mapIn'),mapOut=document.getElementById('mapOut'),mapReset=document.getElementById('mapReset'),mapZoom=document.getElementById('mapZoom');
const low=document.createElement('canvas'),lc=low.getContext('2d',{alpha:false}),vigC=document.createElement('canvas'),fogCv=document.createElement('canvas'),fgx=fogCv.getContext('2d'),lightC=document.createElement('canvas'),lx=lightC.getContext('2d');
low.id='low';cv.parentNode.insertBefore(low,cv);
let VW=0,VH=0,DPR=1,Sd=2,LW=0,LH=0,EW=0,EH=0,KS=1;const RS=2;
// ---- how much of the world you see. It is the same on every screen: VIEW_AREA is in world pixels, and the window only decides its shape and how big it is drawn.
// VIEW.z: the zoom now, VIEW.to: where it is gliding to. Any further out than min and you could see the dead being placed (640 px, wakeCell in zombies/county-dead.js).
// ZW x ZH is what the player sees. LW x LH is the picture that is drawn: a little larger while the zoom is moving, and cut to size at the end (render/post.js), so nothing has to be made anew each frame.
const VIEW_AREA=960*540,VIEW={z:1.25,to:1.25,min:.9,max:2.2,home:1.25,t:0,rest:0};let ZW=0,ZH=0;
try{const v=+localStorage.getItem('sallow_zoom');if(v>=VIEW.min&&v<=VIEW.max)VIEW.z=VIEW.to=v}catch(e){}
const viewSize=z=>{const a=Math.max(.2,VW/Math.max(1,VH)),h=Math.sqrt(VIEW_AREA/a)/z;return[h*a,h]};
function viewNow(){[ZW,ZH]=viewSize(VIEW.z);KS=VW/ZW;Object.assign(low.style,{width:LW*KS+'px',height:LH*KS+'px',left:-(LW-ZW)/2*KS+'px',top:-(LH-ZH)/2*KS+'px'})}
function viewBuffer(z){const [w,h]=viewSize(z);LW=Math.ceil(w/2-.001)*2;LH=Math.ceil(h/2-.001)*2;EW=LW/2;EH=LH/2;low.width=LW*RS;low.height=LH*RS;lightC.width=LW;lightC.height=LH;fogCv.width=LW;fogCv.height=LH;
  vigC.width=LW;vigC.height=LH;const vx=vigC.getContext('2d'),vgr=vx.createRadialGradient(LW/2,LH/2,Math.min(LW,LH)*.35,LW/2,LH/2,Math.max(LW,LH)*.75);vgr.addColorStop(0,'rgba(0,0,0,0)');vgr.addColorStop(1,'rgba(0,0,0,.7)');vx.fillStyle=vgr;vx.fillRect(0,0,LW,LH)}
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*DPR;cv.height=VH*DPR;cv.style.width=VW+'px';cv.style.height=VH+'px';viewBuffer(Math.min(VIEW.z,VIEW.to));VIEW.rest=VIEW.z===VIEW.to?0:1;viewNow()}
function zoomBy(k){const z=Math.max(VIEW.min,Math.min(VIEW.max,VIEW.to*k));if(z===VIEW.to)return;VIEW.to=z;VIEW.rest=1;try{localStorage.setItem('sallow_zoom',z.toFixed(3))}catch(e){}}
// every frame, before anything is drawn
function zoomTick(){const t=performance.now(),dt=Math.min(.05,(t-VIEW.t)/1000);VIEW.t=t;if(started&&!mapOpen&&(K.Equal||K.Minus)&&!(K.Equal&&K.Minus))zoomBy(Math.exp((K.Equal?1:-1)*dt*1.1));if(!VIEW.rest)return;
  const g=Math.log(VIEW.to/VIEW.z);if(Math.abs(g)<.0006){VIEW.z=VIEW.to;VIEW.rest+=dt;if(VIEW.rest>1.25){VIEW.rest=0;viewBuffer(VIEW.z)}}else{VIEW.rest=1;VIEW.z*=Math.exp(g*(1-Math.exp(-dt*8)));
    const need=viewSize(Math.min(VIEW.z,VIEW.to));if(need[0]>LW+.01||need[1]>LH+.01)viewBuffer(Math.max(VIEW.min,Math.floor(Math.min(VIEW.z,VIEW.to)*8)/8))}
  viewNow()}
addEventListener('resize',resize);resize();

const TS=32,MW=3520,MH_W=1664,MH=MH_W+160,STRIP_Y0=MH_W+24,TOWN_W=120,TOWN_H=1570,GOAL=60;
const T={GROUND:0,ROAD:1,FLOOR:2,WALL:3,DOOR:4,OUT:5,PAL:6,CAR:7,TREE:8,DIRT:9,FIELD:10,CROP:11,FENCE:12,RAIL:13,STRUCT:14,VOID:15,WATER:16,FORD:17,BRIDGE:18};
const DX=[1,-1,0,0,1,1,-1,-1],DY=[0,0,1,-1,1,-1,1,-1];
let seed=1977;
function rng(){seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const ri=(a,b)=>a+Math.floor(rng()*(b-a+1)),R=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[Math.floor(rng()*a.length)];
const clamp=(v,a,b)=>v<a?a:v>b?b:v,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const angDiff=(a,b)=>{let d=a-b;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};
const idx=(x,y)=>y*MW+x;
const KEPT_TILES=new Set();   // floor inside rooms that keep something in (world/kept-in.js): nothing else may spawn there
const map=new Uint8Array(MW*MH),doorOpen=new Uint8Array(MW*MH),shade=new Float32Array(MW*MH),bIdx=new Int16Array(MW*MH).fill(-1),FURNT=new Uint8Array(MW*MH);   // FURNT: 1 furniture near this tile, 2 no room left to stand, 4 a barricaded door (see world/solid-furniture.js)
const buildings=[],containers=[],stations=[],items=[],cars=[],torches=[],STRUCTS=[],FARM_MILLS=[],SITES={};
let CAGE=null,GALLOWS=null;
// a tile index of what already sits on a tile, so the bigger world does not scan every container for each new one
const CTILE=new Set(),DTILE=new Set();
function addCont(o){containers.push(o);CTILE.add(o.ty*MW+o.tx)}
function addDeco(o){decos.push(o);DTILE.add(o.ty*MW+o.tx)}
function nearCont(x,y){for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++)if(CTILE.has((y+oy)*MW+(x+ox)))return true;return false}
// Warwick: the walled settlement on the east end. SAFE marks every tile inside the palisade (and its gate mouths); zombies treat it as solid.
const WX0=56,WY0=1580,WX1=146,WY1=1620,TWX0=WX0-12,TWY0=WY0-14,TWX1=WX1+22,TWY1=WY1,RAIL_Y=WY1+8,HWX=[],HWY=[WY0-90],SAFE=new Uint8Array(MW*MH),COB=new Uint8Array(MW*MH),BROKEN=new Set(),WALL_REPAIRS=[],decos=[],PROPS=[],gardenRows=Array.from({length:MH},()=>[]);
const STAIRS=[],UPZ=[],BREACH={on:false,pt:null,at:null,clearT:0,infest:0},FIRE={x:(WX0+31)*TS+16,y:(WY0+17)*TS+10},
  // where Warwick is. While the county is being made this is the old site, which everything was laid out around; world/new-warwick.js then moves it. Anything that runs in play reads TOWN, never WX0
  TOWN={x0:TWX0,y0:TWY0,x1:MW,y1:WY1,cx:WX0+26,cy:WY0},nearW=(x,y,w=0,h=0)=>x+w>=TOWN.x0-8&&x<=TOWN.x1+8&&y+h>=TOWN.y0-9&&y<=TOWN.y1+10;
const tAt=(x,y)=>(x<0||y<0||x>=MW||y>=MH)?T.WALL:map[idx(x,y)];
// things lying in the street (1 tall, 2 low), windows that can be climbed through, the ones standing open, and doors that have been beaten on. world/street-clutter.js and world/ways-in.js
const CLUT=new Uint8Array(MW*MH),WINS=new Map(),BROKE=new Set(),DOORS=new Map();
const wallish=t=>t===T.WALL||t===T.DOOR||t===T.PAL;
function solidT(x,y,forZ,sight){const t=tAt(x,y),c=x<0||y<0||x>=MW||y>=MH?0:CLUT[idx(x,y)];if(c&&(c===1||!sight))return true;if(t===T.WALL&&sight&&BROKE.size&&BROKE.has(idx(x,y)))return false;if(t===T.WALL||t===T.PAL||t===T.CAR||t===T.TREE||t===T.STRUCT||t===T.VOID)return true;if(t===T.FENCE||t===T.WATER)return !sight;if(t===T.DOOR&&!doorOpen[idx(x,y)])return true;return forZ&&(t===T.OUT||(SAFE[idx(x,y)]===1&&!BREACH.on))}
const solidPt=(x,y)=>solidT(Math.floor(x/TS),Math.floor(y/TS),false,true);
function passZ(x,y){if(x<0||y<0||x>=MW||y>=MH)return false;if(SAFE[idx(x,y)]&&!BREACH.on||FURNT[idx(x,y)]&2)return false;const t=map[idx(x,y)];return t===T.GROUND||t===T.ROAD||t===T.FLOOR||t===T.DOOR||t===T.DIRT||t===T.FIELD||t===T.CROP||t===T.RAIL||t===T.FORD||t===T.BRIDGE}

