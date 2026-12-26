// ---------- the front of a hand-drawn house: one picture for the whole wall, then roof trim, front gable, chimney and porch ----------
// Measured up from the ground line (the bottom of the front wall). FRONT, in world/houses.js, holds the sizes; the wall is 104 + b.up tall.
const frontCache=new Map();
function frontImg(b){let c=frontCache.get(b);if(c)return c;const W=b.w*TS,H=104+b.up,base='#aaa292',trim='#c6beac',trimD='#8a8272';
  const patch=(x,y)=>{const n=(vnoise(x/34+b.x,y/22+b.y,1)*.65+vnoise(x/11,y/8,1)*.35),side=(x/W)*.2,low=clamp((y-H+70)/70,0,1)*.1,high=clamp((40-y)/40,0,1)*.05;return n+side+low+high};
  c=mk(W,H,f=>{
    for(let y=0;y<H;y+=6){const row=hex2(base,R(-6,4));f(0,y,W,6,row);f(0,y,W,1,hex2(base,11));f(0,y+4,W,1,hex2(base,-15));f(0,y+5,W,1,'#5a5448');
      for(let x=(y/6%2)*3;x<W;x+=6){const k=patch(x,y);if(k>.78){f(x,y,6,5,k>.86?'#5a4a3a':'#6e5e4c');f(x,y,6,1,'#7e6e5a');if(Math.random()<.3)f(x+R(0,4),y+2,2,1,'#3e3226')}else if(k>.72&&Math.random()<.5)f(x+R(0,3),y+R(0,3),R(2,4),R(1,2),'#7e7260')}}
    for(let k=0;k<W/16;k++){const x=R(4,W-5),y=R(8,H-40);f(x,y,1,R(10,34),'rgba(70,56,34,.28)')}
    f(0,H-9,W,9,'#4a4438');for(let x=0;x<W;x+=15){f(x,H-9,14,8,fpick(['#6a6252','#5e5848','#746a58']));f(x,H-9,14,1,'#8a8068')}for(let k=0;k<W/3;k++)f(R(0,W-2),H-R(9,26),R(1,4),1,'rgba(58,64,36,.38)');
    // trim: corner boards, a band between the floors, a frieze under the eaves
    for(const x of [0,W-9]){f(x,0,9,H-9,trim);f(x,0,1,H-9,'#dcd4c2');f(x+8,0,1,H-9,trimD);for(let k=0;k<9;k++)f(x+R(1,6),R(4,H-30),R(1,3),R(3,9),'#8a7c66')}
    const by=b.up-20;f(9,by,W-18,6,trim);f(9,by,W-18,1,'#dcd4c2');f(9,by+5,W-18,2,'#5a5042');for(let k=0;k<W/26;k++)f(R(10,W-20),by+R(1,4),R(3,9),1,'#8a7c66');
    f(0,0,W,9,trim);f(0,8,W,2,'#5a5042');f(0,0,W,6,'rgba(10,8,6,.6)');f(0,6,W,9,'rgba(10,8,6,.34)');f(0,15,W,7,'rgba(10,8,6,.16)');
    const win=(cx,y,h,kind)=>frontWin(f,cx,y,h,kind,trim,trimD);
    const M=W/2,[w1,w2]=FRONT.win,uy=26,uh=54,gy=H-84,gh=60;
    win(w1,uy,uh,'rag');win(w2,uy,uh,'glass');win(M,uy,uh,'glass');win(W-w2,uy,uh,'bare');win(W-w1,uy,uh,'board');
    win(w1,gy,gh,'board');win(w2,gy,gh,'board');win(W-w2,gy,gh,'rag');win(W-w1,gy,gh,'bare');
    // creeper: a heavy mass up the weathered end, a few strands at the other
    const vine=(x,top,fat)=>{for(let y=H-1;y>top;y--){const t=(H-y)/(H-top);f(x|0,y,1,1,'#2a3420');if(Math.random()<.75*(1-t*.45)*fat){const lx=(x+R(-4,4)*fat)|0;f(lx,y,R(2,3),2,fpick(['#3d5a2a','#34502a','#4a6632','#2e4422']));if(Math.random()<.35)f(lx,y,1,1,'#64804a')}if(Math.random()<.3)x+=R(-1,1);x=clamp(x,2,W-4)}};
    for(let k=0;k<13;k++)vine(W-R(3,54),R(8,H-70)+k*3,1.2);for(let k=0;k<4;k++)vine(R(3,28),H-R(30,90),.8)});
  frontCache.set(b,c);return c}
