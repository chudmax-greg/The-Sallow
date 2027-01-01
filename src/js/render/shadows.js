// ---------- cast shadows ----------
// Everything that stands up throws a real shadow: buildings, trees, poles, fences, cars, the living and the dead.
// By day the sun sets the angle: short at noon, long and leaning at dawn and dusk, faint under cloud.
// By night your lantern does: shadows point away from you, and move when you do.
// A zombie hidden by a wall or a corner still throws its shadow (one behind your back doesn't, so there's never a bodiless shadow in plain view). If you see a shadow, something is really there.
// sun: how black outdoor shade is; occ: how dark places you can't see into are; room: gloom away from windows; toe: how far dark colors sink; vig: edges of the view
const SHADES={Off:{sun:0,occ:.5,room:0,toe:0,vig:0},Darker:{sun:.45,occ:.62,room:.07,toe:.25,vig:.1},Deep:{sun:.64,occ:.78,room:.16,toe:.5,vig:.25},Black:{sun:.8,occ:.92,room:.26,toe:.8,vig:.4}};
let shadeName='Deep';const SHADE={...SHADES.Deep};
function setShade(n){shadeName=n;Object.assign(SHADE,SHADES[n])}
const SH_THINGS=.75;   // people and weeds in the shade go this much of the way dark, so you can still just make them out
const SHC=document.createElement('canvas'),sg=SHC.getContext('2d');let shCam=[0,0],shAny=null,shK=0;
// lay a standing picture down on the ground: sx, sy = how far the shadow runs for every pixel of height
function layDown(im,x,y,w,h,fy,sx,sy){sg.setTransform(1,0,-sx,-sy,sx*fy,fy*(1+sy));sg.drawImage(im,x,y,w,h);sg.setTransform(1,0,0,1,0,0)}
function shBox(x0,x1,yb,yf,h,sx,sy){const a=h*sx,b=h*sy,[N,F]=a>0?[x0,x1]:[x1,x0];   // N: the corner away from the lean, F: the corner it leans past
  sg.beginPath();sg.moveTo(N,yf);sg.lineTo(N+a,yf+b);sg.lineTo(F+a,yf+b);sg.lineTo(F+a,yb+b);sg.lineTo(F,yb);sg.lineTo(F,yf);sg.closePath();sg.fill()}
function sunLean(){const t=clamp((clock-13)/6.5,-1,1);return [.22+1.25*t,.36+.12*Math.abs(t)]}
// how strong sunlight is right now, 0 to 1: this is the light, not the Shadows setting
const sunK=()=>daylight()*(1-.65*clamp(WX.dark*1.8,0,1));
// how deep in shade a spot outdoors is, 0 (open) to 1 (behind a building). Stealth reads this, so shade really hides you
function shadeAt(x,y){if(daylight()<.12)return 0;const [SX,SY]=sunLean();let s=0;
  nearBld(x-900,y-1100,x+400,y+200,b=>{if(s===1||b.upper)return;const h=96+(b.up||0),sx=SX*.8,sy=SY*1.15,x0=b.x*TS,x1=x0+b.w*TS,yb=b.y*TS,yf=yb+b.h*TS+(b.porchOut||0);
    // walk back toward the sun: does the line from here pass through the building before it clears the roof?
    for(let k=6;k<=h;k+=10){const X=x-k*sx,Y=y-k*sy;if(X>x0&&X<x1&&Y>yb&&Y<yf){s=1;return}}});if(s===1)return 1;
  const tx=x/TS|0,ty=y/TS|0;for(let j=-5;j<=1;j++)for(let i=-9;i<=9;i++){const X=tx+i,Y=ty+j;if(X<0||Y<0||X>=MW||Y>=MH)continue;const k=idx(X,Y),t=map[k];
    if(t===T.TREE){const fx=X*TS+16,fy=Y*TS+27,h=(y-fy)/SY,lat=x-fx-h*SX,v=(shade[k]*TREES.length)|0;if(h>50&&h<190&&Math.abs(lat)<(v>6&&v<11?46:34))s=Math.max(s,v>6&&v<11?.65:.35)}
    else if(t===T.PAL){const h=(y-(Y*TS+30))/SY,lat=x-X*TS-h*SX;if(h>0&&h<70&&lat>-4&&lat<TS+4)s=1}}
  return s}
