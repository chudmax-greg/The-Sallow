// ---------- panel (real time: the world keeps moving while you dig through your bag) ----------
const invEl=document.getElementById('inv'),ivg=document.getElementById('ivg'),ive=document.getElementById('ive'),ivd=document.getElementById('ivd'),ivc=document.getElementById('ivc');
function toggleInv(v){invOpen=v==null?!invOpen:v;invEl.hidden=!invOpen;if(invOpen){invSel=null;invDirty=1;renderInv()}}
const slotAt=ref=>ref&&ref[0]==='e'?null:INV.slots[ref];
const setSlot=(ref,v)=>{INV.slots[ref]=v;invDirty=1};
function slotHTML(s,ref){const icon=s?`<img src="${itemIcon(s.k).toDataURL()}" alt="">`:'';const n=s&&!isW(s.k)&&!isG(s.k)&&s.n>1?`<b>${s.n}</b>`:'';
  const md=s&&isW(s.k)&&isFinite(MELEE[s.k].dur)?MELEE[s.k].dur:0;const dval=md?clamp((s.dur??md)/md,0,1):0;const brk=!!md&&(s.dur??md)<=0;
  const dur=md?`<i style="width:${Math.round(100*dval)}%"></i>`:'';
  const worn=s&&((!!md&&(brk||(s.dur??md)<md*DURABILITY_CFG.wornAt))||(isG(s.k)&&((s.dur&&s.dur.cond)??100)<45));
  const wr=worn?`<em style="position:absolute;left:1px;bottom:1px;font-style:normal;background:#7a1d12;color:#ffd0c0;font-size:8px;line-height:1;padding:1px 2px;border-radius:2px">${brk?'B':'W'}</em>`:'';
  return `<button class="slot${invSel===ref?' sel':''}" data-ref="${ref}" draggable="${!!s}" aria-label="${s?itemLabel(s)+(s.n>1?' x'+s.n:'')+(brk?' broken':''):'Empty slot'}">${icon}${n}${dur}${wr}</button>`}
function renderInv(){if(!invOpen||!invDirty)return;invDirty=0;
  ivc.textContent=`${packUsed()}/${PACK_SIZE}`;
  ivg.innerHTML=INV.slots.map((s,i)=>slotHTML(s,i)).join('');
  ive.innerHTML=W.map((w,i)=>{if(!w.owned)return'';const id=w.type==='bow'?'bow':w.id;const ic=w.type==='melee'?(w.id==='fists'?'':`<img src="${itemIcon(w.id).toDataURL()}" alt="">`):`<img src="${eqIcon(id)}" alt="">`;
    const st=w.type==='gun'?`${w.loaded}/${w.mag} · ${Math.round(w.cond)}%`:w.type==='bow'?`${P.arrows} arrows`:isFinite(w.maxDur)&&isFinite(w.dur)?`${meleeBroken(w)?'Broken':Math.round(100*meleeDurFrac(w))+'% condition'}`:'';
    return `<button class="eq${invSel==='e'+i?' sel':''}" data-ref="e${i}"><span class="eqi">${ic}</span><span><b>${i+1}. ${w.name}</b><small>${st}${meleeBroken(w)?' · '+BROKEN_TAG:weaponWorn(w)?' · '+WORN_TAG:''}</small></span></button>`}).join('');
  const s=invSel==null?null:invSel[0]==='e'?null:slotAt(invSel);
  if(invSel&&invSel[0]==='e'){const w=W[+invSel[1]],condTxt=w.type==='melee'&&isFinite(w.maxDur)&&w.type!=='bow'?`<br>Condition ${Math.round(100*meleeDurFrac(w))}%.${meleeBroken(w)?' <b style="color:#e0603c">Broken — repair before use.</b>':wornMelee(w)?' Worn — hits softer and costs more stamina.':''}`:'';ivd.innerHTML=`<p class="ivt">${w.name}</p><p>${w.type==='melee'?(w.id==='fists'?'Nothing in your hands.':(w.cls==='sharp'?'Sharp. ':'Blunt. ')+'Equipped weapons stay with you if you go down.'):'Equipped. Stays with you if you go down.'+(w.mods?'<br>'+modsHTML(w.mods):'')}${condTxt}</p><div class="ivb">${(w.type==='melee'&&w.id!=='fists')||w.type==='gun'||w.type==='bow'?'<button data-act="unequip">Put in pack</button>':''}</div>`}
  else if(s){const def=isW(s.k)||isG(s.k)?null:ITEMS[s.k],gs=s.dur||{},pm=isW(s.k)&&isFinite(MELEE[s.k].dur)?MELEE[s.k].dur:0,pd=pm?(s.dur??pm):0;ivd.innerHTML=`<p class="ivt">${itemLabel(s)}${s.n>1?' ×'+s.n:''}</p><p>${def?def.desc:isG(s.k)?(WDESC[s.k]||'')+(s.k==='bow'?'':` Condition ${Math.round(gs.cond??0)}% · ${gs.loaded??0} loaded${gs.jammed?' · jammed':''}.<br>${modsHTML(gs.mods)}`):(MELEE[s.k].cls==='sharp'?'Sharp melee weapon.':'Blunt melee weapon.')+(pm?` Condition ${Math.round(100*clamp(pd/pm,0,1))}%.${pd<=0?' <b style="color:#e0603c">Broken — repair before use.</b>':(s.dur??pm)<pm*DURABILITY_CFG.wornAt&&!MELEE[s.k].improvised?' Worn.':''}`:'')}</p>
    <div class="ivb">${s.k==='bandages'?'<button data-act="use">Use</button>':''}${s.k==='water'?'<button data-act="drink">Drink</button>':''}${EATS[s.k]?'<button data-act="eat">Eat</button>':''}${SMOKE[s.k]?'<button data-act="smoke">Smoke</button>':''}${ITEMS[s.k]&&ITEMS[s.k].furn?'<button data-act="place">Place</button>':''}${s.k==='fever'?'<button data-act="powder">Take it</button>':''}${s.k==='oil'?'<button data-act="fill">Fill lantern</button>':''}${s.k==='repairkit'?'<button data-act="fix">Fix weapon</button>':''}${isW(s.k)||isG(s.k)?'<button data-act="equip">Equip</button>':''}<button data-act="drop" class="ghost">Drop</button></div>`}
  else ivd.innerHTML=`<p class="ivhint">Click an item for options, or drag it between slots. Everything in the pack drops where you fall. Only your equipped weapons come home with you.</p>`}
