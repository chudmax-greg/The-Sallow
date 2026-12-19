// ---------- pathfinding ----------
// scratch space covers a 512x512 tile window around the start; no walk is planned further than that in one go
const PW2=512*512,gS=new Float32Array(PW2),came=new Int32Array(PW2),stamp=new Uint32Array(PW2),closedS=new Uint32Array(PW2),wi=i=>((i/MW|0)&511)<<9|(i%MW)&511;let curStamp=0;
function findPath(sx,sy,tx,ty,pass=passZ,lim=3500){
  const a=sx/TS|0,b=sy/TS|0;let c=tx/TS|0,e=ty/TS|0;
  if(!pass(a,b))return null;
  if(!pass(c,e)){let f=false;for(let r=1;r<=2&&!f;r++)for(let oy=-r;oy<=r&&!f;oy++)for(let ox=-r;ox<=r&&!f;ox++)if(pass(c+ox,e+oy)){c+=ox;e+=oy;f=true}if(!f)return null}
  const s=idx(a,b),g=idx(c,e);if(s===g)return[{x:c*TS+16,y:e*TS+16}];
  if(Math.abs(a-c)>250||Math.abs(b-e)>250)return null;curStamp++;const heap=[];
  const push=(f,i)=>{heap.push([f,i]);let k=heap.length-1;while(k>0){const p=(k-1)>>1;if(heap[p][0]<=heap[k][0])break;const q=heap[p];heap[p]=heap[k];heap[k]=q;k=p}};
  const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let k=0;for(;;){const l=2*k+1,r=l+1;let m=k;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===k)break;const q=heap[m];heap[m]=heap[k];heap[k]=q;k=m}}return top};
  const h=i=>{const dx=Math.abs(i%MW-c),dy=Math.abs((i/MW|0)-e);return Math.max(dx,dy)+.414*Math.min(dx,dy)};
  {const w=wi(s);stamp[w]=curStamp;gS[w]=0;came[w]=-1}push(h(s),s);let n=0;
  while(heap.length){const i=pop()[1];const wI=wi(i);if(closedS[wI]===curStamp)continue;closedS[wI]=curStamp;if(i===g)break;if(++n>lim)return null;
    const x=i%MW,y=i/MW|0;
    for(let k=0;k<8;k++){const ox=DX[k],oy=DY[k],nx=x+ox,ny=y+oy;if(nx-a>250||a-nx>250||ny-b>250||b-ny>250||!pass(nx,ny))continue;
      if(ox&&oy&&(!pass(x+ox,y)||!pass(x,y+oy)||map[idx(x+ox,y)]===T.DOOR||map[idx(x,y+oy)]===T.DOOR))continue;
      const ni=idx(nx,ny),wn=wi(ni);if(closedS[wn]===curStamp)continue;let cost=(ox&&oy)?1.414:1;if(map[ni]===T.DOOR&&!doorOpen[ni])cost+=3;
      const ng=gS[wI]+cost;if(stamp[wn]!==curStamp||ng<gS[wn]){stamp[wn]=curStamp;gS[wn]=ng;came[wn]=i;push(ng+h(ni),ni)}}}
  if(closedS[wi(g)]!==curStamp)return null;
  const out=[];let i=g;while(i!==s&&i!==-1){out.push({x:(i%MW)*TS+16,y:(i/MW|0)*TS+16});i=came[wi(i)]}
  return out.reverse()}

