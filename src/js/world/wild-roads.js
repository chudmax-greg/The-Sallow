// ---------- what fifty years without anybody did to the roads ----------
// Roads that join places where people still live are kept open by the wagons that use them. Nobody keeps any of the others, and the grass has most of them back.
// LIVING_ROADS is worked out from the places themselves: add a living place here and its road opens by itself. A road through a dead town stays open if somebody's route goes through it.
// WILD says how far gone each road square is, 0 (used) to 255. It is paint, grass and brush: the map underneath is the same, so saves are too.
const WILD=new Uint8Array(MW*MH_W),WILD_CFG={full:15,quiet:.42,gate:26},LIVING_ROADS=[];
// 8-way distance to the nearest marked square, up to 255
function farFrom(mark,x0,y0,x1,y1){const w=x1-x0+1,h=y1-y0+1,d=new Uint8Array(w*h).fill(255);for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(mark(idx(x+x0,y+y0)))d[y*w+x]=0;
  const go=(k,n)=>{if(d[n]+1<d[k])d[k]=d[n]+1};for(let y=0;y<h;y++)for(let x=0;x<w;x++){const k=y*w+x;if(x)go(k,k-1);if(y){go(k,k-w);if(x)go(k,k-w-1);if(x<w-1)go(k,k-w+1)}}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const k=y*w+x;if(x<w-1)go(k,k+1);if(y<h-1){go(k,k+w);if(x<w-1)go(k,k+w+1);if(x)go(k,k+w-1)}}
  return(x,y)=>x<x0||y<y0||x>x1||y>y1?255:d[(y-y0)*w+x-x0]}
const isRoadT=k=>map[k]===T.ROAD||map[k]===T.DIRT||map[k]===T.CAR||map[k]===T.BRIDGE||COB[k]>0;
// the part of the county you can reach
const OPEN_BOX=(()=>{let a=MW,b=MH_W,c=0,d=0;for(let y=0;y<MH_W;y+=4)for(let x=0;x<MW;x+=4)if(OPEN_T[idx(x,y)]){a=Math.min(a,x);b=Math.min(b,y);c=Math.max(c,x);d=Math.max(d,y)}return[Math.max(0,a-4),Math.max(0,b-4),Math.min(MW-1,c+4),Math.min(MH_W-1,d+4)]})();
// where people live: the waystations and farms, Vell, and the held side of Warwick
const LIVED=[...DISTRICTS.filter(d=>(d.way||d.name==='Vell')&&openDist(d)).map(d=>({n:d.name,x0:d.x0-4,y0:d.y0-4,x1:d.x1+4,y1:d.y1+4})),{n:'Warwick',x0:TOWN.x0-8,y0:TOWN.y0-8,x1:TOWN.x1+1,y1:TOWN.y1+8}];
const livedAt=(x,y)=>LIVED.some(d=>x>=d.x0&&x<=d.x1&&y>=d.y0&&y<=d.y1);
(()=>{const [X0,Y0,X1,Y1]=OPEN_BOX,start=(()=>{const a=NW.road.x/TS|0,b=NW.road.y/TS|0;for(let r=0;r<12;r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++)if(isRoadT(idx(a+i,b+j)))return idx(a+i,b+j)})();
  /* walk every road out of Warwick, then follow it back from each living place */
  const from=new Int32Array(MW*MH_W).fill(-1),Q=[start];from[start]=start;for(let q=0;q<Q.length;q++){const k=Q[q];for(const d of [1,-1,MW,-MW,MW+1,MW-1,-MW+1,-MW-1,2,-2,2*MW,-2*MW]){const n=k+d;if(n>0&&n<from.length&&from[n]<0&&OPEN_T[n]&&isRoadT(n)){from[n]=k;Q.push(n)}}}
  const busy=new Uint8Array(MW*MH_W);for(const d of LIVED){if(d.n==='Warwick')continue;const cx=(d.x0+d.x1)/2,cy=(d.y0+d.y1)/2;let b=-1,bd=1e9;for(let y=d.y0-12;y<=d.y1+12;y++)for(let x=d.x0-12;x<=d.x1+12;x++){const k=idx(x,y);if(from[k]<0)continue;const q=Math.hypot(x-cx,y-cy);if(q<bd){bd=q;b=k}}
    let n=0;const lvl=d.n==='Northfork'?1:2;if(b>=0)for(let k=b;k!==start;k=from[k]){busy[k]=Math.max(busy[k],lvl);n++}LIVING_ROADS.push([d.n,n])}
  /* the farms trade with each other as well, not only with Warwick */
  for(const [a,b] of [['Ames Farm','Doyle Farm']]){const A=LIVED.find(d=>d.n===a),B=LIVED.find(d=>d.n===b);if(!A||!B)continue;const hit=D=>{for(let y=D.y0-12;y<=D.y1+12;y++)for(let x=D.x0-12;x<=D.x1+12;x++)if(busy[idx(x,y)])return idx(x,y);return -1},p=hit(A),q=hit(B);if(p<0||q<0)continue;
    const F=new Map([[p,p]]),L=[p];for(let i=0;i<L.length&&!F.has(q);i++)for(const d of [1,-1,MW,-MW,MW+1,MW-1,-MW+1,-MW-1]){const n=L[i]+d;if(!F.has(n)&&OPEN_T[n]&&isRoadT(n)){F.set(n,L[i]);L.push(n)}}
    if(F.has(q))for(let k=q;k!==p;k=F.get(k))busy[k]=2}
  const near2=farFrom(k=>busy[k]===2,X0,Y0,X1,Y1),near1=farFrom(k=>busy[k]===1,X0,Y0,X1,Y1);
  for(let y=Y0;y<=Y1;y++)for(let x=X0;x<=X1;x++){const k=idx(x,y);if(!OPEN_T[k]||bIdx[k]>=0||!isRoadT(k)&&map[k]!==T.FIELD||livedAt(x,y))continue;
    let w=clamp((near2(x,y)-3)/WILD_CFG.full,0,1);const q=near1(x,y);if(q<255)w=Math.min(w,WILD_CFG.quiet+clamp((q-3)/WILD_CFG.full,0,1)*(1-WILD_CFG.quiet));
    /* the watch keeps the ground outside the east gate down so they can see over it */
    if(y>TOWN.y0-4&&x>TOWN.x1)w=Math.min(w,clamp((x-TOWN.x1)/WILD_CFG.gate,0,1)**2);
    WILD[k]=w*255|0}})();
