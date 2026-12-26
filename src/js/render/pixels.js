// ---------- pixel drawing (everything is now drawn at full resolution: 1 pixel = 1 world unit) ----------
let cx=0,cy=0;
const rect=(x,y,w,h,c)=>{lc.fillStyle=c;lc.fillRect(x,y,w,h)};
function pline(x0,y0,a,len,c){lc.fillStyle=c;const ca=Math.cos(a),sa=Math.sin(a);for(let i=0;i<len;i++)lc.fillRect(Math.round(x0+ca*i),Math.round(y0+sa*i),1,1)}
function seg(x0,y0,x1,y1,c,w=1){lc.fillStyle=c;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=n;i++)lc.fillRect(Math.round(x0+(x1-x0)*i/(n||1)),Math.round(y0+(y1-y0)*i/(n||1)),w,w)}
const dir4=a=>{const c=Math.cos(a),s=Math.sin(a);return Math.abs(c)>Math.abs(s)*1.1?(c>0?2:1):(s>0?0:3)};
const scr=(wx,wy)=>[Math.round(wx)-cx,Math.round(wy)-cy];
function mk(w,h,fn){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');fn((x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh)},g);return c}
function blob(f,cx0,cy0,r,col,dens=1){for(let y=-r;y<=r;y++)for(let x=-r;x<=r;x++){if(x*x+y*y>r*r)continue;if(dens<1&&Math.random()>dens)continue;f(cx0+x,cy0+y,1,1,col)}}
const MOSS=['#3d4a2a','#4a5a32','#34402a','#55683a'];
function canopy(f,bl,pal){const [dk,md,lt,hl,edge]=pal;for(const [x,y,r] of bl)blob(f,x,y+2,r+1,edge);for(const [x,y,r] of bl)blob(f,x,y,r,dk);for(const [x,y,r] of bl)blob(f,x-2,y-2,Math.round(r*.72),md,.92);for(const [x,y,r] of bl)blob(f,x-4,y-4,Math.round(r*.4),lt,.85);for(const [x,y,r] of bl)blob(f,x-5,y-5,Math.max(1,Math.round(r*.16)),hl,.7);
  for(const [x,y,r] of bl)for(let k=0;k<r*2;k++){const a=Math.random()*6.28,d=r*(.75+Math.random()*.3);f(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d),1,1,Math.random()<.5?edge:dk)}}
// ---------- a dying county: trees, brush and weeds ----------
// 0-2 bare, 3-6 dying (broken crowns, a few leaves that won't let go, bark coming off), 7 the odd one still in leaf, 8-10 pines browning from the bottom up, 11 a snapped trunk
const DEADLEAF=['#5a4a2a','#6a5a30','#4c4426','#7a6636'],BARK=['#2a2019','#4a3a2c','#1c1510'];
const treeFoot=(f,cx,y,w)=>{f(cx-w,y,w*2,2,'rgba(0,0,0,.28)');f(cx-(w*.6|0),y+2,(w*1.2)|0,1,'rgba(0,0,0,.2)')};
function treeLimbs(f,tips,o){const br=(x,y,a,l,w,d)=>{const n=Math.ceil(l),cut=d>0&&Math.random()<o.broken;for(let i=0;i<(cut?n*.5:n);i++){const px=Math.round(x+Math.cos(a)*i),py=Math.round(y+Math.sin(a)*i),ww=Math.max(1,Math.round(w*(1-i/n*.45)));f(px-(ww>>1),py,ww,1,BARK[0]);if(ww>1)f(px-(ww>>1),py,1,1,BARK[1]);if(ww>2)f(px+(ww>>1)-1,py,1,1,BARK[2])}
    if(cut)return;const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l;if(d>=o.depth){tips.push([ex,ey]);return}
    br(ex,ey,a-.3-Math.random()*.45,l*.64,w*.62,d+1);br(ex,ey,a+.28+Math.random()*.45,l*.6,w*.62,d+1);if(Math.random()<.45)br(ex,ey,a+(Math.random()-.5)*.35,l*.55,w*.5,d+1)};
  for(const [x,y,a,l,w] of o.limbs)br(x,y,a,l,w,0)}
