function genWorld(){
  const XC=WX0+26;
  // county roads: the lane out of the west gate, one north out of town, then a sparse grid that reaches every district
  for(let x=2;x<TWX0;x++)for(let k=0;k<3;k++)setRoadT(x,WY0+20+k,T.DIRT);
  highway(XC,0,XC,TWY0-8);
  for(const cx of HWX)highway(cx,0,cx,RAIL_Y-2);
  for(const cy of HWY)highway(0,cy,MW-1,cy);
  // country towns in the south, mid towns in the middle, the big city Harrow in the north west
  genOrganicTown({name:'Hollow Creek',tier:1,kind:'village',cx:250,cy:1435,rx:95,ry:72,u:.35,brick:.12,st2:.02,st3:0,target:82,arms:4,rings:1,lanes:5,greens:2,fields:5,trees:70,cars:5,wmin:5,wmax:9,hmin:4,hmax:7,seed:21});
  genOrganicTown({name:'Rooke',tier:1,kind:'village',cx:610,cy:1365,rx:100,ry:72,u:.35,brick:.16,st2:.02,st3:0,target:86,arms:4,rings:1,lanes:5,greens:2,fields:5,trees:75,cars:6,wmin:5,wmax:10,hmin:4,hmax:8,seed:22});
  genOrganicTown({name:'Millbrook',tier:1,kind:'town',cx:1010,cy:1440,rx:115,ry:78,u:.45,brick:.22,st2:.05,st3:0,target:96,arms:5,rings:1,lanes:9,greens:3,fields:4,trees:60,cars:8,wmin:6,wmax:10,hmin:5,hmax:8,seed:23});
  genOrganicTown({name:"Harper's Ford",tier:1,kind:'village',cx:1500,cy:1480,rx:112,ry:72,u:.4,brick:.18,st2:.02,st3:0,target:92,arms:4,rings:1,lanes:6,greens:2,fields:5,trees:70,cars:6,wmin:5,wmax:10,hmin:4,hmax:8,seed:24});
  genOrganicTown({name:'Ashford',tier:2,kind:'town',cx:1150,cy:985,rx:165,ry:108,u:.65,brick:.5,st2:.14,st3:.02,target:250,arms:7,rings:2,lanes:18,greens:5,fields:3,trees:55,cars:14,seed:25});
  genOrganicTown({name:'Vell',tier:2,kind:'town',cx:1925,cy:1060,rx:150,ry:98,u:.65,brick:.55,st2:.13,st3:.02,target:185,arms:6,rings:2,lanes:14,greens:4,fields:3,trees:45,cars:12,seed:26});
  genOrganicTown({name:'Dunmore',tier:2,kind:'town',cx:2575,cy:950,rx:155,ry:105,u:.7,brick:.58,st2:.15,st3:.03,target:215,arms:6,rings:2,lanes:16,greens:4,fields:2,trees:40,cars:14,seed:27});
  genOrganicTown({name:'Greywater',tier:2,kind:'town',cx:3160,cy:1180,rx:145,ry:100,u:.6,brick:.48,st2:.12,st3:.02,target:180,arms:6,rings:2,lanes:15,greens:4,fields:4,trees:50,cars:12,seed:28});
  genOrganicTown({name:'Fenwick',tier:2,kind:'town',cx:445,cy:340,rx:135,ry:100,u:.6,brick:.48,st2:.12,st3:.02,target:210,arms:6,rings:2,lanes:15,greens:4,fields:4,trees:45,cars:12,seed:29});
  genOrganicTown({name:'Harrow',tier:3,kind:'city',cx:930,cy:295,rx:310,ry:155,u:.9,brick:.76,st2:.26,st3:.1,target:820,arms:11,rings:3,lanes:26,greens:7,fields:1,trees:130,cars:26,walk:1,seed:30,tryMul:30});
  // four country towns fill the gaps between Warwick and the cities
  genOrganicTown({name:'Thornbury',tier:1,kind:'village',cx:440,cy:1010,rx:92,ry:70,u:.38,brick:.12,st2:.02,st3:0,target:62,arms:4,rings:1,lanes:5,greens:2,fields:6,trees:75,cars:4,wmin:5,wmax:9,hmin:4,hmax:7,seed:41});
  genOrganicTown({name:'Coldharbour',tier:1,kind:'village',cx:1480,cy:680,rx:100,ry:74,u:.4,brick:.15,st2:.02,st3:0,target:70,arms:4,rings:1,lanes:6,greens:2,fields:6,trees:80,cars:4,wmin:5,wmax:9,hmin:4,hmax:7,seed:42});
  genOrganicTown({name:'Wickham',tier:1,kind:'village',cx:430,cy:700,rx:92,ry:68,u:.38,brick:.18,st2:.03,st3:0,target:64,arms:4,rings:1,lanes:5,greens:2,fields:5,trees:70,cars:4,wmin:5,wmax:9,hmin:4,hmax:7,seed:43});
  genOrganicTown({name:'Amberlea',tier:1,kind:'village',cx:2160,cy:1430,rx:84,ry:66,u:.35,brick:.1,st2:.02,st3:0,target:54,arms:4,rings:1,lanes:4,greens:2,fields:5,trees:65,cars:3,wmin:5,wmax:9,hmin:4,hmax:7,seed:44});
  // Northgate (smaller town) runs into Calder (big city), with country outskirts around both
  genOrganicTown({name:'Northgate',tier:2,kind:'town',cx:2090,cy:300,rx:205,ry:135,u:.78,brick:.45,st2:.1,st3:.015,target:520,arms:7,rings:2,lanes:17,greens:5,fields:2,trees:80,cars:12,walk:0,seed:11,armTo:[{x:NG_ARM.x,y:NG_ARM.y,w:3}],tryMul:28});
  genOrganicTown({name:'Calder',tier:3,kind:'city',cx:3030,cy:470,rx:465,ry:265,u:1,brick:.82,st2:.24,st3:.08,target:2000,arms:12,rings:3,lanes:34,greens:9,fields:1,trees:140,cars:36,walk:1,seed:12,armTo:[{x:CAL_ARM.x,y:CAL_ARM.y,w:4}],tryMul:32});
  genCorridor();
  genOutskirts();
  genWaystations();
  genRoadside();
  // overgrown trees in the open parts of the non-walled towns
  for(let k=0,t=0;k<5000&&t<240000;t++){const x=ri(0,MW-1),y=ri(0,MH_W-1);if(!inDist(x,y,0,0,0)||map[idx(x,y)]!==T.GROUND||DISTRICTS.find(d=>(d.walk||d.way)&&x>=d.x0&&x<=d.x1&&y>=d.y0&&y<=d.y1))continue;let bad=false;for(let q=0;q<8;q++)if(tAt(x+DX[q],y+DY[q])===T.DOOR)bad=true;if(!bad)map[idx(x,y)]=T.TREE;}
}
function genMap(){
  map.fill(T.GROUND);for(let i=MH_W*MW;i<map.length;i++)map[i]=T.VOID;
  for(let i=0;i<map.length;i++)shade[i]=rng();
  for(let x=0;x<MW;x++)if(map[idx(x,RAIL_Y)]===T.GROUND)map[idx(x,RAIL_Y)]=T.RAIL;
  genWarwick();
  if(areaFree(WX0+8,RAIL_Y-6,7,4,0)){const el=addStruct(WX0+8,RAIL_Y-6,7,4,'elevator');SITES.elevator={x:(el.x+el.w/2)*TS,y:(el.y+el.h)*TS+52}}
  SITES.depot={x:(WX0+38)*TS+16,y:(WY0+47)*TS+16};
  genWorld();
  genFarm();
  genHomesteads();
  genSites();
  genUpstairs();
  // Final pass: every town and roadside building must have an entrance path to a street.
  enforceStreetFrontage();
  // nothing grows wild in the hog pens, the town garden or the wagon yard
  for(const [x0,y0,x1,y1,t] of [[WX0,TWY0+4,WX0+13,TWY0+10,T.DIRT],[WX0+25,TWY0+4,WX0+39,TWY0+9,T.FIELD],[TWX0+3,WY0+26,TWX0+10,WY0+32,T.GROUND]])for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(map[idx(x,y)]===T.TREE)map[idx(x,y)]=t;
  let far=null,fd=0;for(const c of containers){if(c.place||(buildings[c.b]&&buildings[c.b].farm))continue;const d=Math.hypot(c.tx-(WX0+26),c.ty-(WY0+20));if(d>fd){fd=d;far=c}}if(far)far.shotgun=true;
}
genMap();
const poles=[],poleLines=[],pumps=[],mills=[...FARM_MILLS];
(()=>{const r=seeded(1932);const names=[];
  for(const b of buildings)if(b.brick&&!b.kind&&b.frontDoor)b.signDoor=b.frontDoor;
  const brick=buildings.filter(b=>b.brick&&!b.kind).sort((a,b)=>(b.signDoor?1:0)-(a.signDoor?1:0)||r()-.5);
  const must=['GARAGE','DRUGS','HARDWARE'],pool=['GENERAL STORE','FEED & SEED','MERCANTILE','CAFE','BARBER','BANK','HOTEL','POST OFFICE','PICTURE SHOW','DRY GOODS','BAKERY','SALOON'];
  brick.forEach((b,i)=>{b.sign=b.sign||(i<must.length?must[i]:pool.splice(r()*pool.length|0,1)[0]||['GENERAL STORE','HOTEL','BANK','CAFE','DRUGS','HARDWARE','DRY GOODS','TAILOR','JEWELER','FURNITURE','THEATER','DINER','PHARMACY','OFFICES','APARTMENTS','LAUNDRY','NEWSPAPER','BOARDING HOUSE','DEPARTMENT STORE','SALOON','BAKERY','BUTCHER','SHOES','HATS','PAWN','MERCANTILE','POST OFFICE','BARBER'][r()*28|0]);b.signSeed=(r()*1e9)|0});
  const shops=brick.filter(b=>b.signDoor);
  const FURN={GARAGE:['Crate','Locker','Shelf','Footlocker'],HARDWARE:['Shelf','Crate','Cabinet'],DRUGS:['Shelf','Cabinet'],'FEED & SEED':['Crate','Shelf','Trunk'],BANK:['Cabinet','Locker'],SALOON:['Shelf','Icebox','Cabinet'],HOTEL:['Dresser','Trunk','Footlocker'],CAFE:['Icebox','Shelf','Cabinet'],BAKERY:['Icebox','Shelf','Cabinet'],BARBER:['Cabinet','Shelf'],'POST OFFICE':['Cabinet','Crate','Shelf'],'PICTURE SHOW':['Crate','Locker','Cabinet'],'DRY GOODS':['Shelf','Trunk','Cabinet'],'GENERAL STORE':['Shelf','Crate','Icebox'],MERCANTILE:['Shelf','Crate','Icebox']};
  FURN.CHURCH=['Pew','Pew','Cabinet','Trunk'];FURN.SCHOOL=['Desk','Desk','Cabinet','Shelf'];
  for(const c of containers){const b=buildings[c.b];const key=b&&(b.sign||(b.kind==='CHURCH'||b.kind==='SCHOOL'?b.kind:null));if(key&&FURN[key])c.kind=FURN[key][r()*FURN[key].length|0]}
  for(const b of shops)if(b.sign==='GARAGE'){const d=b.signDoor;for(const ox of [2,-2,3]){const tx=d.x+ox,ty=d.y+1;if(tAt(tx,ty)===T.GROUND||tAt(tx,ty)===T.ROAD){pumps.push({x:tx*TS+16,y:ty*TS+12,ty});break}}}
  const line=(pts)=>{for(let k=1;k<pts.length;k++)if(Math.hypot(pts[k].x-pts[k-1].x,pts[k].y-pts[k-1].y)<8*TS)poleLines.push([pts[k-1],pts[k]])};
  for(const rw of [22,46,64]){const row=[];for(let x=4;x<TWX0-9;x+=7){if(tAt(x,rw-1)!==T.GROUND)continue;const pl={x:x*TS+16,y:(rw-1)*TS+30,ty:rw-1};poles.push(pl);row.push(pl)}line(row)}
  for(const cl of [28,54,78]){const col=[];for(let y=1;y<MH_W-1;y+=7){if(tAt(cl-1,y)!==T.GROUND)continue;const pl={x:(cl-1)*TS+20,y:y*TS+30,ty:y};poles.push(pl);col.push(pl)}line(col)}
  for(let t=0;t<600&&mills.length<2;t++){const x=4+(r()*(MW-8)|0),y=20+(r()*(MH_W-24)|0);let ok=true;for(let yy=y-2;yy<=y+1&&ok;yy++)for(let xx=x-2;xx<=x+2;xx++)if(tAt(xx,yy)!==T.GROUND)ok=false;
    if(ok&&!mills.some(m=>Math.hypot(m.tx-x,m.ty-y)<20)&&!nearW(x,y))mills.push({tx:x,ty:y,x:x*TS+16,y:y*TS+28,ph:r()*4})}})();

