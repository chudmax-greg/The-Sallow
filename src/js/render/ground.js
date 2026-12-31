// noise is sampled straight from the hash: the map is far too big to keep a lattice for every scale in memory
const FN=(()=>{const field=(cell,k)=>(x,y)=>{const fx=x/cell,fy=y/cell,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),a=hh(ix,iy,k),b=hh(ix+1,iy,k),c=hh(ix,iy+1,k),d=hh(ix+1,iy+1,k);return a+(b-a)*sx+(c-a)*sy+(a-b-c+d)*sx*sy};
  return{n1:field(170,1),n2:field(38,2),n3:field(9,3)}})();
const floorBase=t=>t===T.WATER||t===T.FORD?T.GROUND:t===T.DOOR?T.FLOOR:t===T.CAR?T.ROAD:(t===T.TREE||t===T.WALL||t===T.PAL||t===T.FENCE||t===T.STRUCT)?T.GROUND:t===T.CROP?T.FIELD:t;
// grass, bushes and corn are sprites, not paint. They are worked out one 32x32 tile block at a time, when you get near
const GBLK=new Map();
// where nothing grows: the same slow noise that colors the ground, so the bare earth you see is where the weeds stop
const bareAt=(px,py)=>clamp((.415-FN.n1(px,py)*.65-FN.n2(px,py)*.35)*11,0,1);
// is this dirt tile part of a road a wagon would use? which way does it run, how wide, and how far across is this tile
function roadAt(x,y){if(byHouse(x,y))return null;const run=(dx,dy)=>{let n=0;while(n<9&&map[idx(clamp(x+dx*(n+1),0,MW-1),clamp(y+dy*(n+1),0,MH-1))]===T.DIRT)n++;return n},l=run(-1,0),r=run(1,0),u=run(0,-1),d=run(0,1),w=l+r+1,h=u+d+1;
  return w>=9&&h<=4&&h>1?{h:1,off:u*TS,W:h*TS}:h>=9&&w<=4&&w>1?{h:0,off:l*TS,W:w*TS}:null}
// porches and doorsteps stand on dirt tiles, and water doesn't lie there
function byHouse(x,y){for(let j=-5;j<=1;j++)for(let i=-3;i<=3;i++)if(bIdx[idx(clamp(x+i,0,MW-1),clamp(y+j,0,MH-1))]>=0)return true;return false}
// a wheel track wanders a little along the road; side is -1 or 1
const rutLine=(W,along,side)=>W/2+side*Math.min(20,W/2-10)+2.5*Math.sin(along*.013)+1.2*Math.sin(along*.041+side);
function grassBlock(bx,by){const key=by*4096+bx;let e=GBLK.get(key);if(e)return e;e={g:[],b:[],c:[],p:[]};for(let k=0;k<32;k++){e.g.push([]);e.b.push([]);e.c.push([])}
  for(let r=0;r<32;r++)for(let q=0;q<32;q++){const x=bx*32+q,y=by*32+r;if(x>=MW||y>=MH_W)continue;const t=map[idx(x,y)];
    if(t===T.CROP){e.c[r].push({x:x*TS+16,y:y*TS+30,v:(x*7+y*13)%6});continue}if(t===T.DIRT){if(hh(x,y,91)<.2){const q=roadAt(x,y),al=q?(q.h?x:y)*TS+16:0,ac=q?rutLine(q.W,al,hh(x,y,92)<.5?-1:1)-q.off:0;if(q?q.off===TS||q.W<=TS*2:!byHouse(x,y))e.p.push({x:q&&!q.h?x*TS+ac:x*TS+16,y:q&&q.h?y*TS+ac:y*TS+16,v:q?(q.h?0:1):2,k:hh(x,y,93)*3|0,low:hh(x,y,94)})}continue}
    if(t!==T.GROUND||TALL[idx(x,y)])continue;{const k=y*CORNW+x;if((Math.abs(ROAD_D[k])+Math.abs(ROAD_D[k+1])+Math.abs(ROAD_D[k+CORNW])+Math.abs(ROAD_D[k+CORNW+1]))<290||RIV_D[k]+RIV_D[k+CORNW+1]<14)continue}
    const h=k=>hh(x,y,60+k),g=vnoise(x,y,5),bare=bareAt(x*TS+16,y*TS+16),n=(bare>.5?0:g>.45?1+(h(0)*2.5|0):(h(0)<.2?1:0))+(inLook(x,y)&&bare<=.5&&[[1,0],[-1,0],[0,1],[0,-1]].some(q=>groundKind(x+q[0],y+q[1])>1)?1:0);for(let k=0;k<n;k++)e.g[r].push({x:x*TS+4+(h(1+k)*25|0),y:y*TS+6+(h(5+k)*25|0),v:h(9+k)*6|0});
    const dp=pathTile(x,y),clear=(X,Y)=>dp&&wornAt(dp,X,Y)>.15;if(dp){const l=e.g[r];for(let k=l.length-1;k>=0&&l[k].x>=x*TS;k--)if(clear(l[k].x,l[k].y))l.splice(k,1)}
    if(g>.42&&h(13)<.06&&!dp)e.b[r].push({x:x*TS+16,y:y*TS+24,v:h(14)*BUSHES.length|0})}
  if(GBLK.size>60)for(const k of [...GBLK.keys()].slice(0,24))GBLK.delete(k);GBLK.set(key,e);return e}
