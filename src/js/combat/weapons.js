// ---------- weapons: blunt vs sharp melee, improvised junk, bow ----------
const MELEE={
  fists:{name:'Bare hands',cls:'blunt',dmg:7,range:40,arc:1.3,cd:.38,dur:Infinity,slot:'none',stagger:.2},
  knife:{name:'Hunting knife',cls:'sharp',dmg:15,range:44,arc:1.3,cd:.3,dur:140,slot:'boot',bleed:5,sever:.04},
  hatchet:{name:'Hatchet',cls:'sharp',dmg:24,range:50,arc:1.5,cd:.55,dur:100,slot:'belt',bleed:4,sever:.12},
  hammer:{name:'Claw hammer',cls:'blunt',dmg:19,range:46,arc:1.4,cd:.48,dur:160,slot:'belt',stagger:.45,fracture:.12,concuss:.14},
  bat:{name:'Baseball bat',cls:'blunt',dmg:23,range:58,arc:1.9,cd:.66,dur:90,slot:'back',stagger:.6,fracture:.16,concuss:.1},
  rebar:{name:'Rebar club',cls:'blunt',dmg:21,range:54,arc:1.8,cd:.6,dur:220,slot:'back',stagger:.5,fracture:.1,concuss:.08},
  pipe:{name:'Lead pipe',cls:'blunt',dmg:25,range:54,arc:1.7,cd:.62,dur:170,slot:'back',stagger:.55,fracture:.15,concuss:.1},
  machete:{name:'Machete',cls:'sharp',dmg:34,range:56,arc:1.8,cd:.48,dur:120,slot:'belt',bleed:6,sever:.2,decap:.4},
  brick:{name:'Brick',cls:'blunt',dmg:14,range:40,arc:1.2,cd:.55,dur:5,slot:'hand',stagger:.4,throwable:1,improvised:1},
  board:{name:'Board',cls:'blunt',dmg:15,range:52,arc:1.7,cd:.55,dur:9,slot:'hand',stagger:.35,improvised:1},
  bone:{name:'Sharpened bone',cls:'sharp',dmg:11,range:40,arc:1.2,cd:.3,dur:14,slot:'boot',bleed:4,improvised:1}};
