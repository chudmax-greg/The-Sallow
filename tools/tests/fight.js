// Scripted fights, run by the game's own clock, to compare one build with another. GAME=path/to.html PART=stand|away|shoot node fight.js (run the parts side by side)
// Each policy is a very plain player: 'stand' turns to face the nearest, 'walk' walks away, 'run' sprints away, 'shoot' plants and shoots bodies, 'legs' shoots legs, 'creep' shoots while backing away.
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(process.env.GAME||__dirname+'/../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));p.on('console',m=>m.type()==='error'&&errs.push(m.text().slice(0,400)));
await p.goto(GAME);await p.waitForTimeout(2500);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('begin').click());await p.waitForTimeout(1500);
await p.evaluate(k=>{window.FPART=k},process.env.PART||'');const out=await p.evaluate(()=>window.__game.ev(`(()=>{
 running=true;const res=[],dt=1/60,hp0=hurtPlayer;let hits=[];hurtPlayer=function(d,a){hits.push({t:now,a,d});P.hp=100;};
 let gx=0,gy=0;out:for(let y=1400;y<1560;y+=3)for(let x=120;x<240;x+=3){let ok=true;for(let j=-16;j<=16&&ok;j+=1)for(let i=-22;i<=22;i+=1)if(!passZ(x+i,y+j)||bIdx[idx(x+i,y+j)]>=0){ok=false;break}if(ok){gx=x*TS;gy=y*TS;break out}}
 if(!gx)return ['no open ground'];
 const keys=()=>{for(const k of ['KeyW','KeyA','KeyS','KeyD','ShiftLeft'])K[k]=false};
 const one=(n,pol,hour,secs)=>{Z.length=0;clock=hour;day=3;hits=[];P.x=P.lx=gx;P.y=P.ly=gy;P.hp=100;P.st=100;P.stMax=100;P.tired=false;P.dead=false;P.grabs.length=0;P.action=null;P.atk=null;P.grabImm=0;P.stag=0;P.stumble=0;P.downT=0;P.wounds&&(P.wounds.length=0);keys();mouse.aim=false;mouse.down=false;
  const L=[];for(let i=0;i<n;i++){const z=newZombie(gx+330+(i%3-1)*34,gy+(i/3|0)*34-17);if(z.kind==='runner'||z.kind==='brute'){z.kind='walker';z.profile='standard';z.style='flailer';z.spd=.9;z.hp=z.maxHp=95}z.dormant=false;if(L.length)z.mob=L[0].id;z.state='chase';z.tgt=P;z.lastSeen=now;z.lk={x:P.x,y:P.y};L.push(z)}
  const t0=now;let starts=[],was=new Map(),minD=1e9,both=0,fr=0,first=null,grabs=0,kills=0,gw=false,near=0;const sp={far:[],mid:[]};
  const gun=pol==='shoot'||pol==='legs'||pol==='creep';if(gun){W[1]=makeAnyGun?makeAnyGun('sw38'):W[1];W[1].owned=true;W[1].cond=100;W[1].loaded=6;P.slot=1;P.stowed=false;P.rounds=60}else P.slot=0;
  for(let s=0;s<secs/dt;s++){let best=null,bd=1e9;for(const z of Z){if(z.downT>0&&pol!=='shoot')continue;const d=Math.hypot(z.x-P.x,z.y-P.y);if(d<bd){bd=d;best=z}}keys();
   if(best){mouse.wx=best.x;mouse.wy=best.y-37;if(pol==='legs')mouse.wy=best.y-12;
    if(pol==='walk'||pol==='run'){K.KeyA=true;if(pol==='run')K.ShiftLeft=true;mouse.wx=P.x-100;mouse.wy=P.y-22}
    if(gun){mouse.aim=true;if(pol==='creep'){const a=Math.atan2(P.y-best.y,P.x-best.x);if(Math.cos(a)>.4)K.KeyD=true;if(Math.cos(a)<-.4)K.KeyA=true;if(Math.sin(a)>.4)K.KeyS=true;if(Math.sin(a)<-.4)K.KeyW=true}if(!P.grabs.length&&P.focus>(pol==='creep'?.3:.75)&&curW().loaded>0&&P.cd<=0)mouse.fresh=true;if(curW().jammed)curW().jammed=false;if(curW().loaded<=0&&!P.action)reload()}
    if(P.grabs.length&&s%40===0)tryShove()}
   P.st=Math.max(P.st,60);P.hp=100;const pos=Z.map(z=>[z,z.x,z.y,Math.hypot(z.x-P.x,z.y-P.y)]);const nz=Z.length;update(dt);hitStop=0;kills+=Math.max(0,nz-Z.length);
   for(const [z,x,y,d] of pos){const v=Math.hypot(z.x-x,z.y-y)/dt;if(z.state==='chase'&&!(z.stun>0)&&!(z.atk>0)&&v<400){if(d>230)sp.far.push(v);else if(d>100&&d<140&&v>1)sp.mid.push(v)}}
   let at=0;for(const z of Z){const a=z.atk>0||!!z.lunge;if(a)at++;if(a&&!was.get(z)){starts.push(now);if(first==null)first=now-t0}was.set(z,a)}if(at>1)both++;fr++;if(P.grabs.length&&!gw)grabs++;gw=!!P.grabs.length;const m=Math.min(1e9,...Z.map(z=>Math.hypot(z.x-P.x,z.y-P.y)));minD=Math.min(minD,m);if(s===(secs/dt|0)-1)near=m;if(!Z.length)break}
  const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
  return{first,n:starts.length,t:now-t0,hits:hits.length,side:hits.filter(h=>Math.abs(angDiff(h.a+Math.PI,P.aim))>1).length,both:both/fr,grabs,kills,near,far:av(sp.far),mid:av(sp.mid)}};
 const avg=(R0,k)=>{const v=R0.map(r=>r[k]).filter(x=>x!=null&&isFinite(x));return v.length?+(v.reduce((a,b)=>a+b,0)/v.length).toFixed(2):null};
 const go=(n,pol,hour,secs,reps)=>{const r=[];for(let i=0;i<reps;i++)r.push(one(n,pol,hour,secs));const o={fight:n+' '+pol+(hour>18?' night':' day')};for(const k of ['first','n','t','hits','both','grabs','kills','near','far','mid'])o[k]=avg(r,k);return o};
 const part=window.FPART||'';
 if(!part||part==='stand')for(const [n,h] of [[1,12],[2,12],[3,12],[5,12],[3,23]])res.push(go(n,'stand',h,25,10));
 if(!part||part==='away')for(const n of [1,3,5]){res.push(go(n,'walk',12,8,8));res.push(go(n,'run',12,4,8))}
 if(!part||part==='shoot'){for(const [n,h] of [[1,12],[2,12],[3,12],[5,12],[3,23]])res.push(go(n,'shoot',h,30,12));for(const n of [2,3])res.push(go(n,'legs',12,20,12));for(const n of [2,3,5])res.push(go(n,'creep',12,30,12))}
 hurtPlayer=hp0;running=false;return res})()`));
console.table(out);console.log('errors',errs.length,errs.slice(0,3));await b.close()})();
