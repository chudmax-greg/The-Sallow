// ---------- the dead move about ----------
// Nothing in the county appears because you are standing there. The ledger in county-dead.js is a real count: cellPop is how many a square holds when nobody has touched it, cellKill how many it is short (below zero: more than its share).
// Every town hour a few cross from full squares into emptier ones, by the roads first. When a square near you is part of it, a real one walks in from out of sight, or walks off.
// New ones only come out of the big towns (CITY). A place far from them stays quiet longer.
const MIG={rate:.012,road:3,city:.03,loud:.05,loudMax:.3,town:.006};
const CITY=new Uint8Array(CCW*CCH),ROADC=new Uint8Array(CCW*CCH),TOWNC=[];
for(let i=0;i<CITY.length;i++){const x0=i%CCW*CELL,y0=(i/CCW|0)*CELL,x=x0+CELL/2,y=y0+CELL/2;CITY[i]=DISTRICTS.some(d=>d.tier>=2&&!d.noMap&&x>=d.x0&&x<=d.x1&&y>=d.y0&&y<=d.y1)?1:0;ROADC[i]=ROADNET.some(n=>n.x>=x0&&n.x<x0+CELL&&n.y>=y0&&n.y<y0+CELL)?1:0;if(postTown(x,y)){TOWNC.push(i);const L=laidAt(x,y);(L.cells=L.cells||[]).push(i)}}
// ring: the squares round it that others can walk in from. Not through Warwick's wall
for(const L of LAID){L.ring=[];for(const c of L.cells)for(const d of [1,-1,CCW,-CCW]){const n=c+d,x=(n%CCW+.5)*CELL,y=((n/CCW|0)+.5)*CELL;if(n>=0&&n<CITY.length&&!TOWNC.includes(n)&&!L.ring.includes(n)&&!(x>=TOWN.x0&&x<=TOWN.x1&&y>=TOWN.y0&&y<=TOWN.y1))L.ring.push(n)}}
// which side of the water a square is on (early-access.js). The dead do not swim: none cross between sides
const CSIDE=new Uint8Array(CCW*CCH);for(let i=0;i<CSIDE.length;i++){const x0=i%CCW*CELL,y0=(i/CCW|0)*CELL;let o=0,n=0;for(let j=1;j<CELL;j+=3)for(let k=1;k<CELL;k+=3){const x=x0+k,y=y0+j;if(x>=MW||y>=MH_W)continue;n++;if(openAt(x,y))o++}CSIDE[i]=n&&o*2>=n?1:0}
const cellHas=ci=>Math.max(0,cellPop(ci)-cellKill[ci]),cellFull=ci=>cellPop(ci)>0?cellHas(ci)/cellPop(ci):0;
const cellMid=ci=>({x:(ci%CCW+.5)*CELL*TS,y:((ci/CCW|0)+.5)*CELL*TS});
function cellTile(ci,g,min){const x0=ci%CCW*CELL,y0=(ci/CCW|0)*CELL;for(let t=0;t<80;t++){const x=x0+(Math.random()*CELL|0),y=y0+(Math.random()*CELL|0);if(zSpotOk(x,y)&&bIdx[idx(x,y)]<0&&(!g||Math.hypot(x*TS-g.x,y*TS-g.y)>=min))return{x:x*TS+16,y:y*TS+16}}return null}
const calmOne=ci=>Z.find(z=>z.cell===ci&&!z.dormant&&z.state==='wander'&&!z.trek&&!z.grabbing&&bIdx[idx(z.x/TS|0,z.y/TS|0)]<0);
// one crosses from a to b
function crossOver(a,b,g){const real=cellOn[a]?calmOne(a):null;if(cellOn[a]&&!real)return false;const to=cellTile(b);if(!to)return false;
  if(real){real.cell=b;real.trek=to;real.path=[]}
  else if(cellOn[b]){const from=cellTile(a,g,900);if(!from||Z.length>=130)return false;const z=newZombie(from.x,from.y);z.cell=b;z.trek=to}
  cellKill[a]++;cellKill[b]--;return true}
function shiftDead(a,b,n,g){if(n<=0)return;if(!cellOn[a]&&!cellOn[b]){n=Math.min(n,cellHas(a));cellKill[a]+=n;cellKill[b]-=n;return}
  if(Math.random()<n)crossOver(a,b,g)}   // near you it is whole ones or none
function migrateHour(g){
  for(let i=0;i<cellKill.length;i++)if(CITY[i]&&cellKill[i]>0)cellKill[i]=Math.max(0,cellKill[i]-MIG.city);
  for(let y=0;y<CCH;y++)for(let x=0;x<CCW;x++){const a=y*CCW+x,pa=cellPop(a);if(!(pa>0))continue;for(const b of [x+1<CCW?a+1:-1,y+1<CCH?a+CCW:-1]){if(b<0)continue;const pb=cellPop(b);if(!(pb>0)||CSIDE[a]!==CSIDE[b])continue;
    const d=cellFull(a)-cellFull(b);if(Math.abs(d)<.04)continue;const n=MIG.rate*(ROADC[a]&&ROADC[b]?MIG.road:1)*Math.abs(d)*Math.min(pa,pb);d>0?shiftDead(a,b,n,g):shiftDead(b,a,n,g)}}
  // shooting: they come to it from the squares around, for as long as it is remembered. If those are empty nobody comes
  for(let c=0;c<cellLoud.length;c++){const l=cellLoud[c];if(l<=0)continue;if(!(cellPop(c)>0))continue;const cx=c%CCW,cy=c/CCW|0;for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){const x=cx+i,y=cy+j,s=y*CCW+x;if((!i&&!j)||x<0||y<0||x>=CCW||y>=CCH||cellOn[s]||!(cellPop(s)>0)||cellLoud[s]>=l||CSIDE[s]!==CSIDE[c])continue;shiftDead(s,c,Math.min(MIG.loudMax,MIG.loud*l)*cellHas(s),g)}}
  for(const L of LAID)townHour(g,L)}
