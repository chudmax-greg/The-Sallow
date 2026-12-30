// ---------- clothes: what he wears, what he can start in, and what Verity Lowell sells ----------
// Looks only. Nothing here protects him or keeps him warm.
// Two layers. base: next to him (LOOK.wear.base, baseC). over: on top of it (LOOK.wear.over, overC). A plain shirt takes its colour from LOOK.wear.shirt, like the swatches on the creator.
// Every garment in every colour is an ordinary item, c_<garment>_<colour>, so packs, chests, shops and saves need nothing special.
// p: about what Verity asks for it on an ordinary day. start: he may begin in it. outdoor: dearer in the rain. The drawing of each is in dress-people.js, the portrait's in portraits.js
const GARMENTS={
  suspenders:{n:'Shirt and braces',lay:'base',p:8,start:1,icon:'shirt'},shirt:{n:'Work shirt',lay:'base',p:7,start:1,icon:'shirt'},tank:{n:'Undershirt',lay:'base',p:6,start:1,icon:'tank'},
  sweater:{n:'Sweater',lay:'base',p:10,start:1,icon:'sweater',c:[['gray','Gray','#7d7b74'],['navy','Navy','#3d4656'],['oat','Oatmeal','#a08c68'],['moss','Moss green','#56603f']]},
  overalls:{n:'Overalls',lay:'base',p:10,start:1,icon:'overalls',c:[['denim','Denim','#4a5668'],['duck','Brown duck','#6e5638'],['slate','Slate','#55585a']]},
  dress:{n:'Dress',lay:'base',p:10,start:1,fem:1,icon:'dress',c:[['blue','Faded blue','#5d6b7c'],['brown','Brown','#6e5440'],['wine','Wine','#6a3a3a'],['green','Bottle green','#4f5b48']]},
  vest:{n:'Vest',lay:'over',p:9,start:1,icon:'vest',c:[['brown','Brown','#5c4431'],['charcoal','Charcoal','#4a4846'],['green','Dark green','#48523f']]},
  cardigan:{n:'Cardigan',lay:'over',p:10,start:1,icon:'jacket',c:[['rust','Rust','#7a4a34'],['gray','Gray','#6f6d68'],['blue','Faded blue','#4e5c6e']]},
  jacket:{n:'Work jacket',lay:'over',p:18,icon:'jacket',c:[['denim','Denim','#465268'],['tan','Tan canvas','#84694a'],['brown','Brown wool','#5a4534']]},
  poncho:{n:'Poncho',lay:'over',p:20,outdoor:1,icon:'cloak',c:[['earth','Earth brown','#755a3c'],['gray','Gray','#66645e']]},
  scrap:{n:'Scrap leather coat',lay:'over',p:25,icon:'jacket',c:[['brown','Brown','#64482f'],['black','Black','#3e3835']]},
  cloak:{n:'Cloak',lay:'over',p:28,outdoor:1,icon:'cloak',c:[['black','Black','#3a3738'],['green','Dark green','#434e3b']]},
  duster:{n:'Duster',lay:'over',p:35,outdoor:1,icon:'coat',c:[['brown','Brown','#6a4a30'],['tan','Tan','#8c7350'],['black','Black','#3c3632']]},
  greatcoat:{n:'Greatcoat',lay:'over',p:45,outdoor:1,icon:'coat',c:[['drab','Army drab','#5e5a3e'],['gray','Gray wool','#585b5e'],['navy','Navy','#363e4c']]}};
const CLOTH_CFG={wave:.2,waveDays:4,wet:.12,plain:3,coats:[2,3],gone:.22,most:9,resell:.5,mark:1.39};
const isCloth=k=>typeof k==='string'&&k.startsWith('c_')&&!!ITEMS[k],clothOf=k=>{const [,g,c]=k.split('_');return{g,c,G:GARMENTS[g]}};
const coloursOf=g=>GARMENTS[g].c||WEARC.shirt,colourOf=(g,c)=>coloursOf(g).find(o=>o[0]===c)||coloursOf(g)[0];
for(const g in GARMENTS)for(const [c,nm] of coloursOf(g)){const G_=GARMENTS[g],k=`c_${g}_${c}`;ITEMS[k]={name:`${G_.n}, ${nm.toLowerCase()}`,stack:1,desc:G_.lay==='over'?'Goes on over your shirt.':g==='overalls'?'Go on over your shirt and trousers.':'Worn in place of your shirt.'};
  VALUE[k]=G_.p/CLOTH_CFG.mark;SHOPS.clothier.buys[k]=CLOTH_CFG.resell}
