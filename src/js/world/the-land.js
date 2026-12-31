// ---------- the lie of the land: where the towns are, the river, the roads and the railway ----------
// Everything here is laid out by hand, in map tiles. genWorld (world/generate.js) puts it down as bare country; world/the-county.js then builds the towns on it.
// Hollow Creek and Warwick have files of their own and are not moved from here.
// COUNTY: where each place is. w,h: how much ground is kept clear for it. tier: how thick the dead are (0 people live there). See dangerAt and cellPop.
const COUNTY=[
  {name:'Hollow Creek',x:238,y:1438,w:206,h:172,tier:1,lx:232,ly:1491},
  {name:'Rooke',x:560,y:1125,w:236,h:190,tier:1},{name:'Millbrook',x:1330,y:1535,w:250,h:170,tier:2},{name:'Calder',x:3080,y:610,w:440,h:330,tier:3},
  {name:'Vell',x:960,y:1235,w:220,h:140,tier:0},{name:'Fenwick',x:235,y:300,w:170,h:130,tier:0},{name:'Harrow',x:1640,y:560,w:300,h:200,tier:2,lx:1752,ly:619},{name:'Northgate',x:2140,y:215,w:190,h:130,tier:0},{name:'Coldharbour',x:2480,y:800,w:170,h:130,tier:0},
  {name:'Thornbury',x:215,y:1090,w:150,h:120,tier:1},{name:'Wickham',x:225,y:690,w:150,h:110,tier:1},{name:'Ashford',x:760,y:740,w:170,h:130,tier:1},{name:'Amberlea',x:2015,y:1440,w:170,h:130,tier:1},{name:'Dunmore',x:3090,y:1180,w:180,h:130,tier:2},{name:'Greywater',x:2640,y:1560,w:230,h:150,tier:2},
  {name:"Harper's Ford",x:1874,y:1168,w:44,h:40,tier:0,bare:1}];
// little groups of houses nobody put on a map
const CLUSTERS=[[395,1345],[1350,880],[530,470],[960,215],[2150,1600],[2880,985],[2800,185]];
// a curve through points, one step about every tile
function throughPts(P0){const o=[],n=P0.length;for(let i=0;i<n-1;i++){const a=P0[Math.max(0,i-1)],b=P0[i],c=P0[i+1],d=P0[Math.min(n-1,i+2)],m=Math.max(2,Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])));
    for(let k=0;k<m;k++){const t=k/m,t2=t*t,t3=t2*t,f=j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t2+(3*b[j]-a[j]-3*c[j]+d[j])*t3);o.push([f(0),f(1)])}}
  o.push(P0[n-1]);return o}
