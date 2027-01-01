// ---------- ways in and out: windows, doors that hold for a while, and furniture shoved against them ----------
// Every safe place has a flaw. A shut door buys a few seconds, a window lets them in slowly and loudly, and a dresser against the door only ever buys time.
// Hand-laid buildings only (HOUSES), never inside Warwick's wall. On the map a window is still a wall: WINS (core/setup.js) says which wall tiles can be crossed and BROKE which are open.
// Nothing here calls rng() or changes the map, so the county and old saves stay as they are.
const WIN_CFG={knock:2,every:.8,climb:1.7,mine:.8,raise:1.1,left:.35,cost:13,open:7};
// hits: what a sound door takes before it gives. Each time it has been beaten in it is good for fewer. every: seconds between blows, from each of them
const DOOR_CFG={hits:5,every:.85,loses:2,calm:4,cost:6,busy:16};
const winPass=w=>passZ(w.ix,w.iy)&&passZ(w.ox,w.oy);
// the dead may plan a walk through a window; nobody else does
const passD=(x,y)=>passZ(x,y)||WINS.size>0&&x>=0&&y>=0&&x<MW&&y<MH&&WINS.has(idx(x,y))&&winPass(WINS.get(idx(x,y)));
let PFZ=null;const BUSY=new Map();
function deadPath(z,x,y){PFZ=z;const p=findPath(z.x,z.y,x,y,passD);PFZ=null;return p}
const waySet=(z,i,t)=>{z.open=t;z.openTile=i;const b=BUSY.get(i);if(!b||b.t<=now||b.id===z.id)BUSY.set(i,{id:z.id,t:now+t+.6})};   // whoever got there first has it
// what it costs one of the dead to go this way: somebody already working on it makes the next one look for another way in
function wayCost(i){const b=BUSY.get(i),other=b&&b.t>now&&PFZ&&b.id!==PFZ.id?DOOR_CFG.busy:0,w=WINS.get(i);if(w)return(BROKE.has(i)?WIN_CFG.open:WIN_CFG.cost)+other;if(doorOpen[i])return 0;const B=BARS.get(i);return(B?B.mine?DOOR_CFG.cost+B.hp/8:45:DOOR_CFG.cost)+other}
// a straight line that only works because a window is open: you can see and shoot along it, but not walk
function holeBetween(x1,y1,x2,y2){if(!BROKE.size)return false;const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/8);for(let i=0;i<=n;i++)if(tAt((x1+(x2-x1)*i/n)/TS|0,(y1+(y2-y1)*i/n)/TS|0)===T.WALL)return true;return false}
// ---- doors
const doorNow=i=>{let d=DOORS.get(i);if(!d)DOORS.set(i,d={hp:DOOR_CFG.hits,max:DOOR_CFG.hits,at:-99});return d};
// one of the dead has reached a shut door. If it is after somebody it beats on it; if not, it leans there until the latch gives
function deadAtDoor(z,i){const d=doorNow(i),hot=z.state==='chase'||z.state==='investigate';if(!hot){waySet(z,i,DOOR_CFG.calm);z.lean=1;return}
  z.lean=0;const fresh=now-d.at>6;waySet(z,i,DOOR_CFG.every);if(fresh){d.at=now;atDoor(z)}}
function deadHitsDoor(z,i){const x=(i%MW)*TS+16,y=(i/MW|0)*TS+16,d=doorNow(i);if(z.lean){z.lean=0;doorOpen[i]=1;sfx('door',.6,x,y);return}
  d.at=now;d.hp-=z.kind==='brute'?2.5:z.crawler?.5:1;for(let k=0;k<4;k++)parts.push({x:x+R(-12,12),y:y-R(4,40),vx:R(-30,30),vy:R(-10,25),l:R(.2,.45),c:'#8a7658'});
  if(d.hp>0){sfx('bash',.85,x,y);floatAt(x,y-20,d.hp<=1?'splintering':'thud','#cfc6b4');if(d.hp<=1)capt('door','a door giving way',x);return}
  d.max=Math.max(1,d.max-DOOR_CFG.loses);d.hp=d.max;doorOpen[i]=1;sfx('bash',1,x,y);sfx('door',1,x,y);floatAt(x,y-20,'crack','#e6c870')}