Object.assign(MELEE,{
  bottle:{name:'Broken bottle',cls:'sharp',dmg:12,range:40,arc:1.2,cd:.3,dur:6,slot:'hand',bleed:6,improvised:1},
  golf:{name:'Golf club',cls:'blunt',dmg:17,range:58,arc:1.8,cd:.5,dur:25,slot:'back',stagger:.35,improvised:1},
  singletree:{name:'Singletree',cls:'blunt',dmg:20,range:54,arc:1.7,cd:.7,dur:40,slot:'back',stagger:.5,improvised:1},
  spoke:{name:'Wagon spoke',cls:'blunt',dmg:14,range:48,arc:1.5,cd:.4,dur:18,slot:'back',stagger:.25,improvised:1},
  axehandle:{name:'Axe handle',cls:'blunt',dmg:16,range:56,arc:1.7,cd:.5,dur:45,slot:'back',stagger:.35,improvised:1},
  tireiron:{name:'Tire iron',cls:'blunt',dmg:18,range:46,arc:1.4,cd:.42,dur:200,slot:'belt',stagger:.35},
  cornknife:{name:'Corn knife',cls:'sharp',dmg:22,range:52,arc:1.6,cd:.42,dur:90,slot:'belt',bleed:4,sever:.1},
  shovel:{name:'Trench shovel',cls:'sharp',dmg:19,range:50,arc:1.6,cd:.5,dur:150,slot:'back',bleed:2,stagger:.4},
  cleaver:{name:'Meat cleaver',cls:'sharp',dmg:20,range:42,arc:1.3,cd:.4,dur:90,slot:'belt',bleed:8,sever:.08},
  razor:{name:'Straight razor',cls:'sharp',dmg:10,range:38,arc:1.2,cd:.24,dur:30,slot:'boot',bleed:10},
  knuckles:{name:'Brass knuckles',cls:'blunt',dmg:13,range:38,arc:1.1,cd:.26,dur:400,slot:'none',stagger:.25,punch:1},
  poker:{name:'Fireplace poker',cls:'sharp',dmg:16,range:62,arc:1,cd:.5,dur:160,slot:'back',bleed:3},
  sickle:{name:'Sickle',cls:'sharp',dmg:17,range:42,arc:1.5,cd:.3,dur:90,slot:'belt',bleed:6},
  hoe:{name:'Garden hoe',cls:'sharp',dmg:18,range:64,arc:1.3,cd:.55,dur:100,slot:'back',bleed:3,low:1.6},
  rake:{name:'Iron rake',cls:'blunt',dmg:13,range:64,arc:1.6,cd:.5,dur:100,slot:'back',slowHit:1},
  huskhook:{name:'Corn husking hook',cls:'sharp',dmg:12,range:38,arc:1.1,cd:.26,dur:160,slot:'none',bleed:4},
  shears:{name:'Sheep shears',cls:'sharp',dmg:13,range:40,arc:1.1,cd:.28,dur:100,slot:'belt',bleed:5},
  scoop:{name:'Grain scoop shovel',cls:'blunt',dmg:17,range:56,arc:2.2,cd:.6,dur:120,slot:'back',stagger:.5},
  hoofknife:{name:'Hoof knife',cls:'sharp',dmg:11,range:38,arc:1.2,cd:.26,dur:120,slot:'boot',bleed:7},
  crowbar:{name:'Crowbar',cls:'blunt',dmg:21,range:50,arc:1.6,cd:.52,dur:260,slot:'back',stagger:.4,fracture:.1,pry:1},
  pitchfork:{name:'Pitchfork',cls:'sharp',dmg:20,range:70,arc:1,cd:.6,dur:110,slot:'back',bleed:3,pin:.5},
  hayhook:{name:'Hay hook',cls:'sharp',dmg:16,range:40,arc:1.2,cd:.3,dur:140,slot:'belt',bleed:5,grabBreak:1},
  icepick:{name:'Ice pick',cls:'sharp',dmg:12,range:38,arc:1,cd:.25,dur:120,slot:'boot',bleed:2,execute:1},
  blackjack:{name:'Blackjack',cls:'blunt',dmg:14,range:40,arc:1.2,cd:.32,dur:300,slot:'belt',concuss:.2,knockout:1},
  nightstick:{name:'Nightstick',cls:'blunt',dmg:18,range:50,arc:1.5,cd:.4,dur:300,slot:'belt',stagger:.55},
  flail:{name:'Grain flail',cls:'blunt',dmg:24,range:58,arc:1.7,cd:.62,dur:90,slot:'back',stagger:.55,concuss:.15},
  hayknife:{name:'Hay knife',cls:'sharp',dmg:26,range:56,arc:1.6,cd:.6,dur:100,slot:'back',bleed:9,sever:.1},
  billhook:{name:'Billhook',cls:'sharp',dmg:22,range:48,arc:1.5,cd:.45,dur:120,slot:'belt',bleed:5,sever:.12,grabBreak:1},
  posthole:{name:'Post-hole digger',cls:'blunt',dmg:30,range:56,arc:1.4,cd:.85,dur:140,slot:'back',fracture:.3,stagger:.5},
  chain:{name:'Log chain',cls:'blunt',dmg:18,range:66,arc:2.6,cd:.7,dur:400,slot:'back',knockdown:.25},
  snare:{name:'Hog snare pole',cls:'blunt',dmg:4,range:72,arc:.7,cd:.8,dur:60,slot:'back',snare:1},
  brand:{name:'Branding iron',cls:'blunt',dmg:15,range:52,arc:1.3,cd:.5,dur:250,slot:'back',stagger:.3,brand:1},
  woodaxe:{name:'Wood axe',cls:'sharp',dmg:34,range:56,arc:1.6,cd:.72,dur:140,slot:'back',bleed:5,sever:.22},
  pickaxe:{name:'Pick axe',cls:'sharp',dmg:32,range:54,arc:1.3,cd:.78,dur:200,slot:'back',bleed:3,pierce:1},
  sledge:{name:'Sledgehammer',cls:'blunt',dmg:40,range:56,arc:1.8,cd:.95,dur:220,slot:'back',stagger:.9,fracture:.3,knockdown:.5},
  scythe:{name:'Scythe',cls:'sharp',dmg:30,range:74,arc:2.8,cd:.85,dur:60,slot:'back',bleed:6,sever:.2},
  maul:{name:'Splitting maul',cls:'sharp',dmg:36,range:56,arc:1.6,cd:.9,dur:200,slot:'back',sever:.15,knockdown:.4},
  mattock:{name:'Mattock',cls:'sharp',dmg:34,range:54,arc:1.4,cd:.85,dur:220,slot:'back',bleed:3,pierce:1},
  trenchknife:{name:'Trench knife (Mark I)',cls:'sharp',dmg:22,range:44,arc:1.3,cd:.26,dur:200,slot:'boot',bleed:6,sever:.06,punch:1},
  canesword:{name:'Cane sword',cls:'sharp',dmg:30,range:56,arc:1.6,cd:.34,dur:140,slot:'belt',bleed:6,sever:.12},
  broadaxe:{name:'Broadaxe',cls:'sharp',dmg:42,range:58,arc:1.7,cd:.8,dur:160,slot:'back',bleed:4,sever:.3,decap:.3},
  saber:{name:'M1913 cavalry saber',cls:'sharp',dmg:44,range:68,arc:1.9,cd:.36,dur:260,slot:'belt',bleed:7,sever:.3,decap:.45},
  pulaski:{name:'Pulaski',cls:'sharp',dmg:40,range:56,arc:1.7,cd:.6,dur:300,slot:'back',bleed:5,sever:.2,fracture:.25}});
