// noise is sampled straight from the hash: the map is far too big to keep a lattice for every scale in memory
const FN=(()=>{const field=(cell,k)=>(x,y)=>{const fx=x/cell,fy=y/cell,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),a=hh(ix,iy,k),b=hh(ix+1,iy,k),c=hh(ix,iy+1,k),d=hh(ix+1,iy+1,k);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy};
  return{n1:field(170,1),n2:field(38,2),n3:field(9,3),n4:field(3,7)}})();
const floorBase=t=>t===T.DOOR?T.FLOOR:t===T.CAR?T.ROAD:(t===T.TREE||t===T.WALL||t===T.PAL||t===T.FENCE||t===T.STRUCT)?T.GROUND:t===T.CROP?T.FIELD:t;
// grass, bushes and corn are sprites, not paint. They are worked out one 32x32 tile block at a time, when you get near
const GBLK=new Map();
function grassBlock(bx,by){const key=by*4096+bx;let e=GBLK.get(key);if(e)return e;e={g:[],b:[],c:[]};for(let k=0;k<32;k++){e.g.push([]);e.b.push([]);e.c.push([])}
  for(let r=0;r<32;r++)for(let q=0;q<32;q++){const x=bx*32+q,y=by*32+r;if(x>=MW||y>=MH_W)continue;const t=map[idx(x,y)];
    if(t===T.CROP){e.c[r].push({x:x*TS+16,y:y*TS+30,v:(x*7+y*13)%6});continue}if(t!==T.GROUND)continue;
    const h=k=>hh(x,y,60+k),g=vnoise(x,y,5),n=g>.45?1+(h(0)*3|0):(h(0)<.25?1:0);for(let k=0;k<n;k++)e.g[r].push({x:x*TS+4+(h(1+k)*25|0),y:y*TS+6+(h(5+k)*25|0),v:h(9+k)*6|0});
    if(g>.42&&h(13)<.06)e.b[r].push({x:x*TS+16,y:y*TS+24,v:h(14)*3|0})}
  if(GBLK.size>60)for(const k of [...GBLK.keys()].slice(0,24))GBLK.delete(k);GBLK.set(key,e);return e}
