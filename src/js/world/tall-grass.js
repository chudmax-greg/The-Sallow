// ---------- tall grass, and the paths through it ----------
// Waist-high grass on open land nobody works. Whatever walks through it presses it flat, and it stands up again over about a day.
// So a path is always there because something went that way: you, the living, or the dead. Do not draw one for show.
// The dead who were already somewhere when you came get the path they came in on (cameIn), and it ends where they are.
// Grass is kept in 16 px squares, stamped with the hour it was last walked on. GRASS_AREA is where it grows: all of the county you can reach.
// It stays back from places people live and from the roads between them (world/wild-roads.js), and nowhere else.
const GRASS_AREA=OPEN_BOX,TG_CFG={cover:.485,flat:11,low:19,bent:27};   // hours: flat until, then low, then bent, then as before
const TALL=new Uint8Array(MW*MH_W);
(()=>{const [X0,Y0,X1,Y1]=GRASS_AREA,far=m=>farFrom(m,X0,Y0,X1,Y1),dRoad=far(k=>isRoadT(k)&&WILD[k]<90&&bIdx[k]<0),dDoor=far(k=>map[k]===T.DOOR),dWall=far(k=>map[k]===T.PAL),dHome=far(k=>bIdx[k]>=0);
  const v=(x,y,c,k)=>{const fx=x/c,fy=y/c,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,s=t=>t*t*(3-2*t),a=hh(ix,iy,k),b=hh(ix+1,iy,k),d=hh(ix,iy+1,k),e=hh(ix+1,iy+1,k);return (a+(b-a)*s(tx))*(1-s(ty))+(d+(e-d)*s(tx))*s(ty)};
  for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const k=idx(x,y),t=map[k],w=WILD[k];if(!OPEN_T[k]||bIdx[k]>=0||CLUT[k]||t!==T.GROUND&&(w<90||t===T.CAR||t===T.BRIDGE))continue;
    if(dDoor(x,y)<=2||dWall(x,y)<=2||livedAt(x,y)||y>TOWN.y0-4&&x>TOWN.x1&&x<TOWN.x1+WILD_CFG.gate&&y<TOWN.y1+8)continue;
    if(w){/* on a dead road: in islands, so there is still a way through. The road the player learns on stays readable */
      if(v(x,y,7,73)*.6+v(x,y,3,74)*.4<(x>=ROAD_WEST&&x<=ROAD_EAST&&y>1440?.7:.66-.14*w/255))continue}
    else{const rd=dRoad(x,y);if(rd<=1)continue;const n=v(x,y,17,71)*.62+v(x,y,6,72)*.38+(rd<8?-.03:0)+(dHome(x,y)<9?.05:0);if(n<TG_CFG.cover-(x>=ROAD_WEST&&x<=ROAD_EAST&&inBend(x,y)?.2:0))continue}
    TALL[k]=31}
  /* ragged edges: bits 1 to 4 say which quarters of the tile really have grass in them */
  const G=TALL.slice();for(let y=Y0+1;y<Y1;y++)for(let x=X0+1;x<X1;x++){const k=idx(x,y);if(!G[k])continue;let m=31;for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=!G[k+(i?1:-1)],b=!G[k+(j?MW:-MW)];if((a||b)&&hh(x*2+i,y*2+j,77)<(a&&b?.85:.48))m&=~(2<<(j*2+i))}TALL[k]=m}})();
