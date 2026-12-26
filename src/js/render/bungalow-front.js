// ---------- the bungalow from outside: a wide low gable facing the road, and a porch with its own smaller gable on brick piers ----------
const bungCache=new Map(),CREAM='#c2b99f',CREAM_HI='#dad1b8',CREAM_LO='#867e67',BRICKS=['#6a4236','#5e3b30','#523229','#64402f'];
function brickRect(f,x,y,w,h,key){f(x,y,w,h,'#33211b');for(let r=0;r*4<h;r++)for(let q=-(r%2)*4;q<w;q+=8){const a=Math.max(0,q),n=Math.min(w,q+7)-a,c=BRICKS[(hh(q+key,r,3)*4)|0];if(n>0){f(x+a,y+r*4,n,Math.min(3,h-r*4),c);f(x+a,y+r*4,n,1,tone(c,12))}}}
// shingled wall of a gable: short rows of dark stained shakes
function shakeRow(f,x0,x1,y,k,C){const r=k/7|0,e=k%7===6;for(let x=x0;x<x1;){const n=((x+r*4+4000)/8|0),z=Math.min(x1,(n+1)*8-r*4-4000);const w=Math.max(1,z-x);f(x,y,w,1,e?'#231a13':(k%7===0?tone(C[(hh(n,r,4)*C.length)|0],12):C[(hh(n,r,4)*C.length)|0]));if(!e&&w>2)f(x,y,1,1,'#2e231a');x+=w}}
// everything on the wall and above it that does not move, painted once. Ground line is at y = OY, left corner of the house at x = OX
function bungImg(b){let c=bungCache.get(b);if(c)return c;const W=b.w*TS,H=104,G=BUNG.main,D=(b.h-1)*TS,OX=26,OY=D+H+G+84,M=OX+W/2,top=OY-H,over=18,half=W/2+over,ry=x=>Math.max(0,1-Math.abs(x-M)/half)*(G+8);
  c=mk(W+OX*2,OY+4,f=>{const S1=['#4b4038','#524740','#463b34','#4e433a'],S2=['#372f2a','#3d342f','#322b26','#3a312b'];
    // roof: courses run front to back, light on the west slope, dark on the east
    for(let x=OX-over;x<OX+W+over;x++){const e=ry(x),y1=Math.round(top-e+5),y0=y1-D-36,w=x<M,k=Math.abs(x-M|0),row=k/6|0,edge=k%6===5,C=w?S1:S2;
      for(let y=y0;y<y1;){const n=((y+row*7+6000)/13|0),z=Math.min(y1,(n+1)*13-row*7-6000),t=C[(hh(n,row,w?5:6)*4)|0];f(x,y,1,z-y,edge?'#1b1613':k%6===0?tone(t,9):t);if(!edge)f(x,y,1,1,'#241d19');y=z}
      if(hh(x>>3,3,2)<.3)f(x,y1-60-(hh(x>>3,4,2)*(D-120)|0),1,14,'rgba(62,74,38,.45)')}
    for(const [hx,hy,w,h] of [[M+74,top-D+190,40,30],[M-150,top-180,24,17]]){f(hx-2,hy-2,w+4,h+4,'#241d19');f(hx,hy,w,h,'#0c0908');for(let k=4;k<w;k+=11){f(hx+k,hy,3,h,'#3e2c1e');f(hx+k,hy,1,h,'#5a4230')}}
    f(M-3,top-G-3-D-36,6,D+36,'#5c5048');f(M-3,top-G-3-D-36,2,D+36,'#74665b');f(M+2,top-G-3-D-36,1,D+36,'#2a231e');
    // west chimney, coming up through the slope
    {const cx=OX+34,cy=Math.round(top-ry(cx)-D*.52);f(cx+24,cy+20,14,34,'rgba(0,0,0,.35)');f(cx-1,cy-31,30,66,'#0e0b09');brickRect(f,cx,cy-30,28,64,9);f(cx,cy-30,2,64,'rgba(255,220,180,.14)');f(cx-4,cy-36,36,8,'#0e0b09');f(cx-3,cy-35,34,6,'#7a6a58');f(cx-3,cy-35,34,1,'#978570');f(cx+8,cy-34,12,3,'#1b1411')}
    // gable wall
    for(let y=Math.round(top-G+8);y<top;y++){const w=Math.round((W/2)*(y-(top-G))/G);shakeRow(f,Math.round(M-w),Math.round(M+w),y,y-(top-G|0),['#5f4a36','#574432','#66503b','#52402f'])}
    // attic window, three lights wide
    {const y=top-50;f(M-31,y-5,62,41,'#1b140f');f(M-30,y-4,60,39,CREAM);f(M-30,y-4,60,1,CREAM_HI);for(const [k,a] of [[-26,14],[-9,18],[12,14]]){f(M+k,y,a,28,'#0b0e11');f(M+k,y,a,5,'#1f2a30');f(M+k+2,y+8,2,9,'#26323a')}for(let k=0;k<4;k++)f(M-26+k*3,y+15+k*2,5,1,'#39464d');f(M-34,y+34,68,4,CREAM);f(M-34,y+34,68,1,CREAM_HI);f(M-34,y+38,68,2,'#2b2018')}
    // front wall: narrow lap siding, olive paint worn to bare wood low down
    const base=b.paint;for(let y=0;y<H;y+=4){const r=tone(base,(hh(y,2,b.x)*9|0)-4);f(OX,top+y,W,4,r);f(OX,top+y,W,1,tone(base,13));f(OX,top+y+3,W,1,'#3b3e2e')}
    const worn=(x,y)=>vnoise(x/30+b.x,y/16,1)*.65+vnoise(x/9,y/6,1)*.35+clamp((y-H+44)/44,0,1)*.17+(x/W)*.08;for(let y=0;y<H;y+=4)for(let x=0;x<W;x+=5)if(worn(x,y)>.77){f(OX+x,top+y,5,3,worn(x,y)>.85?'#5a4835':'#6c5a45');f(OX+x,top+y,5,1,'#7c6a52')}
    for(const x of [OX,OX+W-8]){f(x,top,8,H,CREAM);f(x,top,1,H,CREAM_HI);f(x+7,top,1,H,CREAM_LO)}
    f(OX,OY-12,W,12,'#1f1613');brickRect(f,OX,OY-11,W,11,3);f(OX,OY-14,W,3,CREAM);f(OX,OY-11,W,1,'#241a15');
    for(const [cx,bd] of b.frontWin)frontWin(f,OX+cx,OY-88,58,bd?'board':cx<80?'rag':'bare',CREAM,CREAM_LO);
    // band between wall and gable, and shade under it
    f(OX-4,top-4,W+8,7,CREAM);f(OX-4,top-4,W+8,1,CREAM_HI);f(OX-4,top+3,W+8,2,'#2b2018');f(OX,top+5,W,8,'rgba(10,8,6,.3)');
    // bargeboards along the slopes, and the shade they throw
    for(let x=OX-over;x<OX+W+over;x++){const y=Math.round(top-ry(x));if(x>OX+3&&x<OX+W-3)f(x,y+13,1,6,'rgba(12,8,5,.42)');f(x,y+3,1,11,'#17110d');f(x,y+4,1,8,CREAM);f(x,y+4,1,1,CREAM_HI);f(x,y+11,1,1,CREAM_LO);f(x,y,1,4,'#2c2521')}
    // square brackets holding up the eaves
    for(const k of [-.86,-.5,0,.5,.86]){const x=Math.round(M+k*W/2),y=Math.round(top-ry(x)+13);f(x-4,y,8,20,'#17110d');f(x-3,y,6,18,CREAM);f(x-3,y,1,18,CREAM_HI);f(x+2,y,1,18,CREAM_LO)}
    // creeper up the east corner
    for(let k=0;k<9;k++){let x=OX+W-3-(hh(k,1,b.x)*30|0);const t=OY-26-(hh(k,2,b.x)*66|0);for(let y=OY-1;y>t;y--){f(x,y,1,1,'#2a3420');if(hh(y,k,5)<.6){const q=x-4+(hh(y,k,6)*8|0);f(q,y,3,2,['#3d5a2a','#34502a','#4a6632','#2e4422'][(hh(y,k,7)*4)|0])}if(hh(y,k,8)<.3)x+=hh(y,k,9)<.5?-1:1}}});
  c._ox=OX;c._oy=OY;bungCache.set(b,c);return c}
