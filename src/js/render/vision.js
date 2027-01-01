// ---------- what you can actually see ----------
// A. Walls block sight: anything you have no clear line to is shaded, and the people and dead behind it aren't drawn.
// B. Fear narrows it: as danger climbs, the edges close in, darken and smear (in the shader).
// C. What's behind you goes stale: you see the dead behind you as they were when you last looked, fading,
//    until you turn, they make a sound, they strike, or they're close enough to feel.
const VISION_CFG={shadeDay:.5,shadeNight:.35,front:1.95,aim:1.2,narrow:5,feel:56,memBehind:4,memHidden:2.2,heard:.8};
const OCC_C=document.createElement('canvas'),OCC=OCC_C.getContext('2d');
let VPOLY=null;
function visionFrame(cx,cy){VPOLY=null;frontNow();if(CHEAT.noOcc||P.dead)return;VPOLY=visPoly(P.x,P.y-12,Math.hypot(LW,LH)*.75)}
function seesClear(x,y){if(CHEAT.noOcc||P.dead)return true;const d=Math.hypot(x-P.x,y-P.y);return d<44||los(P.x,P.y-12,x,y-12)}
// looking down a gun you see less to either side. It closes in, and opens again, over about a fifth of a second
let visFront=VISION_CFG.front,visFrontT=0;
function frontNow(){const dt=clamp(now-visFrontT,0,.1);visFrontT=now;const to=P.aiming?VISION_CFG.aim:VISION_CFG.front;visFront+=(to-visFront)*Math.min(1,dt*VISION_CFG.narrow);return visFront}
function inFront(e){if(CHEAT.nostale||P.dead)return true;return Math.abs(angDiff(Math.atan2(e.y-P.y,e.x-P.x),P.aim))<visFront}
// draw a zombie live, as a fading memory, or not at all
function drawZombieV(z){const d=Math.hypot(z.x-P.x,z.y-P.y),clear=seesClear(z.x,z.y),
    sensed=d<VISION_CFG.feel||z.atk>0||z.lunge||z.grabbing||z.flashT>now||now-(z.heardT||-99)<VISION_CFG.heard||LTN.k()>.25;   // lightning shows you what is behind you, too
  z._live=clear&&(inFront(z)||sensed);
  if(z._live){drawZombie(z);if(z._sil&&z._sil[3]===now){const [X,Y]=scr(z.x,z.y);z._snap={img:z._sil[0],dx:z._sil[1]-X,dy:z._sil[2]-Y,w:z._sil[5]||46,h:z._sil[6]||72,wx:z.x,wy:z.y,t:now}}return}
  const s=z._snap;if(!s)return;const age=now-s.t,T=clear?VISION_CFG.memBehind:VISION_CFG.memHidden;if(age>T)return;
  const [X,Y]=scr(s.wx,s.wy);lc.save();lc.globalAlpha=.8*(1-age/T);lc.filter='grayscale(.7) brightness(.55)';lc.drawImage(s.img,X+s.dx,Y+s.dy,s.w,s.h);lc.restore()}
function drawIfSeen(e,f){if(seesClear(e.x,e.y))f()}
// the shade over everything you can't see from where you stand
function drawOcclusion(cx,cy){if(!VPOLY)return;if(OCC_C.width!==LW||OCC_C.height!==LH){OCC_C.width=LW;OCC_C.height=LH}
  const DL=daylight(),a=SHADE.occ*(.7+.3*DL);
  OCC.globalCompositeOperation='source-over';OCC.clearRect(0,0,LW,LH);OCC.fillStyle=`rgba(8,8,12,${a.toFixed(3)})`;OCC.fillRect(0,0,LW,LH);
  OCC.globalCompositeOperation='destination-out';OCC.beginPath();const ox=P.x-cx,oy=P.y-12-cy;
  for(let k=0;k<VPOLY.length;k+=2){let X=VPOLY[k]-cx,Y=VPOLY[k+1]-cy;const dx=X-ox,dy=Y-oy,L=Math.hypot(dx,dy)||1;X+=dx/L*26;Y+=dy/L*26;k?OCC.lineTo(X,Y):OCC.moveTo(X,Y)}
  OCC.closePath();OCC.fillStyle='#000';OCC.fill();
  if(VPOLY.front)for(const b of VPOLY.front.keys()){const y0=b.y*TS-104-b.up-150-cy,y1=(b.y+b.h)*TS-cy;OCC.fillRect(b.x*TS-18-cx,y0,b.w*TS+36,y1-y0)}   // every tall front you can see is lit whole, up to its ridge, not as a fan
  lc.save();lc.setTransform(RS,0,0,RS,0,0);lc.drawImage(OCC_C,0,0);lc.restore()}
// how frightened the picture should look, 0..1
const fearLevel=()=>CHEAT.nofear||P.dead?0:clamp(Math.max(DGR.lv*1.1-.12,HB.lv*.9-.1),0,1);
