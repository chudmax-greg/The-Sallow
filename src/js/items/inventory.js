// ---------- inventory: backpack (all of it drops on death), equipped weapons (kept) ----------
const ITEMS={
  rounds:{name:'Pistol cartridges',stack:20,desc:'Pistol and revolver ammunition. The Thompson eats it too.'},
  rifle:{name:'Rifle cartridges',stack:20,desc:'Rifle ammunition: the .22, the pipe rifle, the lever guns, the Springfield, the BAR.'},
  flares:{name:'Signal flares',stack:3,desc:'For a flare pistol. Lights up an area and draws the dead toward it.'},
  shells:{name:'Shotgun shells',stack:12,desc:'Paper-wrapped buckshot. Feed the pipe shotgun and the spark pistol.'},
  arrows:{name:'Arrows',stack:10,desc:'Fletched shafts. Pull them out of whatever you shot.'},
  scrap:{name:'Scrap',stack:10,desc:'Bent metal and salvage. The stash wants it; the workbench eats it for repairs.'},
  bandages:{name:'Bandage',stack:5,desc:'Boiled cloth. Dresses one wound, stops its bleeding and restores 20 health.'},
  oil:{name:'Lamp oil',stack:2,desc:'A tin of kerosene. Fills about 40% of the lantern.'},
  powder:{name:'Black powder',stack:10,desc:'Saltpeter, charcoal and sulfur, ground fine. The workbench packs it into shells and cartridges.'},
  food:{name:'Tinned food',stack:2,desc:'Beans, peaches, salt pork. Use it from the pack to eat. Everybody in Warwick eats it and nobody makes enough of it.'},
  pork:{name:'Salt pork',stack:2,desc:'A slab in brown paper. Filling, and it leaves you thirsty.'},
  bread:{name:'Loaf of bread',stack:3,desc:'Dark and heavy, baked this week. Cheaper than a tin.'},
  veg:{name:'Vegetables',stack:4,desc:'Potatoes, beans, a cabbage if you are lucky. Not much on their own, but wet enough to help with thirst.'},
  fever:{name:'Fever powder',stack:4,desc:'Dried willow bark, ground fine and folded in paper. The herbalist in Fenwick makes it. Brings a fever down for a few hours. It does not end one.'},
  repairkit:{name:'Repair kit',stack:1,desc:'Wire, cloth and oil in a flat tin. Repairs your most worn weapon, including a broken one. Use it from the pack.'},
  booze:{name:'Whiskey bottle',stack:2,desc:'Corn liquor cut with rainwater. The barkeep sells it, scavengers find it, and vagrants beg for it.'},
  grain:{name:'Sack of grain',stack:10,desc:'Threshed wheat in a burlap sack. The miller buys it; the farms grow it; the town eats it as bread.'},
  flour:{name:'Sack of flour',stack:10,desc:'Ground at the Warwick windmill. The baker buys it by the sack.'},
  cigs:{name:'Cigarettes',stack:10,desc:'Hand-rolled in newsprint, worth more than most things in a pack. A smoke steadies your wind for a while and costs you a little health. Everybody wants them.'},
  cigar:{name:'Cigar',stack:4,desc:'A real cigar, kept dry in waxed paper. Better for your wind than a cigarette and longer lasting, and worth a small fortune in trade.'},
  drugs:{name:'Laudanum',stack:3,desc:'A brown bottle of tincture. Kills pain and most of the day with it. Vagrants ask for it by name.'},
  pwatch:{name:'Stopped watch',stack:1,desc:'A pocket watch in a worn case. It stopped at ten past four. A trader would still give something for it.'},
  pcap:{name:'Flat cap',stack:1,desc:'Trodden flat, and not yours. There is dried blood on the band.'},
  cutters:{name:'Bolt cutters',stack:1,desc:'Long handles, short jaws. Goes through a chain or a padlock without much noise.'},
  water:{name:'Canteen of water',stack:2,desc:'Clean boiled water in a tin canteen. Use it from the pack to drink. Wells along the roads, waystations and friendly towns will fill your canteens. Warwick has no well of its own.'}};
