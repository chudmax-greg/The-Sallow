// ---------- other settlements: people, work, shops and their own rules ----------
Object.assign(LINES,{
  vellElder:["Vell shares its water and its harvest. We do not share trouble.","You are welcome at our table, long as you work and keep the peace.","The co-op votes on the levy. We vote on who sits at the table too."],
  vellTrader:["Eggs, flour, clean water. Fair prices, no haggling over pennies.","The co-op sets the price. I just count the tins.","Bring us seed or cloth and we will deal."],
  vellFarmer:["Ground here is good. It is the people who make it worth planting.","We watered the beans before dawn. You are up early or late.","If you want a share of the harvest, pick up a hoe."],
  vellGuard:["We keep watch on the crossroads. No trouble here.","Strangers can rest by the barn if they show manners.","I know every face in Vell. Yours is new. State your business.","The co-op voted to buy the watch another rifle. Now they are voting on who carries it."],
  vellCook:["Stew is on at midday. Bring your own bowl.","Clean water and hot food cure most bad moods.","Do not put your hands in the pot."],
  northCaptain:["Northgate holds the north road. State your name and trade.","We do not open the gate after dark. Not for you, not for the Mayor's cousin.","One wrong move and my watch will put you in the ditch."],
  northTrader:["Powder, cartridges, tinned food. Pay first, talk after.","The Captain sets the toll. I set the prices. Both are fair if you have coin.","We do not extend credit to strangers."],
  northGuard:["Keep your hands where the watch can see them.","Move along. The road is behind you.","Another step past that post and you will regret it."],
  northResident:["Used to be a crossroads inn here. Now it is a checkpoint with a roof.","I came north for the trade. The Captain's rules keep the dead out, mostly.","Strangers are trouble until they prove otherwise."],
  harrowLeader:["Harrow runs on trade. Bring goods, not trouble.","The Exchange takes its cut and the city keeps its lamps lit.","We stay out of Warwick's quarrels. We stay out of most quarrels."],
  harrowTrader:["Exchange is open. Bring goods, not trouble.","The factor's cut is fixed. Take it or take the road.","We buy anything that moves and some things that do not."],
  harrowGuard:["No brawls in the Exchange square. Take it to the alleys.","Keep your piece holstered unless you mean to use it.","Lamps are lit at sundown. Curfew is for people who cause trouble."],
  harrowResident:["Harrow has more lamps than Warwick has roofs.","The Exchange gets rich and the alleys get loud. That is a city for you.","I clerk by day and mind my own by night."],
  harrowWorker:["Lamps, crates, wagons. There is always something to haul in Harrow.","The brass lamps burn whale oil and clean coal. Not cheap.","Get out of the cart lane if you are not buying."],
  fenwickWarden:["Fenwick keeps to its own. You want herbs, you pay and you go.","We know the woods. We do not know you.","The wells east of here are bitter. Ours are fine, if you are buying."],
  fenwickTrader:["Bandages, salve, laudanum. Boiled linen and dried bark.","Willow bark, dried nine days and ground by hand. That is all it is. Nobody else has the patience.","The powder brings it down. It does not end it. I tell everyone that and nobody listens.","Do not ask where the bottles come from. Ask if they work.","The foragers bring me what the road leaves behind."],
  fenwickGuard:["That is far enough. Say what you want or turn back.","Fenwick folk do not like strangers poking round the woodpile.","You are not from the east road. I can tell by your boots."],
  fenwickForager:["There is food in the woods if you know what will not kill you.","The east wells taste like iron. Avoid them.","Woodsmoke keeps some of the dead away. Not all of them."],
  coldForeman:["Keep walking. Nothing here is yours.","We do not trade and we do not take in strays. Turn around.","Come past the ridge again and we will bury you where you stand."],
  coldResident:["The mine gives scrap and bad air. The foreman gives orders.","We do not like strangers. Strangers bring the dead down on us.","Last outsider who slept in Coldharbour never woke up. Nothing personal."],
  coldGuard:["That is close enough. One more step and I fire.","No beds, no water, no credit. Go back to your own hole.","We watch the ridge day and night. We have seen worse than you."]});
Object.assign(SHOPS,{
  vellTrader:{sells:{veg:[4,8],bread:[3,6],food:[3,6],water:[4,8],bandages:[2,5],scrap:[4,10]},buys:{food:.65,water:.55,bandages:.6,scrap:.65,oil:.55},mark:1.25},
  harrowTrader:{sells:{food:[2,5],water:[4,10],oil:[2,6],bandages:[3,7],repairkit:[1,3],rounds:[8,20],rifle:[6,14],shells:[4,10]},guns:1,melee:1,buys:{food:.6,water:.55,oil:.6,bandages:.6,repairkit:.55,rounds:.6,rifle:.6,shells:.6,arrows:.5,flares:.6,GUN:.55,MELEE:.5},mark:1.45},
  fenwickTrader:{sells:{fever:[7,12],bandages:[5,10],drugs:[2,4],water:[4,8],food:[1,1],oil:[2,5]},buys:{bandages:.6,drugs:.55,water:.5,food:.55,oil:.55},mark:1.35},
  northTrader:{sells:{rounds:[8,20],rifle:[6,14],shells:[4,10],food:[1,3],water:[3,7],repairkit:[1,3],bandages:[2,5]},melee:1,buys:{rounds:.6,rifle:.6,shells:.6,food:.6,water:.55,repairkit:.55,bandages:.6,scrap:.6,GUN:.5},mark:1.6}});
