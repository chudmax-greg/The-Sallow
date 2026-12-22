// ---------- blended characters: the hand-built sprite design, smoothed to 2x, relit, with finer faces ----------
let FACE_A=null;
const HY=(()=>{
const W1=CW,H1=CH,W2=W1*2,H2=H1*2,OW=W2+4,OH=H2+4;
const work=document.createElement('canvas');work.width=OW;work.height=OH;const wx=work.getContext('2d');
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.47);
const LV=(()=>{const v=[-.58,-.62,.53],l=Math.hypot(...v);return v.map(a=>a/l)})();
const hx2=h=>{const n=parseInt(h.slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]};
const mixc=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const sc=(c,k)=>[c[0]*k,c[1]*k,c[2]*k];
const hs=(a,b)=>{let h=Math.imul(a*374761393+b*668265263,1274126177);h^=h>>>13;return((h>>>0)%1000)/1000};
function make(L,d,f,ZX,st){
  const human=!ZX,NB=true;let NBOB=0,NPX=0,NPY=0;FACE_A=null; // NB: living people use the full-size body (characters/body-art.js)
  paintChar(L,d,f===3?0:f,ZX,{...st,noFace:human,newHead:true,clean:human,newBody:NB});if(f===3)breathShift();
  const A=FACE_A,dy=f===3?-1:0,NHD=HEAD_AT;
  const src=new Uint32Array(scx.getImageData(0,0,W1,H1).data.buffer);
  // ---- Scale2x: doubles the art and rounds off stair-stepped diagonals
  const up=new Uint32Array(W2*H2);const P=(x,y)=>x<0||y<0||x>=W1||y>=H1?0:src[y*W1+x];
  for(let y=0;y<H1;y++)for(let x=0;x<W1;x++){const p=src[y*W1+x],a=P(x,y-1),b=P(x+1,y),c=P(x-1,y),e=P(x,y+1);let p1=p,p2=p,p3=p,p4=p;
    if(c===a&&c!==e&&a!==b)p1=a;if(a===b&&a!==c&&b!==e)p2=b;if(e===c&&e!==b&&c!==a)p3=c;if(b===e&&b!==a&&e!==c)p4=e;
    const i=(y*2)*W2+x*2;up[i]=p1;up[i+1]=p2;up[i+W2]=p3;up[i+W2+1]=p4}
  const U8=new Uint8ClampedArray(up.buffer);
  // ---- grime for the clean finish: flat dirt where clothes really get dirty (hems, boots, knees, elbows, cuffs) and a few stains.
  // Whole patches share one strength so the relight still shades them in clean bands; nothing is speckled.
  const grime=nb=>{const sd=(L.seed||1234)>>>0,GM=nb?{h0:16,h1:10,b0:9,b1:3,k:33,bands:[[61,66,8,.4]]}:{h0:19,h1:13,b0:12,b1:5,k:31,bands:[[64,71,6,.38],[78,85,8,.48]]},R=n=>hs(sd%9973+n*31,(sd>>>7)%9973+n*17),DC=[50,38,26];
    const op=(x,y)=>x>=0&&y>=0&&x<W2&&y<H2&&U8[(y*W2+x)*4+3]>200;
    const dirty=(x,y,t)=>{if(!op(x,y))return;const o=(y*W2+x)*4;U8[o]+=(DC[0]-U8[o])*t;U8[o+1]+=(DC[1]-U8[o+1])*t;U8[o+2]+=(DC[2]-U8[o+2])*t};
    let ymax=0,x0=W2,x1=0;for(let y=0;y<H2;y++)for(let x=0;x<W2;x++)if(op(x,y)){ymax=y;if(y>44){x0=Math.min(x0,x);x1=Math.max(x1,x)}}
    if(ymax<100)return;const wide=x1-x0>40; // front and back views show both arms apart from the body
    // hems and turn-ups, with a ragged top edge in 2-pixel steps, then mud on the boots
    for(let x=0;x<W2;x+=2){const top=ymax-GM.h0-Math.floor(R(x)*3);for(let y=top;y<=ymax-GM.h1;y++){dirty(x,y,.5);dirty(x+1,y,.5)}}
    for(let y=ymax-GM.b0;y<=ymax-GM.b1;y++)for(let x=0;x<W2;x++)dirty(x,y,.4);
    // knees: an oval on each leg at knee height (one or both, by the person)
    const ky=ymax-GM.k,runs=[];let st=-1;for(let x=0;x<=W2;x++){const on=x<W2&&op(x,ky);if(on&&st<0)st=x;if(!on&&st>=0){if(x-st>=6)runs.push([st,x-1]);st=-1}}
    const which=R(3);runs.forEach(([a,b],k)=>{if(runs.length>1&&((which<.33&&k>0)||(which>.66&&k===0)))return;const cx=(a+b)/2,rx=Math.min(4.5,(b-a)/2-.5);
      for(let y=ky-4;y<=ky+4;y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++)if(((x-cx)/rx)**2+((y-ky)/4.2)**2<=1)dirty(x,y,.42)});
    // elbows and cuffs: the outer edge of each arm
    if(wide)for(const [ya,yb,w,t] of GM.bands)for(let y=ya;y<=yb;y++){let l=0,r=W2-1;while(l<W2&&!op(l,y))l++;while(r>0&&!op(r,y))r--;
      for(let k=0;k<w;k++){dirty(l+k,y,t);dirty(r-k,y,t)}}
    // two to four stains on the clothes, each a small flat blot
    const n=2+Math.floor(R(5)*3);for(let k=0;k<n;k++){const cx=x0+4+Math.floor(R(10+k)*(x1-x0-8)),cy=50+Math.floor(R(20+k)*(ymax-70)),w=3+Math.floor(R(30+k)*3),h=2+Math.floor(R(40+k)*2);
      for(let y=cy;y<cy+h;y++)for(let x=cx;x<cx+w;x++)if(op(x-1,y)&&op(x+1,y))dirty(x,y,.55);for(let y=cy-1;y<cy+h+1;y++)dirty(cx+1,y,.55)}
  };if(CLEAN_ART&&!NB)grime(false);
  // dried blood on the dead: a soaked collar and chest, a few blots and drips lower down, all dark and flat like the grime
  const gore=()=>{const sd=((ZX.seed|0)>>>0)+7,R=n=>hs(sd%9973+n*29,(sd>>>5)%9973+n*13),BC=[62,16,12],op=(x,y)=>x>=0&&y>=0&&x<W2&&y<H2&&U8[(y*W2+x)*4+3]>200;
    const stain=(x,y,t)=>{if(!op(x,y))return;const o=(y*W2+x)*4;U8[o]+=(BC[0]-U8[o])*t;U8[o+1]+=(BC[1]-U8[o+1])*t;U8[o+2]+=(BC[2]-U8[o+2])*t};
    let x0=W2,x1=0;for(let x=0;x<W2;x++)if(op(x,60)){x0=Math.min(x0,x);x1=Math.max(x1,x)}if(x1-x0<8)return;const cx=(x0+x1)/2;
    if(d!==3){const w=6+Math.floor(R(1)*8);for(let y=44;y<52+Math.floor(R(2)*10);y++)for(let x=Math.round(cx-w/2);x<Math.round(cx+w/2);x++)stain(x,y,.55+R(3)*.15);
      for(let k=0;k<3;k++){const dx=Math.round(cx-w/2+R(4+k)*w),len=6+Math.floor(R(7+k)*14);for(let y=50;y<50+len;y++){stain(dx,y,.6);if(R(9+k)<.5)stain(dx+1,y,.5)}}}
    const n=2+Math.floor(R(11)*3);for(let k=0;k<n;k++){const bx=x0+2+Math.floor(R(12+k)*(x1-x0-4)),by=58+Math.floor(R(16+k)*50),w=3+Math.floor(R(20+k)*4),h=2+Math.floor(R(24+k)*3);
      for(let y=by;y<by+h;y++)for(let x=bx;x<bx+w;x++)if(op(x-1,y)&&op(x+1,y))stain(x,y,.6)}};
  // ---- relight: distance to the nearest edge (silhouette or a strong colour change) gives every part a rounded form
  const N=W2*H2,lum=new Float32Array(N),dt=new Float32Array(N);
  for(let i=0;i<N;i++){const o=i*4;lum[i]=U8[o+3]?U8[o]*.3+U8[o+1]*.59+U8[o+2]*.11:-999}
  for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const i=y*W2+x;if(lum[i]<-1){dt[i]=0;continue}let edge=false;
    for(const j of [i-1,i+1,i-W2,i+W2]){const jj=j;if(jj<0||jj>=N||lum[jj]<-1||Math.abs(lum[jj]-lum[i])>34){edge=true;break}}dt[i]=edge?.5:99}
  for(let y=1;y<H2;y++)for(let x=1;x<W2-1;x++){const i=y*W2+x;dt[i]=Math.min(dt[i],dt[i-1]+1,dt[i-W2]+1,dt[i-W2-1]+1.41,dt[i-W2+1]+1.41)}
  for(let y=H2-2;y>=0;y--)for(let x=W2-2;x>0;x--){const i=y*W2+x;dt[i]=Math.min(dt[i],dt[i+1]+1,dt[i+W2]+1,dt[i+W2+1]+1.41,dt[i+W2-1]+1.41)}
  const h=i=>Math.min(dt[i],5)/5;
  for(let y=1;y<H2-1;y++)for(let x=1;x<W2-1;x++){const i=y*W2+x,o=i*4;if(!U8[o+3])continue;
    const hv=h(i),gx=h(i+1)-h(i-1),gy=h(i+W2)-h(i-W2),nx=-gx*1.6,ny=-gy*1.6,nz=1,l=Math.hypot(nx,ny,nz);
    const dn=y<46?0:1;
    let k=.76+.46*((nx*LV[0]+ny*LV[1]+nz*LV[2])/l)-(1-hv)*.08+(BAY[(y&3)*4+(x&3)]*.035+(hs(x,y)-.5)*.03)*dn;
    if(y<44)k+=.02;else if(y>110)k-=.04;
    if(CLEAN_ART){ // new style: four flat bands, no dither; shade leans cool and light leans warm, as on the heads
      const k0=.76+.46*((nx*LV[0]+ny*LV[1]+nz*LV[2])/l)-(1-hv)*.08,q=k0<.68?.6:k0<.84?.8:k0<1.03?1:1.14;
      U8[o]=U8[o]*q*(q<1?.97:1.02);U8[o+1]=U8[o+1]*q;U8[o+2]=U8[o+2]*q*(q<1?1.04:.96);continue}
    U8[o]=U8[o]*k;U8[o+1]=U8[o+1]*k;U8[o+2]=U8[o+2]*k*.985}
  // ---- finer face for survivors
  const out=new ImageData(OW,OH),D=out.data;
  const put=(x,y,c,a=1)=>{x=Math.round(x);y=Math.round(y);if(A&&A.mir)x=W2-1-x;if(x<0||y<0||x>=W2||y>=H2)return;const o=(y*W2+x)*4;if(!U8[o+3])return;if(a>=1){U8[o]=c[0];U8[o+1]=c[1];U8[o+2]=c[2]}else{U8[o]+=(c[0]-U8[o])*a;U8[o+1]+=(c[1]-U8[o+1])*a;U8[o+2]+=(c[2]-U8[o+2])*a}};
  const get=(x,y)=>{x=Math.round(x);y=Math.round(y);if(A&&A.mir)x=W2-1-x;const o=(y*W2+x)*4;return[U8[o],U8[o+1],U8[o+2]]};
  if(NB){ // ---- full-size body: stamped like the head, keeping its own banded shading; frame 3 is frame 0 breathing in
    const V=d===3?'back':d===0?'front':'side',BV=BODY_ART[L.sex==='f'?'f':'m'][L.build==='sturdy'?'sturdy':'gaunt'][V],OC=outfitOf(L),mir=d===2;
    const SET=bodySet(BV,L),[BA,ARM,BOB,OFF]=f>=30?[SET.r[(f-30)%6],SET.ra[(f-30)%6],SET.rb[(f-30)%6],SET.ro[(f-30)%6]]:f>=20?[SET.w[(f-20)%8],SET.wa[(f-20)%8],SET.wb[(f-20)%8],SET.wo[(f-20)%8]]:f>=10?[SET.i[(f-10)%4],SET.ia[(f-10)%4],SET.ib[(f-10)%4],0]:f===3?[SET.i[1],SET.ia[1],SET.ib[1],0]:f===1?[SET.w[1],SET.wa[1],SET.wb[1],SET.wo[1]]:f===2?[SET.w[5],SET.wa[5],SET.wb[5],SET.wo[5]]:[SET.i[0],SET.ia[0],SET.ib[0],0]; // 20-27 walk, 10-13 idle; old 0-3 still mean stand / steps / breath
    NBOB=BOB;NPX=Math.round(((st&&st.pose&&st.pose.bx)||0)*2);NPY=Math.round(((st&&st.pose&&st.pose.by)||0)*2); // an attack's lean moves the upper body and head; the legs stay planted
    const PAL=bodyPalette(ZX?{...L,_zs:ZX.skin}:L); // same palette the posed arms use (draw-weapons.js)
    const put1=(r,c0,t,lift,up)=>{for(let k=0;k<t.length;k++){const code=BODY_AL[t[k]],col=PAL[code>>2][code&3];let x=12-BV.ox+c0+k;let y=42+r-lift+OFF;if(mir)x=W2-1-x;if(up){x+=NPX;y+=NPY}if(x<0||y<0||x>=W2||y>=H2)continue;
      const o=(y*W2+x)*4;U8[o]=col[0];U8[o+1]=col[1];U8[o+2]=col[2];U8[o+3]=255}};
    const lean=NPX||NPY;for(let i=0;i<BA.length;i+=3){const r=BA[i];if(!lean||r>35||r>=33)put1(r,BA[i+1],BA[i+2],0,0);if(lean&&r<=35)put1(r,BA[i+1],BA[i+2],0,1)}
    // holding a weapon (always in the right hand): keep the free arm from the body art, the game poses the rest (draw-weapons.js)
    const hold=st&&st.hold,keep=!hold?(x=>true):hold==='1'?(d===0?(x=>x>=W2/2):d===3?(x=>x<W2/2):d===1?(x=>true):(x=>false)):(x=>false);
    {const vis=(r,c0,t)=>{for(let k=0;k<t.length;k++){let x=12-BV.ox+c0+k;if(mir)x=W2-1-x;if(keep(x))put1(r,c0+k,t[k],0,lean&&r<=35)}};const AL=st&&st.limp?SET.ia[0]:ARM;for(let i=0;i<AL.length;i+=3)vis(AL[i],AL[i+1],AL[i+2])}
    grime(true);if(ZX)gore()}
  if(NHD){ // ---- full-size head: stamped after the relight so its own shading stays exactly as drawn. Layers: skull, dead, extras, hair.
    const view=NHD.side?'side':NHD.back?'back':'front',FA=HEAD_ART.faces[headFace(L)],hk=L.hair&&L.hair!=='bald'?L.hair:null;
    const s0=hx2(ZX?ZX.skin:(SKINS[L.skin]||SKINS[1])),h0=hx2(L.hairC||'#3a2a1c'),e0=hx2(L.eyes||'#3e5a7a'),stub=L.sex!=='f'&&(L.facial==='stubble'||L.facial==='beard');
    const sk3=mixc(sc(s0,.88),[150,96,84],.08),C={K:[26,18,14],5:mixc(s0,[255,238,212],.32),4:s0,3:sk3,2:mixc(sc(s0,.7),[120,70,70],.1),1:mixc(sc(s0,.51),[90,50,60],.1),
      B:mixc(sc(h0,.5),[30,24,22],.4),L:[30,22,20],W:ZX?[196,190,160]:mixc([214,204,186],s0,.15),I:e0,P:[22,18,18],M:ZX?[50,20,18]:mixc(sc(s0,.42),[96,40,40],.4),
      m:mixc(s0,[146,54,56],.6),l:mixc(s0,[206,100,98],.5),a:sc(h0,.52),b:sc(h0,.8),c:mixc(h0,[255,250,240],.12),e:mixc(h0,[255,250,240],.34),
      u:mixc(sc(h0,.7),sc(s0,.7),.45),v:mixc(h0,sc(s0,.86),.5),w:mixc(h0,s0,.58),z:[206,202,164],R:[88,24,20],r:[134,46,36],
      S:mixc(s0,[236,214,200],.45),s:mixc(sc(s0,.72),[120,60,60],.25),N:mixc(s0,[200,110,96],.5),n:mixc(sc(s0,.62),[110,40,36],.35),f:mixc(sc(s0,.66),[120,70,40],.35),
      Q:mixc(sc(s0,.7),[86,70,110],.45),q:mixc(sc(s0,.86),[130,130,90],.25),d:mixc(sc(s0,.6),[60,48,34],.45)};C.t=stub?mixc(sk3,mixc(h0,[120,116,110],.5),.28):sk3;
    const G=[];for(let r=0;r<HEAD_ART.H;r++)G.push(new Array(HEAD_ART.W).fill('.'));
    const lay=(R,mode)=>{if(R)for(let i=0;i<R.length;i+=3){const r=R[i],c0=R[i+1],t=R[i+2];for(let k=0;k<t.length;k++){const ch=t[k],cur=G[r][c0+k];
      if(ch==='~'){G[r][c0+k]=cur==='5'?'3':cur==='4'||cur==='3'?'2':cur;continue}if(mode===1&&'PzRr'.includes(cur))continue;G[r][c0+k]=ch}}};
    lay(FA[view]);if(ZX)lay(FA[view+'Dead'][((ZX.seed|0)>>>0)%3]);
    const X=FA[view+'X'];if(L.sex!=='f'&&(L.facial==='beard'||L.facial==='mustache'))lay(X[L.facial],1);for(const m of L.marks||[])lay(X[m],1);
    if(hk){const HL=view==='side'?HEAD_ART.hair.side:HEAD_ART.hair[view][FA.jaw];lay(HL&&HL[hk])}
    {const hat=L.head,HT=hat&&hat!=='none'&&HEAD_ART.hats&&HEAD_ART.hats[view][FA.jaw]&&HEAD_ART.hats[view][FA.jaw][hat];   /* the hat goes on last: hair above its band is hidden under it */
      if(HT){if(HT.c>=0)for(let r=0;r<HT.c&&r<HEAD_ART.H;r++)for(let q=0;q<HEAD_ART.W;q++)if('abceuvw'.includes(G[r][q]))G[r][q]='.';
        const hc=hx2(ZX&&ZX.hatC?ZX.hatC:(L.headC||'#3a2e24'));Object.assign(C,{g:sc(hc,.55),h:sc(hc,.8),j:hc,k:mixc(hc,[255,246,230],.2),y:[30,22,18],o:[64,80,86],x:[196,206,200]});lay(HT.r)}}
    const hb=NB?NBOB+NPY:dy*2,x0=NHD.X*2-(NHD.side?10:5)+(NB?NPX*(NHD.mir?-1:1):0),y0=NHD.Y*2-5+hb,cut=(NHD.Y+16)*2+hb; // on the new body the head rises 1 px with the chest when breathing // head cell is 38 x 46 with 6 rows above the skull for hair
    for(let r=0;r<HEAD_ART.H;r++)for(let q=0;q<HEAD_ART.W;q++){const ch=G[r][q];if(ch==='.')continue;
      let x=x0+q;const y=y0+r;if(NHD.mir)x=W2-1-x;if(x<0||y<0||x>=W2||y>=H2)continue;const o=(y*W2+x)*4;if(y>=cut&&U8[o+3])continue; // below the jaw the collar and scarf stay in front
      const c=C[ch]||C[4];U8[o]=c[0];U8[o+1]=c[1];U8[o+2]=c[2];U8[o+3]=255}}
  else if(human&&A&&!A.back){const F=A.FC,X=A.X,Y=A.Y+dy,ey=A.ey+dy,my=A.my+dy,fem=L.sex==='f',old=L.age==='old',hat=L.head||'none';
    const SKc=hx2(A.sb.startsWith('#')?A.sb:'#c08a62'),SK=[sc(SKc,.5),sc(SKc,.66),sc(SKc,.8),sc(SKc,.92),SKc,mixc(SKc,[255,236,210],.18),mixc(SKc,[255,240,220],.32)];
    const hairC=hx2(L.hairC||'#3a2a1c'),BRC=L.hair==='bald'?sc(mixc(hairC,SKc,.3),.6):old?mixc(hairC,[150,148,140],.45):sc(hairC,fem?.9:.7);
    const IRc=hx2(L.eyes||'#3e5a7a'),SCL=mixc([214,204,186],SKc,.25),LID=mixc(SK[0],[14,10,8],.6),PUP=[14,10,10],SHINE=[240,232,214];
    const brimShade=hat==='widebrim'||hat==='bowler'||hat==='fedora'?.8:1,shade=c=>sc(c,brimShade);
    const marks=new Set(L.marks||[]),wrap=hat==='facewrap',beard=!fem&&(L.facial==='beard'),must=!fem&&L.facial==='mustache';
    if(A.front){const lx=X+3-F.sp,rx=X+8+F.sp,ey2=ey*2+1;
      const EYE={normal:[[-1,1,4],[0,0,5],[1,1,4]],narrow:[[0,0,5],[1,1,4]],wide:[[-1,1,4],[0,0,5],[1,0,5],[2,1,4]],droopy:[[-1,1,4],[0,0,5],[1,2,5]],hooded:[[0,0,5],[1,1,4]]}[F.eyes]||[[-1,1,4],[0,0,5],[1,1,4]];
      const patch=L.eyewear==='patch',eyeSc=marks.has('eyescar');
      const eye=(ex,left)=>{const x0=ex*2,rows=EYE.map(([r,a,b])=>[r,left?a:5-b,left?b:5-a]);
        // socket shadow
        for(let yy=-3;yy<=3;yy++)for(let xx=-2;xx<=7;xx++){const dd=Math.hypot((xx-2.5)/5,yy/3.4);if(dd<1)put(x0+xx,ey2+yy,shade(SK[1]),.28*(1-dd))}
        if(patch&&left)return;
        const milky=eyeSc&&left,ic=left?2.5:2.5;
        for(const [r,a,b] of rows)for(let x=a;x<=b;x++){let c=x===a||x===b?mixc(SCL,SK[1],.45):SCL;if(r===rows[0][0])c=mixc(c,SK[1],.3);
          if(Math.abs(x-ic)<=1.1&&r>=-1&&r<=1){c=Math.abs(x-ic)<.6&&r===0?(milky?[180,180,170]:PUP):(milky?mixc(IRc,[190,190,180],.65):sc(IRc,r<0?.75:1))}put(x0+x,ey2+r,shade(c))}
        if(!milky)put(x0+(left?2:2),ey2-1+(rows.length===2?1:0),SHINE);
        const t=rows[0][0]-1;for(let x=rows[0][1]-1;x<=rows[0][2]+1;x++)put(x0+x,ey2+t+(x<rows[0][1]||x>rows[0][2]?1:0),LID);
        if(F.eyes==='hooded'||old)for(let x=rows[0][1];x<=rows[0][2];x++)put(x0+x,ey2+t-1,SK[2]);
        if(fem){const ox=left?rows[0][1]-2:rows[0][2]+2;put(x0+ox,ey2+t,LID);put(x0+ox+(left?-1:1),ey2+t-1,LID,.7)}
        const lb=rows[rows.length-1][0]+1;for(let x=rows[rows.length-1][1];x<=rows[rows.length-1][2];x++)put(x0+x,ey2+lb,SK[2],.6);
        if(!L.age||L.age!=='young')for(let x=1;x<=4;x++)put(x0+x,ey2+lb+1,SK[2],.35)};
      eye(lx,true);eye(rx,false);
      // brows
      const BR={flat:[[0,0,0,0,0,0,1],2],arched:[[1,0,-1,-1,-1,0,1],2],angled:[[1,1,0,0,-1,-1,-1],2],heavy:[[0,0,0,0,0,1,1],3],thin:[[1,0,-1,-1,-1,0,1],1]}[F.brows]||[[0,0,0,0,0,0,1],2];
      const by=(ey-3-(F.eyes==='wide'?1:0))*2+1;
      for(const [ex,left] of [[lx,true],[rx,false]]){if(eyeSc&&left)continue;for(let i=0;i<7;i++){const x=left?ex*2+5-i:ex*2+i,yy=by+BR[0][i];const th=Math.max(1,BR[1]-(fem?1:0)-(i>4?1:0));for(let k=0;k<th;k++)put(x,yy+k,shade(k?sc(BRC,.75):BRC))}}
      // nose
      const nx=X*2+13+(F.nose==='crooked'?1:0),nt=ey*2+(F.nose==='long'?9:8),nb=F.nose==='broad'?3:F.nose==='small'?1.5:2.2;
      for(let y=ey*2+2;y<nt-1;y++){put(nx-1,y,SK[5],.55);put(nx+1+(F.nose==='crooked'&&y>ey*2+5?1:0),y,SK[2],.45)}
      put(nx,nt-1,SK[6],.7);put(nx-1,nt-1,SK[5],.5);for(const s of [-1,1]){put(nx+s*nb,nt,mixc(SK[0],[20,10,8],.5));put(nx+s*(nb+1),nt-1,SK[s<0?3:1],.6)}put(nx,nt+1,SK[1],.6);
      if(F.nose==='hooked'){put(nx-1,ey*2+4,SK[6]);put(nx,ey*2+3,SK[5])}
      // mouth
      const mw={thin:3.5,wide:5,full:4,frown:3.5,smirk:3.5}[fem?'full':F.mouth]||3.5,mx2=X*2+14,my2=my*2+1;
      if(!wrap&&!beard){const LP=mixc(SK[3],[130,62,58],fem?.32:.14),LPd=mixc(SK[1],[60,24,22],.35);
        for(let x=Math.round(mx2-mw);x<=Math.round(mx2+mw)-1;x++){const t=(x+.5-mx2)/mw;let yo=F.mouth==='frown'&&!fem&&Math.abs(t)>.6?1:F.mouth==='smirk'&&!fem&&t>.5?-1:0;
          put(x,my2+yo,Math.abs(t)>.75?mixc(LPd,SK[2],.5):LPd);if(Math.abs(t)<.75){put(x,my2+yo-1,LP,.55);put(x,my2+yo+1,mixc(LP,SK[5],.4),fem||F.mouth==='full'?.7:.4)}}
        put(mx2,my2+3,SK[2],.4)}
      if(must)for(let x=mx2-5;x<=mx2+4;x++){put(x,my2-2,sc(hairC,.85));put(x,my2-1,hairC);if(Math.abs(x-mx2)>3)put(x,my2,sc(hairC,.7))}
      if(old){for(const s of [-1,1]){for(let k=0;k<5;k++)put(nx+s*(3+k*.5),nt+k*.9,SK[2],.6)}for(let k=0;k<2;k++)for(const ex of [lx*2-1,rx*2+6])put(ex,ey2-1+k*2,SK[2],.6);for(let x=X*2+7;x<X*2+21;x++)if(hs(x,1)>.3)put(x,Y*2+7+Math.round(((x-X*2-14)/7)**2*2),SK[2],.5)}
      if(F.cleft&&!beard)put(mx2,Y*2+28,SK[1],.6);
      if(F.mole){const x=X*2+F.mole[0]*2,y=Y*2+F.mole[1]*2;put(x,y,[60,36,26]);put(x+1,y,[80,50,36],.6)}
      // stubble, marks, eyewear
      if(!fem&&L.facial==='stubble'&&!wrap)for(const [r,x0,w] of A.hr){if(r<10)continue;for(let x=(X+x0)*2;x<(X+x0+w)*2;x++)for(let k=0;k<2;k++){const y=(Y+r)*2+k;if(Math.abs(y-my2)<2&&Math.abs(x-mx2)<mw+1)continue;if(hs(x,y)<.32)put(x,y,mixc(sc(hairC,.7),SK[2],.45),.6)}}
      if(marks.has('scar')){for(let i=0;i<12;i++)put(X*2+16+i*.55,ey2+2+i,mixc(SK[5],[220,170,160],.35),.85)}
      if(eyeSc){for(let y=ey2-9;y<ey2+9;y++)put(lx*2+2+(y>ey2?1:0),y,mixc(SK[5],[220,170,160],.35),.8)}
      if(marks.has('freckles'))for(let i=0;i<18;i++){const x=X*2+5+Math.floor(hs(i,7)*18),y=ey2+3+Math.floor(hs(i,9)*5);put(x,y,mixc(SK[2],[120,70,40],.35),.75)}
      if(marks.has('bruise'))for(let yy=-4;yy<=4;yy++)for(let xx=-5;xx<=5;xx++){const dd=Math.hypot(xx/5,yy/4);if(dd<1)put(rx*2+3+xx,ey2+1+yy,dd<.5?[90,50,80]:[130,120,60],.45*(1-dd)+.1)}
      if(marks.has('stitches')){for(let x=X*2+7;x<X*2+21;x++)put(x,Y*2+5,[96,40,34]);for(let x=X*2+8;x<X*2+21;x+=3){put(x,Y*2+4,[40,24,20]);put(x,Y*2+6,[40,24,20])}}
      if(marks.has('dirt'))for(let i=0;i<6;i++){const x=X*2+4+Math.floor(hs(i,3)*20),y=Y*2+6+Math.floor(hs(i,5)*20);for(let k=0;k<3;k++)put(x+k,y+(k>1?1:0),[70,56,40],.35)}
      if(L.eyewear==='glasses'){const fr=[34,28,24];for(const ex of [lx,rx]){const x0=ex*2-1,y0=ey2-3;for(let x=x0;x<=x0+7;x++){put(x,y0,fr);put(x,y0+6,fr)}for(let y=y0;y<=y0+6;y++){put(x0,y,fr);put(x0+7,y,fr)}put(x0+1,y0+1,[200,214,214],.7)}for(let x=lx*2+7;x<rx*2-1;x++)put(x,ey2-2,fr)}
      if(L.eyewear==='patch'){const x0=lx*2+2.5,y0=ey2;for(let yy=-4;yy<=4;yy++)for(let xx=-5;xx<=5;xx++){const dd=Math.hypot(xx/4.6,yy/3.8);if(dd<1)put(x0+xx,y0+yy,dd>.8?[14,12,10]:sc([42,34,28],1-dd*.3+(xx<0&&yy<0?.2:0)))}for(let x=0;x<28;x++)put(X*2+x,ey2-6-Math.floor(Math.abs(x-x0+X*2)/8),[20,16,12])}}
    else if(A.side){const ey2=ey*2+1,my2=my*2+1,X2=X*2;
      // nose ridge back onto the profile
      const tipX=X2-(F.nose==='long'||F.nose==='hooked'?4:F.nose==='small'?2:3),nt=ey2+(F.nose==='long'?8:7);
      const skinAt=get(X2+5,ey2+5);
      for(let y=ey2+1;y<=nt;y++){const t=(y-ey2-1)/(nt-ey2-1),xf=X2+1-(X2+1-tipX)*t;for(let x=Math.floor(xf);x<=X2+1;x++){const o=((y)*W2+(A.mir?W2-1-x:x))*4;U8[o+3]=255;put(x,y,x<=xf+.6?mixc(skinAt,[255,240,220],.12):skinAt)}}
      put(tipX+1,nt+1,mixc(skinAt,[20,10,8],.5));put(tipX+2,nt,sc(skinAt,.75));
      // eye in profile
      for(let yy=-2;yy<=2;yy++)for(let xx=-1;xx<=5;xx++){const dd=Math.hypot((xx-2)/4,yy/2.6);if(dd<1)put(X2+2+xx,ey2+yy,shade(SK[1]),.25*(1-dd))}
      put(X2+2,ey2,shade(PUP));put(X2+3,ey2,shade(sc(IRc,.9)));put(X2+4,ey2,shade(SCL));put(X2+2,ey2+1,shade(sc(IRc,.8)));put(X2+3,ey2+1,shade(SCL));put(X2+3,ey2-1,SHINE,.7);
      for(let x=X2+1;x<=X2+5;x++)put(x,ey2-1-(x>X2+4?0:0),LID);put(X2+1,ey2-1,LID);for(let x=X2+2;x<=X2+4;x++)put(x,ey2+2,SK[2],.6);if(fem){put(X2,ey2-2,LID);put(X2+1,ey2-2,LID,.7)}
      const by=(ey-3)*2+1;for(let x=X2;x<=X2+6;x++){put(x,by+(F.brows==='angled'&&x<X2+2?1:0),shade(BRC));if(F.brows==='heavy'||x<X2+4)put(x,by+1,shade(sc(BRC,.75)))}
      if(!wrap&&!beard){const LPd=mixc(SK[1],[60,24,22],.35);for(let x=X2-1;x<=X2+3;x++)put(x,my2,LPd);put(X2,my2-1,mixc(SK[3],[130,62,58],fem?.3:.12),.6);if(fem||F.mouth==='full')put(X2,my2+1,mixc(SK[3],[130,62,58],.3),.6)}
      if(must)for(let x=X2-1;x<=X2+4;x++)put(x,my2-1,hairC);
      if(!fem&&L.facial==='stubble'&&!wrap)for(let y=ey2+6;y<my2+8;y++)for(let x=X2-1;x<X2+12;x++)if(hs(x,y)<.28&&!(Math.abs(y-my2)<1.5&&x<X2+4))put(x,y,mixc(sc(hairC,.7),SK[2],.45),.6);
      if(old){for(let k=0;k<3;k++)put(X2+7,ey2-1+k,SK[2],.6);for(let k=0;k<4;k++)put(X2+3+k*.3,nt+1+k,SK[2],.5)}
      if(L.eyewear==='glasses'){const fr=[34,28,24];for(let x=X2;x<=X2+5;x++){put(x,ey2-3,fr);put(x,ey2+3,fr)}for(let y=ey2-3;y<=ey2+3;y++)put(X2,y,fr);for(let x=X2+5;x<=X2+16;x++)put(x,ey2-1,fr)}}
  }
  // ---- outline + cold rim, placed with the feet at (46,138)
  const M=new Uint8Array(OW*OH);for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){const s=(y*W2+x)*4;if(!U8[s+3])continue;const o=((y+2)*OW+x+2)*4;D[o]=U8[s];D[o+1]=U8[s+1];D[o+2]=U8[s+2];D[o+3]=255;M[(y+2)*OW+x+2]=1}
  const O=new Uint8ClampedArray(D);
  // ---- ink outline: one hard near-black ring, then a thinner dark halo, so the silhouette reads at a glance
  const R1=new Uint8Array(OW*OH),R2=new Uint8Array(OW*OH);
  for(let y=1;y<OH-1;y++)for(let x=1;x<OW-1;x++){const i=y*OW+x;if(M[i])continue;if(M[i-1]||M[i+1]||M[i-OW]||M[i+OW])R1[i]=1}
  for(let y=1;y<OH-1;y++)for(let x=1;x<OW-1;x++){const i=y*OW+x;if(M[i]||R1[i])continue;if(R1[i-1]||R1[i+1]||R1[i-OW]||R1[i+OW])R2[i]=1}
  for(let i=0;i<OW*OH;i++){if(!R1[i]&&!R2[i])continue;const o=i*4;if(R1[i]){O[o]=12;O[o+1]=9;O[o+2]=8;O[o+3]=255}else{O[o]=30;O[o+1]=24;O[o+2]=21;O[o+3]=208}}
  for(let y=1;y<OH-1;y++)for(let x=1;x<OW-1;x++){const i=y*OW+x;if(!M[i]||M[i+1])continue;const o=i*4;O[o]+=(96-O[o])*.28;O[o+1]+=(110-O[o+1])*.28;O[o+2]+=(126-O[o+2])*.28}
  const img=new ImageData(O,OW,OH);wx.putImageData(img,0,0);const c=document.createElement('canvas');c.width=OW;c.height=OH;const art=c.getContext('2d');art.imageSmoothingEnabled=false;art.drawImage(work,0,0);
  // Sprite redraw pass: these marks are baked into each character's cached bitmap.
  // Larger, deliberately pixel-stepped shapes change the actual silhouette and anatomy.
  const seed0=(L.seed||ZX?.seed||17)+(d||0)*131+(f||0)*977;
  const rnd=(n)=>{let q=Math.imul((seed0+n)|0,0x45d9f3b);q=(q^(q>>>16));q=Math.imul(q,0x45d9f3b);q^=q>>>16;return(q>>>0)/4294967295};
  const px=(x,y,w,h,col)=>{art.fillStyle=col;art.fillRect(x,y,w,h)};
  art.save(); art.globalCompositeOperation='source-atop';
  if(ZX){
    // Irregular, deep tears across the coat and limbs, not a screen-space dirt filter.
    px(27,77,5,15,'rgba(8,7,7,.94)');px(31,82,5,7,'rgba(8,7,7,.94)');
    px(56,89,7,13,'rgba(7,6,6,.94)');px(60,96,5,8,'rgba(7,6,6,.94)');
    px(21,104,7,6,'rgba(8,7,7,.9)');px(25,108,4,5,'rgba(8,7,7,.9)');
    // Raw wound interiors with dried edges and a few pale exposed-bone pixels.
    px(29,79,2,9,'rgba(91,20,18,.98)');px(33,85,3,3,'rgba(130,34,25,.95)');
    px(58,91,3,8,'rgba(105,23,20,.98)');px(62,99,2,4,'rgba(140,43,29,.92)');
    px(23,105,3,3,'rgba(116,28,23,.94)');px(24,111,2,2,'rgba(183,151,116,.88)');
    if(rnd(2)>.35){px(35,86,2,2,'rgba(207,174,133,.94)');px(36,88,1,3,'rgba(207,174,133,.82)')}
    if(rnd(3)>.45){px(59,96,2,2,'rgba(204,178,140,.92)');px(60,98,1,3,'rgba(204,178,140,.8)')}
    // the dead face itself (sockets, milky eyes, mouth) comes from the full-size head art
    // Rot patches and ragged cloth edges vary by infected, while retaining base face/skin.
    for(let k=0;k<24;k++){const x=19+Math.floor(rnd(k*7)*55),y=65+Math.floor(rnd(k*7+1)*65);px(x,y,1+(k%5===0?2:0),1+(k%7===0?2:0),k%3?'rgba(9,9,8,.62)':'rgba(103,28,22,.46)')}
    px(17,92,4,5,'rgba(5,5,5,.9)');px(68,95,5,7,'rgba(5,5,5,.9)');
    // Additional infected variants: larger missing-cloth areas and exposed rot, keyed per corpse.
    const tearSide=rnd(51)>.5?1:-1,tx=tearSide>0?62:22,ty=72+Math.floor(rnd(52)*18);
    px(tx,ty,7,13,'rgba(5,5,5,.98)');px(tx+tearSide,ty+3,4,7,'rgba(82,24,19,.98)');
    px(tx+2,ty+4,2,3,'rgba(133,45,31,.94)');px(tx+3,ty+8,2,2,'rgba(184,150,112,.82)');
    // Rot-darkened exposed forearm and a collapsed, ragged coat edge.
    const ax=tearSide>0?70:17;px(ax,100,4,11,'rgba(20,27,23,.96)');
    px(ax+1,102,2,5,'rgba(91,35,28,.92)');px(ax+2,104,1,3,'rgba(151,103,77,.84)');
    for(let k=0;k<5;k++){const ex=20+k*12+(rnd(60+k)*3|0);px(ex,129+(k%2),3,4,'rgba(5,5,5,.94)');px(ex+1,129+(k%2),1,2,'rgba(75,22,18,.9)')}
  }else{
    // Survivor rebuild: broad, readable repairs and hard-worn fabric, not random brown speckle.
    // Every mark is baked into the sprite and keyed to the character seed, so it stays coherent
    // through all four directions and every animation frame.
    const variant=(seed0>>>3)%4,cloth=['rgba(39,35,29,.96)','rgba(75,65,48,.96)','rgba(48,55,51,.96)','rgba(68,48,43,.96)'][variant];
    const thread=['rgba(151,132,96,.95)','rgba(128,126,105,.95)','rgba(145,139,119,.95)','rgba(139,104,83,.95)'][variant];
    const dark='rgba(12,11,10,.96)',fade='rgba(154,142,113,.42)';
    // Large mended panel: a recognizable hand-sewn patch with a dark turned edge and visible stitches.
    const patchX=variant===0?25:variant===1?54:variant===2?31:57,patchY=variant===2?99:variant===3?83:91;
    px(patchX,patchY,12,11,dark);px(patchX+1,patchY+1,10,9,cloth);
    for(let x=patchX+2;x<patchX+10;x+=2){px(x,patchY,1,1,thread);px(x,patchY+10,1,1,thread)}
    for(let y=patchY+2;y<patchY+9;y+=2){px(patchX,y,1,1,thread);px(patchX+11,y,1,1,thread)}
    // Reinforced elbows and knees: patches sit on the garment, with a short seam at each edge.
    for(const [x,y,w,h] of [[18,91,7,8],[67,94,7,7],[25,119,10,7],[55,121,9,6]]){
      px(x,y,w,h,dark);px(x+1,y+1,w-2,h-2,cloth);
      for(let k=1;k<w-1;k+=3){px(x+k,y,1,1,thread);px(x+k,y+h-1,1,1,thread)}
    }
    // Worn hems and cuff edges: faded cloth above a dark frayed edge, with occasional missing bites.
    for(let x=18;x<75;x+=5){const y=132+Math.floor(rnd(x)*3);px(x,y,3,1,fade);if(rnd(x+9)>.62)px(x+2,y+1,1,2,dark)}
    for(const x of [18,19,70,71]){px(x,79,2,5,fade);px(x,84,1,2,dark)}
    // One distinctive shoulder repair or strap, rather than giving every survivor identical gear.
    if(variant===0||variant===2){px(24,66,3,17,dark);px(25,67,1,15,thread);px(26,67,1,15,cloth)}
    else{px(63,66,4,13,dark);px(64,67,2,11,cloth);px(64,69,2,1,thread);px(64,76,2,1,thread)}
    // Cloth tears expose a dark underlayer; no bright splatter or decorative noise.
    if(rnd(41)>.35){px(39,106,2,5,dark);px(40,108,2,2,fade)}
    if(rnd(42)>.55){px(48,116,3,2,dark);px(49,117,1,2,thread)}
    // Dust-darkened boots and trouser cuffs, applied as broad lower-edge wear.
    px(27,135,13,3,'rgba(18,15,12,.62)');px(52,135,13,3,'rgba(18,15,12,.62)');
  }
  art.restore();
  art.restore();return c}
