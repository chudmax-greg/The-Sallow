// ---------- the wider county: highways, then towns that get denser the further you go from Warwick ----------
const DISTRICTS=[{name:'Warwick',x0:TWX0,y0:TWY0,x1:TWX1,y1:TWY1,u:.5,tier:0}];
// how dangerous a spot is: about 0 at Warwick, rising with distance in rings, close to 1 in Calder. Bigger towns add to it.
// It decides how tough the dead are, how many there are, and how good the loot is.
// early access: only the corner inside the water is open, so the whole climb from Warwick to the worst happens inside it (EA_DANGER: tiles from Warwick to the far edge, and the curve)
const EA_DANGER={span:1400,pow:1.2,ready:0};   // ready: set by world/early-access.js once the open side is known
function dangerAt(x,y){const r=Math.hypot(x-TOWN.cx,y-TOWN.cy),ea=EA_DANGER.ready;let d=ea?.02+.74*Math.pow(clamp(r/EA_DANGER.span,0,1),EA_DANGER.pow):.02+.74*Math.pow(clamp(r/3000,0,1),1.5);   // gentle through the near half of the county, steep toward the far cities
  for(const t of DISTRICTS){if(t.x0==null)continue;const dx=Math.max(t.x0-x,0,x-t.x1),dy=Math.max(t.y0-y,0,y-t.y1),dd=Math.hypot(dx,dy);if(dd<50)d=Math.max(d,d+(t.tier||0)*.09*(1-dd/50))}
  return clamp(d,0,1)}
window.FW_MAP={MW,MH_W,TS,dangerAt,districts:()=>DISTRICTS.map(d=>({name:d.name,tier:d.tier||0,x0:d.x0,y0:d.y0,x1:d.x1,y1:d.y1}))};
function urb(x,y){let u=.035;for(const d of DISTRICTS){const dx=Math.max(d.x0-x,0,x-d.x1),dy=Math.max(d.y0-y,0,y-d.y1),dd=Math.hypot(dx,dy);if(dd<40)u=Math.max(u,d.u*(1-dd/40))}return u}
const inDist=(x,y,w=0,h=0,m=4)=>DISTRICTS.some(d=>x+w>=d.x0-m&&x<=d.x1+m&&y+h>=d.y0-m&&y<=d.y1+m);
function setRoadT(x,y,t){if(x<0||y<0||x>=MW||y>=MH_W)return;const i=idx(x,y),c=map[i];if(c===T.GROUND||c===T.DIRT||c===T.FIELD||c===T.CROP||c===T.TREE||c===T.FENCE)map[i]=t}
function highway(x0,y0,x1,y1){if(y0===y1)for(let x=Math.min(x0,x1);x<=Math.max(x0,x1);x++)for(let k=0;k<3;k++)setRoadT(x,y0+k,T.DIRT);else for(let y=Math.min(y0,y1);y<=Math.max(y0,y1);y++)for(let k=0;k<3;k++)setRoadT(x0+k,y,T.DIRT)}
const freeFor=(x,y,w,h,m)=>{for(let yy=y-m;yy<y+h+m;yy++)for(let xx=x-m;xx<x+w+m;xx++){if(xx<0||yy<0||xx>=MW||yy>=MH_W)return false;const t=map[idx(xx,yy)],inside=xx>=x&&xx<x+w&&yy>=y&&yy<y+h;if(inside?t!==T.GROUND:(t===T.WALL||t===T.DOOR||t===T.FLOOR||t===T.STRUCT||t===T.CAR||t===T.PAL||t===T.RAIL))return false}return true};
