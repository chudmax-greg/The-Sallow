// ---------- Warwick folk: everyone has a house, a job and a routine on the town clock ----------
let clock=7.5,pathBudget=2;const HOUR=75; // one town hour = 75 seconds on average: a whole day is 30 minutes
// the clock runs a little slower in the dark: daytime hours (6am-7pm) take 68 s, night hours (7pm-6am) about 83 s, so night is slightly the longer half
const DAY_HR=68,NIGHT_HR=(24*HOUR-13*DAY_HR)/11,hourLen=(c=clock)=>c>=6&&c<19?DAY_HR:NIGHT_HR,gameH=dt=>dt/hourLen();
const within=(h,a,b)=>{a=(a+24)%24;b=(b+24)%24;return a<=b?h>=a&&h<b:h>=a||h<b};
const fmtClock=h=>{const H=Math.floor(h),m=Math.floor((h-H)*6)*10;return `${(H%12)||12}:${String(m).padStart(2,'0')} ${H<12?'AM':'PM'}`};
const passN=(x,y)=>{if(x<0||y<0||x>=MW||y>=MH||FURNT[idx(x,y)]&6)return false;const t=map[idx(x,y)];return t===T.GROUND||t===T.ROAD||t===T.FLOOR||t===T.DOOR||t===T.DIRT||t===T.FIELD||t===T.CROP||t===T.RAIL||t===T.FORD||t===T.BRIDGE};
const wwB=k=>buildings.filter(b=>b.ww&&b.kind===k);
// a town building by its property name. One building can answer to two (the land office is a desk in the town hall)
const townB=id=>buildings.find(b=>b.propId===id||b.props&&b.props.includes(id));
// floor squares in the named rooms of a building (letters from its plan), away from doors, with room to stand
const roomTiles=(b,rooms)=>{const o=[];b.plan.forEach((r,j)=>[...r].forEach((c,i)=>{const x=b.px+i,y=b.py+j;if(rooms.includes(c)&&map[idx(x,y)]===T.FLOOR&&!(FURNT[idx(x,y)]&2)&&![[0,1],[0,-1],[1,0],[-1,0]].some(([p,q])=>tAt(x+p,y+q)===T.DOOR))o.push([x,y])}));return o};
// where somebody stands to do their job: beside the first of these pieces, dy below its foot (minus: behind it)
const workAt=(id,rooms,arts,dy,dx=0)=>{const b=townB(id),L=roomTiles(b,rooms),o=arts.map(a=>decos.find(d=>d.art===a&&L.length&&d.tx>=b.px&&d.tx<b.px+b.w&&d.ty>=b.py&&d.ty<b.py+b.h&&rooms.includes((b.plan[d.ty-b.py]||'')[d.tx-b.px]))).find(Boolean),m=L[L.length>>1],q=o?[o.x+dx,o.y+12+dy]:[m[0]*TS+16,m[1]*TS+16];
  let best=null;for(const [x,y] of L){const n=navPt(x,y),d=Math.hypot(n.x-q[0],n.y-q[1]);if(!best||d<best[0])best=[d,n]}return{x:best[1].x,y:best[1].y}};
const inner=b=>{const o=[];for(let y=b.y+1;y<b.y+b.h-1;y++)for(let x=b.x+1;x<b.x+b.w-1;x++){if(map[idx(x,y)]!==T.FLOOR||FURNT[idx(x,y)]&2||tAt(x,y+1)===T.DOOR||tAt(x,y-1)===T.DOOR||tAt(x-1,y)===T.DOOR||tAt(x+1,y)===T.DOOR)continue;if(decos.some(d=>d.tx===x&&d.ty===y)||stations.some(s=>(s.x/TS|0)===x&&(s.y/TS|0)===y))continue;o.push([x,y])}return o};
const area=(x0,y0,x1,y1,ok)=>{const o=[];for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)if(ok(map[idx(x,y)])&&!STRUCTS.some(st=>x>=st.x&&x<st.x+st.w&&y>=st.y&&y<st.y+st.h))o.push([x,y]);return o};
const nearIn=(b,x,y)=>inner(b).sort((a,c)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(c[0]-x,c[1]-y))[0];
const PLACES={tavern:inner(wwB('TAVERN')[0]),church:inner(wwB('CHURCH')[0]),square:area(NW.x+58,NW.y+75,NW.x+90,NW.y+96,t=>t===T.ROAD),
  garden:[...area(NW.x+58,NW.y+36,NW.x+70,NW.y+42,t=>t===T.FIELD),...area(NW.x+96,NW.y+35,NW.x+108,NW.y+41,t=>t===T.FIELD)],graves:area(NW.x+44,NW.y+7,NW.x+47,NW.y+25,t=>t===T.GROUND),yard:area(NW.x+43,NW.y+107,NW.x+47,NW.y+114,t=>t===T.GROUND),street:area(NW.x+4,NW.MAIN,NW.x+122,NW.MAIN+3,t=>t===T.ROAD),hall:area(NW.x+73,NW.y+64,NW.x+91,NW.y+67,t=>t===T.ROAD)};