function drawBungalow(b){const [px,py]=scr(b.x*TS,(b.y+b.h)*TS),im=bungImg(b),d=b.doors[0];lc.drawImage(im,px-im._ox,py-im._oy);lampPanes(b);
  lc.save();lc.beginPath();lc.rect(px,py-84,b.w*TS,92);lc.clip();drawDoor0(d.x,d.y,false,true);lc.restore();
  const [dx]=scr(d.x*TS,0);for(const x of [dx-4,dx+32]){rect(x,py-86,4,84,CREAM);rect(x+3,py-86,1,84,CREAM_LO)}rect(dx-7,py-91,46,6,CREAM);rect(dx-7,py-91,46,1,CREAM_HI);rect(dx-7,py-85,46,1,'#3b2f22');
  drawBar(d.x,d.y,dx,py-(BARS.get(idx(d.x,d.y))&&BARS.get(idx(d.x,d.y)).t==='chain'?16:32),'face');
  const x0=px+BUNG.x0,x1=px+BUNG.x1,M=(x0+x1)/2,yb=py+BUNG.out-BUNG.beam;rect(x0,yb-6,x1-x0,-yb+6+py,'rgba(10,9,10,.34)');rect(x0,yb-6,x1-x0,18,'rgba(10,9,10,.3)');
  lc.drawImage(bungPorchImg(b),x0-24,yb-BUNG.rise-BUNG.out-22)}
