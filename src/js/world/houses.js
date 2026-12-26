// ---------- hand-drawn houses: real room layouts, set down after the map is made so nothing else in the county moves ----------
// Plans are drawn in letters. '#' wall, '+' door, '.' outside the house, any other letter is floor and names the room.
// A house is one building (one bIdx). The back wing is a second entry in `buildings` that only carries its roof (roofOf).
const HOUSE_ROOMS={k:{name:'Kitchen',paper:'#56583f',wain:'#6a6a4c'},p:{name:'Pantry',paper:'#6a6250',wain:'#7a725e'},w:{name:'Washroom',paper:'#4c5654',wain:'#66706a'},
  a:{name:'Parlor',paper:'#5a3430',wain:'#3a261c'},s:{name:'Sitting room',paper:'#4e4a30',wain:'#3e2e1e'},h:{name:'Hall',paper:'#54442e',wain:'#3a2a1c'},
  A:{name:'Bedroom',paper:'#3c4856',wain:'#46382a'},B:{name:'Bedroom',paper:'#54444c',wain:'#46382a'},c:{name:'Closet',paper:'#40382c'},b:{name:'Back room',paper:'#4c4838',wain:'#3a2e20'},t:{name:'Box room',paper:'#40382c'},
  d:{name:'Dining room',paper:'#54503a',wain:'#3a2a1c'},l:{name:'Living room',paper:'#5a5236',wain:'#3a2a1c'},o:{name:'Archway',paper:'#54503a'},T:{name:'Bathroom',paper:'#56605c',wain:'#7a827c'},
  r:{name:'Root store',stone:1},m:{name:'Cellar',stone:1}};
