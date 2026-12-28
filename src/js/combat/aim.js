// ---------- aiming and the player's shots: hitboxes match the drawn figure (a body and a head), and a headshot kills most of the dead ----------
// Shots travel in the picture, not along the ground: from your chest toward the cursor, hitting the first figure whose body or head they cross.
const AIM_CFG={moveMul:.55,focusRate:3.2,spreadMul:.55,lead:.25,headMul:3,pelletHead:2,outlawHead:2.5,decap:.3};
function aimingNow(){const w=curW();return !!(mouse.aim&&running&&!P.dead&&!handsEmpty()&&w&&(w.type==='gun'||w.type==='bow')&&!(P.grabs&&P.grabs.length))}
// a figure's hit shapes: head circle and body box (standing), or one low circle (lying, crawling)
function figShapes(x,y,sc,low){if(low)return{body:{c:[x,y-6],r:13*sc}};return{head:{c:[x,y-57*sc],r:5.5*sc},body:{box:[x-8.5*sc,y-50*sc,x+8.5*sc,y]}}}
function rayCircle(o,d,c,r){const fx=o[0]-c[0],fy=o[1]-c[1],b=fx*d[0]+fy*d[1],cc=fx*fx+fy*fy-r*r,disc=b*b-cc;if(disc<0)return -1;const t=-b-Math.sqrt(disc);return t>=0?t:(-b+Math.sqrt(disc)>=0?0:-1)}
function rayBox(o,d,b){let t0=0,t1=1e9;for(let k=0;k<2;k++){const lo=b[k],hi=b[k+2];if(Math.abs(d[k])<1e-9){if(o[k]<lo||o[k]>hi)return -1;continue}let a=(lo-o[k])/d[k],c=(hi-o[k])/d[k];if(a>c)[a,c]=[c,a];t0=Math.max(t0,a);t1=Math.min(t1,c);if(t0>t1)return -1}return t0}
function figHit(o,d,sh){let best=null;if(sh.head){const t=rayCircle(o,d,sh.head.c,sh.head.r);if(t>=0)best={t,head:true}}
  const B=sh.body,t=B.box?rayBox(o,d,B.box):rayCircle(o,d,B.c,B.r);if(t>=0&&(!best||t<best.t))best={t,head:false};return best}
// the first thing a shot along angle a meets, within range; walls block it (checked on the ground between you and the target)
function shotTarget(a,range){const o=[P.x,P.y-22],d=[Math.cos(a),Math.sin(a)];let best=null;
  for(const z of Z){const low=z.dormant||z.downT>0||z.crawler,sc=z.sc||1,h=figHit(o,d,figShapes(z.x,z.y,sc,low));if(!h||h.t>range||(best&&h.t>=best.t))continue;if(!los(P.x,P.y-12,z.x,z.y-12))continue;best={...h,z}}
  for(const ol of OUTLAWS){if(ol.dead)continue;const h=figHit(o,d,figShapes(ol.x,ol.y,1,false));if(!h||h.t>range||(best&&h.t>=best.t))continue;if(!los(P.x,P.y-12,ol.x,ol.y-12))continue;best={...h,ol}}
  for(const n of G){if(n.dead||Math.abs(n.x-P.x)>range+40||Math.abs(n.y-P.y)>range+80)continue;const h=figHit(o,d,figShapes(n.x,n.y,1,false));if(!h||h.t>range||(best&&h.t>=best.t))continue;if(!los(P.x,P.y-12,n.x,n.y-12))continue;best={...h,n}}
  return best}
function wallStop(a,range){const cx=Math.cos(a),cy=Math.sin(a);for(let t=14;t<range;t+=5)if(solidPt(P.x+cx*t,P.y-22+cy*t+22))return t;return range}
function playerShot(a,range,dmg,falloff,pellets){const hit=shotTarget(a,range),stop=hit?hit.t:wallStop(a,range),ox=P.x,oy=P.y-22;
  const mz=heroMuzzle(curW());tracers.push({x1:mz[0],y1:mz[1],x2:ox+Math.cos(a)*stop,y2:oy+Math.sin(a)*stop,l:.07,g:false,scr:1});
  if(!hit)return;let d=dmg;if(falloff&&hit.t>160)d*=Math.max(.3,1-(hit.t-160)/280);
  if(hit.ol){hitOutlaw(hit.ol,d*1.4*(hit.head?AIM_CFG.outlawHead:1),Math.atan2(hit.ol.y-24-oy,hit.ol.x-ox),P);if(hit.head)floatAt(hit.ol.x,hit.ol.y-84,'HEADSHOT','#e8c070');return}
  if(hit.n){hitPerson(hit.n,d*1.4*(hit.head?AIM_CFG.outlawHead:1),Math.atan2(hit.n.y-24-oy,hit.n.x-ox),pellets>1?3:8);if(hit.head)floatAt(hit.n.x,hit.n.y-84,'HEADSHOT','#e8c070');return}
  const z=hit.z;if(hit.head){const pel=pellets>1;d*=pel?AIM_CFG.pelletHead:AIM_CFG.headMul;
    if(!pel&&z.kind!=='brute')d=Math.max(d,z.hp+5);   // one clean headshot drops all but the brutes
    if(!(z.hsT>now-.4)){z.hsT=now;floatAt(z.x,z.y-80,'HEADSHOT','#e8c070');sfx('crunch',.55,z.x,z.y)}
    if(!pel&&dmg>=40&&d>=z.hp&&Math.random()<AIM_CFG.decap)z.decap=true;
    for(let i=0;i<5;i++){const aa=a+(Math.random()-.5)*.9,sp=R(40,110);parts.push({x:z.x,y:z.y-56*(z.sc||1),vx:Math.cos(aa)*sp,vy:Math.sin(aa)*sp-20,l:R(.2,.4),c:pick(['#5e1610','#7a1e14','#3a0c08'])})}}
  hitZ(z,d,a,falloff?50:40)}
