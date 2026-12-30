// ---------- panel (real time: the world keeps moving while you dig through your bag) ----------
const invEl=document.getElementById('inv'),ivg=document.getElementById('ivg'),ive=document.getElementById('ive'),ivc=document.getElementById('ivc');
function toggleInv(v){invOpen=v==null?!invOpen:v;invEl.hidden=!invOpen;tcClear();if(invOpen){invSel=null;invDirty=1;tMsgT=now;renderInv()}}
const slotAt=ref=>ref&&ref[0]==='e'?null:INV.slots[ref];
const setSlot=(ref,v)=>{INV.slots[ref]=v;invDirty=1};
// small likenesses of clothes, 26 x 26 like every other icon, dyed to what he has on
const CLOTHES={brim:[[8,6,10,9,0],[8,6,3,8,1],[16,7,2,7,2],[8,13,10,2,3],[2,16,22,2,0],[4,15,18,1,1],[4,18,18,1,2]],cap:[[6,8,14,8,0],[6,8,14,2,1],[17,10,3,6,2],[4,16,18,3,2],[6,16,12,1,1]],cloth:[[5,7,16,10,0],[5,7,16,2,1],[8,11,3,6,2],[14,10,3,7,2],[9,17,9,4,0],[11,21,5,2,2]],goggles:[[2,11,22,4,3],[4,8,8,9,0],[14,8,8,9,0],[6,10,4,5,1],[16,10,4,5,1]],
  shirt:[[8,4,10,18,0],[4,5,4,6,0],[18,5,4,6,0],[2,9,4,8,1],[20,9,4,8,2],[8,5,2,16,1],[16,6,2,16,2],[10,3,6,3,3],[9,3,2,3,1],[15,3,2,3,1],[12,6,2,16,2],[12,9,1,1,1],[12,13,1,1,1],[12,17,1,1,1]],trousers:[[7,3,12,3,3],[7,6,12,6,0],[6,11,6,12,0],[14,11,6,12,0],[7,6,2,16,1],[14,12,1,10,1],[10,12,2,11,2],[18,7,2,15,2],[12,6,1,5,2],[8,15,3,3,2]],
  tank:[[8,3,3,6,0],[15,3,3,6,0],[8,9,10,14,0],[8,9,2,14,1],[16,9,2,14,2],[11,9,4,2,3],[12,13,1,9,2]],sweater:[[8,4,10,18,0],[4,5,4,13,0],[18,5,4,13,0],[10,4,6,2,3],[8,20,10,2,2],[4,16,4,2,2],[18,16,4,2,2],[10,8,1,11,2],[13,8,1,11,2],[16,8,1,11,2],[8,6,1,14,1]],
  vest:[[7,5,5,17,0],[14,5,5,17,0],[7,3,3,3,0],[16,3,3,3,0],[7,5,1,17,1],[12,9,2,13,2],[13,10,1,12,3],[11,12,1,1,1],[11,15,1,1,1],[11,18,1,1,1],[15,16,3,1,2]],jacket:[[7,4,12,18,0],[3,5,4,14,0],[19,5,4,14,0],[8,4,3,6,1],[15,4,3,6,1],[11,4,4,4,3],[12,8,2,14,3],[3,17,4,2,2],[19,17,4,2,2],[8,15,3,3,2],[15,15,3,3,2]],
  coat:[[7,2,12,22,0],[3,3,4,13,0],[19,3,4,13,0],[8,2,3,6,1],[15,2,3,6,1],[11,2,4,3,3],[12,5,2,19,3],[3,14,4,2,2],[19,14,4,2,2],[7,13,12,1,2],[8,16,1,8,2],[17,16,1,8,2]],cloak:[[9,2,8,4,1],[7,5,12,5,0],[5,9,16,8,0],[4,16,18,7,0],[8,8,1,15,2],[12,7,2,16,3],[17,8,1,15,2],[11,5,4,2,1]],
  overalls:[[8,2,2,8,0],[16,2,2,8,0],[8,8,10,6,0],[7,13,12,4,0],[7,16,5,8,0],[14,16,5,8,0],[10,9,6,3,2],[8,8,10,1,1],[7,14,1,10,1],[12,18,2,6,3],[7,13,12,1,2]],dress:[[9,2,8,9,0],[6,3,3,6,0],[17,3,3,6,0],[9,10,8,2,3],[8,12,10,4,0],[7,15,12,4,0],[6,18,14,6,0],[11,2,4,2,3],[9,13,1,11,2],[13,13,1,11,2],[16,13,1,11,2]],
  boots:[[3,5,6,13,0],[3,18,9,4,0],[3,5,2,14,1],[8,6,1,12,2],[3,21,10,2,3],[6,9,2,1,1],[6,12,2,1,1],[6,15,2,1,1],[14,5,6,13,0],[14,18,9,4,0],[14,5,2,14,1],[19,6,1,12,2],[14,21,10,2,3],[17,9,2,1,1],[17,12,2,1,1],[17,15,2,1,1]]},CLOTHURL={};
