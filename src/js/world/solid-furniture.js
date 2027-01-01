// ---------- solid furniture ----------
// Furniture in the hand-drawn houses takes up floor. You and the dead walk around it; bullets, sight and sound still go over it.
// Sizes are in world/furniture-sizes.js.
const BOXES=[],BOXAT=new Map(),NAVPT=new Map(),NAVCUT=new Map(),SOLID_ZONES=[];
function addBox(x0,y0,x1,y1){const b={x0,y0,x1,y1};BOXES.push(b);for(let ty=(y0-16)/TS|0;ty<=((y1+16)/TS|0);ty++)for(let tx=(x0-16)/TS|0;tx<=((x1+16)/TS|0);tx++){const k=idx(tx,ty);if(!BOXAT.has(k))BOXAT.set(k,[]);BOXAT.get(k).push(b);FURNT[k]|=1}}
// push a walker out of any furniture it has stepped into
function resolveBoxes(e){const l=BOXAT.get(idx(e.x/TS|0,e.y/TS|0));if(!l)return;const r=e.r;
  for(const b of l){const cx=clamp(e.x,b.x0,b.x1),cy=clamp(e.y,b.y0,b.y1),ox=e.x-cx,oy=e.y-cy,d2=ox*ox+oy*oy;if(d2>=r*r)continue;
    if(d2>1e-4){const d=Math.sqrt(d2);e.x+=ox/d*(r-d);e.y+=oy/d*(r-d)}
    else{/* standing right on it (a door slammed, a save from before): out by the nearest side that is not a wall */
      let best=null;for(const [x,y] of [[b.x0-r,e.y],[b.x1+r,e.y],[e.x,b.y0-r],[e.x,b.y1+r]]){const d=Math.hypot(x-e.x,y-e.y)+(footFree(x,y,r-1)?0:1000);if(!best||d<best[0])best=[d,x,y]}e.x=best[1];e.y=best[2]}}}
// is there room to stand here? doors count as open floor, since anything can open one
function footFree(x,y,r){for(let ty=(y-r)/TS|0;ty<=((y+r)/TS|0);ty++)for(let tx=(x-r)/TS|0;tx<=((x+r)/TS|0);tx++){if(tAt(tx,ty)===T.DOOR||!solidT(tx,ty,false))continue;const dx=x-clamp(x,tx*TS,tx*TS+TS),dy=y-clamp(y,ty*TS,ty*TS+TS);if(dx*dx+dy*dy<r*r)return false}
  const l=BOXAT.get(idx(x/TS|0,y/TS|0));if(l)for(const b of l){const dx=x-clamp(x,b.x0,b.x1),dy=y-clamp(y,b.y0,b.y1);if(dx*dx+dy*dy<r*r)return false}return true}
const footLine=(x1,y1,x2,y2,r)=>{const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/4)||1;for(let i=1;i<=n;i++)if(!footFree(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n,r))return false;return true};
// can this walker go straight there without bumping furniture? away from the houses the answer is always yes, and costs nothing
function wayClear(x1,y1,x2,y2,r){for(const z of SOLID_ZONES)if(Math.max(x1,x2)>z[0]&&Math.min(x1,x2)<z[2]&&Math.max(y1,y2)>z[1]&&Math.min(y1,y2)<z[3]){
    const n=Math.ceil(Math.hypot(x2-x1,y2-y1)/6)||1;for(let i=1;i<n;i++){const x=x1+(x2-x1)*i/n,y=y1+(y2-y1)*i/n,l=BOXAT.get(idx(x/TS|0,y/TS|0));if(l)for(const b of l){const dx=x-clamp(x,b.x0,b.x1),dy=y-clamp(y,b.y0,b.y1);if(dx*dx+dy*dy<r*r)return false}}return true}return true}
const navPt=(x,y)=>NAVPT.get(idx(x,y))||{x:x*TS+16,y:y*TS+16};
// the dead go around: path to the target, cutting corners where the way is open. false when there is nothing in the way
function goAround(z,tx,ty,speed,dt){if(wayClear(z.x,z.y,tx,ty,z.r-1)&&!holeBetween(z.x,z.y,tx,ty))return false;
  z.repath-=dt;if(z.repath<=0||!z.path.length){z.repath=.35+Math.random()*.15;if(!(z.open>0))z.path=deadPath(z,tx,ty)||[]}
  while(z.path.length>1&&footLine(z.x,z.y,z.path[1].x,z.path[1].y,z.r-.5)&&map[idx(z.path[0].x/TS|0,z.path[0].y/TS|0)]!==T.DOOR)z.path.shift();
  return followPath(z,speed,dt)}
