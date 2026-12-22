// ---------- THE SALLOW: fresh environmental art direction ----------
// A complete material pass, not a filter over the old tile art. The old painter remains
// responsible for cache scheduling; its pixels are replaced once a chunk is complete.
function faHash(x,y,k=0){
  let n=Math.imul((x|0)^Math.imul(k+1,0x9e3779b1),0x85ebca6b);
  n=Math.imul(n^((y|0)+0x27d4eb2d),0xc2b2ae35);
  n^=n>>>16;n=Math.imul(n,0x7feb352d);n^=n>>>15;
  return (n>>>0)/4294967295;
}
function faMix(a,b,t){return a+(b-a)*t}
function faRgb(r,g,b){return [r,g,b]}
function faPaintChunk(ci,budgetMs){
  paintChunkLegacy(ci,budgetMs);
  const ch=FCH[ci];
  if(!ch||!ch.g||ch.job||ch.freshRebuilt)return;
  const cv=ch.c,ctx=cv.getContext('2d'),cx0=(ci%FCX)*FCS,cy0=(ci/FCX|0)*FCS;
  const w=cv.width,h=cv.height,img=ctx.createImageData(w,h),D=img.data;
  const pal={
    grass:[[25,31,24],[39,45,31],[54,57,36],[68,67,42],[82,76,48]],
    dirt:[[31,25,20],[48,36,27],[66,48,33],[87,65,43],[105,80,53]],
    road:[[23,24,23],[35,35,33],[49,48,44],[65,62,55],[79,75,66]],
    cobble:[[31,31,29],[49,48,44],[69,66,59],[91,86,76],[111,104,91]],
    wood:[[30,25,21],[48,38,30],[69,53,39],[91,70,50],[111,88,63]],
    stone:[[25,29,31],[39,45,47],[55,62,63],[73,79,78],[91,96,92]],
    field:[[35,29,21],[55,44,29],[77,61,38],[98,78,48],[119,96,58]],
    rail:[[28,29,28],[42,42,39],[57,55,50],[72,68,60],[88,82,71]]
  };
  const baseAt=(tx,ty)=>{const i=idx(tx,ty),t=map[i];return COB[i]?T.ROAD:floorBase(t)};
  for(let py=0;py<h;py++)for(let px=0;px<w;px++){
    const wx=cx0+px,wy=cy0+py,tx=wx>>5,ty=wy>>5,base=baseAt(tx,ty),lx=wx&31,ly=wy&31;
    const a=faHash(wx>>3,wy>>3,1),b=faHash(wx>>1,wy>>1,2),c=faHash(wx,wy,3),macro=faHash(tx,ty,4);
    let p=pal.grass,level=1;
    if(base===T.GROUND){p=pal.grass;level=macro>.72?3:macro>.43?2:1}
    else if(base===T.DIRT){p=pal.dirt;level=macro>.7?3:macro>.35?2:1}
    else if(base===T.ROAD){p=COB[idx(tx,ty)]?pal.cobble:pal.road;level=macro>.78?3:macro>.4?2:1}
    else if(base===T.FIELD){p=pal.field;level=macro>.7?3:macro>.36?2:1}
    else if(base===T.RAIL){p=pal.rail;level=macro>.65?3:2}
    else if(base===T.FLOOR){p=pal.wood;level=macro>.72?3:macro>.35?2:1}
    else if(base===T.OUT){p=pal.stone;level=macro>.68?3:2}
    else if(base===T.VOID){const o=(py*w+px)*4;D[o]=5;D[o+1]=5;D[o+2]=6;D[o+3]=255;continue}
    else {p=pal.stone;level=2}
    let col=p[Math.max(0,Math.min(4,level+(a>.83?1:a<.15?-1:0)))];
    let grain=(b-.5)*10+(c-.5)*5;
    // material-specific directional structure
    if(base===T.GROUND){
      const bare=faHash(tx+Math.floor(lx/5),ty+Math.floor(ly/5),9);
      if(bare>.78){col=pal.dirt[bare>.94?3:2];grain*=.65}
      else if((faHash(wx>>2,wy>>2,11)>.84)&&((lx+ly*3)%7<2)){col=pal.grass[4]}
    }else if(base===T.DIRT){
      const across=(map[idx(tx-1,ty)]===T.DIRT||map[idx(tx+1,ty)]===T.DIRT)?ly:lx;
      if((across>8&&across<12)||(across>21&&across<25))col=pal.dirt[0];
    }else if(base===T.ROAD&&!COB[idx(tx,ty)]){
      const horiz=map[idx(tx-1,ty)]===T.ROAD||map[idx(tx+1,ty)]===T.ROAD;
      const across=horiz?ly:lx;
      if((across>7&&across<11)||(across>21&&across<25))col=pal.road[0];
      if((faHash(wx>>2,wy>>2,12)>.93))col=pal.cobble[2];
    }else if(base===T.FIELD){
      const furrow=(ly%9)<2;
      if(furrow)col=pal.field[0];
      else if(faHash(wx>>2,wy>>2,13)>.89)col=pal.field[4];
    }else if(base===T.RAIL){
      if(faHash(wx>>1,wy>>1,14)>.83)col=pal.rail[4];
    }else if(base===T.FLOOR){
      const board=(ly>>3),seam=(ly&7)===0,stagger=((board&1)*13);
      if(seam||((lx+stagger)%32===0))col=pal.wood[0];
      else if(((lx+stagger)%32)<2)col=pal.wood[3];
      if(faHash(tx*7+board,ty*5+Math.floor(lx/7),15)>.985)col=pal.wood[0];
    }else if(base===T.OUT||base===T.ROAD&&COB[idx(tx,ty)]){
      const stoneX=(lx+((ty&1)*5))%10,stoneY=ly%7;
      if(stoneX===0||stoneY===0)col=pal.stone[0];
      else if(stoneX===1||stoneY===1)col=pal.stone[3];
    }
    const o=(py*w+px)*4;
    D[o]=Math.max(0,Math.min(255,col[0]+grain));D[o+1]=Math.max(0,Math.min(255,col[1]+grain*.9));D[o+2]=Math.max(0,Math.min(255,col[2]+grain*.72));D[o+3]=255;
  }
  ctx.clearRect(0,0,w,h);ctx.putImageData(img,0,0);
  // Large hand-shaped marks establish material scale. Every mark is tied to world coordinates.
  for(let ty=(cy0>>5);ty<Math.ceil((cy0+h)/32);ty++)for(let tx=(cx0>>5);tx<Math.ceil((cx0+w)/32);tx++){
    if(tx<0||ty<0||tx>=MW||ty>=MH)continue;
    const i=idx(tx,ty),t=map[i],base=COB[i]?T.ROAD:floorBase(t),x=tx*32-cx0,y=ty*32-cy0;
    const mark=(k)=>faHash(tx,ty,k);
    if(base===T.GROUND){
      for(let n=0;n<5;n++){const q=mark(20+n);if(q>.43){const gx=x+2+(mark(30+n)*27|0),gy=y+3+(mark(40+n)*26|0);ctx.fillStyle=q>.8?'#7c7448':'#4e5837';ctx.fillRect(gx,gy,1,1);ctx.fillRect(gx+1,gy-2,1,2);ctx.fillRect(gx-1,gy-1,1,1)}}
      if(mark(55)>.68){ctx.fillStyle='#171b16';ctx.beginPath();ctx.ellipse(x+5+mark(56)*22,y+5+mark(57)*22,3+mark(58)*5,2+mark(59)*3,mark(60)*3,0,Math.PI*2);ctx.fill()}
    }else if(base===T.ROAD&&!COB[i]){
      const horiz=map[idx(tx-1,ty)]===T.ROAD||map[idx(tx+1,ty)]===T.ROAD;
      ctx.fillStyle='rgba(12,13,13,.45)';
      for(const n of [0,1]){const off=8+n*13;if(horiz)ctx.fillRect(x,y+off,32,1);else ctx.fillRect(x+off,y,1,32)}
      for(let n=0;n<7;n++){const gx=x+2+(mark(70+n)*28|0),gy=y+2+(mark(80+n)*28|0);ctx.fillStyle=mark(90+n)>.5?'#827d70':'#4b4943';ctx.fillRect(gx,gy,1+(n%3===0?1:0),1)}
    }else if(base===T.ROAD&&COB[i]||base===T.OUT){
      for(let row=0;row<4;row++)for(let col=0;col<4;col++){const sx=x+col*8+(row%2)*4,sy=y+row*7,hh=mark(100+row*5+col);ctx.fillStyle='rgba(9,10,10,.5)';ctx.fillRect(sx,sy,7,6);ctx.fillStyle=hh>.5?'#65645d':'#4b4d4b';ctx.fillRect(sx,sy,6,5);ctx.fillStyle='rgba(170,164,145,.22)';ctx.fillRect(sx+1,sy,4,1)}
    }else if(base===T.FLOOR){
      for(let row=0;row<4;row++){const off=(row&1)*13;ctx.fillStyle='rgba(12,9,7,.7)';ctx.fillRect(x,y+row*8,32,1);ctx.fillStyle='rgba(174,135,91,.18)';ctx.fillRect(x,y+row*8+1,32,1);if(mark(130+row)>.3){const k=2+(mark(140+row)*20|0);ctx.fillStyle='rgba(20,13,9,.6)';ctx.fillRect(x+k,y+row*8+3,1,2);ctx.fillRect(x+k+1,y+row*8+4,5,1)}for(let col=0;col<2;col++){const nx=x+((col*17+off+4)%30),ny=y+row*8+3;ctx.fillStyle='rgba(12,9,7,.6)';ctx.fillRect(nx,ny,1,1)}}
    }else if(base===T.FIELD){
      ctx.fillStyle='rgba(17,14,10,.35)';for(let k=2;k<32;k+=6)ctx.fillRect(x+k,y,1,32);
      for(let n=0;n<6;n++){const gx=x+2+(mark(150+n)*28|0),gy=y+2+(mark(160+n)*28|0);ctx.fillStyle='#a18a55';ctx.fillRect(gx,gy,2,1)}
    }else if(base===T.RAIL){
      for(let k=3;k<32;k+=7){ctx.fillStyle='#252523';ctx.fillRect(x+k,y+2,3,28);ctx.fillStyle='#786f5e';ctx.fillRect(x+k,y+2,1,28)}
    }
  }
  ch.freshRebuilt=true;
}
function paintChunk(ci,budgetMs){faPaintChunk(ci,budgetMs)}