// the front wall: window centers in from each end, porch inset and depth, and the porch roof's height at the wall and at its lip
const BUNG={x0:14,x1:338,out:40,beam:104,rise:44,main:92};   // the bungalow's porch: left and right edge, depth, height of its beam, rise of its gable, rise of the main gable
const FRONT={win:[86,160],porchIn:52,porchOut:46,porchTop:116,porchLip:64};   // window centers from each end; porch inset, depth, roof heights
const TFARM={body:{y:12,w:17,h:10,st:2,up:112,mat:5,paint:'#8a8478',deck:[14,5,3,7]},wing:{x:4,y:0,w:10,h:13},frontDoor:[8,21],loot:4,
 rooms:[{r:'k',x:5,y:5,w:8,h:7,winW:[1.1,5],east:4},{r:'a',x:1,y:13,w:5,h:8,winW:[1.3,4.6]},{r:'h',x:7,y:13,w:3,h:8},{r:'s',x:11,y:13,w:5,h:8,winE:[1.3,4.6]}],
 frontWin:[[86,1],[160,1],[384,0],[458,0]],   // window centers along the front wall, and whether each is boarded
 ground:[
  '....##########...',
  '....#pppp#www#...',
  '....#pppp#www#...',
  '....#pppp#www#...',
  '....###+###+##...',
  '....#kkkkkkkk#...',
  '....#kkkkkkkk#...',
  '....#kkkkkkkk#...',
  '....#kkkkkkkk#...',
  '....#kkkkkkkk+...',
  '....#kkkkkkkk#...',
  '....#kkkkkkkk#...',
  '#####+#####+#####',
  '#aaaaa#hhh#sssss#',
  '#aaaaa#hhh#sssss#',
  '#aaaaa#hhh#sssss#',
  '#aaaaa#hhh#sssss#',
  '#aaaaa#hhh#sssss#',
  '#aaaaa+hhh+sssss#',
  '#aaaaa#hhh#sssss#',
  '#aaaaa#hhh#sssss#',
  '########+########'],
 up:[
  '....##########...',
  '....#tttttttt#...',
  '....#tttttttt#...',
  '....#tttttttt#...',
  '....#####+####...',
  '....#bbbbbbbb#...',
  '....#bbbbbbbb#...',
  '....#bbbbbbbb#...',
  '....#bbbbbbbb#...',
  '....#bbbbbbbb#...',
  '....#bbbbbbbb#...',
  '....#bbbbbbbb#...',
  '#########+#######',
  '#AAAAA#hhh#BBBBB#',
  '#AAAAA#hhh#BBBBB#',
  '#AAAAA#hhh#BBBBB#',
  '#AAAAA#hhh#BBBBB#',
  '#AAAAA+hhh+BBBBB#',
  '#AAAAA#hhh#BBBBB#',
  '#AAAAA#####BBBBB#',
  '#AAAAA#ccc+BBBBB#',
  '#################'],
 cellar:[
  '#############',
  '#rrrrrrrrrrr#',
  '#rrrrrrrrrrr#',
  '#rrrrrrrrrrr#',
  '#######+#####',
  '#mmmmmmmmmmm#',
  '#mmmmmmmmmmm#',
  '#mmmmmmmmmmm#',
  '#mmmmmmmmmmm#',
  '#mmmmmmmmmmm#',
  '#############'],
 stairs:{up:[7,13],down:[5,8],hatch:[17,18],cellarUp:[2,5],cellarHatch:[10,5]},
 // [floor, x, y, piece, lootable place]  (no place = just furniture)
 things:[
  ['ground',5,5,'Cabinet','FARMHOUSE',{art:'Cupboard',ox:14}],['ground',9,5,'Range',0,{art:'Range',ox:-4}],['ground',10,5,'Crate',0,{art:'WoodBox',ox:4}],['ground',12,5,'Icebox',0,{art:'Icebox',ox:1}],
  ['ground',9,7,'Chair',0,{art:'Chair',ox:6,oy:11}],['ground',9,8,'Table',0,{art:'Table',ox:-4,oy:2}],['ground',11,10,'Chair',0,{art:'ChairDown',ox:-20}],['ground',5,10,'Washstand',0,{art:'WaterStand',ox:0,oy:8}],['ground',12,10,'Crate',0,{art:'Basket',ox:3,oy:12}],
  ['ground',5,1,'Shelf','PANTRY'],['ground',6,1,'Shelf'],['ground',8,1,'Shelf','PANTRY'],['ground',5,3,'Crate'],
  ['ground',10,1,'Washstand'],['ground',12,1,'Cabinet','WASHROOM'],
  ['up',2,14,'IronBed'],['up',4,13,'Dresser','UPSTAIRS'],['up',1,17,'Washstand'],['up',3,17,'Rug'],['up',2,20,'Trunk',0,{art:'SteamerTrunkBack',oy:-4}],['up',4,20,'Chair',0,{art:'ChairBack',oy:-2}],
  ['up',14,14,'IronBed'],['up',11,13,'Wardrobe'],['up',12,13,'Dresser','UPSTAIRS'],['up',13,17,'Rug'],['up',8,20,'Trunk','UPSTAIRS',{art:'SteamerTrunkBack',oy:-4}],
  ['up',7,6,'IronBed'],['up',11,5,'Desk'],['up',11,6,'Chair',0,{art:'ChairBack',oy:2}],['up',9,8,'Rug'],['up',5,10,'Footlocker','UPSTAIRS'],
  ['up',5,1,'Trunk','UPSTAIRS'],['up',7,1,'Crate'],['up',12,2,'Trunk'],['up',11,1,'Bookshelf'],
   ['cellar',1,1,'Shelf'],['cellar',2,1,'Shelf','PANTRY'],['cellar',4,1,'Shelf'],['cellar',10,1,'Shelf'],['cellar',11,3,'Crate'],
  ['cellar',5,5,'Cabinet'],['cellar',11,8,'Crate'],['cellar',1,9,'Trunk','CELLAR',{art:'SteamerTrunkBack',ox:6,oy:-4}]],
 windows:{ground:[[6,0],[11,0],[2,12],[14,12]],up:[[7,0],[11,0],[2,12],[14,12]]}};