// Data-driven melee weapon definitions (Pass 1 + Pass 2 impact fields). Values not listed here use meleeDef defaults.
// speed scales all five stage times; weight feeds attack strength; poise, kbPower, staggerPower, focus and unreliable drive Pass 2 impact reactions.
const MELEE_DEFS={
  bat:{dmg:23,weight:2.4,range:58,attackSpeed:1,windup:.22,accel:.07,contact:.04,followThrough:.15,recovery:.24,stamina:16,stagger:.6,knockback:150,dur:90,arc:1.9,poise:32,impact:'blunt',kbPower:.32,staggerPower:1.05,handling:'two-handed balanced'},
  crowbar:{dmg:21,weight:2.2,range:50,attackSpeed:1,windup:.15,accel:.06,contact:.04,followThrough:.12,recovery:.19,stamina:14,stagger:.4,knockback:150,dur:260,arc:1.6,poise:24,impact:'blunt',kbPower:.18,staggerPower:.9,handling:'two-handed utility'},
  pipe:{dmg:25,weight:2.6,range:54,attackSpeed:1,windup:.19,accel:.06,contact:.04,followThrough:.14,recovery:.25,stamina:16,stagger:.55,knockback:160,dur:170,arc:1.7,poise:28,impact:'blunt',kbPower:.22,staggerPower:.95,handling:'two-handed balanced'},
  hammer:{dmg:19,weight:1.6,range:46,attackSpeed:1,windup:.15,accel:.05,contact:.04,followThrough:.11,recovery:.16,stamina:15,stagger:.45,knockback:140,dur:160,arc:1.4,poise:26,impact:'blunt',kbPower:.1,staggerPower:1,focus:1.3,handling:'one-handed balanced'},
  sledge:{dmg:40,weight:6.2,range:56,attackSpeed:1,windup:.34,accel:.09,contact:.05,followThrough:.24,recovery:.40,stamina:28,stagger:.9,knockback:230,dur:220,arc:1.8,poise:55,impact:'blunt',kbPower:.55,staggerPower:1.2,handling:'two-handed heavy'},
  knife:{dmg:15,weight:.4,range:44,attackSpeed:1,windup:.07,accel:.03,contact:.03,followThrough:.07,recovery:.10,stamina:7,stagger:0,knockback:85,dur:140,arc:1.3,poise:7,impact:'pierce',kbPower:0,staggerPower:.65,handling:'one-handed fast'},
  machete:{dmg:34,weight:1.3,range:56,attackSpeed:1,windup:.12,accel:.06,contact:.04,followThrough:.12,recovery:.15,stamina:12,stagger:0,knockback:85,dur:120,arc:1.8,poise:10,impact:'cut',kbPower:0,staggerPower:.75,handling:'one-handed fast'},
  hatchet:{dmg:24,weight:1.7,range:50,attackSpeed:1,windup:.15,accel:.06,contact:.04,followThrough:.13,recovery:.18,stamina:13,stagger:0,knockback:150,dur:100,arc:1.5,poise:18,impact:'cut',kbPower:.12,staggerPower:.85,focus:1.25,handling:'one-handed balanced'},
  board:{dmg:15,weight:1.8,range:52,attackSpeed:1,windup:.16,accel:.06,contact:.04,followThrough:.13,recovery:.19,stamina:12,stagger:.35,knockback:150,dur:9,arc:1.7,poise:19,impact:'improvised',kbPower:.2,staggerPower:.85,unreliable:.25,handling:'improvised balanced'}
};
for(const id in MELEE_DEFS)if(MELEE[id])Object.assign(MELEE[id],MELEE_DEFS[id]);
// every weapon without hand-set numbers gets a weight from how slow and hard it swings; weight sets wind-up, recovery, stamina, charge time and how hard it lands
const MELEE_WEIGHT={shovel:3,scoop:2.6,pulaski:4,mattock:4.6,maul:5.6,posthole:5,broadaxe:4.6,scythe:3.6,chain:3.2};
for(const id in MELEE){const m=MELEE[id];if(id==='fists'){m.weight=m.weight||.6;continue}if(MELEE_WEIGHT[id])m.weight=MELEE_WEIGHT[id];else if(!Number.isFinite(m.weight))m.weight=clamp(.3+((m.cd||.5)-.26)*8+Math.max(0,(m.dmg||10)-12)*.04,.4,6.5);m.weight=Math.round(m.weight*10)/10}
const weightClass=w=>w<1.2?'light':w<2.6?'medium':w<4?'heavy':'very heavy';
const MTIER={bottle:'improvised',golf:'improvised',singletree:'improvised',spoke:'improvised',axehandle:'improvised',brick:'improvised',board:'improvised',bone:'improvised',
  knife:'common',hammer:'common',tireiron:'common',cornknife:'common',shovel:'common',cleaver:'common',razor:'common',knuckles:'common',poker:'common',sickle:'common',hoe:'common',rake:'common',huskhook:'common',shears:'common',scoop:'common',hoofknife:'common',
  hatchet:'uncommon',bat:'uncommon',rebar:'uncommon',pipe:'uncommon',crowbar:'uncommon',pitchfork:'uncommon',hayhook:'uncommon',icepick:'uncommon',blackjack:'uncommon',nightstick:'uncommon',flail:'uncommon',hayknife:'uncommon',billhook:'uncommon',posthole:'uncommon',chain:'uncommon',snare:'uncommon',brand:'uncommon',
  woodaxe:'rare',pickaxe:'rare',sledge:'rare',scythe:'rare',maul:'rare',mattock:'rare',
  machete:'epic',trenchknife:'epic',canesword:'epic',broadaxe:'epic',saber:'legendary',pulaski:'legendary'};