function paintChunk(ci,budgetMs){
  const ch=FCH[ci];if(ch.g&&!ch.job)return;const dl=performance.now()+(budgetMs==null?1e9:budgetMs);PAINTING=true;
  if(!ch.job){
    const cx0=(ci%FCX)*FCS,cy0=(ci/FCX|0)*FCS,cw=Math.min(FCS,MW*32-cx0),chh=Math.min(FCS,MH*32-cy0);
    const cv=document.createElement('canvas');cv.width=cw;cv.height=chh;const g=cv.getContext('2d'),img=g.createImageData(cw,chh);
    const tab=(cell,k)=>{const ix0=Math.floor(cx0/cell),ix1=Math.floor((cx0+cw-1)/cell)+1,iy0=Math.floor(cy0/cell),iy1=Math.floor((cy0+chh-1)/cell)+1,w=ix1-ix0+1,h=iy1-iy0+1,a=new Float32Array(w*h);for(let iy=iy0;iy<=iy1;iy++)for(let ix=ix0;ix<=ix1;ix++)a[(iy-iy0)*w+(ix-ix0)]=hh(ix,iy,k);return{a,w,ix0,iy0,cell}};
    const fld=t=>{const a=t.a,w=t.w,ix0=t.ix0,iy0=t.iy0,cell=t.cell;return(x,y)=>{const fx=x/cell,fy=y/cell,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),i=(iy-iy0)*w+(ix-ix0),A=a[i],B=a[i+1],C=a[i+w],D=a[i+w+1];return A+(B-A)*sx+(C-A)*sy+(A-B-C+D)*sx*sy}};
    const ph=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
    ch.job={cx0,cy0,cw,chh,cv,g,img,D:img.data,n1:fld(tab(170,1)),n2:fld(tab(38,2)),n3:fld(tab(9,3)),n4:fld(tab(3,7)),ph,tx0:cx0>>5,tx:cx0>>5,ty:cy0>>5};ch.c=cv;
  }
  const J=ch.job,cx0=J.cx0,cy0=J.cy0,cw=J.cw,chh=J.chh,g=J.g,img=J.img,D=J.D,{n1,n2,n3,n4,ph}=J,tyEnd=(cy0+chh)>>5,txEnd=(cx0+cw)>>5;
  for(;J.ty<tyEnd;){
    for(;J.tx<txEnd;J.tx++){
      if(performance.now()>dl){const rows=Math.min(chh,Math.max(0,J.ty*32-cy0));if(rows>0)g.putImageData(img,0,0,0,0,cw,rows);PAINTING=false;ch.used=frameNo;return}
      const ty=J.ty,tx=J.tx;const t=map[idx(tx,ty)],base=COB[idx(tx,ty)]?T.ROAD:t===T.WALL&&bIdx[idx(tx,ty)]>=0?(ty>=MH_W&&!(map[idx(tx,ty+1)]===T.FLOOR&&map[idx(tx,ty-1)]===T.FLOOR)?T.VOID:T.FLOOR):floorBase(t);
    const rowOff=Math.floor(hh(tx,ty,4)*64);
    for(let py=ty*32;py<ty*32+32;py++)for(let px=tx*32;px<tx*32+32;px++){const o=((py-cy0)*cw+(px-cx0))*4,h1=ph(px,py);let r,g2,b;
      if(base===T.GROUND){
        // Deep, irregular ground: overlapping earth, dead grass, moss and damp patches.
        // The large forms are world-space noise, so they read as terrain, not tile speckle.
        const broad=n1(px,py),patch=n2(px,py),grain=n3(px,py),micro=n4(px,py);
        const meadow=clamp((broad*.62+patch*.38-.30)*2.2,0,1);
        const bare=clamp((patch*.58+grain*.42-.48)*2.7,0,1);
        const moss=clamp((.55-broad)*2.1,0,1),damp=clamp((.44-grain)*1.8,0,1);
        const m=.78+.2*grain+.1*micro+(h1-.5)*.16;
        r=42+meadow*19+bare*28-moss*7-damp*8;
        g2=48+meadow*28+bare*8-moss*9-damp*6;
        b=34+meadow*9-bare*9-moss*7-damp*5;
        // Irregular blades, exposed soil and small stones break up broad color fields.
        if(grain>.68&&patch>.48){r-=8;g2+=7;b-=7}
        if(micro>.9&&grain>.52){r+=13;g2+=12;b+=8}
        if(micro<.1&&patch>.58){r-=9;g2-=8;b-=5}
        if(h1<.025){r-=13;g2-=11;b-=8}else if(h1>.985){r+=13;g2+=12;b+=8}
        r*=m;g2*=m;b*=m
      }
      else 
      else if(base===T.ROAD&&COB[idx(tx,ty)]){
        // Uneven old cobbles, each stone has a raised worn face and dark mortar.
        const m=.82+.16*n2(px,py)+.08*n3(px,py)+(h1-.5)*.1;
        const cr=Math.floor(py/7),off=(cr&1)*5,xx=((px+off)%10+10)%10,yy=py-cr*7;
        const st=hh(Math.floor((px+off)/10),cr,6),wear=hh(Math.floor((px+off)/10),cr,9);
        if(xx<1||yy<1){r=29;g2=27;b=25}
        else{
          const mineral=wear>.82?-.12:wear<.14?.14:0;
          const face=(xx===1||yy===1)?1.13:xx>8||yy>5?.76:1;
          r=(66+st*29+mineral*24)*m*face;
          g2=(63+st*27+mineral*22)*m*face;
          b=(56+st*24+mineral*19)*m*face;
          if(h1<.018){r-=11;g2-=10;b-=8}
        }
      }
      else 
      else if(base===T.ROAD){
        // Broad wheel-worn lanes with paired ruts, compacted center and gravel shoulders.
        const broad=n1(px,py),grain=n2(px,py),fine=n3(px,py),micro=n4(px,py);
        const across=py&31,edge=Math.min(across,31-across);
        const rut=(across>7&&across<12)||(across>20&&across<25);
        const center=clamp((10-edge)/10,0,1),wear=clamp((broad*.62+grain*.38-.38)*2.4,0,1);
        const m=.82+.16*grain+.08*fine+(h1-.5)*.12;
        r=(61+wear*18-center*7+(rut?-8:0))*m;
        g2=(57+wear*16-center*6+(rut?-7:0))*m;
        b=(51+wear*14-center*5+(rut?-6:0))*m;
        if(fine>.7&&micro>.45){r+=15;g2+=13;b+=10}
        if(micro>.92&&fine>.6){r-=12;g2-=11;b-=8}
        if(h1<.018){r=34;g2=32;b=29}else if(h1>.992){r+=17;g2+=16;b+=13}
      }
      else 
      else if(base===T.DIRT){
        // Bare packed soil: clods, darker damp troughs and warm exposed earth.
        const broad=n1(px,py),grain=n2(px,py),fine=n3(px,py),micro=n4(px,py);
        const rut=((py&31)>8&&(py&31)<14)||((py&31)>21&&(py&31)<27);
        const clod=clamp((grain*.6+fine*.4-.45)*2.2,0,1),damp=clamp((.42-broad)*2,0,1);
        const m=.84+.15*grain+.08*fine+(h1-.5)*.16;
        r=(rut?57:79)+clod*17-damp*9;
        g2=(rut?43:58)+clod*12-damp*8;
        b=(rut?31:39)+clod*7-damp*5;
        if(micro>.92&&fine>.5){r+=16;g2+=13;b+=8}
        if(h1<.025){r-=14;g2-=12;b-=9}else if(h1>.98){r+=16;g2+=13;b+=9}
        r*=m;g2*=m;b*=m
      }
      else 
      else if(base===T.FIELD){
        // Harvested Midwestern earth with visible furrow bands, stubble and straw.
        const broad=n1(px,py),grain=n2(px,py),fine=n3(px,py),row=(py%12)<3;
        const furrow=((py+Math.floor(broad*7))%24)<3,soil=grain*.6+fine*.4;
        const m=.84+.14*grain+.08*fine+(h1-.5)*.12;
        r=(row?42:furrow?56:73)+soil*13;
        g2=(row?34:furrow?43:53)+soil*11;
        b=(row?25:furrow?30:34)+soil*7;
        if(!row&&fine>.72&&h1<.36){r+=27;g2+=20;b+=8}
        if(row&&h1>.94){r+=17;g2+=13;b+=5}
        r*=m;g2*=m;b*=m
      }
      else 
      else if(base===T.RAIL){
        // Weathered ballast and oxidized iron sleepers, with coarse gravel.
        const m=.82+.16*n2(px,py)+(h1-.5)*.18,oxid=n3(px,py),stone=n4(px,py);
        r=(oxid>.72?104:53)+stone*24;
        g2=(oxid>.72?65:55)+stone*22;
        b=(oxid>.72?39:48)+stone*19;
        if(h1<.2){r+=20;g2+=18;b+=15}
        r*=m;g2*=m;b*=m
      }
      else 
      else if(base===T.FLOOR){
        // Hand-painted plank floor: broad, staggered boards with warm worn edges,
        // dark seams, knots, nail heads and long grain. All variation is world-seeded.
        const yy=py+rowOff,boardRow=Math.floor(yy/10),rowY=((yy%10)+10)%10;
        const stagger=(boardRow&1)?31:0,boardX=((px+stagger)%64+64)%64;
        const plank=Math.floor((px+stagger)/64),tone=.78+.28*hh(plank,boardRow,5);
        const grain=n2(px,py)*.12+n3(px,py)*.09+n4(px,py)*.045;
        const stain=clamp((n1(px,py)-.68)*2.2,0,.48),wear=clamp((n3(px,py)-.52)*1.5,0,.34);
        const knot=hh(plank,boardRow,8),longGrain=hh(Math.floor((px+stagger)/7),boardRow,12);
        r=(104+grain*115+longGrain*8)*tone;g2=(73+grain*88+longGrain*5)*tone;b=(49+grain*60+longGrain*3)*tone;
        // Deep seams and a bevel-lit upper edge give each board a physical lip.
        if(rowY===0){r*=.48;g2*=.47;b*=.43}
        else if(rowY===1){r+=12;g2+=8;b+=4}
        else if(rowY===9){r*=.62;g2*=.59;b*=.53}
        if(boardX===0){r*=.48;g2*=.45;b*=.4}
        else if(boardX===1){r+=11;g2+=7;b+=3}
        // Saw marks and irregular grain streaks run with the plank.
        if(longGrain>.76&&rowY>2&&rowY<8&&boardX>5&&boardX<59){r-=9;g2-=7;b-=5}
        if(longGrain<.18&&rowY===4&&boardX>9&&boardX<53){r+=8;g2+=5;b+=2}
        // Small dark knots and fine checking, not uniform decorative noise.
        if(knot>.91&&boardX>17&&boardX<43&&rowY>=3&&rowY<=6){r-=28;g2-=22;b-=15}
        if(hh(plank,boardRow,19)>.88&&boardX>10&&boardX<55&&rowY===7){r*=.62;g2*=.6;b*=.55}
        if(stain>.05){r*=1-stain*.65;g2*=1-stain*.72;b*=1-stain*.78}
        if(wear>.08&&rowY===2){r+=wear*18;g2+=wear*13;b+=wear*7}
        // Old iron nail heads near plank ends.
        const nailX=boardX===5||boardX===58,nailY=rowY===2||rowY===7;
        if(nailX&&nailY&&hh(plank,boardRow,25)>.18){r=55;g2=49;b=39}
        if(h1<.008){r*=.55;g2*=.52;b*=.46}
      }
      else if(base===T.OUT){
        // Worn limestone / slate flags: large staggered slabs, pale bevels,
        // recessed mortar and cool mineral variation.
        const row=Math.floor(py/16),rowY=py-row*16,off=(row&1)?16:0;
        const xx=((px+off)%32+32)%32,yy=rowY,stone=hh(Math.floor((px+off)/32),row,31);
        const mineral=n1(px,py)*.22+n2(px,py)*.12+n3(px,py)*.07;
        const face=.84+.22*stone+mineral+(h1-.5)*.08;
        r=(91+mineral*45)*face;g2=(87+mineral*43)*face;b=(76+mineral*39)*face;
        // Mortar joints, chipped edges, and a soft top-left worn bevel.
        if(xx<1||yy<1){r*=.42;g2*=.41;b*=.39}
        else if(xx===1||yy===1){r+=15;g2+=14;b+=12}
        if(xx===31||yy===15){r*=.66;g2*=.64;b*=.61}
        if((xx<3||xx>28)&&(yy<3||yy>12)&&stone>.78){r-=9;g2-=8;b-=7}
        if(hh(Math.floor((px+off)/32),row,34)>.86&&xx>5&&xx<27&&yy>4&&yy<13){r-=12;g2-=11;b-=9}
        if(h1<.012){r-=13;g2-=12;b-=10}
      }
      else if(base===T.VOID){r=5;g2=5;b=6}
      else{r=g2=b=40}
      D[o]=r;D[o+1]=g2;D[o+2]=b;D[o+3]=255}}
    J.tx=J.tx0;J.ty++;
  }
  if(!J.decals){g.putImageData(img,0,0);ch.c=J.cv;ch.g=g;J.decals=1;J.dty=cy0>>5;J.dtx=cx0>>5;J.dyEnd=tyEnd;J.dxEnd=txEnd}
  for(;J.dty<J.dyEnd;){
    for(;J.dtx<J.dxEnd;J.dtx++){
      if(performance.now()>dl){PAINTING=false;ch.used=frameNo;return}
      decalTile(J.dtx,J.dty);
    }
    J.dtx=cx0>>5;J.dty++;
  }
  for(const [x,y,w,h,col] of ch.pend){g.fillStyle=col;g.fillRect(x-cx0,y-cy0,w,h)}if(ch.pend.length){ch.log=ch.log.concat(ch.pend);if(ch.log.length>4000)ch.log.length=4000;ch.pend=[]}ch.job=null;PAINTING=false;ch.used=frameNo;LIVE.push(ci);
  if(LIVE.length>72){LIVE.sort((a,b)=>FCH[a].used-FCH[b].used);while(LIVE.length>64){const k=LIVE[0];if(FCH[k].used>=frameNo-1)break;LIVE.shift();const o=FCH[k];o.c=o.g=null;o.job=null;o.pend=o.log;o.log=[]}}
}
function decalTile(x,y){const i=idx(x,y),t=map[i],px=x*32,py=y*32,s=shade[i],P2=(x2,y2,w,h,c)=>fr(x2,y2,w,h,c);
    const base=COB[i]?T.ROAD:floorBase(t);
    if(base===T.GROUND){const g=vnoise(x,y,5);
      for(let k=0;k<(g>.5?16:6);k++){const gx=px+R(0,31),gy=py+R(2,31),hgt=R(2,5);P2(gx,gy-hgt,1,hgt,fpick(['#5a6a3a','#3a4628','#6a7a44','#4e5c32']));if(Math.random()<.3)P2(gx+1,gy-hgt+1,1,hgt-1,'#46522e')}
      if(g>.62&&s>.7)for(let k=0;k<R(3,6);k++){const fx=px+R(2,29),fy=py+R(2,29),fc2=fpick(['#c8c090','#a89ab8','#d0b060','#c87a5a']);P2(fx,fy,2,2,fc2);P2(fx,fy+2,1,2,'#3a4a28')}
      if(Math.random()<.12)for(let k=0;k<R(1,3);k++)P2(px+R(1,29),py+R(1,29),2,1,fpick(['#6a4a2a','#7a5a2a','#5a3a20','#8a6a30']));
      if(Math.random()<.08){const sx=px+R(3,26),sy=py+R(3,26);P2(sx,sy,4,3,'#5e5a52');P2(sx,sy,4,1,'#76726a');P2(sx,sy+3,4,1,'#2e2c28')}
      if(s>.992&&!SAFE[i]){P2(px+10,py+12,7,5,'#b3aa96');P2(px+11,py+13,2,2,'#2a2620');P2(px+14,py+13,2,2,'#2a2620');P2(px+12,py+17,4,2,'#9a917e');for(let k=0;k<3;k++)P2(px+19,py+14+k*2,6,1,'#a89f8a')}}
    else if(base===T.FIELD){for(let k=0;k<10;k++){const gx=px+R(0,31),gy=py+R(0,9)*3+R(0,2);P2(gx,gy-2,1,2,fpick(['#8a7a48','#6a5a34','#a08a52']))}if(Math.random()<.2)P2(px+R(2,28),py+R(2,28),3,2,'#3a3024')}
    else if(base===T.RAIL){const horiz=map[idx(x-1,y)]===T.RAIL||map[idx(x+1,y)]===T.RAIL;
      if(horiz){for(let k=2;k<32;k+=8){P2(px+k,py+6,4,20,'#3a2a1c');P2(px+k,py+6,4,1,'#5a4230')}P2(px,py+10,32,2,'#6a6a6e');P2(px,py+10,32,1,'#9a9a9e');P2(px,py+21,32,2,'#6a6a6e');P2(px,py+21,32,1,'#9a9a9e')}
      else{for(let k=2;k<32;k+=8){P2(px+6,py+k,20,4,'#3a2a1c');P2(px+6,py+k,20,1,'#5a4230')}P2(px+10,py,2,32,'#6a6a6e');P2(px+21,py,2,32,'#6a6a6e')}
      if(Math.random()<.4)P2(px+R(0,28),py+R(0,28),R(2,4),1,fpick(['#5a6a3a','#4e5c32']))}
    else if(base===T.DIRT){if(Math.random()<.5)for(let k=0;k<R(2,6);k++)P2(px+R(0,30),py+R(0,30),R(1,2),1,fpick(['#6a5a40','#5a4a34','#7a6a4a']));
      for(let q=0;q<4;q++){const nt=tAt(x+DX[q],y+DY[q]);if(nt!==T.GROUND&&nt!==T.TREE)continue;for(let k=0;k<10;k++){const e=R(0,31),dpt=Math.floor(Math.random()**2*6);const gx=q===0?px+31-dpt:q===1?px+dpt:px+e,gy=q===2?py+31-dpt:q===3?py+dpt:py+e;P2(gx,gy,1,1,fpick(['#4e5c32','#5a6a3a','#3a4628']))}}}
    else if(base===T.ROAD){
      // Fine gravel and wheel-worn patches break up the broad, dark road surface without making it noisy.
      for(let k=0;k<R(4,9);k++){const gx=px+R(2,30),gy=py+R(3,29);P2(gx,gy,R(1,2),1,fpick(['#77736a','#625e56','#4a4640','#827b6e']))}
      if(Math.random()<.16){const wx=px+R(5,20),wy=py+R(5,20),ww=R(5,11);P2(wx,wy,ww,1,'rgba(130,120,104,.16)');P2(wx+2,wy+1,ww-3,1,'rgba(30,28,25,.18)')}
      if(s<.22){let cx=px+R(4,26),cy=py;const len=R(10,18);for(let k=0;k<len;k++){P2(cx,cy,1,2,'#22201d');P2(cx+1,cy,1,1,'#4a4642');if(k%4===2)P2(cx+1,cy,2,1,fpick(['#4e5c32','#5a6a3a']));if(k%7===3){let bx=cx,by=cy;for(let j=0;j<5;j++){bx+=R(0,1)?1:-1;by+=1;P2(bx,by,1,1,'#26241f')}}cx+=R(-1,1);cy+=2}}
      if(s>.93){const ex=px+R(4,14),ey=py+R(6,16),ew=R(10,16),eh=R(5,8);for(let yy=0;yy<eh;yy++){const w=Math.round(ew*Math.sqrt(1-((yy-eh/2)/(eh/2))**2));P2(ex+(ew-w)/2|0,ey+yy,w,1,'#23272c')}P2(ex+3,ey+2,ew-8,1,'#4a5662');P2(ex+5,ey+3,3,1,'#6a7682')}
      for(let q=0;q<4;q++){const nt=tAt(x+DX[q],y+DY[q]);if(nt!==T.GROUND&&nt!==T.TREE)continue;for(let k=0;k<14;k++){const e=R(0,31),dpt=Math.floor(Math.random()**2*7);const gx=q===0?px+31-dpt:q===1?px+dpt:px+e,gy=q===2?py+31-dpt:q===3?py+dpt:py+e;P2(gx,gy,1,1,fpick(['#4e5c32','#5a6a3a','#3a4628','#6a7a44']))}}}
    else if(base===T.FLOOR){
      // Sparse, tile-seeded scuffs, split checks and old spills. These sit
      // inside the plank structure rather than reading as random confetti.
      const Hf=k=>hh(x,y,500+k),fx=px+3+(Hf(1)*25|0),fy=py+3+(Hf(2)*25|0);
      if(Hf(3)>.38){const len=5+(Hf(4)*12|0);P2(fx,fy,len,1,'rgba(28,17,10,.32)');P2(fx+1,fy-1,Math.max(2,len-4),1,'rgba(204,157,103,.18)')}
      if(Hf(5)>.82){P2(fx,fy,3,1,'#39271b');P2(fx+1,fy+1,2,1,'#765438')}
      if(Hf(6)>.91){P2(fx,fy,5,3,'rgba(24,20,16,.35)');P2(fx+1,fy,3,1,'rgba(166,135,100,.22)')}
      if(Hf(7)>.94){P2(fx,fy,1,3,'#241910');P2(fx+1,fy+1,1,2,'#241910')}
    }else if(base===T.OUT){
      const Hs=k=>hh(x,y,540+k),sx=px+3+(Hs(1)*25|0),sy=py+3+(Hs(2)*25|0);
      if(Hs(3)>.42){P2(sx,sy,3,1,'rgba(34,31,26,.3)');P2(sx+1,sy-1,2,1,'rgba(190,182,164,.28)')}
      if(Hs(4)>.88){P2(sx,sy,4,2,'#55534b');P2(sx+1,sy,2,1,'#a49d8d')}
      if(Hs(5)>.93){P2(sx,sy,2,2,'#4b473f');P2(sx+1,sy-1,1,1,'#c0b8a6')}
    }
    else if(base===T.OUT){if(Math.random()<.3)for(let k=0;k<4;k++)P2(px+R(1,29),py+R(1,29),R(2,4),1,'#8a7a50')}
    // Deterministic material accents keep the world visually consistent when cached chunks are rebuilt.
    const H=k=>hh(x,y,100+k),spot=(k)=>[px+2+(H(k)*28|0),py+2+(H(k+1)*28|0)];
    if(base===T.GROUND){
      for(let k=0;k<7;k++){const [gx,gy]=spot(k*3);if(H(k*3+2)>.34){P2(gx,gy,1,1,H(k*3+3)>.5?'#465333':'#687044');if(H(k*3+4)>.72)P2(gx+1,gy-2,1,2,'#788052')}}
      if(H(30)>.58){const [sx,sy]=spot(31);P2(sx,sy,3,2,'#4c4b40');P2(sx,sy,2,1,'#777365');P2(sx+1,sy+2,2,1,'#302e28')}
    }else if(base===T.ROAD){
      for(let k=0;k<10;k++){const [gx,gy]=spot(40+k*2);const col=H(41+k*2)>.5?'#817c70':'#45433d';P2(gx,gy,H(42+k*2)>.8?2:1,1,col)}
      if(H(65)>.82){const [sx,sy]=spot(66);P2(sx,sy,7,1,'rgba(22,20,18,.38)');P2(sx+2,sy+1,4,1,'rgba(145,132,110,.2)')}
    }else if(base===T.DIRT){
      for(let k=0;k<8;k++){const [gx,gy]=spot(70+k*2);P2(gx,gy,H(71+k*2)>.8?2:1,1,H(72+k*2)>.5?'#6d5940':'#4c3d2d')}
      if(H(90)>.68){const [sx,sy]=spot(91);P2(sx,sy,4,2,'#5d4933');P2(sx+1,sy,2,1,'#88704c')}
    }else if(base===T.FIELD){
      for(let k=0;k<12;k++){const gx=px+2+(H(110+k)*28|0),gy=py+2+(H(130+k)*27|0);if(H(150+k)>.4){P2(gx,gy,1,3,H(170+k)>.5?'#8a7847':'#5f5737');P2(gx+1,gy-1,1,2,'#a18b51')}}
    }else if(base===T.FLOOR){
      for(let k=0;k<5;k++){const [sx,sy]=spot(190+k*2);P2(sx,sy,2+(H(191+k*2)*3|0),1,'rgba(20,14,10,.24)')}
      if(H(205)>.9){const [sx,sy]=spot(206);P2(sx,sy,5,1,'#b1a58e');P2(sx+1,sy+1,3,1,'rgba(12,9,7,.35)')}
    }else if(base===T.OUT){
      for(let k=0;k<6;k++){const [sx,sy]=spot(220+k*2);if(H(221+k*2)>.42){P2(sx,sy,2,1,'#8b806b');P2(sx,sy+1,2,1,'#49443a')}}
    }
    // Larger, readable surface marks break the repeating 32px tile pattern at normal play zoom.
    if(base===T.GROUND){
      for(let k=0;k<3;k++){const h=H(260+k*7),gx=px+3+(H(261+k*7)*24|0),gy=py+4+(H(262+k*7)*23|0),ww=3+(H(263+k*7)*6|0),hh2=2+(H(264+k*7)*4|0);
        if(h>.56){P2(gx,gy,ww,hh2,'rgba(45,36,24,.28)');P2(gx+1,gy+1,Math.max(1,ww-2),Math.max(1,hh2-2),'rgba(112,91,59,.22)')}
        else if(h<.22){for(let q=0;q<4;q++){const bx=gx+(H(265+k*7+q)*ww|0),by=gy+(H(269+k*7+q)*hh2|0),ht=2+(H(273+k*7+q)*4|0);P2(bx,by-ht,1,ht,H(277+k*7+q)>.5?'#687448':'#465332');if(q===0)P2(bx+1,by-ht+1,1,Math.max(1,ht-1),'#89905a')}}
      }
      if(H(290)>.48){const sx=px+4+(H(291)*22|0),sy=py+5+(H(292)*21|0);P2(sx,sy,4,3,'#282820');P2(sx+1,sy,2,1,'#8b846f');P2(sx+1,sy+2,2,1,'#49443a')}
    }else if(base===T.ROAD){
      // Two broken wheel-polish bands and scattered coarse aggregate, not uniform pinprick noise.
      const offset=H(300)*4-2;for(let q=0;q<5;q++){const yy=py+6+q*4+(H(301+q)*2|0),xx=px+8+(H(310+q)*12|0);P2(xx,yy,5+(H(320+q)*5|0),1,'rgba(22,20,18,.24)');P2(xx+1,yy-1,3,1,'rgba(148,136,116,.18)')}
      if(H(330)>.62){const sx=px+4+(H(331)*22|0),sy=py+4+(H(332)*22|0);P2(sx,sy,5,3,'#777164');P2(sx+1,sy,3,1,'#a29a88');P2(sx+1,sy+2,3,1,'#393630')}
    }else if(base===T.DIRT){
      for(let k=0;k<3;k++){const sx=px+4+(H(340+k)*23|0),sy=py+5+(H(350+k)*22|0),ww=3+(H(360+k)*5|0);P2(sx,sy,ww,2,'rgba(32,22,14,.3)');P2(sx+1,sy-1,Math.max(1,ww-2),1,'rgba(174,137,91,.22)')}
    }else if(base===T.FLOOR){
      for(let k=0;k<3;k++){const sx=px+3+(H(370+k)*24|0),sy=py+3+(H(380+k)*22|0),len=4+(H(390+k)*9|0);P2(sx,sy,len,1,'rgba(28,18,12,.28)');P2(sx+1,sy-1,Math.max(2,len-3),1,'rgba(196,158,112,.12)')}
      if(H(400)>.82){const sx=px+8+(H(401)*14|0),sy=py+5+(H(402)*18|0);P2(sx,sy,5,2,'rgba(20,13,8,.42)');P2(sx+1,sy-1,3,1,'rgba(178,139,94,.2)')}
    }
  }