const shOf=z=>{const s=z._snap;if(s){shAny=s;return s}return shAny};
// build this frame's shadows, then lay them on the ground before anything standing is drawn
function castShadows(cx,cy,pB){shK=0;if(P.lvl||CHEAT.bright||!SHADE.sun)return;const DL=daylight(),day=DL>.12,lamp=!day&&P.lampOn&&!P.dead;if(!day&&!lamp)return;
  if(SHC.width!==LW||SHC.height!==LH){SHC.width=LW;SHC.height=LH}sg.setTransform(1,0,0,1,0,0);sg.globalAlpha=1;sg.imageSmoothingEnabled=false;sg.clearRect(0,0,LW,LH);sg.fillStyle='#000';sg.strokeStyle='#000';
  const [lx0,ly0]=scr(P.x,P.y),LR=230,[SX,SY]=sunLean(),old=shCam;shCam=[cx,cy];
  // which way, and how strongly, a thing standing at (x, y) on screen throws its shadow
  const lean=(x,y)=>{if(day)return [SX,SY,1];const dx=x-lx0,dy=y-ly0,d=Math.hypot(dx,dy);if(d<10||d>LR)return null;const k=Math.min(2.4,d/46)/d;let a=dx*k,b=dy*k;if(Math.abs(b)<.16)b=b<0?-.16:.16;return [a,b,1-d/LR]};
  const put=(im,x,y,w,h,fx,fy)=>{const l=lean(fx,fy);if(!l)return;sg.globalAlpha=l[2];layDown(im,x,y,w,h,fy,l[0],l[1]);sg.globalAlpha=1};
  const x0=Math.max(0,(cx/TS|0)-9),x1=Math.min(MW-1,((cx+LW)/TS|0)+9),y0=Math.max(0,(cy/TS|0)-5),y1=Math.min(MH-1,((cy+LH)/TS|0)+3);
  if(day)nearBld(cx-900,cy-1100,cx+LW+400,cy+LH+200,b=>{if(b.upper)return;const [bx,by]=scr(b.x*TS,b.y*TS),h=96+(b.up||0);shBox(bx,bx+b.w*TS,by,by+b.h*TS+(b.porchOut||0)-2,h,SX*.8,SY*1.15)});
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const i=idx(x,y),t=map[i];
    if(t===T.TREE){const [px,py]=scr(x*TS,y*TS),tr=treeOf(i);put(tr,px+16-tr.width,py+31-tr.height*2,tr.width*2,tr.height*2,px+16,py+27)}
    else if(t===T.FENCE&&day){const [px,py]=scr(x*TS,y*TS),r=tAt(x+1,y)===T.FENCE,d=tAt(x,y+1)===T.FENCE,fy=py+28;sg.lineWidth=3;sg.beginPath();sg.moveTo(px+16,fy);sg.lineTo(px+16+30*SX,fy+30*SY);
      for(const h of [12,24]){const a=px+16+h*SX,b=fy+h*SY;if(r){sg.moveTo(a,b);sg.lineTo(a+TS,b)}if(d){sg.moveTo(a,b);sg.lineTo(a,b+TS)}}sg.stroke()}
    else if(t===T.PAL&&day&&tAt(x,y+1)!==T.PAL){const [px,py]=scr(x*TS,y*TS);shBox(px,px+TS,py,py+TS-2,70,SX,SY)}}
  if(day)for(let gb=x0>>5;gb<=x1>>5;gb++)for(let r=y0;r<=y1;r++)for(const b of grassBlock(gb,r>>5).b[r&31]){const [x,y]=scr(b.x,b.y);put(BUSHES[b.v],x-21,y-28,42,32,x,y)}
  for(const p of poles)if(p.x>cx-260&&p.x<cx+LW+260&&p.y>cy-140&&p.y<cy+LH+60){const [x,y]=scr(p.x,p.y);put(W2.POLE,x-20,y-152,40,156,x,y)}
  for(const m of mills)if(m.x>cx-420&&m.x<cx+LW+420&&m.y>cy-200&&m.y<cy+LH+80){const [x,y]=scr(m.x,m.y);put(W2.MILLS[Math.floor(now*3+m.ph)%4],x-48,y-236,96,240,x,y)}
  nearCars(cx-300,cy-300,cx+LW+300,cy+LH+200,c=>{if(!day)return;const [x,y]=scr(c.tx*TS,(c.ty+(c.h?1:3))*TS+TS),s=W2.CARS2[(c.v+c.tx)%5][c.h?0:1];shBox(x+4,x+s.lw*2-16,y-(c.h?26:90),y-2,34,SX,SY)});
  nearWild(cx-300,cy-120,cx+LW+300,cy+LH+120,s=>{const [im,x,y]=clutterAt(s);put(im,x,y,im.width,im.height,x+im.width/2,y+im.height-3)});
  nearClutter(cx-400,cy-120,cx+LW+300,cy+LH+120,s=>{if(s.flat)return;const [im,x,y]=clutterAt(s);put(im,x,y,im.width,im.height,x+im.width/2,y+im.height-3)});
  const who=(im,X,Y,w,h,x,y)=>{if(im&&w)put(im,X,Y,w,h,x,y)};
  if(day&&!P.dead&&P._sil&&!(pB>=0)){const s=P._sil,[x,y]=scr(P.x,P.y);who(s[0],s[1]+old[0]-cx,s[2]+old[1]-cy,s[5]||46,s[6]||72,x,y)}
  for(const z of Z){if(z.x<cx-180||z.x>cx+LW+180||z.y<cy-120||z.y>cy+LH+60)continue;const bi=bIdx[idx(z.x/TS|0,z.y/TS|0)];if(bi>=0&&!(lamp&&bi===pB))continue;if(z._live===false&&seesClear(z.x,z.y))continue;const s=shOf(z);if(!s)continue;const [x,y]=scr(z.x,z.y);who(s.img,x+s.dx,y+s.dy,s.w,s.h,x,y)}
  for(const n of [...G,...OUTLAWS]){if(n.dead||n.x<cx-100||n.x>cx+LW+100||n.y<cy-60||n.y>cy+LH+60||bIdx[idx(n.x/TS|0,n.y/TS|0)]>=0)continue;const s=P._sil;if(!s)continue;const [x,y]=scr(n.x,n.y),[u,v]=scr(P.x,P.y);who(s[0],s[1]+old[0]-cx-u+x,s[2]+old[1]-cy-v+y,s[5]||46,s[6]||72,x,y)}
  if(day&&pB>=0){const b=buildings[pB],[bx,by]=scr(b.x*TS,b.y*TS);sg.clearRect(bx,by-4,b.w*TS,b.h*TS+4)}   // no outdoor shade across the floor of the room you're in
  shK=day?SHADE.sun*sunK():Math.min(.85,SHADE.sun*1.1);
  sg.globalCompositeOperation='source-in';sg.fillRect(0,0,LW,LH);sg.globalCompositeOperation='source-over';   // whatever was drawn becomes plain black
  lc.save();lc.globalAlpha=1-(1-shK)/(1-shK*SH_THINGS);lc.drawImage(SHC,0,0);lc.restore()}
// people and weeds standing inside a shadow go dark with it; the fronts of buildings face away from the sun, so they are only dull
function shadeOver(roofs){if(!shK)return;const day=daylight()>.12;lc.save();
  if(day&&roofs.length){lc.beginPath();for(const q of roofs){const [x,y,w,h]=roofBox(q);lc.rect(x,y,w,h)}lc.fillStyle=`rgba(8,6,4,${(shK*.36).toFixed(3)})`;lc.fill()}
  for(const q of roofs){const [x,y,w,h]=roofBox(q);lc.beginPath();lc.rect(-10,-10,LW+20,LH+20);lc.rect(x,y,w,h);lc.clip('evenodd')}
  lc.globalAlpha=shK*SH_THINGS;lc.drawImage(SHC,0,0);lc.restore()}
