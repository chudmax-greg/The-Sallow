const cc=document.getElementById('cc'),optsEl=document.getElementById('opts'),pv=document.getElementById('pv'),pvx=pv.getContext('2d'),relook=document.getElementById('relook');
// first what shows on the man himself (characters/draw-player.js), then what only his portrait shows so far
const OPTS=[['Starting melee weapon','smelee','chips',START_MELEE,()=>!started],['Skin','skin','swIdx',SKINS],['Hair','hair','chips',HAIRS],['Hair color','hairC','sw',HAIRC],['Facial hair','facial','chips',FACIAL,L=>L.sex==='m'],['Headwear','head','chips',HEADS],['Headwear color','headC','sw',HEADC,L=>L.head!=='none'],['Shirt','shirt','wear',WEARC.shirt],['Trousers','trousers','wear',WEARC.trousers],['Boots','boots','wear',WEARC.boots],
  ['Portrait only for now','','head'],['Body','sex','chips',['m','f']],['Build','build','chips',BUILDS],['Age','age','chips',AGES],['Face','face','chips',FACES,null,(v,L)=>(L.sex==='f'?FACES_F:FACES_M).includes(v)],['Eye color','eyes','sw',EYESC],['Face marks (pick any)','marks','multi',MARKS],['Eyewear','eyewear','chips',EYEWEAR],
  ['Top','top','chips',TOPS,null,(v,L)=>v!=='dress'||L.sex==='f'],['Top color','topC','sw',CLOTHC],
  ['Gloves','gloves','chips',GLOVES],['Scarf','scarf','swNone',SCARFC],['Bandolier','bandolier','bool',['no','yes']],['Gear (pick any)','gear','multi',GEAR]];
function renderOpts(){optsEl.innerHTML=OPTS.filter(o=>!o[4]||o[4](LOOK)).map(([lab,key,kind,vals,_,ok])=>{let h='';if(kind==='head')return `<p class="optsec">${lab}</p>`;
  if(kind==='chips')h=vals.filter(v=>!ok||ok(v,LOOK)).map(v=>`<button class="chip" data-k="${key}" data-v="${v}" aria-pressed="${(LOOK[key]||vals[0])===v}">${LABEL[v]||v}</button>`).join('');
  else if(kind==='multi')h=vals.map(v=>`<button class="chip" data-k="${key}" data-v="${v}" data-m="1" aria-pressed="${(LOOK[key]||[]).includes(v)}">${LABEL[v]||v}</button>`).join('');
  else if(kind==='bool')h=vals.map(v=>`<button class="chip" data-k="${key}" data-v="${v}" data-b="1" aria-pressed="${!!LOOK[key]===(v==='yes')}">${LABEL[v]||v}</button>`).join('');
  else if(kind==='wear')h=vals.map(([id,nm,c])=>`<button class="sw" data-w="${key}" data-v="${id}" style="background:${c}" title="${nm}" aria-label="${lab}: ${nm}" aria-pressed="${wearOf(LOOK,key)[0]===id}"></button>`).join('');
  else{if(kind==='swNone')h=`<button class="sw none" data-k="${key}" data-v="" aria-label="No ${lab.toLowerCase()}" aria-pressed="${LOOK[key]==null}"></button>`;
    h+=vals.map((v,i)=>{const val=kind==='swIdx'?i:v,on=LOOK[key]===val;return `<button class="sw" data-k="${key}" data-v="${val}"${kind==='swIdx'?' data-n="1"':''} style="background:${v}" aria-label="${lab} ${i+1}" aria-pressed="${on}"></button>`}).join('')}
  const hint=(key==='smelee'||key==='sside')&&WDESC[LOOK[key]]?`<p class="hint">${WDESC[LOOK[key]]}</p>`:'';
  return `<div class="row"><span>${lab}${kind==='wear'?`: <b>${wearOf(LOOK,key)[1]}</b>`:''}</span><div class="chips">${h}${hint}</div></div>`}).join('')}
function fixLook(){{const MAP={top:{hoodie:'cardigan'},head:{cap:'fedora'},bottom:{cargo:'breeches',shorts:'knickers'}};for(const k in MAP)if(MAP[k][LOOK[k]])LOOK[k]=MAP[k][LOOK[k]]}if(LOOK.sex!=='m')LOOK.facial='none';setFaceParts(LOOK);if(LOOK.top==='dress'&&LOOK.sex!=='f')LOOK.top='shirt';try{localStorage.setItem('fw_look_v1',JSON.stringify(LOOK))}catch(e){}clearPlayerSprites()}
// the shirt also shows at the collar of the portrait, so the two are kept the same
function setWear(k,id){LOOK.wear={...LOOK.wear,[k]:id};if(k==='shirt')LOOK.shirtC=wearOf(LOOK,'shirt')[2]}
optsEl.addEventListener('click',e=>{const w=e.target.closest('button[data-w]');if(w){setWear(w.dataset.w,w.dataset.v);fixLook();const st=optsEl.scrollTop;renderOpts();optsEl.scrollTop=st;pvHold=3;return}
  const b=e.target.closest('button[data-k]');if(!b)return;const k=b.dataset.k;let v=b.dataset.v;if(b.dataset.m){const m=new Set(LOOK[k]||[]);m.has(v)?m.delete(v):m.add(v);LOOK[k]=[...m]}else if(b.dataset.b)LOOK[k]=v==='yes';else{v=b.dataset.n?+v:(v===''?null:v);LOOK[k]=v}fixLook();const st=optsEl.scrollTop;renderOpts();optsEl.scrollTop=st;pvHold=3});
