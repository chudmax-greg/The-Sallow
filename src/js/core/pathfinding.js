// ---------- pathfinding ----------
// scratch space covers a 512x512 tile window around the start; no walk is planned further than that in one go
const PW2=512*512,gS=new Float32Array(PW2),came=new Int32Array(PW2),stamp=new Uint32Array(PW2),closedS=new Uint32Array(PW2),wi=i=>((i/MW|0)&511)<<9|(i%MW)&511;let curStamp=0;
function findPath(sx,sy,tx,ty,pass=passZ,lim=3500){
  let a=sx/TS|0,b=sy/TS|0,c=tx/TS|0,e=ty/TS|0;
  // wedged in beside the furniture: start from the nearest tile it can step out to
  if(!pass(a,b)&&a>=0&&b>=0&&a<MW&&b<MH&&FURNT[idx(a,b)]&2){let f=0;for(const hard of [1,0]){for(let k=0;k<8&&!f;k++)if(pass(a+DX[k],b+DY[k])&&(!hard||footLine(sx,sy,navPt(a+DX[k],b+DY[k]).x,navPt(a+DX[k],b+DY[k]).y,10))){a+=DX[k];b+=DY[k];f=1}if(f)break}}
  if(!pass(a,b))return null;
  // you squeezed in where they have no room: head for the open tile with the straightest reach to you, not just any tile nearby (it could be the far side of a wall)
  if(!pass(c,e)&&c>=0&&e>=0&&c<MW&&e<MH&&FURNT[idx(c,e)]&2){let bd=1e9,B=null;for(let oy=-2;oy<=2;oy++)for(let ox=-2;ox<=2;ox++){if(!pass(c+ox,e+oy))continue;const p=navPt(c+ox,e+oy),d=Math.hypot(p.x-tx,p.y-ty)+(footLine(p.x,p.y,tx,ty,2)?0:footLine(p.x,p.y,tx,ty,0)?60:400);if(d<bd){bd=d;B=[c+ox,e+oy]}}if(B)[c,e]=B}
  if(!pass(c,e)){let f=false;for(let r=1;r<=2&&!f;r++)for(let oy=-r;oy<=r&&!f;oy++)for(let ox=-r;ox<=r&&!f;ox++)if(pass(c+ox,e+oy)){c+=ox;e+=oy;f=true}if(!f)return null}
  const win=pass===passD;   // the dead: doors take work, and a window is a way in
  const s=idx(a,b),g=idx(c,e);if(s===g)return[{...navPt(c,e)}];
  if(Math.abs(a-c)>250||Math.abs(b-e)>250)return null;curStamp++;const heap=[];
  const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;const q=heap[p];heap[p]=heap[k];heap[k]=q;k=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;const q=heap[m];heap[m]=heap[k];heap[k]=q;k=m}}return top};
  const h=i=>{const dx=Math.abs(i%MW-c),dy=Math.abs((i/MW|0)-e);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
  {const w=wi(s);stamp[w]=curStamp;gS[w]=0;came[w]=-1}push(h(s),s);let n=0;
  while(heap.length){const i=pop()[1];const wI=wi(i);if(closedS[wI]===curStamp)continue;closedS[wI]=curStamp;if(i===g)break;if(++n>lim)return null;
    const x=i%MW,y=i/MW|0,cut=FURNT[i]||bIdx[i]>=0?NAVCUT.get(i)|0:0;
    for(let k=0;k<8;k++){const ox=DX[k],oy=DY[k],nx=x+ox,ny=y+oy;if(cut>>k&1&&!(win&&!(ox&&oy)&&WINS.has(idx(nx,ny))))continue;if(nx-a>250||a-nx>250||ny-b>250||b-ny>250||!pass(nx,ny))continue;
      if(ox&&oy&&(!pass(x+ox,y)||!pass(x,y+oy)||map[idx(x+ox,y)]===T.DOOR||map[idx(x,y+oy)]===T.DOOR))continue;
      const ni=idx(nx,ny),wn=wi(ni);if(closedS[wn]===curStamp)continue;let cost=(ox&&oy)?1.414:1;if(win){const A=map[i]===T.WALL,B=map[ni]===T.WALL;if(A||B){const w=WINS.get(A?i:ni);if(ox&&oy||!w||(w.ax==='y'?ox:oy))continue;if(B)cost+=wayCost(ni)}else if(ox&&oy&&(map[idx(x+ox,y)]===T.WALL||map[idx(x,y+oy)]===T.WALL))continue;else if(map[ni]===T.DOOR)cost+=wayCost(ni)}else if(map[ni]===T.DOOR&&!doorOpen[ni])cost+=FURNT[ni]&4?45:3;
      const ng=gS[wI]+cost;if(stamp[wn]!==curStamp||ng<gS[wn]){stamp[wn]=curStamp;gS[wn]=ng;came[wn]=i;push(ng+h(ni),ni)}}}
  if(closedS[wi(g)]!==curStamp)return null;
  const out=[];let i=g;while(i!==s&&i!==-1){out.push(FURNT[i]?{...navPt(i%MW,i/MW|0)}:{x:(i%MW)*TS+16,y:(i/MW|0)*TS+16});i=came[wi(i)]}
  return out.reverse()}