// the porch gable: its roof runs back to the wall, its face stands at the front edge over the beam
function bungPorchImg(b){let c=pieceCache.bungPorch;if(c)return c;const w=BUNG.x1-BUNG.x0,ox=24,M=ox+w/2,R0=BUNG.rise,o=BUNG.out+4,by=R0+BUNG.out+22,over=16,half=w/2+over,ry=x=>Math.max(0,1-Math.abs(x-M)/half)*(R0+6);
  return pieceCache.bungPorch=mk(w+ox*2,by+16,f=>{
    for(let x=ox-over;x<ox+w+over;x++){const y1=Math.round(by-ry(x)-3),k=Math.abs(x-M|0),row=k/6|0,W0=x<M,C=W0?['#564a40','#5d5147','#50443b']:['#3f362f','#463c35','#3a312b'];for(let y=y1-o;y<y1;){const n=((y+row*7+600)/13|0),z=Math.min(y1,(n+1)*13-row*7-600),t=C[(hh(n,row,W0?7:8)*3)|0];f(x,y,1,z-y,k%6===5?'#1b1613':k%6===0?tone(t,9):t);y=z}}
    f(M-2,by-R0-9-o,5,o,'#6a5d52');f(M-2,by-R0-9-o,1,o,'#84756a');
    for(let y=by-R0+4;y<by;y++){const a=Math.round((w/2)*(y-(by-R0))/R0);shakeRow(f,Math.round(M-a),Math.round(M+a),y,y-(by-R0),['#6a533d','#624c38','#715a43','#5b4633'])}
    // a louvered vent
    f(M-13,by-27,26,21,'#1b140f');f(M-12,by-26,24,19,CREAM);f(M-12,by-26,24,1,CREAM_HI);f(M-9,by-23,18,13,'#2a2018');for(let k=0;k<4;k++)f(M-9,by-23+k*3,18,1,'#8d8368');
    for(let x=ox-over;x<ox+w+over;x++){const y=Math.round(by-ry(x));if(x>ox+4&&x<ox+w-4&&y+16<by)f(x,y+11,1,5,'rgba(12,8,5,.42)');f(x,y+1,1,11,'#17110d');f(x,y+2,1,8,CREAM);f(x,y+2,1,1,CREAM_HI);f(x,y+9,1,1,CREAM_LO);f(x,y-2,1,4,'#2c2521')}
    for(const k of [-.8,.8]){const x=Math.round(M+k*w/2),y=Math.round(by-ry(x)+11);f(x-4,y,8,Math.min(16,by-y+4),'#17110d');f(x-3,y,6,Math.min(14,by-y+3),CREAM);f(x-3,y,1,Math.min(14,by-y+3),CREAM_HI)}
    // the beam
    f(ox-5,by-1,w+10,13,'#17110d');f(ox-4,by,w+8,11,CREAM);f(ox-4,by,w+8,1,CREAM_HI);f(ox-4,by+8,w+8,3,CREAM_LO);for(let k=0;k<16;k++)f(ox+hh(k,1,4)*(w-20)|0,by+2+k%5,5+k%9,1,'#7e6e55')})}