const LOOT_BLD=buildings.filter(b=>!b.ww&&!b.farm&&!b.upper&&inner(b).length>3);
// ---------- scavenger runs: out past the wall by day, back inside before dark, and not everyone comes back ----------
const SCAV={ret:15,death:.035,lost:3}; // ret: hour they turn for home · death: chance per hour spent out · lost: hours of walking home before they are given up
const SCAV_RUN=(()=>{const [lx0,ly0,lx1,ly1]=TOWN.lost,o=[],seen=new Set();let houses=0;   // they work the lost side: over the wall and back before dark
  for(const b of buildings){if(b.ww||b.upper||b.claim)continue;if(b.x<lx0||b.x>lx1||b.y<ly0||b.y>ly1)continue;const ins=inner(b);if(ins.length<2)continue;houses++;
    for(const t of ins){const k=t[0]+','+t[1];if(seen.has(k))continue;seen.add(k);for(let q=0;q<8;q++)o.push(t)}}
  for(let y=ly0;y<=ly1+4;y++)for(let x=lx0+4;x<=lx1;x++){if(x<0||y<0||x>=MW||y>=MH||SAFE[idx(x,y)])continue;const t=map[idx(x,y)];
    if(t!==T.GROUND&&t!==T.DIRT&&t!==T.FIELD&&t!==T.CROP&&t!==T.ROAD)continue;const k=x+','+y;if(seen.has(k))continue;seen.add(k);o.push([x,y])}
  return{spots:o,houses}})();
const WARM_ROOMS=['TAVERN','BANK','TRADER','WORKSHOP','CHURCH','STORE','BUTCHER','OUTFITTER','GUNSMITH','BOARDING','SMITHY','TOWNHALL','COMMUNITY','BAKERY','LAUNDRY','HERALD'].map(k=>wwB(k)[0]).filter(Boolean).map(b=>[(b.x+b.w/2)*TS,(b.y+b.h*.62)*TS,Math.min(230,Math.max(b.w,b.h)*TS*.6)]);
const LINES={
  banker:['Warwick scrip spends at the trading post. Scrap spends everywhere.','The vault has been shut since \'61. Nothing in it but paper.','You want a loan, bring collateral. And come back breathing.','The weekly levy pays for the watch and the wall fund. Property tax is assessed every twenty-eight days. I keep both books.','Use the desk button for property tax and the town records.'],
  banker_off:['Bank\'s closed. Even a banker gets to sit down.','Ask me tomorrow. Between eight and five.'],
  barkeep:['Sit anywhere that isn\'t wet.','Cider, root beer, or the brown stuff. The brown stuff bites.','Scavengers drink on credit. You\'re not a scavenger yet.','Heard the dead out west are learning doors. That\'s not news.'],
  barkeep_off:['Doors open at ten. Come back thirsty.'],
  trader:['Cans, cloth, lamp oil. I trade fair, not cheap.','Caravan from Council Grove is late. Prices go up when they\'re late.','Bring me something I can\'t make and we\'ll talk.'],
  arms:['Rounds are dear. Powder\'s dearer.','I don\'t sell to drunks or the dead. You look like neither. Barely.','Bring me brass. Spent casings, any caliber.'],
  tinker:['If it\'s got a spring in it, I can fix it. If it\'s got rot in it, I can\'t.','The bench is yours when I\'m not on it.','Scrap. Always bring scrap.'],
  produce:['Squash, beans, cabbages. No rye. Rye has been trouble since my mother was young.','We burn any rye that comes up dark. Might be rot. Might be worse. I would not eat it out there.','Amos says the pumpkins are bigger this year. Amos says a lot.'],
  farmer:['Ground\'s good inside the wall. Outside, the ground\'s full of people.','Mind the beans.','That windmill\'s older than my granddad. Still turns, but the well under it went bitter years back. Every drop we drink gets hauled in.'],
  preacher:['Fifty-six winters. The Lord keeps count, and so do I.','We bury them whole here. Whatever they became.','The bread is blessed. Dark rye goes in the fire. Old habit, and I keep it.'],
  doctor:['Powder comes from Fenwick, when the road lets it. When it doesn\'t, I have none.','Sit still. You\'re bleeding on my floor.','Keep a bite clean and bound. I\'ve seen fever take a man from less.','Bad grain makes folk sick. Maybe that was the start, maybe not. Nobody knows. I can stitch you. I can\'t un-bite you.'],
  scav:['Main Street\'s picked clean the whole way down. Try the back rows.','The dead are thick around the grain elevator.','Brought back three cans and a boot. Good day.'],
  scav_loot:['Keep your voice down.','Working. Find your own house.','Something moved upstairs. Wasn\'t me.'],
  resident:['Warwick\'s not much, but the walls hold. Mostly.','Did you hear the north wall creak last night?','My boy went out looting in \'79. Still waiting.','Another week, another levy. At least the wall gets patched.','They took four dollars off my pay. Four dollars! For what, the privilege of standing guard myself?'],
  guard:['Gate\'s open till it isn\'t. Move along.','Three shamblers since sundown. Quiet, for here.','Don\'t you bring a horde to my gate.','Pay your levy and I\'ll keep standing here.'],
  guard_off:['Off shift. Ask somebody who\'s getting paid.','Twelve hours on that gate. My feet are dead even if I\'m not.'],
  mayor:['We take anyone with a trade and a back. We are full up on the other kind.','Every new mouth eats. Every new pair of hands builds. My ledger says we need hands.','The watch is short. If a newcomer can shoot, I will put a rifle in his hands.','Vagrants by the gate again. The patrol will deal with it.','Your weekly levy pays the watch and patches the walls. Don\'t make me send the sergeant for it.','We hold half this town. The other half still owes us taxes. Property tax pays for the records office and the hall.'],
  mayor_off:['Office hours are the daylight hours. Come back when the sun is up.'],
  vagrant:['Spare a drink?','I fought for this town once. Now I sleep by the gate.','A bottle buys you quiet. That is all I sell.'],
  landlord:['Rent is due by the fourth. I run rooms, not a charity.','I keep the ledgers for half the roofs in this town. Rent or taxes, it all comes due.','No pay, no key. That is how it has to be.','You are three weeks behind on the cottage. I have been patient. Do not mistake that for softness.'],
  landlord_off:['Ledger stays at the boarding house. Find me there in daylight.'],
  registrar:['Deeds, liens, claims. Every roof in Warwick leaves a paper trail.','A handshake is not a title. Register the deed.','The town records do not forget, even when folk do.','The old Mercer place is over the wall. Empty roofs still owe taxes to somebody.'],
  registrar_off:['Office hours are daylight. Records wait.'],
  grocer:['Cans, salt, lamp oil. Everything comes in on a cart and leaves at a price.','Cash or good trade. No credit until the ledger says otherwise.','If it is on the shelf, it is for sale.'],
  butcher:['Salt pork and tinned meat. It is not fresh, but it is honest.','I take food and pay fair. Bring me what you can carry.','A full smokehouse would be a fine thing. The co-op cannot spare the salt.'],
  clothier:['Cloth, bandages, boots when we have them. Dry goods do not stay dry long here.','Mended coats last longer than new promises.','Bring me cloth or trade, and I will find something for you.'],
  gunsmith:['A rifle is a tool. Keep it clean and it keeps you alive.','I sell cartridges and arms, and I do not ask where yours came from.','Bad powder ruins good steel. Buy the good stuff.'],
  blacksmith:['Iron, hinges, tires, blades. The forge is hot while the coal lasts.','Bring scrap and I will make it useful again.','Half the town wants a hinge and none wants to pay for the coal.'],
  seamstress:['I mend coats for pennies and taxes for the town.','Leave the coat. I will patch it before the next cold snap.','The sewing machine works. The roof leaks on it.'],
  labourer:['Day work at the lumber shed when there is work.','I take what is offered. Lifting pays less than it did.','If I miss another week of rent, Prudence will have my chairs in the street.'],
  clerk:['Counting cans and counting coppers. The job is the same either way.','Mrs. Shaw keeps the books. I keep the shelves.','Another week, another rent day.'],
  carpenter:['I build with what the county leaves us. Lumber is green, but it holds.','That roof on the boarding house will need boards again.','I do not own much. The house is ours, at least until the tax man calls.'],
  laundress:['Boiling water and lye. It is honest work and it takes the skin off your hands.','Bring the blood out before it sets. That is all I ask.','The laundry burns wood all day to keep the tubs warm.'],
  hallkeeper:['The hall is for weddings, meetings and funerals. We have had more of the last.','I keep the school books and the town minutes. Both are thin.','The library is open when I can keep the lamps filled.'],
  printer:['The Herald prints what the Mayor does not want said, when there is paper for it.','A town without a newspaper is just a crowd with a wall.','Two sheets, four columns. I run what people pay me to run.']};