const RIVER=throughPts([[3530,372],[3300,318],[3060,352],[2800,318],[2560,352],[2330,330],[2130,362],[1960,372],[1862,440],[1822,550],[1824,650],[1850,740],[1908,820],[1916,960],[1868,1080],[1874,1168],[1856,1270],[1800,1380],[1782,1500],[1812,1600],[1806,1664]]);
// the west water: a deep, fast river from the big one west to the county line, between Rooke and Ashford, bending north round Northfork so the stop stays on this bank. It closes off the north for now; its bridges are down (world/early-access.js)
const WEST_RIVER=throughPts([[-12,902],[110,884],[200,866],[300,864],[420,880],[600,905],[780,890],[960,915],[1140,905],[1290,975],[1470,990],[1650,960],[1800,955],[1916,930]]);
const westHalf=(x,y)=>4.4+1.1*Math.sin(x*.027+y*.011);
const riverHalf=(x,y)=>5.2+1.3*Math.sin(x*.021+y*.013)+(Math.hypot(x-1874,y-1168)<26?3.2*(1-Math.hypot(x-1874,y-1168)/26):0);
// the roads. Each is named for where it goes. The first and last points sit on the towns' own streets
const ROADS=[
  ['Warwick','Hollow Creek',[[602,1491],[470,1491],[338,1491]],1],['Hollow Creek','the county line',[[138,1491],[60,1487],[2,1491]]],
  ['Warwick','Rooke',[[603,1490],[606,1420],[566,1360],[520,1290],[530,1220],[556,1163]]],
  ['Warwick','Vell',[[604,1491],[690,1488],[760,1440],[800,1370],[866,1310],[920,1262],[956,1238]]],
  ['Warwick','Millbrook',[[766,1570],[860,1566],[950,1536],[1040,1546],[1130,1558],[1218,1552]]],
  ['Vell','Millbrook',[[1010,1239],[1090,1300],[1130,1390],[1210,1450],[1240,1540]]],
  ['Vell',"Harper's Ford",[[1040,1237],[1140,1216],[1230,1240],[1340,1204],[1460,1220],[1580,1176],[1700,1192],[1790,1168],[1874,1168]]],
  ['Rooke','Thornbury',[[470,1161],[410,1130],[350,1146],[290,1104],[222,1101]]],
  ['Thornbury','Wickham',[[205,1100],[196,1010],[246,920],[204,830],[232,760],[226,701]]],
  ['Wickham','Fenwick',[[216,700],[190,610],[244,520],[212,430],[238,370],[236,312]]],
  ['Fenwick','Harrow',[[290,311],[390,270],[520,300],[650,250],[790,286],[930,262],[1060,320],[1190,372],[1320,440],[1420,520],[1500,557]]],
  ['Rooke','Ashford',[[640,1161],[690,1090],[668,1000],[720,920],[706,830],[752,752]]],
  ['Ashford','Harrow',[[830,751],[920,706],[1010,730],[1120,668],[1240,680],[1350,616],[1440,600],[1500,557]]],
  ['Harrow','Northgate',[[1640,494],[1650,420],[1740,350],[1830,300],[1930,262],[2030,226],[2062,226]]],
  ['Northgate','Calder',[[2236,226],[2256,262],[2262,300],[2262,336],[2262,372],[2280,410],[2370,452],[2430,420],[2500,446],[2560,500],[2640,506],[2720,540],[2800,590],[2890,612]],1],
  ["Harper's Ford",'Coldharbour',[[1874,1168],[1950,1160],[2010,1100],[2070,1010],[2170,960],[2230,880],[2330,860],[2420,812]]],
  ['Coldharbour','Calder',[[2540,811],[2620,780],[2690,720],[2790,700],[2890,677]]],
  ["Harper's Ford",'Dunmore',[[1950,1160],[2080,1180],[2220,1160],[2360,1200],[2520,1170],[2680,1210],[2840,1176],[2960,1200],[3010,1192]]],
  ["Harper's Ford",'Amberlea',[[1950,1160],[1984,1240],[1966,1330],[2004,1400],[2010,1450]]],
  ['Amberlea','Greywater',[[2090,1451],[2170,1480],[2270,1460],[2380,1510],[2470,1530],[2540,1552]]],
  ['Dunmore','Greywater',[[3040,1240],[2990,1320],[2900,1400],[2860,1490],[2770,1540],[2740,1552]]]].map(([from,to,pts,still])=>({from,to,pts:still?throughPts(pts):throughPts(pts).map(([x,y],i,L)=>{const e=Math.sin(Math.PI*i/(L.length-1)),q=6*e*Math.min(1,L.length/200);return[x+q*Math.sin(y*.047+x*.021),y+q*Math.sin(x*.043+1.7)]})}));
