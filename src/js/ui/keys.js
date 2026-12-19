// ---------- keys: the game thinks in fixed codes (right column); the player can put each action on any key ----------
const ACTIONS=[['up','Move up','KeyW','KeyW'],['left','Move left','KeyA','KeyA'],['down','Move down','KeyS','KeyS'],['right','Move right','KeyD','KeyD'],
  ['sprint','Sprint (makes noise)','ShiftLeft','ShiftLeft'],['crouch','Crouch: slow and quiet. Shows the eye: how much you stand out','KeyV','KeyC'],['dodge','Dodge (costs stamina, can\'t be hit mid-hop)','Space','Space'],['shove','Shove, and break free of a grab. Also Use, when you find something','KeyF','KeyF'],['block','Hold to block hits from the front','KeyQ','KeyQ'],
  ['block','Block (hold, with a melee weapon out)','KeyQ','KeyQ'],['stow','Put your weapon away, or draw it (faster on foot)','KeyZ','KeyZ'],
  ['reload','Reload, or clear a jam','KeyR','KeyR'],['throw','Throw a brick (or right-click)','KeyG','KeyG'],['interact','Talk, search, open, take','KeyE','KeyE'],['leave','Leave what you found','KeyX','KeyX'],
  ['heal','Use a bandage','KeyH','KeyH'],['lamp','Lantern on or off','KeyL','KeyL'],['arrange','Arrange furniture (in your own home)','Arrange','KeyB'],['inv','Menu: backpack, health, journal, map (Q / E switch tabs)','Tab','Tab'],
  ['mute','Sound on or off','KeyM','F4']];
const KEYS_AT='sallow_keys_v2',BIND={};let LISTEN=null;
function defaultKeys(){for(const a of ACTIONS)BIND[a[0]]=a[3]}
defaultKeys();try{const s=JSON.parse(localStorage.getItem(KEYS_AT)||'{}');for(const a of ACTIONS)if(typeof s[a[0]]==='string')BIND[a[0]]=s[a[0]]}catch(e){}
const FIXED_KEY=c=>c==='Escape'||c==='F2'||c==='Backquote'||/^Digit|^Numpad|^Arrow/.test(c)||c==='Equal'||c==='Minus';
// what the player pressed, turned into the code the game uses for that action
function kc(code){if(code==='ShiftRight'&&BIND.sprint==='ShiftLeft')code='ShiftLeft';for(const a of ACTIONS)if(BIND[a[0]]===code)return a[2];return FIXED_KEY(code)?code:''}
function keyLabel(c){return c.replace(/^Key|^Digit/,'').replace('ShiftLeft','Shift').replace('ShiftRight','Right Shift').replace('ControlLeft','Ctrl').replace('ControlRight','Right Ctrl').replace('AltLeft','Alt').replace('BracketLeft','[').replace('BracketRight',']').replace('Semicolon',';').replace('Comma',',').replace('Period','.').replace('Slash','/').replace('Quote',"'")}
const kn=id=>keyLabel(BIND[id]||'');
function renderKeys(){for(const k of document.querySelectorAll('[data-kn]'))k.textContent=kn(k.dataset.kn);
  for(const el of document.querySelectorAll('.keyList'))el.innerHTML=ACTIONS.map(a=>`<dt><button data-rb="${a[0]}" class="${LISTEN===a[0]?'on':''}">${LISTEN===a[0]?'Press a key':kn(a[0])}</button></dt><dd>${a[1]}</dd>`).join('')+'<dt>Mouse</dt><dd>Aim, click to attack</dd><dt>1 2 3</dt><dd>Switch weapon (or mouse wheel)</dd><dt>Esc</dt><dd>Pause, or close what is open</dd><dt>F2</dt><dd>Cheat panel, for testing</dd><dt><button data-rb="reset">Reset</button></dt><dd>Put every key back to how it came</dd>'}
function bindKey(id,code){const other=ACTIONS.find(a=>a[0]!==id&&BIND[a[0]]===code);if(other)BIND[other[0]]=BIND[id];BIND[id]=code;try{localStorage.setItem(KEYS_AT,JSON.stringify(BIND))}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-rb]');if(!b)return;if(b.dataset.rb==='reset'){LISTEN=null;defaultKeys();try{localStorage.removeItem(KEYS_AT)}catch(e){}}else LISTEN=LISTEN===b.dataset.rb?null:b.dataset.rb;b.blur();renderKeys()});
addEventListener('keydown',e=>{if(!LISTEN)return;e.preventDefault();e.stopImmediatePropagation();if(e.code!=='Escape'&&!FIXED_KEY(e.code)&&e.code)bindKey(LISTEN,e.code);LISTEN=null;renderKeys()},true);
renderKeys();
