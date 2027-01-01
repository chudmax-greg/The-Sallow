// ---------- barricades ----------
// A barricade sits on a door tile. It does not care who put it there: old ones come from LOOKS in world/houses.js, and the ones players build later can call addBar too.
//   planks  boards nailed across one side (side: N S E W). Pried off from that side, or smashed from either, loudly
//   chain   chain and padlock on one side. A key or bolt cutters, from that side. Nothing else shifts it
//   wedge   furniture shoved against the inside (side = the side it stands on). Shouldered open from outside, dragged clear from inside
// hp runs down as it is worked on, whether by you or by the dead. The dead only bother with one while hunting.
const BAR_KINDS={planks:{hp:120},chain:{hp:220},wedge:{hp:150}},BARS=new Map(),BAR_ALL=[];
function addBar(tile,t,side,o){const b={tile,t,side,max:BAR_KINDS[t].hp,hp:BAR_KINDS[t].hp,...(o||{})};BAR_ALL.push(b);barOn(b);return b}
function barOn(b){BARS.set(b.tile,b);FURNT[b.tile]|=4;doorOpen[b.tile]=0}
function barOff(b){b.hp=0;BARS.delete(b.tile);FURNT[b.tile]&=~4}
for(const H of HOUSES)for(const d of H.bars){const o=H.at[d.f],i=idx(o[0]+d.x,o[1]+d.y),at=(x,y)=>[o[0]+x,o[1]+y];let piece=null;
  if(d.piece){const [x,y,kind,art,ox,oy]=d.piece,[tx,ty]=at(x,y);piece={tx,ty,x:tx*TS+16+ox,y:ty*TS+16+oy,kind,art,searched:false};addDeco(piece);piece.x0=piece.x;piece.y0=piece.y}
  addBar(i,d.t,d.side,{H,hide:d.hide,key:d.key,tag:d.tag,piece,to:d.to,f:d.f,keep:d.keep})}
// ---- the few things worth searching: which pieces hold anything is different every playthrough
for(const H of HOUSES)H.loot=containers.filter(c=>Object.values(H.at).some(o=>o[2]===c.b)||c.outOf===H);
for(const H of HOUSES)for(const c of H.loot)c.hs=1;
P.lootSeed=1+(Math.random()*1e6|0);
function pickHouseLoot(){HOUSES.forEach((H,h)=>{const find=([f,x,y])=>f==='notin'?H.loot.find(c=>!c.outOf&&letterAt(buildings[c.b],c.tx,c.ty)!==x):f==='any'?H.loot[0]:f==='in'?H.loot.find(c=>!c.outOf&&letterAt(buildings[c.b],c.tx,c.ty)===x):f==='out'?H.loot.find(c=>c.outOf):H.loot.find(c=>c.tx===H.at[f][0]+x&&c.ty===H.at[f][1]+y),on=new Set();for(const c of H.loot){c.off=true;c.prize=0;c.keyFor=null;c.keyOnly=0;c.sure=0}
    for(const d of H.bars){if(d.prize){const c=find(d.prize);if(c){c.prize=1;on.add(c)}}if(d.key){const L=d.keyIn.map(find),c=L[(hh(h,7,P.lootSeed)*L.length)|0];c.keyFor=d.key;c.keyText=d.keyText;if(c.outOf){c.keyOnly=1;c.off=false}else on.add(c)}}
    for(const r of H.sure||[]){const c=find(['in',r]);if(c&&!c.keyFor){c.sure=1;on.add(c)}}   // the one thing in here worth coming for, and usually the reason something else is in the room
    const rest=H.loot.filter(c=>!on.has(c)&&!c.keyOnly).map((c,k)=>[hh(k,h+3,P.lootSeed),c]).sort((a,b)=>a[0]-b[0]);for(const [,c] of rest){if(on.size>=H.plan.loot)break;on.add(c)}
    for(const c of on)c.off=false})}
pickHouseLoot();
// ---- working on one
const PRY={crowbar:[1.5,70],tireiron:[1.9,85],hammer:[2.1,110],hatchet:[2.6,120]};
const hasItem=k=>W[0].id===k||INV.slots.some(s=>s&&s.k===k);
const bestPry=()=>Object.keys(PRY).find(hasItem);
function barSide(b){const x=b.tile%MW,y=b.tile/MW|0;return wallish(tAt(x-1,y))&&wallish(tAt(x+1,y))?(P.y<y*TS+16?'N':'S'):(P.x<x*TS+16?'W':'E')}
function barLabel(b){const mine=barSide(b)===b.side;if(b.t==='chain'&&mine)return b.key&&P['k_'+b.key]?'Unlock the chain':invCount('cutters')>0?'Cut the chain':'Look at the chain';
  if(b.t==='wedge')return mine?b.hide?'Slide the shelf aside':'Drag it clear of the door':'Put your shoulder to the door';return mine?(bestPry()?'Pry off a plank':'Pull at the planks'):'Try the door'}