function paintFloorOnce(){for(const b of buildings){
    if(b.rug){const ix0=(b.x+1)*32+6,iy0=(b.y+1)*32+6,iw=(b.w-2)*32-12,ih=(b.h-2)*32-12,rw=Math.min(iw,R(48,80)),rh=Math.min(ih,R(32,52)),rx=ix0+R(0,Math.max(0,iw-rw)),ry=iy0+R(0,Math.max(0,ih-rh));
      const [c1,c2,c3]=pick([['#5a2a22','#6e3a2e','#8a5a3a'],['#2a3448','#3a465a','#7a6a4a'],['#3a3a22','#4e4a2a','#8a6a3a']]);
      fr(rx,ry,rw,rh,c1);fr(rx+3,ry+3,rw-6,rh-6,c2);fr(rx+5,ry+5,rw-10,1,c3);fr(rx+5,ry+rh-6,rw-10,1,c3);
      for(let yy=ry+9;yy<ry+rh-9;yy+=6)for(let xx=rx+9+((yy-ry)/6%2)*3;xx<rx+rw-9;xx+=6){fr(xx,yy,2,2,c3);fr(xx+1,yy-1,1,1,c3);fr(xx+1,yy+2,1,1,c3)}
      for(let xx=rx;xx<rx+rw;xx+=2){fr(xx,ry-2,1,2,'#a89a80');fr(xx,ry+rh,1,2,'#a89a80')}for(let k=0;k<4;k++)fr(rx+R(4,rw-10),ry+R(4,rh-8),R(3,6),R(2,4),'rgba(14,10,8,.7)')}
    if(b.porch){const d=b.doors.find(d=>d.side===1);if(d){const x0=Math.max(b.x,d.x-2),x1=Math.min(b.x+b.w-1,d.x+2);for(let xx=x0*32;xx<(x1+1)*32;xx+=1){const dark=(xx%6)===0;fr(xx,(d.y+1)*32,1,24,dark?'#3a2c20':'#5a4632')}fr(x0*32,(d.y+1)*32+23,(x1-x0+1)*32,2,'#2a2018')}}
    for(const d of b.doors)if(d.side===1){const sx=d.x*32+3,sy=(d.y+1)*32;fr(sx,sy,26,7,'#5a5650');fr(sx,sy,26,1,'#7a766e');fr(sx,sy+6,26,1,'#2a2622');fr(sx+12,sy+1,1,5,'#3a3632');for(let k=0;k<5;k++)fr(sx+R(1,24),sy+R(1,5),1,1,'#4a4640')}}
  for(const r of [22,46,64])for(let x=2*32;x<TOWN_W*32;x+=64)if(map[idx(x>>5,r+1)]===T.ROAD&&Math.random()<.85)fr(x,(r+1)*32+15,26,2,'rgba(170,150,80,.28)');
  for(const c of [28,54,78])for(let y=0;y<TOWN_H*32;y+=64)if(map[idx(c+1,y>>5)]===T.ROAD&&Math.random()<.85)fr((c+1)*32+15,y,2,26,'rgba(170,150,80,.28)')}