// ---- a hand-laid town fills the same way: from the country round it, streets first. Indoors only where somebody left an outside door open
const outDoors=H=>(H.outDoors||(H.outDoors=H.doors.filter(([x,y])=>y<MH_W&&[[1,0],[-1,0],[0,1],[0,-1]].some(([i,j])=>bIdx[idx(x+i,y+j)]<0))));
const houseOpen=H=>outDoors(H).some(([x,y])=>doorOpen[idx(x,y)]&&!BARS.has(idx(x,y)));
const postNow=p=>{const k=townKill[p.id];return Math.max(0,postWho(p).length-(k?k.n:0)+(k?k.add||0:0))};
const postRoom=p=>{const q=TOWN_POSTS[p.n];if(Array.isArray(q[1]))return p.id==='main'||p.id==='nw main'?4:1;return p.H&&houseOpen(p.H)?Math.max(1,postWho(p).length):0};
for(const p of TOWN_DEAD.values()){const q=TOWN_POSTS[p.n];if(!Array.isArray(q[1]))p.H=HOUSES.find(H=>H.look===q[1])}
function townFull(town='hc'){let has=0,was=0;for(const p of TOWN_DEAD.values()){if(p.town!==town||HABITS[p.id])continue;has+=postNow(p);was+=postWho(p).length}return{has,was}}
function townHour(g,L){const {has,was}=townFull(L.id),short=1-has/Math.max(1,was);if(short<=0)return;
  let near=0,loud=0;for(const c of L.ring)near+=cellFull(c)*(cellPop(c)>0?1:0);near/=L.ring.length;for(const c of L.cells)loud+=cellLoud[c];
  if(Math.random()<MIG.town*L.ring.length*near*short*(1+Math.min(3,loud)))townArrive(g,L)}
function townArrive(g,TN=LAID[0]){const L=[...TOWN_DEAD.values()].filter(p=>p.town===TN.id&&!HABITS[p.id]&&p.tiles.length&&postNow(p)<postRoom(p)).map(p=>[p.H?1:3,p]);if(!L.length)return false;let r=Math.random()*L.reduce((s,q)=>s+q[0],0),p=L[0][1];for(const [w,q] of L){r-=w;if(r<=0){p=q;break}}
  const S=TN.ring.filter(c=>cellHas(c)>=.3);if(!S.length)return false;let rr=Math.random()*S.reduce((s,c)=>s+cellHas(c)*(ROADC[c]?3:1),0),c=S[0];for(const q of S){rr-=cellHas(q)*(ROADC[q]?3:1);if(rr<=0){c=q;break}}
  if(p.on){const goal=navTile(p),real=cellOn[c]?calmOne(c):null;let z=real;if(!z){const at=cellTile(c,g,900);if(!at)return false;z=newZombie(at.x,at.y)}z.cell=null;z.post=p.id;z.path=[];z.trek=goal}
  cellKill[c]++;const k=townKill[p.id]||(townKill[p.id]={n:0,gen:0,day});k.add=(k.add||0)+1;return true}
// an upstairs post is walked to by way of the ground floor, then the stairs
function navTile(p){if(p.up!=null){const s=STAIRS.find(s=>s.dir==='up'&&s.to.lvl===buildings[p.up]);if(s)return{x:s.x,y:s.y+30,up:p.id}}const k=pick(p.tiles.filter(k=>!(FURNT[k]&2)));return navPt(k%MW,k/MW|0)}
// walking a long way: short hops toward it, a step to one side when something is in the road
function trekOn(z){const T0=z.trek,dx=T0.x-z.x,dy=T0.y-z.y,d=Math.hypot(dx,dy);
  if(d<(T0.up?40:90)){z.trek=null;if(T0.up){const p=TOWN_DEAD.get(T0.up),at=p&&postSpot(p,false);if(at&&!P.lvl){z.x=z.sx=z.lx=at.x;z.y=z.sy=z.ly=at.y;z.up=p.up}}return false}
  const a=Math.atan2(dy,dx),bad=z.trekBad||0;for(const o of bad%2?[.9,-.9,1.6,-1.6,2.4]:[0,-.7,.7,-1.4,1.4]){const h=Math.min(d,R(220,400)),x=(z.x+Math.cos(a+o)*h)/TS|0,y=(z.y+Math.sin(a+o)*h)/TS|0;if(d>h+1&&(!passZ(x,y)||bIdx[idx(x,y)]>=0))continue;const w=findPath(z.x,z.y,x*TS+16,y*TS+16);if(w&&w.length){z.path=w;z.trekBad=o?bad:Math.max(0,bad-1);return true}}
  z.trekBad=bad+1;z.idle=1;if(z.trekBad>12){z.trek=null;z.trekBad=0}return false}
