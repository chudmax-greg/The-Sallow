// ---------- storage chest: one in each home you can live in and one at every waystation. What is inside stays put when you die ----------
const CHEST_SIZE=36,CHEST_HOMES=['pine_cottage','old_finch_cottage','mercer_cottage'],CHESTS={};
const chestEl=document.getElementById('chest');let CHEST=null;
const chestSlots=id=>CHESTS[id]||(CHESTS[id]=Array(CHEST_SIZE).fill(null));
const chestCount=id=>CHESTS[id]?CHESTS[id].filter(Boolean).length:0;
// 'full' while the home is yours to use; 'take' if you lost it but left things behind; null when there is no chest for you here
function chestUse(id){if(id.startsWith('way:'))return'full';const p=propById(id);if(!p)return null;if(p.playerOwned||(id==='pine_cottage'&&RENT.active&&!RENT.evicted))return'full';return chestCount(id)?'take':null}
function loadChests(c){for(const k in CHESTS)delete CHESTS[k];for(const id of CHEST_HOMES)if(c&&Array.isArray(c[id]))CHESTS[id]=Array.from({length:CHEST_SIZE},(_,i)=>c[id][i]?JSON.parse(JSON.stringify(c[id][i])):null)}
// the chest stands against the back wall, on the free floor farthest from the bed and the other furniture
const chestHome=id=>id.startsWith('way:')?WAYS.find(w=>'way:'+w.name===id).b:propBuilding(id);
for(const w of WAYS)if(w.b)CHEST_HOMES.push('way:'+w.name);
function placeChests(){for(const id of CHEST_HOMES){const b=chestHome(id);if(!b)continue;let best=null,bs=-1e9;
  for(const [x,y] of inner(b)){let near=9;for(const s of stations)near=Math.min(near,Math.hypot(s.x/TS-.5-x,s.y/TS-.5-y));for(const d of decos)near=Math.min(near,Math.hypot(d.tx-x,d.ty-y));
    if(near<1.9)continue;const sc=near-Math.abs(y-(b.y+2))*1.5;if(sc>bs){bs=sc;best=[x,y]}}
  if(best)stations.push({x:best[0]*TS+16,y:best[1]*TS+16,kind:'chest',home:id,label:'Open your storage chest'})}}
placeChests();
// puts as much of a stack as fits into a row of slots and returns what is left over
function stackInto(slots,s,n){const uniq=isW(s.k)||isG(s.k);if(uniq){const i=slots.indexOf(null);if(i<0)return 1;slots[i]=s;return 0}
  const mx=stackMax(s.k);for(const t of slots)if(t&&t.k===s.k&&t.n<mx){const m=Math.min(n,mx-t.n);t.n+=m;n-=m;if(!n)return 0}
  while(n>0){const i=slots.indexOf(null);if(i<0)break;const m=Math.min(n,mx);slots[i]={k:s.k,n:m};n-=m}return n}
function shift(from,to,i,one){const s=from[i];if(!s)return false;const n=one?1:s.n||1,left=stackInto(to,s,n),got=n-left;if(got<1)return false;
  if(isW(s.k)||isG(s.k))from[i]=null;else{s.n-=got;if(s.n<=0)from[i]=null}return true}
function openChest(s){if(invOpen)toggleInv(false);if(TRADE)closeTrade();CHEST=s;CHEST.note='';chestEl.hidden=false;sfx('door',.5);renderChest()}
function closeChest(){if(!CHEST)return;CHEST=null;chestEl.hidden=true}
function renderChest(){if(!CHEST)return;const id=CHEST.home,use=chestUse(id),$=i=>document.getElementById(i),c=chestSlots(id);
  $('chN').textContent=`${chestCount(id)}/${CHEST_SIZE}`;$('chLine').textContent=use==='full'?'What you leave here is safe, even if you die.':'This place isn\'t yours any more. You can take your things, but not leave more.';
  const cells=(a,t)=>a.map((s,i)=>slotHTML(s,t+i).replace('draggable="true"','draggable="false"')).join('');
  $('chIn').innerHTML=cells(c,'c');$('chPack').innerHTML=cells(INV.slots,'p');$('chPut').disabled=use!=='full';
  $('chMsg').textContent=CHEST.note||'Click moves a stack. Right-click moves one. E or Esc to close.'}
function chestMove(ref,one){if(!CHEST)return;const id=CHEST.home,c=chestSlots(id),i=+ref.slice(1),put=ref[0]==='p',from=put?INV.slots:c,s=from[i];if(!s)return;
  if(put&&chestUse(id)!=='full'){CHEST.note='You can\'t leave anything here.';renderChest();return}
  const nm=itemLabel(s);CHEST.note=shift(from,put?c:INV.slots,i,one)?`${nm} ${put?'goes in the chest':'goes in your pack'}.`:put?'The chest is full.':'Your pack is full.';invDirty=1;sfx('loot',.6);if(chestUse(id))renderChest();else closeChest()}
function chestAll(put){if(!CHEST)return;const id=CHEST.home,c=chestSlots(id),from=put?INV.slots:c,to=put?c:INV.slots;if(put&&chestUse(id)!=='full')return;let left=0;
  for(let i=0;i<from.length;i++)if(from[i]){while(from[i]&&shift(from,to,i));if(from[i])left++}
  CHEST.note=left?(put?'The chest is full. Some of it stayed in your pack.':'Your pack is full. The rest is still in the chest.'):put?'Everything goes in the chest.':'You take it all.';invDirty=1;sfx('loot',.7);if(chestUse(id))renderChest();else closeChest()}
chestEl.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.all)chestAll(b.dataset.all==='put');else if(b.dataset.ref)chestMove(b.dataset.ref,false)});
chestEl.addEventListener('contextmenu',e=>{e.preventDefault();const b=e.target.closest('button');if(b&&b.dataset.ref)chestMove(b.dataset.ref,true)});
chestEl.addEventListener('mouseover',e=>{const b=e.target.closest('.slot');if(!b||!CHEST)return;const a=b.dataset.ref[0]==='p'?INV.slots:chestSlots(CHEST.home),s=a[+b.dataset.ref.slice(1)];if(s)document.getElementById('chMsg').textContent=itemLabel(s)+(s.n>1?` ×${s.n}`:'')});