// the railway: along the south, then up through Dunmore to Calder. It crosses the river on a bridge of its own
const RAILWAY=[...throughPts([[0,RAIL_Y],[1400,RAIL_Y],[2820,RAIL_Y]]),...throughPts([[2820,RAIL_Y],[2910,1614],[2962,1560],[2978,1470],[2978,1300],[2978,1000],[2990,900],[3000,790]])];
// how far each tile corner is from the middle of the nearest road (50 to a tile, below zero on its left side), and from the water's edge (below zero: in it). The ground painter uses these so nothing on a slant looks like stairs
const CORNW=MW+1,ROAD_D=new Int16Array(CORNW*(MH_W+1)).fill(999),RIV_D=new Int8Array(CORNW*(MH_W+1)).fill(127),ROADT=new Uint8Array(MW*MH_W);
function nearLine(L,r,f){let lx=1e9,ly=1e9;for(const [x,y] of L){if(Math.hypot(x-lx,y-ly)<.6)continue;lx=x;ly=y;for(let j=Math.max(0,Math.floor(y-r));j<=Math.min(MH_W,Math.ceil(y+r));j++)for(let i=Math.max(0,Math.floor(x-r));i<=Math.min(MW,Math.ceil(x+r));i++)f(i,j,x,y)}}
const FLOODS=[],FLOODED=(x,y)=>FLOODS.some(([a,b,c,d])=>Math.abs(x-a)<c&&Math.abs(y-b)<d);
const isLand=t=>t===T.GROUND||t===T.DIRT||t===T.FIELD||t===T.CROP||t===T.TREE||t===T.FENCE;
function layRiver(){nearLine(RIVER,15,(i,j,x,y)=>{const d=Math.round((Math.hypot(i-x,j-y)-riverHalf(x,y))*9),k=j*CORNW+i;if(d<RIV_D[k])RIV_D[k]=clamp(d,-127,126)});
  nearLine(WEST_RIVER,14,(i,j,x,y)=>{const d=Math.round((Math.hypot(i-x,j-y)-westHalf(x,y))*9),k=j*CORNW+i;if(d<RIV_D[k])RIV_D[k]=clamp(d,-127,126)});
  for(let y=0;y<MH_W;y++)for(let x=0;x<MW;x++){const k=y*CORNW+x;if(RIV_D[k]===127)continue;if(RIV_D[k]+RIV_D[k+1]+RIV_D[k+CORNW]+RIV_D[k+CORNW+1]<0&&isLand(map[idx(x,y)]))map[idx(x,y)]=T.WATER}}
// marks a road on the ground: the painter's distances, and the tiles you walk on
function markRoad(pts,ford){const L=[];let px=1e9,py=1e9;for(const [x,y] of pts)if(Math.hypot(x-px,y-py)>=.6){L.push([x,y]);px=x;py=y}
  L.forEach(([x,y],n)=>{const [ax,ay]=L[Math.max(0,n-2)],[bx,by]=L[Math.min(L.length-1,n+2)],q=Math.hypot(bx-ax,by-ay)||1,ux=(bx-ax)/q,uy=(by-ay)/q,edge=n<2||n>L.length-3;
    for(let j=Math.max(0,Math.floor(y-4));j<=Math.min(MH_W,Math.ceil(y+5));j++)for(let i=Math.max(0,Math.floor(x-4));i<=Math.min(MW,Math.ceil(x+5));i++){const rx=i-x-.5,ry=j-y-.5,d=Math.hypot(rx,ry);if(d>4.5)continue;const side=ux*ry-uy*rx,al=Math.abs(ux*rx+uy*ry);if(!edge&&al>1.2)continue;const v=edge&&al>.8?d:Math.abs(side),k=j*CORNW+i,s=Math.round(v*50)*(side<0?-1:1);if(Math.abs(s)<Math.abs(ROAD_D[k]))ROAD_D[k]=s}
    for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const tx=Math.floor(x+.5)+i,ty=Math.floor(y+.5)+j,d=Math.hypot(tx-x,ty-y);if(tx<0||ty<0||tx>=MW||ty>=MH_W)continue;const k=idx(tx,ty);
      if(map[k]===T.WATER){if(d<(ford?3.4:1.9))map[k]=ford?T.FORD:T.BRIDGE}else if(d<1.45&&isLand(map[k])&&bIdx[k]<0){map[k]=T.DIRT;ROADT[k]=1}}})}
