// ---------- floor plans for the building catalog ----------
// Letters as in world/houses.js: '#' wall, '+' door, any other letter is floor and names the room (ROOM_KIND below). The last row is the front wall and faces the road.
// A plan is only walls and doors. The furnisher (world/furnish.js) fills the rooms and the painter (render/building-fronts.js) does the outside, so one plan makes many different buildings.
// Every door is drawn once here; opts.mirror flips the whole building left to right.
Object.assign(HOUSE_ROOMS,{C:{name:'Bedroom',paper:'#50483a',wain:'#46382a'},D:{name:'Bedroom',paper:'#4a4a3a',wain:'#46382a'},v:{name:'Cabin',paper:'#4a3a28',wain:'#3a2c1e'},S:{name:'Shop',paper:'#54503a',wain:'#3a2a1c'},K:{name:'Stockroom',paper:'#40382c'},O:{name:'Office',paper:'#4c4838',wain:'#3a2e20'},
  E:{name:'Kitchen',paper:'#56583f',wain:'#6a6a4c'},Y:{name:'Barn',paper:'#3e3022'},G:{name:'Tack room',paper:'#3e3022'},J:{name:'Feed room',paper:'#3e3022'},R:{name:'Schoolroom',paper:'#5a5a44',wain:'#3a2a1c'},W:{name:'Cloakroom',paper:'#54503a',wain:'#3a2a1c'},
  N:{name:'Church',paper:'#5a5a44',wain:'#3a2a1c'},V:{name:'Entry',paper:'#54503a',wain:'#3a2a1c'},Q:{name:'Vestry',paper:'#4c4838',wain:'#3a2e20'},L:{name:'Lobby',paper:'#54503a',wain:'#3a2a1c'},X:{name:'Vault',paper:'#3a3c40'},Z:{name:'Pool room',paper:'#4c4838',wain:'#3a2e20'},H:{name:'Hidden room',paper:'#40382c'},I:{name:'Smithy',paper:'#3e3022'},U:{name:'Repair bay',paper:'#3e3022'},F:{name:'Bedroom',paper:'#50483a',wain:'#46382a'}});
