// ---------- the dead in a town laid out by hand ----------
// Elsewhere the ledger in county-dead.js scatters them by map square. In a hand-laid town every one of them has a post: a room, or a stretch of street.
// Who is at a post is rolled once per playthrough (P.lootSeed): s asleep, a awake, '' nobody. Any building can turn out empty, and any can not.
// To add one: ['id', building look, room letter, [[chance, who], ...]] indoors, or ['id', [x0,y0,x1,y1], [[chance, who], ...]] outside, in map tiles.
// Killed ones stay killed. Others can walk in from the country round about and take their place: see migration.js.
const TOWN_POSTS=[
  // ---- outside. There is always a knot of them in front of the bank. The backs of the shops and the green are the ways round
  ['main',[226,1486,243,1489],[[.45,'aaa'],[.35,'aaaa'],[.2,'aaaas']]],
  ['green',[205,1497,258,1513],[[.5,''],[.5,'aa']]],
  ['gas',[146,1485,160,1489],[[.55,''],[.3,'aa'],[.15,'aas']]],
  ['elmw',[190,1425,222,1427],[[.5,''],[.5,'aa']]],
  ['elme',[262,1425,300,1427],[[.5,''],[.5,'aa']]],
  ['graves',[282,1484,298,1489],[[.55,''],[.25,'aa'],[.2,'ass']]],
  ['lanes',[190,1384,280,1392],[[.6,''],[.4,'aa']]],
  // ---- shops. The storeroom is worth the trouble, so that is where they are
  ['gas in','gas101','U',[[.575,''],[.3,'s'],[.125,'aa']]],
  ['smithy','smithy102','O',[[.575,''],[.25,'s'],[.175,'aa']]],
  ['general','general103','K',[[.425,''],[.175,'aa'],[.4,'ss']]],
  ['drug','drug104','K',[[.27,''],[.33,'s'],[.15,'aa'],[.25,'ss']]],
  ['cafe','cafe105','E',[[.55,''],[.35,'s'],[.1,'aa']]],
  ['bank','bank106','O',[[.575,''],[.25,'s'],[.175,'aa']]],
  ['pool','pool107','K',[[.5,''],[.15,'aa'],[.35,'ss']]],
  ['hotel','hotel108','L',[[.55,''],[.45,'s']]],
  ['hotel up','hotel108','h',[[.35,''],[.5,'s'],[.15,'aa']]],
  ['hotel b','hotel108','B',[[.8,''],[.2,'aa']]],
  ['church','church109','N',[[.15,''],[.3,'hhhh'],[.55,'hhhhh']]],
  ['school','school110','W',[[.8,''],[.2,'s']]],
  // ---- houses. Upstairs is not a sure thing any more
  ['h111','pyramid111b','A',[[.6,''],[.4,'s']]],['h112','shotgun112b','k',[[.925,''],[.075,'aa']]],['h113','tenant113b','l',[[.7,''],[.3,'s']]],['h114','foursquare114b','B',[[.675,''],[.2,'s'],[.125,'aa']]],
  ['h121','queen121','h',[[.55,''],[.45,'s']]],['h121u','queen121','D',[[.9,''],[.1,'aa']]],['h122','pyramid122','B',[[.85,''],[.15,'s']]],['h123','gablefront123','k',[[.8,''],[.2,'s']]],
  ['h124','bungalow124','A',[[.925,''],[.075,'aa']]],['h125','foursquare125','l',[[.35,''],[.3,'s'],[.35,'aa']]],['h126','shotgun126','A',[[.85,''],[.15,'s']]],['h127','tenant127m','A',[[.85,''],[.15,'aa']]],['h128','ell128','B',[[.625,''],[.25,'s'],[.125,'aa']]],
  ['h131','gablefront131b','C',[[.8,''],[.2,'s']]],['h132','pyramid132b','k',[[.925,''],[.075,'aa']]],['h133','foursquare133b','A',[[.6,''],[.25,'s'],[.15,'aa']]],['h134','shotgun134b','A',[[.8,''],[.2,'s']]],['h135','bungalow135b','d',[[.925,''],[.075,'aa']]],
  ['h136','pyramid136b','A',[[.85,''],[.15,'s']]],['h137','tenant137b','b',[[.7,''],[.3,'s']]],['h138','pyramid138mb','l',[[.9,''],[.1,'aa']]],
  ['f141','ell141m','k',[[.775,''],[.15,'s'],[.075,'aa']]],['f142','barn142','Y',[[.55,''],[.35,'ss'],[.1,'aa']]],['f143','tenant143','k',[[.65,''],[.35,'s']]],['f144','barn144','Y',[[.65,''],[.15,'aa'],[.2,'ss']]],['f145','cabin145','p',[[.9,''],[.1,'aa']]]];