function barAct(b){const mine=barSide(b)===b.side,x=(b.tile%MW)*TS+16,y=(b.tile/MW|0)*TS+16;
  if(b.t==='chain'&&!mine){sfx('clink',.6);makeNoise(x,y,40,false);msg('Chained from the other side. It gives an inch and stops.');return}
  if(b.t==='chain'){if(b.key&&P['k_'+b.key]){startAction('search',1,'Unlocking',()=>{sfx('clink');barOff(b);msg('The padlock drops open.')});return}
    if(invCount('cutters')>0){startAction('search',1.6,'Cutting the chain',()=>{sfx('clink');makeNoise(x,y,70,false);barOff(b);msg('The chain slides to the floor.')});return}
    sfx('clink',.6);makeNoise(x,y,40,false);msg(`${b.tag||'Chained and padlocked.'} You need the key or bolt cutters.`);return}
  if(b.t==='wedge'){if(mine){startAction('search',b.mine?1.4:2.4,b.hide?'Sliding it aside':'Dragging it clear',()=>{if(b.hide)msg('There is a door behind it.');makeNoise(x,y,70,false);sfx('thunk',.5,x,y);b.calm=b.mine;hurtBar(b,b.max)});return}
    if(P.st<15){msg('You have no wind left for that.');return}startAction('search',.6,'Shoving',()=>{P.st=Math.max(0,P.st-26);P.stDelay=.8;shake=Math.max(shake,4);sfx('bash',.9,x,y);makeNoise(x,y,210,true);hurtBar(b,b.max/3+1);if(b.hp>0)msg('Something heavy grinds back an inch.')});return}
  if(!mine){sfx('thunk',.5,x,y);makeNoise(x,y,50,false);msg('Nailed shut from the other side. Find another way in, or break it down.');return}
  const k=bestPry(),[dur,n]=k?PRY[k]:[4.5,60];if(!k&&P.st<20){msg('Your hands are done for now. Catch your breath.');return}
  startAction('search',dur,k?'Prying a plank':'Working it with your hands',()=>{if(!k)P.st=Math.max(0,P.st-18);sfx('thunk',.7,x,y);sfx('rip',.4);makeNoise(x,y,n,false);hurtBar(b,b.max/3+.1);if(b.hp<=0){items.push({x:P.x+R(-8,8),y:P.y+8,kind:'board'});msg('The last plank comes away.')}})}
// take some of the strength out of one; at nothing it gives
function hurtBar(b,n){const k0=b.hp;b.hp=Math.max(0,b.hp-n);const x=(b.tile%MW)*TS+16,y=(b.tile/MW|0)*TS+16;if(b.piece&&b.to){placePiece(b);rebuildSolid(b.H)}
  if(b.hp>0)return;barOff(b);if(k0>0){sfx('bash',1,x,y);if(b.t==='wedge'&&!b.calm){doorOpen[b.tile]=1;sfx('door',1,x,y)}}if(b.mine)wedgeGives(b)}
function placePiece(b){const t=1-b.hp/b.max;b.piece.x=Math.round(b.piece.x0+b.to[0]*t);b.piece.y=Math.round(b.piece.y0+b.to[1]*t)}
function smashBar(env,w){const b=BARS.get(idx(Math.floor(env.x/TS),Math.floor(env.y/TS)));if(!b)return;
  if(b.t==='planks'){makeNoise(env.x,env.y,300,true);hurtBar(b,w.dmg||8);for(let i=0;i<6;i++)parts.push({x:env.x,y:env.y-14,vx:R(-60,60),vy:R(-60,10),l:R(.2,.5),c:'#7a5c3e'});if(b.hp<=0)msg('The planks split. That was loud.')}
  else if(!(b.told>now)){b.told=now+6;msg(b.t==='chain'?'The chain only rattles. You need the key or bolt cutters.':'Something heavy is behind it. Put your shoulder to it.')}}
// one of the dead at a barred door
function zHitBar(z,b){const x=(b.tile%MW)*TS+16,y=(b.tile/MW|0)*TS+16;sfx('bash',.8,x,y);floatAt(x,y-20,b.mine&&b.hp<b.max*.4?'giving way':'thud','#cfc6b4');if(b.mine&&b.hp<b.max*.4)capt('door','a door giving way',x);
  /* shut in for years and only curious: it bangs a few times and gives up. Once it knows you are there it means it */
  if(z.held&&z.state!=='chase'){z.thuds=(z.thuds||0)+1;if(z.thuds>2+Math.random()*3){z.thuds=0;z.path=[];z.open=0;z.state='wander';z.idle=1.5;z.triedPath=false}return}
  hurtBar(b,z.r>12?16:9)}
// ---- saving
const saveBars=()=>BAR_ALL.map(b=>[b.tile,Math.round(b.hp)]);
function loadBars(s){for(const k in P)if(/^(k|hk)_/.test(k)&&!(s.P&&k in s.P))delete P[k];if(!P.lootSeed)P.lootSeed=1+(Math.random()*1e6|0);const m=new Map(s.bars||[]);
  for(const b of BAR_ALL){b.hp=m.has(b.tile)?m.get(b.tile):b.max;if(b.hp>0)barOn(b);else barOff(b);if(b.piece&&b.to)placePiece(b)}rebuildSolid();pickHouseLoot();for(const K of KEEP.values())K.on=0}