// New wall language: heavy, individually legible materials with deep joints and chipped edges.
function wallBand(f,b,t,interior){
  const Y=32,H=40,m=b.mat||0,seed=(b.x||0)*31+(b.y||0)*17;
  if(t===T.PAL){f(0,Y,32,H,'#17130f');for(let x=0;x<32;x+=8){f(x,Y,7,H,'#493522');f(x+1,Y,2,H,'#725338');f(x+5,Y,1,H,'#241a12')}return}
  if(interior){const p=b.kind==='BARN'||m===6?'#33291f':b.paper||'#6b6253';f(0,Y,32,H,p);for(let y=Y+4;y<Y+H;y+=8){f(0,y,32,1,'rgba(17,13,10,.55)');f(2+(faHash(seed,y,1)*25|0),y+2,1,4,'rgba(18,13,9,.32)')}return}
  const palettes={
    0:['#241916','#543128','#704334','#8a5740','#a06a4e'], // old brick
    1:['#1d1914','#45372a','#594631','#72583a','#8b704a'], // timber
    2:['#211b17','#55483b','#74614d','#8a765d','#a18a6c'], // clapboard
    3:['#242522','#56564c','#747366','#928e7d','#aaa38e'], // limestone
    4:['#191a1a','#3d3932','#5c5549','#777061','#918978'], // corrugated metal
    5:['#292722','#615b4f','#827a69','#a09782','#b2a88f'], // plaster
    6:['#201a13','#403222','#59442c','#725737','#8a6a43']
  };
  const p=palettes[m]||palettes[5];f(0,Y,32,H,p[0]);
  if(m===0||m===3){
    const brickH=m===0?7:10,brickW=m===0?12:16;
    for(let row=0;row<Math.ceil(H/brickH);row++){const yy=Y+row*brickH,off=(row&1)*(brickW>>1);for(let xx=-off;xx<32;xx+=brickW){const q=faHash(seed+xx,row,2),x=Math.max(0,xx),ww=Math.min(32-x,brickW-1);if(ww<=0)continue;const tone=p[1+(q*4|0)];f(x,yy,ww,brickH-1,tone);f(x,yy,ww,1,hex2(tone,12));f(x,yy+brickH-2,ww,1,'rgba(12,10,9,.55)');if(q>.83)f(x+2,yy+2,2,1,'rgba(20,14,11,.45)')}}
  }else if(m===1||m===6){
    for(let x=0;x<32;x+=5){const q=faHash(seed,x,3),tone=p[1+(q*4|0)];f(x,Y,4,H,tone);f(x,Y,1,H,hex2(tone,15));f(x+4,Y,1,H,'rgba(12,9,7,.65)');for(let y=Y+4;y<Y+H;y+=13)if(faHash(seed+x,y,4)>.58)f(x+1,y,2,1,'rgba(15,11,8,.6)')}
    for(let y=Y+12;y<Y+H;y+=14)f(0,y,32,1,'rgba(15,11,8,.5)');
  }else if(m===4){
    for(let x=0;x<32;x+=4){f(x,Y,2,H,p[2]);f(x+2,Y,1,H,p[0]);f(x+3,Y,1,H,'rgba(180,166,140,.12)')}
    for(let y=Y+7;y<Y+H;y+=13)for(let x=3;x<32;x+=8)f(x,y,1,1,'#171715');
  }else{
    for(let y=Y;y<Y+H;y+=6){const q=faHash(seed,y,5),tone=p[1+(q*4|0)];f(0,y,32,5,tone);f(0,y,1,5,hex2(tone,-10));f(0,y+5,32,1,'rgba(17,14,11,.55)')}
  }
  // Water staining, missing mortar and chipped plaster are concentrated near the footing.
  for(let x=0;x<32;x+=3){const q=faHash(seed+x,7,6);if(q>.55)f(x,Y+H-4,1+(q*3|0),4,'rgba(13,12,9,.42)');if(q>.88)f(x,Y+H-7,2,2,'rgba(73,83,49,.55)')}
  for(let k=0;k<9;k++){const q=faHash(seed,k,7),x=1+(faHash(seed,k,8)*29|0),y=Y+4+(faHash(seed,k,9)*31|0);if(q>.7)f(x,y,1+(q>.9?2:0),1,'rgba(12,10,9,.6)');else if(q<.08)f(x,y,2,1,'rgba(205,185,145,.2)')}
  f(0,Y,32,2,'rgba(8,7,6,.65)');
}