// paint around the outpost now; the rest fills in while you play
function chunkAt(wx,wy){return clamp(Math.floor(wy/FCS),0,FCY-1)*FCX+clamp(Math.floor(wx/FCS),0,FCX-1)}
let floorQueue=null;
function backgroundPaint(budget){const pcx=Math.floor(P.x/FCS),pcy=Math.floor(P.y/FCS),q=[];for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const x=pcx+dx,y=pcy+dy;if(x<0||y<0||x>=FCX||y>=FCY)continue;const ci=y*FCX+x;if(!FCH[ci].g||FCH[ci].job)q.push([Math.abs(dx)+Math.abs(dy),ci])}
  nearStair(P.x-220,P.y-220,P.x+220,P.y+220,st=>{if(Math.abs(st.x-P.x)<220&&Math.abs(st.y-P.y)<220){const t=st.to;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=Math.floor(t.x/FCS)+dx,y=Math.floor(t.y/FCS)+dy;if(x<0||y<0||x>=FCX||y>=FCY)continue;const ci=y*FCX+x;if(!FCH[ci].g||FCH[ci].job)q.push([1.5,ci]);else FCH[ci].used=frameNo}}});
  q.sort((a,b)=>a[0]-b[0]);const dl=performance.now()+budget;for(const [,ci] of q){const rem=dl-performance.now();if(rem<.4)break;paintChunk(ci,rem);FCH[ci].used=frameNo}}
