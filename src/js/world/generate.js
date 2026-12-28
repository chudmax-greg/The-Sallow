function genWorld(){
  // bare country with room kept for every town. The towns themselves are built in world/the-county.js
  for(const c of COUNTY)DISTRICTS.push({name:c.name,tier:c.tier,x0:c.x-(c.w>>1),y0:c.y-(c.h>>1),x1:Math.min(MW-3,c.x+(c.w>>1)),y1:Math.min(MH_W-3,c.y+(c.h>>1)),u:[.12,.35,.6,1][c.tier],lx:c.lx??c.x,ly:c.ly??c.y,bare:c.bare||0});
  for(const [x,y] of CLUSTERS)DISTRICTS.push({name:'houses',tier:0,noMap:1,x0:x-46,y0:y-30,x1:x+46,y1:y+30,u:.1,lx:x,ly:y});
  layRiver();layRoads();straightBridges();layRails();
}
function genMap(){
  map.fill(T.GROUND);for(let i=MH_W*MW;i<map.length;i++)map[i]=T.VOID;
  for(let i=0;i<map.length;i++)shade[i]=rng();
  for(let x=0;x<WX1+60;x++)if(map[idx(x,RAIL_Y)]===T.GROUND)map[idx(x,RAIL_Y)]=T.RAIL;
  genWarwick();
  if(areaFree(WX0+8,RAIL_Y-6,7,4,0)){const el=addStruct(WX0+8,RAIL_Y-6,7,4,'elevator');SITES.elevator={x:(el.x+el.w/2)*TS,y:(el.y+el.h)*TS+52}}
  SITES.depot={x:(WX0+38)*TS+16,y:(WY0+47)*TS+16};
  genWorld();
  genFarm();
  genSites();
  // nothing grows wild in the hog pens, the town garden or the wagon yard
  for(const [x0,y0,x1,y1,t] of [[WX0,TWY0+4,WX0+13,TWY0+10,T.DIRT],[WX0+25,TWY0+4,WX0+39,TWY0+9,T.FIELD],[TWX0+3,WY0+26,TWX0+10,WY0+32,T.GROUND]])for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(map[idx(x,y)]===T.TREE)map[idx(x,y)]=t;
  let far=null,fd=0;for(const c of containers){if(c.place||(buildings[c.b]&&buildings[c.b].farm))continue;const d=Math.hypot(c.tx-(WX0+26),c.ty-(WY0+20));if(d>fd){fd=d;far=c}}if(far)far.shotgun=true;
}
genMap();
const poles=[],poleLines=[],pumps=[],mills=[...FARM_MILLS];
(()=>{const r=seeded(1932);const names=[];
  for(const b of buildings){const d=b.doors.find(d=>d.side===1);if(b.brick&&!b.kind&&d)b.signDoor=d}
  const brick=buildings.filter(b=>b.brick&&!b.kind).sort((a,b)=>(b.signDoor?1:0)-(a.signDoor?1:0)||r()-.5);
  const must=['GARAGE','DRUGS','HARDWARE'],pool=['GENERAL STORE','FEED & SEED','MERCANTILE','CAFE','BARBER','BANK','HOTEL','POST OFFICE','PICTURE SHOW','DRY GOODS','BAKERY','SALOON'];
  brick.forEach((b,i)=>{b.sign=b.sign||(i<must.length?must[i]:pool.splice(r()*pool.length|0,1)[0]||['GENERAL STORE','HOTEL','BANK','CAFE','DRUGS','HARDWARE','DRY GOODS','TAILOR','JEWELER','FURNITURE','THEATER','DINER','PHARMACY','OFFICES','APARTMENTS','LAUNDRY','NEWSPAPER','BOARDING HOUSE','DEPARTMENT STORE','SALOON','BAKERY','BUTCHER','SHOES','HATS','PAWN','MERCANTILE','POST OFFICE','BARBER'][r()*28|0]);b.signSeed=(r()*1e9)|0});
  const shops=brick.filter(b=>b.signDoor);
  const FURN={GARAGE:['Crate','Locker','Shelf','Footlocker'],HARDWARE:['Shelf','Crate','Cabinet'],DRUGS:['Shelf','Cabinet'],'FEED & SEED':['Crate','Shelf','Trunk'],BANK:['Cabinet','Locker'],SALOON:['Shelf','Icebox','Cabinet'],HOTEL:['Dresser','Trunk','Footlocker'],CAFE:['Icebox','Shelf','Cabinet'],BAKERY:['Icebox','Shelf','Cabinet'],BARBER:['Cabinet','Shelf'],'POST OFFICE':['Cabinet','Crate','Shelf'],'PICTURE SHOW':['Crate','Locker','Cabinet'],'DRY GOODS':['Shelf','Trunk','Cabinet'],'GENERAL STORE':['Shelf','Crate','Icebox'],MERCANTILE:['Shelf','Crate','Icebox']};
  FURN.CHURCH=['Pew','Pew','Cabinet','Trunk'];FURN.SCHOOL=['Desk','Desk','Cabinet','Shelf'];
  for(const c of containers){const b=buildings[c.b];const key=b&&(b.sign||(b.kind==='CHURCH'||b.kind==='SCHOOL'?b.kind:null));if(key&&FURN[key])c.kind=FURN[key][r()*FURN[key].length|0]}
  for(const b of shops)if(b.sign==='GARAGE'){const d=b.signDoor;for(const ox of [2,-2,3]){const tx=d.x+ox,ty=d.y+1;if(tAt(tx,ty)===T.GROUND||tAt(tx,ty)===T.ROAD){pumps.push({x:tx*TS+16,y:ty*TS+12,ty});break}}}
  const line=(pts)=>{for(let k=1;k<pts.length;k++)if(Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y)<8*TS)poleLines.push([pts[k-1],pts[k]])};
  // telegraph poles follow three of the roads
  for(const R0 of ROADS)if(['Rooke','Millbrook','Calder'].includes(R0.to)){let last=null;for(let i=6;i<R0.pts.length;i+=9){const [px,py]=R0.pts[i],x=Math.round(px)+3,y=Math.round(py)+3;if(tAt(x,y)!==T.GROUND){last=null;continue}const pl={x:x*TS+16,y:y*TS+30,ty:y};poles.push(pl);if(last&&Math.hypot(last.x-pl.x,last.y-pl.y)<14*TS)poleLines.push([last,pl]);last=pl}}
  for(let t=0;t<600&&mills.length<2;t++){const x=4+(r()*(MW-8)|0),y=20+(r()*(MH_W-24)|0);let ok=true;for(let yy=y-2;yy<=y+1&&ok;yy++)for(let xx=x-2;xx<=x+2;xx++)if(tAt(xx,yy)!==T.GROUND)ok=false;
    if(ok&&!mills.some(m=>Math.hypot(m.tx-x,m.ty-y)<20)&&!nearW(x,y))mills.push({tx:x,ty:y,x:x*TS+16,y:y*TS+28,ph:r()*4})}})();

