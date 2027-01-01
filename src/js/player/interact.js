// Pass 5: one repair list covers equipped weapons and gear in the pack; broken items cost the same kit or scrap as worn ones.
function repairTargets(){
  const out=[],add=(name,pct,broken,apply)=>out.push({name,pct,broken,apply});
  W.forEach(w=>{if(!w||!w.owned)return;
    if(w.type==='melee'){if(w.id==='fists'||!isFinite(w.maxDur)||w.maxDur<=0)return;const d=Number.isFinite(w.dur)?w.dur:w.maxDur,pct=clamp(d/w.maxDur,0,1);if(pct<1)add(w.name,pct,d<=0,(full,amt)=>{w.dur=full?w.maxDur:Math.min(w.maxDur,Math.max(0,w.dur)+Math.ceil(w.maxDur*amt));resetWearFlags(w);clearPlayerSprites();invDirty=1;return meleeDurFrac(w)})}
    else if(w.type==='gun'){const c=Number.isFinite(w.cond)?w.cond:100,pct=clamp(c/100,0,1);if(pct<1)add(w.name,pct,c<=0,(full,amt)=>{w.cond=full?100:Math.min(100,w.cond+Math.round(amt*100));if(full||w.cond>=60)w.jammed=false;invDirty=1;return clamp(w.cond/100,0,1)})}});
  INV.slots.forEach(s=>{if(!s)return;
    if(isW(s.k)){const m=MELEE[s.k];if(!isFinite(m.dur)||m.dur<=0)return;const cur=Number.isFinite(s.dur)?s.dur:m.dur,pct=clamp(cur/m.dur,0,1);if(pct<1)add(m.name,pct,cur<=0,(full,amt)=>{s.dur=full?m.dur:Math.min(m.dur,Math.max(0,cur)+Math.ceil(m.dur*amt));invDirty=1;return clamp(s.dur/m.dur,0,1)})}
    else if(isG(s.k)&&s.k!=='bow'){const st=s.dur&&typeof s.dur==='object'?s.dur:null,c=st&&Number.isFinite(st.cond)?st.cond:100,pct=clamp(c/100,0,1);if(pct<1)add(gunName(s.k),pct,c<=0,(full,amt)=>{s.dur=st||(s.dur={});const cur2=Number.isFinite(s.dur.cond)?s.dur.cond:100;s.dur.cond=full?100:Math.min(100,cur2+Math.round(amt*100));if(full||s.dur.cond>=60)s.dur.jammed=false;invDirty=1;return clamp(s.dur.cond/100,0,1)})}});
  out.sort((a,b)=>a.pct-b.pct);return out;
}
function wPct(w){return w.type==='gun'?clamp((w.cond??100)/100,0,1):w.type==='melee'&&isFinite(w.maxDur)&&w.maxDur>0?meleeDurFrac(w):2}
function worstWeapon(){return repairTargets()[0]||null}
function fixWeapon(){if(P.repairkit<=0){msg('No repair kit.');return}const t=worstWeapon();if(!t){msg('Nothing needs fixing.');return}
  P.repairkit--;const wasBroken=t.broken,pct=t.apply(true,1);sfx('craft');clearPlayerSprites();msg(wasBroken?`The ${t.name.toLowerCase()} is repaired. Condition ${Math.round(pct*100)}%.`:`The ${t.name.toLowerCase()} is back in good order.`);invDirty=1;renderInv()}
