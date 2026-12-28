// ---------- physics ----------
function resolve(e,forZ){if(forZ&&e.inside)forZ=false;const r=e.r,x0=Math.floor((e.x-r)/TS),x1=Math.floor((e.x+r)/TS),y0=Math.floor((e.y-r)/TS),y1=Math.floor((e.y+r)/TS);
  for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(!solidT(tx,ty,forZ)&&!(e===P&&gateBlocks(ty*MW+tx)))continue;const rx=tx*TS,ry=ty*TS,cx=clamp(e.x,rx,rx+TS),cy=clamp(e.y,ry,ry+TS),ox=e.x-cx,oy=e.y-cy,d2=ox*ox+oy*oy;
    if(d2>=r*r)continue;if(d2>1e-4){const d=Math.sqrt(d2);e.x+=ox/d*(r-d);e.y+=oy/d*(r-d)}
    else{const l=e.x-rx,rr=rx+TS-e.x,t=e.y-ry,b=ry+TS-e.y,m=Math.min(l,rr,t,b);if(m===l)e.x=rx-r;else if(m===rr)e.x=rx+TS+r;else if(m===t)e.y=ry-r;else e.y=ry+TS+r}}
  if(FURNT[idx(clamp(e.x/TS|0,0,MW-1),clamp(e.y/TS|0,0,MH-1))])resolveBoxes(e)}
function moveCircle(e,dx,dy,forZ){const n=Math.ceil(Math.max(Math.abs(dx),Math.abs(dy))/8)||1;for(let i=0;i<n;i++){e.x+=dx/n;resolve(e,forZ);e.y+=dy/n;resolve(e,forZ)}}
function cropLine(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/10);let c=0;for(let i=2;i<n-1;i++){if(tAt(Math.floor((x1+(x2-x1)*i/n)/TS),Math.floor((y1+(y2-y1)*i/n)/TS))===T.CROP&&++c>=2)return true}return false}
function los(x1,y1,x2,y2){const d=Math.hypot(x2-x1,y2-y1),n=Math.ceil(d/8);for(let i=1;i<n;i++){if(solidPt(x1+(x2-x1)*i/n,y1+(y2-y1)*i/n))return false}return true}
const inOutpost=e=>SAFE[idx(clamp(Math.floor(e.x/TS),0,MW-1),clamp(Math.floor(e.y/TS),0,MH-1))]===1;
// a gunshot rolls a long way over open country
function gunNoise(n){makeNoise(P.x,P.y,n*2,true);if(!P.shotMsg&&!inOutpost(P)){P.shotMsg=1;msg('That shot carried. Anything within a few hundred yards is turning this way.')}}
function makeNoise(x,y,rad,ring,src){rad*=wxNoise();   /* rain and gusts swallow sound, for everyone */if(rad>=300&&Math.hypot(x-P.x,y-P.y)<1600)ENV.loud=now;if(ring)rings.push({x,y,r:0,max:rad,l:1});
  if(rad>=300&&started){packHear(x,y,rad);loudHere(x,y,rad);for(const z of Z)if(!z.dormant&&Math.hypot(z.x-x,z.y-y)<rad)z.loud=now}
  if(src===undefined)src=Math.hypot(x-P.x,y-P.y)<24?P:null;if(src===P)playerNoise(rad);
  for(const z of Z){if(Math.hypot(z.x-x,z.y-y)>rad)continue;
    if(src&&zTgtLive(src))z.hear={src,rad,until:now+clamp(2.5+rad/220,3,7)};
    if(src===P&&!z.dormant)z.aw=Math.min(1,(z.aw||0)+clamp(rad/220,.12,1)*(1-Math.hypot(z.x-x,z.y-y)/rad)*(rad>=250?2:1));
    if(z.state==='chase'||z.state==='flee')continue;
    if(z.dormant){if(z.riseHr)continue;/* a fresh body hears nothing */if(rad>600&&Math.hypot(z.x-x,z.y-y)>rad*.5)continue;z.dormant=false;z.riseT=0;z.riseAt=0;z.mark=1.3}
    z.state='investigate';z.target={x:x+R(-40,40),y:y+R(-40,40)};z.path=[];z.hearAt=now+Math.random()*1.4;z.lookT=0;z.triedPath=false}}
function blood(x,y,n,a){for(let i=0;i<n;i++){const s=a+(Math.random()-.5)*1.4,v=40+Math.random()*120;parts.push({x,y:y-12,vx:Math.cos(s)*v,vy:Math.sin(s)*v,l:.35+Math.random()*.3,c:fpick(['#6a1810','#4a100c'])})}
  paintBlood(x+Math.cos(a)*14,y+Math.sin(a)*14,R(5,9))}