const ROOM_KIND={k:'kitchen',E:'kitchen',l:'living',a:'living',s:'living',d:'dining',A:'bed',B:'bed',C:'bed',D:'bed',T:'bath',h:'hall',b:'back',p:'pantry',v:'cabin',S:'shop',K:'stock',O:'office',Y:'barn',G:'tack',J:'feed',R:'school',W:'cloak',N:'nave',V:'cloak',Q:'office',L:'lobby',X:'vault',Z:'pool',H:'hidden',I:'smithy',U:'bay',F:'bed'};
// privy: how many outhouses stand beside it (anything without a bathroom needs one, a school needs two). farm: no gas line, so never a gas stove. sideWin: side windows for a room, in tiles from its top, drawn tall
const PLANS={
  // four rooms under one pointed roof: the cheap square house of the 1900s and 1910s
  pyramid:{name:'Pyramid-roof cottage',privy:1,loot:3,yard:'house',ground:[
    '################','#kkkkkkk#BBBBBB#','#kkkkkkk#BBBBBB#','#kkkkkkk#BBBBBB#','+kkkkkkk+BBBBBB#','#kkkkkkk#BBBBBB#','#kkkkkkk#BBBBBB#',
    '##+########+####',
    '#lllllll#AAAAAA#','#lllllll#AAAAAA#','#lllllll#AAAAAA#','#lllllll+AAAAAA#','#lllllll#AAAAAA#','#lllllll#AAAAAA#','#####+##########'],
    out:{roof:'hip',rise:74,porch:{x0:10,x1:310,out:40,beam:102,rise:26,shape:'hip',posts:4,kind:'turned'}}},
  // one room wide, three deep, every door in a line
  shotgun:{name:'Shotgun house',privy:1,loot:2,yard:'narrow',ground:[
    '###+#####','#kkkkkkk#','#kkkkkkk#','#kkkkkkk#','#kkkkkkk#','#kkkkkkk#','#####+###','#AAAAAAA#','#AAAAAAA#','#AAAAAAA#','#AAAAAAA#','#AAAAAAA#','#AAAAAAA#','#####+###','#lllllll#','#lllllll#','#lllllll#','#lllllll#','#lllllll#','#lllllll#','#####+###'],
    out:{roof:'gable',rise:70,vent:1,porch:{x0:2,x1:286,out:38,beam:102,rise:22,shape:'hip',posts:3,kind:'square'}}},
  // two floors, four rooms up and four down, near enough
  foursquare:{name:'Small foursquare',loot:4,st:2,yard:'house',ground:[
    '################','#kkkkkk#ddddddd#','#kkkkkk#ddddddd#','#kkkkkk+ddddddd#','+kkkkkk#ddddddd#','#kkkkkk#ddddddd#','#kkkkkk#ddddddd#',
    '####+######oo###',
    '#hhhhh#llllllll#','#hhhhh#llllllll#','#hhhhh#llllllll#','#hhhhh+llllllll#','#hhhhh#llllllll#','#hhhhh#llllllll#','###+############'],
    up:['################','#BBBBBB#CCCCCCC#','#BBBBBB#CCCCCCC#','#BBBBBB#CCCCCCC#','#BBBBBB#CCCCCCC#','#BBBBBB#CCCCCCC#','####+######+####','#hhhhhhhhhhhhhh#','#hhhhhhhhhhhhhh#','#hhhhhhhhhhhhhh#','##+######+######','#TTTT#AAAAAAAAA#','#TTTT#AAAAAAAAA#','#TTTT#AAAAAAAAA#','#TTTT#AAAAAAAAA#','################'],
    stairs:{up:[1,8],top:[1,7]},
    out:{roof:'hip',rise:70,dormer:1,porch:{x0:6,x1:506,out:44,beam:102,rise:24,shape:'hip',posts:4,kind:'pier'}}},
  // two floors with the narrow end to the road and the stairs down one side
  gablefront:{name:'Gable-front house',privy:1,loot:4,st:2,yard:'house',ground:[
    '###+#########','#kkkkkkkkkkk#','#kkkkkkkkkkk#','#kkkkkkkkkkk#','#kkkkkkkkkkk#','#kkkkkkkkkkk#',
    '###+####+####',
    '#hhhh#dddddd#','#hhhh#dddddd#','#hhhh#dddddd#','#hhhh+dddddd#','#hhhh#dddddd#','#hhhh#dddddd#','#hhhh###+####','#hhhh#aaaaaa#','#hhhh#aaaaaa#','#hhhh#aaaaaa#','#hhhh+aaaaaa#','#hhhh#aaaaaa#','#hhhh#aaaaaa#','###+#########'],
    up:['#############','#BBBBBBBBBBB#','#BBBBBBBBBBB#','#BBBBBBBBBBB#','#BBBBBBBBBBB#','#BBBBBBBBBBB#','###+#########','#hhhh#CCCCCC#','#hhhh#CCCCCC#','#hhhh+CCCCCC#','#hhhh#CCCCCC#','#hhhh#CCCCCC#','#hhhh########','#hhhh#AAAAAA#','#hhhh#AAAAAA#','#hhhh+AAAAAA#','#hhhh#AAAAAA#','#hhhh#AAAAAA#','#hhhh#AAAAAA#','#############'],
    stairs:{up:[1,7],top:[1,7]},
    out:{roof:'gable',rise:120,attic:1,porch:{x0:20,x1:396,out:36,beam:102,rise:20,shape:'shed',posts:4,kind:'turned',lace:1}}},
  // low and wide with a deep porch: the house everybody built after 1910
  bungalow:{name:'Bungalow',loot:3,yard:'house',ground:BUNGALOW.ground,
    out:{roof:'gable',rise:88,attic:1,porch:{x0:6,x1:400,out:46,beam:100,rise:24,shape:'shed',posts:3,kind:'pier'}}},
  // hired man's house: two rooms and a lean-to
  tenant:{name:'Tenant house',privy:1,farm:1,loot:2,yard:'house',ground:[
    '##############','#kkkkkkk#bbbb#','#kkkkkkk#bbbb#','+kkkkkkk+bbbb#','#kkkkkkk#bbbb#','#kkkkkkk#bbbb#','###+##########','#llllll#AAAAA#','#llllll#AAAAA#','#llllll#AAAAA#','#llllll+AAAAA#','#llllll#AAAAA#','#llllll#AAAAA#','####+#########'],
    out:{roof:'side',rise:66,chim:'mid',porch:{x0:70,x1:378,out:34,beam:102,rise:20,shape:'shed',posts:3,kind:'square'}}},
  // logs, one room, a shed behind for wood and food
  cabin:{name:'Log cabin',privy:1,farm:1,loot:2,yard:'bare',ground:[
    '###########','#ppppppppp#','#ppppppppp#','#ppppppppp#','######+####','#vvvvvvvvv#','#vvvvvvvvv#','#vvvvvvvvv#','#vvvvvvvvv#','#vvvvvvvvv#','#vvvvvvvvv#','#####+#####'],
    out:{roof:'side',rise:58,wall:'log',chim:'stone',door:'plank',stoop:'stone'}},
  // a wooden shop with a tall square front to make it look bigger than it is
  general:{name:'General store',loot:4,yard:'shop',shop:'general',ground:[
    '###+###########','#KKKKKKKK#OOOO#','#KKKKKKKK#OOOO#','#KKKKKKKK+OOOO#','#KKKKKKKK#OOOO#','#KKKKKKKK#OOOO#','###+###########','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#SSSSSSSSSSSSS#','#######+#######'],
    out:{roof:'false',rise:92,parapet:86,sign:'GENERAL STORE',show:1,porch:{x0:8,x1:472,out:42,beam:116,rise:10,shape:'shed',posts:5,kind:'square',bare:1}}},
  // a 25-foot brick storefront, one slice of Main Street
  drug:{name:'Drugstore',loot:4,yard:'shop',shop:'drug',party:1,ground:[
    '###+#######','#KKKKK#OOO#','#KKKKK#OOO#','#KKKKK+OOO#','#KKKKK#OOO#','#KKKKK#OOO#','###+#######','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#####+#####'],
    out:{roof:'flat',rise:0,parapet:60,wall:'brick',sign:'DRUGS',show:1,cornice:'metal'}},
  cafe:{name:'Café',loot:3,yard:'shop',shop:'cafe',party:1,ground:[
    '###+#######','#EEEEEE#pp#','#EEEEEE#pp#','#EEEEEE+pp#','#EEEEEE#pp#','#EEEEEE#pp#','###+#######','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#SSSSSSSSS#','#####+#####'],
    out:{roof:'flat',rise:0,parapet:76,wall:'brick',sign:'CAFE',show:1,cornice:'brick',awning:1}},
  // hay above, animals below
  barn:{name:'Gambrel barn',loot:3,yard:'barn',ground:[
    '######+########','#JJJJ#YYYY#GGG#','#JJJJ#YYYY#GGG#','#JJJJ#YYYY#GGG#','#JJJJ+YYYY+GGG#','#JJJJ#YYYY#GGG#','######YYYY#####','#YYYYYYYYYYYYY#','#YYYYYYYYYYYYY#','#YYYYYYYYYYYYY#','#YYYYYYYYYYYYY#','#YYYYYYYYYYYYY#','#YYYYYYYYYYYYY#','#YYYYYYYYYYYYY#','#######+#######'],
    out:{roof:'gambrel',rise:150,wall:'batten',door:'plank',barnDoor:1,hayDoor:1}},
  // all eight grades in one room
  school:{name:'One-room schoolhouse',privy:2,sideWin:{R:[.7,3.4,6.1,8.8]},loot:3,yard:'school',ground:[
    '#############','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','#RRRRRRRRRRR#','####+###+####','#WWWWWWWWWWW#','#WWWWWWWWWWW#','#WWWWWWWWWWW#','######+######'],
    out:{roof:'gable',rise:104,belfry:1,tallWin:1,sign:'',stoop:'wide'}},
  // ---- second batch
  church:{name:'Country church',loot:3,yard:'school',privy:1,life:'church',sideWin:{N:[.7,3.4,6.1,8.8]},ground:[
    '###+###########',...Array(4).fill('#QQQQQQ#KKKKKK#'),'####+####+#####',...Array(11).fill('#NNNNNNNNNNNNN#'),'#######+#######',...Array(3).fill('#VVVVVVVVVVVVV#'),'#######+#######'],
    out:{roof:'gable',rise:112,gable:'same',steeple:1,arch:1,stoop:'wide'}},
  // cut stone to look like it could never fail
  bank:{name:'Bank',loot:4,yard:'shop',shop:'bank',party:1,steel:[[3,6]],ground:[
    '########+####',...Array(5).fill('#XXXX#OOOOOO#'),'###+####+####',...Array(9).fill('#LLLLLLLLLLL#'),'######+######'],
    out:{roof:'flat',rise:0,parapet:66,wall:'ashlar',carve:'BANK',columns:1,barsWin:1,tallWin:1,cornice:'metal',stoop:'wide'}},
  // the bar closed in 1920. The back room did not
  pool:{name:'Pool hall',loot:4,yard:'shop',shop:'pool',hideWin:'H',keepClear:[[8,5],[9,5]],bars:[{f:'ground',x:7,y:5,t:'wedge',side:'S',hide:1,piece:[7,6,'Shelf','TallShelf',0,-10],to:[66,0],prize:['in','H'],keep:{at:[3,2],mix:'none'}}],ground:[
    '############',...Array(4).fill('#HHHHHHHHHH#'),'#######+####','#KKKKKKKKKK#','#KKKKKKKKKK#','+KKKKKKKKKK#','#KKKKKKKKKK#','#KKKKKKKKKK#','###+########',...Array(9).fill('#ZZZZZZZZZZ#'),'#####+######'],
    out:{roof:'false',rise:80,parapet:78,sign:'BILLIARDS',show:1}},
  hotel:{name:'Hotel',loot:6,st:2,yard:'shop',shop:'hotel',ground:[
    '###+#############','#EEEEEE#OOO#TTTT#','#EEEEEE#OOO#TTTT#','#EEEEEE#OOO#TTTT#','#EEEEEE#OOO#TTTT#','#EEEEEE#OOO#TTTT#','####+####+####+##',
    '#dddddd#LLLLLLLL#','#dddddd#LLLLLLLL#','#dddddd#LLLLLLLL#','#dddddd#LLLLLLLL#','#dddddd+LLLLLLLL#','#dddddd#LLLLLLLL#','#dddddd#LLLLLLLL#','#dddddd#LLLLLLLL#','#dddddd#LLLLLLLL#','###########+#####'],
    up:['#################',...Array(5).fill('#AAAA#BBBB#CCCCC#'),'###+####+####+###',...Array(3).fill('#hhhhhhhhhhhhhhh#'),'###+####+####+###',...Array(5).fill('#DDDD#FFFF#TTTTT#'),'#################'],
    stairs:{up:[12,7],top:[1,7]},
    out:{roof:'flat',rise:0,parapet:62,wall:'brick',sign:'HOTEL',show:1,cornice:'metal',porch:{x0:10,x1:534,out:44,beam:116,rise:10,shape:'shed',posts:5,kind:'square',bare:1}}},
  smithy:{name:'Blacksmith',loot:3,yard:'barn',shop:'smithy',ground:[
    '##+##########',...Array(4).fill('#KKKKKK#OOOO#'),'###+#####+###',...Array(8).fill('#IIIIIIIIIII#'),'######+######'],
    out:{roof:'gable',rise:96,wall:'batten',gable:'same',door:'plank',barnDoor:1,gableSign:'SMITHY',chim:'forge'}},
  gas:{name:'Gas station',loot:3,yard:'shop',shop:'gas',pumps:[[3,2],[5,2]],ground:[
    '###+##########','#KKKK#UUUUUUU#','#KKKK#UUUUUUU#','#KKKK#UUUUUUU#','##+###UUUUUUU#','#SSSS#UUUUUUU#','#SSSS#UUUUUUU#','#SSSS+UUUUUUU#','#SSSS#UUUUUUU#','#SSSS#UUUUUUU#','##+###########'],
    out:{roof:'hip',rise:56,bay:[222,414],porch:{x0:0,x1:214,out:84,beam:124,rise:14,shape:'hip',posts:2,kind:'pier',bare:1,floor:'slab',sign:'GAS'}}},
  // the biggest house in town, when the town had money
  queen:{name:'Queen Anne house',loot:6,st:2,yard:'house',ground:[
    '####+#############','#kkkkkkk#pp#bbbbb#','#kkkkkkk#pp#bbbbb#','#kkkkkkk+pp#bbbbb#','#kkkkkkk#pp#bbbbb#','#kkkkkkk#pp#bbbbb#','###+#########+####',
    '#ddddddd#ssssssss#','#ddddddd#ssssssss#','#ddddddd+ssssssss#','#ddddddd#ssssssss#','#ddddddd#ssssssss#','#####+######+#####',
    '#aaaaaaaa#hhhhhhh#','#aaaaaaaa#hhhhhhh#','#aaaaaaaa#hhhhhhh#','#aaaaaaaa+hhhhhhh#','#aaaaaaaa#hhhhhhh#','#aaaaaaaa#hhhhhhh#','############+#####'],
    up:['##################',...Array(5).fill('#BBBBBBB#TTT#CCCC#'),'#####+####+###+###',...Array(3).fill('#hhhhhhhhhhhhhhhh#'),'#####+#######+####',...Array(6).fill('#AAAAAAAA#DDDDDDD#'),'##################'],
    stairs:{up:[15,13],top:[1,7]},
    out:{roof:'hip',rise:96,upperWall:1,crossGable:{x:150,w:236,h:112},tower:'R',porch:{x0:4,x1:572,out:46,beam:102,rise:24,shape:'hip',posts:6,kind:'turned',lace:1}}},
  // two floors with the end to the road, and a low wing off the side with the porch
  ell:{name:'L-shaped farmhouse',loot:5,st:2,yard:'house',privy:1,farm:1,body:{x:0,w:9,h:20},door:[12,13],
    wing:{x:8,y:0,w:9,h:14,out:{roof:'side',rise:54,porch:{x0:40,x1:284,out:38,beam:98,rise:20,shape:'shed',posts:3,kind:'turned',lace:1}}},ground:[
    '###+#############','#kkkkkkk#ppp#bbb#','#kkkkkkk#ppp#bbb#','#kkkkkkk+ppp#bbb#','#kkkkkkk#ppp#bbb#','#kkkkkkk#ppp#bbb#','###+##########+##',
    '#sssssss#ddddddd#','#sssssss#ddddddd#','#sssssss#ddddddd#','#sssssss+ddddddd#','#sssssss#ddddddd#','#sssssss#ddddddd#','####+#######+####',...Array(5).fill('#aaaaaaa#........'),'#########........'],
    up:['#########',...Array(6).fill('#BBBBBBB#'),'#####+###',...Array(3).fill('#hhhhhhh#'),'####+####',...Array(6).fill('#AAAAAAA#'),'#########'],
    stairs:{up:[1,7],top:[1,8]},
    out:{roof:'gable',rise:104,attic:1}}
};
// the same house seen from behind, for the far side of a street: the plan turned over, its front door to the north and its yard toward you. Houses only
function backPlan(P0){const v=r=>[...r].reverse(),Q={...P0,ground:v(P0.ground),out:{...P0.out,porch:null,dormer:0,crossGable:null,tower:null,rear:1},back:1};delete Q.bars;
  if(P0.up)Q.up=v(P0.up);
  if(P0.stairs){const fix=(rows,[sx,sy])=>{const y0=rows.length-1-sy,R0=planRooms(rows,'g').find(q=>sx>=q.x&&sx<q.x+q.w&&y0>=q.y&&y0<q.y+q.h),c=[];for(let x=R0.x;x<R0.x+R0.w;x++)if(![x-1,x,x+1].some(k=>rows[R0.y-1][k]==='+'))c.push(x);c.sort((a,b)=>Math.min(a-R0.x,R0.x+R0.w-1-a)-Math.min(b-R0.x,R0.x+R0.w-1-b));return[c[0],R0.y]};Q.stairs={up:fix(Q.ground,P0.stairs.up),top:fix(Q.up,P0.stairs.top)}}
  return Q}