// brick piers with tapered posts, at the front edge of the porch
function drawBungalowPosts(b){const [px,py]=scr(b.x*TS,(b.y+b.h)*TS),yb=py+BUNG.out,yt=yb-BUNG.beam+11;const im=pieceCache.bungPier||(pieceCache.bungPier=mk(30,96,f=>{const h=yb-yt;f(1,h-42,28,42,'#0e0b09');brickRect(f,2,h-41,26,40,17);f(2,h-41,2,40,'rgba(255,220,180,.13)');f(0,h-47,30,7,'#0e0b09');f(1,h-46,28,5,'#8b8272');f(1,h-46,28,1,'#a89e8a');
      for(let y=0;y<h-46;y++){const a=Math.round(5+3*y/(h-46));f(14-a,y,a*2+2,1,'#17110d');f(15-a,y,a*2,1,CREAM);f(15-a,y,2,1,CREAM_HI);f(13+a,y,2,1,CREAM_LO)}f(8,0,14,4,CREAM);f(8,4,14,1,'#5a5140');for(let k=0;k<5;k++)f(11+k*2%7,8+k*7,2,4,'#7a6a52')}));
  for(const x of [BUNG.x0,146,236,BUNG.x1-30])lc.drawImage(im,px+x,yt);
  // the rail, broken where something came through
  for(const [a,z,gap] of [[BUNG.x0+30,146,1],[266,BUNG.x1-30,0]]){for(let x=a+4;x<z-3;x+=8){if(gap&&x>84&&x<118)continue;rect(px+x-1,yb-27,5,24,'#17110d');rect(px+x,yb-26,3,22,CREAM);rect(px+x,yb-26,1,22,CREAM_HI)}
    for(const [p,q] of gap?[[a,86],[118,z]]:[[a,z]]){rect(px+p,yb-31,q-p,6,'#17110d');rect(px+p,yb-30,q-p,4,CREAM);rect(px+p,yb-30,q-p,1,CREAM_HI)}}}
function paintBungalowPorch(b){const x0=b.x*TS+BUNG.x0-4,x1=b.x*TS+BUNG.x1+4,y0=(b.y+b.h)*TS,y1=y0+BUNG.out;
  for(let x=x0;x<x1;x+=7){const c=fpick(['#5b5a52','#54534b','#625f55','#4e4d46']);fr(x,y0,7,y1-y0,c);fr(x,y0,1,y1-y0,'#2f2e29')}for(let k=0;k<26;k++)fr(x0+R(2,x1-x0-14),y0+R(2,BUNG.out-6),R(3,10),R(1,3),'rgba(84,66,46,.5)');
  fr(x0,y1,x1-x0,2,'#7d7a6d');fr(x0,y1+2,x1-x0,11,'#1c1411');for(let r=0;r<3;r++)for(let x=x0+(r%2)*4;x<x1-7;x+=8)fr(x,y1+3+r*4,7,3,fpick(['#6a4236','#5e3b30','#523229','#64402f']));fr(x0,y1+13,x1-x0,3,'rgba(0,0,0,.4)');
  const M=(b.doors[0].x+.5)*TS;for(let s=0;s<3;s++){fr(M-28,y1+s*8,56,8,'#2b2a26');fr(M-28,y1+s*8,56,5,['#86836f','#7a7766','#6e6b5c'][s]);fr(M-28,y1+s*8,56,1,'#a09c86')}fr(M-28,y1+24,56,3,'rgba(0,0,0,.4)')}