// a standard bungalow, 1910s to 1930: living and dining room in front, kitchen behind, two bedrooms down one side with the bath between
const BUNGALOW={body:{y:0,w:16,h:20,st:1,up:0,mat:2,paint:'#6b7058'},frontDoor:[6,19],loot:3,bungalow:1,
 rooms:[{r:'k',x:1,y:1,w:7,h:5,winW:[3.7]},{r:'B',x:9,y:1,w:6,h:5,winE:[1.7]},{r:'d',x:1,y:7,w:7,h:5,winW:[1.7]},{r:'h',x:9,y:7,w:2,h:5},{r:'T',x:12,y:7,w:3,h:5,winE:[.8]},{r:'o',x:3,y:12,w:2,h:1},{r:'l',x:1,y:13,w:7,h:6,winW:[1.7]},{r:'A',x:9,y:13,w:6,h:6,winE:[1.7]}],
 frontWin:[[56,0],[96,1],[136,0],[364,1],[404,1]],
 ground:[
  '################',
  '#kkkkkkk#BBBBBB#',
  '#kkkkkkk#BBBBBB#',
  '+kkkkkkk#BBBBBB#',
  '#kkkkkkk#BBBBBB#',
  '#kkkkkkk#BBBBBB#',
  '####+####+######',
  '#ddddddd#hh#TTT#',
  '#ddddddd#hh#TTT#',
  '#ddddddd+hh#TTT#',
  '#ddddddd#hh+TTT#',
  '#ddddddd#hh#TTT#',
  '###oo#####+#####',
  '#lllllll#AAAAAA#',
  '#lllllll#AAAAAA#',
  '#lllllll#AAAAAA#',
  '#lllllll+AAAAAA#',
  '#lllllll#AAAAAA#',
  '#lllllll#AAAAAA#',
  '######+#########'],
 things:[],windows:{}};
