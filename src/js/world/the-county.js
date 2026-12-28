// ---------- the towns, stops and farms of the county ----------
// Warwick and Hollow Creek are laid out in their own files. Everywhere else is built here, on the ground the-land.js kept clear.
// A town is a few streets. n: buildings on the north side, facing you. s: on the south side, backs to you. Names are plans (PLANS); _ is a gap, and "name!SIGN" hangs that sign.
// live: everybody's home there, lamps lit, nothing to search. In a town where only part is lived in, live is the box that is.
const MISS=[];   // anything that did not fit where it was asked to go
{const keep=seed;seed=81932;let sd=1000;const FN0=(x,y)=>townHash(x>>2,y>>2,3),TOWNS=[],
  WOOD=['#8c897b','#7f7a62','#8a7c60','#a39a80','#86805f','#9c9684','#a58f68','#7d8070','#96907c','#8f8a78','#6f7468','#a08a5e','#8a5f4c','#77705f'],TRIM=['#c2b99f','#b8ae92','#d0c8b4','#6b4a38','#7a3d2e','#5a6450','#8b8370'],ROOF=['brown','grey','tin','brown','green','grey'],SHOPT=['#5b6a5c','#7a3d2e','#a8977a','#bcae88','#7d8070','#9fa7a0'],LIFE=['family','poor','family','wrecked','poor'];
  const shopP=n=>!!PLANS[n].shop,any=L=>L[ri(0,L.length-1)],size=n=>[PLANS[n].ground[0].length,PLANS[n].ground.length];
  // boards over a door, for the few that somebody shut. By plan, in the plan's own squares
  const SHUT={shotgun:[{f:'ground',x:3,y:20,t:'planks',side:'S',prize:['any'],keep:{at:[4,17],mix:'house'}},{f:'ground',x:5,y:0,t:'planks',side:'N'}],pyramid:[{f:'ground',x:5,y:14,t:'planks',side:'S',prize:['in','B'],keep:{at:[4,10],mix:'many'}}],foursquare:[{f:'ground',x:3,y:14,t:'planks',side:'S'}],queen:[{f:'ground',x:13,y:6,t:'planks',side:'S',prize:['in','b'],keep:{at:[14,3],mix:'many'}}]};
  const clean=(x,y,w,h)=>{for(let j=y-3;j<y+h+4;j++)for(let i=x-2;i<x+w+2;i++){if(i<2||j<2||i>=MW-2||j>=MH_W-2)return false;const k=idx(i,j),t=map[k],own=i>=x&&i<x+w&&j>=y&&j<y+h;if(bIdx[k]>=0&&(own||i>=x-1&&i<=x+w))return false;if(own&&!isLand(t)||t===T.WATER||own&&ROADT[k])return false}return true};
  const put=(tok,x,y,o={})=>{const [n,sign]=tok.split('!'),[w,h]=size(n);if(!clean(x,y,w,h))return null;const live=o.live,wear=live?(o.rough?1:0):o.wear||ri(1,3),sh=shopP(n),s0=++sd;
    const E=placeBuilding(n,x,y,{seed:s0,life:o.life||(live?any(['family','poor']):any(LIFE)),paint:any(WOOD),trim:any(sh?SHOPT:TRIM),roofC:any(ROOF),mirror:!o.back&&!sh&&rng()<.35?1:0,back:o.back?1:0,wear,kept:live?1:0,bare:o.bare,...(sign?{out:PLANS[n].out.porch&&PLANS[n].out.porch.sign?{porch:{...PLANS[n].out.porch,sign:sign.replace(/~/g,' ')}}:{sign:sign.replace(/~/g,' ')}}:{}),
      bars:!live&&!o.back&&SHUT[n]&&rng()<.13?SHUT[n]:[]});
    // planks only fit a house that was not turned round
    if(E.look.endsWith('m')&&E.bars.length)E.bars=[...(PLANS[n].bars||[])];
    if(live){E.lived=1;E.b.lived=1;E.bars=[]}if(o.out)E.b.outlying=1;return E};
  const street=(x0,x1,y,t,w=3)=>{for(let x=x0;x<=x1;x++)for(let j=0;j<w;j++){const k=idx(x,y+j);if(bIdx[k]<0&&map[k]!==T.WATER&&map[k]!==T.RAIL&&map[k]!==T.BRIDGE){map[k]=t;ROADT[k]=0}}},lane=(x,y0,y1,w=3,t=T.DIRT)=>{for(let y=y0;y<=y1;y++)for(let i=0;i<w;i++){const k=idx(x+i,y);if(bIdx[k]<0&&map[k]!==T.WATER&&map[k]!==T.RAIL&&map[k]!==T.ROAD&&map[k]!==T.BRIDGE){map[k]=t;ROADT[k]=0}}};
  const row=(D,L,x0,y,side,o={})=>{let x=x0;const M=[];for(const tok of L.split(' ')){if(tok[0]==='_'){x+=(+tok.slice(1)||12);continue}const n=tok.split('!')[0],[w,h]=size(n),tall=(PLANS[n].st||1)>1;
      const top=side==='n'?y-(o.set||6)-h+1:y+(tall?14:9),live=typeof o.live==='function'?o.live(x,top):o.live,E=put(tok,x,top,{...o,live,back:side==='s'});if(E)M.push(E);else MISS.push(D.name+':'+tok+'@'+x+','+top);x+=w+(shopP(n)&&side==='n'&&!['barn','smithy','gas','station','depot'].includes(n)?ri(1,2):ri(5,8))}
    return{M,x1:x}};
  // the length of a row, so it can be centred
  const wide=L=>L.split(' ').reduce((s,t)=>s+(t[0]==='_'?+t.slice(1)||12:size(t.split('!')[0])[0]+(shopP(t.split('!')[0])?3:6)),0);
  const town=(name,o)=>{const D=DISTRICTS.find(d=>d.name===name),made=[],xs=[];for(const S of o.streets){const L=Math.max(S.n?wide(S.n):0,S.s?wide(S.s):0),x0=S.x??Math.round((D.x0+D.x1)/2-L/2),x1=S.x1??x0+L;street(Math.max(3,x0-4),Math.min(MW-3,x1+4),S.y,S.t??T.DIRT);xs.push([x0-4,x1+4,S.y]);
      if(S.walk)for(let y=S.y-5;y<S.y;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(map[k]===T.GROUND||map[k]===T.DIRT){map[k]=T.ROAD;COB[k]=1}}
      for(const side of ['n','s'])if(S[side]){const w=wide(S[side]);made.push(...row(D,S[side],Math.round((x0+x1)/2-w/2)+(S.off||0)*(side==='s'?-1:1),S.y,side,{live:o.live,rough:o.rough,wear:o.wear,set:S.set}).M)}
      if(S.walk)for(let y=S.y-5;y<S.y;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(bIdx[k]<0&&(map[k]===T.GROUND||map[k]===T.DIRT)){map[k]=T.ROAD;COB[k]=1}}}
    // cross streets join each street to the next, wherever there is room between the houses
    for(let i=1;i<xs.length;i++){const [a0,a1,ya]=xs[i-1],[b0,b1,yb]=xs[i],lo=Math.max(a0,b0),hi=Math.min(a1,b1);let n=0;for(const f of [.5,.1,.9,.3,.7]){if(n>=(o.cross||2))break;const want=Math.round(lo+(hi-lo)*f);for(let d=0;d<34;d++){const x=want+(d%2?-1:1)*(d>>1);if(x<lo||x>hi-3)continue;let ok=true;for(let y=ya+3;y<yb&&ok;y++)for(let j=-1;j<4;j++)if(bIdx[idx(x+j,y)]>=0||map[idx(x+j,y)]===T.STRUCT)ok=false;if(!ok)continue;lane(x,ya+3,yb-1);n++;break}}}
    const trees=o.trees??40;for(let k=0,t=0;k<trees&&t<trees*40;t++){const x=ri(D.x0,D.x1),y=ri(D.y0,D.y1);let ok=true;for(let j=-2;j<=4&&ok;j++)for(let i=-2;i<=2;i++){const q=idx(x+i,y+j);if(bIdx[q]>=0||[T.ROAD,T.DIRT,T.STRUCT,T.RAIL,T.WATER,T.PAL,T.BRIDGE].includes(map[q])){ok=false;break}}if(ok&&plantTree(x,y))k++}
    for(let k=0,t=0;k<(o.cars||0)&&t<400;t++){const [a,b,y]=any(xs),x=ri(a+2,b-6);let ok=true;for(let j=0;j<2;j++)for(let i=0;i<4;i++)if(![T.ROAD,T.DIRT].includes(map[idx(x+i,y+j)]))ok=false;if(!ok)continue;for(let j=0;j<2;j++)for(let i=0;i<4;i++)map[idx(x+i,y+j)]=T.CAR;cars.push({tx:x,ty:y,h:true,v:ri(0,3)});addCont({x:(x+2)*TS,y:(y+2)*TS-4,tx:x+2,ty:y+1,kind:'Car',car:true,searched:false});k++}
    D.made=made;for(const E of made)if(E.lived)lampAt(E);TOWNS.push(D);return D};
  const lampAt=E=>{const d=E.b.back||E.b.doors[0];torches.push({x:(d.x+(d.x>E.b.x+E.b.w/2?-2:2))*TS+16,y:(E.b.back?E.b.y-1:E.b.y+E.b.h)*TS+24,lamp:1})};
  const free=(x,y,w,h)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=idx(x+i,y+j);if(bIdx[k]>=0||![T.GROUND,T.DIRT,T.TREE,T.FIELD,T.CROP].includes(map[k]))return false}return true},set=(x,y,w,h,k)=>free(x,y,w,h)&&addStruct(x,y,w,h,k);
  const graves=(x0,y0,x1,y1,p=.85)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(bIdx[k]>=0||map[k]===T.STRUCT||map[k]===T.ROAD)continue;if(x===x0||x===x1||y===y0||y===y1)map[k]=Math.abs(x-((x0+x1)>>1))<2&&y===y1||hh(x,y,31)<.1?T.GROUND:T.FENCE;else{map[k]=T.GROUND;if((x-x0)%2===0&&(y-y0)%3===1&&hh(x,y,32)<p)PROPS.push({x:x*TS+24,y:y*TS+24,ty:y,kind:hh(x,y,33)<.6?'graveS':'graveC'})}}};
  const pal=(x0,y0,x1,y1)=>{for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const k=idx(x,y);if(bIdx[k]<0&&map[k]!==T.STRUCT&&map[k]!==T.WATER&&map[k]!==T.BRIDGE&&map[k]!==T.DIRT&&map[k]!==T.ROAD)map[k]=T.PAL}};
  const field=(x,y,w,h)=>addCountryField(x,y,w,h);

  // standing water: shallow enough to wade, with the same soft edge the river has
  const floodIt=(cx0,cy0,rx,ry)=>{FLOODS.push([cx0,cy0,rx+4,ry+4]);for(let y=Math.floor(cy0-ry-4);y<=cy0+ry+4;y++)for(let x=Math.floor(cx0-rx-4);x<=cx0+rx+4;x++){const a=Math.atan2((y-cy0)/ry,(x-cx0)/rx),e=Math.hypot((x-cx0)/rx,(y-cy0)/ry)-1-.13*Math.sin(a*3+1)-.08*Math.sin(a*7),k=y*CORNW+x;RIV_D[k]=Math.min(RIV_D[k],clamp(Math.round(e*ry*9),-39,126))}
    for(let y=Math.floor(cy0-ry-4);y<cy0+ry+4;y++)for(let x=Math.floor(cx0-rx-4);x<cx0+rx+4;x++){const k=y*CORNW+x,q=idx(x,y);if(bIdx[q]<0&&RIV_D[k]+RIV_D[k+1]+RIV_D[k+CORNW]+RIV_D[k+CORNW+1]<0&&[T.GROUND,T.ROAD,T.DIRT,T.FIELD,T.CROP].includes(map[q])){map[q]=T.FORD;COB[q]=0;ROADT[q]=0}}};
  // ================ dead towns
  // Rooke: a crossroads with one good street, on the way to everywhere north
  town('Rooke',{trees:60,cars:5,cross:3,streets:[{y:1092,n:'queen pyramid gablefront bungalow foursquare shotgun tenant ell',s:'pyramid shotgun bungalow gablefront tenant pyramid shotgun'},{y:1160,t:T.ROAD,walk:1,n:'gas general cafe drug bank pool _ school church',s:'tenant shotgun foursquare _ pyramid bungalow gablefront tenant'}]});
  // Millbrook: a railway town. The line runs behind the last street, and the station faces it
  {const D=town('Millbrook',{trees:45,cars:7,cross:3,streets:[{y:1484,n:'foursquare bungalow queen gablefront pyramid shotgun church shotgun ell',s:'pyramid bungalow gablefront tenant shotgun pyramid'},{y:1552,t:T.ROAD,walk:1,n:'smithy butcher drygoods herald bank hotel cafe drug general tavern',s:'shotgun tenant pyramid _20 school foursquare'}]});
    for(const [t,x] of [['station!MILLBROOK',1312],['depot',1260],['depot',1352],['lumber',1392]])D.made.push(put(t,x,RAIL_Y-7-size(t.split('!')[0])[1]));set(1285,RAIL_Y-6,10,2,'carH');set(1375,RAIL_Y+3,10,2,'carH')}
  // Calder: five streets deep, brick at the middle and houses at the edges
  town('Calder',{trees:70,cars:22,cross:5,wear:3,streets:[
    {y:490,n:'foursquare gablefront queen pyramid bungalow foursquare gablefront shotgun shotgun foursquare queen',s:'gablefront pyramid shotgun foursquare gablefront bungalow shotgun'},
    {y:558,t:T.ROAD,walk:1,n:'boarding laundry butcher drygoods herald hotel gunsmith cafe drygoods bank pool laundry boarding',s:'foursquare gablefront foursquare pyramid shotgun gablefront foursquare'},
    {y:626,t:T.ROAD,walk:1,n:'tavern drug hotel herald drygoods bank townhall hotel drygoods cafe gunsmith bakery drug hotel',s:'boarding foursquare gablefront _30 boarding foursquare gablefront'},
    {y:694,t:T.ROAD,walk:1,n:'gas general butcher laundry pool hotel church _ school drygoods herald general tavern',s:'shotgun gablefront foursquare shotgun pyramid gablefront shotgun'},
    {y:756,n:'workshop depot station!CALDER depot lumber smithy barn',set:7}]});
  // ================ small dead towns: each is one thing to remember
  // Thornbury: they burned the church
  {const D=town('Thornbury',{trees:55,cars:1,wear:3,streets:[{y:1100,n:'tenant shotgun general _34 pyramid cabin',s:'shotgun tenant pyramid'}]});const s=addStruct(210,1086,3,4,'chapel');for(let j=-3;j<=8;j++)for(let i=-6;i<=8;i++)if(map[idx(210+i,1086+j)]===T.GROUND&&hh(i,j,41)<.7)map[idx(210+i,1086+j)]=T.DIRT;graves(222,1078,236,1094,.6)}
  // Wickham: a hotel nobody lives in, with a lamp in one window
  {const D=town('Wickham',{trees:45,cars:2,streets:[{y:700,t:T.ROAD,n:'cafe hotel general _ shotgun pyramid',s:'gablefront tenant shotgun'}]});const H=D.made.find(E=>E.b.trade==='hotel');if(H)torches.push({x:(H.b.x+3)*TS,y:(H.b.y+3)*TS,lamp:1})}
  // Ashford: more graves than there were ever houses
  {const D=town('Ashford',{trees:35,cars:2,streets:[{y:751,n:'church _ school tenant shotgun gablefront',s:'pyramid shotgun bungalow'}]});graves(688,690,762,722,.92);graves(772,694,820,720,.9);graves(800,772,838,798,.95)}
  // Amberlea: the river came up the main street and never went home
  {town('Amberlea',{trees:60,cars:3,wear:3,streets:[{y:1450,t:T.ROAD,n:'general drug cafe _ foursquare shotgun pyramid',s:'gablefront tenant bungalow'}]});floodIt(2006,1452,74,9.5)}
  // Dunmore: the county hospital
  town('Dunmore',{trees:35,cars:7,streets:[{y:1192,t:T.ROAD,n:'boarding laundry townhall!HOSPITAL drug _ foursquare queen',s:'gablefront foursquare pyramid bungalow'}]});
  // Greywater: a freight yard with a few houses attached
  {town('Greywater',{trees:20,cars:4,streets:[{y:1552,n:'workshop smithy general boarding _ shotgun shotgun shotgun tenant',s:'depot depot _ station!GREYWATER depot'}]});for(const y of [1612,1616,1620])for(let x=2536;x<=2748;x++)if(map[idx(x,y)]===T.GROUND||map[idx(x,y)]===T.TREE)map[idx(x,y)]=T.RAIL;for(const [x,y] of [[2560,1609],[2590,1613],[2602,1613],[2640,1617],[2668,1609],[2680,1609],[2700,1613],[2724,1617]]){for(let j=0;j<2;j++)for(let i=0;i<10;i++)if(map[idx(x+i,y+j)]===T.RAIL)map[idx(x+i,y+j)]=T.GROUND;set(x,y,10,2,'carH')}set(2752,1600,7,4,'elevator')}

  // ================ where people live
  // Vell: a co-op farm town, nearly all barns and fields
  {town('Vell',{live:1,trees:20,streets:[{y:1237,n:'barn ell general church tenant bungalow ell barn',s:'pyramid tenant foursquare barn'},{y:1290,n:'barn tenant _ smithy tenant barn'}]});for(const [x,y,w,h] of [[856,1172,40,22],[904,1172,34,20],[1012,1172,44,22],[860,1318,46,16],[914,1318,40,18],[990,1318,50,16],[1036,1256,26,18]])field(x,y,w,h);const x=948,y=1212;if(free(x-1,y-1,3,3)){map[idx(x,y)]=T.STRUCT;mills.push({tx:x,ty:y,x:x*TS+16,y:y*TS+28,ph:2})}}
  // Fenwick: cabins in the trees
  town('Fenwick',{live:1,trees:170,streets:[{y:311,n:'cabin cabin tenant _ cabin church cabin',s:'cabin tenant cabin'},{y:270,n:'cabin barn cabin cabin'}]});
  // Coldharbour: a camp under the ridge, fenced, with one way in from each road
  {town('Coldharbour',{live:1,rough:1,trees:10,streets:[{y:811,n:'cabin smithy lumber depot boarding cabin',s:'cabin cabin tenant cabin'}]});for(const [x,y] of [[2412,752],[2430,748],[2452,750],[2474,747],[2496,750],[2518,748],[2540,752]])set(x,y,hh(x,y,5)<.5?6:5,hh(x,y,5)<.5?4:3,hh(x,y,5)<.5?'hill':'ridge');pal(2404,760,2404,862);pal(2556,760,2556,862);pal(2404,862,2556,862)}
  // Northgate: a gatehouse, a bunkhouse and a wall, at the north bridge
  {town('Northgate',{live:1,trees:25,streets:[{y:226,n:'depot boarding general smithy tenant _ barn',s:'tenant shotgun foursquare tenant'}]});pal(2056,160,2056,274);pal(2228,160,2228,274);pal(2056,160,2228,160);pal(2056,274,2228,274);for(const [x,y] of [[2229,223],[2229,230],[2054,223],[2054,230]])set(x,y,2,2,'watchG')}
  // Harrow: a dead city with its lamps lit along the river. Only the docks are lived in
  {const dock=(x,y)=>x>1680&&y>560;const D=town('Harrow',{live:dock,trees:30,cars:9,cross:4,streets:[
      {y:492,n:'foursquare gablefront queen boarding pyramid church foursquare gablefront',s:'gablefront foursquare shotgun pyramid gablefront foursquare'},
      {y:557,t:T.ROAD,walk:1,n:'gas drygoods hotel cafe bank herald townhall drug tavern hotel butcher gunsmith',s:'boarding gablefront _30 foursquare shotgun'},
      {y:618,t:T.ROAD,x:1500,x1:1806,off:50,n:'workshop general laundry _24 pool trading!EXCHANGE hotel depot depot'}]});
    // the piers
    for(let y=556;y<664;y++)for(let x=1784;x<1816;x++)if(map[idx(x,y)]===T.TREE)map[idx(x,y)]=T.GROUND;/* out over deep water and no further: a pier is not a way across */
    for(const y of [572,600,624,648])for(let j=0;j<3;j++){let n=0;for(let x=1806;x<1840&&n<6;x++){const k=idx(x,y+j);if(map[k]===T.WATER)n++;else if(!isLand(map[k]))continue;map[k]=T.BRIDGE;ROADT[k]=0;SPAN.set(k,1)}}
    street(1798,1803,560,T.DIRT,96);street(1786,1803,618,T.ROAD);for(const y of [580,608,636,652])torches.push({x:1797*TS,y:y*TS,lamp:1});for(const [x,y] of [[1794,568],[1805,590],[1794,644],[1805,656]])set(x,y,2,1,'crates')}

  // ================ every road runs in to the street it was heading for
  for(const R0 of ROADS)for(const [nm,L] of [[R0.from,R0.pts.slice(0,1)],[R0.to,R0.pts.slice(-1)]]){const D=DISTRICTS.find(d=>d.name===nm);if(!D||D.bare||nm==='Warwick'||nm==='Hollow Creek')continue;const x0=Math.round(L[0][0]),y0=Math.round(L[0][1]),from=new Map(),Q=[idx(x0,y0)],seen=new Set(Q);let hit=-1;
    for(let q=0;q<Q.length&&q<90000;q++){const k=Q[q],x=k%MW,y=k/MW|0,t=map[k];if((t===T.DIRT||t===T.ROAD)&&!ROADT[k]&&q>0&&x>=D.x0-20&&x<=D.x1+20&&bIdx[k]<0&&(tAt(x-6,y)===t||tAt(x+6,y)===t)&&(tAt(x-9,y)===t||tAt(x+9,y)===t)){hit=k;break}
      for(const d of [1,-1,MW,-MW]){const n=k+d;if(seen.has(n)||n<0||n>=MW*MH_W)continue;const u=map[n];if(bIdx[n]>=0||bIdx[n+1]>=0||bIdx[n-1]>=0||!(isLand(u)||u===T.ROAD||u===T.PAL))continue;seen.add(n);from.set(n,k);Q.push(n)}}
    if(hit<0){MISS.push('road into '+nm);continue}const P0=[];for(let k=hit;k!=null;k=from.get(k))P0.push([k%MW,k/MW|0]);if(P0.length>2){const Q0=P0.filter((q,i)=>i===0||i===P0.length-1||i%9===0);for(const [x,y] of P0)for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const q=idx(x+i,y+j);if(map[q]===T.PAL)map[q]=T.DIRT}markRoad(throughPts(Q0),0)}}
  // ================ roadside stops: a palisade, a bed and somebody awake
  for(const w of WAYS){const YW=26,YH=22;let at=null;for(let d=0;d<90&&!at;d+=2)for(let a=0;a<16&&!at;a++){const x=Math.round(w.x+Math.cos(a*.3927)*d-YW/2),y=Math.round(w.y+Math.sin(a*.3927)*d-YH);if(x<3||y<6||inDist(x,y,YW,YH,3))continue;if(free(x,y,YW,YH+1)&&!roadIn(x,y,YW,YH))at=[x,y]}
    if(!at){console.warn('no room for '+w.name);continue}const [x,y]=at;w.at=at;for(let j=y;j<y+YH;j++)for(let i=x;i<x+YW;i++)map[idx(i,j)]=T.GROUND;
    const b=put('tenant',x+3,y+3,{live:1,bare:1}),c=put('cabin',x+3+16,y+4,{live:0,wear:1});w.b=b.b;b.b.kind='WAYHOUSE';
    for(let i=x;i<x+YW;i++)for(const j of [y,y+YH-1])if(bIdx[idx(i,j)]<0)map[idx(i,j)]=T.PAL;for(let j=y;j<y+YH;j++)for(const i of [x,x+YW-1])if(bIdx[idx(i,j)]<0)map[idx(i,j)]=T.PAL;
    const gx=x+(YW>>1)-1;for(let i=0;i<3;i++)map[idx(gx+i,y+YH-1)]=T.DIRT;path(gx+1,y+YH);torches.push({x:(gx-1)*TS+16,y:(y+YH)*TS+22},{x:(gx+3)*TS+16,y:(y+YH)*TS+22});
    DISTRICTS.push({name:w.name,tier:0,way:1,x0:x,y0:y,x1:x+YW-1,y1:y+YH-1,u:.05,lx:gx,ly:y+YH-4})}
  // a footpath from somewhere to the nearest road
  function path(x0,y0){let b=null,bd=1e9;for(const R0 of ROADS)for(const [x,y] of R0.pts){const d=Math.hypot(x-x0,y-y0);if(d<bd){bd=d;b=[x,y]}}if(!b||bd>120)return;const n=Math.ceil(bd*1.5);for(let k=0;k<=n;k++){const t=k/n,x=Math.round(x0+(b[0]-x0)*t+Math.sin(t*3.14)*4),y=Math.round(y0+(b[1]-y0)*t);for(const i of [0,1]){const q=idx(x+i,y);if([T.GROUND,T.TREE,T.FIELD,T.CROP,T.FENCE].includes(map[q]))map[q]=T.DIRT}}}
  function roadIn(x,y,w,h){for(let j=y-1;j<=y+h+1;j++)for(let i=x-1;i<=x+w+1;i++)if(ROADT[idx(i,j)])return true;return false}
  // ================ farms that are still worked
  const spotFor=(x0,y0,w,h,r)=>{for(let d=0;d<r;d+=2)for(let a=0;a<16;a++){const x=Math.round(x0+Math.cos(a*.3927)*d),y=Math.round(y0+Math.sin(a*.3927)*d);if(x<4||y<12||x+w>MW-4||y+h>MH_W-8||inDist(x,y,w,h,2)||nearW(x,y,w,h)||roadIn(x,y,w,h))continue;let ok=true;for(let j=0;j<h&&ok;j+=1)for(let i=0;i<w;i++){const k=idx(x+i,y+j);if(bIdx[k]>=0||!isLand(map[k])){ok=false;break}}if(ok)return[x,y]}return null},clear=(x,y,w,h)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)map[idx(i,j)]=T.GROUND};
  for(const h of HOMESTEADS){const at=spotFor(h.x,h.y,44,38,110);if(!at){console.warn('no room for '+h.name);continue}const [x,y]=at;clear(x,y,44,38);const E=put('ell',x+3,y+3,{live:1,out:1}),B=put('barn',x+25,y+5,{live:1,rough:1,out:1});h.b=E.b;field(x+3,y+27,36,9);set(x+41,y+22,2,1,'hay');
    if(free(x+40,y+3,1,1)){map[idx(x+40,y+3)]=T.STRUCT;mills.push({tx:x+40,ty:y+3,x:(x+40)*TS+16,y:(y+3)*TS+28,ph:rng()*4})}const d=E.b.doors[0];path(d.x,y+25);h.x=d.x;h.y=d.y+2;
    DISTRICTS.push({name:h.name,tier:0,way:2,x0:x,y0:y,x1:x+43,y1:y+37,u:.05,lx:d.x,ly:Math.min(y+24,d.y+4)})}
  // ================ houses with no name on the map
  const GROUPS=['ell barn tenant','shotgun shotgun tenant cabin','cabin cabin barn','bungalow pyramid tenant','shotgun tenant shotgun','cabin tenant','ell barn cabin'];
  CLUSTERS.forEach(([cx0,cy0],i)=>{const D=DISTRICTS.find(d=>d.noMap&&d.lx===cx0),L=GROUPS[i],w=wide(L),x0=cx0-(w>>1),R0=row(D,L,x0,cy0,'n',{out:1});street(x0-2,x0+w,cy0,T.DIRT,2);path(cx0,cy0+2);if(i%2===0)field(cx0-20,cy0+8,34,14);for(let k=0;k<14;k++)plantTree(ri(D.x0,D.x1),ri(D.y0,D.y1))});
  // ================ along the roads. Uneven on purpose: some stretches have nothing
  {const cont=(tx,ty,kind,place,o)=>addCont({tx,ty,x:tx*TS+16,y:ty*TS+16,kind,place,searched:false,...o}),clr=(x,y,w,h)=>!inDist(x,y,w,h,8)&&!nearW(x-12,y-12,w+24,h+24)&&areaFree(x,y,w,h,1)&&!roadIn(x-1,y-1,w+2,h+2),trees=(x,y,r,n)=>{for(let k=0;k<n;k++){const a=rng()*6.283,d=r*(.6+rng()*.6);plantTree(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d))}},
    house=(n,x,y,m)=>{const [w,h]=size(n);if(!clr(x-3,y-4,w+6,h+10))return 0;return put(n,x,y,{out:1})?(path(x+(w>>1),y+h+1),m):0},
    lay={wagon(x,y){if(!clr(x,y,4,3))return 0;map[idx(x,y)]=T.CAR;map[idx(x+1,y)]=T.CAR;addCont({tx:x+1,ty:y,x:x*TS+32,y:y*TS+16,kind:'Wagon',place:'WAGON',wagon:1,searched:false});cont(x+3,y+1,'Crate','WAGON');return 1},
      car(x,y){if(!clr(x,y,4,2))return 0;for(let j=y;j<y+2;j++)for(let i=x;i<x+4;i++)map[idx(i,j)]=T.CAR;cars.push({tx:x,ty:y,h:true,v:ri(0,3)});addCont({x:(x+2)*TS,y:(y+2)*TS-4,tx:x+2,ty:y+1,kind:'Car',car:true,searched:false});return 1},
      camp(x,y){if(!clr(x,y,6,5))return 0;torches.push({x:(x+3)*TS,y:(y+2)*TS+16});addStruct(x+4,y+3,2,1,'hay');cont(x+1,y+1,'Trunk','CELLAR');cont(x+5,y+1,'Crate','CELLAR');return 2},
      ruin(x,y){if(!clr(x,y,4,6))return 0;addStruct(x,y,3,4,'chapel');cont(x+1,y+5,'Cellar','CHURCH');trees(x+2,y+3,6,5);return 2},
      well(x,y){if(!clr(x,y,3,3))return 0;stations.push({x:x*TS+32,y:y*TS+40,kind:'water',way:1,label:'Draw water from the roadside well'});trees(x+1,y+1,5,3);return .01},
      cabin:(x,y)=>house('cabin',x,y,2),tenant:(x,y)=>house('tenant',x,y,2),gas:(x,y)=>house('gas',x,y,2),general:(x,y)=>house('general',x,y,3)},
    deck=['wagon','wagon','car','car','camp','camp','cabin','cabin','tenant','gas','general','ruin','well','well'];
    for(const R0 of ROADS)for(let p=ri(40,120);p<R0.pts.length-20;p+=ri(80,240)){for(let t=0;t<9;t++){const [x,y]=R0.pts[Math.min(R0.pts.length-1,Math.max(0,p+ri(-8,8)))],k=any(deck),big=lay[k].length&&['cabin','tenant','gas','general'].includes(k),s=rng()<.5?-1:1,n=lay[k](Math.round(x)+(big?ri(-16,4):s*ri(4,8)),Math.round(y)+(big?-ri(24,28):s*ri(4,7)));if(n){if(n>=1&&rng()<.8)SPOTS.push([Math.round(x),Math.round(y)+6,n]);break}}}}
  // ================ what belongs to people is theirs, and nobody waits upstairs in a house that is lived in
  {const own=HOUSES.filter(E=>E.lived);for(let i=containers.length-1;i>=0;i--){const c=containers[i],E=own.find(E=>c.outOf===E||Object.values(E.at).some(a=>a&&a[2]===c.b));if(!E)continue;containers.splice(i,1);CTILE.delete(c.ty*MW+c.tx);if(!c.outOf)addDeco({tx:c.tx,ty:c.ty,x:c.x,y:c.y,kind:c.kind,art:c.art,searched:false})}
    for(let i=UPZ.length-1;i>=0;i--)if(own.some(E=>E.u===UPZ[i]))UPZ.splice(i,1)}
  for(let k=0;k<ROADT.length;k++)if(ROADT[k]&&bIdx[k]<0&&[T.GROUND,T.TREE,T.FENCE,T.FIELD,T.CROP].includes(map[k]))map[k]=T.DIRT;   // yards must not eat the road
  // places jobs send you to
  {const at=spotFor(440,1322,3,4,60);if(at){const x=at[0]+1,y=at[1]+1;clear(at[0],at[1],3,4);map[idx(x,y)]=T.STRUCT;const m={tx:x,ty:y,x:x*TS+16,y:y*TS+28,ph:3};mills.push(m);SITES.mill={x:m.x,y:m.y+44}}const b=HOUSES.filter(E=>E.b.trade==='barn'&&!E.lived&&E.b.outlying).sort((a,c)=>Math.hypot(a.b.x-TOWN.cx,a.b.y-TOWN.cy)-Math.hypot(c.b.x-TOWN.cx,c.b.y-TOWN.cy))[0];if(b)SITES.barn={x:(b.b.x+b.b.w/2)*TS,y:(b.b.y+b.b.h+1)*TS+4}}
  seed=keep}