// ---- the lost side of Warwick. Quiet by the wall, where the watch and the scavengers thin them out, and worse the further in. At least one good street to walk in by every time
{const o=(x0,y0,x1,y1)=>[NW.x+x0,NW.y+y0,NW.x+x1,NW.y+y1];TOWN_POSTS.push(
  ['nw main',o(170,67,208,72),[[.35,'aaa'],[.4,'aaaa'],[.25,'aaaas']]],
  ['nw north',o(160,30,208,34),[[.5,''],[.5,'aa']]],['nw south',o(160,100,208,104),[[.55,''],[.3,'aa'],[.15,'aas']]],
  ['nw cross',o(171,38,175,62),[[.75,''],[.25,'aa']]],['nw backs',o(178,38,210,45),[[.35,''],[.35,'s'],[.3,'as']]],
  ['nw elev',o(131,113,145,125),[[.2,'ss'],[.4,'as'],[.4,'aas']]],
  ['nw hotel','hotel251','E',[[.5,''],[.5,'s']]],['nw hotel up','hotel251','h',[[.525,''],[.35,'s'],[.125,'aa']]],['nw pool','pool252','Z',[[.55,''],[.35,'s'],[.1,'aa']]],
  ['nw drug','drug253','K',[[.7,''],[.3,'s']]],['nw cafe','cafe254','E',[[.55,''],[.3,'s'],[.15,'aa']]],['nw dry','drygoods255','K',[[.475,''],[.35,'s'],[.175,'aa']]],['nw dry up','drygoods255','D',[[.55,''],[.45,'s']]],
  ['nw shotgun','shotgun242','A',[[.65,''],[.35,'s']]],['nw queen','queen243m','d',[[.525,''],[.35,'s'],[.125,'aa']]],['nw queen up','queen243m','h',[[.525,''],[.175,'aa'],[.3,'ss']]],
  ['nw four','foursquare244','d',[[.475,''],[.35,'s'],[.175,'aa']]],['nw four up','foursquare244','A',[[.7,''],[.3,'s']]],
  ['nw t263','tenant263','A',[[.6,''],[.4,'s']]],['nw g264','gablefront264m','a',[[.6,''],[.25,'s'],[.15,'aa']]],['nw g264 up','gablefront264m','B',[[.6,''],[.4,'s']]],
  ['nw depot','depot271','K',[[.5,''],[.35,'ss'],[.15,'aa']]],['nw t272','tenant272m','A',[[.775,''],[.225,'aa']]])}
// ---- the ones still doing what they used to (habits.js). Last, so the rolls above stay as they were
TOWN_POSTS.push(['hab smith','smithy102','I',[[.35,''],[.65,'h']]],['hab shop','general103','S',[[.35,''],[.65,'h']]],['hab school','school110','R',[[.35,''],[.65,'h']]],['hab door','gablefront123','a',[[.4,''],[.6,'h']]],
  ['hab table','queen121','k',[[.4,''],[.6,'h']]],['hab cradle','tenant113b','l',[[.4,''],[.6,'h']]],['hab rake',[288,1485,297,1488],[[.35,''],[.65,'h']]]);
// the towns laid out this way. A post belongs to the first one whose box it is in
const LAID=[{id:'hc',box:[HC.D.x0-8,HC.D.y0-8,HC.D.x1+8,HC.D.y1+8]},{id:'nw',box:TOWN.lost}],laidAt=(x,y)=>LAID.find(({box:[a,b,c,d]})=>x>=a&&x<=c&&y>=b&&y<=d);
const TOWN_DEAD=new Map(),TOWN_UPS=new Set(),townKill={};
for(const [n,q] of TOWN_POSTS.entries()){const [id,at]=q,mix=q[q.length-1],tiles=[];let up=null,cx,cy;
  if(Array.isArray(at)){const [x0,y0,x1,y1]=at;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(passZ(x,y)&&bIdx[idx(x,y)]<0)tiles.push(idx(x,y));cx=(x0+x1)/2;cy=(y0+y1)/2}
  else{const H=HOUSES.find(H=>H.town&&H.look===at),room=q[2];if(!H)continue;for(const f of ['ground','up'])if(H.at[f]&&!tiles.length)H.plan[f].forEach((r,j)=>[...r].forEach((c,i)=>{const k=idx(H.at[f][0]+i,H.at[f][1]+j);if(c===room&&map[k]===T.FLOOR&&!KEPT_TILES.has(k)){tiles.push(k);if(f==='up')up=H.at.up[2]}}));cx=H.b.x+H.b.w/2;cy=H.b.y+H.b.h/2}
  TOWN_DEAD.set(id,{id,town:id.startsWith('nw ')?'nw':'hc',n,mix,tiles,up,x:cx*TS,y:cy*TS,on:0})}