let PATROL=null,NP_POSTS=[],NP_HOMES=[],NPC_ID=1000;
const sched=tab=>(n,h)=>{for(const [a,b,k] of tab)if(within(h,a,b))return k;return 'home'};
const GUARD_TOPS=['jacket','greatcoat','duster','vest','sweater','jacket'],GUARD_C=['#4a4e3a','#5a5440','#3d4650','#4e4636','#56503a','#44443a','#5c5a48'],WRED=['#7a2018','#8a1e16','#6e2a1e'];
function npcLook(sex,o){let L;for(let k=0;k<40;k++){L=randLook(false);if(L.sex===sex)break}L.sex=sex;if(sex==='f'&&L.facial)L.facial='none';if(sex==='m'&&L.top==='dress')L.top='shirt';return Object.assign(L,{pack:0,lantern:1},o||{})}
function guardLook(sex){const L=npcLook(sex,{top:pickR(GUARD_TOPS),topC:pickR(GUARD_C),bottom:Math.random()<.7?'pants':'breeches',bottomC:pickR(['#2a2c30','#3a3028','#3a3a30','#2e3440']),boots:pickR(['#161412','#1e1812','#24201a']),
  head:pickR(['helmet','helmet','flatcap','widebrim','beanie','fedora','none']),headC:pickR(['#5a5e60','#4e5a3e','#3a3a3e','#4a4234','#2e2218']),scarf:pickR(WRED),bandolier:true,gloves:pickR(['work','work','fingerless','none'])});
  if(L.head==='helmet')L.headC=pickR(['#5a5e60','#4e5a3e','#54584a']);if(Math.random()<.4)L.plates=1;return L}
