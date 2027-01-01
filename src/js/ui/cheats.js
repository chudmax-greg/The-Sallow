// ---------- cheat panel (F2): toggles, teleports, items, spawns, town events ----------
const CHEAT={god:false,stam:false,fast:false,ghost:false,freeze:false,bright:false,open:false,nofx:false,nolight:false,noOcc:false,nofear:false,nostale:false};const chEl=document.getElementById('cheat'),chBody=document.getElementById('chBody');let chMapImg=null,chT=0;
const CH_PLACES=()=>[['Your bed',BED.x,BED.y],['New farmhouse (test)',(HOUSES[0].b.x+9)*TS+16,(HOUSES[0].b.y+13)*TS],['Bungalow (test)',(HOUSES[1].b.x+6)*TS+16,(HOUSES[1].b.y+23)*TS],...[['Hollow Creek: road in from the west',134,1491],['Hollow Creek: Main Street',232,1491],['Hollow Creek: Elm Street',212,1426],['Hollow Creek: north farm',180,1390]].map(([n,x,y])=>[n,x*TS+16,y*TS+16]),...[['Warwick: north gate',NW.AVE+1,NW.y-6],['Warwick: Main Street',NW.x+74,NW.MAIN+4],['Warwick: the east gate',NW.mid-4,NW.MAIN+1],['Warwick: the lost side',NW.x+168,NW.MAIN+1],['Warwick: station',NW.x+68,NW.S1-1]].map(([n,x,y])=>[n,x*TS+16,y*TS+16]),...HOUSES.filter(H=>!H.town&&!H.nw).slice(2).map((H,i)=>[`${H.name} (test ${i+1})`,(H.b.doors[0].x)*TS+16,(H.b.y+H.b.h+2)*TS]),...DISTRICTS.filter(d=>d.name!=='Warwick'&&!d.noMap).map(d=>[d.name,((d.lx??(d.x0+d.x1)/2)|0)*TS,((d.ly??(d.y0+d.y1)/2)|0)*TS]),['Grain elevator',SITES.elevator.x,SITES.elevator.y]];
function chTeleport(x,y){let tx=clamp(x/TS|0,0,MW-1),ty=clamp(y/TS|0,0,MH_W-1);if(!passN(tx,ty)){let best=null;for(let r=1;r<12&&!best;r++)for(let dy=-r;dy<=r&&!best;dy++)for(let dx=-r;dx<=r;dx++)if(passN(tx+dx,ty+dy)&&map[idx(tx+dx,ty+dy)]!==T.DOOR){best=[tx+dx,ty+dy];break}if(best)[tx,ty]=best}
  for(const z of [...P.grabs])releaseGrab(z);if(TRADE)closeTrade();if(benchOpen)closeBench();if(typeof CIVIC!=='undefined'&&CIVIC)closeCivic();P.lvl=null;P.x=P.lx=tx*TS+16;P.y=P.ly=ty*TS+16;P.dead=false;msg(`Teleported to ${tx}, ${ty}.`)}
function chBuildMap(){const S=2,w=Math.ceil(MW/S),h=Math.ceil(MH_W/S);const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),D=im.data;
  const C={0:[58,66,42],1:[84,84,84],2:[120,92,62],3:[30,24,20],4:[160,120,50],5:[96,80,52],6:[96,62,30],7:[130,40,36],8:[26,52,26],9:[110,90,62],10:[86,68,46],11:[140,124,60],12:[110,96,72],13:[50,50,58],14:[150,150,158]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*S)*MW+x*S,c2=SAFE[i]?[90,110,70]:C[map[i]]||[0,0,0],o=(y*w+x)*4;D[o]=c2[0];D[o+1]=c2[1];D[o+2]=c2[2];D[o+3]=255}g.putImageData(im,0,0);chMapImg=c}