function treeTrunk(f,cx,y0,y1,w,peel){for(let y=y0;y<y1;y++){const k=y>y1-6?w+(y-(y1-6)):w;f(cx-(k>>1),y,k,1,BARK[0]);f(cx-(k>>1),y,2,1,BARK[1]);f(cx+(k>>1)-2,y,2,1,BARK[2]);if(Math.random()<.22)f(cx-1+R(-1,1),y,1,2,BARK[2])}
  for(let k=0;k<peel;k++){const y=R(y0+3,y1-14),h=R(3,7),x=cx-(w>>1)+R(1,Math.max(1,w-4));f(x,y,2,h,'#43362a');f(x,y+1,1,h-2,'#54463a');f(x+2,y+h-2,1,3,'#1c1510')}
  f(cx-w+1,y1-3,w>>1,3,BARK[0]);f(cx+(w>>1),y1-2,(w>>1)+1,2,BARK[0])}
const TREES=[0,1,2,3,4,5,6,7,8,9,10,11].map(v=>{
  if(v<3)return mk(72,96,f=>{treeFoot(f,36,92,9);treeLimbs(f,[],{depth:4,broken:.06,limbs:[[36,60,-2.12,22,5],[37,62,-.97,20,5],[36,58,-1.52,24,5]]});treeTrunk(f,36,58,94,6,v)});
  if(v<7)return mk(92,112,f=>{const tips=[];treeFoot(f,46,107,12);
    treeLimbs(f,tips,{depth:4,broken:v===5?.22:.12,limbs:[[45,66,-2.3,26,7],[47,68,-.8,v===4?14:25,7],[46,62,-1.75,27,7],[47,62,-1.25,v===6?12:23,6]]});treeTrunk(f,46,60,109,10,3+(v&1));
    const keep=[.1,.2,.06,.28][v-3];for(const [x,y] of tips)if(Math.random()<keep)for(let k=0;k<R(4,9);k++)f(Math.round(x)+R(-4,4),Math.round(y)+R(-3,5),R(1,2),R(1,2),DEADLEAF[R(0,3)]);
    for(let k=0;k<12;k++)f(46+R(-26,26),R(103,110),2,1,DEADLEAF[R(0,3)])});   // what has already come down
  if(v===7)return mk(88,104,f=>{const tips=[];treeFoot(f,44,99,12);treeLimbs(f,tips,{depth:3,broken:.05,limbs:[[43,60,-2.2,22,6],[45,60,-.9,22,6],[44,56,-1.57,24,6]]});treeTrunk(f,44,56,100,9,1);
    const bl=[[44,38,17],[26,46,12],[62,45,12],[44,20,12],[31,29,10],[58,28,9]];canopy(f,bl,['#2c2718','#3e3520','#52452a','#665735','#16130c']);
    for(let k=0;k<130;k++){const b=bl[R(0,5)],a=Math.random()*6.28,d=Math.random()*b[2];f(Math.round(b[0]+Math.cos(a)*d),Math.round(b[1]+Math.sin(a)*d),2,1,DEADLEAF[R(0,3)])}});
  if(v<11)return mk(64,100,f=>{treeFoot(f,32,95,9);f(31,12,2,64,'#33281e');for(let y=22;y<96;y++){f(29,y,6,1,'#2a2019');f(29,y,2,1,'#3e3024')}
    const sick=[2.6,1.6,3.4][v-8],P0=[['#26261a','#333123','#423e2c','#171610'],['#33291a','#4a3b22','#5e4c2c','#1f180e']];
    for(let t=0;t<5;t++){const y0=6+t*14,w0=8+t*6,gapL=Math.random()<.18*t,gapR=Math.random()<.18*t;for(let r=0;r<18;r++){const y=y0+r,full=Math.round(w0*(r+3)/20),brown=t+r/18+Math.random()*1.1>sick,[a,b,c,d]=P0[brown?1:0];
        if(t>=sick+.6&&r%3){if(r%3===1){const l=(full*.8)|0;f(32-l,y,l*2,1,'#2a2019')}continue}   // the lowest boughs have dropped their needles
        const L=gapL&&r>5?full>>1:full+(Math.random()<.4?1:0),Q=gapR&&r>7?full>>1:full+(Math.random()<.4?1:0);
        f(32-L,y,L+Q,1,a);f(32-L,y,Math.max(1,L+Q-3),1,r%4===0?b:a);f(32-L,y,2,1,c);f(32+Q-2,y,2,1,d);if(r%3===0&&full>3){f(32-L-1,y,1,1,b);f(32+Q,y,1,1,d)}}}
    for(let k=0;k<34;k++)f(32+R(-22,22),R(92,98),R(1,3),1,['#5e4c2c','#4a3b22'][k&1])});
  return mk(60,72,f=>{treeFoot(f,30,67,11);treeLimbs(f,[],{depth:2,broken:.4,limbs:[[26,46,-2.7,13,4],[34,40,-.4,11,4]]});treeTrunk(f,30,30,69,10,4);for(let k=0;k<10;k++){const h=Math.max(1,Math.round(17-k*1.7+R(-2,2)));f(25+k,31-h,1,h,k<2?BARK[1]:k>7?BARK[2]:BARK[0]);if(k>1&&k<8&&k%2)f(25+k,31-h,1,R(2,4),'#5e4e3a')}})});
