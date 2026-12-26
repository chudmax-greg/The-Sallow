// ---------- taking an old town off the map so it can be laid out again by hand ----------
// Done after the whole county is generated and signed, so nothing anywhere else moves. The town keeps its name and its place on the map; its buildings, streets, cars and trees go.
// Highways stay: any road tile on a HWY row or HWX column is left alone.
function clearTown(name){const D=DISTRICTS.find(d=>d.name===name),{x0,y0,x1,y1}=D,inR=(x,y)=>x>=x0-1&&x<=x1+1&&y>=y0-1&&y<=y1+1,drop=new Set();
  buildings.forEach((b,i)=>{if(b.upper?b.base&&inR(b.base.x,b.base.y):inR(b.x,b.y))drop.add(i)});
  const gone=new Set([...drop].map(i=>buildings[i])),next=[];let n=0;buildings.forEach((b,i)=>{next[i]=drop.has(i)?-1:n++});
  for(const b of gone)if(b.upper)for(let y=b.y;y<b.y+b.h;y++)for(let x=b.x;x<b.x+b.w;x++)map[idx(x,y)]=T.VOID;
  for(let i=0;i<bIdx.length;i++)if(bIdx[i]>=0)bIdx[i]=next[bIdx[i]];
  const cut=(L,f)=>{let j=0;for(const o of L)if(!f(o))L[j++]=o;L.length=j};
  cut(containers,c=>{const g=c.b!=null&&drop.has(c.b)||c.ty<MH_W&&inR(c.tx,c.ty);if(g)CTILE.delete(c.ty*MW+c.tx);return g});for(const c of containers)if(c.b!=null)c.b=next[c.b];
  cut(STAIRS,s=>s.ty<MH_W?inR(s.tx,s.ty):[...gone].some(b=>s.lvl===b));cut(UPZ,u=>gone.has(u));cut(cars,c=>inR(c.tx,c.ty));cut(STRUCTS,s=>inR(s.x,s.y));cut(decos,d=>inR(d.tx,d.ty));cut(pumps,p=>inR(p.x/TS,p.ty));cut(poles,p=>inR(p.x/TS,p.ty));cut(poleLines,l=>l.some(p=>inR(p.x/TS,p.ty)));
  cut(buildings,b=>gone.has(b));
  for(let y=y0-1;y<=y1+1;y++)for(let x=x0-1;x<=x1+1;x++){const k=idx(x,y);winSet.delete(k);COB[k]=0;doorOpen[k]=0;if(HWY.some(h=>y>=h&&y<h+3)||HWX.some(h=>x>=h&&x<h+3)){map[k]=T.DIRT;continue}map[k]=T.GROUND}
  clearTown.moved=i=>next[i];   // where a building's number went, for anything that remembered one
  return D}
clearTown('Hollow Creek');
