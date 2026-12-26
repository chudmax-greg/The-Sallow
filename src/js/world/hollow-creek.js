// ---------- Hollow Creek, laid out by hand ----------
// The first town most players reach: out of Warwick's gate, up to the highway, then east. The highway is Main Street.
// Shops stand along the north side and face the green. Elm Street behind them has houses on both sides, fronts to the south and backs to the north. Farms lie past the last houses.
// To move a building, change its x. Base rows are the last row of a building that faces south; TOP rows are the first row of one that faces north (back:1).
const HC=(()=>{const D=DISTRICTS.find(d=>d.name==='Hollow Creek'),keep=seed;seed=21021;
  const MAIN=1490,ELM=1425,WEST=183,EAST=278,X0=138,X1=338,made=[];
  D.lx=232;D.ly=MAIN+1;
  const road=(x0,y0,x1,y1,t,cob)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(bIdx[k]>=0)continue;map[k]=t;COB[k]=cob?1:0}};
  road(X0,MAIN,X1,MAIN+2,T.ROAD);road(X0-2,ELM,X1-2,ELM+2,T.DIRT);road(WEST,ELM,WEST+2,MAIN-1,T.DIRT);road(EAST,ELM,EAST+2,MAIN-1,T.DIRT);
  // tall roofs reach about ten rows up the screen, so the long houses that show their backs sit further from the street
  // how far gone each one is, by seed: 1 weathered, 3 close to falling in. Everything not listed is 2, run down
  const WEAR={106:1,109:1,110:1,137:1,124:1, 101:3,107:3,111:3,112:3,121:3,125:3,129:3,134:3,138:3,141:3,142:3,145:3};
  const put=(n,x,o)=>{const HH=PLANS[n].ground.length,E=placeBuilding(n,x,o.top||o.base-HH+1,{...o,town:1,wear:WEAR[o.seed]||2});made.push(E);return E};
  const main=(n,x,o)=>put(n,x,{base:MAIN-6,...o}),south=(n,x,o)=>put(n,x,{top:MAIN+8,back:1,...o}),north=(n,x,o)=>put(n,x,{base:ELM-5,...o}),behind=(n,x,o)=>put(n,x,{top:ELM+8,back:1,...o});
  // ---- Main Street, west to east. The gas station is the first thing you see
  main('gas',146,{seed:101,paint:'#a8a08a',trim:'#5a6450',roofC:'green'});
  main('smithy',166,{seed:102,paint:'#5f5244',trim:'#8f8168',roofC:'tin'});
  main('general',189,{seed:103,paint:'#8a7a56',trim:'#c2b99f',roofC:'brown'});
  main('drug',205,{seed:104,trim:'#5b6a5c'});
  main('cafe',216,{seed:105,trim:'#7a3d2e'});
  // somebody chained the vault shut after the money stopped meaning anything
  main('bank',229,{seed:106,trim:'#bcae88',bars:[{f:'ground',x:3,y:6,t:'chain',side:'S',tag:'A chain through the wheel, and a new padlock.',key:'hcvault',keyText:'A small brass key, tagged VAULT in pencil.',keyIn:[['notin','X']],prize:['in','X'],keep:{at:[2,3],mix:'none'}}]});
  main('pool',243,{seed:107,paint:'#6f5b46',trim:'#a8977a',roofC:'brown'});
  main('hotel',257,{seed:108,trim:'#b9ab88',roofC:'brown'});
  main('church',285,{seed:109,paint:'#bdb7a6',trim:'#d2ccbc',roofC:'grey'});
  main('school',309,{seed:110,paint:'#a89f86',trim:'#cdc7b5',roofC:'brown'});
  // ---- across the highway, either side of the green: backs toward you
  south('pyramid',143,{seed:111,life:'wrecked',paint:'#8c897b',trim:'#6b4a38',roofC:'brown'});
  south('shotgun',166,{top:MAIN+12,seed:112,life:'poor',paint:'#7f7a62',trim:'#b8ae92',roofC:'tin'});
  south('tenant',288,{seed:113,life:'poor',paint:'#8a7c60',trim:'#8b8370',roofC:'brown'});
  south('foursquare',309,{seed:114,life:'family',paint:'#a39a80',trim:'#c2b99f',roofC:'grey'});
  // ---- Elm Street, north side
  // the big house: a back room boarded from the sitting room side
  north('queen',140,{seed:121,life:'family',paint:'#86805f',trim:'#cbbf9f',roofC:'grey',bars:[{f:'ground',x:13,y:6,t:'planks',side:'S',prize:['in','b'],keep:{at:[14,3],mix:'many'}}]});
  north('pyramid',166,{seed:122,life:'family',paint:'#a39a80',trim:'#5a6450',roofC:'green'});
  // one bedroom upstairs, chained from the hall
  north('gablefront',189,{seed:123,life:'poor',paint:'#a9a698',trim:'#c9c4b4',roofC:'brown',bars:[{f:'up',x:5,y:15,t:'chain',side:'W',tag:'The chain runs from the knob to the stair rail.',key:'hcroom',keyText:'A door key on a loop of black ribbon.',keyIn:[['notin','A']],prize:['in','A'],keep:{at:[8,16],mix:'kept'}}]});
  north('bungalow',208,{seed:124,life:'family',paint:'#6b7058',trim:'#b8ae92',roofC:'brown'});
  // front door boarded from outside, for anybody on the street to see. The kitchen door was never locked
  north('foursquare',230,{seed:125,life:'wrecked',paint:'#b0a888',trim:'#6b4a38',roofC:'grey',bars:[{f:'ground',x:3,y:14,t:'planks',side:'S'}]});
  north('shotgun',252,{seed:126,life:'poor',paint:'#a08a5e',trim:'#b8ae92',roofC:'tin'});
  north('tenant',267,{seed:127,life:'family',paint:'#8f8a78',trim:'#7a3d2e',roofC:'brown',mirror:1});
  north('ell',287,{seed:128,life:'family',paint:'#b3ac98',trim:'#d0c8b4',roofC:'green'});
  // the last house on the street: shut from outside, front and back, windows too
  north('shotgun',313,{seed:129,life:'poor',paint:'#6f7468',trim:'#a59c84',roofC:'brown',mirror:1,board:1,bars:[{f:'ground',x:3,y:20,t:'planks',side:'S',prize:['any'],keep:{at:[4,17],mix:'house'}},{f:'ground',x:5,y:0,t:'planks',side:'N'}]});
  // ---- Elm Street, south side
  behind('gablefront',142,{top:ELM+13,seed:131,life:'family',paint:'#9c9684',trim:'#c9c4b4',roofC:'grey'});
  behind('pyramid',162,{seed:132,life:'poor',paint:'#8a8468',trim:'#b9b5a6',roofC:'tin'});
  behind('foursquare',190,{seed:133,life:'family',paint:'#a58f68',trim:'#c2b99f',roofC:'green'});
  behind('shotgun',211,{seed:134,life:'wrecked',paint:'#9a9276',trim:'#b8ae92',roofC:'brown'});
  behind('bungalow',226,{seed:135,life:'poor',paint:'#7d8070',trim:'#a59c84',roofC:'grey'});
  behind('pyramid',248,{seed:136,life:'family',paint:'#a9987a',trim:'#6b4a38',roofC:'brown'});
  behind('tenant',285,{seed:137,life:'family',wall:'stone',trim:'#8b8370',roofC:'shake'});
  behind('pyramid',306,{seed:138,life:'wrecked',paint:'#96907c',trim:'#7a3d2e',roofC:'brown',mirror:1});
  // ---- farms past the last houses
  put('ell',150,{base:1378,seed:141,life:'poor',paint:'#a8a190',trim:'#c9c1ad',roofC:'brown',mirror:1});
  put('barn',176,{base:1378,seed:142,paint:'#6f3527',trim:'#b8ae98',roofC:'grey'});
  put('tenant',262,{base:1376,seed:143,life:'family',wall:'stone',trim:'#8b8370',roofC:'shake'});
  put('barn',284,{base:1376,seed:144,wall:'stone',paint:'#6b5d4c',trim:'#a89c82',roofC:'tin',out:{gableWall:'batten'}});
  put('cabin',318,{base:1382,seed:145,life:'poor',roofC:'shake'});
  // which room has the good find. It is never empty, and town-dead.js usually has something standing near it
  const sure={gas101:'U',smithy102:'O',general103:'K',drug104:'K',cafe105:'p',pool107:'K',hotel108:'B',church109:'K',foursquare125:'l',ell128:'B',barn142:'G',ell141m:'k'};for(const E of made)if(sure[E.look])E.sure=[sure[E.look]];
  // ---- lanes and paths. Buildings and yards are down, so these only cross open ground
  const lane=(x0,y0,x1,y1)=>{for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++){const k=idx(x,y);if(map[k]===T.GROUND||map[k]===T.TREE)map[k]=T.DIRT}};
  lane(161,1384,162,ELM-1);lane(150,1383,192,1384);lane(282,1382,283,ELM-1);lane(262,1381,325,1382);lane(323,1383,324,1387);
  // a paved walk in front of the shops
  for(let y=MAIN-5;y<MAIN;y++)for(let x=187;x<=276;x++){const k=idx(x,y);if(map[k]===T.GROUND||map[k]===T.DIRT){map[k]=T.ROAD;COB[k]=1}}
  // ---- the green
  const G0=190,G1=274,GY=MAIN+5;stations.push({x:232*TS,y:(GY+10)*TS+20,kind:'water',way:1,label:'Draw water from the town well'});
  for(let y=GY;y<=GY+20;y++)for(let x=G0;x<=G1;x++){const k=idx(x,y);if(map[k]!==T.GROUND)continue;const dx=x-232,dy=y-(GY+10);if(Math.abs(dx)<=1||Math.abs(dy)<=1||Math.abs(Math.hypot(dx,dy*1.4)-7)<1)map[k]=T.DIRT}
  for(const y of [GY+1,GY+19])for(let x=G0+2;x<=G1-1;x+=9)plantTree(x,y);for(const x of [205,216,248,259])for(const y of [GY+6,GY+14])plantTree(x,y);
  addStruct(196,GY+9,3,2,'crates');
  // ---- back yards: a fence along the far side and down to the corners, with a gap to walk through, and a bed gone to seed
  const freeRow=(x,y)=>map[idx(x,y)]===T.GROUND;
  for(const E of made){const [hx,hy]=E.at.ground,W=E.plan.ground[0].length,HH=E.plan.ground.length;if(!E.b.back||hy>MAIN||hh(hx,hy,3)<.25)continue;const y1=hy+HH+8,gap=hx+2+(hh(hx,hy,4)*(W-6)|0);
    for(let x=hx-1;x<=hx+W;x++)if(freeRow(x,y1)&&(x<gap||x>gap+2)&&hh(x,y1,5)>.08)map[idx(x,y1)]=T.FENCE;for(const x of [hx-1,hx+W])for(let y=hy+HH+2;y<y1;y++)if(freeRow(x,y)&&hh(x,y,6)>.12)map[idx(x,y)]=T.FENCE;
    const cx=hx+W-6;for(let y=hy+HH+5;y<y1-1;y++)for(let x=cx;x<cx+4;x++)if(freeRow(x,y))map[idx(x,y)]=T.CROP}
  addCountryField(205,1356,38,20);addCountryField(136,1395,22,10);addCountryField(296,1356,16,12);addCountryField(300,1398,30,10);
  // ---- trees: along the streets between houses, then wild ones wherever nobody has cut them back
  const roomy=(x,y,m)=>{for(let j=-m;j<=m+2;j++)for(let i=-m;i<=m;i++){const k=idx(x+i,y+j),t=map[k];if(bIdx[k]>=0||t===T.STRUCT||t===T.ROAD||t===T.DIRT||t===T.FENCE||t===T.CAR)return false}return true};
  for(let x=X0;x<X1;x+=5)for(const y of [ELM-3,ELM+5])if(hh(x,y,7)<.6&&roomy(x,y,1))plantTree(x,y);
  for(let k=0,t=0;k<210&&t<9000;t++){const x=ri(D.x0,D.x1),y=ri(D.y0,D.y1);if(y>MAIN-14&&y<MAIN+30&&x>140&&x<332&&hh(x,y,8)<.8)continue;if(roomy(x,y,2)&&plantTree(x,y))k++}
  // ---- cars where they were left
  for(const [x,y,h] of [[156,MAIN,1],[213,MAIN+1,1],[251,MAIN,1],[272,MAIN+1,1],[203,ELM,1],[EAST,1458,0],[300,MAIN+1,1]]){const w=h?4:2,q=h?2:4;let ok=true;for(let j=0;j<q;j++)for(let i=0;i<w;i++)if(![T.ROAD,T.DIRT].includes(map[idx(x+i,y+j)]))ok=false;if(!ok)continue;for(let j=0;j<q;j++)for(let i=0;i<w;i++)map[idx(x+i,y+j)]=T.CAR;cars.push({tx:x,ty:y,h:!!h,v:(hh(x,y,9)*4)|0});addCont({x:(x+w/2)*TS,y:(y+q)*TS-4,tx:x+(w>>1),ty:y+q-1,kind:'Car',car:true,searched:false})}
  // ---- telegraph poles along the south side of the highway
  let last=null;for(let x=X0-40;x<=X1+6;x+=9){const y=MAIN+3;if(map[idx(x,y)]!==T.GROUND){last=null;continue}const p={x:x*TS+16,y:y*TS+30,ty:y};poles.push(p);if(last)poleLines.push([last,p]);last=p}
  seed=keep;return{D,made}})();