function makeNPCs(){PLACES.tavern=roomTiles(wwB('TAVERN')[0],'Z');PLACES.church=roomTiles(wwB('CHURCH')[0],'N');const H=['ivy_rooms','haskins_house','gate_row'].map(townB),bank=wwB('BANK')[0],tav=wwB('TAVERN')[0],trd=wwB('TRADER')[0],shop=wwB('WORKSHOP')[0],church=wwB('CHURCH')[0],used=new Map();
  const bed=b=>{let t=roomTiles(b,b.kind==='HOME'?'ABCDlabd':b.kind==='BOARDING'?'sdh':b.kind==='TAVERN'?'KE':'OQK');if(t.length<4)t=inner(b);const k=used.get(b)||0;used.set(b,k+1);return t[(k*11+3)%t.length]};
  const tile=t=>({x:t[0]*TS+16,y:t[1]*TS+16});
  const add=(name,title,role,sex,home,o)=>{const n={id:G.length,name,first:name.replace(/^(Sgt\.|Dr\.|Brother) /,'').split(' ')[0],title,role,look:o.look||npcLook(sex,o.dress),x:0,y:0,r:11,aim:Math.PI/2,walk:0,lx:0,ly:0,home:tile(bed(home)),homeB:home,
    path:[],act:null,goal:null,idleT:0,wait:0,cd:Math.random(),hp:0,maxHp:0,threatT:0,alarmT:0,gun:o.gun||null,gunCond:100,jit:Math.random()*.3,opened:[],talkT:0,li:0,plan:o.plan,...o.extra};n.maxHp=n.hp=o.extra&&o.extra.guard?230:o.extra&&o.extra.scav?130:110;G.push(n);return n};
  add('Harlan Whitcomb','Banker · town treasurer','banker','m',bank,{dress:{top:'jacket',topC:'#2e2e34',shirtC:'#c8c0b0',head:'bowler',headC:'#1e1e22',eyewear:'glasses',bandolier:false,scarf:null,gloves:'none'},plan:sched([[8,17,'work'],[17,19,'square'],[19,22,'tavern']]),extra:{work:workAt('bank','LQGBS',['TellerCage'],-26)}});
  add('Abram Quill','Mayor of Warwick','mayor','m',H[0],{dress:{top:'greatcoat',topC:'#3a3630',shirtC:'#d8cfbd',head:'bowler',headC:'#1a1a1e',eyewear:'glasses',bandolier:false,scarf:'#6a2018',gloves:'none'},plan:sched([[8,10,'work'],[10,12,'square'],[12,17,'work'],[17,19,'square'],[19,21,'tavern']]),extra:{work:workAt('townhall','O',['Table','WritingDesk'],-30)}});
  add('Mae Dunaway','Barkeep','barkeep','f',tav,{dress:{top:'vest',topC:'#3a2a20',shirtC:'#d0c8b4',head:'none',bandolier:false,gloves:'none'},plan:sched([[9,10,'square'],[10,2,'work']]),extra:{work:workAt('tavern','Z',['Counter'],-24)}});
  add('Otis Pruitt','Trader · general goods','trader','m',trd,{dress:{top:'duster',head:'fedora',bandolier:false},plan:sched([[8,18,'work'],[18,20,'tavern']]),extra:{work:workAt('trading_post','S',['CounterTill'],-24)}});
  add('Silas Kettering','Trader · guns and ammunition','arms','m',trd,{dress:{top:'greatcoat',head:'widebrim',bandolier:true},gun:'win94',plan:sched([[9,17,'work'],[17,19,'yard'],[19,23,'tavern']]),extra:{work:workAt('trading_post','S',['GunRack'],44)}});
  add('Wendell Ames','Trader · parts and repairs','tinker','m',shop,{dress:{top:'overalls',head:'goggles',bandolier:false},gun:'hammer',plan:sched([[8,18,'work'],[18,21,'tavern']]),extra:{work:workAt('workshop','U',['Workbench'],44)}});
  add('Opal Haskins','Trader · produce','produce','f',H[1],{dress:{top:'cardigan',head:'bandana'},plan:sched([[7,9,'garden'],[9,16,'stall'],[16,19,'garden'],[19,21,'church']]),extra:{stall:{...NW.stall}}});
  add('Amos Haskins','Farmer','farmer','m',H[1],{dress:{top:'overalls',head:'widebrim',headC:'#7a6a4a'},gun:'hoe',plan:sched([[6,12,'garden'],[12,13,'tavern'],[13,18,'garden'],[18,21,'tavern']])});
  add('Brother Ezra Cole','Preacher','preacher','m',church,{dress:{top:'duster',topC:'#1a1a1e',head:'widebrim',headC:'#141416',shirtC:'#d0c8b4',scarf:null,bandolier:false,eyewear:'none'},plan:sched([[7,12,'church'],[12,14,'square'],[14,17,'graves'],[17,20,'church']])});
  add('Dr. Lena Voss','Doctor','doctor','f',H[0],{dress:{top:'vest',shirtC:'#d0c8b4',eyewear:'glasses',head:'none',bandolier:false},plan:sched([[8,17,'work'],[17,19,'square'],[19,22,'tavern']]),extra:{work:workAt('ivy_rooms','d',['Table','DiningTable','OvalTable'],22)}});
  for(const [nm,sx,gun] of [['Cal Tibbets','m','coach'],['Rosie Marsh','f','win94'],['Jonah Reyes','m','piperifle']])add(nm,'Scavenger','scav',sx,H[2],{dress:{bandolier:true,pack:1},gun,plan:sched([[7,8,'square'],[8,15,'loot'],[15,17,'street'],[17,23,'tavern']]),extra:{scav:1,inv:{food:2,bandages:1,scrap:2,oil:1},hunger:.2}});
  add('Hattie Greer','Townsfolk','resident','f',H[0],{plan:sched([[8,11,'garden'],[11,13,'square'],[13,16,'church'],[18,22,'tavern']])});
  add('Earl Lindqvist','Townsfolk','resident','m',shop,{plan:sched([[7,10,'street'],[10,12,'church'],[12,17,'square'],[17,20,'tavern']])});
  // South Street and the shops: landlords, clerks, tradespeople and families
  const PB=townB,board=PB('boarding'),larkin=PB('larkin_row'),hargrove=PB('hargrove_house'),finch=PB('finch_house'),ward=PB('ward_house'),smithy=PB('smithy'),land=PB('landoffice'),store=PB('general_store'),butcher=PB('butcher'),dry=PB('drygoods'),guns=PB('gunsmith'),lumber=PB('lumber'),laundry=PB('laundry'),comm=PB('community'),townhall=PB('townhall'),herald=PB('herald');
  add('Prudence Calloway','Landlady · Calloway rentals','landlord','f',board,{dress:{top:'cardigan',topC:'#5a3a2e',shirtC:'#d0c8b4',head:'bandana',headC:'#5a4a3a',bandolier:false,gloves:'none'},plan:sched([[7,19,'work'],[19,22,'tavern'],[22,7,'home']]),extra:{work:workAt('boarding','h',['CoatTree','TallClock'],44)}});
  add('Merrit Shaw','General storekeeper','grocer','m',board,{dress:{top:'vest',topC:'#3e4a3a',shirtC:'#cfc6b2',head:'flatcap',bandolier:false,gloves:'none'},plan:sched([[7,19,'work'],[19,22,'tavern']]),extra:{work:workAt('general_store','S',['CounterTill'],-24)}});
  add('Hollis Pike','Butcher','butcher','m',board,{dress:{top:'shirt',topC:'#b8ad98',shirtC:'#b8ad98',head:'none',bandolier:false,gloves:'work'},plan:sched([[6,15,'work'],[15,17,'tavern']]),extra:{work:workAt('butcher','S',['CounterTill'],-24)}});
  add('Cordell Shaw','Editor · Warwick Herald','printer','m',board,{dress:{top:'jacket',topC:'#3a3630',shirtC:'#d0c8b4',head:'fedora',eyewear:'glasses',bandolier:false,gloves:'none'},plan:sched([[8,17,'work'],[17,19,'tavern']]),extra:{work:workAt('herald','S',['PrintPress'],24)}});
  add('Etta Marsh','Property registrar','registrar','f',larkin,{dress:{top:'cardigan',topC:'#4a4a42',shirtC:'#d8cfbd',head:'none',eyewear:'glasses',bandolier:false,gloves:'none'},plan:sched([[8,17,'work'],[17,19,'square'],[19,21,'tavern']]),extra:{work:workAt('landoffice','L',['TicketDesk'],-26)}});
  add('Verity Lowell','Dry goods & clothing','clothier','f',larkin,{dress:{top:'dress',topC:'#6a5a4a',shirtC:'#d8cfbd',head:'none',bandolier:false,gloves:'none'},plan:sched([[8,18,'work'],[18,20,'tavern']]),extra:{work:workAt('drygoods','S',['CounterTill'],-24)}});
  add('Roman Kessler','Gunsmith','gunsmith','m',larkin,{dress:{top:'greatcoat',topC:'#3a3a36',head:'widebrim',bandolier:true,gloves:'none'},gun:'win94',plan:sched([[8,17,'work'],[17,19,'square'],[19,22,'tavern']]),extra:{work:workAt('gunsmith','S',['CounterTill'],-24)}});
  add('Corinne Vale','Hall keeper & schoolmistress','hallkeeper','f',larkin,{dress:{top:'cardigan',topC:'#3e4a46',shirtC:'#d8cfbd',head:'none',bandolier:false,gloves:'none'},plan:sched([[7,12,'work'],[12,13,'square'],[13,17,'work'],[17,19,'tavern']]),extra:{work:workAt('community','R',['Table'],-26)}});
  add('Anselm Boyd','Blacksmith','blacksmith','m',smithy,{dress:{top:'overalls',topC:'#3a3a30',shirtC:'#b8ad98',head:'flatcap',bandolier:false,gloves:'work'},gun:'hammer',plan:sched([[6,17,'work'],[17,19,'tavern']]),extra:{work:workAt('smithy','I',['Anvil'],6,-44)}});
  add('Millie Hargrove','Seamstress · Hargrove House','seamstress','f',hargrove,{dress:{top:'cardigan',topC:'#5a4a42',shirtC:'#c8c0b0',head:'none',bandolier:false,gloves:'none'},plan:sched([[8,16,'work'],[16,19,'square'],[19,21,'church']]),extra:{work:workAt('drygoods','KO',['Sewing'],40)}});
  add('Josiah Finch','Courier · the grain cart','courier','m',finch,{dress:{top:'overalls',topC:'#4a4438',shirtC:'#b8ad98',head:'flatcap',bandolier:false,gloves:'work'},gun:'hammer',plan:(n,h)=>courierPlan(n,h),extra:{work:workAt('lumber','U',['Workbench'],70,-60)}});
  add('Gus Tolliver','Miller','miller','m',finch,{dress:{top:'shirt',topC:'#c8c0b0',shirtC:'#c8c0b0',head:'flatcap',headC:'#d8d0c0',bandolier:false,gloves:'none'},plan:sched([[6,16,'work'],[16,19,'tavern']]),extra:{work:{x:NW.mill.x+20,y:NW.mill.y}}});
  add('Hilde Sauer','Baker','baker','f',board,{dress:{top:'dress',topC:'#d8cfbd',shirtC:'#d8cfbd',head:'bandana',headC:'#e0d8c8',bandolier:false,gloves:'none'},plan:sched([[4,14,'work'],[14,17,'square'],[17,20,'tavern']]),extra:{work:bakeryWork()}});
  add('Cyrus Doane','Hired gun · the grain cart','escort','m',board,{dress:{top:'duster',topC:'#4a4234',head:'widebrim',bandolier:true,gloves:'work'},gun:'win94',plan:(n,h)=>escortPlan(n,h),extra:{bodyguard:1}});
  add('Lorna Finch','Shop clerk','clerk','f',finch,{dress:{top:'dress',topC:'#5e5a58',shirtC:'#d0c8b4',head:'none',bandolier:false,gloves:'none'},plan:sched([[8,17,'work'],[17,19,'square'],[19,21,'home']]),extra:{work:workAt('general_store','S',['GlassCase','Keg'],30)}});
  add('Dale Ward','Carpenter','carpenter','m',ward,{dress:{top:'jacket',topC:'#5a4a36',shirtC:'#c8c0b0',head:'flatcap',bandolier:false,gloves:'work'},gun:'hammer',plan:sched([[6,16,'work'],[16,19,'tavern']]),extra:{work:workAt('lumber','U',['Workbench'],44)}});
  add('Mabel Ward','Laundress','laundress','f',ward,{dress:{top:'dress',topC:'#4e5a62',shirtC:'#d0c8b4',head:'bandana',bandolier:false,gloves:'none'},plan:sched([[7,18,'work'],[18,20,'square']]),extra:{work:workAt('laundry','S',['Range'],44)}});
  const POSTS=NW.posts;
  const GUARDS=[['Sgt. Wade Bristow','m',H[0],'spring03'],['June Halvorsen','f',H[1],'win94'],['Ike Moss','m',tav,'piperifle'],['Dell Varner','m',H[2],'coach'],
    ['Sgt. Ruben Ochoa','m',H[0],'win97'],['Nell Coyle','f',H[1],'win94'],['Augie Brandt','m',tav,'spring03'],['Tom Fairley','m',H[2],'rem8']];
  const gs=GUARDS.map(([nm,sx,home,gun],k)=>add(nm,k<4?'Guard · day watch':'Guard · night watch','guard',sx,home,{look:guardLook(sx),gun,plan:guardPlan,extra:{guard:1,post:POSTS[k%4],postIdx:k%4,shift:k<4?[6,18]:[18,6],jit:Math.random()*.15}}));
  gs.forEach((g,k)=>g.partner=gs[(k+4)%8]);
  NP_POSTS=POSTS;NP_HOMES=[...H,...['larkin_row','finch_house','ward_house','hargrove_house'].map(townB)];
  npcSnap()}