Object.assign(PURSE,{vellElder:[40,80],vellTrader:[100,180],vellFarmer:[12,35],vellGuard:[15,40],vellCook:[10,25],northCaptain:[50,100],northTrader:[120,220],northGuard:[15,40],northResident:[8,20],harrowLeader:[80,150],harrowTrader:[180,320],harrowGuard:[20,50],harrowResident:[10,30],harrowWorker:[10,30],fenwickWarden:[40,80],fenwickTrader:[60,120],fenwickGuard:[12,35],fenwickForager:[8,25],coldForeman:[30,60],coldResident:[5,15],coldGuard:[10,25]});
Object.assign(WAGE,{vellElder:20,vellTrader:30,vellFarmer:10,vellGuard:12,vellCook:8,northCaptain:25,northTrader:35,northGuard:12,northResident:6,harrowLeader:30,harrowTrader:45,harrowGuard:14,harrowResident:8,harrowWorker:9,fenwickWarden:18,fenwickTrader:22,fenwickGuard:10,fenwickForager:7,coldForeman:18,coldResident:6,coldGuard:10});
const SETTLEMENTS=[];
const SETTLEMENT_DEFS=[
  {name:'Vell',attitude:'friendly',cx:1925,cy:1060,rx:150,ry:98,rest:1,water:1,restFee:0,restLabel:'Vell guest beds',desc:'A co-operative farm town that still shares its harvest and its water.',workOffs:[[-6,0],[4,1],[11,5],[-11,2],[-2,3],[16,0],[-16,-2],[2,10],[1,-9]],people:[
    {name:'Maren Calloway',title:'Elder of Vell',role:'vellElder',sex:'f',flags:{leader:1},dress:{top:'cardigan',head:'bandana',scarf:'#6a5a3a',bandolier:false}},
    {name:'Osric Vale',title:'Vell co-op trader',role:'vellTrader',sex:'m',gun:'win94',dress:{top:'overalls',head:'widebrim',bandolier:false}},
    {name:'Tilda Marsh',title:'Vell farmer',role:'vellFarmer',sex:'f',gun:'hoe',dress:{top:'overalls',head:'bandana'}},
    {name:'Bram Holloway',title:'Vell militia',role:'vellGuard',sex:'m',flags:{settlerGuard:1},gun:'piperifle',guardLook:1},
    {name:'Ruth Calloway',title:'Vell cook',role:'vellCook',sex:'f',dress:{top:'cardigan',head:'bandana'}},
    // plenty of people on watch, and nothing to give them but what was in the barn
    {name:'Lottie Pardee',title:'Vell militia',role:'vellGuard',sex:'f',flags:{settlerGuard:1},gun:'pitchfork',dress:{top:'overalls',head:'widebrim',bandolier:false}},
    {name:'Emmett Sayre',title:'Vell militia',role:'vellGuard',sex:'m',flags:{settlerGuard:1},gun:'woodaxe',dress:{top:'overalls',head:'flatcap',bandolier:false}},
    {name:'Dora Lusby',title:'Vell militia',role:'vellGuard',sex:'f',flags:{settlerGuard:1},gun:'hatchet',dress:{top:'jacket',head:'bandana',bandolier:false}},
    {name:'Coy Tarrant',title:'Vell militia',role:'vellGuard',sex:'m',flags:{settlerGuard:1},gun:'bat',dress:{top:'vest',head:'flatcap',bandolier:false}}]},
  {name:'Northgate',attitude:'suspicious',cx:2090,cy:300,rx:205,ry:135,rest:1,water:1,restFee:2,restLabel:'Northgate bunkhouse',desc:'A fortified checkpoint town that charges tolls and trusts nobody quickly.',workOffs:[[-5,-2],[0,2],[-9,3],[9,-3],[2,6],[-2,-6]],people:[
    {name:'Edda Rook',title:'Captain of Northgate',role:'northCaptain',sex:'f',flags:{leader:1},gun:'spring03',dress:{top:'greatcoat',head:'flatcap',bandolier:true}},
    {name:'Pike Mercer',title:'Northgate quartermaster',role:'northTrader',sex:'m',gun:'coach',dress:{top:'jacket',head:'beanie',bandolier:true}},
    {name:'Dov Cray',title:'Northgate watch',role:'northGuard',sex:'m',flags:{settlerGuard:1},gun:'win94',guardLook:1},
    {name:'Mira Stroud',title:'Northgate watch',role:'northGuard',sex:'f',flags:{settlerGuard:1},gun:'rem8',guardLook:1},
    {name:'Ansel Frayne',title:'Northgate watch',role:'northGuard',sex:'m',flags:{settlerGuard:1},gun:'piperifle',guardLook:1},
    {name:'Old Pell',title:'Northgate resident',role:'northResident',sex:'m',dress:{top:'sweater',head:'flatcap'}}]},
  {name:'Harrow',attitude:'neutral',cx:930,cy:295,rx:310,ry:155,rest:1,water:1,restFee:2,restLabel:'Harrow Exchange rooms',desc:'A city trade hub where the Exchange sells almost everything for a cut.',workOffs:[[-8,0],[5,0],[-12,2],[12,-2],[0,6],[-4,8],[8,4]],people:[
    {name:'Ada Vey',title:'Commissioner of Harrow',role:'harrowLeader',sex:'f',flags:{leader:1},dress:{top:'jacket',head:'bowler',bandolier:false}},
    {name:'Simeon Rudd',title:'Exchange factor',role:'harrowTrader',sex:'m',gun:'coach',dress:{top:'greatcoat',head:'fedora',bandolier:false}},
    {name:'Lena Doss',title:'Harrow watch',role:'harrowGuard',sex:'f',flags:{settlerGuard:1},gun:'win94',guardLook:1},
    {name:'Miles Purdy',title:'Harrow watch',role:'harrowGuard',sex:'m',flags:{settlerGuard:1},gun:'spring03',guardLook:1},
    {name:'Cora Brant',title:'Harrow clerk',role:'harrowResident',sex:'f',dress:{top:'cardigan',head:'none'}},
    {name:'Jeb Otway',title:'Harrow labourer',role:'harrowWorker',sex:'m',gun:'hammer',dress:{top:'sweater',head:'flatcap'}},
    {name:'Sabine Kell',title:'Harrow lampwright',role:'harrowResident',sex:'f',dress:{top:'vest',head:'goggles',bandolier:false}}]},
  {name:'Fenwick',attitude:'suspicious',cx:445,cy:340,rx:135,ry:100,rest:1,water:1,restFee:1,restLabel:'Fenwick foragers hut',desc:'A woodsmoke-smelling forager village that trades in herbs, bandages and silence.',workOffs:[[-4,0],[3,3],[8,-2],[-8,4],[0,6]],people:[
    {name:'Nell Sager',title:'Warden of Fenwick',role:'fenwickWarden',sex:'f',flags:{leader:1},gun:'win94',dress:{top:'cloak',head:'hood'}},
    {name:'Iva Cade',title:'Fenwick herbalist',role:'fenwickTrader',sex:'f',dress:{top:'cardigan',head:'bandana'}},
    {name:'Dace Rusk',title:'Fenwick watch',role:'fenwickGuard',sex:'m',flags:{settlerGuard:1},gun:'piperifle',guardLook:1},
    {name:'Orla Brant',title:'Fenwick forager',role:'fenwickForager',sex:'f',gun:'hatchet',dress:{top:'cloak',head:'hood'}},
    {name:'Toby Nye',title:'Fenwick forager',role:'fenwickForager',sex:'m',gun:'knife',dress:{top:'jacket',head:'beanie'}}]},
  {name:'Coldharbour',attitude:'hostile',cx:1480,cy:680,rx:100,ry:74,rest:0,water:0,restFee:0,restLabel:'',desc:'A hard-scrabble mining camp behind a ridge that warns strangers off with gunfire.',workOffs:[[0,-3],[-5,2],[5,1],[7,-4]],people:[
    {name:'Gault Kade',title:'Foreman of Coldharbour',role:'coldForeman',sex:'m',flags:{leader:1},gun:'coach',dress:{top:'duster',head:'widebrim',bandolier:true}},
    {name:'Marta Cobb',title:'Coldharbour digger',role:'coldResident',sex:'f',gun:'hammer',dress:{top:'overalls',head:'beanie'}},
    {name:'Jory Pell',title:'Coldharbour digger',role:'coldResident',sex:'m',gun:'pipe',dress:{top:'overalls',head:'bandana'}},
    {name:'Sable Wrenn',title:'Coldharbour watch',role:'coldGuard',sex:'f',flags:{settlerGuard:1},gun:'rem8',guardLook:1}]}
];
// ---------- people on the road: waystation keepers and the farms that are still worked ----------
Object.assign(LINES,{
  wayKeeper:["Bed, stew and a locked gate. That is what the fee is for.","Leave what you can't carry in the chest. Nobody touches it. House rule.","Rest before you go on. The road gets worse the further you go.","Calder? People go. I see fewer of them come back."],
  wayGuard:["Wipe your boots. Then tell me what is following you.","I count them at night. The packs. Easier than sleeping.","Gate stays open till I see one. Then it doesn't."],
  homeFarmer:["Corn's poor, but it's ours.","We hear them in the field some nights. We keep the lamp low.","I've got food to sell if you've got something to trade.","My father is buried under that tree. I'm not leaving."],
  homeKin:["We don't get much company.","I keep the gun loaded by the door.","If you're headed to town, tell them we're still here."]});
