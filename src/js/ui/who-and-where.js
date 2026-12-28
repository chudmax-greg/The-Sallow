// ---------- who buys what, and which house is which ----------
// You know what somebody has told you or what you have walked up to, and nothing else. KNOW is kept in the save.
//   buy: thing -> who buys it      house: propId -> 1 once you have seen the name on it      who: propId -> the people you know are there
const KNOW={buy:{},house:{},who:{}};
const saveKnow=()=>JSON.parse(JSON.stringify(KNOW));
function loadKnow(d){d=d||{};KNOW.buy={...d.buy};KNOW.house={...d.house};KNOW.who={...d.who}}
const DOC_BUYS={drugs:.9,fever:.6};   /* what the doctor takes off anybody's hands, over the bandages she runs out of */
const docBuys=n=>n.role==='doctor'&&n.act==='work'?DOC_BUYS:null;
const buyKey=k=>GUNS[k]?'GUN':MELEE[k]?'MELEE':k;
const buysOf=n=>n.role==='doctor'?DOC_BUYS:SHOPS[n.role]?SHOPS[n.role].buys:null;
const docName=n=>n.role==='doctor'?'Dr. '+n.name.split(' ').pop():n.name;
// the best buyer for a thing: in this town if there is one, or else in Warwick
function whoBuys(k,not){const q=buyKey(k),L=G.filter(g=>g!==not&&!g.dead&&!g.away&&buysOf(g)&&buysOf(g)[q]).sort((a,b)=>buysOf(b)[q]-buysOf(a)[q]);
  const here=not&&not.settlement;return here&&L.find(g=>g.settlement===here)||L.find(g=>!g.settlement)||null}
const propShop=p=>p.type!=='residential';
const propOfB=b=>b&&b.propId?propById(b.propId):null;
// the lowest row of houses is called South Street in the deeds, but it looks out on the railway
function streetOf(p){const b=propBuilding(p.id);if(b&&b.y>NW.y+104)return'by the railway';return'on '+(p.street||'Main Street').split(',')[0].replace(/^West end /,'')}
function shopOf(n){if(n.role==='doctor'&&!n.settlement)return propById('ivy_rooms');return PROPERTIES.find(p=>p.ownerName===n.name&&propShop(p))||null}
const WORKS_AT={arms:'at the trading post on Main Street',miller:'at the windmill',baker:'at the bakery on Main Street',produce:'at the stall in the square'};
function shopAt(n){const p=!n.settlement&&shopOf(n);return p?`at ${/^(Ivy|Lowell|Kessler|Pike|Boyd|Ames|Shaw|Pruitt|Ward)/.test(p.name)?'':'the '}${p.name}${streetOf(p)==='by the railway'?', by the railway':' '+streetOf(p)}`:WORKS_AT[n.role]||(n.settlement?'at '+n.settlement:'in Warwick')}
function learnBuyer(k,n){KNOW.buy[buyKey(k)]=docName(n)}
function learnPerson(id,n){KNOW.house[id]=1;const L=KNOW.who[id]||(KNOW.who[id]=[]);if(!L.includes(n.name))L.push(n.name)}
// what a shopkeeper says about a thing he does not want. Being told counts as knowing
function notMyTrade(n,k){const b=whoBuys(k,n);if(!b)return`"Not my trade. I don't know who'd want it."`;learnBuyer(k,b);const p=!b.settlement&&shopOf(b);if(p)learnPerson(p.id,b);
  return`"Not my trade. ${docName(b)} might, ${shopAt(b)}${n.settlement&&!b.settlement&&!/Warwick/.test(shopAt(b))?', in Warwick':''}."`}
function buyerLine(k){const w=KNOW.buy[buyKey(k)];return w?`${escH(w)} buys ${GUNS[k]?'guns':MELEE[k]?'tools and blades':'these'}.`:''}
// meeting somebody in a place tells you they belong there
function metAt(n){if(n.settlement)return;const i=bAt(n.x,n.y),p=i>=0?propOfB(buildings[i]):null;if(p&&(n.homeB===buildings[i]||shopOf(n)===p))learnPerson(p.id,n)}
const placeKnown=p=>propShop(p)||KNOW.house[p.id]||p.playerOwned||p.id==='pine_cottage';
function placeLine(p){const st=streetOf(p);if(!placeKnown(p))return[`A house ${st}`,''];
  let w='';if(p.playerOwned)w='Yours.';else if(p.id==='pine_cottage')w=RENT.evicted?'You are locked out.':RENT.active?'You rent here.':'';
  if(!w){const L=(KNOW.who[p.id]||[]).map(x=>G.find(g=>g.name===x&&!g.dead)).filter(Boolean),d=L.find(n=>n.role==='doctor');if(d)w=`${docName(d)} sees patients here, 8 to 5.`;else if(!propShop(p)&&L.length)w=L.length>1?`${L[0].name} and ${L[1].name} live here.`:`${L[0].name} lives here.`}
  return[`${p.name}, ${st.replace(/^on /,'')}`,w]}