// Which way things face: a piece with a front (couch, desk, dresser, trunk, chair) turns its back to the wall it stands against. Against a south wall use its Back picture, beside a table or side wall East or West (the way it faces).
// bars: doors somebody shut for good (see world/barricades.js). prize is the search spot behind it that always holds something decent.
// keep: this room may be keeping something in (see world/kept-in.js). at is any tile inside it.
// One floor plan, many homes. Each look gives rooms (by plan letter) a style from render/room-looks.js and its own furniture.
// Keep the searchable pieces the same number in every look (here a desk or crate in the parlor and a trunk or crate in the sitting room).
const PUT=(x,y,kind,art,ox,oy,place)=>['ground',x,y,kind,place||0,{art,ox:ox||0,oy:oy||0}];
const LOOKS={
  family:{art:{k:'kitchen',a:'parlorFamily',h:'hallFamily',s:'sittingFamily'},bars:[
      {f:'cellar',x:7,y:4,t:'chain',side:'S',tag:'Somebody chained the root store.',key:'root',keyText:'A brass key on a loop of string. The paper tag says ROOT STORE.',keyIn:[['ground',2,20],['up',4,13],['ground',12,1]],prize:['cellar',2,1],keep:{at:[4,2],mix:'small'}},
      {f:'up',x:9,y:4,t:'planks',side:'S',prize:['up',5,1],keep:{at:[6,2]}}
    ],things:[
    PUT(2,13,'Piano','Piano'),PUT(2,14,'Chair','Stool',2,0),PUT(4,13,'Bookshelf','Bookcase',-10),PUT(3,17,'Sofa','SetteeBack',4,10),PUT(3,16,'Table','OvalTable',0,2),PUT(1,16,'Armchair','ArmchairEast',4,4),PUT(2,20,'Desk','WritingDeskBack',-6,-4,'FARMHOUSE'),
    PUT(9,13,'Clock','TallClock',2),PUT(8,13,'Wardrobe','CoatTree',12),
    PUT(12,13,'Radio','RadioSet',8),PUT(14,13,'ColdStove','Heater',2),PUT(15,13,'Crate','WoodBox',2,2),PUT(13,17,'Sofa','CouchBack',6,10),PUT(13,16,'Table','LowTable',6,0),PUT(15,15,'Armchair','RockerWest',0,10),PUT(15,20,'Trunk','SteamerTrunkBack',-4,-4,'FARMHOUSE')]},
  squat:{art:{k:'kitchen',a:'parlorSquat',h:'hallSquat',s:'sittingSquat'},bars:[
      {f:'ground',x:8,y:21,t:'planks',side:'N'},
      {f:'up',x:6,y:17,t:'wedge',side:'W',piece:[5,17,'Dresser','BureauEast',4,2],to:[-6,52],prize:['up',4,13],keep:{at:[2,18],mix:'hiding'}},
      {f:'cellar',x:7,y:4,t:'planks',side:'S',prize:['cellar',2,1],keep:{at:[4,2],mix:'many'}}
    ],things:[
    PUT(3,13,'Bookshelf','ShelfDown',-14,4),PUT(1,14,'Barrel','OilBarrel',4,-2),PUT(2,18,'Crate','CandleBox',14,-4),PUT(1,20,'Crate','PackCrate',4,-12,'FARMHOUSE'),PUT(4,20,'Chair','ChairDown',4,-8),
    PUT(9,14,'Chair','ChairDown',-4,0),PUT(9,20,'Crate','PackCrate',4,-12),
    PUT(14,13,'ColdStove','Heater',2),PUT(15,14,'Crate','PackCrate',0,-12),PUT(12,18,'Crate','CandleBox',0,8),PUT(15,17,'Barrel','OilBarrel',2,0),PUT(14,20,'Table','Bench',-14,-6),PUT(15,20,'Crate','PackCrate',2,-12,'FARMHOUSE')]},
  poor:{art:{k:'kitchen',a:'parlorPoor',h:'hallPoor',s:'sittingPoor'},bars:[
      {f:'ground',x:7,y:4,t:'chain',side:'S',tag:'The pantry is chained shut.',key:'pantry',keyText:'A small key, sewn into the lining. It would fit a padlock.',keyIn:[['ground',12,1],['ground',2,20],['ground',15,20]],prize:['ground',8,1],keep:{at:[8,2],mix:'none'}},
      {f:'up',x:10,y:17,t:'planks',side:'W',prize:['up',12,13],keep:{at:[12,18]}}
    ],things:[
    PUT(2,13,'Table','Sewing',0),PUT(3,14,'Chair','ChairBack',-30,8),PUT(4,13,'Crate','Cradle',-6,2),PUT(2,17,'Chair','Rocker',0,0),PUT(4,17,'Table','CandleBox',0,0),PUT(2,20,'Trunk','SteamerTrunkBack',-6,-4,'FARMHOUSE'),
    PUT(8,14,'Table','Bench',14,-8),
    PUT(14,13,'ColdStove','Heater',2),PUT(15,13,'Crate','WoodBox',2,2),PUT(13,17,'Table','Table',6,2),PUT(12,16,'Chair','Chair',10,10),PUT(14,16,'Chair','Chair',4,10),PUT(15,20,'Crate','PackCrate',2,-12,'FARMHOUSE'),PUT(12,20,'Crate','Basket',0,-6)]},
  // ---- the bungalow
  // a schoolteacher who lived alone, and left in a hurry with one bag
  teacher:{art:{k:'kitchenTeacher',d:'diningTeacher',o:'archTeacher',l:'livingTeacher',h:'hallTeacher',T:'bathTeacher',A:'bedTeacher',B:'spareTeacher'},bars:[
      {f:'ground',x:6,y:19,t:'chain',side:'S',tag:'She locked up behind her. She meant to come back.',key:'teacher',keyText:'A door key on a nail, under a coffee can. She left it for somebody.',keyIn:[['out']],prize:['ground',9,1],keep:{at:[4,17],mix:'house'}},
      {f:'ground',x:0,y:3,t:'planks',side:'W'}
    ],things:[
    PUT(3,12,'Arch','Archway',16,3),
    PUT(2,1,'Cabinet','Hoosier',6,0,'PANTRY'),PUT(5,1,'ColdStove','GasRange',4,0),PUT(7,1,'Washstand','KitchenSink',-10,0),PUT(3,3,'Table','Table',0,8),PUT(5,3,'Chair','ChairWest',-2,4),
    PUT(1,7,'Radio','Phonograph',2,0),PUT(6,7,'Cabinet','Sideboard',-2,0,'FARMHOUSE'),PUT(4,9,'Table','DiningTable',0,10),PUT(2,9,'Chair','ChairEast',4,4),PUT(6,9,'Chair','ChairWest',-2,4),PUT(4,8,'Chair','Chair',-12,14),
    PUT(1,13,'Bookshelf','Bookcase',4,0),PUT(6,13,'ColdStove','Hearth',2,-4),PUT(6,15,'Armchair','ArmchairWest',-8,-4),PUT(3,16,'Sofa','CouchBack',4,0),PUT(3,15,'Table','LowTable',4,-6),PUT(1,13,'Bookshelf','BookStack',36,6),PUT(2,18,'Desk','WritingDeskBack',-6,-2,'FARMHOUSE'),
    PUT(11,13,'Bed','BedMade',20,42),PUT(13,13,'Table','NightStand',-6,-2),PUT(14,13,'Dresser','Bureau',-6,0,'UPSTAIRS'),PUT(13,18,'Trunk','SteamerTrunkBack',12,-4),
    PUT(9,1,'Wardrobe','Wardrobe',8,0,'UPSTAIRS'),PUT(13,1,'Bed','CotFrame',14,30),PUT(11,1,'Table','Sewing',4,0),
    PUT(12,7,'Washstand','Basin',2,0,'WASHROOM'),PUT(14,7,'Toilet','Toilet',-2,0),PUT(13,11,'Tub','Tub',6,0)]},
  // the last stand: everything heavy went against the front of the house
  siege:{art:{k:'kitchenSiege',d:'diningSiege',o:'archSiege',l:'livingSiege',h:'hallSiege',T:'bathSiege',A:'bedSiege',B:'spareSiege'},bars:[
      {f:'ground',x:6,y:19,t:'wedge',side:'N',piece:[6,18,'Sofa','CouchBack',0,0],to:[-30,-46]},
      {f:'ground',x:10,y:12,t:'planks',side:'S'},
      {f:'ground',x:8,y:16,t:'wedge',side:'E',piece:[9,16,'Dresser','BureauEast',-4,8],to:[8,50],prize:['ground',13,18],keep:{at:[12,17],mix:'hiding'}},
      {f:'ground',x:11,y:10,t:'planks',side:'W',prize:['ground',12,7],keep:{at:[13,9],mix:'small'}}
    ],things:[
    PUT(3,12,'Arch','Archway',16,3),
    PUT(2,1,'Cabinet','Hoosier',6,0,'PANTRY'),PUT(5,1,'ColdStove','GasRange',4,0),PUT(7,1,'Washstand','KitchenSink',-10,0),PUT(3,4,'Barrel','OilBarrel',-30,-6),PUT(6,4,'Chair','ChairDown',0,0),
    PUT(6,7,'Shelf','ShelfDown',0,6),PUT(4,9,'Table','DiningTable',0,10),PUT(2,9,'Crate','CandleBox',10,4),PUT(6,10,'Crate','PackCrate',-4,0,'FARMHOUSE'),PUT(4,8,'Chair','Chair',-12,14),
    PUT(6,13,'ColdStove','Hearth',2,-4),PUT(3,18,'Bookshelf','BookcaseBack',14,0),PUT(2,18,'Bookshelf','ShelfDown',-12,0),PUT(1,16,'Crate','PackCrate',4,0,'FARMHOUSE'),PUT(2,16,'Crate','CandleBox',14,0),
    PUT(13,13,'Bed','CotFrame',-6,30),PUT(13,18,'Wardrobe','WardrobeBack',-10,0,'UPSTAIRS'),PUT(9,14,'Chair','ChairDown',6,6),
    PUT(9,1,'Trunk','SteamerTrunk',8,-4,'UPSTAIRS'),PUT(12,3,'Bed','CotFrame',20,16),PUT(14,1,'Crate','PackCrate',2,-6),
    PUT(12,7,'Washstand','Basin',2,0,'WASHROOM'),PUT(14,7,'Toilet','Toilet',-2,0),PUT(13,11,'Tub','Tub',6,0)]}};
