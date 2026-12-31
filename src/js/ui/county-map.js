// ---------- county map (J) ----------
const MAPW=1600,MAPH=774,MPAD=16,MIW=1568,MIH=741;
const mapView={zoom:1,cx:.5,cy:.5};let mapDrag=null;
function mapXY(wx,wy){const v=mapView;return[MPAD+((clamp(wx/(MW*TS),0,1)-(v.cx-.5/v.zoom))*v.zoom)*MIW,MPAD+((clamp(wy/(MH_W*TS),0,1)-(v.cy-.5/v.zoom))*v.zoom)*MIH]}
function clampMapView(){if(mapView.zoom<=1.001){mapView.zoom=1;mapView.cx=.5;mapView.cy=.5;return}const h=.5/mapView.zoom;mapView.cx=clamp(mapView.cx,h,1-h);mapView.cy=clamp(mapView.cy,h,1-h)}
function updateMapTools(){const z=mapView.zoom;mapZoom.textContent=z<=1.001?'1×':z.toFixed(1).replace(/\.0$/,'')+'×';mapIn.disabled=z>=3.999;mapOut.disabled=z<=1.001;mapReset.disabled=z<=1.001;mapWrap.classList.toggle('zoomed',z>1.001)}
function setMapZoom(z,clientX,clientY){if(!mapOpen)return;z=clamp(z,1,4);const old=mapView.zoom;if(Math.abs(z-old)<.001)return;let keep=false;if(clientX!=null){const r=mapCanvas.getBoundingClientRect();if(clientX>=r.left&&clientX<=r.right&&clientY>=r.top&&clientY<=r.bottom){const px=(clientX-r.left)/r.width*MAPW,py=(clientY-r.top)/r.height*MAPH,fx=(px-MPAD)/MIW,fy=(py-MPAD)/MIH;if(fx>=0&&fx<=1&&fy>=0&&fy<=1){const wx=mapView.cx+(fx-.5)/old,wy=mapView.cy+(fy-.5)/old;mapView.cx=wx-(fx-.5)/z;mapView.cy=wy-(fy-.5)/z;keep=true}}}mapView.zoom=z;if(!keep&&z<=1.001){mapView.cx=.5;mapView.cy=.5}clampMapView();renderMap()}
function resetMapView(){mapView.zoom=1;mapView.cx=.5;mapView.cy=.5;mapDrag=null;mapWrap.classList.remove('dragging');renderMap()}
function buildMapBase(){
  if(mapBaseImg)return;
  const S=2,w=Math.ceil(MW/S),h=Math.ceil(MH_W/S),c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d'),im=g.createImageData(w,h),D=im.data;
  const C={0:[196,180,142],1:[116,99,78],2:[143,103,77],3:[62,47,35],4:[88,63,40],5:[168,150,112],6:[55,42,30],7:[92,82,72],8:[107,112,78],9:[142,119,88],10:[177,163,122],11:[156,142,96],12:[128,111,84],13:[54,47,40],14:[78,57,40],15:[196,180,142],16:[104,124,122],17:[134,146,132],18:[96,72,48]};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const tx=x*S,ty=y*S,i=idx(tx,ty),hb=bIdx[i]>=0?buildings[bIdx[i]]:null,t=hb&&(hb.roofOf||hb).outlying&&!(hb.roofOf||hb).lived?0:map[i];   /* nobody put the lonely houses on a map */let c2=C[t]||C[0];
    if(SAFE[i]&&(t===0||t===1||t===5||t===9))c2=[210,189,149];
    if(t!==16&&t!==18&&!OPEN_T[i]){const g0=(c2[0]+c2[1]+c2[2])/3;c2=[g0*.62+40,g0*.6+38,g0*.58+36]}   /* beyond the water: out of reach for now, washed out like an old fold */
    const grain=(((tx*17+ty*31)%13)/13-.5)*9,o=(y*w+x)*4;
    D[o]=clamp(c2[0]+grain,0,255);D[o+1]=clamp(c2[1]+grain,0,255);D[o+2]=clamp(c2[2]+grain,0,255);D[o+3]=255;
  }
  g.putImageData(im,0,0);mapBaseImg=c;
}
function renderMap(){
  buildMapBase();
  const cv=mapCanvas,g=cv.getContext('2d'),W=cv.width,H=cv.height,z=mapView.zoom,vx0=mapView.cx-.5/z,vy0=mapView.cy-.5/z,vw=1/z,vh=1/z;
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.fillStyle='#c8b68f';g.fillRect(0,0,W,H);
  g.save();g.beginPath();g.rect(MPAD,MPAD,MIW,MIH);g.clip();
  const bw=mapBaseImg.width,bh=mapBaseImg.height;
  g.drawImage(mapBaseImg,vx0*bw,vy0*bh,vw*bw,vh*bh,MPAD,MPAD,MIW,MIH);
  // paper stains, folds and edge shading
  let rg=g.createRadialGradient(W*.2,H*.24,10,W*.2,H*.24,280);rg.addColorStop(0,'rgba(92,66,38,.13)');rg.addColorStop(1,'rgba(92,66,38,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  rg=g.createRadialGradient(W*.82,H*.74,10,W*.82,H*.74,300);rg.addColorStop(0,'rgba(80,56,30,.11)');rg.addColorStop(1,'rgba(80,56,30,0)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(70,50,30,.10)';g.lineWidth=2;g.beginPath();g.moveTo(W*.5,MPAD);g.lineTo(W*.5,MPAD+MIH);g.moveTo(MPAD,H*.5);g.lineTo(MPAD+MIW,H*.5);g.stroke();
  rg=g.createRadialGradient(W/2,H/2,Math.min(W,H)*.3,W/2,H/2,Math.max(W,H)*.62);rg.addColorStop(0,'rgba(40,26,14,0)');rg.addColorStop(1,'rgba(40,26,14,.3)');g.fillStyle=rg;g.fillRect(0,0,W,H);
  const label=(t,x,y,font,fill,align='center',halo='rgba(232,216,182,.9)',sw=4)=>{g.font=font;g.textAlign=align;g.textBaseline='middle';g.lineJoin='round';g.strokeStyle=halo;g.lineWidth=sw;g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y)};
  const placed=[];
  const addRect=(x,y,w,h,pad=3)=>placed.push({x:x-pad,y:y-pad,w:w+pad*2,h:h+pad*2});
  const hits=r=>placed.some(p=>r.x<p.x+p.w&&r.x+r.w>p.x&&r.y<p.y+p.h&&r.y+r.h>p.y);
  const inside=r=>r.x>=MPAD+3&&r.x+r.w<=MPAD+MIW-3&&r.y>=MPAD+3&&r.y+r.h<=MPAD+MIH-3;
  const cpx=W-58,cpy=64;addRect(cpx-25,cpy-25,50,52,0);
  // Warwick outline and label
  {const [x0,y0]=mapXY(TOWN.x0*TS,TOWN.y0*TS),[x1,y1]=mapXY(TOWN.x1*TS,TOWN.y1*TS);
    if(x1>MPAD&&x0<MPAD+MIW&&y1>MPAD&&y0<MPAD+MIH){
      g.strokeStyle='rgba(94,42,30,.85)';g.lineWidth=2;g.setLineDash([4,3]);g.strokeRect(x0-5,y0-5,x1-x0+10,y1-y0+10);g.setLineDash([]);
      const f='700 25px "IM Fell English",Georgia,serif';g.font=f;const tw=g.measureText('Warwick').width;let lx=Math.max(MPAD+4,x0-8),ly=y0-17;if(ly<MPAD+18)ly=y1+24;
      if(ly>=MPAD+16&&ly<=MPAD+MIH-16){label('Warwick',lx,ly,f,'#4a2118','left');addRect(lx,ly-14,tw,28,3)}
    }}
  // towns
  for(const d of DISTRICTS){if(d.name==='Warwick'||d.noMap||d.way)continue;const lx=d.lx!=null?d.lx:(d.x0+d.x1)/2,ly0=d.ly!=null?d.ly:(d.y0+d.y1)/2;const [x,y]=mapXY(lx*TS,ly0*TS);const f='italic 400 23px "IM Fell English",Georgia,serif';g.font=f;const tw=g.measureText(d.name).width;if(x<MPAD-tw/2-4||x>MPAD+MIW+tw/2+4||y<MPAD+8||y>MPAD+MIH-8)continue;let ly=y-27;if(ly-14<MPAD+3)ly=y+27;let r={x:x-tw/2,y:ly-14,w:tw,h:28};if(hits(r)&&ly+55<MPAD+MIH){ly+=54;r={x:x-tw/2,y:ly-14,w:tw,h:28}}label(d.name,x,ly,f,'#2d2116');addRect(r.x,r.y,r.w,r.h,3)}
  // waystations (squares) and worked farms (dots)
  for(const d of DISTRICTS)if(d.way){const [x,y]=mapXY(d.lx*TS,d.ly*TS);if(x<MPAD||x>MPAD+MIW||y<MPAD||y>MPAD+MIH)continue;g.fillStyle=d.way===1?'#7a2018':'#5a6a2a';g.strokeStyle='rgba(232,216,182,.9)';g.lineWidth=2;if(d.way===1){g.fillRect(x-5,y-5,10,10);g.strokeRect(x-5,y-5,10,10)}else{g.beginPath();g.arc(x,y,4.5,0,7);g.fill();g.stroke()}addRect(x-6,y-6,12,12,1);
    const f='italic 400 18px "IM Fell English",Georgia,serif';g.font=f;const tw=g.measureText(d.name).width;for(const [ox,oy] of [[0,-18],[0,18],[tw/2+12,0],[-tw/2-12,0]]){const r={x:x+ox-tw/2,y:y+oy-10,w:tw,h:20};if(inside(r)&&!hits(r)){label(d.name,x+ox,y+oy,f,d.way===1?'#5a1a12':'#3e4a1c','center','rgba(232,216,182,.9)',3.5);addRect(r.x,r.y,r.w,r.h,2);break}}}
  // rumors you have not checked yet
  for(const l of P.leads){if(l.state!=='open')continue;const [x,y]=mapXY(l.x*TS,l.y*TS);if(x<MPAD||x>MPAD+MIW||y<MPAD||y>MPAD+MIH)continue;g.beginPath();g.arc(x,y,13,0,7);g.fillStyle='rgba(160,48,28,.16)';g.fill();g.strokeStyle='#8a2a18';g.lineWidth=2;g.setLineDash([4,3]);g.stroke();g.setLineDash([]);label('?',x,y+1,'700 19px "IM Fell English",Georgia,serif','#8a2a18','center','rgba(232,216,182,.9)',3);addRect(x-13,y-13,26,26,1)}
  // the work you have in hand, where to take it when it is done, and where you left somebody
  {const mark=(wx,wy,t,c,r=14)=>{const [x,y]=mapXY(wx,wy);if(x<MPAD||x>MPAD+MIW||y<MPAD||y>MPAD+MIH)return;g.beginPath();g.arc(x,y,r,0,7);g.fillStyle='rgba(232,216,182,.75)';g.fill();g.strokeStyle=c;g.lineWidth=2.5;g.stroke();label(t,x,y+1,'700 17px "IM Fell English",Georgia,serif',c,'center','rgba(232,216,182,.9)',3);addRect(x-r,y-r,r*2,r*2,1)};
    const a=JOB.active,done=a&&a.ready||BOUNTIES.some(b=>b.state==='DONE');if(a&&!a.ready&&a.site)mark(a.site.x,a.site.y,'J','#3f5a24');if(a&&!a.ready&&a.kind==='thief'){const v=VAGRANTS.find(v=>v.name===a.who);if(v)mark(v.x,v.y,'J','#3f5a24')}
    if(BOUNTY.active)mark(BOUNTY.active.x,BOUNTY.active.y,'B','#8a2a18');if(done||P.keep.length)mark(B_AT.x,B_AT.y,'$','#7a5a12');const f=followNPC(),fl=f&&lostById(f.following);if(fl&&fl.wait)mark(f.x,f.y,f.first[0],'#4a4034')}
  // points of interest: diamonds first, then labels with leader lines where space allows
  const pois=[];
  for(const k in SITES){const s=SITES[k];if(!s)continue;const [x,y]=mapXY(s.x,s.y);if(x<MPAD-14||x>MPAD+MIW+14||y<MPAD-14||y>MPAD+MIH+14)continue;pois.push({k,x,y});
    g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle='#3f3328';g.fillRect(-3.5,-3.5,7,7);g.strokeStyle='rgba(228,211,176,.85)';g.lineWidth=1.5;g.strokeRect(-4.2,-4.2,8.4,8.4);g.restore()}
  const pf='italic 400 18px "IM Fell English",Georgia,serif';const labels=[];
  for(const p of pois){
    const txt=siteName(p.k);g.font=pf;const tw=g.measureText(txt).width,th=21,gap=7;let best=null;
    for(const gp of [gap,gap+15,gap+32,gap+52,gap+76]){
      const cands=[[p.x+gp,p.y-th/2],[p.x-gp-tw,p.y-th/2],[p.x-tw/2,p.y-gp-th],[p.x-tw/2,p.y+gp],[p.x+gp,p.y-gp-th],[p.x-tw-gp,p.y-gp-th],[p.x+gp,p.y+gp],[p.x-tw-gp,p.y+gp]];
      for(const [rx,ry] of cands){const r={x:rx,y:ry,w:tw,h:th};if(inside(r)&&!hits(r)){best=r;break}}
      if(best)break;
    }
    if(!best)continue;
    labels.push({p,txt,r:best});addRect(best.x,best.y,best.w,best.h,3);
  }
  for(const l of labels){const nx=clamp(l.p.x,l.r.x,l.r.x+l.r.w),ny=clamp(l.p.y,l.r.y,l.r.y+l.r.h);if((nx-l.p.x)**2+(ny-l.p.y)**2>100){g.strokeStyle='rgba(59,43,28,.5)';g.lineWidth=1.2;g.beginPath();g.moveTo(l.p.x,l.p.y);g.lineTo(nx,ny);g.stroke()}}
  for(const l of labels)label(l.txt,l.r.x+l.r.w/2,l.r.y+l.r.h/2,pf,'#35281c','center','rgba(232,216,182,.9)',3.5);
  g.restore();
  // compass
  g.beginPath();g.arc(cpx,cpy,23,0,7);g.fillStyle='rgba(218,200,164,.72)';g.fill();g.strokeStyle='#3a2b1c';g.lineWidth=2;g.stroke();
  g.beginPath();g.moveTo(cpx,cpy-16);g.lineTo(cpx+6,cpy+7);g.lineTo(cpx,cpy+2);g.lineTo(cpx-6,cpy+7);g.closePath();g.fillStyle='#5a2a20';g.fill();
  label('N',cpx,cpy+17,'700 12px "Pixelify Sans",monospace','#3a2b1c','center','rgba(224,208,175,.85)',3);
  g.strokeStyle='#3a2b1c';g.lineWidth=4;g.strokeRect(7,7,W-14,H-14);g.lineWidth=1.5;g.strokeRect(MPAD-2,MPAD-2,MIW+4,MIH+4);
  updateMapTools();
}
function openMap(){
  if(mapOpen||!started||P.dead||!running)return;
  if(invOpen)toggleInv(false);
  mapView.zoom=1;mapView.cx=.5;mapView.cy=.5;mapDrag=null;mapWrap.classList.remove('dragging');
  mapOpen=true;running=false;for(const k in K)K[k]=false;mouse.down=false;mapBtn.hidden=true;mapEl.hidden=false;renderMap();mapClose.focus({preventScroll:true});
}
function closeMap(){
  if(!mapOpen)return;mapOpen=false;mapEl.hidden=true;running=true;mapBtn.hidden=!started||P.dead;if(document.activeElement&&document.activeElement.blur)document.activeElement.blur();
}
mapBtn.addEventListener('click',()=>openMenu('map'));
mapClose.addEventListener('click',closeMap);
mapOut.addEventListener('click',()=>setMapZoom(mapView.zoom/1.4));
mapIn.addEventListener('click',()=>setMapZoom(mapView.zoom*1.4));
mapReset.addEventListener('click',resetMapView);
mapCanvas.addEventListener('wheel',e=>{if(!mapOpen)return;e.preventDefault();setMapZoom(mapView.zoom*(e.deltaY<0?1.2:1/1.2),e.clientX,e.clientY)},{passive:false});
mapCanvas.addEventListener('pointerdown',e=>{if(!mapOpen||mapView.zoom<=1.001||e.button!==0)return;mapDrag={id:e.pointerId,x:e.clientX,y:e.clientY};try{mapCanvas.setPointerCapture(e.pointerId)}catch(_){}mapWrap.classList.add('dragging');e.preventDefault()});
mapCanvas.addEventListener('pointermove',e=>{if(!mapDrag||e.pointerId!==mapDrag.id)return;const r=mapCanvas.getBoundingClientRect();mapView.cx-=(e.clientX-mapDrag.x)/r.width*MAPW/(MIW*mapView.zoom);mapView.cy-=(e.clientY-mapDrag.y)/r.height*MAPH/(MIH*mapView.zoom);mapDrag.x=e.clientX;mapDrag.y=e.clientY;clampMapView();renderMap()});
const endMapDrag=e=>{if(!mapDrag||e.pointerId!==mapDrag.id)return;try{mapCanvas.releasePointerCapture(mapDrag.id)}catch(_){}mapDrag=null;mapWrap.classList.remove('dragging')};
mapCanvas.addEventListener('pointerup',endMapDrag);mapCanvas.addEventListener('pointercancel',endMapDrag);
mapCanvas.addEventListener('dblclick',e=>{if(mapOpen&&mapView.zoom<4)setMapZoom(mapView.zoom*1.8,e.clientX,e.clientY)});