const MWHERE={knife:'house store',hammer:'house hardware',tireiron:'garage car',cornknife:'farm feed',shovel:'garage house farm',cleaver:'cafe house',razor:'barber',knuckles:'saloon',poker:'house hotel',
  sickle:'farm feed',hoe:'farm house',rake:'farm house',huskhook:'farm',shears:'farm feed',scoop:'farm feed',hoofknife:'farm feed',
  hatchet:'house hardware farm',bat:'house store',rebar:'garage hardware',pipe:'garage hardware house',crowbar:'hardware garage',pitchfork:'farm feed',hayhook:'farm feed',icepick:'house cafe',blackjack:'saloon hotel',nightstick:'hotel bank',
  flail:'farm feed',hayknife:'farm feed',billhook:'farm',posthole:'farm hardware',chain:'farm garage',snare:'farm',brand:'farm',
  woodaxe:'house farm hardware',pickaxe:'hardware garage',sledge:'hardware garage',scythe:'farm feed',maul:'farm hardware',mattock:'farm hardware',
  machete:'store hardware farm',trenchknife:'house hotel',canesword:'hotel bank',broadaxe:'farm',saber:'bank',pulaski:'hardware'};
const TIER_COL={improvised:'#958c7c',common:'#d8cfbd',uncommon:'#9fb08a',rare:'#7a9ac0',epic:'#b88ad0',legendary:'#e6c870',good:'#9fb08a'};
const TIER_NAME={improvised:'Improvised',common:'Common',uncommon:'Uncommon',rare:'Rare',epic:'Epic',legendary:'Legendary',good:'Uncommon'};
const START_MELEE=['knife','hammer','tireiron','shovel','cornknife'],START_SIDE=['bow','pipeshot','eoka','piperifle'];
const WDESC0={tireiron:'Blunt · fast · nearly unbreakable',cornknife:'Sharp · a farm machete, long and light',shovel:'Sharp edge, flat back · cuts and staggers',cleaver:'Sharp · short · heavy bleeding',razor:'Sharp · fastest blade there is · bleeds them dry · fragile',
  knuckles:'Blunt · fists that hit back · almost no stamina · your shove punches',poker:'Sharp point · long reach thrust',sickle:'Sharp · very fast · bleeding',hoe:'Sharp · long reach · extra damage to anything on the ground',rake:'Blunt · long reach · snags them and slows them down',
  huskhook:'Sharp · strapped to the hand · quick jabs',shears:'Sharp · fast stabbing',scoop:'Blunt · wide flat blade · big stagger, wide swing',hoofknife:'Sharp · tiny · bleeds them hard',
  crowbar:'Blunt · durable · searches go faster and doors open quietly',pitchfork:'Sharp · longest reach · can pin them in place',hayhook:'Sharp · fast · pulls a grabbing zombie off you',icepick:'Sharp · kills anything that is down, stunned or asleep in one stab',
  blackjack:'Blunt · knocks out anything that has not seen you',nightstick:'Blunt · durable · good stagger',flail:'Blunt · two sticks and a strap · hits hard, dazes',hayknife:'Sharp · long serrated blade · huge bleeding',billhook:'Sharp · hooked · chops and pulls grabbers off',
  posthole:'Blunt · slow · crushes bones',chain:'Blunt · widest swing · wraps legs and trips them',snare:'Utility · loops one zombie at a distance and holds it',brand:'Blunt · heat it at the Warwick fire and its hits burn',
  woodaxe:'Sharp · heavy chops · takes off limbs',pickaxe:'Sharp · punches through brutes',sledge:'Blunt · very slow · knocks them flat',scythe:'Sharp · slow · cuts through a whole group',maul:'Axe and sledge · chops and knocks down',mattock:'Sharp · pick and adze · punches through brutes',
  trenchknife:'Sharp · fast · brass guard makes your shove punch',canesword:'Sharp · fast and elegant',broadaxe:'Sharp · enormous chops · takes heads',saber:'Sharp · fast, long, merciless · takes heads',pulaski:'Axe and adze · chops and breaks bones',
  bottle:'Sharp · breaks after a few hits · bleeding',golf:'Blunt · light · breaks fast',singletree:'Blunt · heavy, iron-capped',spoke:'Blunt · light · breaks fast',axehandle:'Blunt · long, sturdy',machete:'Sharp · fast heavy chops · takes off limbs',
  derringer:'Two shots, close range · fits a vest pocket',pocketrev:'Five weak shots · common as dirt',stevens:'Quiet · accurate · light hitting',singleshot:'One shell · a farmhouse staple',saa:'Hits hard · loads one round at a time',sw38:'Six shots · quick to reload',
  coach:'Two barrels · devastating up close',win94:'Seven rounds · lever action · loads one at a time',spring03:'Five rounds · bolt action · hits harder and farther than anything',win97:'Five shells · pump action · loads one at a time · can jam',
  m1911:'Seven fast shots · can jam',luger:'Eight shots · accurate · jams when dirty',c96:'Ten shots · slow stripper-clip reload · can jam',rem8:'Semi-auto rifle · can jam',flare:'Lights an area and pulls the dead toward the flare · burns',
  thompson:'Thirty rounds, full auto · eats pistol ammo · can jam',bar:'Twenty rounds, full auto · heavy, slows you · can jam'};