function doorShut(i){const d=DOORS.get(i);if(!d)return;d.hp=d.max;if(d.max<DOOR_CFG.hits&&!(d.told>now)){d.told=now+60;msg(d.max<=1?'It shuts, but the latch is gone. It will not hold anybody.':'It shuts. The frame is split and it will not hold as long.')}}
// ---- windows
function winSmash(w,who){if(BROKE.has(w.i))return;BROKE.add(w.i);w.up=who==='up'?1:0;const x=w.x*TS+16,y=w.y*TS+16;if(w.up)return;sfx('glass',1,x,y);capt('glass','glass breaking',x);makeNoise(x,y,260,true);for(let k=0;k<12;k++)parts.push({x:x+R(-14,14),y:y-R(10,40),vx:R(-60,60),vy:R(-30,40),l:R(.25,.6),c:['#9fb0b4','#c8d4d2','#6d7f86'][k%3]})}
const winSide=(w,e)=>Math.hypot(e.x-w.ix*TS-16,e.y-w.iy*TS-16)<Math.hypot(e.x-w.ox*TS-16,e.y-w.oy*TS-16);   // true: inside
function winRun(w,e){const a=navPt(w.ix,w.iy),b={x:w.ox*TS+16,y:w.oy*TS+16},m={x:w.x*TS+16,y:w.y*TS+16};return winSide(w,e)?[a,m,b]:[b,m,a]}
function deadAtWindow(z,w){if(w.by&&w.by!==z&&w.by.climb&&w.by.climb.w===w)return;if(BROKE.has(w.i)){const [a,m,b]=winRun(w,z);z.climb={w,a:{x:z.x,y:z.y},m,b,t:0};w.by=z;z.path=[];z.open=0;BUSY.set(w.i,{id:z.id,t:now+WIN_CFG.climb});sfx('cloth',.8,m.x,m.y);return}
  waySet(z,w.i,WIN_CFG.every)}
function deadHitsWindow(z,w){const x=w.x*TS+16,y=w.y*TS+16;w.hp=(w.hp==null?WIN_CFG.knock:w.hp)-(z.kind==='brute'?2:1);if(w.hp>0){sfx('bash',.5,x,y);floatAt(x,y-20,'thud','#cfc6b4');return}w.hp=null;winSmash(w)}
// half way through and slow. Hurt it there and it goes back out the way it came
function deadClimb(z,dt){const c=z.climb;if(z.stun>.05||z.downT>0||z.kneelT>now||z.daze>0){z.climb=null;const at=c.t<.72?c.a:c.b;z.x=at.x;z.y=at.y;z.kneelT=0;if(!(z.downT>0))knockDown(z,1.5);return false}
  c.t=Math.min(1,c.t+dt/(WIN_CFG.climb*(z.kind==='runner'?.7:1)));const k=c.t<.5?c.t*2:(c.t-.5)*2,p=c.t<.5?c.a:c.m,q=c.t<.5?c.m:c.b,e=c.t<.5?1-(1-k)*(1-k):k*k;z.x=p.x+(q.x-p.x)*e;z.y=p.y+(q.y-p.y)*e;z.dir+=angDiff(Math.atan2(c.b.y-c.a.y,c.b.x-c.a.x),z.dir)*Math.min(1,dt*8);z.atk=0;z.lunge=null;
  if(c.t>=1){z.climb=null;c.w.by=null;z.repath=0;z.path=[];z.atkCd=Math.max(z.atkCd||0,.7);sfx('thud',.7,z.x,z.y)}return true}
// you: raise the sash, or step through where it is already open
function useWindow(w){const go=()=>{const [,m,b]=winRun(w,P);if(!passZ(b.x/TS|0,b.y/TS|0)){msg('Something is in the way on the other side.');return}P.climb={a:{x:P.x,y:P.y},m,b,t:0};P.action={kind:'climb',t:0,dur:WIN_CFG.mine,label:'Climbing through',done(){}};sfx('cloth',.7);makeNoise(P.x,P.y,P.crouch?40:80,false)};
  if(BROKE.has(w.i)){go();return}if(startAction('search',WIN_CFG.raise,'Raising the window',()=>{winSmash(w,'up');sfx('creak',.5);makeNoise(P.x,P.y,45,false);go()}))P.action.hold={x:P.x,y:P.y}}