// the building under the mouse, counting its roof
let TOWN_B=null;const townPlaces=()=>TOWN_B||(TOWN_B=buildings.filter(b=>!b.upper&&b.propId&&propById(b.propId)).sort((a,b)=>b.y+b.h-a.y-a.h));
function placeUnder(x,y){for(const b of townPlaces())if(x>=b.x*TS&&x<(b.x+b.w)*TS&&y<(b.y+b.h)*TS&&y>=b.y*TS-60-(b.up||0))return propOfB(b);return null}
const doorOf=b=>b.fdoor||(b.doors||[])[0];
function doorstep(){for(const b of townPlaces()){const d=doorOf(b);if(d&&Math.abs(d.x*TS+16-P.x)<58&&P.y>d.y*TS&&P.y-d.y*TS<96)return propOfB(b)}return null}
// ---- street signs: a post at the corner with the name on it
const STREET_SIGNS=[];
{const put=(x,y,t)=>{for(const o of [0,1,-1,2,-2,3,-3,4,-4]){const k=idx(x+o,y);if(bIdx[k]<0&&[T.GROUND,T.DIRT,T.ROAD].includes(map[k])){STREET_SIGNS.push({x:(x+o)*TS+16,y:y*TS+26,ty:y,t,seed:x*7+y});return}}};
  for(const [y,t] of [[NW.NORTH-1,'NORTH STREET'],[NW.MAIN-1,'MAIN STREET'],[NW.SOUTH-1,'SOUTH STREET']])for(const x of [NW.x-14,NW.AVE-2,NW.x+106])put(x,y,t)}
function drawStreetSign(s){const [x,y]=scr(s.x,s.y),c=s.c||(s.c=W2.signBoard(s.t,s.seed));rect(x-9,y-2,18,3,'rgba(0,0,0,.4)');rect(x-3,y-82,6,82,'#140e0a');rect(x-2,y-82,4,82,'#54402a');rect(x-2,y-82,1,82,'#7a6040');lc.drawImage(c,Math.round(x-c.lw*.6),y-86,c.lw*1.2,c.lh*1.2)}
const signUnder=(x,y)=>STREET_SIGNS.find(s=>Math.abs(x-s.x)<50&&y<s.y+4&&y>s.y-92);
{const b=propBuilding('ivy_rooms');if(b&&b.fdoor){b.sign='DOCTOR';b.signSeed=88;b.signDy=44;b.signDoor={x:b.fdoor.x-1.75,y:b.fdoor.y,side:1}}}
// ---- on the screen: the place under the mouse, and the place whose step you are on
function drawPlaces(){if(!running||P.dead||P.lvl||tableOpen()||POP||bAt(P.x,P.y)>=0)return;const at=doorstep();if(at)KNOW.house[at.id]=1;
  const plate=(a,b,x,y)=>{ctx.font=F(600,15);let w=ctx.measureText(a).width;if(b){ctx.font=F(400,14);w=Math.max(w,ctx.measureText(b).width)}w+=26;const h=b?46:28;x=clamp(x,w/2+4,VW-w/2-4);panel(x-w/2,y,w,h);text(a,x,y+19,'#d8cfbd',600,15,'center');if(b)text(b,x,y+37,'#9a907e',400,14,'center')};
  const mx=mouse.wx,my=mouse.wy;if(Math.hypot(mx-P.x,my-P.y)<620){const s=signUnder(mx,my);if(s){const t=s.t.toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());plate(t,'',mouse.sx,mouse.sy+24);return}
    const p=placeUnder(mx,my);if(p&&p!==at){const [a,b]=placeLine(p);plate(a,b,mouse.sx,mouse.sy+24)}}
  if(at){const [a,b]=placeLine(at);plate(a,b,VW/2,VH-(b?194:176))}}