const WDESC={...WDESC0,rev:'Six chambers · hits hard · loses accuracy as it wears',knife:'Sharp · very fast, short reach · makes them bleed',hatchet:'Sharp · heavy chops · bleeding · can take off a limb',hammer:'Blunt · staggers · can break bones or daze',bat:'Blunt · long reach · big stagger · wears out fast',rebar:'Blunt · slow · nearly unbreakable',pipeshot:'Single barrel · one shell, then reload · brutal up close',eoka:'Pipe pistol · strike the flint until it goes off · close range',piperifle:'Single shot · long reload · hits hard, rewards a steady aim',bow:'Silent · hold to draw, stand still for a clean shot · arrows can be recovered'};
function makeMelee(k,dur){const m=MELEE[k];return{id:k,type:'melee',owned:true,...m,maxDur:m.dur,dur:dur!=null?dur:m.dur}}
function makeBow(){return{id:'bow',name:'Short bow',type:'bow',owned:true,ammo:'arrows',noise:40}}
const GUNS={
  // good tier: homemade and cheap
  rev:{name:'Patched revolver',ammo:'rounds',mag:6,dmg:34,pellets:1,spread:.035,rate:.32,reload:1.8,noise:520,cond:58,wear:1.3,range:650,pistol:1,action:'revolver',tier:'good'},
  pipeshot:{name:'Pipe shotgun',ammo:'shells',mag:1,dmg:12,pellets:7,spread:.2,rate:.4,reload:1.7,noise:680,cond:62,wear:2,range:420,falloff:true,action:'single',tier:'good'},
  eoka:{name:'Spark pistol',ammo:'shells',mag:1,dmg:11,pellets:5,spread:.24,rate:.25,reload:1.3,noise:600,cond:75,wear:1.4,range:300,falloff:true,strike:true,pistol:1,action:'strike',tier:'good'},
  piperifle:{name:'Pipe rifle',ammo:'rifle',mag:1,dmg:58,pellets:1,spread:.03,rate:.5,reload:2.6,noise:660,cond:66,wear:1.8,range:760,action:'single',tier:'good'},
  derringer:{name:'Remington derringer',ammo:'rounds',mag:2,dmg:30,pellets:1,spread:.06,rate:.35,reload:1.6,noise:420,cond:70,wear:1.5,range:300,pistol:1,action:'break',tier:'good'},
  pocketrev:{name:'Pocket revolver',ammo:'rounds',mag:5,dmg:22,pellets:1,spread:.05,rate:.3,reload:2,noise:380,cond:65,wear:1.2,range:500,pistol:1,action:'revolver',tier:'good'},
  stevens:{name:'Stevens .22 rifle',ammo:'rifle',mag:1,dmg:26,pellets:1,spread:.015,rate:.5,reload:1.2,noise:200,cond:75,wear:.8,range:750,action:'single',tier:'good'},
  singleshot:{name:'Single-barrel shotgun',ammo:'shells',mag:1,dmg:13,pellets:8,spread:.17,rate:.4,reload:1.4,noise:650,cond:75,wear:1,range:450,falloff:true,action:'single',tier:'good'},
  // epic tier: factory guns from before the end
  saa:{name:'Colt Single Action Army',ammo:'rounds',mag:6,dmg:42,pellets:1,spread:.03,rate:.42,reload:.45,perRound:1,noise:560,cond:75,wear:.9,range:650,pistol:1,action:'revolver',tier:'epic'},
  sw38:{name:'Smith & Wesson .38',ammo:'rounds',mag:6,dmg:32,pellets:1,spread:.03,rate:.26,reload:1.7,noise:500,cond:75,wear:.9,range:620,pistol:1,action:'revolver',tier:'epic'},
  coach:{name:'Double-barrel coach gun',ammo:'shells',mag:2,dmg:14,pellets:8,spread:.19,rate:.22,reload:1.9,noise:720,cond:72,wear:1.1,range:400,falloff:true,action:'break',tier:'epic'},
  win94:{name:'Winchester 1894',ammo:'rifle',mag:7,dmg:50,pellets:1,spread:.018,rate:.55,reload:.5,perRound:1,noise:640,cond:74,wear:.9,range:800,action:'lever',jamM:.4,tier:'epic'},
  spring03:{name:'Springfield M1903',ammo:'rifle',mag:5,dmg:75,pellets:1,spread:.008,rate:1,reload:2.2,noise:760,cond:76,wear:.8,range:1000,action:'bolt',jamM:.2,tier:'epic'},
  win97:{name:'Winchester 1897 trench gun',ammo:'shells',mag:5,dmg:13,pellets:8,spread:.16,rate:.7,reload:.55,perRound:1,noise:700,cond:72,wear:1,range:450,falloff:true,action:'pump',tier:'epic'},
  m1911:{name:'Colt M1911',ammo:'rounds',mag:7,dmg:36,pellets:1,spread:.03,rate:.18,reload:1.5,noise:560,cond:74,wear:1,range:600,pistol:1,action:'mag',tier:'epic'},
  luger:{name:'Luger P08',ammo:'rounds',mag:8,dmg:30,pellets:1,spread:.022,rate:.18,reload:1.5,noise:520,cond:70,wear:1.1,range:620,pistol:1,action:'mag',jamM:1.6,tier:'epic'},
  c96:{name:'Mauser C96',ammo:'rounds',mag:10,dmg:30,pellets:1,spread:.03,rate:.17,reload:2.4,noise:540,cond:70,wear:1.1,range:650,pistol:1,action:'mag',tier:'epic'},
  rem8:{name:'Remington Model 8',ammo:'rifle',mag:5,dmg:55,pellets:1,spread:.02,rate:.3,reload:2,noise:700,cond:72,wear:1.1,range:850,action:'semi',jamM:1.2,tier:'epic'},
  flare:{name:'Very flare pistol',ammo:'flares',mag:1,dmg:15,pellets:1,spread:.04,rate:.5,reload:1.4,noise:300,cond:80,wear:.6,range:360,pistol:1,action:'single',flare:1,tier:'epic'},
  // legendary
  thompson:{name:'Thompson submachine gun',ammo:'rounds',mag:30,dmg:26,pellets:1,spread:.07,rate:.085,reload:2.6,noise:700,cond:76,wear:.35,range:600,auto:1,action:'mag',tier:'legendary'},
  bar:{name:'Browning Automatic Rifle',ammo:'rifle',mag:20,dmg:55,pellets:1,spread:.05,rate:.13,reload:2.8,noise:820,cond:76,wear:.4,range:900,auto:1,action:'mag',heavy:1,tier:'legendary'}};