// New roofs: overlapping shingle courses, broken slate, rusted standing seams and patchwork.
function roofImg(bi){
  let c=roofCache.get(bi);if(c)return c;if(roofCache.size>500)roofCache.clear();
  const b=buildings[bi],w=b.w*32,h=(b.h-1)*32,ox=4,oy=26,seed=(b.x||0)*41+(b.y||0)*23+(bi||0);
  c=mk(w+8,h+oy+20,f=>{
    f(0,0,w+8,h+oy+20,'#100d0b');f(ox-2,oy-2,w+4,h+4,'#171311');
    const flat=b.roof==='flat',metal=b.mat===4||b.roof==='metal',stone=b.mat===3||b.roof==='slate';
    if(flat){
      f(ox,oy,w,h,'#3a3832');for(let y=oy+4;y<oy+h;y+=13){f(ox,y,w,1,'#252522');for(let x=ox+6;x<ox+w;x+=24)if(faHash(seed+x,y,1)>.55)f(x,y+2,5,2,'#514d43')}
      for(let k=0;k<12;k++){const x=ox+(faHash(seed,k,2)*Math.max(1,w-12)|0),y=oy+(faHash(seed,k,3)*Math.max(1,h-8)|0);f(x,y,5,2,'rgba(12,12,11,.55)')}
    }else if(metal){
      f(ox,oy,w,h,'#302e29');for(let x=ox;x<ox+w;x+=7){const q=faHash(seed,x,4),tone=q>.6?'#666052':q>.3?'#514c43':'#3d3a34';f(x,oy,5,h,tone);f(x,oy,1,h,'rgba(170,151,119,.22)');f(x+5,oy,1,h,'rgba(10,10,9,.65)');if(q>.76)f(x+2,oy+7,1,h-12,'rgba(111,58,34,.4)')}
    }else{
      const sh=stone?8:7,sw=stone?15:12;
      for(let row=0;row<Math.ceil(h/sh);row++){const yy=oy+row*sh,off=(row&1)*(sw>>1);for(let xx=-off;xx<w;xx+=sw){const q=faHash(seed+xx,row,5),x=ox+Math.max(0,xx),ww=Math.min(sw-1,w-Math.max(0,xx));if(ww<=0)continue;const tone=stone?(q>.7?'#77776d':q>.35?'#5c5d57':'#444741'):(q>.7?'#5b3027':q>.35?'#49302a':'#382a27');f(x,yy,ww,sh-1,tone);f(x,yy,ww,1,stone?'rgba(177,174,153,.22)':'rgba(170,124,91,.2)');f(x,yy+sh-2,ww,1,'rgba(9,8,8,.6)');if(q>.91)f(x+2,yy+2,2,1,'rgba(13,12,11,.6)')}}
    }
    // Eaves and ridge catch the only light in the palette.
    f(ox-2,oy+h-1,w+4,3,'#171412');f(ox-1,oy+h-2,w+2,1,'rgba(174,151,119,.24)');
    if(!flat){if(w>=h){f(ox,oy+(h>>1)-2,w,3,'#292622');f(ox,oy+(h>>1)-1,w,1,'rgba(180,164,137,.2)')}else{f(ox+(w>>1)-2,oy,3,h,'#292622')}}
    // Repairs, missing shingles, moss and soot are unique to each building.
    for(let k=0;k<Math.max(6,(w*h/700)|0);k++){const x=ox+(faHash(seed,k,10)*Math.max(1,w-5)|0),y=oy+(faHash(seed,k,11)*Math.max(1,h-5)|0),q=faHash(seed,k,12);if(q>.68)f(x,y,2+(q*5|0),1,'rgba(15,12,10,.58)');else if(q<.08)f(x,y,3,2,'rgba(62,73,43,.58)')}
  });
  c.lw=w+8;c.lh=h+oy+20;roofCache.set(bi,c);return c;
}

