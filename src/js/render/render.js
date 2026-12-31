// ---------- render ----------
// your own lantern's reach, drawn small and stretched so the edge it leaves on the dark is soft
const LAMPC=document.createElement('canvas'),LAMPG=LAMPC.getContext('2d');
function softLamp(poly,px,py,R0,a){const q=4,n=Math.ceil(R0*2/q)+8,ox=px-R0-16,oy=py-R0-16;if(LAMPC.width!==n+8){LAMPC.width=LAMPC.height=n+8}const g=LAMPG;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,n+8,n+8);g.setTransform(1/q,0,0,1/q,-ox/q,-oy/q);
  g.save();g.beginPath();for(let k=0;k<poly.length;k+=2){const X=poly[k]-cx,Y=poly[k+1]-cy;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();const f=g.createRadialGradient(px,py,0,px,py,R0);f.addColorStop(0,`rgba(0,0,0,${a})`);f.addColorStop(.5,`rgba(0,0,0,${a*.78})`);f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.fill();g.restore();
  lx.save();lx.imageSmoothingEnabled=true;lx.drawImage(LAMPC,ox,oy,(n+8)*q,(n+8)*q);lx.restore()}
let vX=0,vY=0;   // the world spot at the top left of the window
function render(){zoomTick();sprBudget=performance.now()+4;buildLights();
  const vw=LW,vh=LH,mx=(LW-ZW)/2,my=(LH-ZH)/2,ww=MW*TS,wh=(P.lvl?MH:MH_W)*TS;
  P._aimK=(P._aimK||0)+((P.aiming?1:0)-(P._aimK||0))*.12;const lead=.15+(AIM_CFG.lead-.15)*P._aimK;   // aiming leans the view toward the cursor
  cam.x=clamp(P.x-vw/2+(mouse.sx-VW/2)/KS*lead,-mx,ww-vw+mx);cam.y=clamp(P.y-24-vh/2+(mouse.sy-VH/2)/KS*lead,-my,wh-vh+my);
  cam.x+=(Math.random()-.5)*shake;cam.y+=(Math.random()-.5)*shake;cx=Math.round(cam.x);cy=Math.round(cam.y);
  vX=cx+mx;vY=cy+my;mouse.wx=vX+mouse.sx/KS;mouse.wy=vY+mouse.sy/KS;
  lc.setTransform(RS,0,0,RS,0,0);lc.imageSmoothingEnabled=false;if(LW>MW*TS||LH>MH*TS)rect(0,0,LW,LH,'#0a0908');
  drawFloor(cx,cy);
  const tallHere=grassFrame(cx,cy,vw,vh);
  for(const it of items)if(it.x>cx-40&&it.x<cx+LW+40&&it.y>cy-40&&it.y<cy+LH+40)(MELEE[it.kind]||it.kind==='arrows')?drawItemW(it):(ITEMS[it.kind]||it.kind==='pack'||it.kind==='cash'||isG(it.kind))?drawIconItem(it):drawItem(it);
  const x0=Math.max(0,Math.floor(cx/TS)-2),x1=Math.min(MW-1,Math.floor((cx+vw)/TS)+2),y0=Math.max(0,Math.floor(cy/TS)-1),y1=Math.min(MH-1,Math.floor((cy+vh)/TS)+3);
  const pB=P.dead&&!P.fall?-1:bIdx[idx(P.x/TS|0,P.y/TS|0)];   // keep the roof off while you watch yourself fall
  drawWet(cx,cy,pB);castShadows(cx,cy,pB);const rowsE={};const addE=(r,f,y)=>{(rowsE[r]||(rowsE[r]=[])).push([y,f])};visionFrame(cx,cy);
  if(!P.dead||P.fall)addE(P.y/TS|0,drawPlayer,P.dead?P.y-40:P.y);
  for(const z of Z)if(z.x>cx-60&&z.x<cx+vw+60&&z.y>cy-60&&z.y<cy+vh+200)addE(z.y/TS|0,()=>drawZombieV(z),z.y);
  fallsTick();for(const c of ZFALL){const z=c.z;if(z.x>cx-90&&z.x<cx+vw+90&&z.y>cy-60&&z.y<cy+vh+120&&(c.done||seesClear(z.x,z.y)))addE(z.y/TS|0,()=>drawFall(c),c.done?z.y-40:z.y)}
  for(const g of G)if(g.x>cx-80&&g.x<cx+vw+80&&g.y>cy-40&&g.y<cy+vh+140)addE(g.y/TS|0,()=>drawIfSeen(g,()=>drawNPC(g)),g.y);
  for(const o of OUTLAWS)if(!o.dead)addE(o.y/TS|0,()=>{if(!seesClear(o.x,o.y))return;drawNPC(o);if(o.boss){const [bx,by]=scr(o.x,o.y);rect(bx-4,by-84,8,3,'#c0301c');rect(bx-2,by-88,4,4,'#c0301c')}},o.y);
  for(const h of HUNTERS)addE(h.y/TS|0,()=>{drawNPC(h);const [hx,hy]=scr(h.x,h.y);rect(hx-5,hy-84,10,3,'#c8b070');rect(hx-2,hy-88,4,4,'#c8b070')},h.y);
  for(const v of VAGRANTS)addE(v.y/TS|0,()=>{drawNPC(v);const [vx,vy]=scr(v.x,v.y);rect(vx-4,vy-84,8,3,'#8a7a58')},v.y);
  if(PRISONER&&!PRISONER.anim)addE(PRISONER.y/TS|0,()=>{drawNPC(PRISONER);const [px2,py2]=scr(PRISONER.x,PRISONER.y);rect(px2-4,py2-84,8,3,'#c8b070')},PRISONER.y);
  if(EXEC_A)addE((GALLOWS.y+30)/TS|0,drawExecAnim,GALLOWS.y+30);
  for(const p of PAPERS)if(!p.flat&&!P.notes.includes(p.n)&&Math.abs(p.x-cx-vw/2)<vw/2+20&&Math.abs(p.y-cy-vh/2)<vh/2+20&&bIdx[idx(p.x/TS|0,p.y/TS|0)]===bIdx[idx(clamp(P.x/TS|0,0,MW-1),clamp(P.y/TS|0,0,MH-1))])addE(p.y/TS|0,()=>{const [x,y]=scr(p.x,p.y);rect(x-6,y-5,12,9,'#0e0b09');rect(x-5,y-4,10,7,'#d8ccb0');rect(x-4,y-2,8,1,'#8a7a5c');rect(x-4,y,6,1,'#8a7a5c')},p.y);
  for(const l of LOST)if(l.state==='dead'&&Math.abs(l.x-cx-vw/2)<vw/2+80&&Math.abs(l.y-cy-vh/2)<vh/2+80)addE(l.y/TS|0,()=>drawBody({x:l.x,y:l.y,look:l.look,id:8700+l.id,dir:l.id%2?1:-1,kind:'ground',meth:'shot'}),l.y);
  for(const r of RADIOS)if(Math.abs(r.x-cx-vw/2)<vw/2+20&&Math.abs(r.y-cy-vh/2)<vh/2+40&&r.b===bIdx[idx(clamp(P.x/TS|0,0,MW-1),clamp(P.y/TS|0,0,MH-1))])addE(r.y/TS|0,()=>drawRadio(r),r.y);
  for(const h of HAP)if(Math.abs(h.x-cx-vw/2)<vw/2+240&&Math.abs(h.y-cy-vh/2)<vh/2+240){addE(h.y/TS|0,()=>drawHap(h),h.y);if(h.kind!=='person')drawScene(h,addE)}
  for(const b of CORPSES)if(Math.abs(b.x-cx-vw/2)<vw/2+80&&Math.abs(b.y-cy-vh/2)<vh/2+80)addE(b.y/TS|0,()=>{drawBody(b);if(!P.notes.includes(b.n)){const [nx,ny]=scr(b.x,b.y);rect(nx-4,ny-16,9,7,'#0e0b09');rect(nx-3,ny-15,7,5,'#d8ccb0');rect(nx-2,ny-13,5,1,'#8a7a5c')}},b.y);
  drawFallenAll(cx,cy,vw,vh,addE);
  drawWokeCamp(addE);
  if(NIGHT){if(Math.abs(NIGHT_SAFE.x-P.x)<900&&nIn(P))addE(NIGHT_SAFE.ty,drawNightSafe,NIGHT_SAFE.y);if(NIGHT.body)addE(NIGHT.body.y/TS|0,()=>drawBody({...NIGHT.body,id:8899,kind:'ground',meth:'shot'}),NIGHT.body.y)}
  for(const b of BODIES)addE(b.y/TS|0,()=>drawBody(b),b.y);
  if(BLEED)addE(BLEED.y/TS|0,drawBleed,BLEED.y);
  for(const a of ARRIVE.list)addE(a.y/TS|0,()=>{drawNPC({...a,hp:100,maxHp:100,hurtT:0});const [ax,ay]=scr(a.x,a.y);rect(ax-4,ay-84,8,3,'#9fb08a')},a.y);
  for(let r=y0;r<=y1;r++){for(let gb=x0>>5;gb<=x1>>5;gb++){const GR=grassBlock(gb,r>>5),gr=r&31;for(const g of GR.g[gr])if(g.x>cx-20&&g.x<cx+vw+20)addE(r,()=>{const [x,y]=scr(g.x,g.y);lc.drawImage(GRASS[g.v][Math.sin(now*1.6+g.x*.05)>.2?1:0],x-9,y-21)},g.y);
    for(const cp of GR.c[gr])if(cp.x>cx-24&&cp.x<cx+vw+24)addE(r,()=>{const [x,y]=scr(cp.x,cp.y);lc.drawImage(CORN[cp.v][Math.sin(now*1.3+cp.x*.03)>.3?1:0],x-34,y-92,68,96)},cp.y);
    for(const b of GR.b[gr])if(b.x>cx-40&&b.x<cx+vw+40)addE(r,()=>{const [x,y]=scr(b.x,b.y);lc.drawImage(BUSHES[b.v],x-21,y-28)},b.y)}
    for(const gp of gardenRows[r])if(gp.x>cx-30&&gp.x<cx+vw+30)addE(r,()=>{const [x,y]=scr(gp.x,gp.y);lc.drawImage(GREENS[gp.v][gp.s],x-17+gp.o,y-40,34,42)},gp.y)}
  if(tallHere)for(let gy=Math.max(0,(cy>>4)-1);gy<=(cy+vh>>4)+3;gy++)addE(gy>>1,()=>drawGrassRow(gy,cx,vw),gy*16+13);
  const vis=(x,y,m=60)=>x>cx-m&&x<cx+vw+m&&y>cy-m&&y<cy+vh+m+90;
  const bx0=cx-60,bx1=cx+vw+60,by0=cy-60,by1=cy+vh+150,DARK=darkRooms();nearConts(bx0,by0,bx1,by1,c=>{if(!vis(c.x,c.y)||(DARK.get(idx(c.tx,c.ty))||0)>.9)return;if(!c.car&&!c.hidden&&!c.wagon)addE(c.ty,()=>drawContainer(c),c.y-1);else if(c.wagon)addE(c.ty,()=>drawContainer(c),c.y+8)});
  nearStair(bx0,by0,bx1,by1,st=>{if(vis(st.x,st.y))addE(st.ty,()=>drawStairs(st),st.y-14)});
  nearCars(cx-200,cy-200,cx+vw+200,cy+vh+290,c=>{if(!vis(c.tx*TS,c.ty*TS,200))return;const by=c.ty+(c.h?1:3);addE(by,()=>{const s=W2.CARS2[(c.v+c.tx)%5][c.h?0:1],[x,y]=scr(c.tx*TS,by*TS+TS);lc.drawImage(s,x-6,y-s.lh*2+12,s.lw*2,s.lh*2)},by*TS+30)});
  for(const pl of poles)if(pl.x>cx-40&&pl.x<cx+vw+40&&pl.y>cy-20&&pl.y<cy+vh+100)addE(pl.ty,()=>{const [x,y]=scr(pl.x,pl.y);lc.drawImage(W2.POLE,x-20,y-152,40,156)},pl.y);
  for(const pu of pumps)if(vis(pu.x,pu.y,80))addE(pu.ty,()=>{const [x,y]=scr(pu.x,pu.y);lc.drawImage(W2.PUMP,x-14,y-84,28,88)},pu.y);
  for(const m of mills)if(m.x>cx-80&&m.x<cx+vw+80&&m.y>cy-20&&m.y<cy+vh+240)addE(m.ty,()=>{const [x,y]=scr(m.x,m.y);const fr=W2.MILLS[Math.floor(now*3+m.ph)%4];lc.drawImage(fr,x-48,y-236,96,240)},m.y);
  nearStruct(cx-420,cy-420,cx+vw+420,cy+vh+560,st=>{const bx=(st.x+st.w/2)*TS,byy=(st.y+st.h)*TS,spr=STRUCT_SPR[st.kind],k=STRUCT_K[st.kind]||1;if(!spr||bx<cx-spr.lw*k||bx>cx+vw+spr.lw*k||byy<cy-10||byy-spr.lh*k>cy+vh+40)return;addE(st.y+st.h-1,()=>{const [x,y]=scr(bx,byy);lc.drawImage(spr,Math.round(x-spr.lw*k/2),Math.round(y-spr.lh*k+4),spr.lw*k,spr.lh*k)},byy-1)});
  for(const s of stations)if(!s.hidden&&vis(s.x,s.y))addE(s.y/TS|0,()=>drawStation(s),s.y);
  for(const t of torches)if(vis(t.x,t.y,80))addE(t.y/TS|0,()=>drawTorch(t),t.y);
  for(const s of STREET_SIGNS)if(vis(s.x,s.y,90))addE(s.ty,()=>drawStreetSign(s),s.y);
  addE(FIRE.y/TS|0,drawFire,FIRE.y);
  for(const b of BURNS)if(vis(b.x,b.y,80))addE(b.y/TS|0,()=>drawBurn(b),b.y);
  for(const d of decos)if(!d.hidden&&!d.gone&&vis(d.x,d.y)&&!((DARK.get(idx(d.tx,d.ty))||0)>.9))addE(d.ty,()=>drawContainer(d),d.kind==='Rug'?d.y-40:d.y-1);
  for(const pr of PROPS)if(pr.x>cx-30&&pr.x<cx+vw+30&&pr.y>cy-10&&pr.y<cy+vh+60)addE(pr.ty,()=>{const sp=STRUCT_SPR[pr.kind],[x,y]=scr(pr.x,pr.y);lc.drawImage(sp,x-sp.lw*.8,y-sp.lh*1.6+2,sp.lw*1.6,sp.lh*1.6)},pr.y);
  if(WARCH_Y>cy-40&&WARCH_Y<cy+vh+240)addE(NW.y,drawArch,(NW.y+1)*TS+1);
  for(const H of HOUSES)if(buildings[pB]!==H.b)for(const b of H.wing?[H.b,H.wing]:[H.b]){const y=(b.y+b.h)*TS+b.porchOut;if(b.x*TS<cx+vw+60&&(b.x+b.w)*TS>cx-60&&y>cy-20&&y<cy+vh+220)addE(y/TS|0,()=>drawFrontPosts(b),y)}
  if(!P.lvl)for(const m of marks())if(m.x>cx-300&&m.x<cx+vw+300&&m.y>cy-10&&m.y<cy+vh+90&&!(m.H&&!m.fence&&buildings[pB]===m.H.b))addE(m.y/TS|0,()=>drawMark(m),m.y);
  warmFronts();
  const inHouse=pB>=0&&!!buildings[pB].house,prow=P.y/TS|0;const roofRects=[],SEEN_D=hiddenDoors();const roofRow={};nearBld(cx-660,cy-1100,cx+vw+60,cy+vh+640,b=>{const i=b._i;if(i!==pB&&!b.upper&&!(b.roofOf&&pB>=0&&b.roofOf===buildings[pB]))(roofRow[b.y+b.h-1]||(roofRow[b.y+b.h-1]=[])).push([b,i])});
  for(let r=y0;r<=Math.min(MH-1,y1+30);r++){
    if(r<=y1)for(let x=x0;x<=x1;x++){const ti=idx(x,r),t=map[ti];if(bIdx[ti]>=0&&bIdx[ti]!==pB&&buildings[bIdx[ti]].face===3)continue;if(inHouse&&bIdx[ti]===pB&&(t===T.WALL||t===T.DOOR)){t===T.WALL?houseWall(x,r,prow):houseDoor(x,r,prow);continue}const cut=pB>=0&&bIdx[ti]===pB&&(t===T.WALL||t===T.DOOR)&&!wallish(tAt(x,r+1))&&!(map[idx(x,r+1)]===T.FLOOR&&bIdx[idx(x,r+1)]===pB);if(t===T.WALL)cut?drawWallCut(x,r):drawWall(x,r);else if(t===T.FENCE)drawFence(x,r);else if(t===T.PAL)drawWall(x,r);else if((GSHUT||BITE_GATE)&&gateBlocks(ti))drawGate(x,r);else if(t===T.DOOR)drawDoor(x,r,cut);else if(t===T.TREE){const [px,py]=scr(x*TS,r*TS),tr=treeOf(idx(x,r));const tx0=px+16-tr.width,ty0=py+31-tr.height*2,tw2=tr.width*2,th2=tr.height*2,[ppx,ppy]=scr(P.x,P.y);let fade=ppx>tx0+6&&ppx<tx0+tw2-6&&ppy>ty0+20&&ppy<py+20;if(!fade)for(const z of Z){if(z.state!=='chase')continue;const [zx,zy]=scr(z.x,z.y);if(zx>tx0+6&&zx<tx0+tw2-6&&zy>ty0+20&&zy<py+20){fade=true;break}}if(fade)lc.globalAlpha=.42;lc.drawImage(tr,tx0,ty0,tw2,th2);lc.globalAlpha=1}}
    const es=rowsE[r];if(es){es.sort((a,b)=>a[0]-b[0]);for(const e of es){try{e[1]()}catch(err){lc.setTransform(RS,0,0,RS,0,0);lc.globalAlpha=1;lc.globalCompositeOperation='source-over';if(!drawErrSeen){drawErrSeen=1;console.error('draw error (skipped one sprite):',err)}}}}
    if(DARK.size&&r<=y1+4)for(let x=x0;x<=x1;x++){const a=DARK.get(idx(x,r));if(a)drawDark(x,r,a,prow)}
    if(roofRow[r])for(const [b,bi] of roofRow[r]){const [bx,by]=scr(b.x*TS,b.y*TS);if(bx-8<LW&&bx+b.w*32+8>0&&by-60-(b.up||0)<LH&&by+b.h*32>0){const [ppx,ppy]=scr(P.x,P.y),behind=!P.dead&&P.y<(b.y+b.h-1)*TS&&ppx>bx-6&&ppx<bx+b.w*32+6&&ppy-60<by+(b.h-1)*32&&ppy>by-90-WEX-(b.up||0);if(behind&&b.house&&b.back){for(const [ty,h,al] of [[0,by-70,.55],[by-70,LH,1]]){lc.save();lc.beginPath();lc.rect(0,ty,LW,Math.max(0,h));lc.clip();roofCut(b,bi,al,SEEN_D);lc.restore()}lc.globalAlpha=1}else roofCut(b,bi,behind&&!b.house?.55:1,SEEN_D);{const im=roofImg(bi);roofRects.push([bx-4,by-90-WEX-(b.up||0),im.width,im.height+(b.up||0),(b.y+b.h-1)*TS,b.house])}if(b.sign&&b.signDoor){if(!b.signC)b.signC=W2.signBoard(b.sign,b.signSeed);const sc=b.signC,d=b.signDoor,sy=(d.side===0?b.y:b.y+b.h-1)*TS+(b.signDy||0),[x,y]=scr(d.x*TS+16,sy);rect(Math.round(x-sc.lw/2)+3,y-62,1,6,'#1a1410');rect(Math.round(x+sc.lw/2)-4,y-62,1,6,'#1a1410');lc.drawImage(sc,Math.round(x-sc.lw/2),y-78,sc.lw,sc.lh)}}}}
  if(P.lvl){const L=P.lvl,[ax,ay]=scr(L.x*TS-6,L.y*TS-64-WEX-12),[bx2,by2]=scr((L.x+L.w)*TS+6,(L.y+L.h)*TS+10);lc.fillStyle='#050506';lc.fillRect(0,0,LW,Math.max(0,ay));lc.fillRect(0,by2,LW,LH);lc.fillRect(0,ay,Math.max(0,ax),by2-ay);lc.fillRect(bx2,ay,LW,by2-ay)}
  const silhouette=(e,col,hs)=>{const S=e._sil;if(!S||S[3]!==now)return;const [spc,sx,sy,,wy]=S;
    for(const [rx,ry,rw,rh,row,hs2] of roofRects){if(hs&&!hs2||wy>=row||sx+(S[5]||46)<rx||sx>rx+rw||sy+(S[6]||72)<ry||sy>ry+rh)continue;
      lc.save();lc.beginPath();lc.rect(rx,ry,rw,rh);lc.clip();lc.globalAlpha=.42;lc.drawImage(silOf(spc,col),sx,sy,S[5]||46,S[6]||72);lc.restore()}};
  if(roofRects.length){silhouette(P,'#d8cfbd');for(const z of Z)if(z._live&&Math.hypot(z.x-P.x,z.y-P.y)<260)silhouette(z,'#7a5a4a',1)}
  lc.strokeStyle='rgba(16,12,10,.85)';lc.lineWidth=.5;for(const [a,b] of poleLines){if(Math.max(a.x,b.x)<cx-20||Math.min(a.x,b.x)>cx+vw+20||Math.max(a.y,b.y)<cy-100||Math.min(a.y,b.y)>cy+vh+100)continue;for(const [o1,o2] of [[-8.5,-8.5],[8.5,8.5],[-4.5,-4.5]]){const [x1,y1]=scr(a.x+o1*2,a.y-142),[x2,y2]=scr(b.x+o2*2,b.y-142);lc.beginPath();lc.moveTo(x1,y1);lc.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+9,x2,y2);lc.stroke()}}
  for(const p of parts)if(!p.glow){const [x,y]=scr(p.x,p.y);rect(x,y,2,2,p.c)}
  for(const f of FLARES){const [x,y]=scr(f.x,f.y);rect(x-2,y-2,4,3,'#ff5a2a');rect(x-1,y-3,2,2,'#fff0c0')}
  for(const p of projectiles){if(p.k==='flare'){const [x,y]=scr(p.x,p.y-(p.h||0)-14);rect(x-1,y-1,3,3,'#ff7a3a');continue}if(p.k==='arrow'){const [x,y]=scr(p.x,p.y-22);rect(x-8,y+20,16,2,'rgba(0,0,0,.25)');wshape('arrow',x,y,p.a)}else{const [x,y]=scr(p.x,p.y-(p.h||0)-14);const [sx2,sy2]=scr(p.x,p.y);rect(sx2-5,sy2,10,2,'rgba(0,0,0,.3)');wshape('brick',x,y,p.t*14)}}
  drawFlies();
  // mist (only shows where light reaches it)
  // fog is soft, so it's built at world resolution and laid over the scene in one pass
  if(!fogPat2)fogPat2=fgx.createPattern(fogC,'repeat');fgx.setTransform(1,0,0,1,0,0);fgx.clearRect(0,0,LW,LH);fgx.fillStyle=fogPat2;
  fgx.globalAlpha=.11+WX_CFG.fogAlpha*WX.fog;fgx.translate(-((cx+now*9)%256),-((cy+now*4)%256));fgx.fillRect(0,0,LW+512,LH+512);fgx.setTransform(1,0,0,1,0,0);
  fgx.globalAlpha=.07+WX_CFG.fogAlpha*.7*WX.fog;fgx.translate(-((cx*1.1-now*6+128)%256+256)%256,-((cy*1.1+now*2)%256+256)%256);fgx.fillRect(0,0,LW+512,LH+512);fgx.setTransform(1,0,0,1,0,0);fgx.globalAlpha=1;

  shadeOver(roofRects);drawOcclusion(cx,cy);
  // light: gray overcast days, dim rooms, cold black nights with a warm lantern that is blocked by walls
  const DL=daylight()*wxLight(),inDoors=pB>=0||!!P.lvl,FK=LTN.k();SUN_C=FK>DL?'150,176,214':'190,140,72';lampsTick();lx.globalCompositeOperation='source-over';lx.clearRect(0,0,LW,LH);lx.fillStyle=`rgba(${4+14*DL|0},${6+16*DL|0},${12+18*DL|0},${(.97-(inDoors?.5-SHADE.room:.75)*DL)*(1-FK*(inDoors?.22:.93))})`;lx.fillRect(0,0,LW,LH);lx.globalCompositeOperation='destination-out';
  const flick=Math.sin(now*7)*5+Math.random()*4,lowF=P.fuel<15?.55+.45*P.fuel/15-(Math.random()<.06?.2:0):1,LR=P.lampOn?(236+flick)*lowF:78;let poly=null;
  const cut=(x,y,rr,a,soft=.55)=>{const g=lx.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,`rgba(0,0,0,${a})`);g.addColorStop(soft,`rgba(0,0,0,${a*.78})`);g.addColorStop(1,'rgba(0,0,0,0)');lx.fillStyle=g;lx.fillRect(x-rr,y-rr,rr*2,rr*2)};
  if(!P.dead){const [px,py]=scr(P.x,P.y-12);poly=visPoly(P.x,P.y-12,LR);softLamp(poly,px,py,LR,P.lampOn?1:.62);cut(px,py,34,.85,.6)}
  const others=nearLights(roofRects);for(const [wx,wy,rr,a,pl] of others){const [x,y]=scr(wx,wy);lx.save();clipLight(lx,pl);offRoofs(lx,pl);cut(x,y,rr,a);lx.restore()}   // render/lamplight.js: every flame stops at walls
  for(const q of roofRects){const [x,y,w,h]=roofBox(q);lx.fillStyle='rgba(0,0,0,.13)';lx.fillRect(x,y,w,h)}   // enough sky on the shingles to tell a roof from the dark
  windowLight(0);
  roomDaylight(Math.max(DL,FK),0);
  // vignette and film grain ride along in the light mask instead of costing their own full-screen passes
  lx.globalCompositeOperation='destination-out';lx.globalAlpha=.9;lx.drawImage(fogCv,0,0);lx.globalAlpha=1;lx.globalCompositeOperation='source-over';lx.globalAlpha=1-(.6-SHADE.vig)*DL;lx.drawImage(vigC,mx,my,ZW,ZH);lx.globalAlpha=1;if(!grainPat2)grainPat2=lx.createPattern(noiseC,'repeat');lx.save();lx.globalAlpha=.025;lx.translate(R(0,95),R(0,95));lx.fillStyle=grainPat2;lx.fillRect(-96,-96,LW+192,LH+192);lx.restore();
  if(!CHEAT.bright)lc.drawImage(lightC,0,0);if(!(pB>=0||P.lvl)){drawFogWash(lc,LW,LH);drawRain(lc,LW,LH);flashWash(FK)}   /* rain falls over everything outdoors, after the light */
  // flame colors what it falls on instead of only uncovering it
  {const dye=(x,y,rr,a)=>{const g=lc.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,`rgba(255,170,86,${a})`);g.addColorStop(.45,`rgba(232,136,62,${a*.8})`);g.addColorStop(1,'rgba(150,60,20,0)');lc.fillStyle=g;lc.fillRect(x-rr,y-rr,rr*2,rr*2)},trace=(p)=>{lc.beginPath();for(let k=0;k<p.length;k+=2){const X=p[k]-cx,Y=p[k+1]-cy;k?lc.lineTo(X,Y):lc.moveTo(X,Y)}lc.closePath();lc.clip()},NK=1-.9*DL;
    lc.save();lc.globalCompositeOperation='overlay';
    if(poly&&P.lampOn){const [px,py]=scr(P.x,P.y-12);lc.save();trace(poly);dye(px,py,LR,LOOK2.lampWarm*NK);lc.restore()}
    for(const [wx,wy,rr,a,pl] of others){const [x,y]=scr(wx,wy);lc.save();clipLight(lc,pl);offRoofs(lc,pl);dye(x,y,rr,LOOK2.flameWarm*a*NK);lc.restore()}lc.restore()}
  lc.save();lc.globalCompositeOperation='lighter';
  roomDaylight(Math.max(DL,FK),1);windowLight(1);
  const glow=(x,y,rr,c)=>{const g=lc.createRadialGradient(x,y,0,x,y,rr);g.addColorStop(0,c);g.addColorStop(1,'rgba(0,0,0,0)');lc.fillStyle=g;lc.fillRect(x-rr,y-rr,rr*2,rr*2)};
  if(poly&&P.lampOn){const [px,py]=scr(P.x,P.y-12);lc.save();lc.beginPath();for(let k=0;k<poly.length;k+=2){const X=poly[k]-cx,Y=poly[k+1]-cy;k?lc.lineTo(X,Y):lc.moveTo(X,Y)}lc.closePath();lc.clip();glow(px,py,LR*.85,`rgba(120,64,22,${.2*(1-.8*DL)})`);lc.restore()}
  for(const [wx,wy,rr,,pl] of others){const [x,y]=scr(wx,wy);lc.save();clipLight(lc,pl);offRoofs(lc,pl);glow(x,y,rr*.8,`rgba(130,60,18,${.2*(1-.75*DL)})`);lc.restore()}lc.restore();
  // bandits warn you before they fire: a dashed line grows brighter as the shot gets close
  for(const o of OUTLAWS)if(!o.dead&&o.aimT>0&&o.aimTarget&&o.aimA!=null){const [ox,oy]=scr(o.x,o.y-22);if(ox<-60||ox>LW+60||oy<-60||oy>LH+60)continue;
    const prog=1-clamp(o.aimT/Math.max(.001,o.aimDur||1),0,1),al=.16+.5*prog*(.72+.28*Math.sin(now*24));
    const len=Math.min(480,Math.max(60,Math.hypot(o.aimTarget.x-o.x,o.aimTarget.y-o.y)));
    lc.save();lc.strokeStyle=`rgba(255,96,54,${al})`;lc.lineWidth=1;lc.setLineDash([6,5]);lc.beginPath();lc.moveTo(ox,oy);lc.lineTo(ox+Math.cos(o.aimA)*len,oy+Math.sin(o.aimA)*len);lc.stroke();lc.setLineDash([]);
    lc.fillStyle=`rgba(255,140,70,${.35+.55*prog})`;lc.fillRect(Math.round(ox)-3,Math.round(oy)-62,6,2);lc.fillRect(Math.round(ox)-1,Math.round(oy)-67,2,4);lc.restore()}
  // things that read in the dark
  for(const t of tracers){const [a,b]=scr(t.x1,t.y1),[c,d]=scr(t.x2,t.y2);seg(a,b,c,d,t.g?'rgba(200,216,255,.5)':'rgba(255,200,120,.45)',2);seg(a,b,c,d,t.g?'#e0eaff':'#fff0c8')}
  drawArrange();
  {const w=curW();if(!P.dead&&!ARR.on&&w&&w.type==='melee'&&!handsEmpty()&&!MENU.open){let bz=null,bp=null,bd=170;for(const z of Z){const p=cursorPart(z);if(!p)continue;const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<bd){bd=d;bz=z;bp=p}}
    if(bz){const sc=bz.sc||1,low=bz.dormant||bz.downT>0||bz.crawler,b=bp==='head'?[bz.x-7*sc,bz.y-64*sc,14*sc,14*sc]:low?[bz.x-15*sc,bz.y-14,30*sc,14]:bp==='legs'?[bz.x-11*sc,bz.y-24*sc,22*sc,26*sc]:[bz.x-11*sc,bz.y-50*sc,22*sc,26*sc],[x0,y0]=scr(b[0],b[1]),W2=Math.round(b[2]),H2=Math.round(b[3]),c=bp==='head'?'rgba(255,110,80,.9)':'rgba(240,220,170,.75)',L=3;   // corner brackets on the part your swing will take
      for(const [cx2,cy2,dx,dy] of [[x0,y0,1,1],[x0+W2,y0,-1,1],[x0,y0+H2,1,-1],[x0+W2,y0+H2,-1,-1]]){rect(Math.min(cx2,cx2+dx*L),cy2-(dy<0?1:0),L,1,c);rect(cx2-(dx<0?1:0),Math.min(cy2,cy2+dy*L),1,L,c)}}}}
  if(P.aiming&&!P.dead){const w=curW(),rg=w.type==='bow'?420:(w.range||650),ht=w.type==='gun'?shotTarget(P.aim,rg):null,len=ht?ht.t:Math.min(rg,Math.hypot(mouse.wx-P.x,mouse.wy-(P.y-22))),ox=P.x+Math.cos(P.aim)*24,oy=P.y-22+Math.sin(P.aim)*24;   // the aim line: dims with distance, reddens on a head
    lc.save();lc.globalAlpha=.18+.22*P.focus;const col=ht&&ht.head?'#ff5a3c':ht?'#f0d8a8':'#d8cfbd';for(let t=24;t<len;t+=9){const [a2,b2]=scr(P.x+Math.cos(P.aim)*t,P.y-22+Math.sin(P.aim)*t);rect(a2,b2,1,1,col);if(t+4<len){const [a3,b3]=scr(P.x+Math.cos(P.aim)*(t+3),P.y-22+Math.sin(P.aim)*(t+3));rect(a3,b3,1,1,col)}}
    if(ht){const [hx,hy]=scr(P.x+Math.cos(P.aim)*len,P.y-22+Math.sin(P.aim)*len);lc.globalAlpha=.85;rect(hx-1,hy-1,3,3,col)}lc.restore()}
  for(const p of parts)if(p.glow){const [x,y]=scr(p.x,p.y);rect(x,y,2,2,p.c)}
  if(!P.dead&&DL<.5)for(const m of motes){if(!m.set||Math.hypot(m.x-P.x,m.y-P.y)>200){const a=Math.random()*6.28,d=Math.random()*170;m.x=P.x+Math.cos(a)*d;m.y=P.y-20+Math.sin(a)*d;m.set=true}
    m.x+=Math.sin(now*m.s+m.p)*.25;m.y+=Math.cos(now*m.s*.7+m.p)*.18-.05;const dd=Math.hypot(m.x-P.x,m.y-P.y+20),al=clamp(1-dd/180,0,1)*(.35+.35*Math.sin(now*2+m.p));if(al<=.02)continue;const [x,y]=scr(m.x,m.y);lc.fillStyle=`rgba(255,232,180,${al})`;lc.fillRect(x,y,1,1)}
  for(const z of Z){if(!z._live)continue;const bi=bIdx[idx(z.x/TS|0,z.y/TS|0)];if(bi>=0&&bi!==pB)continue;const [x,y]=scr(z.x,z.y);if(x<-20||y<-20||x>LW+20||y>LH+80)continue;
    if(z.state==='chase')zEyes(z,x,y)}
  fxPresent();
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,cv.width,cv.height);ctx.setTransform(DPR,0,0,DPR,0,0);ctx.imageSmoothingEnabled=false;
  drawHUD()}