// ---- the look test: Hollow Creek's streets, with edges that have had fifty years to come apart
const inLook=(x,y)=>x>=130&&x<=346&&y>=1410&&y<=1508;
// 1 grass and earth, 2 dirt road, 3 asphalt, 4 brick; 0 is anything else, and is left alone
function groundKind(x,y){const i=idx(x,y),t=map[i];if(COB[i])return 4;if(t===T.WATER||t===T.FORD||bIdx[i]>=0||ROADT[i])return 0;const b=floorBase(t);return b===T.GROUND?1:b===T.DIRT?2:b===T.ROAD?3:0}
// what each pixel of a tile is, once the edges wander. Bricks go missing whole
function rough(tx,ty){const me=groundKind(tx,ty);if(!me)return null;const N=[];let mix=false,alt=0;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const k=groundKind(tx+u,ty+v)||me;N.push(k);if(k!==me)mix=true;if(k!==4&&(!alt||k<alt))alt=k}
  if(!mix&&me!==4)return null;if(me!==4)alt=me;alt=alt||2;const at=(X,Y)=>N[clamp((Y>>5)-ty+1,0,2)*3+clamp((X>>5)-tx+1,0,2)],memo=new Map(),grid=new Uint8Array(256),anyBrick=N.includes(4);
  return (px,py)=>{if(anyBrick){const cr=py/5|0,off=(cr%2)*4,cs=(px+off)>>3,key=(cr-(ty*32/5|0))*8+cs-(tx*4);let br=memo.get(key);if(br===undefined){const X=cs*8+4-off,Y=cr*5+2,h=hh(cs,cr,81),h2=hh(cs,cr,82),worn=FN.n2(X+900,Y+300)*.7+FN.n3(X+70,Y+50)*.3;
      br=at(X+(h-.5)*26,Y+(at(X,Y+12)===3||at(X,Y-12)===3?0:(h2-.5)*22))===4&&!(worn>.66&&h<(worn-.62)*5)&&h>.012;memo.set(key,br)}
    if(br)return 4}if(!mix)return alt;
    const c=((py&31)>>1)*16+((px&31)>>1);let k=grid[c];if(!k){const X=px&~1,Y=py&~1;k=at(X+(FN.n3(X+400,Y+90)-.5)*24+(FN.n2(X,Y+600)-.5)*30,Y+(FN.n3(X+80,Y+700)-.5)*24+(FN.n2(X+500,Y)-.5)*30);if(k===4)k=alt;grid[c]=k}return k}}