function guardPlan(n,h){if(n.unpaid>=2&&!BREACH.on&&((day*7+n.id*13)%10)<4)return within(h,18,22)?'tavern':'home';   /* unpaid: skips some days */if(BREACH.on||(BREACH.infest&&!(n.act==='post'&&n.onPost)))return 'defend';if(n.patrolWeek&&h>=6&&h<22)return 'street';const [s0,s1]=n.shift;if(within(h,s0-.5,s1+1)&&!(within(h,s1,s1+1)&&n.partner.onPost))return 'post';
  return s0===6?(within(h,18,21.5)?'tavern':'home'):(within(h,13,17)?(n.id%2?'square':'yard'):'home')}
const WX_OUTDOOR=new Set(['square','street','yard','garden','stall','graves','hall']);
const spotOf=(n,key)=>{if(key==='home')return n.home;if(key==='haul')return n.haulGoal||n.home;if(key==='escortc'){const c=supNPC('courier');return c?{x:c.x+20,y:c.y+10}:n.home}if(key==='round')return n.round||n.home;if(key==='work')return n.work;if(key==='post')return n.hold?n.post.fall:n.post;if(key==='stall')return n.stall;
  if(key==='watch'&&GALLOWS)return{x:GALLOWS.x+R(-120,120),y:GALLOWS.y+R(95,165)};if(key==='defend'){if(!BREACH.at)BREACH.at={x:TOWN.cx*TS,y:TOWN.cy*TS};let best=null,bd=1e9;for(const z of Z){if(z.dormant||!SAFE[idx(z.x/TS|0,z.y/TS|0)])continue;const d=Math.hypot(z.x-n.x,z.y-n.y);if(d<bd){bd=d;best=z}}const c=best||BREACH.at,a=Math.atan2(n.y-c.y,n.x-c.x);return best?{x:c.x+Math.cos(a)*130,y:c.y+Math.sin(a)*130}:{x:c.x+R(-40,40),y:c.y+R(-40,40)}}
  if(key==='loot'){if(n.scav&&SCAV_RUN.spots.length){const t=pick(SCAV_RUN.spots);return{x:t[0]*TS+16,y:t[1]*TS+16}}
    if(!n.lootB||n.act!=='loot')n.lootB=pick(LOOT_BLD);const t=pick(inner(n.lootB));return{x:t[0]*TS+16,y:t[1]*TS+16}}
  const L=PLACES[key]||PLACES.square,t=L[(Math.random()*L.length)|0];return{x:t[0]*TS+R(8,24),y:t[1]*TS+R(8,24)}};
