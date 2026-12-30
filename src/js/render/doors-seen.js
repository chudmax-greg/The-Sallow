// ---------- doors you could not otherwise see ----------
// A roof hides any door on the back or the side of a building. When you are near one, on its own side, the roof is cut away over it, and only over it.
const DOOR_SEEN={near:190,far:330,side:14,up:12,down:6};
function hiddenDoors(){const o=[];if(P.dead||P.lvl)return o;const pb=bAt(P.x,P.y);if(pb>=0)return o;
  nearBld(P.x-1000,P.y-1000,P.x+400,P.y+400,b=>{if(b.upper||b.roofOf)return;for(const d of b.doors||[]){const x=d.x*TS+16,y=d.y*TS+16,q=Math.hypot(P.x-x,P.y-y);if(q>DOOR_SEEN.far)continue;
      if(d.side===0?P.y>y+8:d.side===2?P.x>x+8:d.side===3?P.x<x-8:P.y<y-8)continue;
      o.push({b,d,own:d.side!==1,x:d.x*TS-DOOR_SEEN.side,y:d.y*TS-64-WEX-DOOR_SEEN.up,w:TS+DOOR_SEEN.side*2,h:TS+64+WEX+DOOR_SEEN.up+DOOR_SEEN.down,a:clamp((q-DOOR_SEEN.near)/(DOOR_SEEN.far-DOOR_SEEN.near),0,1)})}});return o}
// draw a roof at strength al, thinner where it lies over one of those doors
function roofCut(b,bi,al,holes){const L=holes.filter(h=>(h.b!==b||h.own&&h.d.side===0)&&h.x<(b.x+b.w)*TS+8&&h.x+h.w>b.x*TS-8&&(h.b===b||h.d.y<b.y+b.h));
  const edge=holes.filter(h=>h.b===b&&h.d.side>1&&h.a<.98);
  if(!L.length){lc.globalAlpha=al;drawRoof(b,bi);lc.globalAlpha=1;for(const h of edge)sideDoorSeen(h);return}
  const R0=L.map(h=>{const [x,y]=scr(h.x,h.y);return[x,y,h.w,h.h,h.a]}),box=(q,g)=>lc.rect(q[0]-g,q[1]-g,q[2]+g*2,q[3]+g*2);
  lc.save();for(const q of R0){lc.beginPath();lc.rect(-400,-400,LW+800,LH+800);box(q,6);lc.clip('evenodd')}lc.globalAlpha=al;drawRoof(b,bi);lc.restore();
  for(const q of R0){for(const [g,k] of [[6,.5],[0,0]]){const a=al*(q[4]+(1-q[4])*k);if(a<.02)continue;lc.save();lc.beginPath();box(q,g);if(g)box(q,0);lc.clip('evenodd');lc.globalAlpha=a;drawRoof(b,bi);lc.restore()}}
  for(const h of L)if(h.b===b&&b.face===3&&h.a<.98){lc.save();lc.globalAlpha=1-h.a;drawDoor0(h.d.x,h.d.y,false,true);lc.restore()}lc.globalAlpha=1;for(const h of edge)sideDoorSeen(h)}
// a door in a side wall is seen nearly edge on: the frame, the leaf standing in it, and a worn step on the ground outside
function sideDoorSeen(h){const d=h.d,open=doorOpen[idx(d.x,d.y)],W3=d.side===2,[px,py]=scr(d.x*TS,d.y*TS),x=W3?px-3:px+21,t=py-52,b=py+32;lc.save();lc.globalAlpha=1-h.a;
  rect(W3?px-15:px+33,py+2,14,30,'#2b2a26');rect(W3?px-14:px+33,py+3,12,26,'#7a6246');rect(W3?px-14:px+33,py+3,12,2,'#947a58');rect(W3?px-14:px+33,py+16,12,1,'#4a3a28');
  rect(x-2,t-5,18,b-t+6,'#17110d');rect(x-1,t-4,16,5,'#8a7a5c');rect(x-1,t-4,16,1,'#a99a78');rect(x-1,t,3,b-t,'#6e6048');rect(x+12,t,3,b-t,'#6e6048');
  if(open){rect(x+2,t+1,10,b-t-1,'#0c0a08');const lx0=W3?x-13:x+13;rect(lx0-1,py+6,16,25,'#17110d');rect(lx0,py+7,14,23,'#5b3a22');rect(lx0,py+7,14,1,'#8a5e3a')}
  else{rect(x+2,t+1,10,b-t-1,'#5b3a22');rect(x+2,t+1,1,b-t-1,'#7a5232');for(const k of [5,9])rect(x+k,t+1,1,b-t-1,'#46301c');rect(x+2,t+24,10,2,'#46301c');rect(x+2,t+56,10,2,'#46301c');rect(W3?x+3:x+10,py-6,2,4,'#c0a060')}
  lc.restore()}
