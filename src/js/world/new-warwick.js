// ---------- the new Warwick, laid out by hand ----------
// One county seat of 1932 with a wall through the middle. West of the wall (HELD) people live. East of it (LOST) nobody has since.
// It stands on open ground east of Hollow Creek, between the same highway and railway. The county is still generated around the old site (world/warwick.js); this file then clears that away and moves the town.
// Everything is measured from NW.x and NW.y, so the whole town can be moved by changing those. Rows are the last row of a building; streets run under them.
const NW=(()=>{const keep=seed;seed=71932;const X=552,Y=1500,W0=X-20,made=[],
  W={x:X,y:Y,west:W0,w:214,h:127,mid:X+128,AVE:X+50,CROSS:X+172,NORTH:Y+31,MAIN:Y+68,SOUTH:Y+101,S1:Y+126};
  // clear the ground: nothing hand made stands here, only what the generator scattered
  const remap=()=>{for(const H of HOUSES)for(const f in H.at)if(H.at[f])H.at[f][2]=clearTown.moved(H.at[f][2])};
  // ---- the old site goes back to grass. Its walls, lamps, pumps, gardens and the station by the line go with it
  {const D=DISTRICTS[0],o={x0:D.x0-4,y0:D.y0-12,x1:D.x1+10,y1:WY1+7},inO=(x,y)=>x>=o.x0-1&&x<=o.x1+1&&y>=o.y0-1&&y<=o.y1+1,cut=(L,f)=>{let j=0;for(const q of L)if(!f(q))L[j++]=q;L.length=j};
    DISTRICTS.push({name:'old-warwick',...o});clearTown('old-warwick');DISTRICTS.pop();remap();
    cut(torches,t=>inO(t.x/TS|0,t.y/TS|0));cut(stations,q=>inO(q.x/TS|0,q.y/TS|0));cut(PROPS,q=>inO(q.x/TS|0,q.y/TS|0));cut(mills,q=>inO(q.tx,q.ty));for(const L of gardenRows)cut(L,q=>inO(q.x/TS|0,q.y/TS|0));WALL_REPAIRS.length=0;BROKEN.clear();SAFE.fill(0);
    delete SITES.elevator;delete SITES.depot;addCountryField(D.x0+14,D.y0+16,40,18);addCountryField(D.x0+74,D.y0+8,34,22);for(let k=0,t=0;k<150&&t<4000;t++)if(plantTree(ri(o.x0,o.x1),ri(o.y0,o.y1-3)))k++}
  clearTown.D={name:'new-warwick',x0:W0-6,y0:Y-5,x1:X+W.w+4,y1:Y+126};DISTRICTS.push(clearTown.D);clearTown('new-warwick');DISTRICTS.pop();remap();
  const tile=(x,y,t,c)=>{const k=idx(x,y);if(bIdx[k]>=0||map[k]===T.STRUCT)return;map[k]=t;COB[k]=c?1:0},road=(x0,y0,x1,y1,t,c)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)tile(x,y,t,c)};
  road(W0+2,W.MAIN,X+W.w,W.MAIN+3,T.ROAD);road(W0+4,W.NORTH,X+W.w-2,W.NORTH+2,T.DIRT);road(W0+4,W.SOUTH,X+W.w-2,W.SOUTH+2,T.DIRT);
  road(W.AVE,1493,W.AVE+3,W.SOUTH+2,T.DIRT);road(W.AVE,W.MAIN,W.AVE+3,W.MAIN+3,T.ROAD);road(W.CROSS,Y+2,W.CROSS+2,W.S1-1,T.DIRT);road(W.AVE,W.SOUTH+3,W.AVE+3,W.S1,T.DIRT);
  const rail=[];for(let y=W.S1+1;y<=W.S1+4;y++)for(let x=W0-4;x<=X+W.w+4;x++)rail.push([idx(x,y),map[idx(x,y)]]);
  const put=(row,wear)=>(n,x,o)=>{const HH=PLANS[n].ground.length,E=placeBuilding(n,X+x,row-HH+1,{...o,wear,kept:wear?0:1});E.nw=wear?'lost':'held';E.bars=o.bars||[];if(wear){E.town=2;E.plan.loot=o.n;if(o.sure)E.sure=[o.sure]}if(o.prop){const [kind,...ids]=o.prop;Object.assign(E.b,{propId:ids[0],props:ids,ww:wear?0:1,claim:wear?1:0,kind:wear?E.b.kind:kind})}made.push(E);return E},
    A=Y+25,B=Y+63,C=Y+97,D=Y+123,a=put(A,0),b=put(B,0),c=put(C,0),d=put(D,0),a2=put(A,3),b2=put(B,3),c2=put(C,3),d2=put(D,3);
  const area1=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=idx(x+i,y+j);if(bIdx[k]>=0||![T.GROUND,T.DIRT,T.TREE].includes(map[k]))return false}return true};
  // ---- HELD. North Street: church, school, houses
  a('church',5,{prop:['CHURCH','church'],seed:201,paint:'#c4beac',trim:'#dcd6c6',roofC:'grey'});a('school',27,{prop:['COMMUNITY','community','library'],seed:202,paint:'#73443a',trim:'#c9c0aa',roofC:'brown'});
  a('foursquare',58,{prop:['HOME','ivy_rooms'],seed:203,life:'family',paint:'#a9a284',trim:'#cfc6ae',roofC:'brown'});a('gablefront',76,{prop:['HOME','haskins_house'],seed:204,life:'poor',paint:'#7f8a7c',trim:'#cbc4b0',roofC:'grey'});a('tenant',92,{prop:['PHOME','pine_cottage'],seed:205,life:'poor',paint:'#a08f6c',trim:'#cbbf9f',roofC:'brown'});a('pyramid',109,{prop:['HOME','larkin_row'],seed:206,life:'family',paint:'#8c9094',trim:'#d0c8b4',roofC:'green'});
  // Main Street, north side, west to east
  b('bakery',5,{prop:['BAKERY','bakery'],seed:211,trim:'#c2b48c'});b('general',22,{prop:['STORE','general_store'],seed:212,paint:'#9a8a62',trim:'#cfc4a6',roofC:'brown'});b('bank',57,{prop:['BANK','bank'],seed:213,trim:'#bcae88'});b('townhall',73,{prop:['TOWNHALL','townhall','landoffice'],seed:214,trim:'#c6b994'});b('tavern',95,{prop:['TAVERN','tavern'],seed:215,trim:'#7a5442',paint:'#6b4a38'});b('butcher',112,{prop:['BUTCHER','butcher'],seed:216,trim:'#b8a888'});
  // South Street
  c('smithy',4,{prop:['SMITHY','smithy'],seed:221,paint:'#665645',trim:'#988a70',roofC:'tin'});c('boarding',22,{prop:['BOARDING','boarding'],seed:222,paint:'#a79a78',trim:'#d6ccb4',roofC:'grey'});c('gunsmith',94,{prop:['GUNSMITH','gunsmith'],seed:223,trim:'#6b7466'});c('herald',105,{prop:['HERALD','herald'],seed:224,trim:'#b9a878'});c('drygoods',116,{prop:['OUTFITTER','drygoods'],seed:225,trim:'#7a5a64'});
  d('workshop',24,{prop:['WORKSHOP','workshop'],seed:231,paint:'#74624c',trim:'#a5977c',roofC:'tin'});d('station',58,{prop:['STATION','station'],seed:232,paint:'#9a8450',trim:'#5c4a34',roofC:'brown'});d('tenant',97,{prop:['HOME','ward_house'],seed:233,life:'poor',paint:'#8f8a78',trim:'#b8ae92',roofC:'tin'});
  // the west end
  a('foursquare',-17,{prop:['HOME','gate_row'],seed:208,life:'poor',paint:'#94897a',trim:'#c0b69e',roofC:'grey',mirror:1});b('trading',-18,{prop:['TRADER','trading_post'],seed:218,paint:'#7c8272',trim:'#c9bf9f',roofC:'tin'});b('laundry',38,{prop:['LAUNDRY','laundry'],seed:217,trim:'#9fa7a0'});
  c('tenant',-17,{prop:['HOME','finch_house'],seed:226,life:'poor',paint:'#8d8a70',trim:'#b8ae92',roofC:'tin'});d('barn',-17,{prop:['BARN','coop_barn'],seed:234,paint:'#6f3b2c',trim:'#b8ae98',roofC:'grey',out:{rise:104}});
  d('tenant',5,{prop:['HOME','old_finch_cottage'],seed:235,life:'poor',paint:'#8a8068',trim:'#a59c84',roofC:'brown',mirror:1});d('lumber',82,{prop:['LUMBER','lumber'],seed:236,paint:'#7a684f',trim:'#a5977c',roofC:'tin'});d('tenant',114,{prop:['HOME','hargrove_house'],seed:237,life:'poor',paint:'#98907a',trim:'#c2b99f',roofC:'brown',mirror:1});
  // ---- LOST. The same streets carry on
  a2('gablefront',135,{n:1,prop:['HOME','mercer_cottage'],seed:241,life:'family',paint:'#a39a80',trim:'#c2b99f',roofC:'brown'});a2('shotgun',155,{n:1,seed:242,life:'poor',paint:'#7f7a62',trim:'#b8ae92',roofC:'tin'});a2('queen',178,{n:4,sure:'d',seed:243,life:'family',paint:'#7a7f86',trim:'#cbbf9f',roofC:'grey',mirror:1});a2('foursquare',199,{n:3,seed:244,life:'wrecked',paint:'#b0a888',trim:'#7a3d2e',roofC:'grey'});
  b2('hotel',134,{n:3,bars:[{f:'up',x:8,y:6,t:'chain',side:'S',tag:'The chain goes round the knob and through a hole in the wall.',key:'nwhotel',keyText:'A room key on a brass tag. Somebody has scratched the number off.',keyIn:[['in','L'],['in','O']],prize:['in','B'],keep:{at:[7,3],mix:'kept'}}],seed:251,trim:'#b9ab88',roofC:'brown'});b2('pool',156,{n:2,seed:252,paint:'#6f5b46',trim:'#a8977a',roofC:'brown'});b2('drug',178,{n:2,bars:[{f:'ground',x:6,y:3,t:'chain',side:'W',tag:'A padlock on the druggist\'s back office.',key:'nwdrug',keyText:'A little steel key taped under the shelf. The tape has gone brown.',keyIn:[['in','S']],prize:['in','O'],keep:{at:[8,3],mix:'small'}}],seed:253,trim:'#5b6a5c'});b2('cafe',189,{n:2,seed:254,trim:'#a8977a'});b2('drygoods',200,{n:3,sure:'K',seed:255,trim:'#7d8070'});
  c2('bungalow',135,{n:1,seed:261,life:'family',paint:'#6b7058',trim:'#b8ae92',roofC:'brown'});c2('pyramid',154,{n:3,bars:[{f:'ground',x:5,y:14,t:'planks',side:'S',prize:['in','B'],keep:{at:[4,10],mix:'many'}},{f:'ground',x:0,y:4,t:'planks',side:'W'}],seed:262,life:'wrecked',paint:'#8c897b',trim:'#6b4a38',roofC:'brown'});c2('tenant',179,{n:1,seed:263,life:'poor',paint:'#8a7c60',trim:'#8b8370',roofC:'brown'});c2('gablefront',197,{n:3,seed:264,life:'family',paint:'#9c9684',trim:'#c9c4b4',roofC:'grey',mirror:1});
  d2('depot',146,{n:2,sure:'K',seed:271,paint:'#6b5d4c',trim:'#8f8168',roofC:'tin'});d2('tenant',182,{n:2,seed:272,life:'wrecked',paint:'#9a9276',trim:'#b8ae92',roofC:'brown',mirror:1});
  for(const [k,t] of rail)map[k]=t;   // building yards must not swallow the railway
  // ---- the paved walk in front of the shops, both sides of the wall
  for(let y=B+1;y<W.MAIN;y++)for(const [p,q] of [[-18,48],[55,126],[133,170],[176,212]])for(let x=X+p;x<=X+q;x++){const k=idx(x,y);if(map[k]===T.GROUND||map[k]===T.DIRT){map[k]=T.ROAD;COB[k]=1}}
  // ---- the square, across Main Street from the town hall
  const Q=[X+57,W.MAIN+6,X+91,W.SOUTH-3];for(let y=Q[1];y<=Q[3];y++)for(let x=Q[0];x<=Q[2];x++){const dx=x-(X+74),dy=y-(Y+87),r=Math.hypot(dx,dy*1.3);if(r<6||Math.abs(dx)<2||Math.abs(dy)<1.5||x===Q[0]||x===Q[2])tile(x,y,T.ROAD,1)}
  for(const [x,y,w,h,k] of [[73,86,2,2,'statue'],[60,79,2,2,'market'],[85,79,2,2,'market'],[64,79,2,1,'crates'],[81,79,2,1,'jobs'],[60,94,2,1,'crates']])addStruct(X+x,Y+y,w,h,k);
  {const q=addStruct(X+78,Y+92,2,2,'cage');CAGE={x:(q.x+1)*TS,y:(q.y+1)*TS+12}}{const q=addStruct(X+65,Y+90,3,2,'gallows');GALLOWS={x:(q.x+1.5)*TS,y:(q.y+2)*TS+10}}
  for(const [x,y] of [[62,91],[86,91],[60,97],[88,97]])plantTree(X+x,Y+y);
  // ---- what people keep in their yards: gardens behind fences, washing, wood, the dead
  const yard=(x0,y0,x1,y1,gap,kind)=>{x0+=X;x1+=X;y0+=Y;y1+=Y;const gx=X+gap;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const e=x===x0||x===x1||y===y0||y===y1,k=idx(x,y);if(map[k]!==T.GROUND&&map[k]!==T.TREE)continue;if(e)map[k]=y===y1&&(x===gx||x===gx+1)?T.GROUND:T.FENCE;else if(kind==='garden'){map[k]=T.FIELD;if((y-y0)%2)gardenRows[y].push({x:x*TS+16,y:y*TS+26,v:((y-y0)>>1)%4,s:hh(x,y,3)*3|0,o:(hh(x,y,4)*7|0)-3})}else if(kind==='yard'&&hh(x,y,5)<.5)map[k]=T.DIRT}};
  yard(5,34,19,41,11,'garden');yard(24,34,40,40,30,'garden');yard(58,36,70,42,63,'garden');yard(96,35,108,41,101,'garden');yard(110,35,123,41,116,'garden');yard(42,106,48,115,44,'yard');
  yard(43,6,48,26,45,'graves');yard(-17,34,-4,41,-11,'garden');for(const y of [9,13,17,21])for(const x of [44,46])PROPS.push({x:(X+x)*TS+24,y:(Y+y)*TS+24,ty:Y+y,kind:hh(x,y,6)<.6?'graveS':'graveC'});
  for(const [x,y,w,h,k] of [[44,108,2,1,'hay'],[44,111,2,1,'crates'],[-1,118,2,1,'hay'],[-1,121,2,1,'hay'],[95,121,2,1,'crates'],[-1,57,3,1,'tank'],[-2,60,2,1,'crates'],[19,121,2,1,'crates'],[19,60,2,1,'crates'],[82,118,2,1,'crates'],[18,95,2,1,'hay']])if(area1(X+x,Y+y,w,h))addStruct(X+x,Y+y,w,h,k);
  {const x=X+1,y=Y+53;map[idx(x,y)]=T.STRUCT;mills.push({tx:x,ty:y,x:x*TS+16,y:y*TS+28,ph:1});W.mill={x:x*TS+16,y:(y+2)*TS+16}}
  // ---- the wall. Logs where there was nothing better, freight cars dragged off the line where there was
  const logs=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(map[k]!==T.STRUCT&&bIdx[k]<0){map[k]=T.PAL;COB[k]=0}}};
  const free=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(map[idx(x+i,y+j)]===T.STRUCT||bIdx[idx(x+i,y+j)]>=0)return false;return true},car=(x,y,k)=>{const [w,h]=k==='carV'?[3,10]:[10,2];if(free(x,y,w,h))addStruct(x,y,w,h,k)};
  const N=Y,S=W.S1,M=W.mid,G=[W.MAIN,W.MAIN+3];
  for(const [y,k] of [[2,'carV'],[13,'carV'],[37,'carV'],[48,'carV'],[75,'carV'],[86,'carV'],[108,'carV']])car(M,Y+y,k);
  for(const x of [8,30,70,92,110])car(X+x,N,'carH');for(const x of [8,84,108])car(X+x,S-1,'carH');car(W0+6,N,'carH');
  // the side streets are choked off with whatever had wheels
  addStruct(M,W.NORTH-1,3,2,'wagons');addStruct(M,W.NORTH+1,3,2,'wagons');addStruct(M,W.SOUTH-1,3,2,'wagons');addStruct(M,W.SOUTH+1,3,2,'wagons');
  logs(W0,N,W.AVE-1,N);logs(W.AVE+4,N,M+2,N);logs(W0,N,W0,S);logs(W0,S,W.AVE-1,S);logs(W.AVE+4,S,X+57,S);logs(X+81,S,M+2,S);logs(M+1,N,M+1,G[0]-1);logs(M+1,G[1]+1,M+1,S);
  for(let x=X+58;x<=X+80;x++)if((x<X+67||x>X+70)&&bIdx[idx(x,S)]<0)map[idx(x,S)]=T.FENCE;   // the platform, with one way down to the line
  // towers at the gates and the corners
  for(const [x,y,k] of [[W.AVE-2,N-1,'watchG'],[W.AVE+4,N-1,'watchG'],[W.AVE-2,S-1,'watchG'],[W.AVE+4,S-1,'watchG'],[M-1,G[0]-3,'watchG'],[M-1,G[1]+2,'watchG'],[W0,N,'watch'],[W0,S-1,'watch'],[W0,Y+60,'watch'],[M-3,N+1,'watchB']])if(free(x,y,2,2))addStruct(x,y,2,2,k);
  // ---- light on one side only
  for(const [x,y] of [[-16,66],[-3,66],[-10,34],[-10,105],[8,66],[20,66],[36,66],[48,66],[56,66],[70,66],[92,66],[108,66],[122,66],[56,34],[90,34],[20,34],[120,34],[48,105],[56,105],[90,105],[112,105],[16,105],[60,88],[88,88],[61,124],[76,124]])torches.push({x:(X+x)*TS+16,y:(Y+y)*TS+28,lamp:1});
  for(const [x,y] of [[W.AVE-1,N+1],[W.AVE+4,N+1],[M-2,G[0]-1],[M-2,G[1]+1]])torches.push({x:x*TS+16,y:y*TS+26});
  // ---- the lost side: cars where they stopped, trees nobody cut
  for(const [x,y,h] of [[140,69,1],[163,70,1],[184,68,1],[173,44,0],[205,70,1],[160,105,1]]){const w=h?4:2,q=h?2:4,x1=X+x,y1=Y+y;let ok=true;for(let j=0;j<q;j++)for(let i=0;i<w;i++)if(![T.ROAD,T.DIRT].includes(map[idx(x1+i,y1+j)]))ok=false;if(!ok)continue;for(let j=0;j<q;j++)for(let i=0;i<w;i++)map[idx(x1+i,y1+j)]=T.CAR;cars.push({tx:x1,ty:y1,h:!!h,v:(hh(x,y,9)*4)|0});addCont({x:(x1+w/2)*TS,y:(y1+q)*TS-4,tx:x1+(w>>1),ty:y1+q-1,kind:'Car',car:true,searched:false})}
  // the grain elevator, by the line on the wrong side
  if(area1(X+134,Y+119,7,4))addStruct(X+134,Y+119,7,4,'elevator');
  const roomy=(x,y,m)=>{for(let j=-m;j<=m+2;j++)for(let i=-m;i<=m;i++){const k=idx(x+i,y+j);if(bIdx[k]>=0||map[k]!==T.GROUND)return false}return true};
  for(let k=0,t=0;k<46&&t<3000;t++){const x=ri(M+5,X+W.w-1),y=ri(Y+2,S-3);if(roomy(x,y,1)&&plantTree(x,y))k++}for(let k=0,t=0;k<16&&t<2000;t++){const x=ri(W0+3,M-3),y=ri(Y+3,S-3);if(y>Y+68&&y<Y+100&&x>X+54&&x<X+94)continue;if(roomy(x,y,2)&&plantTree(x,y))k++}
  // ================ the town moves here
  // what people own is theirs: nothing on the held side can be searched
  for(let i=containers.length-1;i>=0;i--){const c=containers[i],E=made.find(E=>E.nw==='held'&&(c.outOf===E||Object.values(E.at).some(a=>a&&a[2]===c.b)));if(!E)continue;containers.splice(i,1);CTILE.delete(c.ty*MW+c.tx);if(!c.outOf)addDeco({tx:c.tx,ty:c.ty,x:c.x,y:c.y,kind:c.kind,art:c.art,searched:false})}
  for(let i=UPZ.length-1;i>=0;i--)if(made.some(E=>E.nw==='held'&&E.u===UPZ[i]))UPZ.splice(i,1);
  // inside the wall, and in the gateways, the dead can not set foot
  for(let y=N+1;y<S;y++)for(let x=W0+1;x<=M;x++)SAFE[idx(x,y)]=1;const span=(n,f)=>Array.from({length:n},(_,k)=>f(k));
  W.gates={north:span(4,k=>[W.AVE+k,N]),east:span(4,k=>[M+1,G[0]+k]),south:span(4,k=>[W.AVE+k,S]),platform:span(4,k=>[X+67+k,S])};for(const g in W.gates)for(const [x,y] of W.gates[g])SAFE[idx(x,y)]=1;
  // stretches of wall that will not hold, kept track of so they can be mended
  const run=(x0,y0,x1,y1)=>{const o=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(map[idx(x,y)]===T.PAL)o.push(idx(x,y));return o};
  for(const [id,name,t] of [['north','North wall',run(X+59,N,X+65,N)],['east','East wall',run(M+1,Y+24,M+1,Y+29)],['southwest','Southwest wall',run(X+22,S,X+28,S)],['west','West wall',run(W0,Y+44,W0,Y+49)]]){for(const k of t)BROKEN.add(k);WALL_REPAIRS.push({id,name,tiles:t,fixed:false})}
  {const t=STRUCTS.find(q=>q.kind==='watchB');if(t)WALL_REPAIRS.push({id:'ne-tower',name:'Northeast watchtower',tower:t,tiles:[],fixed:false})}
  Object.assign(TOWN,{x0:W0,y0:N,x1:M+2,y1:S,cx:W.AVE+1,cy:W.MAIN+1,lost:[M+2,N,X+W.w,S]});Object.assign(DISTRICTS[0],{x0:W0,y0:N,x1:X+W.w,y1:S});
  // ---- places things happen
  const at=(x,y,dx=16,dy=16)=>({x:x*TS+dx,y:y*TS+dy});
  // where people come and go: down the avenue from the highway, through the north gate
  W.road=at(W.AVE+1,1491);W.out=at(W.AVE+1,N-4);W.in=at(W.AVE+1,N+5);
  // where the watch stands. 0 and 1 the north gate, 2 and 3 the gate in the wall. fall: where they drop back to
  W.posts=[{...at(W.AVE-1,N-2,20,20),face:-Math.PI/2,fall:at(W.AVE+1,N+5,4,8)},{...at(W.AVE+4,N-2,12,20),face:-Math.PI/2,fall:at(W.AVE+2,N+5,24,24)},{...at(M+3,G[0]-1,20,18),face:0,fall:at(M-5,G[0]+1)},{...at(M+3,G[1]+1,20,8),face:0,fall:at(M-6,G[0]+2)}];
  const px=(x,y,dy=16)=>({x:(X+x)*TS+16,y:(Y+y)*TS+dy});Object.assign(FIRE,px(69,87,10));W.market=px(60,81,24);W.market.x+=16;W.board=px(82,80,18);W.stall=px(86,81);W.pyre={x:(W.AVE-16)*TS,y:(N-3)*TS};
  const by=(E,arts)=>{const o=decos.find(d=>arts.includes(d.art)&&Object.values(E.at).some(a=>a&&bIdx[idx(d.tx,d.ty)]===a[2]));return o},home=made.find(E=>E.b.propId==='pine_cottage'),wks=made.find(E=>E.b.propId==='workshop');
  {const b=by(wks,['Workbench']);stations.push({x:b.x,y:b.y+4,kind:'bench',label:'Use the workbench',noDraw:1})}
  // your bed is the one already in the room. It stays a thing you can move
  {const b=by(home,['BedMade','BedRed','BedPlain','CotFrame']);decos.splice(decos.indexOf(b),1);stations.push({x:b.x,y:b.y,kind:'bed',label:'Sleep until morning',art:b.art});Object.assign(BED,{x:b.x,y:b.y});Object.assign(P,{x:b.x,y:b.y+34,lx:b.x,ly:b.y+34})}
  stations.push({...W.market,kind:'market',label:'Browse the market stalls',noDraw:1},{...W.board,kind:'bounty',label:'Read the bounty board'});
  {const el=STRUCTS.find(q=>q.kind==='elevator'&&q.x>W0);if(el)SITES.elevator={x:(el.x+el.w/2)*TS,y:(el.y+el.h)*TS+40};SITES.depot={x:(X+69)*TS,y:(S+1)*TS+4}}
  seed=keep;return{...W,made}})();
