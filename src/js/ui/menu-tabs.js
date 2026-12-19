// ---------- one menu on Tab: the backpack, health, journal, rumors, notes, what you owe and the county map, as tabs ----------
const MENU_TABS=[['pack','Backpack'],['health','Health'],['log','Journal'],['leads','Rumors'],['notes','Notes'],['owed','Owed'],['map','Map']];
const MENU={open:false,tab:'pack'},mtabsEl=document.getElementById('mtabs');
function menuShow(tab){
  if(tab==='map'&&(!started||P.dead))tab='pack';
  if(tab!=='map'&&mapOpen)closeMap();
  if(tab!=='pack'&&invOpen)toggleInv(false);
  if((tab==='pack'||tab==='map')&&JR.open)closeJournal();
  MENU.open=true;MENU.tab=tab;document.body.classList.add('menuMode');
  if(tab==='pack'){if(!invOpen)toggleInv(true)}
  else if(tab==='map'){if(!mapOpen){if(!running)running=true;openMap()}}
  else openJournal(tab);
  renderMenuTabs()}
function openMenu(tab){if(P.dead)return;if(CHEST)closeChest();if(TRADE)closeTrade();menuShow(tab||MENU.tab)}
function closeMenu(){MENU.open=false;document.body.classList.remove('menuMode');if(invOpen)toggleInv(false);if(JR.open)closeJournal();if(mapOpen)closeMap();mtabsEl.hidden=true}
function toggleMenu(){if(MENU.open)closeMenu();else openMenu()}
function menuStep(dir){const i=MENU_TABS.findIndex(t=>t[0]===MENU.tab),n=MENU_TABS.length;let j=i;for(let k=0;k<n;k++){j=(j+dir+n)%n;if(MENU_TABS[j][0]!=='map'||(started&&!P.dead))break}menuShow(MENU_TABS[j][0])}
function renderMenuTabs(){if(!MENU.open){mtabsEl.hidden=true;return}const open=P.leads.filter(l=>l.state==='open').length,lab={leads:`Rumors${open?` (${open})`:''}`,notes:`Notes (${P.notes.length}/${NOTES.length})`,owed:`Owed${dueLine()?' (!)':''}`};
  mtabsEl.innerHTML=`<kbd>${keyLabel(BIND.block)||'Q'}</kbd>`+MENU_TABS.map(([k,l])=>`<button data-m="${k}" class="${MENU.tab===k?'on':''}">${lab[k]||l}</button>`).join('')+`<kbd>${keyLabel(BIND.interact)||'E'}</kbd><span class="mlive">${MENU.tab==='map'?'Paused':'The world keeps moving'}</span><button data-m="x" class="ghost">Close <kbd>${kn('inv')}</kbd></button>`;mtabsEl.hidden=false}
mtabsEl.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(!b)return;if(b.dataset.m==='x')closeMenu();else menuShow(b.dataset.m)});
// another panel can close what the menu opened (a chest, a trader, dying): keep the tab row honest
setInterval(()=>{if(!MENU.open)return;if(CHEST||TRADE||P.dead||!(invOpen||JR.open||mapOpen)){MENU.open=false;document.body.classList.remove('menuMode');mtabsEl.hidden=true}},120);