function chDrawMap(){const cv=document.getElementById('chMap');if(!cv)return;if(!chMapImg)chBuildMap();const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(chMapImg,0,0,cv.width,cv.height);const k=cv.width/MW;
  g.fillStyle='#e04030';for(const z of Z)if(!z.dormant&&z.y<MH_W*TS)g.fillRect(z.x/TS*k-1,z.y/TS*k-1,2,2);g.fillStyle='#d8cfbd';for(const n of G)g.fillRect(n.x/TS*k-1,n.y/TS*k-1,2,2);
  const pp=P.lvl?gpos():P;g.fillStyle='#ffe070';g.fillRect(pp.x/TS*k-3,pp.y/TS*k-3,6,6);g.strokeStyle='#000';g.strokeRect(pp.x/TS*k-3.5,pp.y/TS*k-3.5,7,7)}
function chInfo(){const tx=P.x/TS|0,ty=P.y/TS|0,d=DISTRICTS.find(d=>tx>=d.x0&&tx<=d.x1&&ty>=d.y0&&ty<=d.y1);document.getElementById('chInfo').textContent=`${P.lvl?'floor '+P.lvl.level:(inOutpost(P)?'Warwick':d?d.name:'countryside')} · ${tx},${ty} · ${fmtClock(clock)} · ${activeZ()} awake`}
// a group that goes about together, a little way off and already after you: for trying a fight out
function chGroup(n){const L=[];for(let t=0;t<60&&!L.length;t++){const a=Math.random()*6.283,r=R(300,360),x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!passZ(x/TS|0,y/TS|0)||!los(P.x,P.y,x,y))continue;
    for(let i=0;i<n;i++){const X=x+(i%3-1)*34,Y=y+(i/3|0)*34,ok=passZ(X/TS|0,Y/TS|0),z=newZombie(ok?X:x,ok?Y:y);z.dormant=false;if(L.length)z.mob=L[0].id;z.path=[];z.state='chase';z.tgt=P;z.lastSeen=now;z.lk={x:P.x,y:P.y};z.mark=1.3;L.push(z)}}
  msg(L.length?`${n} of the dead, over there.`:'No room here.');return L}