// one window in a front wall. kind: rag, bare, glass or board
function frontWin(f,cx,y,h,kind,trim,trimD){const x=cx-15;f(x-4,y-5,38,4,trim);f(x-4,y-5,38,1,'#dcd4c2');f(x-4,y-1,38,1,'#5a5042');f(x-3,y,36,h,trim);f(x+32,y,1,h,trimD);f(x+1,y+1,28,h-2,'#241a12');f(x+3,y+3,24,h-6,'#0b0e11');
      if(kind!=='bare'){f(x+3,y+3,24,3,'#1c262c');f(x+5,y+7,3,h/2-13,'#1a242a');f(x+17,y+h/2+4,2,h/2-13,'#1a242a')}
      if(kind==='rag'){for(let k=0;k<8;k++)f(x+3+k,y+3,1,h*.62-k*3+R(-2,3),k%3?'#6a6250':'#57503f');for(let k=0;k<5;k++)f(x+26-k,y+3,1,h*.4-k*3,'#57503f')}
      if(kind==='bare'){for(let k=0;k<6;k++)f(x+3+k,y+h/2+2+k*2,1,5,'#33424a');f(x+20,y+h-14,6,10,'#2a363c')}
      f(x+14,y+2,2,h-4,'#8a8272');f(x+2,y+(h>>1)-1,26,3,trim);f(x+2,y+(h>>1)+2,26,1,'#4a4236');
      if(kind==='board')for(const [yy,t] of [[.14,0],[.4,2],[.68,-1]]){const Y=y+h*yy|0;for(let q=0;q<4;q++){f(x-2+q*9,Y+Math.round(t*q/3),9,6,q%2?'#5e4830':'#66503a');f(x-2+q*9,Y+Math.round(t*q/3),9,1,'#7e6546')}f(x,Y+2,1,1,'#241c14');f(x+28,Y+2+t,1,1,'#241c14')}
      f(x-5,y+h,40,4,trim);f(x-5,y+h,40,1,'#dcd4c2');f(x-5,y+h+4,40,2,'rgba(20,14,8,.5)');for(let k=0;k<3;k++)f(x+R(-2,30),y+h+5,1,R(5,15),'rgba(60,44,26,.4)')}