return{make};
})();

// sprites are built on demand; spread the work so a crowd of new faces never stalls a frame
let sprBudget=0,drawErrSeen=0;const sprFallback=new Map();
const SIL=new WeakMap();function silOf(c,col){let m=SIL.get(c);if(!m){m={};SIL.set(c,m)}if(!m[col]){const s=document.createElement('canvas');s.width=c.width;s.height=c.height;const g=s.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-in';g.fillStyle=col;g.fillRect(0,0,s.width,s.height);m[col]=s}return m[col]}
function clearPlayerSprites(){for(const k of [...spriteCache.keys()])if(k.startsWith('p|'))spriteCache.delete(k);for(const k of [...sprFallback.keys()])if(k.startsWith('p|'))sprFallback.delete(k)}
function outlinedSprite(key,L,d,f,ZX,st){let c=spriteCache.get(key);if(c)return c;
  if(!ZX&&key.charCodeAt(0)===112&&renderMode.player==='png'){const pk=key+'|png';const pc=spriteCache.get(pk);if(pc)return pc;const ps=pngSprite(d,f,st);if(ps){spriteCache.set(pk,ps);return ps}}const pre=key.slice(0,key.indexOf('|',key.indexOf('|')+1));
  const fb=sprFallback.get(pre);if(fb&&performance.now()>sprBudget&&key.charCodeAt(0)!==112)return fb;if(spriteCache.size>4000){const ks=spriteCache.keys();for(let i=0;i<1500;i++){const k=ks.next().value;if(k==null)break;spriteCache.delete(k)}if(sprFallback.size>700)sprFallback.clear()}
  c=HY.make(L,d,f,ZX,st||{});spriteCache.set(key,c);sprFallback.set(pre,c);return c}
const FR=()=>{},ER=()=>{};
let FSH=null;
function fshadow(x,y){if(!FSH){FSH=document.createElement('canvas');FSH.width=FSH.height=64;const s=FSH.getContext('2d'),g=s.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(0,0,0,.5)');g.addColorStop(.5,'rgba(0,0,0,.3)');g.addColorStop(1,'rgba(0,0,0,0)');s.fillStyle=g;s.fillRect(0,0,64,64)}
  lc.drawImage(FSH,x-34,y-16,68,32)}
function fWeapon(x,y,d,a,len,col,thick,grip){const hx=d===1?x-2:d===2?x+2:x+10,hy=y-22;pline(hx,hy+1,a,len,'#0b0908');pline(hx+1,hy,a,len,'#0b0908');pline(hx,hy-1,a,len,'#0b0908');pline(hx,hy,a,len,col);if(thick)pline(hx,hy-1,a,len-3,thick);if(grip){rect(hx-2,hy-2,5,5,'#0b0908');rect(hx-1,hy-1,3,3,grip)}}
const walkF=e=>e.moving?[1,0,2,0][Math.floor(e.walk/14)%4]:0;
const bodyF=(e,k)=>e.moving&&e.running?30+Math.floor(e.walk/14)%6:e.moving?20+Math.floor(e.walk/7)%8:10+Math.floor(now/.45+(k||0))%4; // living people on the full-size body: the 8-step walk, or breathing while they stand
function drawZombie(z){const [x,y]=scr(z.x,z.y),d=dir4(z.dir),f=z.moving?20+Math.floor(z.walk/9)%8:10+Math.floor(now/.7+z.id*.37)%4,ZL=zLook(z),atkOn=z.atk>0&&z.atk0>0,ak=z.atkK||'swipe',acfg=atkOn?(z.atkD||infAtkDef(z,ak)):null,atk=atkOn,reach=z.state==='chase'||atkOn;
  if(z.hideUntil>now)return;
  if(z.dormant||z.downT>0){const spc=outlinedSprite(`z${z.id}|0|10|0|0|v${z.v}|L`,ZL,0,10,z.zx,{limp:true});const u=z.dormant?(z.riseT?z.riseT/.7:1):Math.min(1,z.downT/.35),j=z.riseT?R(-1,1):0;
    lc.save();lc.translate(x+j,y-6+(1-u)*-20);lc.rotate(z.lieA*u);lc.drawImage(spc,-23,-36,46,72);lc.restore();return}
  fshadow(x,y);const wl=z.weapon?(z.weapon==='machete'?24:22):0,wc=z.weapon==='machete'?'#a8a8a6':'#5c5e60';
  let wa=z.dir+.6;
  if(atkOn){const u=clamp(1-z.atk/z.atk0,0,1);wa=z.dir+(ak==='heavy'?-1.35+u*.3:ak==='armed_pipe'?-1.25+u*.25:ak==='armed_machete'?-1.0+u*.2:ak==='lunge'?-.8:ak==='grab'?-.35:-1.1)}
  else if(z.recT>0)wa=z.dir+1.0;
  if(z.crawler){const spr=outlinedSprite(`z${z.id}|0|10|1|0|v${z.v}|Z`,ZL,0,10,z.zx,{hold:'Z'});lc.save();lc.translate(x,y-2);lc.rotate(z.dir+Math.PI/2);lc.drawImage(spr,0,0,92,96,-23,-40,46,48);lc.restore();return}
  const zh=z.weapon?'1':'',rxOn=z.stun>0&&(z.rx==='stagger'||z.rx==='knockback');
  let rxTilt=0,rxOx=0,rxOy=0;
  if(rxOn){const u=z.rxDur>0?clamp(z.stun/z.rxDur,0,1):1,fa=Number.isFinite(z.flinchA)?z.flinchA:z.dir;
    if(z.rx==='stagger'){rxTilt=(Math.cos(fa)*.3+Math.sin(now*18+z.id)*.12)*u;rxOx=Math.cos(fa)*6*u;rxOy=Math.sin(fa)*3*u+2*u}
    else{rxTilt=Math.cos(fa)*.42*u;rxOx=Math.cos(fa)*9*u;rxOy=Math.sin(fa)*5*u+3*u}}
  else if(z.snapT>now&&Number.isFinite(z.flinchA)){const u=clamp((z.snapT-now)/.22,0,1),e=u*u;rxTilt=Math.cos(z.flinchA)*.22*e;rxOx=Math.cos(z.flinchA)*5*e;rxOy=Math.sin(z.flinchA)*3*e}
  let poseTilt=0;
  if(atkOn&&acfg){
    const u=clamp(1-z.atk/z.atk0,0,1),wind=Math.sin(u*Math.PI*.5),cd=Math.cos(z.dir),sd=Math.sin(z.dir),trem=u>.62&&u<.9?Math.sin(now*55+z.id)*.9:0;
    if(ak==='heavy'||ak==='armed_pipe'||ak==='armed_machete'){poseTilt=-cd*.32*wind;rxOx-=cd*8*wind+trem;rxOy+=-sd*4*wind+3*wind}
    else if(ak==='grab'){poseTilt=cd*.12*wind;rxOx+=cd*5*wind+trem;rxOy+=sd*3*wind+4*wind}
    else if(ak==='lunge'){poseTilt=-cd*.2*wind;rxOx-=cd*7*wind+trem;rxOy+=-sd*4*wind+5*wind}
    else{poseTilt=-cd*.22*wind;rxOx-=cd*6*wind+trem;rxOy+=-sd*3*wind+2*wind}
  }else if(z.recT>0){
    const ru=z.recDur>0?clamp(z.recT/z.recDur,0,1):1;
    rxOx+=Math.cos(z.dir)*5*ru;rxOy+=Math.sin(z.dir)*3*ru+3*ru;poseTilt+=Math.cos(z.dir)*.16*ru;
  }
  if(z.moving&&!atkOn&&!rxOn){const c=z.walk/9/8*Math.PI*2,sd=Math.sin(c),fx=Math.cos(z.dir);   // the shamble: a forward lean, a sway, and a dip on the dragged step
    poseTilt+=fx*.07+sd*.045;rxOx+=sd*1.2;rxOy+=Math.max(0,Math.sin(c+.6))*1.4}
  const tilt=rxTilt+poseTilt,bx=x+rxOx,by=y+rxOy,sc=z.sc||1,tr=tilt||sc!==1,TR=()=>{lc.translate(x,y);if(tilt)lc.rotate(tilt);if(sc!==1)lc.scale(sc,sc);lc.translate(-x,-y)};
  if(tr){lc.save();TR()}
  const posed=!z.weapon&&reach,hk=z.weapon?zh:posed?'Z':'',limp=!z.weapon&&!reach,sprite=()=>{const spc=outlinedSprite(`z${z.id}|${d}|${f}|${hk}|${limp?1:0}|v${z.v}`,ZL,d,f,z.zx,{hold:hk,limp});litDraw(spc,bx-23,by-69,46,72,z.x,z.y);z._silL=[spc,bx-23,by-69];z._sil=[spc,x+(bx-23-x)*sc,y+(by-69-y)*sc,now,z.y,46*sc,72*sc]};   // _sil in screen space (for the memory snapshot), _silL inside the transform
  if(posed)zombieArms(bx,by,d,z,ZL,sprite,[z.x,z.y]);else drawHolding(bx,by,d,wa,z.weapon,ZL,z.zx.skin,sprite,{one:true,lw:[z.x,z.y,false]});
  if(tr)lc.restore();
  if(z.flashT>now&&z._sil){const S=z._sil;lc.save();if(tr)TR();lc.globalAlpha=.8;const L2=z._silL||S;lc.drawImage(silOf(L2[0],'#f4ecdc'),L2[1],L2[2],46,72);lc.restore()}
}
// ---------- the dead fall: they buckle, tip away from the blow and lie where they dropped. The last 40 stay as the full sprite;
// the painted corpse is put on the ground under each one as it lands, so older ones (and saved games) still show a body ----------
const ZFALL=[],FALL_CFG={dur:.6,keep:40};
function zFall(z,a){if(z.decap||z.crawler){paintCorpse(z);return}const s=a!=null&&Number.isFinite(a)?(Math.cos(a)>=0?1:-1):(Math.random()<.5?1:-1);
  ZFALL.push({z,s,t0:now,d:dir4(z.dir),done:false});while(ZFALL.length>FALL_CFG.keep){const o=ZFALL.shift();if(!o.done&&!o.npc)layCorpse(o)}}
function npcFall(n,a){const c=bodyFall(n,a,`n${n.id}`,n.look,null);c.npc=true;c.z=n;ZFALL.push(c);while(ZFALL.length>FALL_CFG.keep){const o=ZFALL.shift();if(!o.done&&!o.npc)layCorpse(o)}return c}
const layCorpse=c=>paintCorpse({...c.z,x:c.z.x+c.s*34*(c.z.sc||1)});   // the painted body goes under the middle of the fallen sprite
function fallsTick(){for(let i=ZFALL.length-1;i>=0;i--){const c=ZFALL[i];if(!c.done&&now-c.t0>=FALL_CFG.dur){if(c.npc){if(c.drop){ZFALL.splice(i,1);continue}}else layCorpse(c);c.done=true}}}
// the player and the living go down the same way the dead do (no corpse paint: the player gets up again, the living leave a body or rise)
function bodyFall(e,a,key,look,ZX){const s=a!=null&&Number.isFinite(a)?(Math.cos(a)>=0?1:-1):(Math.random()<.5?1:-1);return{e,s,t0:now,d:dir4(e===P?P.aim:(e.aim??e.dir??0)),key,look,ZX}}
function drawBodyFall(c){const e=c.e,[x,y]=scr(e.x,e.y),u=clamp((now-c.t0)/FALL_CFG.dur,0,1),k=Math.min(1,u/.22),ee=u<.22?0:((u-.22)/.78)**2,th=c.s*Math.PI/2*ee;
  const spr=outlinedSprite(`${c.key}|${c.d}|10|F`,c.look,c.d,10,c.ZX||null,{hold:'',idle:true});
  lc.save();lc.translate(x,y+3*k*(1-ee));lc.rotate(th);litDraw(spr,-23,-69,46,72,e.x,e.y,e===P);lc.restore()}
function drawFall(c){if(c.npc){drawBodyFall(c);return}const z=c.z,[x,y]=scr(z.x,z.y),u=clamp((now-c.t0)/FALL_CFG.dur,0,1),k=Math.min(1,u/.22),e=u<.22?0:((u-.22)/.78)**2,th=c.s*Math.PI/2*e,sc=z.sc||1;
  const spr=outlinedSprite(`z${z.id}|${c.d}|10||1|v${z.v}`,zLook(z),c.d,10,z.zx,{hold:'',limp:true});
  lc.save();lc.translate(x,y+3*k*(1-e));/* the feet stay where they were; the knees give first */lc.rotate(th);if(sc!==1)lc.scale(sc,sc);litDraw(spr,-23,-69,46,72,z.x,z.y);lc.restore()}
function zEyes(z,x,y){const d=dir4(z.dir);if(d===3)return;const oneEye=((z.zx.seed|0)>>>0)%3===1; // matches the full-size dead head: variant 1 has lost its right eye
  if(d===0){rect(x-3.25,y-53,.5,.5,'#ff4a2a');if(!oneEye)rect(x+2.75,y-53,.5,.5,'#ff4a2a')}else rect(d===1?x-8:x+7.5,y-53,.5,.5,'#ff4a2a')}
let LOOK={...DEFAULT_LOOK};try{const s=JSON.parse(localStorage.getItem('fw_look_v1')||'null');if(s&&s.top)LOOK={...DEFAULT_LOOK,...s}}catch(e){}
const previewWeapons=()=>[makeMelee(START_MELEE.includes(LOOK.smelee)?LOOK.smelee:'knife')];
const playerLook=()=>{const ws=started?W.filter(w=>w.owned):previewWeapons(),g=(LOOK.gear||[]).filter(x=>x!=='holster'&&x!=='knife');if(ws.some(w=>w.pistol&&w.id!=='eoka'))g.push('holster');if(ws.some(w=>w.slot==='boot'))g.push('knife');return{...LOOK,gear:g,pack:1,lantern:started&&!P.lampOn?2:1}};
function meleePoseProfile(id,weight){
  if(id==='knife')return{body:.95,crouch:.55,reach:1.5,chest:.25,back:.14};
  if(id==='bat')return{body:2.35,crouch:1.25,reach:3.1,chest:.85,back:.30};
  if(id==='sledge')return{body:3.0,crouch:1.85,reach:4.0,chest:1.15,back:.46};
  const t=clamp(((weight||1)-.4)/5.8,0,1);
  return{body:.85+2.15*t,crouch:.4+1.45*t,reach:1.3+2.7*t,chest:.25+.9*t,back:.12+.34*t};
}
// Render-only body/arm pose. It never changes P.x/P.y or any combat timing.
// ---- overhead swing for the heavy weapons (sledge, axes, pick): only how it looks; timing and reach are the attack's own.
// Wind-up raises the head of the weapon up and back over the shoulder, the strike brings it down to where he aims, recovery lifts it back.
function overheadSwing(w){
  if(!w||w.type!=='melee'||!(P.atk&&P.atk.weaponId===w.id))return null;
  const def=meleeDef(w);if(!def||(def.weight||0)<4||holdOf(w.id)!=='2')return null;
  const at=P.atk,aim=at.aim,ca=Math.cos(aim),sa=Math.sin(aim),side=ca>=0?1:-1,vert=Math.abs(ca)<.4;
  const raised=vert?(sa>0?-Math.PI/2:Math.PI/2):-Math.PI/2-side*.55;                  // up and a little behind him (facing away: down his back)
  const wrap=v=>{while(v>Math.PI)v-=2*Math.PI;while(v<-Math.PI)v+=2*Math.PI;return v};
  let span=wrap(aim-raised);if(Math.abs(span)>Math.PI-.35)span=Math.abs(span)*(Math.cos(raised+span/2)>=0?1:-1); // straight over the top: come round the weapon side
  const dur=Math.max(.0001,at.durs[at.stage]||.0001),u=clamp(at.t/dur,0,1),e=1-(1-u)*(1-u),sm=u*u*(3-2*u);
  const restH=[ca*8,sa*5.6],upH=[-ca*2,-16],hitH=[ca*9,sa*6+3],mixP=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
  let ang,oh;
  if(at.stage===0){ang=aim-span*e;oh=mixP(restH,upH,e)}                                 // raise it along the strike's own path, in reverse (no spin)
  else if(at.stage===1){ang=raised-side*.12*sm;oh=mixP(upH,[upH[0]-ca,upH[1]-1],sm)}     // hold at the top, a touch further back
  else if(at.stage===2){const k=u*u;ang=raised+span*k;oh=mixP(upH,hitH,k)}               // bring it down, fast at the end
  else{ang=aim+wrap(raised-aim)*0+(0);oh=mixP(hitH,restH,sm);ang=aim}                    // recover from low in front
  return{a:ang,oh}}
function playerPose(w,a){
  const out={bx:0,by:0,cx:0,cy:0,hx:0,hy:0};
  if(!w||w.type!=='melee')return out;
  const atk=P.atk&&P.atk.weaponId===w.id?P.atk:null,prof=meleePoseProfile(w.id,atk?atk.weight:meleeDef(w).weight);
  const aim=P.aim,fx=Math.cos(aim),fy=Math.sin(aim);let bx=0,by=0,cx=0,cy=0,hx=0,hy=0;
  const g=clamp(P.guard||0,0,1);
  if(g>0){
    hx+=-fx*3.4*g;hy+=-fy*3.4*g-1.1*g;
    bx+=-fx*1.0*g;by+=.8*g;cx+=-fx*.4*g;
    const bt=clamp(P.blockT||0,0,1);
    if(bt>0){const ha=Number.isFinite(P.blockHitA)?P.blockHitA:aim+Math.PI,ca2=Math.cos(ha),sa2=Math.sin(ha);bx+=ca2*2.1*bt;by+=sa2*1.1*bt+.35*bt;hx+=-ca2*1.1*bt;hy+=-sa2*1.1*bt;cx+=ca2*.8*bt}
  }
  if(atk){
    const dur=Math.max(.0001,atk.durs[atk.stage]||.0001),u=clamp(atk.t/dur,0,1),sm=u*u*(3-2*u),eo=1-(1-u)*(1-u);
    let s=0,eff=0;
    if(atk.stage===0){s=-eo;eff=eo}
    else if(atk.stage===1){s=-1+1.55*sm;eff=1}
    else if(atk.stage===2){s=.55+.25*eo;eff=1}
    else if(atk.stage===3){s=.8+.2*eo;eff=1}
    else{if(u<.5){const v=u/.5;s=1+(-prof.back-1)*(v*v*(3-2*v))}else{const v=(u-.5)/.5;s=-prof.back*(1-v*v*(3-2*v))}eff=1-sm}
    const ca=Math.cos(a),sa=Math.sin(a);
    bx+=fx*prof.body*s;
    by+=fy*prof.body*.55*s+prof.crouch*(.35*Math.abs(s)+.65*eff);
    cx+=fx*prof.chest*s*.75;
    cy+=fy*prof.chest*s*.35+prof.crouch*eff*.35;
    hx+=ca*prof.reach*s+fx*prof.chest*s*.35;
    hy+=sa*prof.reach*s+fy*prof.chest*s*.25;
  }
  out.bx=Math.round(bx);out.by=Math.round(by);out.cx=cx;out.cy=cy;out.hx=hx;out.hy=hy;return out;
}
function drawPlayer(){const [px0,py0]=scr(P.x,P.y);if(P.dead){if(P.fall)drawBodyFall(P.fall);return}P._cr=(P._cr||0)+((P.crouch?1:0)-(P._cr||0))*.25;if(P._cr>.02){lc.save();lc.translate(px0,py0);lc.scale(1+.06*P._cr,1-.2*P._cr);lc.translate(-px0,-py0)}
  const kd=P.downAt&&now<P.downT+KD_CFG.rise?(now<P.downAt+.15?(now-P.downAt)/.15:now<P.downT?1:1-(now-P.downT)/KD_CFG.rise):0,kds=Number.isFinite(P.hitA)&&Math.cos(P.hitA)<0?-1:1;   // knocked down: tip over fast, lie a moment, get back up
  const d=dir4(P.aim),hit=P.hurt>0&&Number.isFinite(P.hitA)?Math.min(1,P.hurt/.35):0,lean=P.running&&P.moving&&(d===1||d===2)?(d===2?.07:-.07):0,
    tilt=kd?kds*1.25*kd*kd*(3-2*kd):lean+(hit?Math.cos(P.hitA)*(P.stag>now?.26:.15)*hit:0),ox=hit?Math.cos(P.hitA)*3*hit:0,oy=hit?Math.sin(P.hitA)*1.5*hit:0;   // hit: the upper body is thrown the way the blow pushed, then comes back
  if(tilt||ox||oy){lc.save();lc.translate(px0+ox,py0+oy);lc.rotate(tilt);lc.translate(-px0,-py0)}drawPlayerBody();if(tilt||ox||oy)lc.restore();if(P._cr>.02)lc.restore()}
function drawPlayerBody(){const [x,y]=scr(P.x,P.y),w=curW(),d=dir4(P.aim),hurt=P.hurt>0;const swingSt=P.atk&&P.atk.weaponId===w.id?P.atk.stage:-1,f=swingSt>=1&&swingSt<=2?20:swingSt>=0?10:bodyF(P,0); // swinging: feet set in a stride for the strike, square for the wind-up and recovery
  fshadow(x,y);let len,col,thick=0,grip,a=P.aim;
  if(w.type==='gun'){len=w.id==='shot'?30:20;col='#2a2622';thick=w.id==='shot'?'#4a4038':'#3a3632';grip='#5a3a22'}else{len=w.id==='machete'?27:26;col=w.id==='machete'?'#b8b8b4':'#6d5f52';thick=w.id==='machete'?'#d8d8d4':0;grip='#3a2a1c';a=playerWeaponAngle(w)}
  const OH=w.type==='melee'?overheadSwing(w):null;if(OH)a=OH.a;const EH=handsEmpty(),pose=EH?{bx:0,by:0}:playerPose(w,a);if(OH)pose.oh=OH.oh;const SL=stowedList(),hid=EH?'':w.type==='bow'?'bow':w.id,hold=holdOf(hid),PL=playerLook();drawStowed(x,y,d,false,SL);
  drawHolding(x,y,d,a,hid,PL,skinOf(PL),()=>{const spc=outlinedSprite(`p|${d}|${f}|${hurt?1:0}|${hold}|${pose.bx},${pose.by}`,PL,d,f,null,{hurt,hold,idle:!P.moving,pose:{bx:pose.bx,by:pose.by}});litDraw(spc,x-23,y-69,46,72,P.x,P.y,true);P._sil=[spc,x-23,y-69,now,P.y];drawStowed(x,y,d,true,SL);
    const lx=d===3?x+9:d===0?x-9:d===1?x+7:x-8;if(P.lampOn)rect(lx,y-22,1,2,`rgb(255,${180+Math.random()*60|0},${70+Math.random()*40|0})`)},{draw:P.draw,nocked:P.arrows>0,pose,lw:[P.x,P.y,true]});
  if(w.type==='melee'&&P.blockT>0&&(P.guard||0)>0){const gx=x+pose.bx+Math.cos(P.aim)*13,gy=y+pose.by-30+Math.sin(P.aim)*9,bt=clamp(P.blockT,0,1);lc.save();lc.globalAlpha=Math.min(1,bt*1.6);lc.strokeStyle='#efe4c4';lc.lineWidth=1.2;for(let k=0;k<4;k++){const aa=P.aim+Math.PI+(k-1.5)*.55,r0=7+(1-bt)*4,r1=r0+4+bt*3;lc.beginPath();lc.moveTo(gx+Math.cos(aa)*r0,gy+Math.sin(aa)*r0);lc.lineTo(gx+Math.cos(aa)*r1,gy+Math.sin(aa)*r1);lc.stroke()}lc.restore()}
  if(P.swing>0){const r=w.range+4;for(let k=-7;k<=7;k++){const aa=P.aim+k*w.arc/15;rect(Math.round(x+Math.cos(aa)*r),Math.round(y-30+Math.sin(aa)*r),2,1,'rgba(230,220,200,.45)')}}if(P.atk&&P.atk.weaponId===w.id){const at=P.atk,al=at.stage===2?.6:at.stage===1||at.stage===3?.32:0;if(al>0){const r2=at.reach+4;for(let k=-7;k<=7;k++){const aa=at.aim+k*at.arc/15;rect(Math.round(x+Math.cos(aa)*r2),Math.round(y-30+Math.sin(aa)*r2),2,1,`rgba(230,220,200,${al})`)}}}}
const GUARD_LOOK={sex:'m',skin:2,hair:'short',hairC:'#2a2420',facial:'beard',head:'helmet',headC:'#5a5e60',top:'jacket',topC:'#3d4650',shirtC:'#5a5a50',bottom:'pants',bottomC:'#2a2c30',boots:'#161412',scarf:null,plates:1,seed:777,build:'sturdy',eyes:'#4a3a2a',marks:['scar']};
function drawNPC(n){const [x,y]=scr(n.x,n.y);if(x<-50||x>LW+50||y<-30||y>LH+100)return;const d=dir4(n.aim);const f=bodyF(n,n.id*.37);fshadow(x,y);
  const hu=Number.isFinite(n.hitA)?clamp(1-(now-(n.hurtT||-9))/.32,0,1):0,ht=hu?Math.cos(n.hitA)*.15*hu:0,lean=n.running&&n.moving&&(d===1||d===2)?(d===2?.07:-.07):0,tl=ht+lean;if(tl||hu){lc.save();lc.translate(x+(hu?Math.cos(n.hitA)*3*hu:0),y);lc.rotate(tl);lc.translate(-x,-y)}
  const ng=n.role&&!showsArms(n)?null:n.gun,h=holdOf(ng),sw=n.swingT&&now-n.swingT<NPC_FIGHT.swing?(now-n.swingT)/NPC_FIGHT.swing:-1,arc=(MELEE[n.gun]&&MELEE[n.gun].arc)||1.4,na=sw>=0?n.swingA-arc*.6+arc*1.2*(sw<.35?0:Math.min(1,(sw-.35)/.4)**.7)-(sw<.35?.5*sw/.35:0):n.aim;   // a swing: draw back, then cut across
  drawHolding(x,y,d,na,ng,n.look,skinOf(n.look),()=>{litDraw(outlinedSprite(`n${n.id}|${d}|${f}|${h}`,n.look,d,f,null,{hold:h}),x-23,y-69,46,72,n.x,n.y)},{lw:[n.x,n.y,false]});
  if(tl||hu)lc.restore();if(n.hurtT>now-.12){lc.save();lc.globalAlpha=.6;rect(x-10,y-60,20,50,'rgba(220,60,40,.35)');lc.restore()}if(n.hp<n.maxHp){rect(x-14,y-78,28,3,'#120e0c');rect(x-14,y-78,Math.max(1,28*n.hp/n.maxHp|0),3,'#b0a68f')}}
function drawGuard(g){const [x,y]=scr(g.x,g.y),d=dir4(g.aim),b=Math.floor(now/1.1+g.x)%2?3:0;fshadow(x,y);drawHolding(x,y,d,g.aim,'rifle',GUARD_LOOK,skinOf(GUARD_LOOK),()=>litDraw(outlinedSprite(`g|${d}|${b}|2`,GUARD_LOOK,d,b,null,{hold:'2'}),x-23,y-69,46,72,g.x,g.y))}

