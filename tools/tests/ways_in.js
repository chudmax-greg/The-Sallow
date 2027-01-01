// Windows, doors that hold for a while, furniture against a door, and what lies in the streets. One line per promise, and pictures (out_ways_*.png, into OUT).
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(process.env.GAME||__dirname+'/../../Fifty_Winters.html'),OUT=process.env.OUT||__dirname;
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,500)));p.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,400)));
await p.goto(GAME);await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('begin').click());await p.waitForTimeout(1500);
const ev=s=>p.evaluate(s=>window.__game.ev(s),s);
const out=await ev(`(()=>{running=true;const dt=1/60,out=[],ok=(n,v,x)=>out.push([v?'ok  ':'FAIL',n,x==null?'':JSON.stringify(x)].join(' '));
 const HC1=HOUSES.filter(H=>H.town===1),T2=i=>[i%MW,i/MW|0];
 const step=(s,f)=>{for(let i=0;i<s/dt;i++){P.hp=100;P.dead=false;update(dt);hitStop=0;if(f&&f())return i*dt}return null};
 const clear=()=>{Z.length=0;PACKS.length=0;P.action=null;P.climb=null;P.atk=null;P.dodge=null;P.grabs.length=0;P.grabImm=0;P.downT=0;P.stag=0;P.st=100;P.tired=false;P.lvl=null;mouse.aim=mouse.down=false;for(const k in K)K[k]=false;clock=12;loadWays(null)};
 const at=(tx,ty)=>{P.x=P.lx=tx*TS+16;P.y=P.ly=ty*TS+16};
 const dead=(tx,ty,o={})=>{const z=newZombie(tx*TS+16,ty*TS+16);Object.assign(z,{kind:'walker',profile:'standard',style:'flailer',weapon:null,crawler:false,spd:1,iq:2,hp:400,maxHp:400,dormant:false,state:'chase',tgt:P,lastSeen:now,lk:{x:P.x,y:P.y},art:null,sc:1},o);return z};
 const hunt=z=>{z.lastSeen=now;z.lk={x:P.x,y:P.y};z.tgt=P;z.state=z.state==='wander'||z.state==='investigate'?'chase':z.state};

 // ---- what there is
 const all=[...WINS.values()],usable=all.filter(winPass);ok('windows: nearly all can be climbed through',usable.length>.8*all.length,usable.length+' of '+all.length);
 const no=HC1.filter(H=>!(H.b.wins||[]).concat(H.b.wingB&&H.b.wingB.wins||[]).some(winPass));ok('most buildings in the town have one',no.length<=10,[no.length,no.map(H=>H.look)]);
 ok('none inside the wall of Warwick',!all.some(w=>SAFE[w.i]));
 // ---- loops: from any way out, is there another? Counted from the biggest room
 const thin=[];for(const H of HC1){const bi=H.at.ground[2],outs=H.doors.filter(([x,y])=>bIdx[idx(x,y)]===bi&&[[0,1],[0,-1],[1,0],[-1,0]].some(([a,c])=>bIdx[idx(x+a,y+c)]<0)),w=all.filter(w=>bIdx[w.i]===bi&&winPass(w));if(outs.length+w.length<2)thin.push(H.look)}
 ok('every building has at least two ways out',!thin.length,thin);
 // ---- clutter
 ok('clutter went down',STREET_THINGS.length>110,STREET_THINGS.length);
 let tot=0,bl=0;for(let y=1484;y<1500;y++)for(let x=190;x<300;x++){const i=idx(x,y);if(bIdx[i]>=0)continue;tot++;if(solidT(x,y,false))bl++}out.push('     Main Street blocked: '+(100*bl/tot).toFixed(1)+'%');
 let far=0,n=0;for(let k=0;k<400;k++){const x=150+(k*37)%170,y=1484+(k*13)%12,a=(k%12)/12*6.283;if(!passZ(x,y))continue;n++;let r=0;while(r<900&&los(x*TS+16,y*TS+16,x*TS+16+Math.cos(a)*(r+30),y*TS+16+Math.sin(a)*(r+30)))r+=30;far+=r}out.push('     average clear line in the street: '+Math.round(far/n/12)+' feet');
 {const seen=new Set(),q=[idx(232,1493)];seen.add(q[0]);while(q.length){const k=q.pop(),[x,y]=T2(k);for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){const X=x+a,Y=y+b,i=idx(X,Y);if(X<130||X>345||Y<1350||Y>1540||seen.has(i)||!passZ(X,Y))continue;seen.add(i);q.push(i)}}
  const lost=HC1.flatMap(H=>H.doors.filter(([x,y])=>{const i=idx(x,y);return bIdx[i]===H.at.ground[2]&&[[0,1],[0,-1],[1,0],[-1,0]].some(([a,c])=>bIdx[idx(x+a,y+c)]<0)&&!seen.has(i)}).map(d=>H.look+d));ok('every outside door can still be walked to',!lost.length,lost);
  const shut=[];for(let y=1410;y<1530;y++)for(let x=135;x<340;x++){const i=idx(x,y);if(bIdx[i]<0&&passZ(x,y)&&!seen.has(i))shut.push([x,y])}ok('no ground in the town is closed off',!shut.length,shut.length)}

 // ---- one window, one of the dead
 const W1=usable.filter(w=>bIdx[w.i]>=0&&HC1.some(H=>H.b===w.b)),H1=HC1.find(H=>H.look==='pyramid122'),w0=(H1.b.wins||[]).find(winPass);
 clear();for(const [x,y] of H1.doors)doorOpen[idx(x,y)]=0;at(w0.ix+(w0.ax==='x'?Math.sign(w0.ix-w0.x)*2:0),w0.iy+(w0.ax==='y'?Math.sign(w0.iy-w0.y)*2:0));CHEAT.god=true;
 let z=dead(w0.ox,w0.oy);let smashed=null,climbs=null,inn=null;step(14,()=>{hunt(z);if(smashed==null&&BROKE.has(w0.i))smashed=now;if(climbs==null&&z.climb)climbs=now;if(climbs!=null&&!z.climb){inn=now;return true}});
 ok('one outside comes in by the window next to it',inn!=null&&bAt(z.x,z.y)===bIdx[w0.i],smashed==null?[z.state,z.open,z.path.length]:[+(climbs-smashed).toFixed(2),+(inn-climbs).toFixed(2)]);
 ok('climbing takes it well over a second',inn-climbs>1.5);ok('you can see out of the hole',los(w0.ix*TS+16,w0.iy*TS+16,w0.ox*TS+16,w0.oy*TS+16));
 // hit half way
 clear();at(w0.ix,w0.iy);z=dead(w0.ox,w0.oy);BROKE.add(w0.i);step(6,()=>{hunt(z);return z.climb&&z.climb.t>.4});hitZ(z,5,0,60);z.stun=Math.max(z.stun,.2);step(.1);ok('hurt it half way and it falls back out',!z.climb&&z.downT>0&&bIdx[idx(z.x/TS|0,z.y/TS|0)]<0,[z.downT>0,bIdx[idx(z.x/TS|0,z.y/TS|0)]]);
 // no reaching through walls
 clear();BROKE.add(w0.i);at(w0.ix,w0.iy);z=dead(w0.ox,w0.oy);ok('it cannot hit you through the wall',!infBeginAttack(z,P,'swipe')&&holeBetween(z.x,z.y,P.x,P.y));
 // you go out
 clear();at(w0.ix,w0.iy);useWindow(w0);step(3,()=>P.climb);const t0=now;step(3,()=>!P.climb);step(.2);ok('you can climb out, and it stays open behind you',bIdx[idx(P.x/TS|0,P.y/TS|0)]<0&&BROKE.has(w0.i),+(now-t0).toFixed(2));
 // ---- a door
 const D=H1.doors.map(([x,y])=>idx(x,y)).filter(i=>bIdx[i]===H1.at.ground[2]&&[MW,-MW,1,-1].some(d=>bIdx[i+d]<0)),d0=D[0],[dx,dy]=T2(d0),od=[MW,-MW,1,-1].find(d=>bIdx[d0+d]<0),[ox,oy]=T2(d0+od),[ix,iy]=T2(d0-od);
 const timeDoor=(n,o,calm)=>{clear();for(const [x,y] of H1.doors)doorOpen[idx(x,y)]=0;for(const w of H1.b.wins)w.keep=1;const L=[];at(ix,iy);for(let k=0;k<n;k++){const q=dead(ox+(k?k*(od===MW||od===-MW?1:0):0),oy+(k&&!(od===MW||od===-MW)?k:0),o);L.push(q)}let s=null;const hold=new Map(WINS);WINS.clear();step(25,()=>{L.forEach(hunt);if(s==null&&L.some(q=>q.open>0))s=now;return doorOpen[d0]});const r=doorOpen[d0]?now-s:null;for(const [k,v] of hold)WINS.set(k,v);return r};
 const t1=timeDoor(1),t2=timeDoor(2),tb=timeDoor(1,{kind:'brute'});ok('a shut door holds one of them a few seconds',t1>3&&t1<9,t1&&+t1.toFixed(1));ok('two are quicker, and so is a brute',t2&&tb&&t2<t1&&tb<t1,[t2&&+t2.toFixed(1),tb&&+tb.toFixed(1)]);
 const mx=doorNow(d0).max;ok('it is weaker the next time',mx<DOOR_CFG.hits,mx);
 // ---- with the door busy, does the next one look elsewhere?
 clear();for(const [x,y] of H1.doors)doorOpen[idx(x,y)]=0;at(ix-(od%MW===0?0:od*2),iy);{const L=[0,1,2,3].map(k=>dead(ox+(od===MW||od===-MW?k-1:od*(1+k%2)),oy+(od===MW||od===-MW?Math.sign(od)*(k%2):k-1)));const ways=new Set();step(12,()=>{L.forEach(hunt);for(const q of L)if(q.open>0)ways.add(q.openTile)});ok('four of them do not all queue at one door',ways.size>1,ways.size+' ways in')}
 // ---- furniture
 let done=0,tried=0,bad=[];const fights=[];for(const H of HC1){clear();for(const [x,y] of H.doors){const i=idx(x,y);if(bIdx[i]!==H.at.ground[2]||BARS.has(i)||STEEL.has(i))continue;for(const d of [MW,-MW,1,-1]){const [a,c]=T2(i+d);if(bIdx[i+d]!==bIdx[i]||!passZ(a,c)||map[i+d]!==T.FLOOR)continue;clear();doorOpen[i]=0;const q=navPt(a,c);P.x=q.x;P.y=q.y;SHOVE_AT=-9;tried++;const S=shoveOffer();if(!S)continue;const was=reachable(H);if(!shoveDoor()||!P.shoving)continue;const o=P.shoving.o;step(6,()=>!P.action);step(.1);const B=BARS.get(i);if(!B||!B.mine){bad.push(H.look+' no bar');continue}
    if(!passZ(P.x/TS|0,P.y/TS|0)&&!findPath(P.x,P.y,H.at.ground[0]*TS+80,H.at.ground[1]*TS+80)&&reachable(H)<1)bad.push(H.look+' shut in');const hp=B.hp;hurtBar(B,999);if(BARS.has(i)||!doorOpen[i])bad.push(H.look+' never gave');else{const p1=findPath(i%MW*TS+16,(i/MW|0)*TS+16,q.x,q.y);if(!p1)bad.push(H.look+' blocked after '+o.kind)}fights.push(hp);done++}}}
 ok('furniture can be shoved against plenty of doors',done>25,done+' of '+tried+' door sides');ok('it never walls you in or blocks the way for good',!bad.length,bad.slice(0,6));out.push('     strength, lightest to heaviest: '+Math.min(...fights)+' to '+Math.max(...fights)+' (9 a blow)');
 // ---- saving
 clear();let SV=null;for(const H of HC1){for(const [x,y] of H.doors){const i=idx(x,y);if(bIdx[i]!==H.at.ground[2]||BARS.has(i))continue;for(const d of [MW,-MW]){const [a,c]=T2(i+d);if(!passZ(a,c)||map[i+d]!==T.FLOOR||SV)continue;clear();doorOpen[i]=0;const q=navPt(a,c);P.x=q.x;P.y=q.y;SHOVE_AT=-9;if(shoveOffer()&&shoveDoor()&&P.shoving){const o=P.shoving.o;step(6,()=>!P.action);if(BARS.has(i))SV={i,o,x:o.x,y:o.y,hp:BARS.get(i).hp}}}}if(SV)break}
 winSmash(w0);doorNow(d0).max=1;hurtBar(BARS.get(SV.i),10);SV.hp-=10;window.WSAVE=JSON.stringify(buildSave());const hx=SV.o;clear();const gone=!BARS.has(SV.i)&&(hx.x!==SV.x||hx.y!==SV.y);applySave(JSON.parse(window.WSAVE));
 ok('a save brings back the furniture, the broken window and the sprung door',gone&&BARS.has(SV.i)&&Math.abs(hx.x-SV.x)<2&&Math.abs(hx.y-SV.y)<2&&Math.round(BARS.get(SV.i).hp)===Math.round(SV.hp)&&BROKE.has(w0.i)&&doorNow(d0).max===1,[BARS.has(SV.i),hx.x-SV.x,BARS.get(SV.i)&&BARS.get(SV.i).hp,SV.hp]);
 {const s=JSON.parse(window.WSAVE);delete s.ways;let e=null;try{applySave(s)}catch(x){e=x.message}ok('a save from before this still loads',!e&&!BROKE.size,e)}
 window.WAYT={w0,d0,ix,iy,ox,oy};CHEAT.god=true;running=false;return out})()`);