Object.assign(SHOPS,{wayKeeper:{sells:{fever:[1,1],bread:[2,4],food:[1,3],water:[4,9],oil:[2,6],bandages:[2,6],rounds:[4,12],shells:[4,8],rifle:[3,8],repairkit:[1,2]},buys:{food:.55,water:.5,oil:.55,bandages:.55,scrap:.5,powder:.5,rounds:.55,rifle:.55,shells:.55,booze:.6,MELEE:.4,GUN:.4},mark:1.6},
  homeFarmer:{sells:{grain:[0,0],veg:[4,8],pork:[1,2],food:[1,3],water:[3,7]},buys:{scrap:.65,oil:.6,bandages:.65,powder:.6,shells:.6},mark:1.1}});
Object.assign(PURSE,{wayKeeper:[70,140],wayGuard:[12,30],homeFarmer:[25,55],homeKin:[4,15]});Object.assign(WAGE,{wayKeeper:22,wayGuard:10,homeFarmer:12,homeKin:4});
Object.assign(SOULS,{wayKeeper:[.5,.9,.65,.5],wayGuard:[.4,.7,.4,.45],homeFarmer:[.35,.55,.5,.65],homeKin:[.35,.45,.55,.6]});
SETTLEMENT_DEFS.push(
  {name:"Kettle Stop",attitude:'friendly',rx:14,ry:10,rest:1,water:1,restFee:2,restLabel:"Kettle Stop",desc:'A walled stop on the county road.',workOffs:[[-6,-3],[-2,0],[3,-1]],people:[
    {name:'Hattie Crane',title:"Keeper of Kettle Stop",role:'wayKeeper',sex:'f',gun:'coach',dress:{top:'vest',head:'bandana',bandolier:false}},
    {name:'Amos Reddick',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'win94',guardLook:1},
    {name:'Hob Tansey',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'coach',guardLook:1}]},
  {name:"Drover's Rest",attitude:'friendly',rx:14,ry:10,rest:1,water:1,restFee:2,restLabel:"Drover's Rest",desc:'A walled stop on the county road.',workOffs:[[-6,-3],[-2,0],[3,-1]],people:[
    {name:'Walt Sumner',title:"Keeper of Drover's Rest",role:'wayKeeper',sex:'m',gun:'coach',dress:{top:'vest',head:'flatcap',bandolier:false}},
    {name:'Birdie Lusk',title:'Road guard',role:'wayGuard',sex:'f',flags:{settlerGuard:1},gun:'piperifle',guardLook:1},
    {name:'Lyman Dace',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'win94',guardLook:1}]},
  {name:"Tollhouse",attitude:'friendly',rx:14,ry:10,rest:1,water:1,restFee:2,restLabel:"Tollhouse",desc:'A walled stop on the county road.',workOffs:[[-6,-3],[-2,0],[3,-1]],people:[
    {name:'Enid Marlow',title:"Keeper of Tollhouse",role:'wayKeeper',sex:'f',gun:'coach',dress:{top:'vest',head:'bandana',bandolier:false}},
    {name:'Clem Yoder',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'spring03',guardLook:1},
    {name:'Royce Pickett',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'win94',guardLook:1}]},
  {name:"Last Light",attitude:'friendly',rx:14,ry:10,rest:1,water:1,restFee:2,restLabel:"Last Light",desc:'A walled stop on the county road.',workOffs:[[-6,-3],[-2,0],[3,-1]],people:[
    {name:'Tobias Wren',title:"Keeper of Last Light",role:'wayKeeper',sex:'m',gun:'coach',dress:{top:'vest',head:'flatcap',bandolier:false}},
    {name:'Greta Holm',title:'Road guard',role:'wayGuard',sex:'f',flags:{settlerGuard:1},gun:'win94',guardLook:1},
    {name:'Anse Grady',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'spring03',guardLook:1}]},
  {name:"Northfork",attitude:'friendly',rx:14,ry:10,rest:1,water:1,restFee:2,restLabel:"Northfork",desc:'A walled stop on the county road.',workOffs:[[-6,-3],[-2,0],[3,-1]],people:[
    {name:'Lottie Beale',title:"Keeper of Northfork",role:'wayKeeper',sex:'f',gun:'coach',dress:{top:'vest',head:'bandana',bandolier:false}},
    {name:'Ned Strand',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'rem8',guardLook:1},
    {name:'Burl Maddox',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'coach',guardLook:1}]},
  {name:"Pilgrim's Post",attitude:'friendly',rx:14,ry:10,rest:1,water:1,restFee:2,restLabel:"Pilgrim's Post",desc:'A walled stop on the county road.',workOffs:[[-6,-3],[-2,0],[3,-1]],people:[
    {name:'Asa Whitlow',title:"Keeper of Pilgrim's Post",role:'wayKeeper',sex:'m',gun:'coach',dress:{top:'vest',head:'flatcap',bandolier:false}},
    {name:'Opal Teague',title:'Road guard',role:'wayGuard',sex:'f',flags:{settlerGuard:1},gun:'win94',guardLook:1},
    {name:'Dutch Weller',title:'Road guard',role:'wayGuard',sex:'m',flags:{settlerGuard:1},gun:'piperifle',guardLook:1}]},
  {name:'Haskell Farm',attitude:'friendly',rx:14,ry:10,rest:0,water:1,restFee:0,restLabel:'',desc:'A farm that is still worked.',workOffs:[[0,0],[4,1]],people:[
    {name:'Roy Haskell',title:'Farmer',role:'homeFarmer',sex:'m',gun:'coach',dress:{top:'overalls',head:'widebrim',bandolier:false}},
    {name:'Della Haskell',title:'Farmhand',role:'homeKin',sex:'f',gun:'hoe',dress:{top:'overalls',head:'bandana'}}]},
  {name:'Sorrel Farm',attitude:'friendly',rx:14,ry:10,rest:0,water:1,restFee:0,restLabel:'',desc:'A farm that is still worked.',workOffs:[[0,0],[4,1]],people:[
    {name:'Minnie Sorrel',title:'Farmer',role:'homeFarmer',sex:'f',gun:'win94',dress:{top:'overalls',head:'widebrim',bandolier:false}},
    {name:'Gus Sorrel',title:'Farmhand',role:'homeKin',sex:'m',gun:'hoe',dress:{top:'overalls',head:'bandana'}}]},
  {name:'Pruett Farm',attitude:'friendly',rx:14,ry:10,rest:0,water:1,restFee:0,restLabel:'',desc:'A farm that is still worked.',workOffs:[[0,0],[4,1]],people:[
    {name:'Levi Pruett',title:'Farmer',role:'homeFarmer',sex:'m',gun:'coach',dress:{top:'overalls',head:'widebrim',bandolier:false}},
    {name:'Ona Pruett',title:'Farmhand',role:'homeKin',sex:'f',gun:'hoe',dress:{top:'overalls',head:'bandana'}}]},
  {name:'Ames Farm',attitude:'friendly',rx:14,ry:10,rest:0,water:1,restFee:0,restLabel:'',desc:'A farm that is still worked.',workOffs:[[0,0],[4,1]],people:[
    {name:'Cal Ames',title:'Farmer',role:'homeFarmer',sex:'m',gun:'coach',dress:{top:'overalls',head:'widebrim',bandolier:false}},
    {name:'Wick Ames',title:'Farmhand',role:'homeKin',sex:'m',gun:'hoe',dress:{top:'overalls',head:'bandana'}}]},
  {name:'Doyle Farm',attitude:'friendly',rx:14,ry:10,rest:0,water:1,restFee:0,restLabel:'',desc:'A farm that is still worked.',workOffs:[[0,0],[4,1]],people:[
    {name:'Nora Doyle',title:'Farmer',role:'homeFarmer',sex:'f',gun:'win94',dress:{top:'overalls',head:'widebrim',bandolier:false}},
    {name:'Pat Doyle',title:'Farmhand',role:'homeKin',sex:'m',gun:'hoe',dress:{top:'overalls',head:'bandana'}}]});
