// ---------- furniture: arrange your own home (owned or rented), buy pieces from Dale Ward the carpenter, keep spares in your pack ----------
// B at home: click a piece to pick it up, click to set it down (green: fits, red: doesn't), X puts it in your pack, right-click puts it back.
// The bed and the chest move too, but can't go in a pack. A Place button on a furniture item in the pack starts with that piece in hand.
const FURN_KINDS={Table:22,Chair:12,Armchair:35,Rug:18,Bookshelf:30,Wardrobe:40,Stove:55,Washstand:20,Plant:10,Clock:60,Dresser:30,Trunk:18,Shelf:14,Cabinet:26,Icebox:34,Desk:28};
const FURN_NAMES={Plant:'Potted fern',Clock:'Tall clock',Stove:'Pot-belly stove',Rug:'Braided rug',Icebox:'Icebox',Washstand:'Washstand and basin'};
for(const k in FURN_KINDS){ITEMS['f_'+k]={name:FURN_NAMES[k]||k,stack:1,desc:'Furniture for your home. Press B in a home you own or rent, or use Place, to set it down.',furn:k};VALUE['f_'+k]=FURN_KINDS[k]}
SHOPS.carpenter={sells:{f_Table:[1,1],f_Chair:[1,2],f_Armchair:[0,1],f_Rug:[0,1],f_Bookshelf:[0,1],f_Wardrobe:[0,1],f_Stove:[0,1],f_Washstand:[1,1],f_Plant:[0,1],f_Clock:[0,1],f_Dresser:[0,1],f_Shelf:[1,1],f_Trunk:[0,1],f_Desk:[0,1],f_Cabinet:[0,1]},
  buys:Object.fromEntries(Object.keys(FURN_KINDS).map(k=>['f_'+k,.5])),mark:1.25};
const ARR={on:false,id:null,b:null,held:null,hov:null,ok:false,tx:0,ty:0};
const inB=(b,tx,ty)=>tx>=b.x&&tx<b.x+b.w&&ty>=b.y&&ty<b.y+b.h;
function homeHere(){for(const id of CHEST_HOMES){if(id.startsWith('way:')||chestUse(id)!=='full')continue;const b=propBuilding(id);if(b&&inB(b,P.x/TS|0,P.y/TS|0))return{id,b}}return null}
// what can be moved in this home: its furniture, the chest and the bed
function homePieces(b){const L=[];for(const d of decos)if(!d.hidden&&!d.gone&&inB(b,d.tx,d.ty))L.push({o:d,kind:d.kind,x:d.x,y:d.y,st:false});
  for(const s of stations)if(!s.hidden&&(s.kind==='bed'||s.kind==='chest')&&inB(b,s.x/TS|0,s.y/TS|0))L.push({o:s,kind:s.kind,x:s.x,y:s.y,st:true});return L}
function startArrange(){const h=homeHere();if(!h){msg('You can only arrange furniture in a home you own or rent.');return false}if(MENU.open)closeMenu();ARR.on=true;ARR.id=h.id;ARR.b=h.b;ARR.held=null;
  msg(`Arranging your home. Click a piece to pick it up, click again to set it down. ${keyLabel('KeyX')} puts it in your pack; right-click puts it back. ${kn('arrange')} when you are done.`);return true}
function endArrange(){if(ARR.held)arrCancel();ARR.on=false;ARR.hov=null;saveFurnLocal()}
function toggleArrange(){if(ARR.on)endArrange();else startArrange()}
function arrPick(p){ARR.held={o:p.o,kind:p.kind,st:p.st,from:[p.o.x,p.o.y]};p.o.hidden=true;sfx('creak',.5)}
function arrCancel(){const h=ARR.held;if(!h)return;if(h.o)h.o.hidden=false;else invAdd('f_'+h.kind,1);ARR.held=null}
function arrValid(tx,ty){const b=ARR.b,h=ARR.held;if(!b||!h)return false;if(tx<=b.x||ty<=b.y||tx>=b.x+b.w-1||ty>=b.y+b.h-1)return false;if(map[idx(tx,ty)]!==T.FLOOR)return false;
  for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]])if(tAt(tx+dx,ty+dy)===T.DOOR)return false;   // never in a doorway
  const rug=h.kind==='Rug';for(const d of decos)if(!d.hidden&&!d.gone&&d.tx===tx&&d.ty===ty&&(rug?d.kind==='Rug':d.kind!=='Rug'))return false;
  if(!rug)for(const s of stations)if(!s.hidden&&Math.abs(s.x/TS-.5-tx)<1&&Math.abs(s.y/TS-.5-ty)<1)return false;return true}
function arrPlace(){const h=ARR.held;if(!h||!ARR.ok)return;const x=ARR.tx*TS+16,y=ARR.ty*TS+16;
  if(h.st){const s=h.o;if(s.kind==='bed'&&Math.abs(s.x-BED.x)<1&&Math.abs(s.y-BED.y)<1){BED.x=x;BED.y=y}s.x=x;s.y=y;s.hidden=false;s.moved=1}
  else if(h.o){const d=h.o;if(!d.fid)d.fid=`${d.tx},${d.ty},${d.kind}`;d.tx=ARR.tx;d.ty=ARR.ty;d.x=x;d.y=y;d.hidden=false;d.moved=1}
  else addDeco({tx:ARR.tx,ty:ARR.ty,x,y,kind:h.kind,searched:false,bought:1,home:ARR.id});
  ARR.held=null;sfx('thud',.4);saveFurnLocal()}
