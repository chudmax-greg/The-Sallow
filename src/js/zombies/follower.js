// ---------- the one that follows ----------
// Now and then one of the dead that has noticed you does not come for you. It keeps back, goes when you go, and stops a moment after you stop. It is always one that was already there: never make one for this.
// It is never explained and nothing announces it. You find out from the grass, from its feet, or by turning round.
// The view is about 384 px either side of the player and 216 up and down (VIEW in core/setup.js), so its distance sits toward the edge of sight.
const FOL_CFG={odds:.45,wait:[110,260],stay:[45,140],far:285,min:96,corner:66,quitNear:12},FOL={z:null,next:20,t:0,phase:'',crumbs:[],chk:0,still:0,side:1,seenT:0,cover:null,stuck:0,runs:0};
const folFit=z=>!z.dormant&&!z.grabbing&&!z.crawler&&!z.limp&&!z.pack&&!z.horde&&!z.post&&!z.held&&z.up==null&&!z.trek&&!z.atk&&!z.inside&&z.kind!=='brute'&&z.hp>z.maxHp*.5;
const folTown=(x,y)=>x/TS>TOWN.x0-FOL_CFG.quitNear&&x/TS<TOWN.x1+FOL_CFG.quitNear&&y/TS>TOWN.y0-FOL_CFG.quitNear;
function folStart(z){FOL.z=z;FOL.phase='trail';FOL.t=R(...FOL_CFG.stay);FOL.side=Math.random()<.5?-1:1;FOL.still=0;FOL.seenT=0;FOL.cover=null;FOL.stuck=0;FOL.runs++;z.state='shadow';z.tgt=null;z.prey=null;z.path=[];z.aw=0;z.mark=0;z.trek=null}
function folEnd(z,how){if(FOL.z===z){FOL.z=null;FOL.next=now+R(...FOL_CFG.wait)}if(!z||!Z.includes(z))return;z.path=[];z.aw=0;if(how==='turn'){z.state='chase';z.tgt=P;z.lastSeen=now;z.lk={x:P.x,y:P.y};z.mark=1.1}else if(z.state==='shadow'){z.state='wander';z.idle=R(2,5)}}
function folReset(){FOL.z=null;FOL.next=now+20;FOL.crumbs.length=0;FOL.phase=''}
// who might: one that lost you, or one that half noticed you and never made up its mind
function updFollower(dt){const inB=!!P.lvl||bAt(P.x,P.y)>=0;
  if(!inB&&!P.dead){const c=FOL.crumbs,l=c[c.length-1];if(l&&Math.hypot(l.x-P.x,l.y-P.y)>400)c.length=0;if(!l||Math.hypot(l.x-P.x,l.y-P.y)>26){c.push({x:P.x,y:P.y});if(c.length>60)c.shift()}}
  if(FOL.z&&!Z.includes(FOL.z))folEnd(FOL.z);
  if((FOL.chk-=dt)>0)return;FOL.chk=.5;if(FOL.z||now<FOL.next||P.dead||inB||inOutpost(P)||folTown(P.x,P.y)||CHEAT.ghost||P.grabs.length)return;
  if(Z.some(z=>z.state==='chase'&&z.tgt===P&&now-z.lastSeen<2))return;
  for(const z of Z){const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<150||d>620||!folFit(z)||z.folR)continue;const lost=z.state==='chase'&&z.tgt===P||z.state==='investigate'&&now-(z.lastSeen||-99)<25,half=(z.aw||0)>.12;if(!lost&&!half)continue;z.folR=1;if(Math.random()<FOL_CFG.odds){folStart(z);return}}}
