// ---------- input ----------
addEventListener('keydown',e=>{if(HC_OVER){location.reload();return}const code=kc(e.code);if(e.target&&e.target.tagName==='INPUT'&&e.target.inputMode==='numeric'&&code!=='Escape')return;if(mapOpen){if(e.repeat)return;if(code==='Escape'||code==='Tab'){e.preventDefault();closeMenu()}else if(code==='KeyQ'||code==='KeyE'){e.preventDefault();menuStep(code==='KeyE'?1:-1)}else if(code==='KeyM')toggleMute();else if(code==='Equal'||code==='NumpadAdd'){e.preventDefault();setMapZoom(mapView.zoom*1.4)}else if(code==='Minus'||code==='NumpadSubtract'){e.preventDefault();setMapZoom(mapView.zoom/1.4)}else if(code==='Digit0'){e.preventDefault();resetMapView()}else if(mapView.zoom>1&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(code)){e.preventDefault();const s=.09/mapView.zoom;if(code==='ArrowLeft')mapView.cx-=s;else if(code==='ArrowRight')mapView.cx+=s;else if(code==='ArrowUp')mapView.cy-=s;else mapView.cy+=s;clampMapView();renderMap()}return}
  if(!running){if(code==='Escape'){if(!savesEl.hidden){e.preventDefault();closeSaves()}else if(!mmPanelWrap.hidden){e.preventDefault();closeMenuPanel()}else if(started&&cc.hidden)resume()}else if(code==='KeyM'){toggleMute();syncMenuMusic();mmMuteBtn.textContent='Sound: '+(MUTED?'Off':'On')}return}
  if(ARR.on&&(code==='Escape'||code==='Arrange')){e.preventDefault();endArrange();return}if(ARR.on&&code==='KeyX'&&ARR.held){arrStore();return}
  if(code==='Arrange'&&!e.repeat){if(!shoveDoor())toggleArrange();return}
  if(MENU.open&&(code==='KeyQ'||code==='KeyE'||code==='Tab'||code==='Escape')){e.preventDefault();if(e.repeat)return;if(code==='KeyQ'||code==='KeyE')menuStep(code==='KeyE'?1:-1);else closeMenu();return}
  K[code]=true;if(['Space','ArrowUp','ArrowDown','Tab'].includes(code))e.preventDefault();
  if(e.repeat)return;
  if(POP){if(code==='KeyE'||code==='Enter'||e.code==='Enter')popPick(0);else if(code==='Escape'||code==='KeyX')popPick(POP.btns.length-1);return}
  if(OFFER){if(code==='KeyE')resolveOffer(true);else if(code==='KeyF')useOffer();else if(code==='KeyX')resolveOffer(false);else if(code==='Tab')toggleMenu();else if(code==='Escape')pause();return}
  if(DICE&&DICE.phase==='pick'&&code==='KeyE'){if(lastDice)rollDice(lastDice);return}
  if(CHEST&&(code==='Escape'||code==='KeyE'||code==='Tab')){closeChest();return}
  if(benchOpen&&/^Digit[1-8]$/.test(code)){craft(+code.slice(5)-1);return}
  if(benchOpen&&code==='Escape'){closeBench();return}
  if(typeof CIVIC!=='undefined'&&CIVIC&&(code==='Escape'||code==='KeyE')){closeCivic();return}
  if(TRADE&&TRADE.mode==='talk'&&/^Digit[1-9]$/.test(code)){tkPick(+code.slice(5)-1);return}
  if(TRADE&&(code==='Escape'||code==='KeyE')){closeTrade();return}
  if(BOUNTY.open&&(code==='Escape'||code==='KeyE')){closeBounty();return}
  if(code==='F2'){e.preventDefault();toggleCheat();return}
  if(code==='KeyM'){toggleMute();return}
  if(code==='Backquote'){STATS.show=!STATS.show;devEl.hidden=!STATS.show;devT=0;return}
  if(DICE&&DICE.phase==='pick'&&(code==='Digit1'||code==='Digit2'||code==='Digit3')){rollDice(+code.slice(5));return}
  if(WATCH.event&&(code==='Digit1'||code==='Digit2'||code==='Digit3')){wchPick(+code.slice(5)-1);return}
  if(code==='Escape'){if(invOpen)toggleInv(false);else pause()}
  else if(code==='Tab')toggleMenu();
  else if(code==='KeyX'&&OFFER)resolveOffer(false);
  else if(code==='KeyL')toggleLamp();
  else if(code==='KeyV')toggleCrouch();
  else if(code==='Space')tryDodge();else if(code==='KeyF')tryShove();
  else if(code==='KeyE')interact();else if(code==='KeyR')reload();else if(code==='KeyH')heal();else if(code==='KeyG')throwBrick();else if(code==='KeyZ')toggleStow();
  else if(code.startsWith('Digit')){const n=+code.slice(5)-1;if(W[n]&&W[n].owned&&!(P.action&&P.action.kind==='reload')&&!P.atk){if(P.stowed)drawWeapon(n);else P.slot=n}}});
addEventListener('keyup',e=>{K[kc(e.code)]=false});
cv.addEventListener('mousemove',e=>{mouse.sx=e.clientX;mouse.sy=e.clientY});
cv.addEventListener('mousedown',e=>{if(HC_OVER){location.reload();return}if(ARR.on&&running){arrClick(e.button);return}if(e.button===0){mouse.down=true;mouse.fresh=true}else if(e.button===2)mouse.aim=true});   // right button: hold to aim (bricks are on their own key)
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;else if(e.button===2)mouse.aim=false});
cv.addEventListener('contextmenu',e=>e.preventDefault());
// Ctrl and the wheel, or - and =, move the view in and out. Not let through, or the browser would scale the whole page as well
addEventListener('wheel',e=>{if(!e.ctrlKey)return;e.preventDefault();if(started&&!mapOpen)zoomBy(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0012))},{passive:false});
addEventListener('keydown',e=>{if(e.ctrlKey&&(e.code==='Equal'||e.code==='Minus'||e.code==='Digit0'))e.preventDefault()});
cv.addEventListener('wheel',e=>{if(e.ctrlKey||!running||(P.action&&P.action.kind==='reload')||P.atk)return;const dir=e.deltaY>0?1:-1;for(let k=1;k<=3;k++){const n=(P.slot+dir*k+30)%3;if(W[n].owned){if(P.stowed)drawWeapon(n);else P.slot=n;break}}},{passive:true});
function pause(){if(MENU.open)closeMenu();tcClear();running=false;P.charge=null;mapBtn.hidden=true;if(invOpen)toggleInv(false);diceEl.style.visibility='hidden';for(const k in K)K[k]=false;mouse.down=false;document.getElementById('ttl').textContent='Paused';
  document.getElementById('lede').textContent=`Day ${day}. Carrying ${P.scrap} scrap, ${stash}/${GOAL} in the stash.`;goBtn.textContent='Resume';contBtn.hidden=true;saveBtn.hidden=false;saveAsBtn.hidden=false;menuBtn.hidden=false;noteEl.textContent='';ov.hidden=false;pauseTo('save');tableTick()}
function resume(){ov.hidden=true;closeSaves();mainMenu.hidden=true;mmPanelWrap.hidden=true;stopMenuMusic();mapOpen=false;mapEl.hidden=true;mapBtn.hidden=!started;running=true;diceEl.style.visibility='';if(AC&&AC.state==='suspended')AC.resume()}
