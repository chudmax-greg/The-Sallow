// ---------- the road out of Warwick, bent ----------
// The highway from the north gate to Hollow Creek used to be ruled straight, so everything on it was in plain sight. Here it swings round old ground, and what is inside each swing blocks the view.
// The old line through every bend is left as rough ground: walking straight on is shorter, and you cannot see through it.
// BENDS: [first x, last x, how many rows it swings (minus is north)]. Keep them clear of farm fences and of the gate. Runs after the towns are laid out and calls nothing that would move the rest of the county.
const BENDS=[[525,574,-9],[483,524,8],[409,444,-7],[388,408,7]],ROAD_Y=HWY[HWY.length-1],ROAD_WEST=346,ROAD_EAST=586;
// top row of the road at this x
function roadRow(x){for(const [a,b,k] of BENDS)if(x>=a&&x<=b){const e=Math.min((b-a)*.38,16),t=clamp(Math.min(x-a,b-x)/e,0,1);return Math.round(ROAD_Y+k*t*t*(3-2*t))}return ROAD_Y}
const inBend=(x,y)=>{if(!BENDS.some(b=>x>=b[0]&&x<=b[1]))return false;const r=roadRow(x);return r<ROAD_Y?y>r+3&&y<=ROAD_Y+4:y<r-1&&y>=ROAD_Y-3};
(()=>{const soft=k=>bIdx[k]<0&&[T.GROUND,T.DIRT,T.TREE].includes(map[k]);
  for(const [a,b] of BENDS)for(let x=a;x<=b;x++)for(let y=ROAD_Y;y<ROAD_Y+3;y++)if(map[idx(x,y)]===T.DIRT)map[idx(x,y)]=T.GROUND;
  /* the county's road painter still has the old straight line down: take it up where the road swings */
  for(const [a,b] of BENDS)for(let x=a;x<=b;x++)for(let y=ROAD_Y-6;y<=ROAD_Y+9;y++){if(x>a+1&&x<b-1)ROADT[idx(x,y)]=0;if(x>a+1&&x<b)ROAD_D[y*CORNW+x]=999}
  for(const [a,b] of BENDS)for(let x=a-1;x<=b+1;x++){const r=roadRow(x),q=roadRow(x-1),y0=Math.min(r,q),y1=Math.max(r,q)+2;for(let y=y0-1;y<=y1+1;y++){const k=idx(x,y);if(!soft(k))continue;if(y>=y0&&y<=y1)map[k]=T.DIRT;else if(map[k]===T.TREE)map[k]=T.GROUND}}
  /* and put the new one down the same way, so the ruts follow the swing */
  for(const [a,b,h] of BENDS){const e=Math.min((b-a)*.38,16),L=[];for(let x=a-1;x<=b+1;x+=.5){const t=clamp(Math.min(x-a,b-x)/e,0,1);L.push([x,ROAD_Y+1+h*t*t*(3-2*t)])}markRoad(L);for(let x=a;x<=b;x++)for(let y=ROAD_Y-12;y<ROAD_Y+14;y++)if(map[idx(x,y)]===T.DIRT&&Math.abs(y-roadRow(x)-1)<6)ROADT[idx(x,y)]=1}
  // two empty places on the old line. The road goes round them now, past the front door
  const E=[placeBuilding('cabin',498,1481,{seed:611,life:'poor',roofC:'shake',wear:3}),placeBuilding('lumber',392,1480,{seed:612,wear:3,paint:'#6b5d4c',trim:'#8b8370',roofC:'tin'})];
  const by=(x,y,m)=>E.some(e=>{const b=e.b;return x>=b.x-m&&x<b.x+b.w+m&&y>=b.y-m-2&&y<b.y+b.h+m+3});
  // hedgerow gone wild inside each bend, thick enough to hide a man, with gaps to push through
  for(let x=ROAD_WEST;x<=ROAD_EAST;x++)for(let y=ROAD_Y-14;y<=ROAD_Y+13;y++){const k=idx(x,y);if(map[k]!==T.GROUND||bIdx[k]>=0||by(x,y,1))continue;let dirt=false;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if(map[idx(x+i,y+j)]===T.DIRT)dirt=true;if(dirt)continue;
    const r=roadRow(x),row=inBend(x,y),edge=Math.min(Math.abs(y-r),Math.abs(y-r-2));
    // in the bends: two broken lines of trees. Elsewhere: a stand here and there close to the road
    const clump=hh(x>>3,y>>2,611),odds=row?(edge<=3?.36:.13):edge<=5&&clump>.66?.24:0;
    if(odds&&hh(x,y,612)<odds&&!(y>=1493&&SETTLEMENTS_NEAR(x,y)))map[k]=T.TREE}})();
// anything that walks by road takes the bends too, not the old line through the trees
for(const n of ROADNET){const b=BENDS.find(b=>n.x>=b[0]&&n.x<=b[1]);if(b&&Math.abs(n.y-ROAD_Y-1)<2)n.y=roadRow(Math.round(n.x))+1}
// the two farms people live on: their yards stay open
function SETTLEMENTS_NEAR(x,y){return DISTRICTS.some(d=>d.way&&x>=d.x0-3&&x<=d.x1+3&&y>=d.y0-3&&y<=d.y1+3)}