function heal(){if(P.action||P.dead||P.atk||P.dodge||P.blocking||P.grabs.length)return;if(P.bandages<=0){msg('No bandages.');return}if(!needBandage())return;sfx('rip');startAction('heal',1.6,'Bandaging',()=>{P.bandages--;applyBandage()})}
function needBandage(){if(P.hp<hpCap()-.5||P.wounds.some(w=>!w.on)||(P.dirty||0)>.2)return true;msg(P.wounds.length?'A bandage can do no more. Rest, or see a doctor.':"You're not hurt.");return false}
function applyBandage(){P.band=Math.min(3,P.band+1);const before=P.hp,dw=dressWound(),hurt=P.hp<hpCap()-.5||dw;P.hp=Math.max(P.hp,Math.min(hpCap(),P.hp+20));if(dw)msg(`${WOUND[dw.k].n} dressed. It needs time now.`);P.dirty=Math.max(0,(P.dirty||0)-.55);if(!hurt)msg('You clean the worst of the filth off.');if(P.hp>before)floatAt(P.x,P.y-44,`+${Math.round(P.hp-before)||1}`,'#9fb08a')}
function itemName(it){if(it.kind==='cash')return`$${it.n} in cash`;if(it.kind==='pack')return it.tr?'a dropped pack':'your dropped pack';if(isG(it.kind))return'the '+gunName(it.kind).toLowerCase();if(it.kind==='bandages')return it.n>1?`${it.n} bandages`:'a bandage';if(it.kind==='shells')return`${it.n} shell${it.n>1?'s':''}`;if(MELEE[it.kind])return(it.kind==='brick'||it.kind==='board'?'a ':'the ')+MELEE[it.kind].name.toLowerCase();return{rifle:`${it.n} rifle round${it.n>1?'s':''}`,flares:`${it.n} flare${it.n>1?'s':''}`,rounds:`${it.n} pistol round${it.n>1?'s':''}`,scrap:`${it.n} scrap`,arrows:`${it.n} arrow${it.n>1?'s':''}`,food:`${it.n} tin${it.n>1?'s':''} of food`,water:`${it.n} canteen${it.n>1?'s':''} of water`,booze:it.n>1?`${it.n} bottles of whiskey`:'a bottle of whiskey',drugs:it.n>1?`${it.n} bottles of laudanum`:'a bottle of laudanum',repairkit:it.n>1?`${it.n} repair kits`:'a repair kit',pork:it.n>1?`${it.n} slabs of salt pork`:'a slab of salt pork',fever:it.n>1?`${it.n} packets of fever powder`:'a packet of fever powder',bread:it.n>1?`${it.n} loaves of bread`:'a loaf of bread',veg:'some vegetables',powder:`${it.n} pinch${it.n>1?'es':''} of black powder`,oil:`${it.n} tin${it.n>1?'s':''} of lamp oil`}[it.kind]||`${it.n||1} × ${ITEMS[it.kind]?ITEMS[it.kind].name.toLowerCase():it.kind}`}
function getInteract(){let best=null,bd=1e9;const consider=(o,d,lim,kind,label)=>{if(d<lim&&d<bd){bd=d;best={o,kind,label}}};
  for(const it of items)consider(it,dist(P,it),34,'item',`Pick up ${itemName(it)}`);
  nearConts(P.x-90,P.y-90,P.x+90,P.y+90,c=>{if(!c.searched&&!c.off)consider(c,dist(P,c),c.car?72:c.wagon?60:46,'cont',c.car?'Search the car':c.kind==='Cellar'?'Open the root cellar':c.kind==='Outhouse'?'Search the outhouse':`Search the ${c.kind.toLowerCase()}`)});
  for(const s of stations)if(s.kind!=='chest'||chestUse(s.home))consider(s,dist(P,s),46,'station',s.label);
  nearStair(P.x-70,P.y-80,P.x+70,P.y+80,st=>{if(Math.abs(st.x-P.x)<60&&Math.abs(st.y-P.y)<70)consider(st,Math.hypot(st.x-P.x,st.y+20-P.y),44,'stairs',st.label||(st.dir==='up'?'Go upstairs':'Go downstairs'))});
  for(const n of G)if(!n.pf&&Math.abs(n.x-P.x)<60&&Math.abs(n.y-P.y)<84){const over=(n.act==='work'||n.act==='stall')&&!n.path.length&&P.y>n.y&&Math.abs(n.x-P.x)<36;consider(n,dist(P,n)+4,over?84:44,'npc',`Talk to ${n.first}`)}   // over: across a counter
  for(const v of VAGRANTS)if(Math.abs(v.x-P.x)<60&&Math.abs(v.y-P.y)<60)consider({kind:'vagrant',v},dist(P,v)+2,44,'vagrant',`Speak to ${v.first}`);
  for(const l of LOST)if(l.state==='dead'&&Math.abs(l.x-P.x)<70&&Math.abs(l.y-P.y)<70)consider(l,dist(P,l),52,'lost',`Search ${l.was==='risen'||l.met?l.first:'the body'}`);
  nightThings(consider);
  {const jp=jobPrompt();if(jp)consider(jp,Math.hypot(jp.x-P.x,jp.y-P.y),jp.lim,'job',jp.label)}
  for(const h of HAP)if(h.kind!=='person'&&!h.mine&&Math.abs(h.x-P.x)<70&&Math.abs(h.y-P.y)<70)consider(h,dist(P,h)-4,62,'hap',HAP_LABEL[h.kind]);
  for(const c of CORPSES)if(Math.abs(c.x-P.x)<60&&Math.abs(c.y-P.y)<60)consider(c,dist(P,c)+6,48,'note',P.notes.includes(c.n)?'Read the note again':'Search the body');
  for(const f of fallen())if(Math.abs(f.x-P.x)<60&&Math.abs(f.y-P.y)<60&&!P[fallKey(f)]&&bAt(f.x,f.y)===bAt(P.x,P.y))consider(f,dist(P,f)+6,50,'fallen','Search the body');
  for(const b of BONES)if(Math.abs(b.x-P.x)<60&&Math.abs(b.y-P.y)<60&&!P['k_bn'+b.n]&&bAt(b.x,b.y)===bAt(P.x,P.y))consider(b,dist(P,b)+14,48,'bones','Look at the bones');
  for(const p of PAPERS)if(Math.abs(p.x-P.x)<60&&Math.abs(p.y-P.y)<60&&(!p.need||P.notes.includes(p.need))&&!P.notes.includes(p.n))consider({...p,paper:1},dist(P,p)-6,46,'note',p.label);
  if(!P.lvl)for(const m of marks())if(!m.well&&Math.abs(m.x-P.x)<70&&Math.abs(m.y-P.y)<90)consider(m,dist(P,m)+6,m.H&&!m.fence?78:58,'mark','Look at the mark');
  for(const r of RADIOS)if(Math.abs(r.x-P.x)<60&&Math.abs(r.y-P.y)<60)consider(r,dist(P,r)+4,48,'radio',radioOn(r)?'Turn off the radio':'Turn on the radio');
  for(const t of TRAILS)if(Math.abs(t.x-P.x)<70&&Math.abs(t.y-P.y)<70&&trailOpen(t))consider(t,dist(P,t)-8,54,'trail',t.label);
  if(GSHUT||BITE_GATE)for(const g of GATES)if((GSHUT&&!(g.pass>now))||BITE_GATE===g)consider(g,Math.hypot(P.x-g.x,P.y-g.y),70,'gate',inOutpost(P)?'Ask to be let out':'Knock on the gate');
  if(W[0].brand)consider({kind:'heat'},Math.hypot(P.x-FIRE.x,P.y-FIRE.y),60,'station',P.brandHot>now?'Heat the branding iron again':'Heat the branding iron in the fire');
  const tx=P.x/TS|0,ty=P.y/TS|0;
  for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const x=tx+ox,y=ty+oy;if(tAt(x,y)===T.DOOR)consider({tx:x,ty:y},Math.hypot(x*TS+16-P.x,y*TS+16-P.y)+6,46,BARS.has(idx(x,y))?'bar':'door',BARS.has(idx(x,y))?barLabel(BARS.get(idx(x,y))):doorOpen[idx(x,y)]?'Close the door':'Open the door')}
  if(WINS.size)for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){const w=WINS.get(idx(tx+ox,ty+oy));if(w&&(w.ax==='y'?!ox&&oy:ox&&!oy))consider(w,Math.hypot(w.x*TS+16-P.x,w.y*TS+16-P.y)+(leaning(ox,oy)?-40:8),50,'window',BROKE.has(w.i)?'Climb through the window':'Raise the window and climb through')}
  return best}