// a plan flipped left to right, porch and stairs included
function mirrorPlan(P0){const flip=r=>[...r].reverse().join(''),W=P0.ground[0].length,Q={...P0,ground:P0.ground.map(flip),out:{...P0.out}};
  if(P0.up){const U=P0.up[0].length;Q.up=P0.up.map(flip);Q.stairs={up:[W-1-P0.stairs.up[0],P0.stairs.up[1]],top:[U-1-P0.stairs.top[0],P0.stairs.top[1]]}}
  if(P0.door)Q.door=[W-1-P0.door[0],P0.door[1]];if(P0.body)Q.body={...P0.body,x:W-P0.body.x-P0.body.w};if(P0.wing){const w=P0.wing,p=w.out.porch;Q.wing={...w,x:W-w.x-w.w,out:{...w.out,porch:p&&{...p,x0:w.w*32-p.x1,x1:w.w*32-p.x0}}}}
  if(P0.steel)Q.steel=P0.steel.map(([x,y])=>[W-1-x,y]);if(P0.keepClear)Q.keepClear=P0.keepClear.map(([x,y])=>[W-1-x,y]);if(P0.pumps)Q.pumps=P0.pumps.map(([x,y])=>[W-1-x,y]);if(P0.out.bay)Q.out.bay=[W*32-P0.out.bay[1],W*32-P0.out.bay[0]];if(P0.out.tower)Q.out.tower=P0.out.tower==='R'?'L':'R';if(P0.out.crossGable)Q.out.crossGable={...P0.out.crossGable,x:W*32-P0.out.crossGable.x};
  if(P0.bars)Q.bars=P0.bars.map(b=>({...b,x:W-1-b.x,piece:b.piece&&[W-1-b.piece[0],b.piece[1],b.piece[2],b.piece[3],-b.piece[4],b.piece[5]],to:b.to&&[-b.to[0],b.to[1]],keep:b.keep&&{...b.keep,at:[W-1-b.keep.at[0],b.keep.at[1]]}}));
  if(P0.out.porch)Q.out.porch={...P0.out.porch,x0:W*32-P0.out.porch.x1,x1:W*32-P0.out.porch.x0};return Q}