// a spot within a few steps that you could not see it in
function folCover(z){let best=null,bd=1e9;const tx=z.x/TS|0,ty=z.y/TS|0;for(let j=-4;j<=4;j++)for(let i=-4;i<=4;i++){const x=tx+i,y=ty+j;if(!passZ(x,y)||bIdx[idx(x,y)]>=0)continue;const X=x*TS+16,Y=y*TS+16,dp=Math.hypot(X-P.x,Y-P.y);if(dp<130||los(P.x,P.y-12,X,Y-12)||!wayClear(z.x,z.y,X,Y,z.r-1))continue;const d=Math.hypot(X-z.x,Y-z.y);if(d<bd){bd=d;best={x:X,y:Y}}}return best}
// true while it is this that moves it, and nothing else in updZ should
function shadowMind(z,dt){if(FOL.z!==z)return false;if(z.state==='chase'||P.dead||z.hp<z.maxHp*.5){folEnd(z,z.state==='chase'?'':'turn');return false}   // hurt, or after somebody else
  z.state='shadow';z.hearAt=0;const inB=!!P.lvl||bAt(P.x,P.y)>=0,dx=P.x-z.x,dy=P.y-z.y,d=P.lvl?9999:Math.hypot(dx,dy),clear=!P.lvl&&d<560&&los(P.x,P.y-12,z.x,z.y-12);
  const turned=clear&&Math.abs(angDiff(Math.atan2(-dy,-dx),P.aim))<.95,dark=1-daylight();
  const face=()=>{z.dir+=angDiff(Math.atan2(dy,dx),z.dir)*Math.min(1,dt*4)},go=(x,y,sp)=>{const ox=z.x,oy=z.y;if(!goAround(z,x,y,sp,dt))steer(z,x,y,sp,dt);return Math.hypot(z.x-ox,z.y-oy)};
  FOL.t-=dt*(inB?.35:1);
  if(FOL.phase==='go'){if(d>700||(FOL.t<-14)){folEnd(z);return true}const a=Math.atan2(-dy,-dx)+FOL.side*.5;go(z.x+Math.cos(a)*90,z.y+Math.sin(a)*90,58);return true}
  if(FOL.t<=0||d>860&&!inB){FOL.phase='go';FOL.t=0;return true}
  // you came right up to it
  if(d<FOL_CFG.corner&&clear){folEnd(z,'turn');return false}
  // weak, winded or in the dark without a lamp: it comes in closer. Nearly finished: that is when it stops being careful
  const weak=clamp((60-P.hp)/60,0,1),want=Math.max(FOL_CFG.min,FOL_CFG.far*(1-.42*weak)*(P.tired?.86:1)*(dark>.6&&!P.lampOn?.8:1)+Math.sin(now*.35+z.id)*16+(turned&&P.aiming?90:0));
  if(P.hp<22&&!turned&&d<190&&!inB){folEnd(z,'turn');return false}
  if(folTown(z.x+dx*.2,z.y+dy*.2)&&d>90){face();FOL.t-=dt*2;return true}   // it will not come under the guns
  if(inB){if(d>want+30&&!folTown(P.x,P.y))go(P.x,P.y,70);else face();return true}
  // you are coming at it: it gives ground, facing you as long as it can
  if(turned&&d<want*.72){const a=Math.atan2(-dy,-dx)+(FOL.stuck>.15?FOL.side*1.25:0),m=go(z.x+Math.cos(a)*60,z.y+Math.sin(a)*60,118);if(m<dt*20){FOL.stuck+=dt;if(FOL.stuck>1){if(d<125){folEnd(z,'turn');return false}FOL.side*=-1;FOL.stuck=.16}}else if(FOL.stuck<=.15)FOL.stuck=0;return true}FOL.stuck=0;
  // you are looking at it: behind something if there is something, otherwise it stands there
  if(turned){FOL.seenT+=dt;if(!FOL.cover&&FOL.seenT>.35)FOL.cover=folCover(z)||{none:1};const c=FOL.cover;if(c&&!c.none&&Math.hypot(c.x-z.x,c.y-z.y)>10){go(c.x,c.y,104);return true}
    if(FOL.seenT>3.2&&c&&c.none){const a=Math.atan2(-dy,-dx);go(z.x+Math.cos(a)*60,z.y+Math.sin(a)*60,40);return true}face();return true}
  if(clear||FOL.seenT>0&&(FOL.seenT-=dt)<=0){FOL.seenT=0;FOL.cover=null}
  // it goes when you go, and is a moment late to stop
  if(P.moving)FOL.still=0;else FOL.still+=dt;
  if(!P.moving&&FOL.still>.75){face();return true}
  if(d<=want){if(P.moving||!P.moving&&d<want-40)face();return true}
  const C=FOL.crumbs;let t=null;for(let k=C.length-1;k>=0;k--)if(Math.hypot(C[k].x-P.x,C[k].y-P.y)>=want*.86){t=C[k];const n=C[Math.max(0,k-2)],a=Math.atan2(t.y-n.y,t.x-n.x)+Math.PI/2*FOL.side,X=t.x+Math.cos(a)*74,Y=t.y+Math.sin(a)*74;if(passZ(X/TS|0,Y/TS|0)&&bIdx[idx(X/TS|0,Y/TS|0)]<0)t={x:X,y:Y};break}   // beside the way you came, not on it
  if(!t||Math.hypot(t.x-z.x,t.y-z.y)<14)t={x:P.x,y:P.y};
  go(t.x,t.y,clamp(60+(d-want)*1.5,70,158));return true}
