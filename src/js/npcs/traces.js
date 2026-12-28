// ---------- traces: what is left where something happened to somebody ----------
// People come through on the road who are not from Warwick. Now and then one of them gets hurt. It is settled first, somewhere you are not looking: who it was, where they went, how it ended. The blood, the pack and the path in the grass are what that leaves.
// Nobody mentions it, nothing marks it, and a good share of the time there is nobody at the end. Do not make any of it pay off more often: a trail you can predict is not worth following.
const TR_CFG={max:4,start:3,hourly:.07,keep:52,ends:{gone:.4,dead:.22,hurt:.18,risen:.2}},TRACES=[];let trSeq=1,trSeeded=0;const trDone=new Set();
const trOut=(x,y)=>passZ(x,y)&&bIdx[idx(x,y)]<0&&map[idx(x,y)]!==T.DOOR;
const trYard=(x,y,m)=>SETTLEMENTS_NEAR(x,y)||x>TOWN.x0-m&&x<TOWN.x1+m&&y>TOWN.y0-m;
// off the road, by foot, to somewhere out of sight of it
function traceWay(x0){for(let t=0;t<70;t++){const x=x0!=null?x0:R(ROAD_WEST+6,ROAD_EAST-8),y=roadRow(x)+1;if(trYard(x,y,9))continue;const s=Math.random()<.5?-1:1,tx=x+R(-9,9),ty=y+s*R(8,16);if(!trOut(tx,ty)||map[idx(tx,ty)]!==T.GROUND||trYard(tx,ty,9))continue;
    let hid=false;for(let j=-1;j<=4;j++)for(let i=-2;i<=2;i++)if(map[idx(tx+i,ty+j)]===T.TREE)hid=true;if(hid)continue;   /* never where a tree would stand in front of it */
    if(TRACES.some(q=>Math.hypot(q.x/TS-tx,q.y/TS-ty)<26||Math.abs(q.way[0][0]/TS-x)<22))continue;const p=findPath(x*TS+16,y*TS+16,tx*TS+16,ty*TS+16,trOut,3500);if(!p||p.length<7||p.length>34)continue;return[{x:x*TS+16,y:y*TS+16},...p]}return null}
function makeTrace(end,x0,aged){const way=traceWay(x0);if(!way)return null;if(!end){let r=Math.random();for(const k in TR_CFG.ends){end=k;if((r-=TR_CFG.ends[k])<0)break}}
  const last=way[way.length-1],hr=worldHr()-(aged!=null?aged:R(1,7)),t={id:trSeq++,born:hr,end,x:last.x,y:last.y,way:way.map(p=>[Math.round(p.x),Math.round(p.y)]),seed:R(1,1e6)};
  if(end!=='gone'){const [first,lastN]=freshName(),sex=Math.random()<.42?'f':'m',look=npcLook(sex,{pack:0}),l=addLost({name:`${first} ${lastN}`,first,look,x:t.x,y:t.y,state:end,src:'road',dead:R(30,54),trouble:pick(['cut','cut','ribs','bite']),kin:null,tr:1});l.born=hr;
    if(end==='hurt'){const n=joinTown({first,last:lastN,sex,look,x:t.x,y:t.y},'resident','Traveller');l.npc=n.name;putLost(n,l)}t.lid=l.id}
  else{const e=[];for(let k=0;k<30&&!e.length;k++){const x=clamp(t.x/TS+R(-16,16)|0,ROAD_WEST,ROAD_EAST),p=findPath(t.x,t.y,x*TS+16,(roadRow(x)+1)*TS+16,trOut,3500);if(p&&Math.hypot(x*TS-t.way[0][0],0)>150)e.push(...p)}t.back=e.map(p=>[Math.round(p.x),Math.round(p.y)])}
  // what they let go of. The pack is where it fell, not where they ended up
  if(Math.random()<.6){const p=t.way[Math.max(1,Math.round(t.way.length*(.15+Math.random()*.4)))],L=[[pick(['food','scrap','cigs','bandages']),1]];if(Math.random()<.35)L.push([pick(['scrap','rounds','water']),R(1,2)]);items.push({x:p[0]+R(-9,9),y:p[1]+R(-4,8),kind:'pack',tr:t.id,stacks:L.map(([k,n])=>({k,n}))})}
  TRACES.push(t);layTrace(t,1);return t}