// walking straight at it: then that is the thing you mean, whatever else is in reach
function leaning(ox,oy){const x=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),y=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);return x===ox&&y===oy}
function interact(){if(OFFER){resolveOffer(true);return}if(P.climb||P.action||P.dead||P.atk||P.dodge||P.grabs.length)return;if(DICE&&DICE.phase==='pick'){if(lastDice)rollDice(lastDice);return}const it=getInteract();if(!it)return;const o=it.o;
  if(it.kind==='lost'){startAction('search',1.4,'Searching',()=>searchLost(o));return}
  if(it.kind==='night'){nightUse(o);return}
  if(it.kind==='job'){if(o.go)startAction('search',o.dur,o.act,o.go);return}
  if(it.kind==='note'){startAction('search',.8,'Searching',()=>readNote(o,o.paper));return}
  if(it.kind==='fallen'){makeNoise(P.x,P.y,40,false);startAction('search',1.5,'Searching',()=>searchFallen(o));return}
  if(it.kind==='bones'){P['k_bn'+o.n]=1;sfx('cloth',.4);msg(BONE_SAY[o.kind]);return}
  if(it.kind==='mark'){lookMark(o);return}
  if(it.kind==='radio'){turnRadio(o);return}
  if(it.kind==='trail'){startAction('search',2.2,'Working it loose',()=>openTrail(o));return}
  if(it.kind==='hap'){makeNoise(P.x,P.y,70,false);startAction('search',1.7,'Searching',()=>searchHap(o));return}
  if(it.kind==='gate'){knockGate(o);return}
  if(it.kind==='vagrant'){const v=o.v,k=P.booze>0?'booze':P.drugs>0?'drugs':null;if(!k){popup(v.name,`"${pick(['Spare a drink?','Got anything for the pain?'])}" You have no bottle and no laudanum on you. "Then we have nothing to talk about."`);return}
    P[k]--;v.calm=now+180;v.warn=0;popup(v.name,`You hand over ${k==='booze'?'the bottle':'the laudanum'}. ${v.first} goes quiet and stops asking for a while.`);sfx('loot');return}
  if(it.kind==='npc'){openTrade(o);return}if(it.kind==='stairs'){useStairs(o);return}if(it.kind==='item'&&o.kind==='cash'){items.splice(items.indexOf(o),1);P.cash+=o.n;sfx('coins');msg(`Picked up $${o.n}. You're carrying $${P.cash}.`);return}
  if(it.kind==='window'){useWindow(o);return}
  if(it.kind==='bar'){barAct(BARS.get(idx(o.tx,o.ty)));return}
  if(it.kind==='door'){const i=idx(o.tx,o.ty);if(doorOpen[i]){const rx=o.tx*TS,ry=o.ty*TS;const blocked=[P,...Z,...G].some(e=>{const cx=clamp(e.x,rx,rx+TS),cy=clamp(e.y,ry,ry+TS);return Math.hypot(e.x-cx,e.y-cy)<e.r});if(blocked){msg("Something's in the doorway.");return}}
    doorOpen[i]^=1;if(!doorOpen[i])doorShut(i);sfx(doorOpen[i]?'door':'doorshut',W[0].pry?.4:1);makeNoise(P.x,P.y,W[0].pry?20:70,false)}
  else if(it.kind==='item'){items.splice(items.indexOf(o),1);sfx(o.kind==='scrap'?'clink':['rounds','rifle','shells','arrows','flares','powder'].includes(o.kind)?'ammo':o.kind==='bandages'?'cloth':o.kind==='oil'?'slosh':o.kind==='food'?'can':'pickup');
    const nm=MELEE[o.kind]?MELEE[o.kind].name:'';
    if(o.kind==='pack'){items.push(o);pickupPack(o)}
    else if(MELEE[o.kind]&&W[0].id==='fists'){W[0]=makeMelee(o.kind,o.dur);P.slot=0;clearPlayerSprites();msg(`${nm} in hand.${o.kind==='brick'?` Right-click or ${kn('throw')} to throw it.`:''}`)}
    else if(isG(o.kind)){const i=gunSlot(o.kind);if(!W[i].owned){W[i]=makeAnyGun(o.kind,o.dur);P.slot=i;clearPlayerSprites();msg(`${W[i].name} ready.`)}else if(invAdd(o.kind,1,o.dur)===0)msg(`The ${gunName(o.kind).toLowerCase()} goes in your pack.`);else{items.push(o);msg('Your pack is full.')}}
    else if(MELEE[o.kind]){if(invAdd(o.kind,1,o.dur)===0)msg(o.kind==='brick'?`Brick in your pack. Right-click or ${kn('throw')} throws it.`:`${nm} goes in your pack. ${kn('inv')} to equip it.`);else{const old=W[0];items.push({x:P.x+R(-10,10),y:P.y+10,kind:old.id,dur:old.dur});W[0]=makeMelee(o.kind,o.dur);P.slot=0;clearPlayerSprites();msg(`Pack is full. You swap your ${old.name.toLowerCase()} for the ${nm.toLowerCase()}.`)}}
    else{const left=invAdd(o.kind,o.n||1);const got=(o.n||1)-left;if(left>0){o.n=left;items.push(o)}msg(got?`Picked up ${itemName({kind:o.kind,n:got})}.${left?' Pack is full.':''}`:'Your pack is full.')}}
  else if(it.kind==='cont'){{makeNoise(P.x,P.y,W[0].pry?25:60,false);startAction('search',W[0].pry?.8:1.3,W[0].pry?'Prying it open':'Searching',()=>searchContainer(o))}}
  else{if(o.kind==='vault'){if(!BANK_BAL){msg('Your box in the vault is empty.');return}P.cash+=BANK_BAL;msg(`You take $${BANK_BAL} out of your box. With Harlan gone, nobody is taking deposits.`);BANK_BAL=0;sfx('loot');return}if(o.kind==='vchest'){vellChest();return}if(o.kind==='vplot'){vellRows();return}if(o.kind==='heat'){startAction('heat',2,'Heating the iron',()=>{P.brandHot=now+180;msg('The branding iron glows. Its hits burn for a few minutes.');sfx('loot')});return}if(o.kind==='bench'){openBench();return}if(o.kind==='chest'){openChest(o);return}if(o.kind==='bench_repair'){const ws=repairTargets();
      if(!ws.length){msg('Nothing needs fixing.');return}if(P.scrap+stash<3){msg('You need 3 scrap to repair.');return}
      let need=3;const fromP=Math.min(P.scrap,need);P.scrap-=fromP;need-=fromP;stash-=need;const g=ws[0],pct=g.apply(false,.4);sfx('loot');msg(`Worked on the ${g.name.toLowerCase()}. Condition ${Math.round(pct*100)}%.`)}
    else if(o.kind==='bounty'){openBounty();return}
    else if(o.kind==='stash'){if(!P.scrap){msg('Nothing to stash.');return}stash+=P.scrap;msg(`Stashed ${P.scrap} scrap. ${stash} scrap set aside for the north wall.`);P.scrap=0;sfx('loot');
      if(stash>=GOAL){const nr=WALL_REPAIRS.find(r=>r.id==='north');if(nr&&!nr.fixed){repairWall('north');msg('The north wall is rebuilt. That was the county\'s project, not your finish line. Keep going.')}}}
    else if(o.kind==='bed'){const hp=propById('pine_cottage');if(hp&&hp.playerOwned){if(hp.condition<20){msg('The cottage is too far gone to sleep in. Repair it at the town office.');return}}else if(!RENT.active||RENT.evicted){msg(RENT.evicted?'Prudence has changed the locks on the cottage. Settle your rent at the boarding house.':'You have no claim to the cottage now.');return}askSleep(0,'Warwick bed');return}
    else if(o.kind==='rest'){if(o.place){const kp=livingAt(o.place);if(kp.length&&P.wounds.some(w=>w.k==='bite'&&!w.on)){popup(kp[0].name,'"Not with a bite like that. Not under this roof."');return}const ow=kp.find(owedTo);if(ow){popup(ow.name,`"You still owe me $${owedTo(ow)} from last time."`,[[`Pay $${owedTo(ow)}`,()=>{msg(payOwed(ow));sfx('coins')},P.cash<1],['Not now']]);return}}let sq=null;if(o.squat){sq=propById(o.squat);if(sq){if(sq.condition<8){msg('The floor is rotted through. Too dangerous to sleep here.');return}sq.squatter=true;if(!sq.playerOwned)sq.history.push({day,type:'occupied',note:'Occupied without a registered deed.'})}}const fee=o.place&&!livingAt(o.place).length?0:o.fee||0,go=()=>askSleep(fee,o.label||'Guest bed',o.place);go();return;popup(o.place||'Guest bed',`A bed for the night is $${fee}. You have $${P.cash}${BANK_BAL?` and $${BANK_BAL} in the bank`:''}.`,[[`Sleep here for $${fee}`,go,P.cash+BANK_BAL<fee],['Not now']]);return}
    else if(o.kind==='water'){fillWater(o);return}}}