function settlerSpot(d,ox,oy){const cx=Math.round((d.lx??(d.x0+d.x1)/2)+ox),cy=Math.round((d.ly??(d.y0+d.y1)/2)+oy);for(let r=0;r<18;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.abs(dx)!==r&&Math.abs(dy)!==r)continue;const x=cx+dx,y=cy+dy;if(x<=d.x0||x>=d.x1||y<=d.y0||y>=d.y1||x<1||y<1||x>=MW-1||y>=MH_W-1)continue;if(passN(x,y)&&map[idx(x,y)]!==T.DOOR)return{x:x*TS+16,y:y*TS+16}}}return{x:(d.lx??Math.round((d.x0+d.x1)/2))*TS+16,y:(d.ly??Math.round((d.y0+d.y1)/2))*TS+16}}
function tileFromInner(b,k){const list=inner(b);if(!list.length)return null;const t=list[(Math.abs(k)*3+1)%list.length];return{x:t[0]*TS+16,y:t[1]*TS+16}}
function settlerHomes(d){let bs=buildings.filter(b=>!b.upper&&!b.farm&&b.x>=d.x0&&b.x<=d.x1&&b.y>=d.y0&&b.y<=d.y1&&b.doors&&b.doors.length&&inner(b).length>=3);{const lv=bs.filter(b=>b.lived);if(lv.length)bs=lv}if(!bs.length)bs=buildings.filter(b=>!b.upper&&b.x>=d.x0&&b.x<=d.x1&&b.y>=d.y0&&b.y<=d.y1&&b.doors&&b.doors.length&&inner(b).length>=2);return bs}
function makeSettler(s,d,p,i,bs){const isGuard=!!(p.flags&&p.flags.settlerGuard),isLeader=!!(p.flags&&p.flags.leader),isTrader=!!SHOPS[p.role];
      const work=settlerSpot(d,...(s.workOffs[i]||[i*3-4,1]));const hb=bs.length?bs[(i+(isGuard?2:0))%bs.length]:null;const home=(hb&&tileFromInner(hb,i))||work;
      const look=p.guardLook?guardLook(p.sex):npcLook(p.sex,Object.assign({pack:0},p.dress||{}));
      const hp=isGuard?180:isLeader?130:isTrader?115:110;
      const n={id:NPC_ID++,name:p.name,first:p.name.split(' ')[0],title:p.title,role:p.role,look,x:work.x,y:work.y,r:11,aim:Math.PI/2,walk:0,lx:work.x,ly:work.y,home,homeB:hb,path:[],act:null,goal:null,idleT:R(2,12),wait:0,cd:Math.random(),hp,maxHp:hp,threatT:0,alarmT:0,gun:p.gun||null,gunCond:100,jit:Math.random()*.3,opened:[],talkT:0,li:0,work,settlement:s.name,settler:1,attitude:s.attitude,settlerGuard:isGuard?1:0,leader:isLeader?1:0,inv:{},hunger:R(0,.4),opinion:s.attitude==='friendly'?8:s.attitude==='suspicious'?-5:s.attitude==='hostile'?-35:0,plan:isGuard?()=>'work':isTrader?sched([[8,18,'work'],[18,8,'home']]):isLeader?sched([[7,19,'work'],[19,7,'home']]):sched([[7,18,'work'],[18,7,'home']])};
      initSocial(n);G.push(n)}