// rooms as rectangles, with side windows wherever a room touches an outside wall
function planRooms(rows,f){const seen=new Set(),out=[],W=rows[0].length;
  rows.forEach((r,y)=>{for(let x=0;x<W;x++){const c=r[x];if('#+.'.includes(c)||seen.has(x+','+y))continue;let w=1,h=1;while(r[x+w]===c)w++;while(rows[y+h]&&rows[y+h].slice(x,x+w)===c.repeat(w)&&rows[y+h][x-1]!==c&&rows[y+h][x+w]!==c)h++;
    for(let j=0;j<h;j++)for(let i=0;i<w;i++)seen.add((x+i)+','+(y+j));const R0={r:c,f,x,y,w,h};
    if(h>=4)for(const [k,X] of [['winW',x-1],['winE',x+w]]){if(X!==0&&X!==W-1)continue;const at=(h>=8?[1.3,h-2.7]:[h/2-.6]).map(v=>{for(const d of [0,1.6,-1.6]){const t=v+d,q=Math.floor(t+.3);if(q<0||q>h-1)continue;if(![q-1,q,q+1].some(j=>rows[y+j]&&rows[y+j][X]==='+'))return t}return null}).filter(v=>v!==null);if(at.length)R0[k]=at}
    out.push(R0)}});return out}