function climbTick(dt){const c=P.climb;if(!c)return;if(P.dead){P.climb=null;return}c.t=Math.min(1,c.t+dt/WIN_CFG.mine);const h=c.t<.5,k=h?c.t*2:c.t*2-1,p=h?c.a:c.m,q=h?c.m:c.b;P.x=p.x+(q.x-p.x)*k;P.y=p.y+(q.y-p.y)*k;if(c.t>=1)P.climb=null}
// ---- furniture against a door. P.shoving: what is on the move right now
const SHOVE=new Set('Cupboard Icebox Table Bookcase Settee OvalTable Armchair WritingDesk Couch SteamerTrunk PackCrate OilBarrel Bench Sewing Hoosier Sideboard DiningTable NightStand Bureau Wardrobe GlassCase CafeTable Keg Workbench FeedBin SchoolDesk Cabinet Shelf Bookshelf Crate Trunk Dresser Washstand Desk Footlocker'.split(' ')),DRAGGED=[];
const baseArt=o=>(o.art||o.kind).replace(/(Back|East|West|Open)$/,''),pieceFoot=o=>FOOT[o.art]||FOOT[(o.art||o.kind).replace(/(Back|East|West)$/,'')];
const pieceWord=o=>({PackCrate:'packing crate',Cupboard:'cupboard',OvalTable:'table',DiningTable:'table',CafeTable:'table',Sewing:'sewing table',Hoosier:'kitchen cabinet',GlassCase:'glass case',OilBarrel:'oil barrel'})[baseArt(o)]||baseArt(o).replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase();
const houseOf=bi=>bi<0?null:HOUSES.find(H=>Object.values(H.at).some(a=>a[2]===bi))||null,pieceHp=o=>{const f=pieceFoot(o);return Math.round(clamp(20+f[0]*f[1]/14,35,110))};
// where it would have to stand. side is the side of the door it goes on
function pieceSpots(o,tile,side){const f=pieceFoot(o),dx=tile%MW,dy=tile/MW|0,hw=f[0]/2,d=f[1],L=[];for(const s of [0,6,-6,12,-12,18,-18])L.push(side==='S'?[dx*TS+16+s,(dy+1)*TS+d+2]:side==='N'?[dx*TS+16+s,dy*TS-2]:side==='E'?[(dx+1)*TS+hw+2,dy*TS+16+d/2+s]:[dx*TS-hw-2,dy*TS+16+d/2+s]);return L.map(([x,y])=>[x,y-12])}
function pieceFits(o,x,y,bi){const f=pieceFoot(o),x0=x-f[0]/2,x1=x+f[0]/2,y1=y+12,y0=y1-f[1],ox0=o.x-f[0]/2,oy1=o.y+12;
  for(let ty=y0/TS|0;ty<=((y1-.1)/TS|0);ty++)for(let tx=x0/TS|0;tx<=((x1-.1)/TS|0);tx++){if(map[idx(tx,ty)]!==T.FLOOR||bIdx[idx(tx,ty)]!==bi)return false;for(const b of BOXAT.get(idx(tx,ty))||[])if(!(Math.abs(b.x0-ox0)<.6&&Math.abs(b.y1-oy1)<.6)&&b.x0<x1&&b.x1>x0&&b.y0<y1&&b.y1>y0)return false}return true}
const pieceMove=(o,x,y)=>{o.x=x;o.y=y;o.tx=x/TS|0;o.ty=y/TS|0};
// the shut door you are at, and what in this room could go against it. Worked out a few times a second for the prompt
let SHOVE_AT=-9,SHOVE_IT=null;
function shoveOffer(){if(now-SHOVE_AT<.25&&now>=SHOVE_AT)return SHOVE_IT;SHOVE_AT=now;SHOVE_IT=null;const px=P.x/TS|0,py=P.y/TS|0,bi=bIdx[idx(px,py)];if(bi<0||P.climb||P.dead||homeHere())return null;const H=houseOf(bi);if(!H||H.nw==='held'||map[idx(px,py)]!==T.FLOOR)return null;
  let tile=-1,bd=46;for(let y=py-1;y<=py+1;y++)for(let x=px-1;x<=px+1;x++){const i=idx(x,y);if(map[i]!==T.DOOR||doorOpen[i]||BARS.has(i)||STEEL.has(i))continue;const d=Math.hypot(x*TS+16-P.x,y*TS+16-P.y);if(d<bd){bd=d;tile=i}}if(tile<0)return null;
  const side=barSide({tile}),L=[],see=o=>{if(!SHOVE.has(baseArt(o))||o.hidden||o.gone||Math.hypot(o.x-P.x,o.y-P.y)>210||bIdx[idx(o.tx,o.ty)]!==bi||BAR_ALL.some(b=>b.piece===o||b.drag&&b.drag.o===o&&b.hp>0)||!los(P.x,P.y,o.x,o.y))return;const s=pieceSpots(o,tile,side).filter(q=>pieceFits(o,q[0],q[1],bi));if(s.length)L.push([Math.hypot(o.x-P.x,o.y-P.y)-pieceHp(o)*.6,o,s])};
  nearConts(P.x-220,P.y-220,P.x+220,P.y+220,see);for(const o of decos)if(Math.abs(o.x-P.x)<210&&Math.abs(o.y-P.y)<210)see(o);if(!L.length)return null;L.sort((a,b)=>a[0]-b[0]);return SHOVE_IT={H,bi,tile,side,L,word:pieceWord(L[0][1])}}