function makeSettlements(){
  SETTLEMENTS.length=0;for(let i=G.length-1;i>=0;i--)if(G[i].settlement){G[i].dead=true;G.splice(i,1)}
  for(let i=stations.length-1;i>=0;i--)if(stations[i].settle)stations.splice(i,1);
  for(const s of SETTLEMENT_DEFS){const d=DISTRICTS.find(x=>x.name===s.name);if(!d)continue;
    SETTLEMENTS.push({name:s.name,attitude:s.attitude,cx:(d.lx??s.cx)*TS,cy:(d.ly??s.cy)*TS,rx:s.rx*TS,ry:s.ry*TS,threatR:Math.max(s.rx,s.ry)*TS*.62,restFee:s.restFee,desc:s.desc});
    const bs=settlerHomes(d);s.people.forEach((p,i)=>makeSettler(s,d,p,i,bs));
    if(s.rest){const rb=bs[0]||null,rt=(rb&&tileFromInner(rb,2))||settlerSpot(d,0,2);stations.push({x:rt.x,y:rt.y,kind:'rest',place:s.name,fee:s.restFee,label:`Sleep at ${s.restLabel}`,settle:1})}
    if(s.water){const ws=settlerSpot(d,2,-2);stations.push({x:ws.x,y:ws.y,kind:'water',label:'Draw clean water from the well',settle:1})}
  }
}
function settlerWatch(n,dt){n.scanT=(n.scanT||0)+dt;if(n.scanT<.45)return;n.scanT=0;const s=SETTLEMENTS.find(x=>x.name===n.settlement);if(!s)return;
  let danger=null,dd=1e9;for(const z of Z){if(z.dormant)continue;if(Math.hypot(z.x-s.cx,z.y-s.cy)>s.threatR)continue;const pd=Math.hypot(z.x-n.x,z.y-n.y);if(pd<dd&&pd<430){dd=pd;danger=z}}
  for(const o of OUTLAWS){if(o.dead)continue;const pd=Math.hypot(o.x-n.x,o.y-n.y);if(pd<330&&pd<dd){dd=pd;danger=o}}
  if(!danger)return;const cou=n.soul?n.soul.courage:.5;
  if(n.settlerGuard||(n.gun&&GUNS[n.gun]&&cou>.65&&!n.leader)){n.threatT=now+4;n.alarmT=Math.max(n.alarmT||0,now+10);if(!(n.fightT>now-30)){n.fightT=now;remember(n,'danger',`Danger near ${s.name}.`)}}
  else n.alarmT=Math.max(n.alarmT||0,now+(cou>.55?16:30))}

