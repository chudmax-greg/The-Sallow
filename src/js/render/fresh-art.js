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
      // Ground has settled and been trampled for decades: broad damp hollows,
      // dead grass mats and exposed stones, with clear scale at the 32px tile.
      for(let n=0;n<2;n++){
        const q=mark(170+n),gx=x+3+(mark(180+n)*25|0),gy=y+4+(mark(190+n)*24|0);
        if(q>.52){
          ctx.fillStyle='rgba(13,14,12,.38)';ctx.beginPath();
          ctx.ellipse(gx,gy,3+(mark(200+n)*4),2+(mark(210+n)*2),mark(220+n)*2,0,Math.PI*2);ctx.fill();
          ctx.fillStyle='rgba(91,83,58,.34)';ctx.fillRect(gx-1,gy-1,2,1);
        }else if(q<.22){
          ctx.fillStyle='#25271d';ctx.fillRect(gx,gy,3,1);ctx.fillRect(gx+1,gy-2,1,2);
          ctx.fillStyle='#666044';ctx.fillRect(gx+2,gy-1,1,1);
        }
      }
      if(mark(225)>.78){
        const gx=x+4+(mark(226)*22|0),gy=y+4+(mark(227)*22|0);
        ctx.fillStyle='rgba(8,9,8,.5)';ctx.fillRect(gx,gy,4,2);
        ctx.fillStyle='rgba(125,111,77,.25)';ctx.fillRect(gx+1,gy-1,2,1);
      }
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
    // Old roofs fail in large, readable places: patched felt, slipped courses,
    // exposed dark decking and moss gathering in the valleys.
    for(let k=0;k<Math.max(2,(w*h/1100)|0);k++){
      const q=faHash(seed,k,31),rx=ox+(faHash(seed,k,32)*Math.max(1,w-13)|0),
        ry=oy+(faHash(seed,k,33)*Math.max(1,h-9)|0);
      if(q>.76){
        f(rx,ry,7+(q*5|0),4,'#211b17');
        f(rx+1,ry+1,5+(q*3|0),2,metal?'#51463a':stone?'#353832':'#3b2925');
        f(rx+2,ry+3,4,1,'rgba(8,7,6,.7)');
      }else if(q<.12){
        f(rx,ry,5,3,'rgba(47,58,35,.72)');
        f(rx+1,ry+3,3,1,'rgba(27,35,24,.65)');
      }
    }
    // A few slipped or missing shingles expose the black under-roof.
    if(!flat&&!metal){
      for(let k=0;k<Math.max(1,(w/70)|0);k++){
        const rx=ox+(faHash(seed,k,34)*Math.max(1,w-8)|0),
          ry=oy+Math.min(h-4,8+(faHash(seed,k,35)*Math.max(1,h-12)|0));
        f(rx,ry,5,2,'#171311');
        f(rx+1,ry+2,3,1,'rgba(137,111,82,.34)');
      }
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

// Replace the old facade compositor itself. This is what makes building faces read as
// different architecture, rather than merely changing the small wall-band texture.
function wallTile(i){
  let c=wallCache.get(i);if(c)return c;
  const x=i%MW,y=i/MW|0,t=map[i],south=wallish(tAt(x,y+1)),bb0=buildings[bIdx[i]];
  const U=t===T.WALL&&bb0&&bb0.up&&!south?bb0.up:0,bi=bIdx[i],b=buildings[bi]||{},mat=b.mat||0;
  const lower=idx(x,y+1),interior=!!bb0&&map[lower]===T.FLOOR&&bIdx[lower]===bi,win=winSet.has(i);
  c=mk(32,96+WEX+U,(F,g)=>{
    const paint=(xx,yy,ww,hh,col)=>F(xx,yy+U,ww,hh,col);
    const dark='#171411',mortar='#1b1916',seed=(x*37+y*71+mat*13)|0;
    if(t===T.PAL&&BROKEN.has(i)){brokenPal(paint,g);return}
    paint(0,0,32,32,'#1b1712');
    for(let k=0;k<8;k++){const q=faHash(seed,k,200),xx=1+(faHash(seed,k,201)*29|0),yy=1+(faHash(seed,k,202)*28|0);if(q>.35)paint(xx,yy,1+(q>.8?2:0),1,'rgba(8,7,6,.6)')}
    if(!south){
      if(t===T.PAL){
        paint(0,32,32,56,'#21180f');
        for(let xx=0;xx<32;xx+=7){const q=faHash(seed,xx,203),tone=q>.6?'#60472b':q>.3?'#49351f':'#382818';paint(xx,32,5,56,tone);paint(xx,32,1,56,'#87613a');paint(xx+5,32,1,56,'#17110b');for(let yy=38;yy<84;yy+=17)if(faHash(seed+xx,yy,204)>.4)paint(xx+1,yy,2,1,'#1a120b')}
        for(let yy=36;yy<88;yy+=25){paint(0,yy,32,3,'#17110b');paint(0,yy,32,1,'#8b6940')}
        for(let xx=2;xx<32;xx+=7)paint(xx,86,2,3,'#100d09');
      }else if(interior){
        const p=b.kind==='BARN'||mat===6?'#33291f':b.paper||'#716858';
        paint(0,32,32,56,p);
        for(let yy=37;yy<84;yy+=9){paint(0,yy,32,1,'rgba(17,13,10,.55)');paint(1,yy+1,31,1,'rgba(174,154,120,.12)')}
        for(let xx=3;xx<32;xx+=10){paint(xx,34,1,48,'rgba(19,14,10,.45)');paint(xx+1,34,1,48,'rgba(193,176,143,.12)')}
        if(win){paint(5,41,22,32,'#211a14');paint(7,43,18,28,'#0b1013');paint(15,43,2,28,'#30261b');paint(7,56,18,1,'#30261b')}
      }else{
        const P={
          0:{base:'#211512',mortar:'#130f0d',blocks:['#5a3028','#713d30','#844b38','#4b2923','#96563e']},
          1:{base:'#1c1813',mortar:'#100e0b',blocks:['#3d3024','#55432e','#6a5136','#806344','#473724']},
          2:{base:'#25201a',mortar:'#17130f',blocks:['#615342','#78664e','#8b7659','#514638','#a08a69']},
          3:{base:'#202322',mortar:'#121514',blocks:['#4b514e','#5d625c','#74776d','#898878','#3e4645']},
          4:{base:'#1c1b19',mortar:'#111110',blocks:['#45443d','#5b584e','#706a5d','#393b39','#826c52']},
          5:{base:'#292720',mortar:'#191713',blocks:['#746d5e','#8a816e','#9e927b','#5f5a4f','#b1a48a']},
          6:{base:'#201a12',mortar:'#110e09',blocks:['#493722','#5d462b','#745735','#896840','#3a2c1d']}
        }[mat]||{base:'#28251f',mortar:'#171411',blocks:['#665e4f','#7a705e','#8d816b','#554f43','#a0937b']};
        paint(0,32,32,56,P.base);
        if(mat===0||mat===3){
          const bh=mat===0?9:13,bw=mat===0?13:17;
          for(let row=0;row<Math.ceil(56/bh);row++){const yy=32+row*bh,off=(row&1)*(bw>>1);for(let xx=-off;xx<32;xx+=bw){const q=faHash(seed+xx,row,210),left=Math.max(0,xx),ww=Math.min(32-left,bw-1);if(ww<=0)continue;const tone=P.blocks[Math.min(4,q*5|0)];paint(left,yy,ww,bh-1,tone);paint(left,yy,ww,1,'rgba(205,181,145,.22)');paint(left,yy+bh-2,ww,2,'rgba(7,7,6,.55)');if(q>.83){paint(left+2,yy+3,3,2,P.mortar);paint(left+3,yy+2,2,1,'rgba(190,168,137,.18)')}}}
        }else if(mat===1||mat===6){
          const plank=mat===6?7:6;
          for(let xx=0;xx<32;xx+=plank){const q=faHash(seed,xx,211),tone=P.blocks[Math.min(4,q*5|0)];paint(xx,32,plank-1,56,tone);paint(xx,32,1,56,'rgba(196,160,111,.2)');paint(xx+plank-1,32,1,56,'rgba(7,6,5,.72)');
            for(let k=0;k<3;k++){const gy=36+(faHash(seed+xx,k,212)*48|0),len=2+(faHash(seed+xx,k,213)*4|0);paint(xx+1,gy,1,len,'rgba(16,11,7,.62)')}
            if(q>.48){const ny=39+(faHash(seed,xx,214)*43|0);paint(xx+2,ny,1,1,'#17130e');paint(xx+3,ny+1,2,1,'rgba(188,155,110,.28)')}
          }
          for(let yy=46;yy<88;yy+=20)paint(0,yy,32,1,'rgba(10,8,6,.5)');
        }else if(mat===4){
          for(let xx=0;xx<32;xx+=5){const q=faHash(seed,xx,215),tone=P.blocks[Math.min(4,q*5|0)];paint(xx,32,3,56,tone);paint(xx,32,1,56,'rgba(194,182,155,.25)');paint(xx+3,32,2,56,'rgba(7,8,8,.68)');if(q>.36){const ry=35+(faHash(seed,xx,216)*48|0);paint(xx+1,ry,1,7,'rgba(116,55,32,.7)')}}
          for(let yy=42;yy<88;yy+=17)for(let xx=3;xx<32;xx+=10)paint(xx,yy,1,1,'#11110f');
        }else{
          // Painted siding or plaster with broad areas of loss, not tiny uniform scratches.
          for(let yy=32;yy<88;yy+=8){const q=faHash(seed,yy,217),tone=P.blocks[Math.min(4,q*5|0)];paint(0,yy,32,7,tone);paint(0,yy,32,1,'rgba(213,193,158,.2)');paint(0,yy+7,32,1,'rgba(8,7,6,.6)');for(let xx=2;xx<32;xx+=13)if(faHash(seed+xx,yy,218)>.4)paint(xx,yy,1,7,'rgba(15,12,9,.4)')}
          for(let k=0;k<8;k++){const q=faHash(seed,k,219);if(q>.35){const xx=faHash(seed,k,220)*27|0,yy=34+(faHash(seed,k,221)*44|0),ww=3+(q*7|0),hh=2+(q*5|0);paint(xx,yy,ww,hh,'#29251f');paint(xx+1,yy+hh,Math.max(1,ww-2),1,'rgba(178,160,130,.32)')}}
        }
        // One deep foundation course separates the building from the ground.
        paint(0,82,32,6,'#211d18');for(let xx=0;xx<32;xx+=8){paint(xx,82,7,6,mat===3?'#343b3a':'#342b22');paint(xx,82,7,1,'rgba(187,169,135,.16)');paint(xx+7,82,1,6,'rgba(7,7,6,.7)')}
        // Water marks, cracks and larger missing patches are world-position deterministic.
        for(let k=0;k<7;k++){const q=faHash(seed,k,222),xx=1+(faHash(seed,k,223)*29|0),yy=35+(faHash(seed,k,224)*43|0);if(q>.72){paint(xx,yy,1,5+(q*12|0),'rgba(10,9,8,.55)');paint(xx+1,yy+3,1,3,'rgba(176,157,126,.2)')}else if(q<.09){paint(xx,yy,3,2,'rgba(12,10,8,.55)')}}
        // Decades of exposure: damage is concentrated where water, feet and repairs
        // would actually affect a building, rather than evenly scattered noise.
        const wear=faHash(seed,mat,227);
        // Rain tracks begin at the eaves and run down the same face over many winters.
        for(let k=0;k<3;k++){
          const wx=2+(faHash(seed,k,228)*27|0),wy=35+(faHash(seed,k,229)*8|0);
          const len=8+(faHash(seed,k,230)*27|0),ww=faHash(seed,k,231)>.72?2:1;
          if(faHash(seed,k,232)>.28){
            paint(wx,wy,ww,len,'rgba(9,9,8,.30)');
            paint(wx+ww,wy+3,1,Math.max(3,len-7),'rgba(142,126,101,.12)');
          }
        }
        // Plaster and mortar have fallen away in broad, stepped scars.
        if((mat===0||mat===3||mat===5)&&wear>.24){
          const px=3+(faHash(seed,1,233)*23|0),py=51+(faHash(seed,1,234)*27|0);
          const pw=4+(faHash(seed,1,235)*7|0),ph=3+(faHash(seed,1,236)*6|0);
          paint(px,py,pw,ph,mat===0?'#211815':mat===3?'#30322f':'#292720');
          paint(px+1,py+ph,pw-2,1,'rgba(173,151,119,.32)');
          paint(px+2,py+1,Math.max(1,pw-4),1,'rgba(8,7,6,.38)');
          if(mat===0)paint(px+pw-1,py+1,1,ph-1,'#100d0b');
        }
        // Timber repairs are visibly newer, but already weathered and mismatched.
        if((mat===1||mat===2||mat===6)&&wear>.38){
          const px=3+(faHash(seed,2,237)*21|0),py=59+(faHash(seed,2,238)*17|0);
          const pw=5+(faHash(seed,2,239)*6|0);
          paint(px,py,pw,5,'#30271d');
          paint(px+1,py+1,pw-2,3,mat===6?'#51402b':'#554532');
          paint(px+1,py+1,1,3,'rgba(184,150,103,.24)');
          paint(px+2,py+2,1,1,'#17130e');
          paint(px+pw-2,py+2,1,1,'#17130e');
        }
        // Rust bleeds below old fasteners on sheet metal; moss holds at damp footings.
        if(mat===4){
          for(let k=0;k<4;k++){
            const rx=2+(faHash(seed,k,240)*27|0),ry=39+(faHash(seed,k,241)*30|0);
            if(faHash(seed,k,242)>.25){
              paint(rx,ry,1,3+(faHash(seed,k,243)*7|0),'rgba(125,61,34,.62)');
              paint(rx+1,ry+2,1,2,'rgba(71,47,32,.55)');
            }
          }
        }
        if(wear>.18){
          const mossX=faHash(seed,3,244)*25|0;
          paint(mossX,84,3+(faHash(seed,3,245)*5|0),2,'rgba(69,76,43,.42)');
          paint(mossX+1,86,2,1,'rgba(28,35,24,.55)');
        }
        if(win){
          const lit=!!b.ww&&!b.ruin;
          paint(4,39,24,34,'#100e0c');paint(6,41,20,30,'#30271e');paint(8,43,16,26,lit?'#8d612e':'#0b1115');
          paint(15,43,2,26,'#241b13');paint(8,55,16,2,'#241b13');
          paint(5,39,22,2,'#a18a63');paint(5,71,22,2,'#0b0908');paint(4,40,2,32,'#0b0908');paint(26,40,2,32,'#0b0908');
          if(lit){paint(9,44,6,10,'#d6a34f');paint(17,44,6,10,'#b77e37');paint(9,57,6,12,'#b77e37');paint(17,57,6,12,'#d6a34f');paint(10,44,3,1,'#f4d18a')}
          else if(b.ruin){paint(7,44,18,3,'#604a32');paint(7,53,18,3,'#604a32');paint(7,62,18,3,'#604a32');paint(8,45,1,1,'#92744e')}
          else{paint(8,45,6,7,'#2c3c43');paint(18,58,5,8,'#26353c');paint(10,46,2,1,'#7c8c91')}
        }
        if(b.ruin){for(let k=0;k<2;k++){const xx=faHash(seed,k,225)*20|0,yy=43+(faHash(seed,k,226)*27|0);paint(xx,yy,5,7,'#090807');paint(xx+1,yy+7,3,1,'rgba(150,123,89,.25)')}}
      }
      paint(0,88,32,8+WEX,'#191714');for(let xx=0;xx<32;xx+=8){paint(xx,88,7,8+WEX,'#373027');paint(xx,88,7,1,'rgba(195,167,128,.18)');paint(xx+7,88,1,8+WEX,'#0e0d0b')}
    }
    if(U)tallBand(F,g,bb0,x,y,U);
  });
  if(wallCache.size>5000)wallCache.clear();
  wallCache.set(i,c);return c;
}

// ---------- asset-wide finish pass: props, furniture, pickups and field hardware ----------
const faContainerLegacy=drawContainer0;
drawContainer0=function(c){
  const [x,y]=scr(c.x,c.y+12),atlas=ASSET_CACHE.img.get('props_01|normal');
  const propCell={'Cabinet':0,'Icebox':1,'Trunk':2,'Hay':3,'Feed bin':4,'Cellar':5,'Wagon':6,'Pew':7,'Desk':8,'Locker':9,'Footlocker':10,'Shelf':11,'Dresser':12,'Table':13,'Chair':14,'Armchair':15}[c.kind];
  if(atlas&&propCell!==undefined){
    rect(x-17,y+1,34,3,'rgba(0,0,0,.42)');
    lc.drawImage(atlas,propCell*64,0,64,64,x-18,y-42,36,42);
    if(c.searched){rect(x-11,y-22,22,2,'rgba(10,8,6,.45)')}
    return;
  }
  faContainerLegacy(c);
  const seed=(c.tx||0)*37+(c.ty||0)*19+(c.kind||'').length*11;
  const wood=['Cabinet','Icebox','Trunk','Hay','Feed bin','Wagon','Pew','Desk','Shelf','Dresser','Table','Chair','Armchair','Footlocker'];
  const metal=['Locker','Cellar','vault'];
  if(wood.includes(c.kind)){
    // Fine grain, exposed end grain, dark joints and hand-forged fasteners.
    for(let k=0;k<5;k++){const yy=y-4-faHash(seed,k,1)*23,xx=x-12+faHash(seed,k,2)*24;
      rect(xx,yy,4+faHash(seed,k,3)*10,1,k%2?'rgba(24,15,9,.45)':'rgba(183,139,83,.22)')}
    for(const xx of [x-10,x+9])for(const yy of [y-23,y-5]){
      rect(xx,yy,2,2,'#17110c');rect(xx,yy,1,1,'#9a805b')}
    if(faHash(seed,1,4)>.45){rect(x-13,y-2,26,1,'rgba(12,9,7,.55)')}
  }else if(metal.includes(c.kind)){
    for(let k=0;k<7;k++){const xx=x-8+faHash(seed,k,5)*16,yy=y-28+faHash(seed,k,6)*25;
      rect(xx,yy,1,2+faHash(seed,k,7)*6,'rgba(157,116,72,.48)')}
    for(const xx of [x-7,x+6]){rect(xx,y-30,1,2,'#9b9a8c');rect(xx,y-29,1,1,'#171817')}
  }
  // Contact dirt and a small cast shadow make each object sit on the new ground.
  rect(x-12,y+1,24,1,'rgba(7,6,5,.32)');
};
const faStationLegacy=drawStation0;
drawStation0=function(s){
  faStationLegacy(s);
  const [x,y]=scr(s.x,s.y+12),seed=(s.x|0)*23+(s.y|0)*31+(s.kind||'').length*17;
  if(['bench','stash','chest','market'].includes(s.kind)){
    for(let k=0;k<7;k++){const xx=x-18+faHash(seed,k,1)*36,yy=y-17+faHash(seed,k,2)*13;
      rect(xx,yy,2+faHash(seed,k,3)*5,1,k%2?'rgba(20,13,8,.5)':'rgba(184,143,91,.24)')}
    for(const xx of [x-17,x+15]){rect(xx,y-13,1,1,'#17110c');rect(xx,y-12,1,1,'#a88a5a')}
  }else if(s.kind==='water'||s.kind==='vault'){
    for(let k=0;k<5;k++){const xx=x-8+faHash(seed,k,4)*16,yy=y-32+faHash(seed,k,5)*29;
      rect(xx,yy,1,3+faHash(seed,k,6)*4,'rgba(137,83,48,.5)')}
    rect(x-5,y-2,10,1,'rgba(174,163,139,.2)');
  }
};
const faFenceLegacy=drawFence;
drawFence=function(x,y){
  faFenceLegacy(x,y);
  const [px,py]=scr(x*TS,y*TS),seed=x*71+y*43;
  for(let k=0;k<5;k++){const xx=px+3+faHash(seed,k,1)*25,yy=py-10+faHash(seed,k,2)*25;
    rect(xx,yy,1,2+faHash(seed,k,3)*5,'rgba(19,13,8,.5)')}
  if(faHash(seed,8,4)>.6){rect(px+14,py-12,4,1,'rgba(173,143,98,.32)')}
};
const faItemIconLegacy=itemIcon,faIconDone=new WeakSet(),faIconCache=new Map();
const faIconCells={food:0,cash:1,rounds:2,shells:3,scrap:4,bandages:5,rifle:6,flares:7,oil:8,powder:9,booze:10,water:11,cigs:12,cigar:13,grain:14,flour:15};
const faWeaponCells={knife:0,hatchet:1,hammer:2,bat:3,rebar:4,pipe:4,machete:5,brick:6,board:7,bone:8,bottle:9,crowbar:10,shovel:11,cleaver:12,sickle:13,bow:14,arrows:15,rev:16,pipeshot:17,piperifle:18,derringer:19,stevens:20,singleshot:21,spring03:22,win94:23,win97:24,m1911:25,luger:26,c96:27,rem8:28,flare:29,thompson:30,bar:31};
itemIcon=function(k){
  const atlas=ASSET_CACHE.img.get('items_01|normal'),cell=faIconCells[k];
  const weaponAtlas=ASSET_CACHE.img.get('weapons_01|normal'),weaponCell=faWeaponCells[k];
  if(weaponAtlas&&weaponCell!==undefined){
    if(!faIconCache.has(k)){const c=document.createElement('canvas');c.width=c.height=26;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(weaponAtlas,weaponCell*32,0,32,32,0,0,26,26);faIconCache.set(k,c)}
    return faIconCache.get(k);
  }
  if(atlas&&cell!==undefined){
    if(!faIconCache.has(k)){const c=document.createElement('canvas');c.width=c.height=26;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(atlas,cell*32,0,32,32,0,0,26,26);faIconCache.set(k,c)}
    return faIconCache.get(k);
  }
  const c=faItemIconLegacy(k);
  if(c&&c.getContext&&!faIconDone.has(c)){
    faIconDone.add(c);const g=c.getContext('2d');
    g.save();g.globalCompositeOperation='source-atop';
    for(let y=1;y<c.height;y+=5){g.fillStyle='rgba(225,208,169,.055)';g.fillRect(1,y,c.width-2,1)}
    g.restore();
    g.save();g.globalCompositeOperation='destination-over';g.fillStyle='rgba(5,4,4,.12)';g.fillRect(0,0,c.width,c.height);g.restore();
  }
  return c;
};
const faDrawItemLegacy=drawItem;
drawItem=function(it){
  faDrawItemLegacy(it);
  const [x,y]=scr(it.x,it.y),seed=(it.x|0)*29+(it.y|0)*47;
  for(let k=0;k<4;k++){const xx=x-6+faHash(seed,k,1)*12,yy=y-1+faHash(seed,k,2)*4;
    rect(xx,yy,1,1,k%2?'rgba(226,216,188,.5)':'rgba(10,8,7,.5)')}
};