// cheat panel: put both test houses back the way they were, with new hiding places
function resetTestHouses(){loadTownDead();for(let i=Z.length-1;i>=0;i--)if(Z[i].post)Z.splice(i,1);for(const k in P)if(/^(k|hk)_/.test(k))delete P[k];P.lootSeed=1+(Math.random()*1e6|0);for(const H of HOUSES){for(const c of H.loot){c.searched=false;c.gamble=false;c.picks=0;c.sd=null}for(const [a,b] of H.doors)doorOpen[idx(a,b)]=0}
  for(const b of BAR_ALL){b.hp=b.max;barOn(b);if(b.piece&&b.to)placePiece(b)}rebuildSolid();pickHouseLoot();for(let i=Z.length-1;i>=0;i--)if(Z[i].held)Z.splice(i,1);for(const K of KEEP.values())K.on=0}
// ---- drawing. how = 'face' (door seen face on), 'low' (a wall in front of you, seen from above) or 'side' (a door in a wall that runs up the screen)
function drawBar(x,y,px,py,how){const b=BARS.get(idx(x,y));if(!b)return;const n=Math.ceil(b.hp/b.max*3),W0=['#7a5c3e','#6d5136','#83643f'];
  if(b.t==='planks'){
    if(how==='face'&&b.side==='S')for(let k=0;k<n;k++){const Y=py-36+k*21,t=[2,-2,1][k];rect(px-8,Y-1+Math.min(0,t),48,11,INK);for(let q=0;q<6;q++){const d=Math.round(t*q/5);rect(px-7+q*8,Y+d,q===5?6:8,8,W0[k]);rect(px-7+q*8,Y+d,q===5?6:8,1,tone(W0[k],30));rect(px-7+q*8,Y+d+7,q===5?6:8,1,tone(W0[k],-24))}for(const q of [-4,-1,32,35])rect(px+q,Y+3,2,2,'#1d1814')}
    else if(how==='low'&&b.side==='N'){rect(px-8,py-19,48,9,INK);rect(px-7,py-18,46,7,W0[0]);rect(px-7,py-18,46,1,tone(W0[0],32));if(n>1){rect(px-5,py-15,40,1,tone(W0[0],-34))}for(const q of [-4,34])rect(px+q,py-15,2,2,'#1d1814')}
    else if(how==='side'&&(b.side==='E'||b.side==='W')){const X=b.side==='E'?px+29:px-5;rect(X-1,py-21,10,50,INK);rect(X,py-20,8,48,W0[0]);rect(X,py-20,2,48,tone(W0[0],30));rect(X+6,py-20,2,48,tone(W0[0],-28));if(n>1)rect(X+3,py-18,1,42,tone(W0[0],-34));for(const q of [-16,-11,18,23])rect(X+3,py+q,2,2,'#1d1814')}}
  else if(b.t==='chain'){if(how==='face'&&b.side!=='S'||how==='low'&&b.side!=='N')return;const link=(X,Y)=>{rect(X-1,Y-1,6,5,'#15110e');rect(X,Y,4,3,'#77757a');rect(X,Y,4,1,'#a9a7ab');rect(X+1,Y+1,2,1,'#2a2724')},lock=(X,Y)=>{rect(X-1,Y-6,9,16,'#15110e');rect(X+1,Y-5,5,5,'#77757a');rect(X+2,Y-3,3,4,'#15110e');rect(X,Y,7,9,'#a07a34');rect(X,Y,7,1,'#d6b25c');rect(X+3,Y+3,1,3,'#2b1f10')};
    if(how==='face'){for(let k=0;k<7;k++){link(px+k*5-2,py-26+k*4);link(px+k*5-2,py+2-k*4)}lock(px+12,py-12)}
    else if(how==='low'){for(let k=0;k<7;k++)link(px+k*5-2,py-8+(k%2));lock(px+12,py-6)}
    else{for(let k=0;k<7;k++)link(px+12+(k%2),py-14+k*6);lock(px+13,py)}}}
// for whoever adds houses: lists furniture turned to face a wall it stands against. Run checkFacing() in the console; it should come back empty
function checkFacing(){const out=[],turns=/^(Couch|Settee|Bookcase|Wardrobe|Bureau|WritingDesk|SteamerTrunk|Chair|Armchair|Rocker|Dresser|Desk|Trunk|Sideboard|Piano|Hoosier|GasRange|KitchenSink|TallClock|Phonograph|RadioSet|Hearth|Cabinet|Shelf|Bookshelf)(Open)?$/;
  for(const o of [...containers,...decos]){const k=o.art||o.kind,b=buildings[bIdx[idx(o.tx,o.ty)]];if(!b||!HOUSES.some(H=>Object.values(H.at).some(a=>buildings[a[2]]===b))||!turns.test(k))continue;const f=FOOT[k];if(!f)continue;
    const base=o.y+12;for(let g=4;g<=22;g+=6)if(solidT(o.x/TS|0,(base+g)/TS|0,false)){out.push(`${k} at ${o.tx},${o.ty} faces the south wall`);break}}return out}