function seedInitialNews(){if(NEWS.length)return;const put=(text,alt,test)=>{const r={id:NEWS_SEQ++,text,alt,day:day,src:null};NEWS.push(r);for(const g of G){if(g.dead||!test(g))continue;g.knownNews=g.knownNews||[];if(!g.knownNews.includes(r.id))g.knownNews.push(r.id);if(g.soul&&(g.soul.greed>.62||g.soul.courage<.45)&&Math.random()<.4){g.newsAlt=g.newsAlt||{};g.newsAlt[r.id]=alt}}};
  put('The north wall still leaks when it rains.','They say the mayor is holding back coin meant for the north wall.',n=>!n.settlement&&(n.role==='guard'||n.role==='resident'||n.role==='barkeep'||n.role==='mayor'));
  put('Scavengers brought a haul in from the east road.','The scavengers are holding back the best of the haul for themselves.',n=>!n.settlement&&(n.role==='scav'||n.role==='trader'||n.role==='tinker'||n.role==='resident'));
  put('Vell\'s co-op has cut the water ration until the grain comes in.','Vell\'s co-op is hiding grain from Northgate.',n=>n.settlement==='Vell');
  put('Northgate\'s watch turned a Vell grain cart away at the gate.','Northgate let a Vell cart through for a price nobody will name.',n=>n.settlement==='Northgate');
  put('Harrow\'s Exchange raised its factor\'s cut again this week.','Harrow\'s Exchange is running short on lamp oil.',n=>n.settlement==='Harrow');
  put('Fenwick folk say the wells on the east road have gone bitter.','Fenwick folk found a root cellar full of tinned meat and told nobody.',n=>n.settlement==='Fenwick');
  put('Coldharbour turned a stranger back at the ridge with a warning shot.','Coldharbour is digging something out of the old mine and won\'t say what.',n=>n.settlement==='Coldharbour');
  put('The dead are thick around the grain elevator again.','The dead are walking in a pack out by the grain elevator.',n=>!n.settlement&&(n.role==='scav'||n.role==='guard'||n.role==='mayor'||n.role==='tinker'))}