const AMMO_NAME={rounds:'pistol rounds',rifle:'rifle rounds',shells:'shells',arrows:'arrows',flares:'flares'};
const GUN_TIER_LIST=t=>Object.keys(GUNS).filter(k=>GUNS[k].tier===t);
const START_AMMO={pipeshot:['shells',4],eoka:['shells',5],piperifle:['rounds',3],bow:['arrows',12]};
const canJam=w=>['pump','mag','lever','bolt','semi'].includes(w.action);
const ACTION_TXT={revolver:'Revolver',single:'Single shot',break:'Break-action',lever:'Lever action · rare jams',bolt:'Bolt action · rare jams',pump:'Pump action · can jam',mag:'Magazine · can jam',semi:'Semi-auto · can jam',strike:'Strike till it fires'};
function makeGun(k){return k==='bow'?makeBow():{id:k,type:'gun',...GUNS[k],loaded:GUNS[k].mag,jammed:false,owned:true}}
function makeRevolver(){return{id:'rev',name:'Patched revolver',type:'gun',ammo:'rounds',mag:6,loaded:6,dmg:34,pellets:1,spread:.04,rate:.32,reload:1.8,noise:520,cond:72,wear:1.3,jammed:false,owned:true}}
W[0]=makeMelee('rebar');
const projectiles=[];
// junk lying around: bricks by the houses, boards inside, bones in the grass
for(let k=0,t=0;k<160&&t<8000;t++){const b=buildings[R(0,buildings.length-1)],side=R(0,3),x=side===0?R(b.x,b.x+b.w-1):side===1?R(b.x,b.x+b.w-1):side===2?b.x-1:b.x+b.w,y=side===0?b.y-1:side===1?b.y+b.h:R(b.y,b.y+b.h-1);if(b.upper||!passZ(x,y)||map[idx(x,y)]===T.DOOR)continue;items.push({x:x*TS+R(6,26),y:y*TS+R(8,26),kind:'brick'});k++}
for(let k=0,t=0;k<110&&t<20000;t++){const x=R(3,MW-1),y=R(0,MH_W-1);if(map[idx(x,y)]!==T.FLOOR||SAFE[idx(x,y)]||(buildings[bIdx[idx(x,y)]]||{}).ww)continue;items.push({x:x*TS+R(6,26),y:y*TS+R(8,26),kind:'board'});k++}
for(let k=0,t=0;k<80&&t<20000;t++){const x=R(3,MW-1),y=R(0,MH_W-1);const tt=map[idx(x,y)];if(tt!==T.FLOOR&&tt!==T.ROAD||SAFE[idx(x,y)]||(buildings[bIdx[idx(x,y)]]||{}).ww)continue;items.push({x:x*TS+R(6,26),y:y*TS+R(8,26),kind:'bottle'});k++}
for(let k=0,t=0;k<50&&t<20000;t++){const x=R(3,MW-1),y=R(0,MH_W-1);if(map[idx(x,y)]!==T.GROUND||SAFE[idx(x,y)])continue;items.push({x:x*TS+R(6,26),y:y*TS+R(8,26),kind:'bone'});k++}
function dropZWeapon(z){if(z.weapon){items.push({x:z.x+R(-8,8),y:z.y+8,kind:z.weapon,dur:wornDur(z.weapon)});z.weapon=null;z.v++}}
function paintLimb(z,kind){const x=Math.round(z.x+R(-14,14)),y=Math.round(z.y+R(-4,8));paintBlood(x,y,6);
  if(kind==='arm'){fr(x-6,y-1,9,4,z.look.topC);fr(x+3,y-1,4,4,z.zx.skin);fr(x-7,y,2,2,'#c8bfa6')}else{fr(x-8,y-2,12,5,z.look.bottomC);fr(x+4,y-2,5,5,z.zx.bare?z.zx.skin:'#1e1812');fr(x-9,y-1,2,3,'#c8bfa6');fr(x-10,y,2,2,'#5a1410')}}
function fl2(z,t,c){if(t!=='GRABBED')return;z.ft=(z.ft||0)+1;floatAt(z.x+R(-6,6),z.y-82-((z.ft%3)*10),t,c)}
function knockDown(z,t){z.downT=t;z.stun=Math.max(z.stun,t);z.atk=0;z.lunge=null;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0;z.atkCd=Math.max(z.atkCd||0,INF_CFG.reactionRecover);if(z.grabbing)releaseGrab(z);z.lieA=(Math.random()<.5?-1:1)*Math.PI/2;fl2(z,'KNOCKED DOWN','#e6c870')}
const isDown=z=>z.dormant||z.downT>0||z.daze>0||z.stun>.5;