const PACK_SIZE=12,INV={slots:Array(PACK_SIZE).fill(null)};
const isW=k=>!!MELEE[k];
const isG=k=>k==='bow'||!!GUNS[k];
const REV_DEF={...W[2]};
const gunSlot=id=>GUNS[id]&&GUNS[id].pistol?2:1;
const gunState=g=>g.type==='bow'?{}:{cond:g.cond,loaded:g.loaded,jammed:!!g.jammed,mods:g.mods};
// small per-gun quirks: damage ±10%, accuracy ±15%, reload ±12%, fire rate ±10%, reliability ±25%
const MOD_MAX={dmg:.10,acc:.15,rld:.12,rate:.10,rel:.25},MOD_NAME={dmg:'damage',acc:'accuracy',rld:'reload speed',rate:'fire rate',rel:'durability'};
function rollMods(){const m={};for(const k in MOD_MAX){const v=(Math.random()+Math.random()-1)*MOD_MAX[k];m[k]=Math.round(v*100)/100}return m}
function modScore(m){return m?m.dmg+m.acc*.7+m.rld*.6+m.rate*.6+m.rel*.4:0}
function gunLabel(id,m){const sc=modScore(m),base=gunName(id);return sc>.1?'Fine '+base.toLowerCase():sc<-.1?'Shoddy '+base.toLowerCase():base}
function modsHTML(m){if(!m)return'';const parts=[];for(const k in MOD_MAX){const v=m[k];if(Math.abs(v)<.02)continue;parts.push(`<span style="color:${v>0?'#9fb08a':'#c0604c'}">${v>0?'+':'−'}${Math.round(Math.abs(v)*100)}% ${MOD_NAME[k]}</span>`)}return parts.length?parts.join(' · '):'<span>No quirks</span>'}
const gunIdOf=g=>g.type==='bow'?'bow':g.id;
function makeAnyGun(id,st){const g=makeGun(id);g.owned=true;delete g.find;if(st&&g.type==='gun'){if(st.cond!=null)g.cond=st.cond;if(st.loaded!=null)g.loaded=st.loaded;g.jammed=!!st.jammed;
    const m=st.mods;if(m){g.mods=m;g.dmg*=1+m.dmg;g.spread*=1-m.acc;g.reload*=1-m.rld;g.rate*=1-m.rate;g.wear*=1-m.rel*.5;g.name=gunLabel(id,m)}}return g}
function emptyGunSlot(i){return i===2?{...REV_DEF,owned:false}:{...makeGun('bow'),owned:false}}
const stackMax=k=>isW(k)||isG(k)?1:ITEMS[k].stack;
const itemLabel=it=>isW(it.k)?MELEE[it.k].name:isG(it.k)?gunLabel(it.k,it.dur&&it.dur.mods):ITEMS[it.k].name;
function invCount(k){let n=0;for(const s of INV.slots)if(s&&s.k===k)n+=s.n||1;return n}
// returns what didn't fit
function invAdd(k,n,extra){if(isW(k)||isG(k)){const i=INV.slots.indexOf(null);if(i<0)return 1;INV.slots[i]={k,n:1,dur:extra};invDirty=1;return 0}
  const mx=stackMax(k);for(const s of INV.slots)if(s&&s.k===k&&s.n<mx){const t=Math.min(n,mx-s.n);s.n+=t;n-=t;if(!n)break}
  while(n>0){const i=INV.slots.indexOf(null);if(i<0)break;const t=Math.min(n,mx);INV.slots[i]={k,n:t};n-=t}invDirty=1;return n}
function invRemove(k,n){for(let i=PACK_SIZE-1;i>=0&&n>0;i--){const s=INV.slots[i];if(s&&s.k===k){const t=Math.min(n,s.n||1);s.n-=t;n-=t;if(!s.n)INV.slots[i]=null}}invDirty=1;return n}
let overflowMsgT=-9;
// the old counters (P.rounds, P.scrap...) now read and write the backpack
for(const k of Object.keys(ITEMS)){const start=P[k]||0;delete P[k];Object.defineProperty(P,k,{get:()=>invCount(k),set:v=>{const d=Math.round(v)-invCount(k);
  if(d<0)invRemove(k,-d);else if(d>0){const left=invAdd(k,d);if(left>0){items.push({x:P.x+R(-10,10),y:P.y+R(6,14),kind:k,n:left});if(now-overflowMsgT>1.5){msg('Pack is full. Some of it is on the floor.');overflowMsgT=now}}}},configurable:true});
  if(start)invAdd(k,start)}
// ---- the pocket sewn inside your waistband: one small thing, and it stays with you when you go down. Never guns, ammunition, tins, sacks or cash, and it never gets bigger
const LINING={pwatch:1,pcap:1,fever:1,cigs:10,cigar:1,drugs:1,bandages:1};INV.lining=null;
function liningPut(i){const s=INV.slots[i];if(!s||!LINING[s.k])return;const n=Math.min(s.n||1,LINING[s.k]),old=INV.lining;s.n=(s.n||1)-n;if(s.n<=0)INV.slots[i]=null;
  if(old&&invAdd(old.k,old.n)>0){s.n=(s.n||0)+n;INV.slots[i]=s;msg('No room in the pack for what is in there now.');return}INV.lining={k:s.k,n};invDirty=1;sfx('cloth',.7);learn('lining')}
function liningTake(){const o=INV.lining;if(!o)return;if(!INV.slots.includes(null)){msg('No room in the pack.');return}INV.lining=null;invAdd(o.k,o.n);invDirty=1;sfx('cloth',.7)}
function packUsed(){return INV.slots.filter(Boolean).length}
// death: the pack spills where you fell; your equipment, bank and stash stay yours
function spillPack(){const stacks=INV.slots.filter(Boolean);INV.slots.fill(null);invDirty=1;if(stacks.length)items.push({x:P.x,y:P.y,kind:'pack',stacks,fell:1});return stacks}
function pickupPack(o){const left=[];for(const s of o.stacks){const r=invAdd(s.k,s.n||1,s.dur);if(r>0)left.push(isW(s.k)?s:{k:s.k,n:r})}
  if(left.length){o.stacks=left;msg('You took what fit. The rest is still in the pack.')}else{items.splice(items.indexOf(o),1);msg('You got your pack back.')}sfx('loot')}