let CH_DEATHS=false;
function deathLogHTML(){const esc=t=>String(t).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));if(!NPC_DEATHS.length)return'<div style="font-size:12px;opacity:.7;padding:4px 0">Nobody has died since this session started.</div>';
  const by={};for(const d of NPC_DEATHS)by[d.cause]=(by[d.cause]||0)+1;
  return '<div style="font-size:12px;line-height:1.45;max-height:220px;overflow:auto;padding:4px 0">'+Object.entries(by).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<b>${v}</b> ${esc(k)}`).join(' · ')+'<hr style="opacity:.2">'+
    NPC_DEATHS.slice(-40).reverse().map(d=>`Day ${d.day} ${fmtClock(d.hour)} · <b>${esc(d.name)}</b> (${esc(d.role)}${d.guard?', guard':''}${d.settler?', '+esc(d.settler):''}${d.armed?', armed':''}) · ${esc(d.cause)}${d.near?'':' · far from you'}`).join('<br>')+'</div>'}
function chRender(){const tg=(k,l)=>`<button data-c="t:${k}" class="${CHEAT[k]?'on':''}">${l}</button>`,b=(c,l)=>`<button data-c="${c}">${l}</button>`;
  const guns=Object.keys(GUNS).filter(k=>GUNS[k].tier).map(k=>`<option value="${k}">${GUNS[k].name} (${GUNS[k].tier})</option>`).join(''),mel=Object.keys(MELEE).filter(k=>MTIER[k]).sort((a,c)=>MELEE[a].name.localeCompare(MELEE[c].name)).map(k=>`<option value="${k}">${MELEE[k].name} (${MTIER[k]})</option>`).join('');
  chBody.innerHTML=`<h4>Toggles</h4><div class="chrow">${tg('god','God mode')}${tg('stam','Endless stamina and oil')}${tg('fast','Run fast')}${tg('ghost','Dead ignore me')}${tg('freeze','Freeze the dead')}${tg('bright','Lights on')}${tg('nofx','Shader pass off')}${tg('nolight','Character lighting off')}${tg('noOcc','Vision: walls block sight OFF')}${tg('nofear','Vision: fear narrows sight OFF')}${tg('nostale','Vision: behind you goes stale OFF')}</div>
  <h4>Weather · now: ${WX.kind}</h4><div class="chrow">${Object.keys(WX_KINDS).map(k=>`<button data-c="w:${k}">${k}</button>`).join('')}${b('zap','Lightning')}</div><h4>Shadows</h4><div class="chrow">${Object.keys(SHADES).map(k=>`<button data-c="sh:${k}" class="${shadeName===k?'on':''}">${k}</button>`).join('')}</div><h4>Teleport · click the map</h4><canvas id="chMap" width="${MW}" height="${MH_W}"></canvas><small>Yellow is you, red the waking dead, pale the townsfolk.</small>
  <div class="chrow">${CH_PLACES().map((p,i)=>b('tp:'+i,p[0])).join('')}${b('stairs','Nearest stairs')}${b('upstairs','Random upper floor')}</div>${[['Test farmhouse',[['family','The family'],['squat','Squatters'],['poor','Poor tenants']]],['Test bungalow',[['teacher','The schoolteacher'],['siege','The last stand']]]].map(([t,L],i)=>`<h4>${t} · who lived there</h4><div class="chrow">${L.map(([k,l])=>`<button data-c="look:${i}:${k}" class="${TEST_LOOK[i]===k?'on':''}">${l}</button>`).join('')}</div>`).join('')}<small>Restarts the game. Save first if you need to.</small><div class="chrow">${b('htest','Reset both houses: doors, barricades, loot')}${b('cutters','Give bolt cutters')}${b('kept','What is behind the doors?')}</div>
  <h4>Clock</h4><div class="chrow">${b('h:6','6 AM')}${b('h:12','Noon')}${b('h:17.75','5:45 PM (shift change)')}${b('h:20','8 PM')}${b('h:0','Midnight')}${b('h+1','+1 hour')}</div>
  <h4>Give</h4><div class="chrow">${b('cash','$100')}${b('ammo','Ammo of every kind')}${b('med','5 bandages')}${b('scrap','25 scrap')}${b('food','Food and oil')}${b('powder','10 powder')}${b('heal','Full health')}</div>
  <div class="chrow"><select id="chGun">${guns}</select>${b('gun','Give gun')}<select id="chMel">${mel}</select>${b('mel','Give weapon')}</div>
  <h4>The dead</h4><div class="chrow">${b('z1','Spawn one, charging')}${b('zg:2','A pair')}${b('zg:3','Three together')}${b('zg:5','Five together')}${b('z10','Horde of 10')}${b('z30','Horde of 30')}${b('dorm','Sleeper at my feet')}${b('kill','Kill everything nearby')}${b('killall','Kill every awake one')}</div>
  <h4>The road</h4><div class="chrow">${b('road','Go to the road')}${b('fol','Have the nearest one follow me')}${b('tr:gone','Trail near me: nobody there')}${b('tr:dead','a body')}${b('tr:hurt','somebody hurt')}${b('tr:risen','one that got up')}</div>
  <h4>Sound board</h4><div class="chrow"><select id="chSnd">${Object.keys(SFX).map(k=>`<option>${k}</option>`).join('')}</select>${b('snd','Play')}${b('hb','Heartbeat test')}${b('mute',MUTED?'Unmute':'Mute')}</div>
  <h4>Warwick</h4><div class="chrow">${b('breach','Breach the east gate')}${b('repair','Repair every wall')}${b('stash','Stash to 59/60')}${b('npckill','Kill nearest townsperson')}${b('npcheal','Heal all townsfolk')}${b('restock','Restock traders')}${b('deaths',CH_DEATHS?'Hide death log':'Death log')}</div>${CH_DEATHS?deathLogHTML():''}`;
  chDrawMap();chInfo()}
function toggleCheat(on){CHEAT.open=on==null?!CHEAT.open:on;chEl.hidden=!CHEAT.open;if(CHEAT.open)chRender()}
function cheatAct(c){const near=(n)=>{const o=[];for(let i=0;i<n;i++){const z=spawnZombie(false,gpos());if(!z)break;z.dormant=false;o.push(z)}return o};
  if(c==='close')return toggleCheat(false);
  if(c.startsWith('w:')){const k=c.slice(2);wxSet(k);const t=WX_KINDS[k];for(const f of ['fog','rain','wind','dark'])WX[f]=t[f];msg(`Weather: ${k}`)}
  if(c.startsWith('t:')){const k=c.slice(2);CHEAT[k]=!CHEAT[k];if(k==='god'&&CHEAT.god){P.hp=100;for(const z of [...P.grabs])releaseGrab(z)}msg(`${k}: ${CHEAT[k]?'on':'off'}`)}
  else if(c.startsWith('tp:')){const p=CH_PLACES()[+c.slice(3)];chTeleport(p[1],p[2])}
  else if(c.startsWith('look:')){try{localStorage.setItem('sallowTestLook'+c[5],c.slice(7));location.reload()}catch(e){msg('Could not switch the farmhouse here.')}}
  else if(c==='road')chTeleport(580*TS,(roadRow(580)+1)*TS);
  else if(c==='fol'){const z=Z.filter(z=>folFit(z)&&Math.hypot(z.x-P.x,z.y-P.y)<1400).sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];if(z){if(FOL.z)folEnd(FOL.z);folStart(z)}msg(z?'One of them has noticed you.':'None of them close enough. Walk on a little and try again.')}
  else if(c.startsWith('tr:')){const t=makeTrace(c.slice(3),clamp((P.x/TS|0)+R(-14,14),ROAD_WEST+4,ROAD_EAST-6),1);msg(t?`It starts on the road, ${Math.round(Math.abs(t.way[0][0]-P.x)/TS)} steps ${t.way[0][0]<P.x?'west':'east'} of you.`:'No room for one here. Stand on the road to Hollow Creek.')}
  else if(c==='zap')strike(0);else if(c.startsWith('sh:')){setShade(c.slice(3));chRender()}
  else if(c==='kept')msg(keptInfo());
  else if(c==='htest'){resetTestHouses();msg('Both test houses are back the way they were.')}else if(c==='cutters'){if(invAdd('cutters',1))msg('Pack is full.');else msg('Bolt cutters are in your pack.')}
  else if(c==='stairs'){const s=STAIRS.filter(s=>s.dir==='up'&&!s.lvl).sort((a,b)=>dist(a,gpos())-dist(b,gpos()))[0];if(s){chTeleport(s.x,s.y+30);P.x=s.x;P.y=s.y+30}}
  else if(c==='upstairs'){const s=pick(STAIRS.filter(s=>s.dir==='down'&&s.lvl));for(const z of [...P.grabs])releaseGrab(z);P.lvl=s.lvl;P.x=P.lx=s.x;P.y=P.ly=s.y+30;msg(`Floor ${s.lvl.level} of a building in ${s.lvl.base.dist||'town'}.`)}
  else if(c.startsWith('h:')){clock=+c.slice(2);npcSnap();msg(`Clock set to ${fmtClock(clock)}.`)}
  else if(c==='h+1'){clock=(clock+1)%24;msg(`Clock: ${fmtClock(clock)}.`)}
  else if(c==='cash'){P.cash+=100;msg(`You have $${P.cash}.`)}
  else if(c==='ammo'){P.rounds+=20;P.rifle+=20;P.shells+=12;P.arrows+=20;P.flares+=3;msg('Ammo added.')}
  else if(c==='med'){P.bandages+=5}else if(c==='scrap'){P.scrap+=25}else if(c==='food'){P.food+=4;P.oil+=3}else if(c==='powder'){P.powder+=10}
  else if(c==='heal'){P.wounds.length=0;P.hp=100;P.st=100;P.vinj=0;P.fuel=100;P.band=0}
  else if(c==='gun'){const id=document.getElementById('chGun').value;if(invAdd(id,1,freshGunState({id})))msg('Pack is full.');else msg(`${gunName(id)} is in your pack.`)}
  else if(c==='mel'){const k=document.getElementById('chMel').value;if(invAdd(k,1,MELEE[k].dur))msg('Pack is full.');else msg(`${MELEE[k].name} is in your pack.`)}
  else if(c.startsWith('zg:'))chGroup(+c.slice(3));
  else if(c==='z1'){const z=spawnZombie(false,gpos());if(z){const a=Math.random()*6.28;z.dormant=false;z.x=P.x+Math.cos(a)*220;z.y=P.y+Math.sin(a)*220;z.path=[];z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y};z.mark=1.3}}
  else if(c==='z10'||c==='z30'){const n=c==='z10'?10:30;let got=0;for(let i=0;i<n;i++){const z=spawnZombie(false,gpos());if(!z)break;z.dormant=false;z.state='investigate';z.target={x:P.x+R(-40,40),y:P.y+R(-40,40)};z.path=findPath(z.x,z.y,z.target.x,z.target.y)||[];z.lookT=0;z.triedPath=false;got++}msg(`${got} of the dead are coming.`)}
  else if(c==='dorm'){const z=spawnZombie(false,gpos());if(z){z.x=P.x+40;z.y=P.y;z.path=[];makeDormant(z);z.wakeRoll=true}}
  else if(c==='kill'){let n=0;for(const z of [...Z])if(Math.hypot(z.x-P.x,z.y-P.y)<700){killZ(z,0);n++}msg(`Killed ${n}.`)}
  else if(c==='killall'){let n=0;for(const z of [...Z])if(!z.dormant){killZ(z,0);n++}msg(`Killed ${n}.`)}
  else if(c==='snd'){sfx(document.getElementById('chSnd').value,1)}
  else if(c==='hb'){for(let i=0;i<4;i++){const z=spawnZombie(false,gpos());if(!z)break;const a=Math.random()*6.28;z.dormant=false;z.x=P.x+Math.cos(a)*260;z.y=P.y+Math.sin(a)*260;z.path=[];z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y}}msg('Four of them have seen you. Listen.')}
  else if(c==='mute'){toggleMute()}
  else if(c==='breach'){const w=WEAK.find(w=>w.name==='east gate');if(!BREACH.on)startBreach(w)}
  else if(c==='repair'){for(const r of WALL_REPAIRS)repairWall(r.id);msg('Every wall and the tower are repaired.')}
  else if(c==='stash'){stash=Math.max(stash,GOAL-1);msg(`Stash at ${stash} scrap for the north wall.`) }
  else if(c==='npckill'){const n=G.slice().sort((a,b)=>dist(a,P)-dist(b,P))[0];if(n)npcDie(n,0)}
  else if(c==='deaths'){CH_DEATHS=!CH_DEATHS}
  else if(c==='npcheal'){for(const n of G){n.hp=n.maxHp;n.wounds=[];n.fev=null}}
  else if(c==='restock'){for(const n of G){n.tday=null;n.tkey=null;refreshTrade(n)}msg('Traders restocked, purses refilled, wants rerolled.')}
  chRender()}
chEl.addEventListener('click',e=>{if(e.target.id==='chMap'){const r=e.target.getBoundingClientRect();chTeleport((e.clientX-r.left)/r.width*MW*TS,(e.clientY-r.top)/r.height*MH_W*TS);chRender();return}const b=e.target.closest('button');if(b&&b.dataset.c)cheatAct(b.dataset.c)});