function drawFloor(cx,cy){const a0=Math.max(0,Math.floor(cx/FCS)),a1=Math.min(FCX-1,Math.floor((cx+LW)/FCS)),b0=Math.max(0,Math.floor(cy/FCS)),b1=Math.min(FCY-1,Math.floor((cy+LH)/FCS));
  frameNo++;const dl=performance.now()+2;for(let by=b0;by<=b1;by++)for(let bx=a0;bx<=a1;bx++){const ci=by*FCX+bx,ch=FCH[ci];if(!ch.g||ch.job){const rem=dl-performance.now();if(rem>0)paintChunk(ci,rem)}ch.used=frameNo;if(!ch.c)continue;const ox=bx*FCS,oy=by*FCS,sx=Math.max(0,cx-ox),sy=Math.max(0,cy-oy),ex=Math.min(ch.c.width,cx+LW-ox),ey=Math.min(ch.c.height,cy+LH-oy);
    if(ex>sx&&ey>sy)lc.drawImage(ch.c,sx,sy,ex-sx,ey-sy,ox+sx-cx,oy+sy-cy,ex-sx,ey-sy)}}
paintFloorOnce();
function paintBlood(wx,wy,n){const x=Math.round(wx),y=Math.round(wy),cs=['#4a100c','#5e1610','#3a0c08','#661a12'];const r0=Math.max(2,n*.45);
  for(let yy=-r0;yy<=r0;yy++){const w=Math.round(r0*1.3*Math.sqrt(Math.max(0,1-(yy/r0)**2)));if(w>0)fr(x-w,y+Math.round(yy*.6),w*2,1,yy<0?cs[2]:cs[0])}
  for(let k=0;k<n*2;k++){const a=Math.random()*6.28,r=r0+Math.random()*n*1.4;fr(Math.round(x+Math.cos(a)*r),Math.round(y+Math.sin(a)*r*.6),R(1,2),R(1,2),fpick(cs))}}
