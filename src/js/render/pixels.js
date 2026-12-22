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
function canopy(f,bl,pal){const [dk,md,lt,hl,edge]=pal;
  // Build the crown in overlapping planes: deep outer shadow, broad leaf masses, then upper-left light.
  for(const [x,y,r] of bl)blob(f,x+1,y+3,r+2,edge);
  for(const [x,y,r] of bl)blob(f,x,y+1,r,dk);
  for(const [x,y,r] of bl)blob(f,x-2,y-2,Math.round(r*.78),md,.96);
  for(const [x,y,r] of bl)blob(f,x-4,y-4,Math.round(r*.48),lt,.9);
  for(const [x,y,r] of bl)blob(f,x-5,y-5,Math.max(1,Math.round(r*.2)),hl,.78);
  // Distinct leaf clusters stop the crown reading as one flat green circle.
  for(const [x,y,r] of bl){for(let k=0;k<r*2.4;k++){const a=Math.random()*6.283,d=r*(.18+Math.random()*.78),lx=Math.round(x+Math.cos(a)*d),ly=Math.round(y+Math.sin(a)*d),q=Math.random();
      if(q>.82)f(lx,ly,2,1,hl);else if(q>.48)f(lx,ly,2,2,lt);else if(q>.2)f(lx,ly,2,1,md);else f(lx,ly,1,2,edge);
    }
    // A handful of broken leaf tips catch the light on the crown's upper-left edge.
    for(let k=0;k<Math.max(2,r>>2);k++){const lx=Math.round(x-r*.65+Math.random()*r*.7),ly=Math.round(y-r*.7+Math.random()*r*.55);if((lx-x)**2+(ly-y)**2<r*r*.72)f(lx,ly,1,1,hl)}
  }
}
const TREES=[0,1,2,3,4,5,6,7,8].map(v=>{
  if(v<3)return mk(72,96,f=>{f(22,92,28,3,'rgba(0,0,0,.35)');
    const br=(x,y,a,l,w,dpt)=>{const n=Math.ceil(l);for(let i=0;i<n;i++){const px=Math.round(x+Math.cos(a)*i),py=Math.round(y+Math.sin(a)*i),ww=Math.max(1,Math.round(w*(1-i/n*.5)));f(px-(ww>>1),py,ww,1,'#2a2019');if(ww>1)f(px-(ww>>1),py,1,1,'#4a3a2c');if(ww>2)f(px+(ww>>1)-1,py,1,1,'#1c1510')}
      if(dpt<4){const ex=x+Math.cos(a)*l,ey=y+Math.sin(a)*l;br(ex,ey,a-.35-Math.random()*.4,l*.62,w*.6,dpt+1);br(ex,ey,a+.3+Math.random()*.4,l*.58,w*.6,dpt+1);if(Math.random()<.4)br(ex,ey,a+(Math.random()-.5)*.3,l*.5,w*.5,dpt+1)}};
    for(let y=58;y<94;y++){const w=y>88?9:6;f(36-(w>>1),y,w,1,'#2a2019');f(36-(w>>1),y,2,1,'#4a3a2c');f(36+(w>>1)-2,y,2,1,'#1c1510');if(Math.random()<.2)f(35,y,1,2,'#1c1510')}
    br(36,60,-1.57-.55,22,5,0);br(37,62,-1.57+.6,20,5,0);br(36,58,-1.57+.05,24,5,0);
    if(v>0)for(let y=62;y<92;y++)if(Math.random()<.6)f(32+R(0,8),y,1,1,MOSS[R(0,3)]);
    if(v===2)for(let k=0;k<9;k++){const x=R(14,58);let y=R(10,30);for(let j=0;j<R(6,16);j++){f(x+(j%3?0:1),y+j,1,1,'#2e4422');if(j%2)f(x-1,y+j,1,1,'#4a6a32')}}
    for(let k=0;k<18;k++)f(R(10,62),R(4,52),2,1,['#4a4030','#5a4a32','#3e3a26'][k%3])});
  if(v<6)return mk(64,100,f=>{f(18,96,28,3,'rgba(0,0,0,.35)');for(let y=74;y<96;y++){f(29,y,6,1,'#2a2019');f(29,y,2,1,'#3e3024')}
    for(let t=0;t<5;t++){const y0=6+t*14,w0=8+t*6;for(let r=0;r<18;r++){const ww=Math.round(w0*(r+3)/20)+(Math.random()<.4?1:0);const y=y0+r;f(32-ww,y,ww*2,1,'#1c2a1a');f(32-ww,y,Math.max(1,ww-2),1,r%4===0?'#2c3e24':'#24341f');f(32-ww,y,2,1,'#3a4e2e');f(32+ww-2,y,2,1,'#141e12');if(r%3===0&&ww>3){f(32-ww-1,y,1,1,'#24341f');f(32+ww,y,1,1,'#141e12')}}}
    for(let k=0;k<40;k++)f(R(12,52),R(10,82),1,1,['#3a4e2e','#141e12','#2c3e24'][k%3]);if(v===5)for(let k=0;k<12;k++)f(R(14,50),R(20,80),1,1,'#4a3a2a')});
  return mk(88,104,f=>{f(22,99,46,4,'rgba(0,0,0,.35)');for(let y=58;y<100;y++){const w=y>94?14:9;f(44-(w>>1),y,w,1,'#2c221b');f(44-(w>>1),y,2,1,'#463628');f(44+(w>>1)-2,y,2,1,'#1c1510');if(Math.random()<.25)f(42+R(0,3),y,1,2,'#1c1510')}
    f(34,97,6,3,'#2c221b');f(48,97,7,3,'#2c221b');f(39,70,4,2,'#2c221b');
    const bl=[[44,36,22],[24,44,15],[64,44,15],[44,18,15],[30,26,13],[58,26,13],[36,52,12],[54,52,12]];canopy(f,bl,['#1c2a18','#273a20','#34492a','#45603a','#0e1610']);
    for(let k=0;k<(v===8?10:5);k++){const x=R(18,70);for(let y=R(46,58);y<R(62,82);y++){f(x+(y%5?0:1),y,1,1,'#2e4422');if(y%3===0)f(x-1,y,1,1,'#4a6a32')}}
    if(v===7)for(let k=0;k<14;k++)f(R(16,72),R(10,60),2,2,'#6a3a24')})});