const treeOf=i=>TREES[(shade[i]*TREES.length)|0];
// dead brush: a tangle of canes; 1 keeps a few shriveled berries, 3 still holds its dead leaves
const BUSHES=[0,1,2,3].map(v=>mk(42,32,f=>{f(12,28,18,2,'rgba(0,0,0,.28)');const tips=[],cane=(x,y,a,l,w)=>{for(let i=0;i<l;i++){const px=Math.round(x+Math.cos(a)*i),py=Math.round(y+Math.sin(a)*i+i*i*.012);f(px,py,w,1,i%4===0?'#5e4c38':'#33281e');if(i>4&&Math.random()<.17){const s=Math.random()<.5?-1:1;for(let j=1;j<R(3,6);j++)f(px+s*j,py-j,1,1,'#40332a')}}tips.push([x+Math.cos(a)*l,y+Math.sin(a)*l+l*l*.012])};
  for(let k=0;k<(v===2?13:19);k++)cane(21+R(-5,5),28,-1.57+(k/(v===2?12:18)-.5)*2.5+(Math.random()-.5)*.25,R(10,v===2?17:21),k%4===0?2:1);
  if(v===3)for(let k=0;k<70;k++){const [x,y]=fpick(tips);f(Math.round(x+(21-x)*Math.random()*.7)+R(-3,3),Math.round(y+(26-y)*Math.random()*.6)+R(-2,3),R(1,3),R(1,2),DEADLEAF[R(0,3)])}
  else for(let k=0;k<7;k++){const [x,y]=fpick(tips);f(Math.round(x),Math.round(y),2,1,DEADLEAF[R(0,3)])}
  if(v===1)for(let k=0;k<6;k++){const [x,y]=fpick(tips);f(Math.round(x),Math.round(y)+1,2,2,'#3a1a1a');f(Math.round(x),Math.round(y)+1,1,1,'#5c2c28')}}));
const GRASS=[0,1,2,3,4,5].map(v=>{const bl=[];for(let b=0;b<R(5,10);b++)bl.push([R(2,15),R(6,v>3?20:13),Math.random()<.2,['#5c5532','#6b623a','#4a4429','#776c42','#82764c'][R(0,4)],Math.random()<.5?1:-1]);
  return [0,1].map(fr_=>mk(18,22,f=>{for(const [bx,h,seedy,col,dir] of bl){let x=bx;for(let i=0;i<h;i++){if(i>h*.45&&i%3===0)x+=(fr_?1:0)*dir+(i>h*.7?(fr_?1:0):0)*(dir>0?1:0);f(x,21-i,1,1,i<3?'#363220':(i>h-3?hex2(col,14):col))}if(seedy){f(x,21-h-2,1,3,'#8a7a4a');f(x-1,21-h-1,1,1,'#9a8a5a')}}}))});
