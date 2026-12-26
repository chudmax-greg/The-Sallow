// ---------- drawing the tall grass ----------
// One clump to every 16 px square, a row at a time so bodies stand in it. Just south of a path it is drawn short, or the grass in front would hide the path.
const TG_COL=['#4a5a30','#56643a','#3f4d2a','#62703e','#6e7446','#7a7648'];
const TGSPR=[null,13,23,34].map((H,lv)=>!H?null:[0,1,2,3,4,5,6,7,8,9].map(v=>{const bl=[];for(let b=0;b<17;b++)bl.push([R(3,24),R(H*.62|0,H),TG_COL[(Math.random()*6)|0],Math.random()<.5?1:-1,lv>1&&Math.random()<.15,Math.random()]);bl.sort((a,b)=>b[1]-a[1]);
  return [0,1].map(fr=>mk(28,H+5,f=>{for(const [bx,h,col,dir,seed,r] of bl){let x=bx;const y0=H+3-(r*3|0);for(let i=0;i<h;i++){if(i>h*.5&&i%4===0)x+=dir;if(fr&&(i===(h*.55|0)||i===(h*.8|0)))x+=1;f(x,y0-i,1,1,i<h*.25?'#262f1a':i<h*.5?hex2(col,-20):i>h-4?hex2(col,14):col);if(h>26&&i<h*.3)f(x+1,y0-i,1,1,'#2b351e')}
    if(seed){const y=y0-h;f(x,y-4,1,5,'#7e7a50');f(x-1,y-3,1,2,'#8c8860');f(x+1,y-2,1,2,'#6c6844');if(v===7&&r<.45)f(x+(r<.2?1:-1),y-2,1,2,'#2c2230')}}}))}));
// pressed flat: pale undersides, lying the way they were pushed
const TGFLAT=[0,1,2,3].map(d=>[0,1,2].map(()=>mk(24,20,f=>{const [dx,dy]=[[1,0],[1,.6],[0,.8],[1,-.6]][d];for(let k=0;k<16;k++)f(R(2,16),R(3,15),R(3,6),R(1,2),pick(['#2f3823','#39442a','#3a3a26']));for(let k=0;k<17;k++){let x=R(2,15)+(dx?0:3),y=R(3,11)+(dy<0?6:dy?0:3);const n=R(5,10),c=pick(['#a09c6c','#8f8f60','#7d8052','#b0aa7c']);for(let i=0;i<n;i++){f(Math.round(x),Math.round(y),1,1,c);x+=dx;y+=dy}}})));
let tgStir=null,tgShort=null;
function grassFrame(cx,cy,vw,vh){tgNow=worldHr();const [X0,Y0,X1,Y1]=GRASS_AREA;if(P.lvl||cx+vw<X0*TS||cx>(X1+1)*TS||cy+vh<Y0*TS-40||cy>(Y1+1)*TS)return false;tgStir=new Map();tgShort=new Set();
  const stir=o=>{if(!o.x||o.x<cx-60||o.x>cx+vw+60||o.y<cy-60||o.y>cy+vh+60)return;const q=o._tg||(o._tg={x:o.x,y:o.y,t:0});if(Math.hypot(o.x-q.x,o.y-q.y)>1.5){q.x=o.x;q.y=o.y;q.t=now}if(now-q.t<.3)for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)tgStir.set(((o.y>>4)+j)*8192+(o.x>>4)+i,1)};stir(P);for(const z of Z)if(!z.dormant)stir(z);for(const g of G)stir(g);
  for(const it of items)if(it.x>cx-20&&it.x<cx+vw+20&&it.y>cy-20&&it.y<cy+vh+40)for(let j=0;j<=1;j++)for(let i=-1;i<=1;i++)tgShort.add(((it.y>>4)+j)*8192+(it.x>>4)+i);
  // the flat squares go down first, under everybody
  for(let gy=(cy>>4)-1;gy<=(cy+vh>>4)+1;gy++)for(let gx=(cx>>4)-1;gx<=(cx+vw>>4)+1;gx++){if(gx<0||gy<0)continue;const h=tgHeight(gx,gy);if(h===0||h===1){const b=TGB.get(tgKey(gx,gy)),[x,y]=scr(gx*16+8,gy*16+8);lc.globalAlpha=h?.5:1;lc.drawImage(TGFLAT[b.d[tgI(gx,gy)]][(gx*7+gy*3)%3],x-12,y-10)}}lc.globalAlpha=1;return true}
function drawGrassRow(gy,cx,vw){const a=(cx>>4)-2,b=(cx+vw>>4)+2;for(let gx=Math.max(0,a);gx<=b;gx++){let h=tgHeight(gx,gy);if(h<=0)continue;const k=gy*8192+gx;
    if(h>1){const u=tgHeight(gx,gy-1),u2=tgHeight(gx,gy-2);if(u===0||tgShort.has(k))h=1;else if(u2===0||u<0||tgHeight(gx-1,gy)<0||tgHeight(gx+1,gy)<0||tgHeight(gx,gy+1)<0)h=2}
    const r=(gx*73856093^gy*19349663)>>>3,v=r%10,fr=tgStir.has(k)?(now*9+r)&1:Math.sin(now*(1.3+1.6*WX.wind)+gx*.35+gy*.2)>.35-.5*WX.wind?1:0,s=TGSPR[h][v][fr],[x,y]=scr(gx*16+8,gy*16+16);lc.drawImage(s,x-14+(r%7)-3,y-s.height+(r%5)-1)}}