console.log(out.join('\n'));
const shot=async(name,code)=>{await ev(`(()=>{${code};render();render()})()`);await p.waitForTimeout(1800);await ev('render()');await p.screenshot({path:OUT+'/out_ways_'+name+'.png'})};
const base=`running=false;Z.length=0;loadWays(null);clock=13;P.lvl=null;P.dead=false;P.action=null;P.climb=null;const go=(x,y)=>{P.x=P.lx=x*TS+16;P.y=P.ly=y*TS+16;mouse.wx=P.x+60;mouse.wy=P.y};`;
await shot('bank',base+'go(237,1494)');await shot('west',base+'go(174,1493)');await shot('elm',base+'go(196,1427)');
await shot('window',base+`const w=WAYT.w0;winSmash(w);go(w.ix+(w.ax==='x'?Math.sign(w.ix-w.x)*2:0),w.iy-(w.ax==='y'?2:0));const z=newZombie(w.x*TS+16,w.y*TS+16);Object.assign(z,{kind:'walker',crawler:false,dormant:false,state:'chase',art:null});z.climb={w,a:{x:w.ox*TS+16,y:w.oy*TS+16},m:{x:w.x*TS+16,y:w.y*TS+16},b:{x:w.ix*TS+16,y:w.iy*TS+16},t:.5};z.dir=Math.atan2(w.iy-w.oy,w.ix-w.ox)`);
await shot('front',base+`const H=HOUSES.find(H=>H.look==='pyramid122');for(const w of H.b.wins||[])winSmash(w,w.ix%2?'up':0);go(H.b.x+5,H.b.y+H.b.h+4)`);
console.log('errors',errs.length,errs.slice(0,4));await b.close()})();