function trTread(w,hr,r){for(let k=1;k<w.length;k++){const [ax,ay]=w[k-1],[bx,by]=w[k],d=Math.hypot(bx-ax,by-ay),a=Math.atan2(by-ay,bx-ax);for(let i=0;i<=d;i+=9)trample(ax+(bx-ax)*i/Math.max(1,d),ay+(by-ay)*i/Math.max(1,d),a,r,hr)}}
// put it on the ground: once, and again when a save is opened, since the ground is painted fresh each time
function layTrace(t,fresh){if(fresh){trTread(t.way,t.born,12);if(t.back)trTread(t.back,t.born+.6,9);for(const [i,j] of [[-10,-4],[10,-4],[0,6]])trample(t.x+i,t.y+j,0,13,t.born+.4)}
  const key=t.id+'|'+t.born;if(trDone.has(key))return;trDone.add(key);const rnd=seeded(t.seed),old=Math.random;Math.random=rnd;
  try{const w=t.way;trBlood(w[0][0],w[0][1],13);trBlood(w[0][0]+R(-26,26),w[0][1]+R(-12,12),7);trBlood(w[0][0]+R(-34,34),w[0][1]+R(-14,14),4);
    // whoever tied it up stopped dripping half way
    let next=20;const stop=t.end==='gone'?.62:1,N=w.length-1;for(let k=1;k<=N*stop;k++){const [ax,ay]=w[k-1],[bx,by]=w[k],d=Math.hypot(bx-ax,by-ay);for(let i=0;i<d;i+=4){next-=4;if(next>0)continue;next=R(13,34);trBlood(ax+(bx-ax)*i/d+R(-6,6),ay+(by-ay)*i/d+R(-4,4),Math.random()<.25?R(5,7):R(2,4))}}
    if(t.end==='gone'){const [x,y]=w[Math.floor(N*stop)];for(const [i,j,q,c] of [[-9,0,9,'#8f866a'],[-7,2,11,'#a1977a'],[0,4,8,'#7c7359'],[-4,1,4,'#5e1610'],[3,3,3,'#4a100c']])fr(x+i,y+j,q,2,c)}
    else if(t.end!=='night')trBlood(t.x+R(-6,6),t.y+4,t.end==='risen'?8:12)}finally{Math.random=old}}
function traceHour(){const g=gpos(),t=worldHr();for(let i=TRACES.length-1;i>=0;i--)if(t-TRACES[i].born>TR_CFG.keep&&Math.hypot(TRACES[i].x-g.x,TRACES[i].y-g.y)>1500){const id=TRACES[i].id,k=items.findIndex(q=>q.tr===id);if(k>=0)items.splice(k,1);TRACES.splice(i,1)}
  if(NIGHT&&nHr()<48)return;   /* only the one trail while the night is being tested */
  if(!trSeeded){trSeeded=1;makeTrace(pick(['dead','hurt','risen']));for(let i=1;i<TR_CFG.start;i++)makeTrace()}
  else if(TRACES.length<TR_CFG.max&&Math.random()<TR_CFG.hourly){let x=null;for(let k=0;k<20&&x==null;k++){const q=R(ROAD_WEST+6,ROAD_EAST-8);if(Math.hypot(q*TS-g.x,ROAD_Y*TS-g.y)>1300)x=q}if(x!=null)makeTrace(null,x,R(0,1))}}
// brighter than the blood of a fight: it has to be seen from the road, on mud
function trBlood(x,y,n){x=Math.round(x);y=Math.round(y);const cs=['#7a1f14','#96301e','#5c150e'],r=Math.max(1,n*.55);for(let j=-r;j<=r;j++){const w=Math.round(r*1.5*Math.sqrt(Math.max(0,1-(j/r)**2)));if(w>0)fr(x-w,y+Math.round(j*.6),w*2,1,cs[j<0?0:2])}for(let k=0;k<n*1.6;k++){const a=Math.random()*6.283,d=r+Math.random()*n*1.5,q=R(1,2);fr(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d*.6),q,q,cs[(Math.random()*3)|0])}}
const saveTraces=()=>JSON.parse(JSON.stringify({list:TRACES,seq:trSeq,seeded:trSeeded}));
function loadTraces(d){TRACES.length=0;d=d||{};TRACES.push(...(d.list||[]));trSeq=d.seq||1;trSeeded=d.seeded||0;for(const t of TRACES)layTrace(t,0)}