// the doors of this house that can still be walked to from here. Nothing may be shoved where it would wall you in
const reachable=H=>H.doors.filter(([x,y])=>bIdx[idx(x,y)]===bIdx[idx(P.x/TS|0,P.y/TS|0)]&&findPath(P.x,P.y,x*TS+16,y*TS+16)).length;
function shoveDoor(){const S=shoveOffer();if(!S||P.action||P.atk||P.dodge||P.grabs.length||P.climb)return false;const was=reachable(S.H);
  for(const [,o,spots] of S.L.slice(0,4))for(const [x,y] of spots.slice(0,3)){const h={x:o.x,y:o.y,art:o.art};pieceMove(o,x,y);rebuildSolid(S.H);const px=P.x,py=P.y;for(let k=0;k<6;k++)resolve(P,false);const ok=reachable(S.H)>=was;P.x=px;P.y=py;   /* counted from where it would push you to */
    pieceMove(o,h.x,h.y);rebuildSolid(S.H);if(!ok)continue;
    const hp=pieceHp(o),dur=.7+hp/60+Math.hypot(x-o.x,y-o.y)/200,act={o,h,x,y,S,hp};SHOVE_AT=-9;
    if(!startAction('search',dur,`Shoving the ${pieceWord(o)}`,()=>{P.shoving=null;shoveDone(act)}))return true;act.a=P.action;P.action.hold={x:P.x,y:P.y};P.shoving=act;sfx('thunk',.5,o.x,o.y);makeNoise(P.x,P.y,120,false);return true}
  msg('Nothing in here will go against it without shutting you in.');return true}
function dragOf(o){let d=DRAGGED.find(d=>d.o===o);if(!d)DRAGGED.push(d={o,x:o.x,y:o.y,tx:o.tx,ty:o.ty,art:o.art});return d}
function shoveDone({o,h,x,y,S,hp}){pieceMove(o,h.x,h.y);const d=dragOf(o);wedge(S.H,d,S.tile,S.side,x,y,hp,[P.x,P.y]);sfx('thunk',.9,x,y);makeNoise(x,y,110,false);msg(`The ${pieceWord(o)} is against the door. It will not hold for good.`)}
function wedge(H,d,tile,side,x,y,hp,stand){const o=d.o;pieceMove(o,x,y);if(side==='N'&&PIECES[baseArt(o)+'Back'])o.art=baseArt(o)+'Back';const b=addBar(tile,'wedge',side,{H,mine:1,drag:d,stand});b.max=hp;b.hp=hp;rebuildSolid(H);return b}
// it has given, or you have pulled it clear: the piece ends up out of the way, and never where it would close the room
function wedgeGives(b){const i=BAR_ALL.indexOf(b);if(i>=0)BAR_ALL.splice(i,1);const {o}=b.drag,bi=bIdx[idx(o.tx,o.ty)],x=o.x,y=o.y,f=pieceFoot(o),V={S:[0,1],N:[0,-1],E:[1,0],W:[-1,0]}[b.side],dx=(b.tile%MW)*TS+16,dy=(b.tile/MW|0)*TS+16,q=V[0]?f[1]/2+34:f[0]/2+34;
  const to=V[0]?[[x,dy+q+f[1]/2-12],[x,dy-q+f[1]/2-12]]:[[dx+q,y],[dx-q,y]];for(const k of [44,64])to.push([x+V[0]*k,y+V[1]*k]);to.push([b.drag.x,b.drag.y]);
  for(let k=0;k<to.length;k++){const [X,Y]=to[k],home=k===to.length-1;if(!home&&!pieceFits(o,X,Y,bi))continue;const ox=o.x,oy=o.y;pieceMove(o,X,Y);rebuildSolid(b.H);if(home||findPath(dx+V[0]*TS,dy+V[1]*TS,b.stand[0],b.stand[1])&&passZ((dx+V[0]*TS)/TS|0,(dy+V[1]*TS)/TS|0))break;pieceMove(o,ox,oy);rebuildSolid(b.H)}
  if(b.drag.x===o.x&&b.drag.y===o.y)o.art=b.drag.art}