const TGB=new Map(),tgKey=(cx,cy)=>(cy>>6)*4096+(cx>>6),tgI=(cx,cy)=>(cy&63)*64+(cx&63),isTall=(x,y)=>x>=0&&y>=0&&x<MW*TS&&y<MH_W*TS&&TALL[idx(x/TS|0,y/TS|0)]===1;
function tgStamp(cx,cy,hr,d){if(!TALL[idx(cx>>1,cy>>1)])return;const k=tgKey(cx,cy);let b=TGB.get(k);if(!b)TGB.set(k,b={t:new Float32Array(4096),d:new Uint8Array(4096)});const i=tgI(cx,cy);if(hr>=b.t[i]){b.t[i]=hr;b.d[i]=d}}
// press down everything under a body of this half-width
function trample(x,y,a,r=11,hr=worldHr()){if(x<0||y<0||y>=MH_W*TS)return;const d=((Math.round(a/(Math.PI/4))%4)+4)%4,q=r+5;for(let cy=(y-q)>>4;cy<=(y+q)>>4;cy++)for(let cx=(x-q)>>4;cx<=(x+q)>>4;cx++)if(Math.hypot(cx*16+8-x,cy*16+8-y)<q)tgStamp(cx,cy,hr,d)}
// 0 flat, 1 low, 2 bent, 3 standing. -1 where none grows
let tgNow=0;
function tgHeight(cx,cy){if(!(TALL[idx(cx>>1,cy>>1)]&2<<((cy&1)*2+(cx&1))))return -1;const b=TGB.get(tgKey(cx,cy));if(!b)return 3;const t=b.t[tgI(cx,cy)];if(!t)return 3;const a=tgNow-t;return a<TG_CFG.flat?0:a<TG_CFG.low?1:a<TG_CFG.bent?2:3}
// ---- everybody who walks leaves one
const tgAt=new WeakMap();let tgT=0;
function tgWalk(o,r){const q=tgAt.get(o);if(!q){tgAt.set(o,{x:o.x,y:o.y});return}const dx=o.x-q.x,dy=o.y-q.y,d=Math.hypot(dx,dy);if(d<5)return;if(d<140&&(isTall(o.x,o.y)||isTall(q.x,q.y))){const a=Math.atan2(dy,dx),n=Math.ceil(d/9);for(let i=1;i<=n;i++)trample(q.x+dx*i/n,q.y+dy*i/n,a,r)}q.x=o.x;q.y=o.y}
function updGrass(dt){tgT-=dt;if(tgT>0)return;tgT=.12;if(!P.lvl)tgWalk(P,P.crouch?13:11);grassLiving();const [X0,Y0,X1,Y1]=GRASS_AREA,inA=o=>o.x>X0*TS&&o.x<X1*TS&&o.y>Y0*TS&&o.y<Y1*TS;
  for(const z of Z)if(inA(z))if(z.dormant){if(!z.lain){z.lain=1;trample(z.x-9,z.y-4,0,13);trample(z.x+9,z.y-4,0,13)}}else tgWalk(z,11);
  for(const L of [G,HUNTERS,OUTLAWS,VAGRANTS,ARRIVE.list])for(const o of L)if(!o.dead&&inA(o))tgWalk(o,10)}
// ---- how the dead got to where you find them: worked out backwards from where they stand. They wander, turn round, and wander on
function cameIn(x,y,hrs=R(0,5),len){const go=(px,py)=>{const tx=px/TS|0,ty=py/TS|0;return tx>0&&ty>0&&tx<MW-1&&ty<MH_W-1&&passZ(tx,ty)&&bIdx[idx(tx,ty)]<0};
  let a=Math.random()*6.283,turn=0,hr=worldHr()-hrs;const n=len||R(70,150);for(let i=0;i<n;i++){turn=clamp(turn+(Math.random()-.5)*.24,-.32,.32);a+=turn+(Math.random()-.5)*.25;let k=0;while(k<8&&!go(x+Math.cos(a)*14,y+Math.sin(a)*14)){a+=.8;turn=0;k++}if(k===8)return;x+=Math.cos(a)*10;y+=Math.sin(a)*10;hr-=.012;trample(x,y,a,11,hr)}}
// square by square: come back within the day and it is the same one at the end of the same path
const tgEnds=new Map();
function grassCame(z,g){const x=z.x/TS|0,y=z.y/TS|0,[X0,Y0,X1,Y1]=GRASS_AREA;if(x<X0||x>X1||y<Y0||y>Y1)return;const hr=worldHr(),L=(tgEnds.get(z.cell)||[]).filter(e=>hr-e.hr<20),free=L.find(e=>!e.used&&Math.hypot(e.x-g.x,e.y-g.y)>470);
  if(free){free.used=1;z.x=z.sx=z.lx=free.x;z.y=z.sy=z.ly=free.y}else{cameIn(z.x,z.y);L.push({x:z.x,y:z.y,hr,used:1})}tgEnds.set(z.cell,L)}
