// ---------- one menu on Tab: pack, health, journal and map. The journal keeps its own sections ----------
const MENU_TABS=[['pack','Pack'],['health','Health'],['journal','Journal'],['map','Map']],JR_SECS=['log','leads','notes','known','owed'];
const MENU={open:false,tab:'pack'},mtabsEl=document.getElementById('mtabs');
function menuShow(tab){
  if(JR_SECS.includes(tab)){JR.tab=tab;tab='journal'}
  if(tab==='map'&&(!started||P.dead))tab='pack';
  if(tab!=='map'&&mapOpen)closeMap();
  if(tab!=='pack'&&invOpen)toggleInv(false);
  if((tab==='pack'||tab==='map')&&JR.open)closeJournal();
  tcClear();if(!MENU.open)tMsgT=now;MENU.open=true;MENU.tab=tab;document.body.classList.add('menuMode');
  if(tab==='pack'){if(!invOpen)toggleInv(true)}
  else if(tab==='map'){if(!mapOpen){if(!running)running=true;openMap()}}
  else openJournal();
  renderMenuTabs();tableTick()}
function openMenu(tab){if(P.dead)return;closeTables();menuShow(tab||MENU.tab)}
function closeMenu(){MENU.open=false;document.body.classList.remove('menuMode');if(invOpen)toggleInv(false);if(JR.open)closeJournal();if(mapOpen)closeMap();mtabsEl.hidden=true;tcClear()}
function toggleMenu(){if(MENU.open)closeMenu();else openMenu()}
function menuStep(dir){const i=MENU_TABS.findIndex(t=>t[0]===MENU.tab),n=MENU_TABS.length;let j=i;for(let k=0;k<n;k++){j=(j+dir+n)%n;if(MENU_TABS[j][0]!=='map'||(started&&!P.dead))break}menuShow(MENU_TABS[j][0])}
function renderMenuTabs(){if(!MENU.open){mtabsEl.hidden=true;return}const w=P.wounds.filter(w=>!w.on).length;
  mtabsEl.innerHTML=`<div class="tl">${MENU_TABS.map(([k,l])=>`<button data-m="${k}" class="${MENU.tab===k?'on':''}">${l}${k==='health'&&w?`<i>${w}</i>`:k==='journal'&&dueLine()?'<i>!</i>':''}</button>`).join('')}<kbd>${keyLabel(BIND.block)||'Q'}</kbd><kbd>${keyLabel(BIND.interact)||'E'}</kbd></div><span class="tbr tclock"></span>`;mtabsEl.hidden=false}
mtabsEl.addEventListener('click',e=>{const b=e.target.closest('button[data-m]');if(b)menuShow(b.dataset.m)});
// open the map with one place in the middle of it
function showOnMap(x,y){menuShow('map');mapView.zoom=2.6;mapView.cx=x/MW;mapView.cy=y/MH_W;clampMapView();renderMap()}
// another panel can close what the menu opened (a chest, a trader, dying): keep the tab row honest
let mtSig='';
setInterval(()=>{if(!MENU.open)return;if(CHEST||TRADE||P.dead||!(invOpen||JR.open||mapOpen)){MENU.open=false;document.body.classList.remove('menuMode');mtabsEl.hidden=true;return}const s=MENU.tab+P.wounds.filter(w=>!w.on).length+!!dueLine();if(s!==mtSig){mtSig=s;renderMenuTabs();tableTick()}},120);