const NPC_SAVE_KEYS=['moved','judged','heir','away','lostId','following','leaving','lie','wounds','fev','thirst','biteTold','found','spare','gunSt','armCd','hp','maxHp','cash','bank','inv','hunger','gun','gunCond','opinion','soul','attitude','rel','mem','knownNews','toldNews','newsAlt','li','taxPain','leader','settlerGuard','look','stock','soldK','tday','wares','waresDay','tkey','needs','buyCd','spent','soldDay','late','kitsUsed','rentArrears','rentEvicted','rentWarned'];
function saveNPCs(){return G.filter(n=>!n.dead).map(n=>{const o={name:n.name,first:n.first,last:n.last||n.name.split(' ').slice(1).join(' '),title:n.title,role:n.role,settlement:n.settlement||null,sex:(n.look&&n.look.sex)||'m',newcomer:n.newcomer?1:0,x:Math.round(n.x),y:Math.round(n.y)};for(const k of NPC_SAVE_KEYS)if(n[k]!==undefined)o[k]=n[k];if(n.home){o.home={x:Math.round(n.home.x),y:Math.round(n.home.y)}}o.homeProp=n.homeB&&n.homeB.propId||null;if(n.homeB){o.homeB=buildings.indexOf(n.homeB)}return JSON.parse(JSON.stringify(o))})}
function applyNPCRecord(n,o){for(const k of NPC_SAVE_KEYS)if(o[k]!==undefined)n[k]=o[k];if(o.moved)settleIn(n,o.moved);if(o.title)n.title=o.title;if(o.first)n.first=o.first;if(o.last)n.last=o.last;if(o.x!=null){n.x=n.lx=o.x;n.y=n.ly=o.y}
  if(o.home){n.home=o.home}if(o.homeProp){const hb=buildings.find(b=>b.propId===o.homeProp);if(hb)n.homeB=hb}else if(o.homeB>=0&&buildings[o.homeB])n.homeB=buildings[o.homeB]
  n.path=[];n.act=null;n.goal=null;n.needPath=true;n.retry=0;n.talkT=0;n.alarmT=0;n.threatT=0;n.scanT=0}