function layRoads(){for(const R0 of ROADS)markRoad(R0.pts,R0.from==="Harper's Ford"||R0.to==="Harper's Ford")}
function layRails(){let px=null;for(const [x,y] of RAILWAY){if(px){const m=Math.ceil(Math.hypot(x-px[0],y-px[1])*3);for(let q=0;q<=m;q++){const tx=Math.round(px[0]+(x-px[0])*q/m),ty=Math.round(px[1]+(y-px[1])*q/m);if(tx<0||tx>=MW||ty<0||ty>=MH_W)continue;const k=idx(tx,ty);if(map[k]===T.WATER){for(const j of [-1,0,1]){const n=idx(tx,ty+j);if(map[n]===T.WATER){map[n]=T.BRIDGE;SPAN.set(n,j?1:3)}}}else if(isLand(map[k])){map[k]=T.RAIL;ROADT[k]=0}}}px=[x,y]}}
// a bridge is straight, whatever the road does on either side of it. SPAN: 1 runs across the screen, 2 up and down it, 3 across with rails on it
const SPAN=new Map();
function straightBridges(){const seen=new Set(),all=[];for(let k0=0;k0<MW*MH_W;k0++){if(map[k0]!==T.BRIDGE||seen.has(k0))continue;const Q=[k0];seen.add(k0);let x0=1e9,x1=-1,y0=1e9,y1=-1,sx=0;for(let q=0;q<Q.length;q++){const k=Q[q],x=k%MW,y=k/MW|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);sx+=x;for(const d of [1,-1,MW,-MW])if(map[k+d]===T.BRIDGE&&!seen.has(k+d)){seen.add(k+d);Q.push(k+d)}}
    all.push([Math.round(sx/Q.length),y0,y1,Q])}
  for(const [,,,Q] of all)for(const k of Q)map[k]=T.WATER;for(const [cx,y0,y1] of all){for(let x=cx-2;x<=cx+1;x++){let a=y0-6,b=y1+6;while(a<y1&&map[idx(x,a)]!==T.WATER)a++;while(b>y0&&map[idx(x,b)]!==T.WATER)b--;for(let y=a-1;y<=b+1;y++){const k=idx(x,y);if(map[k]===T.WATER||y===a-1||y===b+1){map[k]=T.BRIDGE;ROADT[k]=0;SPAN.set(k,2)}}}}}
// ---- finding a way by road: used by the packs, and for anything that should turn up beside one
const ROADNET=(()=>{const N=[],add=(x,y)=>{N.push({x,y,to:[]});return N.length-1},link=(a,b)=>{const d=Math.hypot(N[a].x-N[b].x,N[a].y-N[b].y);N[a].to.push([b,d]);N[b].to.push([a,d])},ends=[];
  for(const R0 of ROADS){let last=-1,run=0,px=0,py=0;R0.pts.forEach(([x,y],i)=>{run+=i?Math.hypot(x-px,y-py):0;px=x;py=y;if(i&&i<R0.pts.length-1&&run<26)return;run=0;const k=add(x,y);if(last>=0)link(last,k);else ends.push([k,R0.from]);last=k});ends.push([last,R0.to])}
  for(let i=0;i<ends.length;i++)for(let j=i+1;j<ends.length;j++)if(ends[i][1]===ends[j][1])link(ends[i][0],ends[j][0]);return N})();
const roadNear=(x,y)=>{let b=0,bd=1e9;ROADNET.forEach((n,i)=>{const d=Math.hypot(n.x-x,n.y-y);if(d<bd){bd=d;b=i}});return b};
function roadWay(x0,y0,x1,y1){const s=roadNear(x0,y0),e=roadNear(x1,y1),D=new Map([[s,0]]),F=new Map(),Q=[s],done=new Set();while(Q.length){let bi=0;for(let i=1;i<Q.length;i++)if(D.get(Q[i])<D.get(Q[bi]))bi=i;const c=Q.splice(bi,1)[0];if(c===e)break;if(done.has(c))continue;done.add(c);
    for(const [n,d] of ROADNET[c].to){const q=D.get(c)+d;if(!D.has(n)||q<D.get(n)){D.set(n,q);F.set(n,c);Q.push(n)}}}
  if(!D.has(e))return[];const o=[];for(let c=e;c!=null;c=F.get(c))o.unshift([ROADNET[c].x,ROADNET[c].y]);return o}
// a spot some way off the side of a road: out 6 to 14 tiles
function besideRoad(rnd,lo=6,hi=14){const R0=ROADS[(rnd()*ROADS.length)|0].pts,i=4+(rnd()*(R0.length-8)|0),[x,y]=R0[i],[a,b]=R0[i+3],l=Math.hypot(a-x,b-y)||1,s=(rnd()<.5?-1:1)*(lo+rnd()*(hi-lo));return[Math.round(x-(b-y)/l*s),Math.round(y+(a-x)/l*s)]}
// how wooded a place is, 0 to 1: the northwest is forest, the river banks are thick, the middle is farmland and the northeast is bare hills
function woods(x,y){const nw=clamp(1.15-Math.hypot((x-150)/1050,(y-380)/760),0,1),e=x>2150?clamp((x-2150)/500,0,1)*clamp((1150-y)/300,0,1):0,rk=y*CORNW+x,rv=RIV_D[rk]<126?.55:0;return clamp(.22+nw*.78+rv-e*.2,.04,1)}