let pvDir=0,pvT=0,pvHold=0;
document.getElementById('tl').addEventListener('click',()=>{pvDir=(pvDir+1)%8;pvHold=4});document.getElementById('tr').addEventListener('click',()=>{pvDir=(pvDir+7)%8;pvHold=4});
document.getElementById('rnd').addEventListener('click',()=>{LOOK={...DEFAULT_LOOK,...randLook(false),smelee:pick(START_MELEE)};for(const k in WEARC)setWear(k,pick(WEARC[k])[0]);fixLook();renderOpts()});
const ppx=document.getElementById('pp').getContext('2d'),pinj=document.getElementById('pinj');
function drawPreview(dt){{const v=pinj.value/100;ppx.drawImage(PAINT.get(LOOK,{inj:v,grime:v*.6,band:v>.7?1:0}),0,0)}pvT+=dt;if(pvHold>0)pvHold-=dt;else if(pvT>1.6){pvT=0;pvDir=(pvDir+7)%8}
  pvx.setTransform(2,0,0,2,0,0);pvx.imageSmoothingEnabled=false;pvx.clearRect(0,0,64,86);const g=pvx.createRadialGradient(32,58,2,32,58,50);g.addColorStop(0,'#3a2a1a');g.addColorStop(1,'#0e0c0a');pvx.fillStyle=g;pvx.fillRect(0,0,64,86);
  pvx.fillStyle='rgba(0,0,0,.5)';pvx.fillRect(18,79,28,3);const held=started?(handsEmpty()?null:curW()):previewWeapons()[0];heroPreview(pvx,32,79,pvDir,held?held.id:'fists')}
function openCreator(){ov.hidden=true;mainMenu.hidden=true;mmPanelWrap.hidden=true;mapOpen=false;mapEl.hidden=true;mapBtn.hidden=true;cc.hidden=false;ccBack.hidden=started;document.getElementById('hcRow').hidden=started;renderOpts();optsEl.scrollTop=0;pvDir=0;pvHold=0}
goBtn.addEventListener('click',()=>{if(!started){newGame();return}resume()});
relook.addEventListener('click',openCreator);
document.getElementById('begin').addEventListener('click',()=>{cc.hidden=true;fixLook();if(!started){P.hardcore=!!document.getElementById('hardcore').checked;P.radioOff=[];atmoReset();SLOT=NEW_SLOT||freeSlot()||1;resetBanditSystem();W[0]=makeMelee(START_MELEE.includes(LOOK.smelee)?LOOK.smelee:'knife');W[1]=makeGun('bow');W[1].owned=false;P.arrows=0;P.rounds=0;P.shells=0;P.slot=0;clearPlayerSprites();started=true;initAudio();[
    `The north gate opens on the highway. Warwick has no well: the nearest one is just across that road. The east gate opens on the half of town nobody took back. Doors open with ${kn('interact')}.`,
    `Hold to wind up a heavy swing, tap for a quick one. The dead rear back before they strike: ${kn('dodge')} dodges, ${kn('shove')} shoves.`,
    `Ask people for news. Some of it is true. Rumors go on your map and in your journal: both are tabs in the menu (${kn('inv')}).`,
    `The county map is a tab in the menu (${kn('inv')}). Red squares are waystations: a bed, water and a chest. The further you go, the worse the dead and the better the loot.`,
    `Wounds hold your health down until you dress them (${kn('heal')}) and they have time to heal. The Health tab in the menu (${kn('inv')}) shows what is wrong with you.`,
    'The Warwick gates shut at nine at night and open at six. Gunshots bring the dead from a long way off.',
    'The chest in your cottage keeps spare goods safe. Anything you carry drops where you fall.',
    'Warwick takes a $4 weekly levy and 8% of county work for the watch and wall fund. Other settlements keep their own rules.',
    'You rent Pine Street Cottage from Prudence Calloway. You already owe $45 in rent, due on Day 4. Find her at the boarding house on South Street.',
    'Property tax, deeds and claims are handled at the town hall on Main Street. The registrar records deeds; the treasurer collects tax.'].forEach((t,i)=>msg(t,now+.4+i*6.5));saveGame()}resume()});
addEventListener('blur',()=>{if(running)pause()});