// Repaint the existing foliage sprites into the new dead-season palette before they are drawn.
// Character sprites are deliberately untouched.
function faRepaintVegetation(sprite,kind,variant){
  if(!sprite||!sprite.width||!sprite.height)return;
  const g=sprite.getContext('2d');if(!g)return;
  const im=g.getImageData(0,0,sprite.width,sprite.height),d=im.data;
  const treePal=[[17,22,20],[27,34,28],[39,46,35],[53,59,43],[70,72,51]];
  const bushPal=[[20,25,20],[31,38,27],[43,50,34],[58,64,41],[75,77,49]];
  const grassPal=[[54,49,35],[72,65,43],[91,81,52],[111,98,62],[132,116,73]];
  for(let i=0;i<d.length;i+=4){
    if(d[i+3]<8)continue;
    const r=d[i],gg=d[i+1],b=d[i+2],green=gg>r*1.05&&gg>b*1.04;
    if(kind==='grass'){
      if(green){const lum=(r+gg+b)/3,step=Math.max(0,Math.min(4,Math.round((lum-28)/15)));const p=grassPal[step];d[i]=p[0];d[i+1]=p[1];d[i+2]=p[2]}
      else if(gg>r*1.05&&r>b*.85){d[i]=Math.round(r*.9);d[i+1]=Math.round(gg*.86);d[i+2]=Math.round(b*.72)}
    }else if(green){
      const lum=(r+gg+b)/3,step=Math.max(0,Math.min(4,Math.round((lum-18)/13))),p=(kind==='tree'?treePal:bushPal)[step];
      const v=variant%3===0?1:variant%3===1?.94:.88;
      d[i]=Math.round(p[0]*v);d[i+1]=Math.round(p[1]*v);d[i+2]=Math.round(p[2]*v);
    }else if(kind!=='grass'&&r>gg*1.15&&r>b*1.12){
      // Dead branches and exposed wood lose their orange saturation.
      d[i]=Math.round(r*.78);d[i+1]=Math.round(gg*.82);d[i+2]=Math.round(b*.86);
    }
  }
  g.putImageData(im,0,0);
}
for(let v=0;v<GRASS.length;v++)for(const frame of GRASS[v])faRepaintVegetation(frame,'grass',v);
for(let v=0;v<BUSHES.length;v++)faRepaintVegetation(BUSHES[v],'bush',v);
for(let v=0;v<TREES.length;v++)faRepaintVegetation(TREES[v],'tree',v);