function drawClothIcon(g,t,col){const pal=[hex2(col,8),hex2(col,38),hex2(col,-22),hex2(col,-52)];for(const [x,y,w,h] of CLOTHES[t]){g.fillStyle='#0b0908';g.fillRect(x-1,y-1,w+2,h+2)}for(const [x,y,w,h,k] of CLOTHES[t]){g.fillStyle=pal[k];g.fillRect(x,y,w,h)}}
function clothIcon(t,col){const id=t+col;if(CLOTHURL[id])return CLOTHURL[id];const c=document.createElement('canvas');c.width=c.height=26;drawClothIcon(c.getContext('2d'),t,col);return CLOTHURL[id]=c.toDataURL()}
// clothes are only looks (items/clothes.js): slot, name, picture, colour
function wornNow(){const w=k=>wearOf(LOOK,k),hd=LOOK.head||'none',kind={flatcap:'cap',beanie:'cap',hood:'cloth',bandana:'cloth',facewrap:'cloth',goggles:'goggles'}[hd]||'brim',nm=LABEL[hd]||hd;
  return[['Hat',hd==='none'?'No hat':nm.charAt(0).toUpperCase()+nm.slice(1),hd==='none'?null:kind,LOOK.headC||'#4c3b2c'],overOf(LOOK)?['Over',ITEMS[overItem(LOOK)].name,GARMENTS[overOf(LOOK)].icon,overHex(LOOK)]:['Over','Nothing over your shirt',null],['Shirt',ITEMS[baseItem(LOOK)].name,GARMENTS[baseOf(LOOK)].icon,baseHex(LOOK)],['Trousers',w('trousers')[1]+' trousers','trousers',w('trousers')[2]],['Boots',w('boots')[1]+' boots','boots',w('boots')[2]]]}
let gearSig='';
const gearNow=()=>JSON.stringify([W.map(w=>[w.owned,w.id,w.name,Math.round(w.cond||0),w.loaded,Math.round(w.dur||0)]),P.arrows,LOOK.head,LOOK.headC,LOOK.wear]);
function packTick(){const s=gearNow();if(s!==gearSig){invDirty=1;renderInv()}}
function drawIvFig(){const c=document.getElementById('ivFig'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,64,86);heroRecolor();const w=handsEmpty()?null:curW(),id=w&&HERO_ART[w.id]?w.id:'fists';if(!heroImg('heads')||!heroImg(id))return false;g.drawImage(heroCell(id,0,null,0,0,0,0),32-HERO_CFG.fx,79-HERO_CFG.fy);return true}
function renderInv(){if(!invOpen||!invDirty)return;invDirty=0;gearSig=gearNow();if(!drawIvFig())setTimeout(()=>{if(invOpen)drawIvFig()},250);
  ivc.textContent=`${packUsed()} of ${PACK_SIZE} slots`;
  ivg.innerHTML=INV.slots.map((s,i)=>s?thing('inv:'+i,s.k,s.dur,{n:s.n,ref:i,cls:'slot'}):`<button class="it slot nil" data-ref="${i}" tabindex="-1" aria-label="Empty slot"></button>`).join('');
  const slot=(x,y,w,ic,l,html,no)=>`<div class="gs${no?' no':''}" style="left:${x}px;top:${y}px;--w:${w}px;--i:${ic}px">${html}<span class="l">${l}</span></div>`;
  ive.innerHTML=wornNow().map((c,i)=>slot(32,22+i*96,68,52,c[0],`<button class="it" data-ct="wear:${i}" aria-label="${c[1]}">${c[2]?`<img alt="" src="${clothIcon(c[2],c[3])}">`:''}</button>`,!c[2])).join('')
    +W.map((w,i)=>{const own=w.owned&&w.id!=='fists',k=w.type==='bow'?'bow':w.type==='gun'?gunIdOf(w):w.id;return slot(292,26+i*156,100,78,['1. Melee','2. Long gun','3. Pistol'][i],own?thing('eq:'+i,k,w.type==='gun'?gunState(w):w.dur,{flat:1,cls:'eqs'}):`<button class="it eqs" data-ct="eq:${i}" aria-label="Empty"></button>`,!own)}).join('');tcRefresh()}