// shingles between two sloping edges, drawn a row at a time
function shingleRows(y0,y1,xl,xr,cols,key){for(let y=y0,r=0;y<y1;y+=1,r++){const a=Math.round(xl(y)),z=Math.round(xr(y));if(z<=a)continue;const row=r/6|0,edge=r%6===5;for(let x=a;x<z;){const n=((x+row*5)/10|0),e=Math.min(z,(n+1)*10-row*5);const w=Math.max(1,e-x);rect(x,y,w,1,edge?'#1a1614':cols[(hh(n,row,key)*cols.length)|0]);x+=w}}}
function drawFront(b,al){const [px,py]=scr(b.x*TS,(b.y+b.h)*TS),W=b.w*TS,H=104+b.up,top=py-H,M=px+W/2,d=b.doors[0];
  lc.globalAlpha=1;lc.drawImage(frontImg(b),px,top);lampPanes(b);
  // the real door, open or shut, in a proper frame
  lc.save();lc.beginPath();lc.rect(px,py-84,W,92);lc.clip();drawDoor0(d.x,d.y,false,true);lc.restore();
  const [dx]=scr(d.x*TS,0);for(const x of [dx-4,dx+32]){rect(x,py-86,4,84,'#c6beac');rect(x+3,py-86,1,84,'#8a8272')}rect(dx-7,py-91,46,6,'#c6beac');rect(dx-7,py-91,46,1,'#dcd4c2');rect(dx-7,py-85,46,1,'#5a5042');
  drawBar(d.x,d.y,dx,py-(BARS.get(idx(d.x,d.y))&&BARS.get(idx(d.x,d.y)).t==='chain'?16:32),'face');
  // shade under the porch roof
  const x0=px+FRONT.porchIn,x1=px+W-FRONT.porchIn;rect(x0,py-FRONT.porchLip-4,x1-x0,FRONT.porchLip+4,'rgba(10,9,10,.36)');rect(x0,py-FRONT.porchLip-4,x1-x0,14,'rgba(10,9,10,.3)');
  lc.globalAlpha=al;
  // carry the shingles right down to the eaves
  shingleRows(top-36,top-6,y=>px,y=>px+W,['#3d3632','#433c36','#38322e','#3f3833'],70);rect(px,top-36,W,1,'#1a1614');
  // deep eaves
  rect(px-9,top-7,W+18,9,'#120d0a');rect(px-8,top-6,W+16,4,'#4a443e');rect(px-8,top-6,W+16,1,'#6e665c');rect(px-8,top-2,W+16,3,'#b8b09e');
  // front gable: its two roof slopes run back into the main roof, then the peaked wall
  const G=92,A=top-74,B=top-146;
  shingleRows(B,top-1,y=>y<A?M-G*(y-B)/(top-B):M-G*(y-B)/(top-B),y=>M-(y<A?0:G*(y-A)/(top-A)),['#322d2a','#2c2826','#38322e'],71);
  shingleRows(B,top-1,y=>M+(y<A?0:G*(y-A)/(top-A)),y=>M+G*(y-B)/(top-B),['#433c36','#3d3632','#4a433c'],72);
  rect(M-1,B,3,A-B,'#5a524a');
  for(let y=A+6;y<top+3;y++){const w=Math.round((G-9)*(y-A-4)/(top-A));if(w<1)continue;const k=(y-A)%6;rect(M-w,y,w*2,1,k===5?'#5a5448':k===0?'#b6ae9c':'#a49c8a')}
  for(let k=0;k<26;k++){const y=top-3-(hh(k,1,8)*50|0),w=(G-14)*(y-A)/(top-A),x=M-w+hh(k,2,8)*w*2|0;if(x+8<M+w)rect(x,y,4+hh(k,3,8)*6,3,'#6e5e4c')}
  for(let y=A;y<top+3;y++){const w=Math.round(G*(y-A)/(top-A));rect(M-w-3,y,9,1,'#c6beac');rect(M+w-6,y,9,1,'#c6beac');rect(M-w-4,y,2,1,'#2a241e');rect(M+w+3,y,2,1,'#2a241e');rect(M-w+6,y,2,1,'rgba(20,14,8,.45)');rect(M+w-8,y,2,1,'rgba(20,14,8,.45)')}
  rect(M-2,A-5,5,7,'#c6beac');rect(M-14,top-39,28,32,'#c6beac');rect(M-11,top-36,22,26,'#241a12');rect(M-9,top-34,18,22,'#0b0e11');rect(M-1,top-36,2,26,'#8a8272');rect(M-11,top-24,22,2,'#8a8272');rect(M-8,top-33,4,3,'#26323a');rect(M-16,top-8,32,3,'#dcd4c2');
  rect(M-G-3,top-1,G*2+6,4,'#c6beac');rect(M-G-3,top+3,G*2+6,2,'#5a5042');
  // brick chimney at the east end of the ridge
  {const cx=px+W-58,cy=top-(b.h-1)*TS/2-4;rect(cx+24,cy-20,8,30,'rgba(0,0,0,.35)');rect(cx-1,cy-51,26,62,'#0e0b09');for(let r=0;r<15;r++)for(let k=0;k<4;k++){const x=cx+k*7-(r%2)*3,l=Math.max(cx,x),w=Math.min(cx+24,x+6)-l;if(w>0)rect(l,cy-50+r*4,w,3,['#6a4236','#5e3b30','#523229','#64402f'][(hh(k,r,9)*4)|0])}
    rect(cx,cy-50,2,60,'rgba(255,220,180,.12)');rect(cx-4,cy-55,32,6,'#0e0b09');rect(cx-3,cy-54,30,4,'#6e4a3c');rect(cx-3,cy-54,30,1,'#8a6250');rect(cx+4,cy-58,7,5,'#3a2a22');rect(cx+14,cy-58,7,5,'#3a2a22')}
  // porch roof
  const yb=py-FRONT.porchTop,yl=py-FRONT.porchLip;rect(x0-8,yb-2,x1-x0+16,yl-yb+8,'#120d0a');
  shingleRows(yb,yl,y=>x0-2-5*(y-yb)/(yl-yb),y=>x1+2+5*(y-yb)/(yl-yb),['#4a433c','#433c36','#514940','#3f3833'],73);
  rect(x0-2,yb-2,x1-x0+4,3,'#6e665c');rect(x0-7,yl-1,x1-x0+14,7,'#0e0b09');rect(x0-6,yl,x1-x0+12,5,'#c6beac');rect(x0-6,yl,x1-x0+12,1,'#dcd4c2');for(let k=0;k<18;k++)rect(x0+hh(k,4,5)*(x1-x0-14)|0,yl+1+(k%3),4+k%6,1,'#7e6e5a');
  for(let k=0;k<7;k++){const mx=x1-6-hh(k,6,5)*110|0,my=yb+6+hh(k,7,5)*34|0;rect(mx,my,10,3,'#34502a');rect(mx+2,my-1,5,2,'#4a6632')}
  lc.globalAlpha=1}
