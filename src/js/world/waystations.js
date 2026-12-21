// ---------- the roads: waystations to rest at, farms where people still live, and things to find along the way ----------
// side: the yard sits above a west-east road ('h') or to the right of a north-south road ('v')
const WAYS=[{name:'Kettle Stop',x:780,y:1300,side:'h'},{name:"Drover's Rest",x:1440,y:1300,side:'h'},{name:'Tollhouse',x:2290,y:900,side:'h'},{name:'Last Light',x:2800,y:900,side:'h'},{name:'Northfork',x:900,y:670,side:'v'},{name:"Pilgrim's Post",x:WX0+26,y:1080,side:'v'}];
const HOMESTEADS=[{name:'Haskell Farm',x:190,y:1545},{name:'Sorrel Farm',x:120,y:1380},{name:'Pruett Farm',x:420,y:1500},{name:'Ames Farm',x:760,y:1480},{name:'Doyle Farm',x:1250,y:1290}];
const SPOTS=[]; // places along the road that the dead have settled on: [tileX, tileY, how many]
function genWaystations(){for(const w of WAYS){const YW=24,YH=16;let at=null;
  for(let d=0;d<220&&!at;d++)for(const s of [d,-d]){const x=w.side==='h'?w.x+s-(YW>>1):w.x+3,y=w.side==='h'?w.y-YH:w.y+s-(YH>>1);if(x<2||y<2||inDist(x,y,YW,YH,3))continue;if(freeFor(x,y,YW,YH,0)){at=[x,y];break}}
  if(!at)continue;const [x,y]=at;w.at=at;
  for(let xx=x;xx<x+YW;xx++)for(const yy of [y,y+YH-1])map[idx(xx,yy)]=T.PAL;for(let yy=y;yy<y+YH;yy++)for(const xx of [x,x+YW-1])map[idx(xx,yy)]=T.PAL;
  const gx=w.side==='h'?x+(YW>>1):x,gy=w.side==='h'?y+YH-1:y+10;for(let k=-1;k<=1;k++)map[w.side==='h'?idx(gx+k,gy):idx(gx,gy+k)]=T.DIRT;
  const n0=containers.length,b=addBld(x+3,y+2,9,7,{kind:'WAYHOUSE',farm:1},[1],['Shelf'],1);for(const c of containers.splice(n0))CTILE.delete(c.ty*MW+c.tx);
  b.sign='WAYSTATION';b.signDoor=b.doors[0];b.signSeed=(rng()*1e9)|0;w.b=b;
  addBld(x+15,y+2,6,5,{kind:'BARN',farm:1},[1],['Hay','Feed bin'],1);
  for(const [dx,dy,k] of [[1,1,'Shelf'],[2,1,'Icebox'],[7,1,'Cabinet'],[7,4,'Pew']]){const tx=b.x+dx,ty=b.y+dy;if(map[idx(tx,ty)]===T.FLOOR&&!wallish(tAt(tx,ty+1)))addDeco({tx,ty,x:tx*TS+16,y:ty*TS+16,kind:k})}
  if(areaFree(x+17,y+10,2,1,0))addStruct(x+17,y+10,2,1,'hay');if(areaFree(x+20,y+12,2,1,0))addStruct(x+20,y+12,2,1,'hay');
  if(w.side==='h')torches.push({x:(gx-2)*TS+16,y:(gy+1)*TS+22},{x:(gx+2)*TS+16,y:(gy+1)*TS+22});else torches.push({x:(gx-1)*TS+20,y:(gy-2)*TS+22},{x:(gx-1)*TS+20,y:(gy+2)*TS+22});
  torches.push({x:(x+13)*TS,y:(y+11)*TS});
  DISTRICTS.push({name:w.name,tier:0,way:1,x0:x,y0:y,x1:x+YW-1,y1:y+YH-1,u:.05,lx:x+12,ly:y+12})}}
// a few of the farms still have families on them
function genHomesteads(){const used=new Set();for(const h of HOMESTEADS){let best=null,bd=1e9;for(const b of buildings){if(b.kind!=='FARMHOUSE'||used.has(b))continue;const d=Math.hypot(b.x-h.x,b.y-h.y);if(d<bd&&!DISTRICTS.some(t=>t.way&&Math.hypot(t.lx-b.x,t.ly-b.y)<60)){bd=d;best=b}}
  if(!best)continue;used.add(best);h.b=best;const d=best.doors.find(d=>d.side===1)||best.doors[0];torches.push({x:(best.x-1)*TS+16,y:(best.y+best.h)*TS+24,lamp:1});
  DISTRICTS.push({name:h.name,tier:0,way:2,x0:best.x-2,y0:best.y-2,x1:best.x+25,y1:best.y+13,u:.05,lx:d.x,ly:best.y+best.h+2})}}