function paintChunk(ci,budgetMs){
  const ch=FCH[ci];if(ch.g&&!ch.job)return;const dl=performance.now()+(budgetMs==null?1e9:budgetMs);PAINTING=true;
  if(!ch.job){
    const cx0=(ci%FCX)*FCS,cy0=(ci/FCX|0)*FCS,cw=Math.min(FCS,MW*32-cx0),chh=Math.min(FCS,MH*32-cy0);
    const cv=document.createElement('canvas');cv.width=cw;cv.height=chh;const g=cv.getContext('2d'),img=g.createImageData(cw,chh);
    const tab=(cell,k)=>{const ix0=Math.floor(cx0/cell),ix1=Math.floor((cx0+cw-1)/cell)+1,iy0=Math.floor(cy0/cell),iy1=Math.floor((cy0+chh-1)/cell)+1,w=ix1-ix0+1,h=iy1-iy0+1,a=new Float32Array(w*h);for(let iy=iy0;iy<=iy1;iy++)for(let ix=ix0;ix<=ix1;ix++)a[(iy-iy0)*w+(ix-ix0)]=hh(ix,iy,k);return{a,w,ix0,iy0,cell}};
    const fld=t=>{const a=t.a,w=t.w,ix0=t.ix0,iy0=t.iy0,cell=t.cell;return(x,y)=>{const fx=x/cell,fy=y/cell,ix=fx|0,iy=fy|0,tx=fx-ix,ty=fy-iy,sx=tx*tx*(3-2*tx),sy=ty*ty*(3-2*ty),i=(iy-iy0)*w+(ix-ix0),A=a[i],B=a[i+1],C=a[i+w],D=a[i+w+1];return A+(B-A)*sx+(C-A)*sy+(A-B-C+D)*sx*sy}};
    const ph=(x,y)=>{let h=(x*374761393+y*668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
    ch.job={cx0,cy0,cw,chh,cv,g,img,D:img.data,n1:fld(tab(170,1)),n2:fld(tab(38,2)),n3:fld(tab(9,3)),ph,tx0:cx0>>5,tx:cx0>>5,ty:cy0>>5};ch.c=cv;
  }
  const J=ch.job,cx0=J.cx0,cy0=J.cy0,cw=J.cw,chh=J.chh,g=J.g,img=J.img,D=J.D,{n1,n2,n3,ph}=J,tyEnd=(cy0+chh)>>5,txEnd=(cx0+cw)>>5;
  for(;J.ty<tyEnd;){
    for(;J.tx<txEnd;J.tx++){
      if(performance.now()>dl){const rows=Math.min(chh,Math.max(0,J.ty*32-cy0));if(rows>0)g.putImageData(img,0,0,0,0,cw,rows);PAINTING=false;ch.used=frameNo;return}
      const ty=J.ty,tx=J.tx;const t=map[idx(tx,ty)],base=COB[idx(tx,ty)]?T.ROAD:(t===T.DOOR||t===T.WALL)&&(buildings[bIdx[idx(tx,ty)]]||{}).house?T.FLOOR:t===T.WALL&&bIdx[idx(tx,ty)]>=0?(ty>=MH_W&&!(map[idx(tx,ty+1)]===T.FLOOR&&map[idx(tx,ty-1)]===T.FLOOR)?T.VOID:T.FLOOR):floorBase(t);
    /* the county's own roads and the river are drawn from how far each pixel is from them, over plain ground */
    const ck0=ty*CORNW+tx,cor=ty<MH_W&&tx<MW,ow=cor&&ROADT[idx(tx,ty)],wet=t===T.WATER||t===T.FORD,A1=cor?[ROAD_D[ck0],ROAD_D[ck0+1],ROAD_D[ck0+CORNW],ROAD_D[ck0+CORNW+1]]:0,A2=cor?[RIV_D[ck0],RIV_D[ck0+1],RIV_D[ck0+CORNW],RIV_D[ck0+CORNW+1]]:0,
      hasR=cor&&(ow||base===T.GROUND&&!wet)&&Math.min(...A1.map(Math.abs))<110,hasW=cor&&(wet||base===T.GROUND||ow)&&Math.min(...A2)<24,span=t===T.BRIDGE?SPAN.get(idx(tx,ty))||1:0;
    const rowOff=Math.floor(hh(tx,ty,4)*64),road=base===T.DIRT&&!ow?roadAt(tx,ty):null,dp=base===T.GROUND?pathTile(tx,ty):null;
    const look=inLook(tx,ty)&&!ow&&!wet,rk=look?rough(tx,ty):null,kerbB=look&&COB[idx(tx,ty)]&&groundKind(tx,ty+1)===3,kerbA=look&&groundKind(tx,ty)===3&&COB[idx(tx,ty-1)],plain=look&&groundKind(tx,ty)>0;
    for(let py=ty*32;py<ty*32+32;py++)for(let px=tx*32;px<tx*32+32;px++){const o=((py-cy0)*cw+(px-cx0))*4,h0=ph(px,py),h1=plain?.5+(h0-.5)*.42:h0;let r,g2,b;
      if(plain){const k=rk?rk(px,py):groundKind(tx,ty);lookPixel(k,px,py,h0,h1,n1,n2,n3,ty,road,dp);r=LPr*1.16;g2=LPg*1.16;b=LPb*1.15;
        if(kerbB&&(py&31)>=25&&hh(px/26|0,ty,83)>.13){const q=px%26,v=(py&31)-25;r=112+hh(px/26|0,ty,84)*22;g2=r*.95;b=r*.84;const m=(q===0?.42:v===0?1.22:v>4?.62:1)*(.9+.18*n2(px,py));r*=m;g2*=m;b*=m}
        else if(kerbA&&(py&31)<7){const m=.5+.07*(py&31);r*=m;g2*=m;b*=m}}
      else if(base===T.GROUND||ow){const gm=clamp((n1(px,py)*.65+n2(px,py)*.35-.36)*3.4,0,1),m=.8+.3*n3(px,py)+(h1-.5)*.14;
        r=80+(73-80)*gm;g2=69+(69-69)*gm;b=52+(41-52)*gm;
        if(gm>.45&&h1<.2){r=h1<.1?57:98;g2=h1<.1?49:86;b=h1<.1?32:53}
        {const ba=clamp((.415-n1(px,py)*.65-n2(px,py)*.35)*11,0,1);if(ba>0){let ck=false;if(ba>.7&&n2(px,py)>.5){const gx=Math.floor(px/13),gy=Math.floor(py/11);let d1=1e9,d2=1e9;for(let v=-1;v<=1;v++)for(let u=-1;u<=1;u++){const dx=(gx+u+ph(gx+u,gy+v+7e4))*13-px,dy=((gy+v+ph(gx+u+7e4,gy+v))*11-py)*1.25,q=Math.sqrt(dx*dx+dy*dy);if(q<d1){d2=d1;d1=q}else if(q<d2)d2=q}ck=d2-d1<.9&&h1>.18}   // dried mud, split into plates
        r+=((ck?56:86)-r)*ba;g2+=((ck?46:71)-g2)*ba;b+=((ck?35:52)-b)*ba}}
        if(h1>.996){r=110;g2=104;b=92}
        if(dp){const w=wornAt(dp,px,py);if(w>0){const c=.86+.24*n3(px,py),k=w<.5?w*1.5:.92,q=w<.5?.62:1;r+=(126*c*q-r)*k;g2+=(103*c*q-g2)*k;b+=(75*c*q-b)*k;if(w>.6&&h1<.03){r=92;g2=74;b=54}}}
        r*=m;g2*=m;b*=m;
        if(hasR||hasW){const u=(px&31)/32,v=(py&31)/32,mix=A=>(A[0]*(1-u)+A[1]*u)*(1-v)+(A[2]*(1-u)+A[3]*u)*v,nz=n3(px,py);
          if(hasR){const d=Math.abs(mix(A1))*.64,half=43+8*(nz-.5)*2+5*(n2(px,py)-.5);if(d<half){const mm=.82+.26*n2(px,py)+(h1-.5)*.2,dA=Math.abs(d-20-2*Math.sin((px+py)*.011)),rw=2.6+2.6*nz,deep=clamp((n2(px,py)*.6+nz*.4-.24)*2.6,0,1);r=93*mm;g2=75*mm;b=55*mm;if(h1<.03){r=106;g2=92;b=70}
              if(d>half-7){const k=(d-half+7)/9;r+=(72-r)*k;g2+=(66-g2)*k;b+=(46-b)*k}else if(dA<rw){const k=(.34+.5*(1-dA/rw))*deep;r*=1-k;g2*=1-k*1.02;b*=1-k*1.04}else if(d<5+7*nz&&n2(px,py)>.42){r=74*mm;g2=68*mm;b=44*mm}}}
          if(hasW){const d=mix(A2)/9+(n1(px,py)-.5)*1.6+(n2(px,py)-.5)*.9+(nz-.5)*.3,sh=t===T.WATER&&!hasR?0:clamp(1-(Math.abs(mix(A1))-95)/90,0,1),dead=RIV_D[ck0]>-40&&FLOODED(tx,ty);
            if(d<0){const dp=clamp(-d/3.4,0,1)*(1-.72*Math.max(sh,dead?1:0)),mm=.95+.1*n2(px,py)+(h1-.5)*.045;r=(70-40*dp)*mm;g2=(65-28*dp)*mm;b=(50-14*dp)*mm;
              /* the current: short pale lines, longer where it is deep */
              {const rw=py/5|0,off=(hh(rw,3,73)*90)|0,sg=(px+off)/22|0,q=hh(sg,rw,74),ln=(px+off)%22;if(py%5===(q*17|0)%3&&q<.13+.1*dp&&ln>q*30&&ln<9+q*90){const k=1.22+.2*dp;r=r*k+3;g2=g2*k+5;b=b*k+5}}
              if(d>-.22){r=r*.6+58*.4;g2=g2*.6+54*.4;b=b*.6+44*.4}}
            else if(d<1.15){const k=(1-d/1.15)*.85;r+=(54-r)*k;g2+=(44-g2)*k;b+=(33-b)*k}}}}
      else if(base===T.BRIDGE){const al=span!==2?px:py,ac=span!==2?py:px,pl=al/9|0,tn=.72+.36*hh(pl,3,71)+(h1-.5)*.12+Math.sin(ac*.3+pl)*.03;r=92*tn;g2=72*tn;b=52*tn;if(al%9===0){r=26;g2=22;b=18}if(hh(pl,ac>>4,72)<.035){r=34;g2=38;b=36}if(span===3){const q=py&31;if(q===10||q===21){r=150;g2=150;b=154}else if(q===11||q===22){r=92;g2=92;b=96}}}
      else if(base===T.ROAD&&COB[idx(tx,ty)]){const m=.86+.18*n2(px,py)+(h1-.5)*.12,cr=py/5|0,off=(cr%2)*4,cs=(px+off)>>3,cu=(px+off)&7,cv=py-cr*5,st=hh(cs,cr,6);if(cu===0||cv===0){r=40;g2=37;b=33}else{const e=cu===1||cv===1?1.12:cu===7||cv===4?.82:1;r=(78+st*30)*m*e;g2=(74+st*26)*m*e;b=(66+st*20)*m*e}}
      else if(base===T.ROAD){const m=.86+.22*n2(px,py)+(h1-.5)*.16,wear=clamp((n1(px,py)-.55)*3,0,1);r=(62+16*wear)*m;g2=(60+15*wear)*m;b=(57+13*wear)*m;if(h1<.025){r=92;g2=88;b=82}}
      else if(base===T.DIRT){const m=.82+.26*n2(px,py)+(h1-.5)*.2;r=93*m;g2=75*m;b=55*m;if(h1<.03){r=106;g2=92;b=70}
        if(road){const al=road.h?px:py,ac=(road.h?py:px)&31,q=ac+road.off,W=road.W,edge=Math.min(q,W-q),soft=1+9*n3(px,py)*n2(px,py)*1.6,dA=Math.min(Math.abs(q-rutLine(W,al,-1)),Math.abs(q-rutLine(W,al,1))),rw=2.6+2.6*n3(px,py),deep=clamp((n2(px,py)*.6+n3(px,py)*.4-.24)*2.6,0,1);
          if(edge<soft){r=72*m;g2=66*m;b=45*m}
          else if(dA<rw){const k=(.34+.5*(1-dA/rw))*deep;r*=1-k;g2*=1-k*1.02;b*=1-k*1.04}
          else if(dA<rw+2){const k=1+.13*deep;r*=k;g2*=k;b*=k}
          else if(Math.abs(q-W/2)<3+7*n3(px,py)&&W>64&&n2(px,py)>.38){r=74*m;g2=68*m;b=44*m;if(h1>.8){r=92;g2=84;b=54}}}
        else if(n3(px,py)>.63){r*=.8;g2*=.78;b*=.76}}   // trodden, churned yards
      else if(base===T.FIELD){const m=.82+.22*n2(px,py)+(h1-.5)*.18,row=(py%10)<3;r=(row?52:70)*m;g2=(row?42:56)*m;b=(row?30:38)*m;if(!row&&h1<.06){r=120;g2=104;b=60}}
      else if(base===T.RAIL){const m=.85+.2*n2(px,py)+(h1-.5)*.3;r=72*m;g2=70*m;b=66*m;if(h1<.25){r=96*m;g2=92*m;b=84*m}}
      else if(base===T.FLOOR){const pr=py>>3,seg=Math.floor((px+rowOff+pr*23)/56),tone=.78+.36*hh(seg,pr,5),grain=Math.sin(px*.35+n3(px,py)*7+pr)*.05;
        r=94*(tone+grain);g2=70*(tone+grain);b=50*(tone+grain);if((py&7)===7){r=40;g2=29;b=21}else if((px+rowOff+pr*23)%56===0){r=46;g2=33;b=24}
        if(h1<.003){r*=.6;g2*=.6;b*=.6}const st=clamp((n2(px,py)-.7)*4,0,.4);r*=1-st;g2*=1-st;b*=1-st*.8}
      else if(base===T.OUT){const m=.84+.26*n2(px,py)+(h1-.5)*.16;r=96*m;g2=80*m;b=56*m;if(h1<.02){r=140;g2=120;b=72}}
      else if(base===T.VOID){r=5;g2=5;b=6}
      else{r=g2=b=40}
      D[o]=r;D[o+1]=g2;D[o+2]=b;D[o+3]=255}}
    J.tx=J.tx0;J.ty++;
  }
  if(!J.decals){g.putImageData(img,0,0);paintRoomFloors(g,cx0,cy0,cw,chh);ch.c=J.cv;ch.g=g;J.decals=1;J.dty=cy0>>5;J.dtx=cx0>>5;J.dyEnd=tyEnd;J.dxEnd=txEnd}
  for(;J.dty<J.dyEnd;){
    for(;J.dtx<J.dxEnd;J.dtx++){
      if(performance.now()>dl){PAINTING=false;ch.used=frameNo;return}
      decalTile(J.dtx,J.dty);doorThings(J.dtx,J.dty);
    }
    J.dtx=cx0>>5;J.dty++;
  }
  for(const [x,y,w,h,col] of ch.pend)fput(g,x-cx0,y-cy0,w,h,col);if(ch.pend.length){ch.log=ch.log.concat(ch.pend);if(ch.log.length>4000)ch.log.length=4000;ch.pend=[]}ch.job=null;PAINTING=false;ch.used=frameNo;LIVE.push(ci);
  if(LIVE.length>72){LIVE.sort((a,b)=>FCH[a].used-FCH[b].used);while(LIVE.length>64){const k=LIVE[0];if(FCH[k].used>=frameNo-1)break;LIVE.shift();const o=FCH[k];o.c=o.g=null;o.job=null;o.pend=o.log;o.log=[]}}
}
// the colour of one pixel of street, yard or road
let LPr=0,LPg=0,LPb=0;
function lookPixel(k,px,py,h0,h1,n1,n2,n3,ty,road,dp){const a=n1(px,py),c=n2(px,py),d=n3(px,py);let r,g,b;
  if(k===4){const cr=py/5|0,off=(cr%2)*4,cs=(px+off)>>3,cu=(px+off)&7,cv=py-cr*5,st=hh(cs,cr,6),m=(.70+.34*c+.16*(a-.5))*(.95+.1*h1);
    if(cu===0||cv===0){r=47;g=41;b=34}else{const e=cu===1||cv===1?1.1:cu===7||cv===4?.86:1;r=(84+st*26)*e;g=(70+st*20)*e;b=(58+st*13)*e;if(st>.93){r*=.72;g*=.72;b*=.74}}
    r*=m;g*=m;b*=m;const moss=clamp((d*.5+c*.5-.56)*5,0,1)*.45;r+=(62-r)*moss;g+=(62-g)*moss;b+=(40-b)*moss;LPr=r;LPg=g;LPb=b;return}
  if(k===3){const m=.80+.2*c+(h1-.5)*.16,lane=Math.min(Math.abs((py%96+96)%96-4),Math.abs((py%96+96)%96-52));r=55*m;g=54*m;b=53*m;if(lane<11){const q=(1-lane/11)*.17;r*=1+q;g*=1+q;b*=1+q}
    const drift=clamp((a*.45+c*.4+d*.15-.5)*3.2,0,1)*.6;r+=(80-r)*drift;g+=(69-g)*drift;b+=(54-b)*drift;if(h0<.006){r=96;g=90;b=80}LPr=r;LPg=g;LPb=b;return}
  if(k===2){const m=.80+.24*c+(h1-.5)*.18;r=96*m;g=75*m;b=53*m;if(h0<.008){r=114;g=98;b=74}
    if(road){const al=road.h?px:py,q=((road.h?py:px)&31)+road.off,dA=Math.min(Math.abs(q-rutLine(road.W,al,-1)),Math.abs(q-rutLine(road.W,al,1))),rw=4+4*d,deep=clamp((c*.6+d*.4-.2)*2.2,0,1);
      if(dA<rw){const z=(.16+.3*(1-dA/rw))*deep;r*=1-z;g*=1-z;b*=1-z}else if(dA<rw+2){r*=1+.1*deep;g*=1+.1*deep;b*=1+.1*deep}else if(Math.abs(q-road.W/2)<3+7*d&&c>.38){r=74*m;g=69*m;b=43*m}}
    else if(d>.63){r*=.84;g*=.83;b*=.82}LPr=r;LPg=g;LPb=b;return}
  const gm=clamp((a*.65+c*.35-.36)*3.4,0,1),m=.80+.28*d+(h1-.5)*.14;r=78-9*gm;g=68+2*gm;b=48-9*gm;if(gm>.4&&h0<.16){r=h0<.08?54:94;g=h0<.08?49:84;b=h0<.08?31:50}
  const ba=clamp((.415-a*.65-c*.35)*11,0,1);r+=(88-r)*ba;g+=(71-g)*ba;b+=(51-b)*ba;if(dp){const w=wornAt(dp,px,py);if(w>0){const q=w<.5?w*1.5:.92;r+=(112-r)*q;g+=(91-g)*q;b+=(66-b)*q}}LPr=r*m;LPg=g*m;LPb=b*m}
function decalTile(x,y){const i=idx(x,y),t=map[i],px=x*32,py=y*32,s=shade[i],P2=(x2,y2,w,h,c)=>fr(x2,y2,w,h,c);
    const base=COB[i]?T.ROAD:t===T.DOOR&&(buildings[bIdx[i]]||{}).house?T.FLOOR:floorBase(t);
    if(t===T.WATER||t===T.FORD||t===T.BRIDGE||y<MH_W&&ROADT[i])return;
    if(t===T.FLOOR&&artOf(buildings[bIdx[i]],x,y))return;
    if(base===T.GROUND){const g=vnoise(x,y,5),dp=pathTile(x,y);if(bareAt(px+16,py+16)>.5||dp&&wornAt(dp,px+16,py+16)>.2){if(Math.random()<.3)for(let k=0;k<R(1,4);k++)P2(px+R(1,29),py+R(1,29),R(1,3),1,fpick(['#6a5a42','#3e3326','#7a6a50']));return}
      for(let k=0;k<(g>.5?16:6);k++){const gx=px+R(0,31),gy=py+R(2,31),hgt=R(2,5);P2(gx,gy-hgt,1,hgt,fpick(['#695f3d','#45402a','#786c47','#5c5535']));if(Math.random()<.3)P2(gx+1,gy-hgt+1,1,hgt-1,'#504a30')}
      if(g>.62&&s>.85)for(let k=0;k<R(3,6);k++){const fx=px+R(2,29),fy=py+R(2,29),fc2=fpick(['#8f8460','#6f6446','#7d7050','#5e5440']);P2(fx,fy,2,2,fc2);P2(fx,fy+2,1,2,'#45402a')}
      if(Math.random()<.12)for(let k=0;k<R(1,3);k++)P2(px+R(1,29),py+R(1,29),2,1,fpick(['#6a4a2a','#7a5a2a','#5a3a20','#8a6a30']));
      if(Math.random()<.08){const sx=px+R(3,26),sy=py+R(3,26);P2(sx,sy,4,3,'#5e5a52');P2(sx,sy,4,1,'#76726a');P2(sx,sy+3,4,1,'#2e2c28')}
      if(s>.992&&!SAFE[i]){P2(px+10,py+12,7,5,'#b3aa96');P2(px+11,py+13,2,2,'#2a2620');P2(px+14,py+13,2,2,'#2a2620');P2(px+12,py+17,4,2,'#9a917e');for(let k=0;k<3;k++)P2(px+19,py+14+k*2,6,1,'#a89f8a')}}
    else if(base===T.FIELD){for(let k=0;k<10;k++){const gx=px+R(0,31),gy=py+R(0,9)*3+R(0,2);P2(gx,gy-2,1,2,fpick(['#8a7a48','#6a5a34','#a08a52']))}if(Math.random()<.2)P2(px+R(2,28),py+R(2,28),3,2,'#3a3024')}
    else if(base===T.RAIL){const horiz=map[idx(x-1,y)]===T.RAIL||map[idx(x+1,y)]===T.RAIL;
      if(horiz){for(let k=2;k<32;k+=8){P2(px+k,py+6,4,20,'#3a2a1c');P2(px+k,py+6,4,1,'#5a4230')}P2(px,py+10,32,2,'#6a6a6e');P2(px,py+10,32,1,'#9a9a9e');P2(px,py+21,32,2,'#6a6a6e');P2(px,py+21,32,1,'#9a9a9e')}
      else{for(let k=2;k<32;k+=8){P2(px+6,py+k,20,4,'#3a2a1c');P2(px+6,py+k,20,1,'#5a4230')}P2(px+10,py,2,32,'#6a6a6e');P2(px+21,py,2,32,'#6a6a6e')}
      if(Math.random()<.4)P2(px+R(0,28),py+R(0,28),R(2,4),1,fpick(['#695f3d','#5c5535']))}
    else if(base===T.DIRT){if(Math.random()<.5)for(let k=0;k<R(2,6);k++)P2(px+R(0,30),py+R(0,30),R(1,2),1,fpick(['#6a5a40','#5a4a34','#7a6a4a']));
      if(!inLook(x,y))for(let q=0;q<4;q++){const nt=tAt(x+DX[q],y+DY[q]);if(nt!==T.GROUND&&nt!==T.TREE)continue;for(let k=0;k<10;k++){const e=R(0,31),dpt=Math.floor(Math.random()**2*6);const gx=q===0?px+31-dpt:q===1?px+dpt:px+e,gy=q===2?py+31-dpt:q===3?py+dpt:py+e;P2(gx,gy,1,1,fpick(['#5c5535','#695f3d','#45402a']))}}}
    else if(base===T.ROAD){
      if(s<.22){let cx=px+R(4,26),cy=py;const len=R(10,18);for(let k=0;k<len;k++){P2(cx,cy,1,2,'#22201d');P2(cx+1,cy,1,1,'#4a4642');if(k%4===2)P2(cx+1,cy,2,1,fpick(['#5c5535','#695f3d']));if(k%7===3){let bx=cx,by=cy;for(let j=0;j<5;j++){bx+=R(0,1)?1:-1;by+=1;P2(bx,by,1,1,'#26241f')}}cx+=R(-1,1);cy+=2}}
      if(s>.93){const ex=px+R(4,14),ey=py+R(6,16),ew=R(10,16),eh=R(5,8);for(let yy=0;yy<eh;yy++){const w=Math.round(ew*Math.sqrt(1-((yy-eh/2)/(eh/2))**2));P2(ex+(ew-w)/2|0,ey+yy,w,1,'#23272c')}P2(ex+3,ey+2,ew-8,1,'#4a5662');P2(ex+5,ey+3,3,1,'#6a7682')}
      if(!inLook(x,y))for(let q=0;q<4;q++){const nt=tAt(x+DX[q],y+DY[q]);if(nt!==T.GROUND&&nt!==T.TREE)continue;for(let k=0;k<14;k++){const e=R(0,31),dpt=Math.floor(Math.random()**2*7);const gx=q===0?px+31-dpt:q===1?px+dpt:px+e,gy=q===2?py+31-dpt:q===3?py+dpt:py+e;P2(gx,gy,1,1,fpick(['#5c5535','#695f3d','#45402a','#786c47']))}}}
    else if(base===T.FLOOR){if(Math.random()<.25)for(let k=0;k<R(3,8);k++)P2(px+R(1,29),py+R(1,29),R(1,2),1,fpick(['#7a7468','#5a554e','#a8a090','#8aa0a8','#4a3a2a']));
      if(Math.random()<.18){P2(px+R(4,24),py+R(4,24),R(4,7),R(3,5),'#bcb4a2');}
      for(let r=0;r<4;r++)if(Math.random()<.5)P2(px+R(2,29),py+r*8+3,1,1,'#2a1e16');
      if(Math.random()<.025&&t===T.FLOOR){const hx=px+R(4,16),hy=py+R(6,16);P2(hx,hy,12,8,'#0c0907');P2(hx,hy,12,1,'#6a5036');P2(hx+2,hy+7,8,1,'#3a2a1e');P2(hx-1,hy+1,1,6,'#5a4230');P2(hx+12,hy+2,1,5,'#5a4230')}}
    else if(base===T.OUT){if(Math.random()<.3)for(let k=0;k<4;k++)P2(px+R(1,29),py+R(1,29),R(2,4),1,'#8a7a50')}}
function paintFloorOnce(){for(const b of buildings){
    if(b.rug){const ix0=(b.x+1)*32+6,iy0=(b.y+1)*32+6,iw=(b.w-2)*32-12,ih=(b.h-2)*32-12,rw=Math.min(iw,R(48,80)),rh=Math.min(ih,R(32,52)),rx=ix0+R(0,Math.max(0,iw-rw)),ry=iy0+R(0,Math.max(0,ih-rh));
      const [c1,c2,c3]=pick([['#5a2a22','#6e3a2e','#8a5a3a'],['#2a3448','#3a465a','#7a6a4a'],['#3a3a22','#4e4a2a','#8a6a3a']]);
      fr(rx,ry,rw,rh,c1);fr(rx+3,ry+3,rw-6,rh-6,c2);fr(rx+5,ry+5,rw-10,1,c3);fr(rx+5,ry+rh-6,rw-10,1,c3);
      for(let yy=ry+9;yy<ry+rh-9;yy+=6)for(let xx=rx+9+((yy-ry)/6%2)*3;xx<rx+rw-9;xx+=6){fr(xx,yy,2,2,c3);fr(xx+1,yy-1,1,1,c3);fr(xx+1,yy+2,1,1,c3)}
      for(let xx=rx;xx<rx+rw;xx+=2){fr(xx,ry-2,1,2,'#a89a80');fr(xx,ry+rh,1,2,'#a89a80')}for(let k=0;k<4;k++)fr(rx+R(4,rw-10),ry+R(4,rh-8),R(3,6),R(2,4),'rgba(14,10,8,.7)')}
    if(b.deck){const [dx,dy,dw,dh]=b.deck;for(let yy=dy*32;yy<(dy+dh)*32;yy++){const dark=yy%7===0;fr(dx*32,yy,dw*32,1,dark?'#33271c':fpick(['#5a4632','#54422f','#604a35']))}fr((dx+dw)*32-2,dy*32,2,dh*32,'#2a2018');fr(dx*32,(dy+dh)*32,dw*32,3,'#2a2018');for(let k=0;k<14;k++)fr(dx*32+R(2,dw*32-10),dy*32+R(2,dh*32-6),R(4,14),R(1,3),'rgba(20,14,10,.4)')}
    if(b.cellar){fr(b.x*32,b.y*32,b.w*32,b.h*32,'#352b20');for(let k=0;k<b.w*b.h*26;k++)fr(b.x*32+R(0,b.w*32-6),b.y*32+R(0,b.h*32-3),R(1,5),R(1,2),fpick(['#3e3326','#2c2319','#463a2b','#30271c','#4a3e30']))}
    if(b.face)(b.face===3?paintBuildingStep:b.face===2?paintBungalowPorch:paintFrontPorch)(b);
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