function createNewcomerFromSave(rec){const nm=rec.name||`${rec.first||'New'} ${rec.last||'comer'}`;const n=joinTown({first:rec.first||nm.split(' ')[0],last:rec.last||nm.split(' ').slice(1).join(' '),sex:rec.sex||(rec.look&&rec.look.sex)||'m',look:rec.look,x:rec.x||BED.x,y:rec.y||BED.y},rec.role||'resident',rec.title||'Labourer');return n}
const VELL_LATER=['Lottie Pardee','Emmett Sayre','Dora Lusby','Coy Tarrant'];   // saves made before they joined the watch do not know them
function restoreNPCs(s){G.length=0;for(const k in DEAD_NPCS)delete DEAD_NPCS[k];for(let i=stations.length-1;i>=0;i--)if(stations[i].settle||stations[i].kind==='vault')stations.splice(i,1);
  makeNPCs();makeSettlements();initAllSocial();seedBonds();seedHouseholdBonds();
  NEWS.length=0;if(Array.isArray(s.news)){for(const r of s.news)NEWS.push(r);NEWS_SEQ=Math.max(NEWS_SEQ,NEWS.reduce((m,r)=>Math.max(m,r.id||0),0)+1)}else{seedInitialNews()}
  const names=new Map(G.map(n=>[n.name,n])),seen=new Set();
  loadHeirs(s.heirs,names);
  for(const rec of s.npcs||[]){let n=names.get(rec.name);if(!n&&rec.heir&&names.get(rec.heir)){n=addHeir(names.get(rec.heir),rec);if(n)names.set(n.name,n)}if(!n&&rec.newcomer){n=createNewcomerFromSave(rec);if(n){names.set(n.name,n)}}if(n){applyNPCRecord(n,rec);seen.add(n.name)}}
  if(s.npcs)for(let i=G.length-1;i>=0;i--){const n=G[i];if(!seen.has(n.name)&&!(!s.vell&&VELL_LATER.includes(n.name))&&!((s.dead||[]).includes(n.name))){n.dead=true;G.splice(i,1)}}
  for(const nm of s.dead||[]){DEAD_NPCS[nm]=1;const i=G.findIndex(n=>n.name===nm);if(i>=0){const bn=G[i];bn.dead=true;if(bn.role==='banker'&&bn.work&&!stations.some(st=>st.kind==='vault'&&Math.hypot(st.x-bn.work.x,st.y-bn.work.y)<20))stations.push({x:bn.work.x,y:bn.work.y,kind:'vault',label:'Open your box in the vault'});G.splice(i,1)}}
  npcSnap();if(TRADE&&!G.includes(TRADE.n))closeTrade();if(typeof CIVIC!=='undefined'&&CIVIC&&!G.includes(CIVIC.n))closeCivic()}
{const i=stations.findIndex(s=>s.kind==='water'&&s.label==='Draw water from the town pump');if(i>=0)stations.splice(i,1);
  let best=null,bd=1e9;for(let y=1470;y<1487;y++)for(let x=NW.AVE-14;x<NW.AVE+20;x++){let ok=true;for(let q=-2;q<=2&&ok;q++)for(let p=-2;p<=2;p++)if(tAt(x+p,y+q)!==T.GROUND){ok=false;break}const d=Math.abs(y-1482)+Math.abs(x-(NW.AVE+8))*1.5;if(ok&&d<bd){bd=d;best=[x,y]}}
  if(best){stations.push({x:best[0]*TS+16,y:best[1]*TS+16,kind:'water',way:1,north:1,label:'Draw water from the highway well'});torches.push({x:(best[0]+2)*TS,y:best[1]*TS+20,lamp:1})}}
// old hand pumps still work in some of the empty towns. Getting to one is the hard part
{const lived=new Set(SETTLEMENT_DEFS.filter(s=>s.water).map(s=>s.name));let k=0;for(const d of DISTRICTS){if(d.noMap||d.way||!(d.tier>0)||lived.has(d.name)||d.name==='Coldharbour'||d.name==='Warwick')continue;k++;if(d.tier===1&&k%2)continue;const n=d.tier===3?2:1;
  for(let q=0;q<n;q++){const ox=(d.lx??(d.x0+d.x1)/2)+(q?(d.x1-d.x0)*.25:0),oy=d.ly??(d.y0+d.y1)/2;let hit=null;for(let r=0;r<60&&!hit;r++)for(let a=0;a<Math.max(1,r*4)&&!hit;a++){const x=Math.round(ox+Math.cos(a/(r*4||1)*6.283)*r),y=Math.round(oy+Math.sin(a/(r*4||1)*6.283)*r);let ok=true;for(let v=-1;v<=1&&ok;v++)for(let u=-1;u<=1;u++)if(tAt(x+u,y+v)!==T.GROUND||CTILE.has((y+v)*MW+x+u)){ok=false;break}if(ok)hit=[x,y]}
    if(hit)stations.push({x:hit[0]*TS+16,y:hit[1]*TS+16,kind:'water',town:d.name,label:'Work the old hand pump'})}}}
makeSettlements();initAllSocial();seedBonds();seedHouseholdBonds();seedInitialNews();initPropertyEstate();
for(let i=0;i<PACK_MAX;i++){const p=makePack();if(p)for(let t=R(0,900);t>0&&p.route.length;t-=10)stepPack(p,10)}