// ---- brambles over the dead roads (you push through them) and young trees up through the streets of Hollow Creek (you don't)
const WILD_THINGS=[];
(()=>{const [X0,Y0,X1,Y1]=OPEN_BOX,free=k=>bIdx[k]<0&&!CLUT[k]&&WILD[k]>0;
  for(let y=Y0;y<Y1;y++)for(let x=X0;x<X1;x++){const k=idx(x,y),w=WILD[k];if(!w||map[k]===T.BRIDGE||!free(k)||!free(k+1)||map[k]===T.CAR)continue;if(hh(x>>3,y>>2,621)<.42)continue;if(hh(x,y,622)<.045*(w/255)**2)WILD_THINGS.push({x,y,w:2,d:1,kind:'briar',v:hh(x,y,623)})}
  const doors=HOUSES.filter(H=>H.town===1).flatMap(H=>H.doors),solid=k=>CLUT[k]||bIdx[k]>=0||[T.CAR,T.STRUCT,T.FENCE,T.TREE].includes(map[k]);
  for(let y=1418;y<1512;y++)for(let x=138;x<336;x++){const k=idx(x,y);if(hh(x,y,624)>.011||bIdx[k]>=0||solid(k)||![T.GROUND,T.ROAD,T.DIRT].includes(map[k])||doors.some(([a,b])=>Math.abs(a-x)<4&&Math.abs(b-y)<5))continue;let ok=true;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(solid(idx(x+i,y+j)))ok=false;if(!ok)continue;CLUT[k]=2;FURNT[k]|=2;WILD_THINGS.push({x,y,w:1,d:1,kind:'sapling',v:hh(x,y,625)})}})();
const nearWild=makeNear(WILD_THINGS,s=>s.x*TS,s=>s.y*TS);
