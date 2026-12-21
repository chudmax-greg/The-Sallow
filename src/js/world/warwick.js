// ---------- Warwick ----------
function genWarwick(){const X0=WX0,Y0=WY0,X1=WX1,Y1=WY1,SG=X0+25,A0=TWX0,B0=TWY0,A1=TWX1;   /* X0..X1/Y0..Y1: the old town everything is laid out from. A0/B0/A1: where the walls stand now */
  const tile=(x,y,t)=>{map[idx(x,y)]=t};
  for(let y=B0-1;y<=Y1+1;y++)for(let x=A0;x<=Math.min(MW-1,A1+1);x++)tile(x,y,T.GROUND);
  // palisade, the three gates, the safe mask
  for(let x=A0;x<=A1;x++){tile(x,B0,T.PAL);tile(x,Y1,T.PAL)}for(let y=B0;y<=Y1;y++){tile(A0,y,T.PAL);tile(A1,y,T.PAL)}
  for(let y=B0+1;y<Y1;y++)for(let x=A0+1;x<A1;x++)SAFE[idx(x,y)]=1;
  for(let x=SG;x<SG+3;x++){tile(x,Y1,T.DIRT);SAFE[idx(x,Y1)]=1}for(let y=Y0+20;y<=Y0+22;y++){tile(A0,y,T.DIRT);SAFE[idx(A0,y)]=1}
  // North and east gates are three tiles wide and aligned with their approach roads.
  {const NGX=X0+20;for(let x=NGX-1;x<=NGX+1;x++){tile(x,B0,T.DIRT);SAFE[idx(x,B0)]=1}for(let y=B0+1;y<Y0+2;y++)for(let x=NGX-1;x<=NGX+1;x++)tile(x,y,T.DIRT);for(let y=Y0+2;y<Y0+11;y++)for(let x=NGX-1;x<=NGX+1;x++)tile(x,y,T.DIRT)}
  for(let y=Y0+20;y<=Y0+22;y++){tile(A1,y,T.DIRT);SAFE[idx(A1,y)]=1}
  // streets: main street from the west gate right across to the east wall, the avenue from the church down to the south gate, the cobbled square
  for(let x=A0+1;x<A1;x++)for(let y=Y0+20;y<=Y0+22;y++)tile(x,y,T.DIRT);
  for(let y=Y0+10;y<Y1;y++)for(let x=SG;x<SG+3;x++)tile(x,y,T.DIRT);
  for(let y=Y0+11;y<=Y0+19;y++)for(let x=X0+20;x<=X0+32;x++){tile(x,y,T.ROAD);COB[idx(x,y)]=1}
  for(let x=SG;x<SG+3;x++)for(let y=Y0+20;y<=Y0+22;y++){tile(x,y,T.ROAD);COB[idx(x,y)]=1}
  // outside the south gate: the lane to the station and its platform
  for(let y=Y1+1;y<RAIL_Y;y++)for(let x=SG;x<SG+3;x++)tile(x,y,T.DIRT);for(let x=SG+3;x<=X0+40;x++)tile(x,Y1+1,T.DIRT);
  // outside the north gate: a short lane joins the county road north of town
  for(let y=B0-8;y<B0;y++)for(let x=X0+19;x<=X0+21;x++)tile(x,y,T.DIRT);
  for(let x=X0+19;x<=X0+28;x++)for(let y=B0-8;y<=B0-6;y++)tile(x,y,T.DIRT);
  // east ward streets: East Street, Hall Lane, South Lane and Market Lane
  for(let y=Y0+2;y<Y1;y++)for(let x=X0+52;x<=X0+54;x++)tile(x,y,T.DIRT);
  for(let x=X0+52;x<A1;x++)for(let y=Y0+10;y<=Y0+12;y++)tile(x,y,T.DIRT);
  for(let x=X0+52;x<A1;x++)for(let y=Y0+31;y<=Y0+33;y++)tile(x,y,T.DIRT);
  for(let y=Y0+2;y<Y1;y++)for(let x=X1+8;x<=X1+10;x++)tile(x,y,T.DIRT);   /* Far Lane, down the new east ward */
  for(let y=Y0+23;y<=Y0+34;y++)for(let x=X0+74;x<=X0+76;x++)tile(x,y,T.DIRT);
  // the east gate opens onto a road beyond the palisade
  for(let x=A1+1;x<=A1+9;x++)for(let y=Y0+20;y<=Y0+22;y++)tile(x,y,T.DIRT);
  const fenceRing=(x0,y0,x1,y1,gaps)=>{for(let x=x0;x<=x1;x++){tile(x,y0,T.FENCE);tile(x,y1,T.FENCE)}for(let y=y0;y<=y1;y++){tile(x0,y,T.FENCE);tile(x1,y,T.FENCE)}for(const [gx,gy] of gaps)tile(gx,gy,T.GROUND)};
  const bld=(x,y,w,h,kind,doors,extra)=>{const b=addBld(x,y,w,h,{kind,ww:1,...(extra||{})},doors,['Crate'],-1);if(b.sign){b.signDoor=b.frontDoor||b.doors[0]||null;b.signSeed=(rng()*1e9)|0}for(const d of b.doors)doorOpen[idx(d.x,d.y)]=0;return b};
  // north: gardens, barn, church and graveyard, workshop
  fenceRing(X0+2,Y0+2,X0+11,Y0+9,[[X0+6,Y0+9],[X0+7,Y0+9]]);
  for(let y=Y0+3;y<=Y0+8;y++)for(let x=X0+3;x<=X0+10;x++){tile(x,y,T.FIELD);if(y!==Y0+5)gardenRows[y].push({x:x*TS+16,y:y*TS+26,v:x<X0+7?(y<Y0+5?0:3):(y<Y0+5?1:2),s:ri(0,2),o:ri(-3,3)})}
  bld(X0+12,Y0+2,8,7,'BARN',[1,3],{propId:'coop_barn'});
  const church=bld(X0+21,Y0+2,11,8,'CHURCH',[1],{propId:'church'});
  fenceRing(X0+33,Y0+2,X0+39,Y0+9,[[X0+36,Y0+9],[X0+37,Y0+9]]);
  for(const gy of [Y0+4,Y0+6,Y0+8])for(const gx of [X0+34,X0+36,X0+38])if(gy<Y0+8||gx!==X0+36)PROPS.push({x:gx*TS+16,y:gy*TS+24,ty:gy,kind:rng()<.6?'graveS':'graveC'});
  const shop=bld(X0+41,Y0+2,10,7,'WORKSHOP',[1,2],{propId:'workshop'});
  // middle: windmill and silo, bank, square, tavern, workshop yard
  tile(X0+4,Y0+12,T.STRUCT);FARM_MILLS.push({tx:X0+4,ty:Y0+12,x:(X0+4)*TS+16,y:(Y0+12)*TS+28,ph:rng()*4});addStruct(X0+2,Y0+14,3,1,'tank');addStruct(X0+6,Y0+11,3,3,'silo');addStruct(X0+2,Y0+17,2,1,'hay');addStruct(X0+6,Y0+16,2,1,'hay');
  bld(X0+11,Y0+11,8,7,'BANK',[1,3],{sign:'BANK',propId:'bank'});
  // the square's notice board and the market stall built against it, with goods stacked beside them
  addStruct(X0+22,Y0+14,2,1,'jobs');addStruct(X0+25,Y0+14,2,2,'market');
  addStruct(X0+22,Y0+16,2,1,'crates');addStruct(X0+28,Y0+14,2,1,'crates');
  bld(X0+34,Y0+11,10,7,'TAVERN',[1,2],{sign:'TAVERN',propId:'tavern'});
  addStruct(X0+47,Y0+12,2,2,'crane');addStruct(X0+50,Y0+11,2,1,'crates');addStruct(X0+45,Y0+16,2,1,'crates');addStruct(X0+50,Y0+16,2,1,'crates');
  // south: houses (two burnt out), your house, the trading post yard
  bld(X0+2,Y0+24,8,6,'HOME',[0,3],{propId:'ivy_rooms'});bld(X0+12,Y0+24,8,6,'RUIN',[0,1],{propId:'burnt_house'});bld(X0+30,Y0+24,8,6,'HOME',[0,2],{propId:'haskins_house'});
  const home=bld(X0+40,Y0+24,10,7,'PHOME',[0,2],{propId:'pine_cottage'});
  bld(X0+2,Y0+32,8,6,'HOME',[0,3],{propId:'gate_row'});bld(X0+12,Y0+32,7,6,'RUIN',[0,3],{propId:'old_finch_cottage'});
  bld(X0+20,Y0+24,5,6,'HERALD',[0,3],{sign:'HERALD',propId:'herald'});
  // east ward: civic row north of Hall Lane
  bld(X0+55,Y0+2,9,7,'TOWNHALL',[1],{sign:'TOWN HALL',propId:'townhall',st:2});
  bld(X0+65,Y0+2,7,7,'LANDOFFICE',[1],{sign:'RECORDS',propId:'landoffice'});
  bld(X0+73,Y0+2,9,7,'COMMUNITY',[1,2],{sign:'COMMUNITY HALL',propId:'community'});
  bld(X0+83,Y0+2,6,7,'LIBRARY',[1],{sign:'LIBRARY',propId:'library'});
  // market row facing Main Street from the north
  bld(X0+55,Y0+13,8,7,'STORE',[1,2],{sign:'GENERAL STORE',propId:'general_store'});
  bld(X0+64,Y0+13,7,7,'BUTCHER',[1,2],{sign:'BUTCHER',propId:'butcher'});
  bld(X0+72,Y0+13,7,7,'OUTFITTER',[1,2],{sign:'DRY GOODS',propId:'drygoods'});
  bld(X0+80,Y0+13,7,7,'GUNSMITH',[1,2,3],{sign:'GUNSMITH',propId:'gunsmith'});
  // trades row south of Main Street, east of Market Lane
  bld(X0+55,Y0+24,9,6,'BOARDING',[0,2],{sign:'BOARDING HOUSE',propId:'boarding',st:2});
  bld(X0+65,Y0+24,8,6,'HOME',[0,2],{propId:'larkin_row',st:2});
  bld(X0+77,Y0+24,5,6,'SMITHY',[0,2],{sign:'SMITHY',propId:'smithy'});
  bld(X0+83,Y0+24,7,6,'LUMBER',[0,2,1],{sign:'LUMBER',propId:'lumber'});
  // east residential row along South Lane
  bld(X0+55,Y0+34,7,6,'HOME',[0,2],{propId:'finch_house'});
  bld(X0+63,Y0+34,7,6,'HOME',[0,2],{propId:'ward_house'});
  bld(X0+71,Y0+34,7,6,'HOME',[0,2],{propId:'hargrove_house'});
  bld(X0+79,Y0+34,6,6,'RUIN',[0,2],{propId:'mercer_cottage'});
  bld(X0+86,Y0+34,4,6,'LAUNDRY',[0],{sign:'LAUNDRY',propId:'laundry'});
  // ---- the new ground inside the moved walls ----
  // west: the bakery beside the windmill (the mill yard), and the wagon yard by the west gate where the grain cart and the trade wagons stand
  bld(A0+3,Y0+11,8,7,'STORE',[1,3],{sign:'BAKERY',propId:'bakery'});
  addStruct(A0+3,Y0+5,2,1,'hay');addStruct(A0+7,Y0+4,2,1,'crates');addStruct(A0+3,Y0+8,2,1,'crates');
  fenceRing(A0+2,Y0+25,A0+11,Y0+33,[[A0+6,Y0+25],[A0+7,Y0+25]]);
  for(let yy=Y0+27;yy<Y0+29;yy++)for(let xx=A0+4;xx<A0+8;xx++)tile(xx,yy,T.CAR);cars.push({tx:A0+4,ty:Y0+27,h:1,v:1});
  addStruct(A0+4,Y0+31,2,1,'crates');addStruct(A0+8,Y0+31,2,1,'hay');
  // north: hog pens and their shed by the barn (empty until the hogs come), and the new town garden
  bld(A0+3,B0+3,7,6,'BARN',[3],{propId:'pig_shed'});
  fenceRing(X0-1,B0+3,X0+14,B0+11,[[X0+6,B0+11],[X0+7,B0+11],[X0-1,B0+6]]);
  for(let y=B0+4;y<=B0+10;y++)for(let x=X0;x<=X0+13;x++)if(map[idx(x,y)]===T.GROUND)tile(x,y,T.DIRT);
  fenceRing(X0+24,B0+3,X0+40,B0+10,[[X0+31,B0+10],[X0+32,B0+10]]);
  for(let y=B0+4;y<=B0+9;y++)for(let x=X0+25;x<=X0+39;x++){tile(x,y,T.FIELD);if(y!==B0+6)gardenRows[y].push({x:x*TS+16,y:y*TS+26,v:(x+y)%4,s:ri(0,2),o:ri(-3,3)})}
  // east: Far Lane, a row of houses for newcomers (two still standing empty after the fever), and the green
  bld(X1+1,Y0+2,7,7,'HOME',[1,3],{propId:'far_row_1'});bld(X1+12,Y0+2,8,7,'HOME',[1,2],{propId:'far_row_2'});
  bld(X1+1,Y0+13,7,6,'HOME',[1,3],{propId:'far_row_3'});bld(X1+12,Y0+13,8,6,'RUIN',[1,2],{propId:'far_row_4'});
  bld(X1+1,Y0+24,7,6,'HOME',[0,3],{propId:'far_row_5'});bld(X1+12,Y0+24,8,6,'HOME',[0,2],{propId:'far_row_6'});
  addStruct(X1+13,Y0+35,2,1,'crates');addStruct(X1+3,Y0+36,2,1,'hay');
  for(let yy=Y0+35;yy<Y0+37;yy++)for(let xx=X0+19;xx<X0+23;xx++)tile(xx,yy,T.CAR);cars.push({tx:X0+19,ty:Y0+35,h:1,v:2});
  fenceRing(X0+30,Y0+32,X0+51,Y0+39,[[X0+32,Y0+32],[X0+33,Y0+32],[X0+30,Y0+35],[X0+30,Y0+36]]);
  bld(X0+35,Y0+33,10,5,'TRADER',[1,2],{sign:'TRADING POST',propId:'trading_post'});
  for(let yy=Y0+33;yy<Y0+37;yy++)for(let xx=X0+49;xx<X0+51;xx++)tile(xx,yy,T.CAR);cars.push({tx:X0+49,ty:Y0+33,h:0,v:3});
  addStruct(X0+46,Y0+34,2,1,'crates');addStruct(X0+46,Y0+37,2,1,'crates');addStruct(X0+32,Y0+38,2,1,'crates');
  // the station sits outside the wall, between the gate and the tracks
  bld(X0+32,Y0+42,12,5,'STATION',[0,1],{sign:'TRAIN STATION',propId:'station'});for(let x=X0+29;x<=X0+46;x++)tile(x,RAIL_Y-1,T.FLOOR);
  // the holding cage by the south gate, and the gallows just outside it
  if(areaFree(SG-5,WY1+2,2,2,1)){const cg=addStruct(SG-5,WY1+2,2,2,'cage');CAGE={x:(cg.x+1)*TS,y:(cg.y+1)*TS+12}}
  if(areaFree(SG-14,WY1+3,3,2,1)){const gl=addStruct(SG-14,WY1+3,3,2,'gallows');GALLOWS={x:(gl.x+1.5)*TS,y:(gl.y+2)*TS+10}}
  if(!CAGE)CAGE={x:(X0+27)*TS+16,y:(WY1+2)*TS+16};if(!GALLOWS)GALLOWS={x:(SG-6)*TS+16,y:(WY1+6)*TS+16};
  // watchtowers: corners, sides, both gates; the northeast one has come down
  const tw=(x,y,k)=>addStruct(x,y,2,2,k);
  tw(A0,B0,'watch');const ne=tw(A1-1,B0,'watchB');tw(A0,Y1-1,'watch');tw(A1-1,Y1-1,'watch');tw(X0+45,B0,'watch');tw(X0+80,B0,'watch');tw(A1-1,Y0+14,'watch');tw(X0+15,Y1-1,'watch');tw(X0+70,Y1-1,'watch');tw(A0,Y0+6,'watch');
  tw(SG-2,Y1-1,'watchG');tw(SG+3,Y1-1,'watchG');tw(A0,Y0+17,'watchG');tw(A0,Y0+24,'watchG');tw(X0+18,B0,'watchG');tw(X0+21,B0,'watchG');tw(A1-1,Y0+17,'watchG');tw(A1-1,Y0+24,'watchG');
  // water tower just outside the northeast corner
  addStruct(A1+2,B0-9,5,5,'tower');
  // broken stretches of wall, tracked so quests can repair them later
  const brk=(id,name,pts)=>{const tiles=pts.filter(([x,y])=>map[idx(x,y)]===T.PAL).map(([x,y])=>idx(x,y));for(const i of tiles)BROKEN.add(i);WALL_REPAIRS.push({id,name,tiles,fixed:false})};
  const run=(x0,y0,x1,y1)=>{const o=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)o.push([x,y]);return o};
  brk('north','North wall',run(X0+4,B0,X0+9,B0));brk('east','East wall',run(A1,Y0+24,A1,Y0+28));brk('southwest','Southwest wall',run(X0+5,Y1,X0+9,Y1));brk('west','West wall',run(A0,Y0+29,A0,Y0+33));
  WALL_REPAIRS.push({id:'ne-tower',name:'Northeast watchtower',tower:ne,tiles:[],fixed:false});
  // stations: workbench in the workshop, bed and stash in your house
  stations.push({x:(X0+44)*TS+16,y:(Y0+4)*TS+16,kind:'bench',label:'Use the workbench'});
  stations.push({x:(X0+43)*TS+16,y:(Y0+26)*TS+16,kind:'stash',label:'Put your scrap in the stash'});
  stations.push({x:(X0+47)*TS+16,y:(Y0+26)*TS+16,kind:'bed',label:'Sleep until morning'});
  stations.push({x:(X0+25)*TS+16,y:(Y0+16)*TS+24,kind:'market',label:'Browse the market stalls'});
  stations.push({x:(X0+22)*TS+16,y:(Y0+15)*TS+18,kind:'bounty',label:'Read the bounty board'});
  stations.push({x:(X0+20)*TS+16,y:(Y0+18)*TS+16,kind:'water',label:'Draw water from the town pump'});
  // lamps and gate torches
  for(const [x,y] of [[X0+4,Y0+19],[X0+12,Y0+19],[X0+40,Y0+19],[X0+48,Y0+19],[X0+10,Y0+23],[X0+20,Y0+23],[X0+30,Y0+23],[X0+38,Y0+23],[X0+25,Y0+27],[X0+24,Y0+33],[X0+20,Y0+11],[X0+32,Y0+11],[X0+20,Y0+19],[X0+32,Y0+19],[X0+17,Y0+10],[X0+38,Y0+31],[X0+4,Y0+31],[X0+41,Y0+41],[X0+30,Y0+41]])torches.push({x:x*TS+16,y:y*TS+28,lamp:1});
  torches.push({x:(A0+1)*TS+8,y:(Y0+19)*TS+26},{x:(A0+1)*TS+8,y:(Y0+23)*TS+26},{x:(SG-1)*TS+16,y:(Y1-2)*TS+26},{x:(SG+3)*TS+16,y:(Y1-2)*TS+26});
  torches.push({x:(X0+19)*TS+16,y:(B0-2)*TS+26},{x:(X0+21)*TS+16,y:(B0-2)*TS+26});
  for(const [x,y] of [[A0+6,Y0+19],[A0+6,Y0+23],[X0+20,B0+6],[X1+9,Y0+12],[X1+9,Y0+23],[X1+9,Y0+31],[X0+31,B0+12]])torches.push({x:x*TS+16,y:y*TS+28,lamp:1});
  for(const [lx,ly] of [[X0+54,Y0+12],[X0+62,Y0+12],[X0+71,Y0+12],[X0+79,Y0+12],[X0+88,Y0+12],[X0+54,Y0+31],[X0+64,Y0+31],[X0+74,Y0+31],[X0+83,Y0+31],[X0+89,Y0+31],[X0+64,Y0+23],[X0+76,Y0+23],[X0+86,Y0+23]])torches.push({x:lx*TS+16,y:ly*TS+28,lamp:1});
  // furniture you can see but not loot (it belongs to somebody)
  const FW={BANK:['Cabinet','Locker','Locker'],TAVERN:['Shelf','Icebox','Pew','Pew'],CHURCH:['Pew','Pew','Pew','Cabinet'],WORKSHOP:['Crate','Locker','Shelf'],TRADER:['Shelf','Crate','Shelf','Icebox'],HOME:['Dresser','Trunk','Icebox'],PHOME:['Dresser','Icebox','Shelf'],RUIN:['Trunk','Cabinet'],BARN:['Hay','Feed bin','Hay'],STATION:['Pew','Pew','Locker'],TOWNHALL:['Desk','Cabinet','Shelf','Desk'],LANDOFFICE:['Desk','Cabinet','Trunk','Shelf'],COMMUNITY:['Pew','Pew','Cabinet','Crate'],LIBRARY:['Shelf','Shelf','Desk','Cabinet'],STORE:['Shelf','Crate','Icebox','Shelf'],BUTCHER:['Icebox','Shelf','Crate'],OUTFITTER:['Shelf','Trunk','Cabinet','Shelf'],GUNSMITH:['Shelf','Cabinet','Crate'],BOARDING:['Dresser','Shelf','Icebox','Trunk'],SMITHY:['Crate','Locker','Shelf'],LUMBER:['Crate','Crate','Shelf'],LAUNDRY:['Cabinet','Crate','Shelf'],HERALD:['Desk','Cabinet','Shelf']};
  for(const b of buildings){if(!b.ww)continue;const ks=FW[b.kind]||[];for(const kind of ks)for(let t2=0;t2<40;t2++){const cx=ri(b.x+1,b.x+b.w-2),cy=ri(b.y+1,b.y+b.h-2);if(map[idx(cx,cy)]!==T.FLOOR||wallish(tAt(cx,cy+1)))continue;
      let nearDoor=false,nearWall=false;for(let q=0;q<8;q++){const tt=tAt(cx+DX[q],cy+DY[q]);if(tt===T.DOOR)nearDoor=true;if(q<4&&tt===T.WALL)nearWall=true}
      if(nearDoor||!nearWall||DTILE.has(cy*MW+cx)||stations.some(s=>Math.abs(s.x/TS-cx-.5)<1.6&&Math.abs(s.y/TS-cy-.5)<1.6))continue;
      addDeco({tx:cx,ty:cy,x:cx*TS+16,y:cy*TS+16,kind,searched:b.kind==='RUIN'});break}}}
function repairWall(id){const r=WALL_REPAIRS.find(w=>w.id===id);if(!r||r.fixed)return;r.fixed=true;if(r.breached){for(const i of r.tiles)map[i]=T.PAL;r.breached=false}for(const i of r.tiles){BROKEN.delete(i);wallCache.delete(i)}if(r.tower)r.tower.kind='watch'}