const packActs=s=>[...(s.k==='bandages'?[['Use','use']]:s.k==='water'?[['Drink','drink']]:EATS[s.k]?[['Eat','eat']]:SMOKE[s.k]?[['Smoke','smoke']]:ITEMS[s.k]&&ITEMS[s.k].furn?[['Place','place']]:s.k==='fever'?[['Take','powder']]:s.k==='oil'?[['Fill lantern','fill']]:s.k==='repairkit'?[['Fix weapon','fix']]:isW(s.k)||isG(s.k)?[['Equip','equip']]:isCloth(s.k)?[['Wear','wear']]:[]),['Drop','drop']];
const EQI={};function eqIcon(id){if(EQI[id])return EQI[id];const c=document.createElement('canvas');c.width=c.height=26;const old=WT;WT=c.getContext('2d');if(id==='bow')drawBow(9,15,-.78,0,false);else{const pi=GUNS[id]&&GUNS[id].pistol;wshape(id,pi?9:5,pi?16:21,-.78,pi?1:.64)}WT=old;return EQI[id]=c.toDataURL()}
function moveSlot(from,to){if(from===to)return;const a=slotAt(from),b=slotAt(to);if(!a)return;
  if(b&&b.k===a.k&&!isW(a.k)&&!isG(a.k)){const mx=stackMax(a.k),t=Math.min(a.n,mx-b.n);b.n+=t;a.n-=t;if(!a.n)setSlot(from,null)}else{setSlot(to,a);setSlot(from,b)}invDirty=1;renderInv()}
function equipFrom(ref){if(P.atk)return;const s=slotAt(ref);if(!s)return;if(isG(s.k)){const i=gunSlot(s.k),old=W[i];W[i]=makeAnyGun(s.k,s.dur);setSlot(ref,old.owned?{k:gunIdOf(old),n:1,dur:gunState(old)}:null);P.slot=i;clearPlayerSprites();sfx('loot');msg(`${W[i].name} ready.${old.owned?` The ${old.name.toLowerCase()} goes in your pack.`:''}`);return}if(!isW(s.k))return;const cm=MELEE[s.k];if(isFinite(cm.dur)&&(s.dur??cm.dur)<=0){msg(`The ${itemLabel(s).toLowerCase()} is broken. Repair it first.`);return}const old=W[0];W[0]=makeMelee(s.k,s.dur);setSlot(ref,old.id==='fists'?null:{k:old.id,n:1,dur:old.dur});P.slot=0;clearPlayerSprites();sfx('loot');msg(`${W[0].name} in hand.`)}
function packAct(act,ref){if(P.atk&&(act==='equip'||act==='unequip'))return;const s=slotAt(ref);tMsgT=now;
  if(act==='use')heal();
  else if(act==='drink')drinkWater();
  else if(act==='powder')usePack('fever');
  else if(act==='eat')eatFood(s&&s.k);
  else if(act==='place'&&s)placeFromPack(s.k);
  else if(act==='smoke'&&s){if(useNow(s.k))invRemove(s.k,1)}
  else if(act==='fill')fillLamp();
  else if(act==='fix')fixWeapon();
  else if(act==='equip')equipFrom(ref);
  else if(act==='wear')wearItem(ref);
  else if(act==='doff')takeOffCoat();
  else if(act==='drop'&&s){items.push({x:P.x+R(-8,8),y:P.y+R(8,14),kind:s.k,n:s.n,dur:s.dur});setSlot(ref,null);sfx('loot')}
  else if(act==='unequip'){const wi=+String(ref).slice(1),w=W[wi],i=INV.slots.indexOf(null);if(i<0)msg('No room in the pack.');else{if(wi===0){INV.slots[i]={k:w.id,n:1,dur:w.dur};W[0]=makeMelee('fists')}else{INV.slots[i]={k:gunIdOf(w),n:1,dur:gunState(w)};W[wi]=emptyGunSlot(wi);if(P.slot===wi)P.slot=0}clearPlayerSprites();sfx('loot')}}
  invDirty=1;renderInv();if(act==='drop'||act==='equip'||act==='unequip')tcClear()}
let dragFrom=null;
invEl.addEventListener('dragstart',e=>{const b=e.target.closest('.slot');if(!b||!INV.slots[+b.dataset.ref])return;tcClear();dragFrom=+b.dataset.ref;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','x')});
invEl.addEventListener('dragover',e=>{if(dragFrom!=null&&e.target.closest('.slot,.eqs'))e.preventDefault()});
invEl.addEventListener('drop',e=>{e.preventDefault();const b=e.target.closest('.slot,.eqs');if(!b||dragFrom==null)return;
  if(b.classList.contains('eqs'))equipFrom(dragFrom);else moveSlot(dragFrom,+b.dataset.ref);dragFrom=null;invDirty=1;renderInv()});