function arrStore(){const h=ARR.held;if(!h)return;if(h.st){msg(h.kind==='bed'?'The bed won\'t fit in a pack.':'Empty the chest? It stays in the house.');return}
  if(invAdd('f_'+h.kind,1)!==0){msg('No room in the pack.');return}if(h.o){if(h.o.bought){decos.splice(decos.indexOf(h.o),1)}else{if(!h.o.fid)h.o.fid=`${h.o.tx},${h.o.ty},${h.o.kind}`;h.o.gone=1}}ARR.held=null;msg(`${ITEMS['f_'+h.kind].name} is in your pack.`);sfx('loot');saveFurnLocal()}
function placeFromPack(k){if(!ITEMS[k]||!ITEMS[k].furn)return;if(!ARR.on&&!startArrange())return;if(ARR.held)arrCancel();invRemove(k,1);ARR.held={o:null,kind:ITEMS[k].furn,st:false}}
function arrTick(){if(!ARR.on)return;const h=homeHere();if(!h||h.id!==ARR.id){endArrange();msg('You put things back the way they were.');return}
  ARR.tx=Math.floor(mouse.wx/TS);ARR.ty=Math.floor((mouse.wy+10)/TS);ARR.ok=!!ARR.held&&arrValid(ARR.tx,ARR.ty);
  ARR.hov=null;if(!ARR.held){let bd=26;for(const p of homePieces(ARR.b)){const dd=Math.hypot(mouse.wx-p.x,(mouse.wy-(p.y-8))*.8);if(dd<bd){bd=dd;ARR.hov=p}}}}
function arrClick(btn){if(btn===2){if(ARR.held)arrCancel();else endArrange();return}if(btn!==0)return;if(ARR.held)arrPlace();else if(ARR.hov)arrPick(ARR.hov)}
// drawn over the room: the piece in hand where it would go, and a frame on what's under the cursor
function drawArrange(){if(!ARR.on)return;const h=ARR.held;
  if(h){const g={tx:ARR.tx,ty:ARR.ty,x:ARR.tx*TS+16,y:ARR.ty*TS+16,kind:h.kind,searched:false};lc.save();lc.globalAlpha=.75;if(h.st)drawStation({...h.o,x:g.x,y:g.y,hidden:false});else drawContainer(g);lc.restore();
    const [x,y]=scr(g.x-16,g.y-16);lc.save();lc.strokeStyle=ARR.ok?'rgba(140,220,120,.9)':'rgba(230,80,60,.9)';lc.lineWidth=1;lc.strokeRect(x+.5,y+.5,31,31);lc.restore()}
  else if(ARR.hov){const p=ARR.hov,[x,y]=scr(p.x-18,p.y-36);lc.save();lc.strokeStyle='rgba(240,220,160,.85)';lc.setLineDash([3,2]);lc.strokeRect(x+.5,y+.5,36,48);lc.restore()}
  const b=ARR.b,[bx,by]=scr(b.x*TS,b.y*TS);lc.save();lc.strokeStyle='rgba(240,220,160,.25)';lc.strokeRect(bx+.5,by+.5,b.w*TS-1,b.h*TS-1);lc.restore()}
// ---- saving the layout: moved and stored pieces by where they first stood, bought pieces as new ones, the bed and chests by home ----
const FURN_BASE={n:0,d:null,s:null};
function furnBase(){if(FURN_BASE.d)return;FURN_BASE.n=decos.length;FURN_BASE.d=decos.map(d=>[d,d.tx,d.ty,d.x,d.y]);FURN_BASE.s=stations.filter(s=>s.kind==='bed'||s.kind==='chest').map(s=>[s,s.x,s.y]);FURN_BASE.bed=[BED.x,BED.y]}
function saveFurn(){const out=[];for(const d of decos){if(d.bought)out.push({n:d.kind,t:[d.tx,d.ty],h:d.home});else if(d.moved||d.gone)out.push({o:d.fid,t:[d.tx,d.ty],g:d.gone?1:0})}
  for(const s of stations)if(s.moved&&(s.kind==='bed'||s.kind==='chest'))out.push({s:s.kind==='bed'?'bed':'chest:'+s.home,p:[s.x,s.y]});return out}
function loadFurn(L){furnBase();decos.length=FURN_BASE.n;for(const [d,tx,ty,x,y] of FURN_BASE.d){d.tx=tx;d.ty=ty;d.x=x;d.y=y;d.hidden=false;d.gone=0;d.moved=0}for(const [s,x,y] of FURN_BASE.s){s.x=x;s.y=y;s.hidden=false;s.moved=0}BED.x=FURN_BASE.bed[0];BED.y=FURN_BASE.bed[1];
  for(const r of L||[]){if(r.n)decos.push({tx:r.t[0],ty:r.t[1],x:r.t[0]*TS+16,y:r.t[1]*TS+16,kind:r.n,searched:false,bought:1,home:r.h});
    else if(r.o){const d=decos.find(d=>!d.bought&&`${d.tx},${d.ty},${d.kind}`===r.o&&!d.moved);if(d){d.fid=r.o;d.tx=r.t[0];d.ty=r.t[1];d.x=d.tx*TS+16;d.y=d.ty*TS+16;d.gone=r.g?1:0;d.moved=1}}
    else if(r.s){const s=stations.find(s=>r.s==='bed'?s.kind==='bed':s.kind==='chest'&&'chest:'+s.home===r.s);if(s){if(s.kind==='bed'&&Math.abs(s.x-BED.x)<1&&Math.abs(s.y-BED.y)<1){BED.x=r.p[0];BED.y=r.p[1]}s.x=r.p[0];s.y=r.p[1];s.moved=1}}}
  DTILE.clear();for(const d of decos)if(!d.gone)DTILE.add(d.ty*MW+d.tx)}
function saveFurnLocal(){}   // the layout goes into the save with everything else (menu-and-saves.js)
furnBase();