// walks every road and sets something down every minute or so of walking
function genRoadside(){const clear=(x,y,w,h)=>!inDist(x,y,w,h,8)&&!nearW(x-12,y-12,w+24,h+24)&&areaFree(x,y,w,h,1);
  const cont=(tx,ty,kind,place,o)=>addCont({tx,ty,x:tx*TS+16,y:ty*TS+16,kind,place,searched:false,...o});
  const trees=(x,y,r,n)=>{for(let k=0;k<n;k++){const a=rng()*6.283,d=r*(.6+rng()*.6);plantTree(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d))}};
  const put={
    wagon(x,y){if(!clear(x,y,4,3))return 0;map[idx(x,y)]=T.CAR;map[idx(x+1,y)]=T.CAR;addCont({tx:x+1,ty:y,x:x*TS+32,y:y*TS+16,kind:'Wagon',place:'WAGON',wagon:1,searched:false});cont(x+3,y+1,'Crate','WAGON');return 1},
    car(x,y){if(!clear(x,y,4,2))return 0;for(let yy=y;yy<y+2;yy++)for(let xx=x;xx<x+4;xx++)map[idx(xx,yy)]=T.CAR;cars.push({tx:x,ty:y,h:true,v:Math.floor(rng()*4)});addCont({x:(x+2)*TS,y:(y+2)*TS-4,tx:x+2,ty:y+1,kind:'Car',car:true,searched:false});return 1},
    camp(x,y){if(!clear(x,y,6,5))return 0;torches.push({x:(x+3)*TS,y:(y+2)*TS+16});addStruct(x+4,y+3,2,1,'hay');cont(x+1,y+1,'Trunk','CELLAR');cont(x+5,y+1,'Crate','CELLAR');return 2},
    cabin(x,y){if(!clear(x,y,8,7))return 0;addBld(x,y,7,6,{kind:'CABIN',farm:1},[1,ri(2,3)],['Dresser','Trunk','Shelf','Icebox','Cabinet'],ri(2,3));trees(x+4,y+3,8,9);return 2},
    station(x,y,side,axis){if(!clear(x,y,9,9))return 0;const front=axis==='h'?(side<0?1:0):(side<0?3:2);townBld(x,y,8,6,true,{st:1,farm:1,sign:'GARAGE',front});return 2},
    store(x,y,side,axis){if(!clear(x,y,10,8))return 0;const front=axis==='h'?(side<0?1:0):(side<0?3:2);townBld(x,y,9,6,false,{st:1,farm:1,kind:'STORE',sign:'GENERAL STORE',front});return 3},
    ruin(x,y){if(!clear(x,y,4,6))return 0;addStruct(x,y,3,4,'chapel');cont(x+1,y+5,'Cellar','CHURCH');trees(x+2,y+3,6,5);return 2},
    well(x,y){if(!clear(x,y,3,3))return 0;stations.push({x:x*TS+32,y:y*TS+40,kind:'water',way:1,label:'Draw water from the roadside well'});trees(x+1,y+1,5,3);return 0.01},
    wreck(x,y){if(!clear(x,y,9,6))return 0;put.car(x,y)&&put.car(x+5,y+3);return 3}};
  const deck=['wagon','wagon','car','car','camp','camp','cabin','cabin','cabin','station','store','ruin','well','well','wreck'];
  const walk=(len,at,axis)=>{for(let p=ri(20,50);p<len;p+=ri(42,74)){for(let t=0;t<5;t++){const k=pick(deck),side=rng()<.5?-1:1,[x,y]=at(p+ri(-6,6),side,k);if(x<3||y<3||x>MW-14||y>MH_W-14)continue;const n=put[k](x,y,side,axis);if(n){if(n>=1&&rng()<.8)SPOTS.push([x,y,n]);break}}}};
  for(const hy of HWY)walk(MW,(p,s)=>[p,s<0?hy-ri(8,11):hy+ri(4,6)],'h');
  for(const hx of [WX0+26,...HWX])walk(MH_W-180,(p,s)=>[s<0?hx-ri(10,13):hx+ri(4,7),p],'v')}