for(const H of HOUSES)if(H.town){H.b.town=1;if(H.wing)H.wing.town=1;if(H.u)TOWN_UPS.add(H.u)}
// a town with posts keeps nothing in the ledger
const postTown=(x,y)=>!!laidAt(x,y);
function postWho(p){const k=townKill[p.id];let r=hh(p.n+3,57+(k?k.gen||0:0),P.lootSeed);for(const [c,w] of p.mix){if((r-=c)<0)return w}return''}
// somewhere sensible to put one: not in a doorway, not on the stairs, not on top of another
function postSpot(p,asleep,by){let best=null;const L=by?p.tiles.filter(k=>Math.hypot(k%MW*TS+16-by.x,(k/MW|0)*TS+16-by.y)<115):null;for(let t=0;t<60;t++){const k=pick(L&&L.length>3?L:p.tiles);if(FURNT[k]&2)continue;const s=navPt(k%MW,k/MW|0);best=best||s;
    if(Z.some(z=>Math.hypot(z.x-s.x,z.y-s.y)<34)||asleep&&t<45&&(STAIRS.some(q=>Math.hypot(q.x-s.x,q.y-s.y)<90)||[0,1,-1,MW,-MW,2,-2,2*MW,-2*MW].some(d=>map[k+d]===T.DOOR)))continue;return s}return best}
function townDead(g){for(const p of TOWN_DEAD.values()){const d=Math.hypot(p.x-g.x,p.y-g.y),K=townKill[p.id];
    if(!p.on&&d<1100){p.on=1;if(HABITS[p.id]){habWake(p);continue}
      const who=postWho(p)+'a'.repeat(K?K.add||0:0),want=who.length-(K?K.n:0)-Z.reduce((n,z)=>n+(z.post===p.id),0);let ld=null;   // the ones awake outside keep together
      for(let i=0;i<want;i++){const s=who[i]==='s',at=p.tiles.length&&postSpot(p,s,!p.H&&!s?ld:null);if(!at)break;const z=newZombie(at.x,at.y);z.post=p.id;if(!s){if(ld)z.mob=ld.id;else ld=z}if(p.up!=null)z.up=p.up;z.idle=R(0,3);if(s)makeDormant(z);if(i===0)grassPost(p);if(!p.H)cameIn(z.x,z.y)}}
    else if(p.on&&d>1900){p.on=0;for(let i=Z.length-1;i>=0;i--){const z=Z[i];if(z.post===p.id&&!z.grabbing&&Math.hypot(z.x-g.x,z.y-g.y)>1500)Z.splice(i,1)}}}}
const postKill=z=>{if(!z.post)return;const k=townKill[z.post]||(townKill[z.post]={n:0,gen:0});k.n++;k.day=day;habGone(z)};
// left alone, they keep to where they were. One that has been drawn off walks back
function postMind(z){const p=TOWN_DEAD.get(z.post);if(!p||!p.tiles.length)return false;const ld=z.mob?Z.find(o=>o.id===z.mob&&Math.hypot(o.x-z.x,o.y-z.y)<700):null,near=ld?p.tiles.filter(k=>Math.hypot(k%MW*TS+16-ld.x,(k/MW|0)*TS+16-ld.y)<100):null,A=near&&near.length>3?near:p.tiles;for(let t=0;t<6;t++){const k=pick(A),x=k%MW,y=k/MW|0;if(FURNT[k]&2||Math.hypot(x*TS-z.x,y*TS-z.y)>420&&t<4)continue;const s=navPt(x,y),w=findPath(z.x,z.y,s.x,s.y);if(w&&w.length){z.path=w;return true}}return false}
const saveTownDead=()=>JSON.parse(JSON.stringify(townKill));
function loadTownDead(o){for(const k in townKill)delete townKill[k];Object.assign(townKill,o||{});for(const p of TOWN_DEAD.values())p.on=0;fallenReset()}
