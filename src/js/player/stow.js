// ---------- stowing: put the weapon away to move a little faster. Drawing it again takes a moment, longer the further away it's carried ----------
const STOW_CFG={speed:1.07,boot:.3,hip:.45,back:.8};
function carryOf(w){if(!w||w.id==='fists')return'hand';if(w.type==='melee')return w.slot==='boot'?'boot':w.slot==='belt'?'hip':'back';if(w.type==='gun')return w.pistol?'hip':'back';return'back'}
const drawTime=w=>{const c=carryOf(w);return c==='hand'?0:STOW_CFG[c]};
const handsEmpty=()=>!!(P.stowed||P.drawT>0);
function canStowNow(){return !P.dead&&!P.atk&&!P.charge&&!(P.action&&P.action.kind==='reload')&&!P.dodge&&!(P.draw>0)}
function toggleStow(){if(!canStowNow())return;if(P.stowed){drawWeapon(P.slot);return}if(P.drawT>0)return;const w=curW();if(!w||w.id==='fists')return;
  P.stowed=true;P.blocking=false;sfx('click',.4);refreshCombatState()}
function drawWeapon(n){const w=W[n];if(!w||!w.owned)return;P.slot=n;P.stowed=false;P.drawT=drawTime(w);sfx(w.type==='melee'&&w.cls==='sharp'?'clink':'click',.5);refreshCombatState()}
function stowTick(dt){if(P.drawT>0)P.drawT=Math.max(0,P.drawT-dt)}
