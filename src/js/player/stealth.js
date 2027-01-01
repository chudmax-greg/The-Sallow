// ---------- stealth: how much you stand out, and how each of the dead slowly notices ----------
// PVIS is how visible and noisy you are right now (0 hidden .. 1 stands out): light on you, moving, crouching, noise.
// Every zombie keeps its own awareness of you. Seeing you fills it, at a rate set by PVIS, distance and how sharp it is.
// Halfway it turns and comes to look. Full, it has you. Out of sight it slowly forgets.
const STEALTH_CFG={rate:2.4,forget:.2,suspect:.45,crouchMul:.38,moveMin:.32,sprintMul:1.25,noiseDecay:1.1,dayRange:260,nightRange:150,touch:36,shade:.35,
  smart:{intelligent:1.3,aggressive:1.1,runner:1.1,standard:1,brute:.85,shambler:.7}};
let PVIS=0,PNOISE=0;
const EYE={show:0,shown:0,linger:0,wasCrouch:false};

function lightOnPlayer(){const DL=daylight(),inB=bAt(P.x,P.y)>=0||!!P.lvl;let L=DL*(inB?.55:1);if(!inB&&!P.lampOn)L*=1-STEALTH_CFG.shade*shadeAt(P.x,P.y)*sunK();   // standing in shade; weaker under cloud, when shadows are faint
  if(P.lampOn)L=Math.max(L,1);
  for(const l of LIGHTS.list){if(l.lamp)continue;const d=Math.hypot(l.x-P.x,l.y-P.y);if(d<l.r&&los(l.x,l.gy||l.y,P.x,P.y-12))L=Math.max(L,(1-d/l.r)*.95)}
  if(!inB)L=Math.max(L,.9*LTN.k());   // the lightning shows you to them as well
  return clamp(L,.07,1)}
function stealthTick(dt){if(P.dead){PVIS=0;return}
  PNOISE=Math.max(0,PNOISE-dt*STEALTH_CFG.noiseDecay);
  const sp=Math.hypot(P.vx||0,P.vy||0)/145,sprint=(K.ShiftLeft||K.ShiftRight)&&P.moving&&!P.tired;
  const move=(STEALTH_CFG.moveMin+(1-STEALTH_CFG.moveMin)*Math.min(1,sp))*(sprint?STEALTH_CFG.sprintMul:1);
  let v=lightOnPlayer()*move*(P.crouch?STEALTH_CFG.crouchMul:1)+PNOISE;
  if(P.lampOn)v=Math.max(v,.25+.5*(1-daylight()));   // a lit lantern in the dark is a beacon, crouched or not
  PVIS+=(clamp(v,0,1)-PVIS)*Math.min(1,dt*6);
  // the eye: shown while crouched; when you stand it stays a moment so you can watch it jump
  if(P.crouch){EYE.linger=0;EYE.show=1}else if(EYE.wasCrouch){EYE.linger=1.1}
  EYE.wasCrouch=P.crouch;if(!P.crouch){EYE.linger=Math.max(0,EYE.linger-dt);EYE.show=EYE.linger>0?1:0}
  EYE.shown+=(EYE.show-EYE.shown)*Math.min(1,dt*(EYE.show?10:4))}
// the player made a sound: it shows on the eye, and anything close enough starts to wonder
function playerNoise(rad){PNOISE=Math.max(PNOISE,clamp(rad/260,0,.9))}

function zAwareOfP(z,geo,d,range){const dt=clamp(now-(z.awT??now),0,.25);z.awT=now;
  if(z.state==='chase'&&z.tgt===P&&now-z.lastSeen<1.5){z.aw=1;return geo}   // already hunting you: plain sight
  if(z.state==='chase'&&z.tgt===P)z.aw=Math.min(z.aw||0,.3);   // out of sight a moment: coming round the corner, it has to pick you out again
  if(geo){const smart=STEALTH_CFG.smart[z.profile]||1,near=clamp(1.2-d/range,.2,1);
    z.aw=Math.min(1,(z.aw||0)+dt*STEALTH_CFG.rate*PVIS*near*smart*(z.hunt?SEARCH_CFG.sharp:1)*(habBusy(z)?HAB_CFG.aware:1)*(d<STEALTH_CFG.touch?3:1));if(z.hunt&&d<SEARCH_CFG.bump)z.aw=Math.min(1,z.aw+dt*1.6)}   // one that is looking for you and all but treads on you will find you
  else z.aw=Math.max(0,(z.aw||0)-dt*STEALTH_CFG.forget);
  if(z.aw>=1)return true;
  if(geo&&z.aw>STEALTH_CFG.suspect&&!z.dormant)zSuspect(z,P.x,P.y);
  return false}
// it stops, turns toward what it thinks it saw or heard, and comes to look. No markers: its body and a sound tell you
function zSuspect(z,x,y){if(z.state==='chase'||z.state==='flee')return;
  if(z.state!=='investigate'||!z.target||Math.hypot(z.target.x-x,z.target.y-y)>60){z.state='investigate';z.target={x,y};z.path=[];z.lookT=0;z.triedPath=false;z.hearAt=now+.9;if(z.hab)habStir(z)}
  if(now-(z.susT||-99)>7){z.susT=now;z.heardT=now;sfx('moan',.32,z.x,z.y)}}
function zSees(z,t){if(t!==P)return zSeesGeo(z,t);
  const d=Math.hypot(P.x-z.x,P.y-z.y),nt=1-daylight();let range=P.lampOn&&nt>.5?300+110*nt:STEALTH_CFG.dayRange*(1-nt)+STEALTH_CFG.nightRange*nt;range*=wxSight();   /* fog and rain hide you */
  return zAwareOfP(z,zSeesGeo(z,P,range),d,range)}

// the eye itself: dark when they would not know you are there, filling and brightening the more you stand out
function drawEye(){if(EYE.shown<.02||P.dead)return;const a=EYE.shown,v=PVIS,cx=VW/2,cy=VH-118,w=26,h=12;
  ctx.save();ctx.globalAlpha=a;
  const almond=()=>{ctx.beginPath();ctx.moveTo(cx-w,cy);ctx.quadraticCurveTo(cx,cy-h*1.9,cx+w,cy);ctx.quadraticCurveTo(cx,cy+h*1.9,cx-w,cy);ctx.closePath()};
  almond();ctx.fillStyle='rgba(20,18,16,.85)';ctx.fill();
  ctx.save();almond();ctx.clip();
  const fillTop=cy+h-2*h*v,lv=Math.round(60+v*180);ctx.fillStyle=`rgb(${lv},${Math.round(lv*.93)},${Math.round(lv*.8)})`;ctx.fillRect(cx-w,fillTop,2*w,cy+h-fillTop+2);
  ctx.beginPath();ctx.arc(cx,cy,3+v*4,0,7);ctx.fillStyle=`rgba(12,10,9,${.35+.6*v})`;ctx.fill();
  ctx.restore();
  almond();ctx.lineWidth=2;ctx.strokeStyle=v>.7?'#e8dcc0':'#8a8274';ctx.stroke();
  ctx.restore()}
// the heartbeat at the edges of the screen: a dark red throb on each beat, stronger the worse it gets
function drawHeartPulse(){if(HB.lv<.15||HB.pulse<=0||P.dead)return;const a=.42*HB.pulse*HB.lv,g=ctx.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.32,VW/2,VH/2,Math.max(VW,VH)*.72);
  g.addColorStop(0,'rgba(60,6,4,0)');g.addColorStop(1,`rgba(60,6,4,${a.toFixed(3)})`);ctx.fillStyle=g;ctx.fillRect(0,0,VW,VH)}