function paintCorpse(z){const x=Math.round(z.x),y=Math.round(z.y),f=Math.random()<.5?1:-1;
  for(let yy=-6;yy<=6;yy++){const w=Math.round(22*Math.sqrt(1-(yy/6)**2));fr(x-w,y+4+yy,w*2,1,yy<0?'#3a0c08':'#4a100c')}
  const cl=z.look.topC,sk=z.zx.skin,pc=z.look.bottomC,hr=z.look.hair==='bald'?sk:z.look.hairC;
  fr(x-12,y-4,18,9,cl);fr(x-12,y-4,18,2,hex2(cl,14));fr(x-12,y+4,18,1,hex2(cl,-24));fr(x-6,y-2,3,3,'#4a100c');
  fr(x-26,y-3,14,4,pc);fr(x-26,y+1,14,3,hex2(pc,-16));fr(x-30,y-3,4,4,'#1e1812');fr(x-30,y+1,4,3,'#1e1812');
  const hx=x+6;if(!z.decap){fr(hx,y-5,9,9,sk);fr(hx,y-6,9,3,hr);fr(hx+6,y-4,3,7,hr);fr(hx+2,y,2,1,'#2a0806');fr(hx+1,y+2,4,2,'#3a0c08')}else{fr(hx,y-3,4,5,'#5a1410');fr(hx+1,y-2,2,3,'#c8bfa6');const h2x=x+R(22,34)*(Math.random()<.5?1:-1),h2y=y+R(-10,10);paintBlood(h2x+4,h2y+4,6);fr(h2x,h2y,9,9,sk);fr(h2x,h2y,9,3,hr);fr(h2x+2,h2y+4,2,2,'#2a0806');fr(h2x+6,h2y+4,1,1,'#c8c0a8');fr(h2x+3,h2y+7,3,2,'#5a1410')}
  fr(x-8,y-9,4,6,cl);fr(x-9,y-12,4,4,sk);fr(x-4,y+6,10,3,cl);fr(x+6,y+7,4,3,sk);paintBlood(z.x+R(-6,6),z.y+R(-2,4),6)}