const CARS=[['#6e3a22','#5a2e1a'],['#4f4438','#40372d'],['#3d4a4e','#31393c'],['#5e5226','#4a401d']].map(([a,b])=>{const A=hex2(a,14),B2=hex2(a,-22);return[
  mk(70,48,f=>{f(4,42,62,5,'rgba(0,0,0,.4)');f(2,20,66,20,a);f(2,20,66,2,A);f(2,36,66,4,b);f(2,38,66,2,B2);f(0,26,3,10,'#3a3632');f(67,26,3,10,'#3a3632');
    f(16,6,36,16,b);f(18,6,32,2,hex2(b,16));f(18,8,14,12,'#141a1e');f(35,8,14,12,'#141a1e');f(20,9,4,8,'#3a4a52');f(37,9,3,7,'#2e3c44');f(33,8,2,12,b);
    f(34,22,1,14,B2);f(18,22,1,14,B2);f(52,22,1,14,B2);f(28,27,4,1,'#8a8a80');f(44,27,4,1,'#8a8a80');
    f(6,36,12,10,'#111');f(52,36,12,10,'#111');f(9,38,6,6,'#2a2a2a');f(55,38,6,6,'#2a2a2a');f(10,44,4,2,'#1a1a1a');f(2,24,4,4,'#c8b070');f(2,24,2,2,'#e8d8a0');f(64,24,4,4,'#6a2a20');
    for(let k=0;k<6;k++)f(R(6,60),R(21,34),R(3,8),R(2,4),fpick(['#7a4a26','#8a5a2a','#5a2e14']));for(let k=0;k<5;k++)f(R(4,62),R(22,36),2,2,'#2a1a10');
    for(let k=0;k<30;k++)f(R(2,66),R(30,40),1,1,MOSS[R(0,3)]);for(let k=0;k<4;k++){let x=R(6,62);for(let y=R(16,24);y<40;y++){if(Math.random()<.85)f(x,y,1,1,'#2e4422');if(y%3===0)f(x+1,y,1,1,'#4a6a32');if(Math.random()<.2)x+=R(-1,1)}}}),
  mk(36,76,f=>{f(4,70,28,5,'rgba(0,0,0,.4)');f(2,10,32,60,a);f(2,10,2,60,A);f(32,10,2,60,B2);f(2,66,32,4,b);f(6,22,24,26,b);f(8,24,20,8,'#141a1e');f(8,40,20,6,'#141a1e');f(10,25,6,3,'#3a4a52');
    f(0,14,4,12,'#111');f(32,14,4,12,'#111');f(0,50,4,12,'#111');f(32,50,4,12,'#111');f(6,10,6,3,'#c8b070');f(24,10,6,3,'#c8b070');f(4,34,28,1,B2);f(4,52,28,1,B2);
    for(let k=0;k<5;k++)f(R(4,26),R(14,60),R(4,8),R(3,6),fpick(['#7a4a26','#8a5a2a']));for(let k=0;k<24;k++)f(R(2,32),R(50,70),1,1,MOSS[R(0,3)])})]});
const noiseC=mk(96,96,(f)=>{for(let y=0;y<96;y++)for(let x=0;x<96;x++){const v=Math.random()*255|0;f(x,y,1,1,`rgb(${v},${v},${v})`)}});
const fogC=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),im=g.createImageData(256,256),d=im.data;const lat=(n,k)=>{const a=[];for(let i=0;i<n*n;i++)a.push(hh(i%n,i/n|0,k));return a};
  const oct=[[8,lat(8,11),.55],[16,lat(16,12),.3],[32,lat(32,13),.15]];
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){let v=0;for(const [n,L,w] of oct){const fx=x/256*n,fy=y/256*n,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),g2=(a,b)=>L[(b%n)*n+(a%n)],A=g2(ix,iy),B=g2(ix+1,iy),C=g2(ix,iy+1),D=g2(ix+1,iy+1);v+=w*(A+(B-A)*sx+(C-A)*sy+(A-B-C+D)*sx*sy)}
    const o=(y*256+x)*4,a=clamp((v-.38)*2.2,0,1);d[o]=200;d[o+1]=205;d[o+2]=215;d[o+3]=a*255}g.putImageData(im,0,0);return c})();
let grainPat=null,fogPat=null,fogPat2=null,grainPat2=null;
const motes=Array.from({length:34},()=>({x:0,y:0,p:Math.random()*6.28,s:.3+Math.random()*.7,set:false}));