function shoveTick(){const s=P.shoving;if(!s)return;if(P.action!==s.a){P.shoving=null;pieceMove(s.o,s.h.x,s.h.y);return}const k=clamp(s.a.t/s.a.dur,0,1),e=k*k*(3-2*k);s.o.x=s.h.x+(s.x-s.h.x)*e;s.o.y=s.h.y+(s.y-s.h.y)*e;if(now>(s.snd||0)){s.snd=now+.45;sfx('thunk',.35,s.o.x,s.o.y)}}
// ---- saving
function saveWays(){return{w:[...BROKE].map(i=>[i,WINS.get(i)&&WINS.get(i).up?1:0]),d:[...DOORS].filter(([,d])=>d.max<DOOR_CFG.hits).map(([i,d])=>[i,d.max]),f:DRAGGED.map(d=>{const c=containers.indexOf(d.o),s=P.shoving&&P.shoving.o===d.o?P.shoving.h:d.o,b=BAR_ALL.find(b=>b.drag===d);return[c>=0?0:1,c>=0?c:decos.indexOf(d.o),Math.round(s.x),Math.round(s.y),b?[b.tile,b.side,b.max,b.stand.map(Math.round)]:0]})}}
function loadWays(s){P.climb=null;P.shoving=null;SHOVE_AT=-9;BROKE.clear();DOORS.clear();BUSY.clear();for(const w of WINS.values()){w.hp=null;w.by=null;w.up=0}
  for(const d of DRAGGED){Object.assign(d.o,{x:d.x,y:d.y,tx:d.tx,ty:d.ty,art:d.art})}DRAGGED.length=0;for(let i=BAR_ALL.length-1;i>=0;i--)if(BAR_ALL[i].mine){barOff(BAR_ALL[i]);BAR_ALL.splice(i,1)}
  if(!s)return;for(const [i,up] of s.w||[])if(WINS.has(i)){BROKE.add(i);WINS.get(i).up=up}for(const [i,m] of s.d||[])DOORS.set(i,{hp:m,max:m,at:-99});
  for(const [k,n,x,y,b] of s.f||[]){const o=(k?decos:containers)[n];if(!o||!pieceFoot(o)||map[idx(x/TS|0,y/TS|0)]!==T.FLOOR)continue;const H=houseOf(bIdx[idx(o.tx,o.ty)]);if(!H)continue;const d=dragOf(o);if(b&&map[b[0]]===T.DOOR)wedge(H,d,b[0],b[1],x,y,b[2],b[3]);else pieceMove(o,x,y)}}
// ---- which windows there are: every one that is painted with glass in it on the ground floor. Boarded ones stay shut, and so does any room something was shut up in
for(const H of HOUSES){if(H.nw==='held'||H.b.spec&&H.b.spec.kept)continue;const g=H.at.ground,pl=H.plan.ground,shut=new Set();for(const d of H.bars||[]){if(d.keep&&(d.keep.f||d.f)==='ground'){const r=pl[d.keep.at[1]];if(r)shut.add(r[d.keep.at[0]])}if(d.prize&&d.prize[0]==='in'&&d.f==='ground')shut.add(d.prize[1])}
  const add=(x,y,ix,iy,b,o)=>{const i=idx(x,y),ox=x*2-ix,oy=y*2-iy;if(map[i]!==T.WALL||map[idx(ix,iy)]!==T.FLOOR||bIdx[idx(ox,oy)]>=0||WINS.has(i)||shut.has((pl[iy-g[1]]||'')[ix-g[0]]))return;const w={i,x,y,ix,iy,ox,oy,ax:ix===x?'y':'x',b,hp:null,by:null,up:0,...o};WINS.set(i,w);(b.wins||(b.wins=[])).push(w)};
  for(const b of [H.b,H.b.wingB])if(b)for(const [x,w,y,h,k] of glassOf(b)){if(k==='bars'||k==='light')continue;const c=x+w/2,tx=b.x+Math.floor(c/TS),ty=b.y+b.h-1;add(tx,ty,tx,ty-1,b,{cx:c,ww:w,wy:y,wh:h})}
  for(const R0 of H.art||[]){if(R0.f!=='ground')continue;for(const [V,x,s] of [[R0.winW,R0.x-1,1],[R0.winE,R0.x+R0.w,-1]])for(const v of V||[]){const y=Math.floor(R0.y+v+.3);add(x,y,x+s,y,H.b,{})}}}