const WANDERS={defend:1,tavern:1,church:1,square:1,garden:1,graves:1,yard:1,street:1,loot:1,watch:1,hall:1};
function npcSnap(){for(const n of G){if(n.away||n.lostId||n.following)continue;n.act=n.plan(n,clock);n.goal=spotOf(n,n.act);n.x=n.lx=n.goal.x;n.y=n.ly=n.goal.y;n.path=[];n.needPath=false;n.idleT=R(2,12);if(n.guard)n.onPost=n.act==='post'}
  for(const n of G)if(n.guard&&n.act==='post')n.aim=n.post.face}
function updNPC(n,dt){
  if(n.pf&&pfStep(n,dt)){n.lx=n.x;n.ly=n.y;tickAil(n,dt);return}
  if(n.lostId){n.moving=0;if(nearYou(n.x,n.y,400))n.aim=Math.atan2(P.y-n.y,P.x-n.x);return}
  if(n.away){if(n.talkT>0){n.talkT-=dt;return}n.moving=Math.hypot(n.x-n.lx,n.y-n.ly)>.25;n.lx=n.x;n.ly=n.y;tickAil(n,dt);if(!n.dead)awayStep(n,dt);return}
  if(n.escort&&now<n.escort){n.moving=Math.hypot(n.x-n.lx,n.y-n.ly)>.25;n.lx=n.x;n.ly=n.y;if(!n.following)tickAil(n,dt);return}
  tickAil(n,dt);if(n.dead)return;
  if(n.talkT>0){n.talkT-=dt;n.aim=Math.atan2(P.y-n.y,P.x-n.x);return}
  npcMelee(n,dt);if(npcFlee(n,dt))return;
  if(n.settler)settlerWatch(n,dt);let key=n.plan(n,(clock-n.jit+24)%24);if(n.round)key='round';if(n.watchExec&&now<n.watchExec)key='watch';if(n.meeting&&now<n.meeting)key='square';if(!n.settler&&!n.guard&&(BREACH.on||BREACH.infest||n.alarmT>now))key='home';else if(!n.guard&&!n.settler&&wxWet()&&WX_OUTDOOR.has(key))key=inOutpost(n)?'tavern':key;   /* rain: people get under a roof */if(n.settler&&n.alarmT>now&&(!n.settlerGuard||n.hp<n.maxHp*.3))key='home';if(n.threatT<now-15&&n.hp<npcCap(n))n.hp=Math.min(npcCap(n),n.hp+dt*(n.wounds&&n.wounds.length||n.fev?.12:2));if(ailHome(n)&&(n.settler||inOutpost(n))&&key!=='home'&&!BREACH.on)key='home';
  // a scavenger on a run turns for Warwick when the shift ends, and a run can go wrong
  // everyone eats from their own pack; a scavenger caught out without food can starve
  n.inv=n.inv||{};n.hunger=Math.min(1.25,(n.hunger||0)+gameH(dt)*SURV.hunger);   /* same hunger as the player */
  if(n.gun&&(n.gunCond==null?100:n.gunCond)<60&&(n.inv.repairkit||0)>0){n.inv.repairkit--;n.gunCond=100;n.kitsUsed=(n.kitsUsed||0)+1}
  const noFood=n.hunger>=1&&!(n.inv.food>0);if(noFood&&!n.scav){n.hp-=dt*SURV.starve*n.maxHp/100;if(n.hp<=0){n.lostMsg=1;SUP.stats.starved++;witness(n.x,n.y,`${n.name} has starved.`,620);npcDie(n,0,inOutpost(n)?'starved in Warwick':'starved');return}}   /* starving: the same drain as the player, if a meal can't be had below */
  if(n.hunger>=1){if((n.inv.food||0)>0){n.inv.food--;n.hunger=0;n.hp=Math.min(n.maxHp,n.hp+6)}
    else if(inOutpost(n)&&!n.settlement&&supMeal(n)){n.hunger=0;n.hp=Math.min(n.maxHp,n.hp+4)}
    else if(SUP.on&&SUP.farms[n.settlement]){}   // farm families eat their own grain (supply.js)
    else if(n.settlement==='Vell'&&vellMeal(n)){n.hunger=0;n.hp=Math.min(n.maxHp,n.hp+4)}
    else if(n.settler&&npcPay(n,6)){n.hunger=0;n.hp=Math.min(n.maxHp,n.hp+4);const boss=G.find(g=>g.settlement===n.settlement&&g.leader);if(boss)boss.cash=(boss.cash||0)+6}
    else if(n.scav){n.hp-=dt*SURV.starve*n.maxHp/100;if(n.hp<=0){n.lostMsg=1;addNews(`${n.name} starved on the road.`,`${n.name} went out and never came back.`,null,TOWN.cx*TS,TOWN.cy*TS,600);witness(n.x,n.y,`${n.name} goes down in the road and does not get up.`);npcDie(n,0,'starved');return}}}
  // a scavenger works the whole shift: a full pack sends them home on time, a light one keeps them out late
  if(n.scav){const out=!inOutpost(n);
    if(!out){n.runLoad=0;n.lateT=0;n.packCap=0}
    else if(!n.packCap){n.packCap=R(10,16);n.runLoad=0;n.lateT=0}
    if(out&&clock>=SCAV.ret&&clock<24){if(!n.lateT&&(n.runLoad|0)<n.packCap*.85)n.lateT=Math.min(23,SCAV.ret+R(1,3));if(clock>=(n.lateT||SCAV.ret))key='home'}
    if(key==='loot'&&out&&(n.runLoad|0)<(n.packCap||12)){n.findT=(n.findT||0)+dt;
      if(n.findT>=25){n.findT=0;let k='scrap',q=1;const r=Math.random();
        if(r<.40){k='scrap';q=R(1,3)}else if(r<.56)k='food';else if(r<.66)k='oil';else if(r<.70)k='bandages';else if(r<.76){k='water'}
        else if(r<.84){k='powder';q=R(1,2)}else if(r<.95){k=pick(['rounds','shells','rifle']);q=R(2,6)}
        else{const g=Math.random()<.5?pick(GUN_TIER_LIST(Math.random()<.75?'good':'epic')):meleeOf(Math.random()<.6?'uncommon':'rare');if(g)gotWeapon(n,g,GUNS[g]?freshGunState({id:g}):Math.round(MELEE[g].dur*(.4+Math.random()*.5)));q=0}
        if(q>0){n.inv[k]=(n.inv[k]||0)+q;n.runLoad=(n.runLoad|0)+q}}}}
  if(key!==n.act){n.lootB=key==='loot'?null:n.lootB;n.goal=spotOf(n,key);n.act=key;n.needPath=true;n.idleT=R(6,16)}
  if(n.guard&&n.act==='post'){n.holdChk=(n.holdChk||0)-dt;if(n.holdChk<=0){n.holdChk=.5;let c=0;for(const z of Z)if(!z.dormant&&Math.abs(z.x-n.post.x)<150&&Math.abs(z.y-n.post.y)<150)c++;
      const want=c>=4||(n.hold&&c>1)||(n.hp<n.maxHp*.4&&c>0);if(want)n.calmT=now+6;const hold=want||(n.hold&&now<n.calmT);if(hold!==!!n.hold){n.hold=hold;n.goal=spotOf(n,'post');n.needPath=true;n.retry=0}}}
  if(n.act==='defend'&&n.talkT<=0){let nz=null,nd=52;for(const z of Z){if(z.dormant)continue;const d=Math.hypot(z.x-n.x,z.y-n.y);if(d<nd){nd=d;nz=z}}if(nz){const a=Math.atan2(n.y-nz.y,n.x-nz.x),sp=80*dt,nx=n.x+Math.cos(a)*sp,ny=n.y+Math.sin(a)*sp;if(passN(nx/TS|0,ny/TS|0)){n.x=nx;n.y=ny;n.path=[];n.idleT=Math.min(n.idleT,1)}}}
  if(n.retry>0)n.retry-=dt;
  if(n.needPath&&!(n.retry>0)){if(pathBudget<=0)return;pathBudget--;n.needPath=false;const pth=findPath(n.x,n.y,n.goal.x,n.goal.y,passN,14000);
    if(pth)n.path=pth;else{const [sx,sy]=scr(n.x,n.y),[gx,gy]=scr(n.goal.x,n.goal.y),off=(a,b)=>a<-60||b<-60||a>LW+60||b>LH+60;if(off(sx,sy)&&off(gx,gy)){n.x=n.goal.x;n.y=n.goal.y;n.path=[]}else{n.retry=2;n.needPath=true}}}
  if(n.path.length){const wp=n.path[0],ti=idx(wp.x/TS|0,wp.y/TS|0);
    if(map[ti]===T.DOOR&&!doorOpen[ti]&&Math.hypot(wp.x-n.x,wp.y-n.y)<46){n.aim=Math.atan2(wp.y-n.y,wp.x-n.x);n.wait+=dt;if(n.wait>.4){doorOpen[ti]=1;n.wait=0;n.opened.push(ti);sfx('door',volAt(n.x,n.y)*.5)}return}
    const last=n.path.length===1,tx=last?n.goal.x:wp.x,ty=last?n.goal.y:wp.y,dx=tx-n.x,dy=ty-n.y,d=Math.hypot(dx,dy),sp=(n.alarmT>now||n.act==='defend'?88:n.act==='haul'||n.act==='escortc'?66:n.guard&&n.act==='post'&&!n.onPost?74:n.scav&&!inOutpost(n)?70:56)*ailSlow(n)*dt;
    if(d>.5)n.aim=Math.atan2(dy,dx);if(d<=sp){n.x=tx;n.y=ty;n.path.shift()}else{n.x+=dx/d*sp;n.y+=dy/d*sp}}
  else{if(n.act==='post'){if(!(n.shotT>now-2))n.aim=n.post.face}else if(n.act==='defend'&&!(n.shotT>now-2))n.aim=Math.atan2(BREACH.at?BREACH.at.y-n.y:0,BREACH.at?BREACH.at.x-n.x:1)
    else if((n.act==='work'||n.act==='stall')&&!(n.idleT>3))n.aim=Math.PI/2;
    n.idleT-=dt;if(n.idleT<=0){n.idleT=n.act==='defend'?R(3,5):R(8,20);if(WANDERS[n.act]){n.goal=spotOf(n,n.act);n.needPath=true}else if(n.act!=='post')n.aim=Math.random()*6.283}}
  for(let i=n.opened.length-1;i>=0;i--){const di=n.opened[i],ox=di%MW,oy=di/MW|0;if(Math.hypot(ox*TS+16-n.x,oy*TS+16-n.y)>60){if(![P,...G,...Z].some(e=>(e.x/TS|0)===ox&&(e.y/TS|0)===oy))doorOpen[di]=0;n.opened.splice(i,1)}}
  if(n.guard){const pp=n.hold?n.post.fall:n.post;n.onPost=n.act==='post'&&!n.path.length&&Math.hypot(n.x-pp.x,n.y-pp.y)<24}}
function talkLine(n){{if(n.away)return pick(['I took the notice. I can manage.','This one\'s mine. Find your own.','Quieter than I thought it would be.']);const al=ailLine(n);if(al)return al}const work=n.act==='work'||n.act==='stall'||n.act==='post'||(n.role==='preacher'&&n.act==='church')||(n.role==='farmer'&&n.act==='garden')||(n.role==='produce'&&n.act==='garden');
  const L=n.role==='scav'&&!inOutpost(n)?LINES.scav_loot:(!work&&LINES[n.role+'_off'])||LINES[n.role]||LINES.resident;return socialLine(n,L)}
makeNPCs();
