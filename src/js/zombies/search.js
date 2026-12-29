// ---------- when they lose you ----------
// They go to where they last saw you, carry on the way you were heading, then split up and try the doors and corners round about.
// Nothing here may look at where the player really is. They work from what they saw (z.lk, z.lkv) and what they hear, and that is all.
const SEARCH_CFG={long:{1:20,2:25,3:30},ahead:[150,250],reach:300,look:[2,3],speed:84,share:340,sharp:1.4,bump:30};
const SEARCHES=[];
function huntSeen(z,t){const m=t===P?null:packMotion(t);z.lkv=t===P?{x:P.vx||0,y:P.vy||0}:{x:m.vx,y:m.vy}}
const huntOk=(x,y)=>passZ(x/TS|0,y/TS|0)&&(!SAFE[idx(x/TS|0,y/TS|0)]||BREACH.on);
// the places somebody could have got to: through a door, or round behind something
function huntSpots(x,y){const L=[],tx=x/TS|0,ty=y/TS|0,R0=SEARCH_CFG.reach/TS|0;
  for(let j=-R0;j<=R0;j++)for(let i=-R0;i<=R0;i++){const a=tx+i,b=ty+j;if(a<2||b<2||a>=MW-2||b>=MH-2||i*i+j*j>R0*R0)continue;
    const t=map[idx(a,b)];
    if(t===T.DOOR){if(BARS.has(idx(a,b)))continue;for(const [p,q] of [[0,-1],[0,1],[-1,0],[1,0]])if(map[idx(a+p,b+q)]===T.FLOOR){const u=a+p*2,v=b+q*2,far=map[idx(u,v)]===T.FLOOR&&passZ(u,v);const X=(far?u:a+p)*TS+16,Y=(far?v:b+q)*TS+16;if(huntOk(X,Y))L.push({x:X,y:Y,door:1})}}
    else if((i+j)%3===0&&(i*i+j*j)>9&&huntOk(a*TS+16,b*TS+16)&&!los(x,y,a*TS+16,b*TS+16)){let n=0;for(const [p,q] of [[0,-1],[0,1],[-1,0],[1,0]])if(!passZ(a+p,b+q))n++;if(n)L.push({x:a*TS+16,y:b*TS+16,door:0})}}
  return L}
function searchStart(z){if(!z.lk||!huntOk(z.lk.x,z.lk.y)||Math.hypot(z.lk.x-z.x,z.lk.y-z.y)>900)return false;
  for(let i=SEARCHES.length-1;i>=0;i--)if(now>SEARCHES[i].until||now<SEARCHES[i].at)SEARCHES.splice(i,1);
  let s=SEARCHES.find(s=>now-s.at<9&&Math.hypot(s.x-z.lk.x,s.y-z.lk.y)<SEARCH_CFG.share);
  if(!s){const v=z.lkv||{x:0,y:0},sp=Math.hypot(v.x,v.y);s={x:z.lk.x,y:z.lk.y,a:sp>30?Math.atan2(v.y,v.x):null,at:now,until:now+34,n:0,spots:null,took:[]};SEARCHES.push(s)}
  z.hunt={s,n:s.n++,until:now+(SEARCH_CFG.long[z.iq||2]||25)*(.9+Math.random()*.2),step:0,spot:null,look:0};
  z.aw=Math.min(z.aw||0,.3);   // it has to notice you afresh: standing about in lamplight it will at once, crouched in the dark it may walk right past
  z.state='investigate';z.tgt=null;z.prey=null;z.path=[];z.open=0;z.lookT=99;z.triedPath=true;z.target=z.hunt.spot={x:z.x,y:z.y};
  return huntNext(z)}
function huntGo(z,x,y){const p=findPath(z.x,z.y,x,y);if(!p||!p.length||p.length>45)return false;
  const h=z.hunt;z.target=h.spot={x,y};z.path=p;z.lookT=0;z.triedPath=true;h.look=R(...SEARCH_CFG.look);return true}
// true while it still has somewhere to look
function huntNext(z){const h=z.hunt;if(!h)return false;
  if(z.target!==h.spot){   // it heard or half saw something since: look round there instead
    h.s={x:z.target.x,y:z.target.y,a:null,at:now,until:now+20,n:1,spots:null,took:[]};h.until=Math.max(h.until,now+12);h.spot=z.target;h.step=1;h.look=1.2;return true}
  if(now>h.until){z.hunt=null;return false}
  if(z.lookT<h.look)return true;
  const s=h.s;h.step++;
  if(h.step===1){   // straight on, the way you were going. The first keeps to the line, the rest fan out from it
    if(s.a!=null){const off=h.n===0?0:(h.n&1?1:-1)*(.45+.3*(h.n>>1));for(const r of [R(...SEARCH_CFG.ahead),120,70]){const x=s.x+Math.cos(s.a+off)*r,y=s.y+Math.sin(s.a+off)*r;if(huntOk(x,y)&&huntGo(z,x,y))return true}}
  }
  if(!s.spots)s.spots=huntSpots(s.x,s.y);
  const pick3=s.spots.filter(p=>!s.took.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<120)).map(p=>{const d=Math.hypot(p.x-z.x,p.y-z.y),c=Math.hypot(p.x-s.x,p.y-s.y),off=s.a==null?0:Math.abs(angDiff(Math.atan2(p.y-s.y,p.x-s.x),s.a));
    return{p,k:d*.6+c*.5+off*55-(p.door?60:0)+Math.random()*90}}).sort((a,b)=>a.k-b.k);
  for(let i=0;i<Math.min(4,pick3.length);i++){const p=pick3[i].p;s.took.push(p);if(huntGo(z,p.x,p.y)){if(Math.random()<.4){z.heardT=now;sfx('moan',.3,z.x,z.y)}return true}}
  for(let i=0;i<5;i++){const a=Math.random()*6.28,r=R(80,220),x=s.x+Math.cos(a)*r,y=s.y+Math.sin(a)*r;if(huntOk(x,y)&&huntGo(z,x,y))return true}
  h.look=z.lookT+1.5;return true}