const letterAt=(b,x,y)=>{const r=b&&b.plan&&b.plan[y-b.py];return r?r[x-b.px]:''};
const roomAt=(b,x,y)=>{const r=b&&b.plan&&b.plan[y-b.py];return r?HOUSE_ROOMS[r[x-b.px]]||null:null};
// strip: where on the hidden strip its upstairs and cellar go, for a second copy of the same house
function placeHouse(P0,hx,hy,look,strip=[4,30]){const LK=LOOKS[look];const keep=seed;seed=(hx*7919+hy*104729)|0;const E={},DR=[];
  const lay=(rows,ox,oy,b)=>{const bi=buildings.length;buildings.push(b);Object.assign(b,{plan:rows,px:ox,py:oy});
    rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i];if(c==='.')continue;const k=idx(ox+i,oy+j);map[k]=c==='#'?T.WALL:c==='+'?T.DOOR:T.FLOOR;bIdx[k]=bi;doorOpen[k]=0;if(c==='+')DR.push([ox+i,oy+j])}});return bi};
  const BD=P0.body,W=BD.w,HH=P0.ground.length;
  // yard: clear the brush, then the house
  for(let y=hy-4;y<hy+HH+5;y++)for(let x=hx-5;x<hx+W+9;x++){const k=idx(x,y);if(map[k]===T.TREE)map[k]=T.GROUND}
  const fd={x:hx+P0.frontDoor[0],y:hy+P0.frontDoor[1],side:1},b={x:hx,y:hy+BD.y,w:W,h:BD.h,brick:false,patches:[],doors:[fd],kind:'FARMHOUSE',farm:1,st:BD.st,up:BD.up,house:1,face:P0.bungalow?2:1,frontWin:P0.frontWin,porchOut:P0.bungalow?BUNG.out:FRONT.porchOut};
  const bi=lay(P0.ground,hx,hy,b);Object.assign(b,{mat:BD.mat,roof:'gable',porch:false,chim:false,rug:false,paint:BD.paint,paper:'#4e4436'});if(BD.deck)b.deck=[hx+BD.deck[0],hy+BD.deck[1],BD.deck[2],BD.deck[3]];
  const O={ground:[hx,hy,bi]};let u=null,c=null;
  if(P0.wing)buildings.push({x:hx+P0.wing.x,y:hy+P0.wing.y,w:P0.wing.w,h:P0.wing.h,patches:[],doors:[],kind:'WING',farm:1,st:2,up:112,house:1,roofOf:b,mat:5,roof:'gable',chim:true,rug:false,paint:b.paint,paper:b.paper});
  // upstairs and cellar go in the hidden strip, in its empty bottom rows
  if(P0.up){const sy=MH-30;u={x:strip[0],y:sy,w:17,h:22,patches:[],doors:[],upper:1,base:b,level:2,kind:'UPPER',house:1,mat:5,roof:'flat',paper:b.paper,paint:b.paint,rug:false};
    c={x:strip[1],y:sy,w:13,h:11,patches:[],doors:[],upper:1,base:b,level:0,kind:'UPPER',house:1,mat:3,roof:'flat',paper:b.paper,paint:b.paint,rug:false,cellar:1};
  const ui=lay(P0.up,u.x,u.y,u),ci=lay(P0.cellar,c.x,c.y,c);
  Object.assign(O,{up:[u.x,u.y,ui],cellar:[c.x,c.y,ci]});const S=P0.stairs;
  const st=(f,p,dir,lvl,o)=>({x:(O[f][0]+p[0])*TS+16,y:(O[f][1]+p[1])*TS+16,tx:O[f][0]+p[0],ty:O[f][1]+p[1],dir,lvl,...o});
  const link=(a,d)=>{a.to=d;d.to=a;STAIRS.push(a,d)};
  link(st('ground',S.up,'up',null,{art:'StairUp'}),st('up',S.up,'down',u));
  link(st('ground',S.down,'down',null,{label:'Go down to the cellar',art:'CellarHole'}),st('cellar',S.cellarUp,'up',c,{label:'Go up to the kitchen'}));
  link(st('ground',S.hatch,'down',null,{hatch:1,label:'Go down the cellar steps'}),st('cellar',S.cellarHatch,'up',c,{label:'Climb out to the yard'}));
  UPZ.push(u,c)}
  for(const [f,x,y,kind,place,m] of [...P0.things,...LK.things]){const tx=O[f][0]+x,ty=O[f][1]+y,o={tx,ty,x:tx*TS+16+(m&&m.ox||0),y:ty*TS+16+(m&&m.oy||0),kind,searched:false};if(m&&m.art)o.art=m.art;if(place)addCont({...o,b:O[f][2],place});else addDeco(o)}
  for(const f in P0.windows)for(const [x,y] of P0.windows[f])winSet.add(idx(O[f][0]+x,O[f][1]+y));
  // out in the yard: no telephone poles through the parlor
  const inYard=q=>q.x>(hx-5)*TS&&q.x<(hx+24)*TS&&q.y>(hy-4)*TS&&q.y<(hy+27)*TS;for(let k=poles.length-1;k>=0;k--)if(inYard(poles[k]))poles.splice(k,1);for(let k=poleLines.length-1;k>=0;k--)if(poleLines[k].some(inYard))poleLines.splice(k,1);
  const yard=(x,y,w,h,k)=>{if(areaFree(hx+x,hy+y,w,h,0))return addStruct(hx+x,hy+y,w,h,k)};
  yard(-4,2,1,1,'outhouse');addCont({tx:hx-4,ty:hy+3,x:(hx-4)*TS+16,y:(hy+3)*TS+4,kind:'Outhouse',place:'OUTHOUSE',hidden:1,searched:false,outOf:E});
  if(P0.bungalow){for(let y=2;y<5;y++)for(let x=-3;x<0;x++)map[idx(hx+x,hy+y)]=T.DIRT;for(let y=HH;y<HH+7;y++)for(let x=1;x<11;x++)if(y<HH+2||x>4&&x<8)map[idx(hx+x,hy+y)]=T.DIRT;for(const [x,y] of [[-4,11],[19,5],[18,22]])map[idx(hx+x,hy+y)]=T.TREE;
    for(let x=hx-5;x<=hx+W+4;x++)if(x<hx+4||x>hx+8)map[idx(x,hy+HH+5)]=T.FENCE}
  else{yard(20,3,3,1,'tank');yard(-4,8,2,1,'hay');mills.push({tx:hx+22,ty:hy+1,x:(hx+22)*TS+16,y:(hy+1)*TS+28,ph:1});map[idx(hx+22,hy+1)]=T.STRUCT;
  for(let y=hy+24;y<hy+30;y++)for(const x of [hx+7,hx+8,hx+9])if(map[idx(x,y)]===T.GROUND)map[idx(x,y)]=T.DIRT;
  for(let y=22;y<24;y++)for(let x=1;x<16;x++)map[idx(hx+x,hy+y)]=T.DIRT;for(let y=5;y<12;y++)for(let x=14;x<17;x++)map[idx(hx+x,hy+y)]=T.DIRT;   // nothing grows through the porches
  for(const [x,y] of [[-5,15],[23,11],[21,22],[-3,23]])map[idx(hx+x,hy+y)]=T.TREE;
  for(let x=hx-5;x<=hx+24;x++)if(x<hx+6||x>hx+10)map[idx(x,hy+26)]=T.FENCE}
  // winW and winE: windows in the west and east walls, in tiles down from the top of the room. east: a door to the outside on that side
  b.art=LK.art;E.look=look;E.bars=LK.bars;E.plan=P0;E.art=P0.rooms.map(q=>({...q,f:'ground',art:LK.art[q.r],x:hx+q.x,y:hy+q.y}));
  E.b=b;E.u=u;E.c=c;E.doors=DR;E.at=O;seed=keep;return E}
// the cheat panel can swap the test houses between looks; the choice is read when the game loads
const LOOKS_OF=[['family','squat','poor'],['teacher','siege']],TEST_LOOK=LOOKS_OF.map((l,i)=>{try{const v=localStorage.getItem('sallowTestLook'+i);return l.includes(v)?v:l[0]}catch(e){return l[0]}});
const HOUSES=[placeHouse(TFARM,14,1571,TEST_LOOK[0]),placeHouse(BUNGALOW,16,1535,TEST_LOOK[1])];