// posts stand at the front edge, so anyone on the porch is behind them
function drawFrontPosts(b){if(b.face===2){drawBungalowPosts(b);return}if(b.face===3){drawBuildingPosts(b);return}const [px,py]=scr(b.x*TS,(b.y+b.h)*TS),W=b.w*TS,x0=px+FRONT.porchIn,x1=px+W-FRONT.porchIn,yb=py+FRONT.porchOut,yt=py-FRONT.porchLip+6,M=px+W/2;
  for(const x of [x0,M-52,M+45,x1-7]){rect(x-1,yt,9,yb-yt+1,'#0e0b09');rect(x,yt,7,yb-yt,'#b0a896');rect(x,yt,2,yb-yt,'#cec6b4');rect(x+5,yt,2,yb-yt,'#827a6a');rect(x-2,yt,11,4,'#c6beac');rect(x-2,yb-7,11,7,'#c6beac');rect(x-2,yb-7,11,1,'#dcd4c2');for(let k=0;k<4;k++)rect(x+1+k%4,yt+12+(hh(x-px,k,6)*70|0),2,6,'#6e5e4c');
    for(let k=0;k<7;k++){rect(x-1-k,yt+7-k,1,3,'#b0a896');rect(x+7+k,yt+7-k,1,3,'#b0a896')}}}
// boards, skirt and steps, painted on the ground once
function paintFrontPorch(b){const x0=b.x*TS+FRONT.porchIn-4,x1=(b.x+b.w)*TS-FRONT.porchIn+4,y0=(b.y+b.h)*TS,y1=y0+FRONT.porchOut;
  for(let x=x0;x<x1;x+=6){const c=fpick(['#5e4a36','#574432','#66513c','#524030']);fr(x,y0,6,y1-y0,c);fr(x,y0,1,y1-y0,'#33271c')}
  for(let k=0;k<30;k++)fr(x0+R(2,x1-x0-14),y0+R(2,FRONT.porchOut-6),R(3,10),R(1,3),'rgba(20,14,10,.4)');fr(x0+R(40,120),y0+R(12,26),9,14,'#120d0a');
  fr(x0,y1,x1-x0,2,'#86704e');fr(x0,y1+2,x1-x0,10,'#1c1611');for(let x=x0+2;x<x1-3;x+=5)fr(x,y1+3,2,8,'#5a4a38');fr(x0,y1+12,x1-x0,3,'rgba(0,0,0,.4)');
  const M=(b.x+b.w/2)*TS;for(let s=0;s<3;s++){fr(M-34,y1+s*8,68,8,'#2a2018');fr(M-34,y1+s*8,68,5,['#7a6246','#6e5840','#644f38'][s]);fr(M-34,y1+s*8,68,1,'#947a58')}fr(M-34,y1+24,68,3,'rgba(0,0,0,.4)')}