const EQI={};function eqIcon(id){if(EQI[id])return EQI[id];const c=document.createElement('canvas');c.width=c.height=26;const old=WT;WT=c.getContext('2d');if(id==='bow')drawBow(9,15,-.78,0,false);else{const pi=GUNS[id]&&GUNS[id].pistol;wshape(id,pi?9:5,pi?16:21,-.78,pi?1:.64)}WT=old;return EQI[id]=c.toDataURL()}
function moveSlot(from,to){if(from===to)return;const a=slotAt(from),b=slotAt(to);if(!a)return;
  if(b&&b.k===a.k&&!isW(a.k)&&!isG(a.k)){const mx=stackMax(a.k),t=Math.min(a.n,mx-b.n);b.n+=t;a.n-=t;if(!a.n)setSlot(from,null)}else{setSlot(to,a);setSlot(from,b)}invSel=to;invDirty=1;renderInv()}
function equipFrom(ref){if(P.atk)return;const s=slotAt(ref);if(!s)return;if(isG(s.k)){const i=gunSlot(s.k),old=W[i];W[i]=makeAnyGun(s.k,s.dur);setSlot(ref,old.owned?{k:gunIdOf(old),n:1,dur:gunState(old)}:null);P.slot=i;clearPlayerSprites();sfx('loot');msg(`${W[i].name} ready.${old.owned?` The ${old.name.toLowerCase()} goes in your pack.`:''}`);return}if(!isW(s.k))return;const cm=MELEE[s.k];if(isFinite(cm.dur)&&(s.dur??cm.dur)<=0){msg(`The ${itemLabel(s).toLowerCase()} is broken. Repair it first.`);return}const old=W[0];W[0]=makeMelee(s.k,s.dur);setSlot(ref,old.id==='fists'?null:{k:old.id,n:1,dur:old.dur});P.slot=0;clearPlayerSprites();sfx('loot');msg(`${W[0].name} in hand.`)}
invEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.id==='ivx'){toggleInv(false);return}
  const act=b.dataset.act;if(act){if(P.atk&&(act==='equip'||act==='unequip'))return;const ref=invSel,s=slotAt(ref);
    if(act==='use'){heal()}
    else if(act==='drink'){drinkWater()}
    else if(act==='powder'){usePack('fever')}
    else if(act==='eat'){eatFood(s&&s.k)}
    else if(act==='place'&&s){placeFromPack(s.k)}
    else if(act==='smoke'&&s){if(useNow(s.k)){invRemove(s.k,1)}}
    else if(act==='fill'){fillLamp()}
    else if(act==='fix'){fixWeapon()}
    else if(act==='equip')equipFrom(ref);
    else if(act==='drop'&&s){items.push({x:P.x+R(-8,8),y:P.y+R(8,14),kind:s.k,n:s.n,dur:s.dur});setSlot(ref,null);invSel=null;sfx('loot')}
    else if(act==='unequip'){const wi=invSel&&invSel[0]==='e'?+invSel[1]:0,w=W[wi];const i=INV.slots.indexOf(null);if(i<0)msg('No room in the pack.');else if(wi===0){INV.slots[i]={k:w.id,n:1,dur:w.dur};W[0]=makeMelee('fists');clearPlayerSprites();invSel=i}else{INV.slots[i]={k:gunIdOf(w),n:1,dur:gunState(w)};W[wi]=emptyGunSlot(wi);if(P.slot===wi)P.slot=0;clearPlayerSprites();invSel=i}}
    invDirty=1;renderInv();return}
  const ref=b.dataset.ref;if(ref==null)return;const r=ref[0]==='e'?ref:+ref;invSel=invSel===r?null:r;invDirty=1;renderInv()});
invEl.addEventListener('dblclick',e=>{const b=e.target.closest('.slot');if(!b)return;const ref=+b.dataset.ref,s=slotAt(ref);if(!s)return;if(isW(s.k))equipFrom(ref);else if(s.k==='bandages')heal();else if(s.k==='water'||s.k==='fever')usePack(s.k);else if(EATS[s.k])eatFood(s.k);else if(SMOKE[s.k]&&useNow(s.k))invRemove(s.k,1);invDirty=1;renderInv()});
let dragFrom=null;
invEl.addEventListener('dragstart',e=>{const b=e.target.closest('.slot');if(!b)return;dragFrom=+b.dataset.ref;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','x')});
invEl.addEventListener('dragover',e=>{if(dragFrom!=null&&e.target.closest('.slot,.eq'))e.preventDefault()});
invEl.addEventListener('drop',e=>{e.preventDefault();const b=e.target.closest('.slot,.eq');if(!b||dragFrom==null)return;const to=b.dataset.ref;
  if(to[0]==='e'){if(to==='e0')equipFrom(dragFrom)}else moveSlot(dragFrom,+to);dragFrom=null;invDirty=1;renderInv()});