// set down the boxes for one house, then work out where in each tile there is still room to stand
function solidHouse(H){const g=H.at.ground,levels=[[g[0],g[1],H.plan.ground[0].length,H.plan.ground.length],...[H.u,H.c].filter(Boolean).map(l=>[l.x,l.y,l.w,l.h])],inside=o=>levels.some(l=>o.tx>=l[0]&&o.tx<l[0]+l[2]&&o.ty>=l[1]&&o.ty<l[1]+l[3]);
  for(const o of [...containers,...decos]){const f=FOOT[o.art]||FOOT[(o.art||o.kind).replace(/(Back|East|West)$/,'')];if(!f||o.car||!inside(o))continue;const y1=o.y+12,x0=o.x-f[0]/2;addBox(x0,y1-f[1],x0+f[0],y1)}
  for(const [tx,ty] of H.pumps||[]){const x=tx*TS+16,y=ty*TS+14;addBox(x-11,y-9,x+11,y+3);FURNT[idx(tx,ty)]|=2;SOLID_ZONES.push([x-60,y-60,x+60,y+60])}   // gas pumps: you walk around them but see past them
  for(const s of STAIRS){if(!inside(s)||s.hatch)continue;if(s.art==='StairUp')addBox(s.x-20,s.y-16,s.x+20,s.y+6);else if(s.dir==='up')addBox(s.x-16,s.y-16,s.x+16,s.y+6);else addBox(s.x-18,s.y-16,s.x+18,s.y+16)}
  for(const l of levels){SOLID_ZONES.push([l[0]*TS,l[1]*TS,(l[0]+l[2])*TS,(l[1]+l[3])*TS]);
    for(let ty=l[1];ty<l[1]+l[3];ty++)for(let tx=l[0];tx<l[0]+l[2];tx++){const k=idx(tx,ty);if(!FURNT[k]||map[k]!==T.FLOOR)continue;
      let best=null;for(let y=2;y<=30;y+=2)for(let x=2;x<=30;x+=2){const d=Math.hypot(x-16,y-16);if((!best||d<best[0])&&footFree(tx*TS+x,ty*TS+y,13.5))best=[d,x,y]}
      if(!best)FURNT[k]|=2;else if(best[0]>0)NAVPT.set(k,{x:tx*TS+best[1],y:ty*TS+best[2]})}
    for(let ty=l[1];ty<l[1]+l[3];ty++)for(let tx=l[0];tx<l[0]+l[2];tx++){const k=idx(tx,ty);if(map[k]!==T.FLOOR&&map[k]!==T.DOOR||FURNT[k]&2)continue;const a=navPt(tx,ty);let m=0;
      for(let q=0;q<8;q++){const nx=tx+DX[q],ny=ty+DY[q],n=idx(nx,ny);if(!FURNT[k]&&!FURNT[n])continue;const b=navPt(nx,ny);if(!footLine(a.x,a.y,b.x,b.y,10.5))m|=1<<q}   // a shoulder may brush a corner: they slide round it
      if(m)NAVCUT.set(k,m)}}}
// one house, or all of them. Shoving a dresser only needs its own house worked out again
function rebuildSolid(only){if(only){const L=Object.keys(only.at).map(f=>[only.at[f],only.plan[f]||only.plan.ground]);const mine=new Set();for(const [o,pl] of L)for(let y=o[1]-1;y<=o[1]+pl.length;y++)for(let x=o[0]-1;x<=o[0]+pl[0].length;x++){const k=idx(x,y);if(bIdx[k]===o[2])mine.add(k)}for(const k of mine){FURNT[k]&=4;BOXAT.delete(k);NAVPT.delete(k);NAVCUT.delete(k)}for(let i=BOXES.length-1;i>=0;i--)if(mine.has(idx((BOXES[i].x0+BOXES[i].x1)/2/TS|0,(BOXES[i].y0+BOXES[i].y1)/2/TS|0)))BOXES.splice(i,1);const n=SOLID_ZONES.length;solidHouse(only);SOLID_ZONES.length=n;if(only.b.face===3)closePockets(only);return}
  for(const k of BOXAT.keys())FURNT[k]&=4;BOXAT.clear();BOXES.length=0;NAVPT.clear();NAVCUT.clear();SOLID_ZONES.length=0;for(const H of HOUSES){solidHouse(H);if(H.b.face===3)closePockets(H)}}
// squares walled off by furniture: nothing is put there and nothing tries to walk there
function closePockets(H){for(const f in H.at){const o=H.at[f],pl=H.plan[f],all=[];pl.forEach((r,j)=>[...r].forEach((c,i)=>{const k=idx(o[0]+i,o[1]+j);if(c!=='#'&&c!=='.'&&!(FURNT[k]&2))all.push(k)}));const left=new Set(all);let best=[];while(left.size){const s=left.values().next().value,q=[s],g=[];left.delete(s);while(q.length){const k=q.pop();g.push(k);const cut=NAVCUT.get(k)||0;for(let d=0;d<4;d++){const n=k+DX[d]+DY[d]*MW;if(!left.has(n)||cut&1<<d)continue;left.delete(n);q.push(n)}}if(g.length>best.length)best=g}const ok=new Set(best);for(const k of all)if(!ok.has(k)&&map[k]===T.FLOOR)FURNT[k]|=2}}
rebuildSolid();
