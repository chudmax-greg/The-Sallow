// ---------- early access: the southwest corner of the county, cut off by water ----------
// The big river runs down the east side of it and the west river (WEST_RIVER in the-land.js) along the north. Every way across is down:
// the two road bridges on the west river, the rail bridge, and the ford at Harper's Ford, which is deep water now.
// OPEN_T marks every tile you can walk to from Warwick. Anything that picks a place for the player (jobs, events, packs, bounties, papers) asks openAt first.
// Runs once, after the county is built, and uses no rng, so nothing else on the map moves.
const EA={on:1,ford:{x:1874,y:1168,r:46},keep:2,blown:[]};
const OPEN_T=new Uint8Array(MW*MH_W);
const openAt=(tx,ty)=>{tx=Math.round(tx);ty=Math.round(ty);return tx>=0&&ty>=0&&tx<MW&&ty<MH_W&&OPEN_T[idx(tx,ty)]===1};
const openPx=(x,y)=>openAt(x/TS|0,y/TS|0);
{const near=(L,x,y,r)=>L.some(([a,b])=>Math.abs(a-x)<r&&Math.abs(b-y)<r&&Math.hypot(a-x,b-y)<r);
  // the bridges: every span on the west river, and every span on the big river south of where the west river joins it
  const seen=new Uint8Array(MW*MH_W);
  for(let k0=0;k0<MW*MH_W;k0++){if(map[k0]!==T.BRIDGE||seen[k0])continue;const Q=[k0];seen[k0]=1;let x0=1e9,x1=-1,y0=1e9,y1=-1,sx=0,sy=0;
    for(let q=0;q<Q.length;q++){const k=Q[q],x=k%MW,y=k/MW|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);sx+=x;sy+=y;for(const d of [1,-1,MW,-MW]){const n=k+d;if(n>=0&&n<MW*MH_W&&map[n]===T.BRIDGE&&!seen[n]){seen[n]=1;Q.push(n)}}}
    const cx=sx/Q.length,cy=sy/Q.length;if(!(near(WEST_RIVER,cx,cy,16)||cy>930&&near(RIVER,cx,cy,18)))continue;
    const across=x1-x0>y1-y0;   // the rail bridge runs across the screen, the road bridges up and down it
    for(const k of Q){const x=k%MW,y=k/MW|0,end=across?Math.min(x-x0,x1-x):Math.min(y-y0,y1-y);if(end<EA.keep)continue;map[k]=T.WATER;SPAN.delete(k);ROADT[k]=0}
    EA.blown.push({x:Math.round(cx),y:Math.round(cy),kind:across?'rail':'road'})}
  // the ford: the river took the stones
  {const F=EA.ford;for(let y=F.y-F.r;y<=F.y+F.r;y++)for(let x=F.x-F.r;x<=F.x+F.r;x++){if(x<0||y<0||x>=MW||y>=MH_W)continue;const k=idx(x,y);if(map[k]===T.FORD&&Math.hypot(x-F.x,y-F.y)<=F.r){map[k]=T.WATER;ROADT[k]=0}}EA.blown.push({x:F.x,y:F.y,kind:'ford'})}
  // what you can walk to from Warwick: everything but water and the edge of the world
  {const sx=Math.round((TOWN.x0+TOWN.x1)/2),sy=Math.round((TOWN.y0+TOWN.y1)/2),Q=new Int32Array(MW*MH_W);let h=0,t=0;const s0=idx(sx,sy);OPEN_T[s0]=1;Q[t++]=s0;
    while(h<t){const k=Q[h++],x=k%MW;for(const n of [x+1<MW?k+1:-1,x>0?k-1:-1,k+MW<MW*MH_W?k+MW:-1,k-MW]){if(n<0||OPEN_T[n])continue;const c=map[n];if(c===T.WATER||c===T.VOID)continue;OPEN_T[n]=1;Q[t++]=n}}
    EA.tiles=t}
  // places on the far side are out of reach: no job, event or paper may send you there
  for(const k in SITES){const s=SITES[k];if(s&&!openPx(s.x,s.y))delete SITES[k]}
  // and the roads no longer join across the water, so nothing walks a road that isn't there
  {const side=n=>openAt(n.x,n.y)?1:0;for(const n of ROADNET)n.to=n.to.filter(([b])=>side(ROADNET[b])===side(n))}}
EA_DANGER.ready=EA.on;
// a district is open if its middle is
const openDist=d=>!!d&&openAt(d.lx??(d.x0+d.x1)/2,d.ly??(d.y0+d.y1)/2);