// ---- what he has on
const baseOf=L=>{const b=(L.wear||{}).base;return GARMENTS[b]&&GARMENTS[b].lay==='base'&&!(GARMENTS[b].fem&&L.sex!=='f')?b:'suspenders'},overOf=L=>{const o=(L.wear||{}).over;return GARMENTS[o]&&GARMENTS[o].lay==='over'?o:null};
const baseHex=L=>{const b=baseOf(L);return GARMENTS[b].c?colourOf(b,L.wear.baseC)[2]:wearOf(L,'shirt')[2]},overHex=L=>overOf(L)?colourOf(overOf(L),L.wear.overC)[2]:null;
const baseItem=L=>{const b=baseOf(L);return`c_${b}_${GARMENTS[b].c?colourOf(b,L.wear.baseC)[0]:wearOf(L,'shirt')[0]}`},overItem=L=>overOf(L)?`c_${overOf(L)}_${colourOf(overOf(L),L.wear.overC)[0]}`:null;
const plainDressed=L=>baseOf(L)==='suspenders'&&!overOf(L);          // the survivor's own drawing, as made
// nobody starts a new game in a coat he bought in the last one
function starterClothes(L){const w=L.wear={...L.wear};if(!GARMENTS[baseOf(L)].start||w.base!==baseOf(L))w.base='suspenders';if(w.over&&!(overOf(L)&&GARMENTS[w.over].start))w.over=null;return L}
function clothesChanged(){invDirty=1;clearPlayerSprites();sfx('cloth',.6)}
function wearItem(ref){if(P.atk)return;const s=INV.slots[ref];if(!s||!isCloth(s.k))return;const {g,c,G}=clothOf(s.k);if(G.fem&&LOOK.sex!=='f'){msg('It does not fit you.');return}
  const old=G.lay==='over'?overItem(LOOK):baseItem(LOOK),w=LOOK.wear={...LOOK.wear};if(G.lay==='over'){w.over=g;w.overC=c}else{w.base=g;if(G.c)w.baseC=c;else{w.shirt=c;LOOK.shirtC=colourOf(g,c)[2]}}
  INV.slots[ref]=old?{k:old,n:1}:null;clothesChanged()}
function takeOffCoat(){if(P.atk)return;const k=overItem(LOOK),i=INV.slots.indexOf(null);if(!k)return;if(i<0){msg('No room in the pack.');return}INV.slots[i]={k,n:1};LOOK.wear={...LOOK.wear,over:null};clothesChanged()}
// ---- the rack at Lowell Dry Goods. Some of it goes and something else comes in every day; what you sell her hangs there too
function clothPick(coats,L){const have=new Set(L.map(s=>s.k)),kinds=Object.keys(GARMENTS).filter(g=>!!GARMENTS[g].start===!coats&&!L.some(s=>clothOf(s.k).g===g));if(!kinds.length)return null;
  const g=pick(kinds.flatMap(g=>coats?Array(g==='greatcoat'?1:g==='duster'?2:3).fill(g):[g])),k=`c_${g}_${pick(coloursOf(g))[0]}`;return have.has(k)?null:k}
function clothRack(n){const L=(n.stock||[]).filter(s=>s.n>0&&isCloth(s.k)&&Math.random()>=CLOTH_CFG.gone).slice(-CLOTH_CFG.most),coat=s=>!clothOf(s.k).G.start;
  const [a,b]=CLOTH_CFG.coats;for(const [coats,want] of [[false,CLOTH_CFG.plain],[true,R(a,b)]])for(let t=0;t<12&&L.filter(s=>coat(s)===coats).length<want;t++){const k=clothPick(coats,L);if(k)L.push({k,n:1})}return L}
// ---- what clothes are worth today. Each kind drifts up and down over days, and coats cost more when it is wet. Stock and sales move the price on top, as they do for everything (shopPrice)
const clothHash=(g,i)=>{let h=(LOOK.seed|0)^Math.imul(i+17,2654435761);for(const c of g)h=Math.imul(h^c.charCodeAt(0),16777619);h^=h>>>13;h=Math.imul(h,1540483477);return((h^h>>>15)>>>0)/4294967296*2-1};
function clothTide(g){const t=tradeDay()/CLOTH_CFG.waveDays,i=Math.floor(t),f=t-i,s=f*f*(3-2*f);return 1+CLOTH_CFG.wave*(clothHash(g,i)*(1-s)+clothHash(g,i+1)*s)+(GARMENTS[g].outdoor&&(WX.kind==='rain'||WX.rain>.3)?CLOTH_CFG.wet:0)}
const soldKey=k=>isCloth(k)?clothOf(k).g:k;                          // two dusters of different colours are both dusters to a buyer