const BUSHES=[0,1,2].map(v=>mk(42,32,f=>{f(6,28,30,3,'rgba(0,0,0,.3)');const bl=[[21,18,11],[11,20,8],[31,20,8],[18,10,8],[27,11,7]];canopy(f,bl,v===2?['#26301c','#323e24','#404e2c','#55663a','#10160c']:['#1e2c1a','#28381f','#34482a','#4a6238','#0e140c']);
  if(v===1)for(let k=0;k<12;k++){const x=R(6,34),y=R(6,24);f(x,y,2,2,'#7a2a2a');f(x,y,1,1,'#a84a40')}if(v===2)for(let k=0;k<9;k++){const x=R(6,34),y=R(4,22);f(x,y,2,2,'#c8c090');f(x+1,y+1,1,1,'#8a7a40')}}));
const GRASS=[0,1,2,3,4,5].map(v=>{const bl=[];for(let b=0;b<R(8,14);b++)bl.push([R(2,15),R(6,v>3?20:13),Math.random()<.2,['#4a5a30','#5a6a38','#3d4a28','#62703e','#6e7a46'][R(0,4)],Math.random()<.5?1:-1]);
  return [0,1].map(fr_=>mk(18,22,f=>{for(const [bx,h,seedy,col,dir] of bl){let x=bx;for(let i=0;i<h;i++){if(i>h*.45&&i%3===0)x+=(fr_?1:0)*dir+(i>h*.7?(fr_?1:0):0)*(dir>0?1:0);f(x,21-i,1,1,i<3?'#2e3a20':(i>h-3?hex2(col,14):col))}if(seedy){f(x,21-h-2,1,3,'#8a7a4a');f(x-1,21-h-1,1,1,'#9a8a5a')}}}))});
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