const grassRest=ci=>{for(const e of tgEnds.get(ci)||[])e.used=0};
// in a hand-laid town: a way in through the yard to the door they went in by. Some are old enough to have nearly gone
function grassPost(p){const hr=worldHr();if(hr-(p.trk==null?-99:p.trk)<20)return;p.trk=hr;if(!p.H)return;const D=outDoors(p.H).filter(([x,y])=>y<MH_W);if(!D.length)return;const [x,y]=pick(D),s=[[0,1],[0,-1],[1,0],[-1,0]].find(([i,j])=>bIdx[idx(x+i,y+j)]<0);if(s)cameIn((x+s[0]*1.2)*TS+16,(y+s[1]*1.2)*TS+16,R(0,24),R(90,170))}
// ---- the living who are off the road somewhere (a stranger with a camp, somebody lost) went there from the road, by the straightest way
function livingWay(x,y,hr){const tx=x/TS|0,ty=y/TS|0;let r0=null;for(let r=1;r<46&&!r0;r++)for(let i=-r;i<=r&&!r0;i++)for(const [a,b] of [[i,-r],[i,r],[-r,i],[r,i]]){const X=tx+a,Y=ty+b;if(X<0||Y<0||X>=MW||Y>=MH_W)continue;const t=map[idx(X,Y)];if(t===T.DIRT||t===T.ROAD){r0=[X,Y];break}}
  if(!r0)return;const w=findPath(r0[0]*TS+16,r0[1]*TS+16,x,y,(a,b)=>passZ(a,b)&&bIdx[idx(a,b)]<0,20000);if(!w)return;let q={x:r0[0]*TS+16,y:r0[1]*TS+16};for(let k=2;k<w.length+3;k+=4){const p=w[Math.min(k,w.length-1)],d=Math.hypot(p.x-q.x,p.y-q.y),a=Math.atan2(p.y-q.y,p.x-q.x);for(let i=0;i<=d;i+=9)trample(q.x+(p.x-q.x)*i/Math.max(1,d),q.y+(p.y-q.y)*i/Math.max(1,d),a,9,hr);q=p}}
const wayDone=new WeakSet();
function grassLiving(){const [X0,Y0,X1,Y1]=GRASS_AREA;for(const L of [HAP,LOST])for(const o of L){if(wayDone.has(o)||o.tr||!(o.x>X0*TS&&o.x<X1*TS&&o.y>Y0*TS&&o.y<Y1*TS)||Math.hypot(o.x-P.x,o.y-P.y)>2000)continue;wayDone.add(o);livingWay(o.x,o.y,worldHr()-R(0,3))}}
// ---- saving: only what has not grown back, newest first
function saveGrass(){const hr=worldHr(),L=[];for(const [k,b] of TGB)for(let i=0;i<4096;i++)if(b.t[i]&&hr-b.t[i]<TG_CFG.bent)L.push([k,i,b.t[i],b.d[i]]);L.sort((a,b)=>b[2]-a[2]);const o={};for(const [k,i,t,d] of L.slice(0,9000))(o[k]||(o[k]=[])).push((i*4+d).toString(36)+'.'+Math.round((hr-t)*2).toString(36));for(const k in o)o[k]=o[k].join(' ');return{hr:Math.round(hr*100)/100,o}}
function loadGrass(s){TGB.clear();tgEnds.clear();for(const p of TOWN_DEAD.values())p.trk=null;if(!s||!s.o)return;for(const k in s.o){const b={t:new Float32Array(4096),d:new Uint8Array(4096)};for(const q of s.o[k].split(' ')){const [a,h]=q.split('.'),v=parseInt(a,36);b.t[v>>2]=s.hr-parseInt(h,36)/2;b.d[v>>2]=v&3}TGB.set(+k,b)}for(const p of TOWN_DEAD.values())p.trk=s.hr}
