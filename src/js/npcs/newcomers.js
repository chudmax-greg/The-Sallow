// ---------- newcomers: a traveller walks in with a written history, the Mayor reads it, and the town takes them or turns them away ----------
const VAGRANTS=[],BURNS=[],ARRIVE={t:700,list:[]},TOWN_CAP=50,PYRE={...NW.pyre};
let PRISONER=null,EXEC=null,BLEED=null,EXEC_A=null;const BODIES=[],THEFT={t:R(70,130)};
const NEW_FIRST=['Abel','Cora','Silas','Maud','Eli','Vera','Hoyt','Lena','Pike','Ada','Rufus','Nora','Clem','Ida','Otis','Ruth','Amos','Clara','Vance','Edie','Jeb','Mabel','Saul','Hattie','Wade','Opal','Gus','Pearl','Dock','Etta'];
const NEW_LAST=['Brant','Coyle','Marsh','Hobbs','Vance','Purdy','Kell','Otway','Sly','Rudd','Mercer','Doss','Frayne','Nye','Cade','Holloway','Stroud','Ware','Pike','Bode'];
function newProfile(vagrant){const s={guns:R(0,1),scav:R(0,1),farm:R(0,1),labor:R(0,1),meds:R(0,1)};
  if(vagrant){for(const k in s)s[k]=Math.random()<.2?1:0;return{s,score:0}}
  const strong=pick(['guns','scav','farm','labor','meds']);s[strong]=R(2,3);
  return{s,score:s.guns*3+s.scav*2.5+s.farm*2+s.labor*1.5+s.meds*2,strong}}
const profileText=p=>`guns ${p.s.guns} · salvage ${p.s.scav} · farming ${p.s.farm} · labour ${p.s.labor} · medicine ${p.s.meds}`;
function freshName(){for(let t=0;t<30;t++){const f=pick(NEW_FIRST),l=pick(NEW_LAST);if(!G.some(n=>n.first===f&&n.name.endsWith(l))&&!ARRIVE.list.some(a=>a.first===f))return[f,l]}return[pick(NEW_FIRST),pick(NEW_LAST)]}
function walkTo(o,tx,ty,sp,dt){o.repath=(o.repath||0)-dt;
  if(!o.path||!o.path.length||o.repath<=0){const far=Math.hypot(tx-o.x,ty-o.y)>40*TS;o.repath=far?6:1.5;o.path=findPath(o.x,o.y,tx,ty,passN,far?14000:3500)||[]}
  const wp=o.path[0];if(!wp){const dx=tx-o.x,dy=ty-o.y,d=Math.hypot(dx,dy);if(d>2){o.aim=Math.atan2(dy,dx);o.x+=dx/d*Math.min(d,sp*dt);o.y+=dy/d*Math.min(d,sp*dt)}return}
  const dx=wp.x-o.x,dy=wp.y-o.y,d=Math.hypot(dx,dy);if(d>1)o.aim=Math.atan2(dy,dx);
  if(d<=sp*dt){o.x=wp.x;o.y=wp.y;o.path.shift()}else{o.x+=dx/d*sp*dt;o.y+=dy/d*sp*dt}}
function spawnArrival(){const vagrant=Math.random()<.27&&VAGRANTS.length+(PRISONER?1:0)<2,[first,last]=freshName(),sex=Math.random()<.5?'f':'m';
  const a={id:NPC_ID++,first,last,sex,profile:newProfile(vagrant),vagrant,look:npcLook(sex,{pack:vagrant?0:1}),
    x:NW.road.x+R(-30,60),y:NW.road.y,aim:Math.PI/2,walk:0,moving:0,state:'walk',t:0,path:[],repath:0};
  ARRIVE.list.push(a);witness(a.x,a.y,`${first} ${last} turns in off the highway, looking for work.`)}
// how many people a house has room for: floor squares on the ground floor
const roomy=b=>b.beds||(b.beds=Math.max(1,inner(b).length));
function joinTown(a,role,title){const guards=G.filter(n=>n.guard).length;
  const n={id:NPC_ID++,name:`${a.first} ${a.last}`,first:a.first,title,role,look:a.look,x:a.x,y:a.y,r:11,aim:Math.PI/2,walk:0,lx:a.x,ly:a.y,
    home:{x:a.x,y:a.y},path:[],act:null,goal:null,idleT:0,wait:0,cd:Math.random(),hp:110,maxHp:110,threatT:0,alarmT:0,gun:null,gunCond:100,jit:Math.random()*.3,opened:[],talkT:0,li:0,inv:{},hunger:.2,newcomer:1,repath:0};
  const crowd=b=>G.filter(q=>q.homeB===b&&!q.dead).length/roomy(b),hb=[...NP_HOMES].sort((a,b)=>crowd(a)-crowd(b))[0];if(hb){const ins=inner(hb);if(ins.length){const t=pick(ins);n.home={x:t[0]*TS+16,y:t[1]*TS+16};n.homeB=hb}}
  if(role==='guard'){n.look=guardLook(a.sex);n.gun=pick(['win94','piperifle','coach','spring03']);n.maxHp=n.hp=230;n.guard=1;n.post=NP_POSTS[guards%4];n.postIdx=guards%4;n.shift=(guards%2)?[18,6]:[6,18];n.plan=guardPlan;n.partner=n}
  else if(role==='scav'){n.look=npcLook(a.sex,{bandolier:1,pack:1});n.gun=pick(['coach','win94','piperifle']);n.maxHp=n.hp=130;n.scav=1;n.plan=sched([[7,8,'square'],[8,15,'loot'],[15,17,'street'],[17,23,'tavern']]);n.inv={food:2,bandages:1,scrap:2};n.hunger=.2}
  else if(role==='farmer'){n.maxHp=n.hp=110;n.plan=sched([[6,12,'garden'],[12,13,'tavern'],[13,18,'garden'],[18,21,'tavern']])}
  else{n.maxHp=n.hp=110;n.plan=sched([[7,9,'street'],[9,16,'yard'],[16,19,'square'],[19,22,'tavern']])}
  n.last=a.last;n.lx=n.x;n.ly=n.y;G.push(n);socialJoin(n);return n}
function decideArrival(a,mayor){const p=a.profile;
  if(a.vagrant||p.score<4){bubble(mayor,'No trade, no papers, no room. Move on.');
    VAGRANTS.push({id:a.id,name:`${a.first} ${a.last}`,first:a.first,look:a.look,x:a.x,y:a.y,aim:0,walk:0,moving:0,hp:90,maxHp:90,hurtT:0,gun:null,
      askT:now+R(20,35),warn:0,warnT:0,calm:0,goal:null,path:[],repath:0});
    return}
  let role='resident',title='Labourer',job='a labourer';
  if(p.s.guns>=2){role='guard';title='Guard · new watch';job='a guard'}
  else if(p.s.scav>=2){role='scav';title='Scavenger';job='a scavenger'}
  else if(p.s.farm>=2){role='farmer';title='Farmhand';job='a farmhand'}
  joinTown(a,role,title);
  bubble(mayor,p.s.guns>=2?'We need rifles on the wall. You will do.':'A trade and a back. You will do.');addNews(`${a.first} ${a.last} signed on as ${job}.`,`Nobody knows where ${a.first} ${a.last} came from.`,null,mayor.x,mayor.y,300)}
function updArrivals(dt){ARRIVE.t-=dt;
  if(ARRIVE.t<=0){ARRIVE.t=R(24*HOUR,48*HOUR);if(G.filter(n=>!n.settlement&&!n.dead).length<TOWN_CAP&&ARRIVE.list.length<2)spawnArrival()}
  const mayor=G.find(n=>n.role==='mayor');
  for(let i=ARRIVE.list.length-1;i>=0;i--){const a=ARRIVE.list[i];
    if(a.state==='walk'){if(!mayor){a.state='leave';continue}
      walkTo(a,mayor.x,mayor.y+30,58,dt);const d=Math.hypot(a.x-mayor.x,a.y-mayor.y);
      if(d<72){a.state='talk';a.t=2.4;bubble(a,'It\'s all written down there, sir. What I can do.')}}
    else if(a.state==='talk'){a.aim=Math.atan2(mayor.y-a.y,mayor.x-a.x);a.t-=dt;if(a.t<=0){decideArrival(a,mayor);ARRIVE.list.splice(i,1)}}
    else{walkTo(a,NW.road.x,NW.road.y,62,dt);if(a.y<NW.road.y+40)ARRIVE.list.splice(i,1)}}}
function hurtVagrant(v,dmg,a){if(!VAGRANTS.includes(v))return;v.hp-=dmg;v.hurtT=now;blood(v.x,v.y,5,a||0);if(v.hp<=0){witness(v.x,v.y,`${v.name} is killed by the dead by the gate.`);coroner(v.name,v.x,v.y,true);const i=VAGRANTS.indexOf(v);if(i>=0)VAGRANTS.splice(i,1)}}
function hurtArrival(a,dmg,ang){if(!ARRIVE.list.includes(a))return;a.hp=(a.hp==null?100:a.hp)-dmg;a.hurtT=now;blood(a.x,a.y,5,ang||0);if(a.hp<=0){witness(a.x,a.y,`${a.first} ${a.last} is killed by the dead on the road.`);const i=ARRIVE.list.indexOf(a);if(i>=0)ARRIVE.list.splice(i,1);if(!nearTown(a.x,a.y)){const z=spawnZombie(false);if(z){z.x=z.sx=z.lx=a.x;z.y=z.sy=z.ly=a.y;z.turned=`${a.first} ${a.last}`;z.path=[]}}else coroner(`${a.first} ${a.last}`,a.x,a.y,true)}}
function shootVagrant(g,v){const a=Math.atan2(v.y-g.y,v.x-g.x);g.aim=a;g.shotT=now;
  {const m=folkMuzzle(g,a);flashes.push({x:m[0],y:m[1],l:.08})}tracers.push({x1:g.x,y1:g.y-22,x2:v.x,y2:v.y-22,l:.07});
  sfx('rifle',.9,g.x,g.y);blood(v.x,v.y,12,a);paintBlood(v.x,v.y+2,6);
  witness(v.x,v.y,`${g.first} shoots ${v.first} in the street.`);coroner(v.name,v.x,v.y);
  const i=VAGRANTS.indexOf(v);if(i>=0)VAGRANTS.splice(i,1)}
function tryTheft(){if(PRISONER||EXEC)return;if(!VAGRANTS.length)return;
  const v=VAGRANTS.find(x=>!x.wanted&&Math.hypot(x.x-MKT_AT.x,x.y-MKT_AT.y)<210);if(!v||Math.random()>.55)return;
  v.wanted=1;v.warn=0;
  witness(v.x,v.y,`${v.first} slips a tin of food under his coat at the produce stall.`,300);const by=G.filter(n=>!n.dead&&!n.settlement&&Math.hypot(n.x-v.x,n.y-v.y)<260)[0];if(by)bubble(by,pick(['Thief! Stop that one!','That one took from the stall!','Somebody grab him!']))}
function captureVagrant(v,g){const i=VAGRANTS.indexOf(v);if(i>=0)VAGRANTS.splice(i,1);
  PRISONER={name:v.name,first:v.first,look:v.look,id:v.id||NPC_ID++,hp:90,maxHp:90,x:CAGE.x,y:CAGE.y+6,aim:Math.PI/2,walk:0,moving:0,hurtT:0,gun:null,
    at:now+R(100,150),sentenced:false};
  witness(g.x,g.y,`${g.first} takes ${v.first} by the collar and walks him to the cage.`);addNews(`${v.first} is in the cage for stealing.`,`They put ${v.first} in the cage for nothing.`,null,g.x,g.y,500)}
function nearTown(x,y){const m=10*TS;return x>TOWN.x0*TS-m&&x<TOWN.x1*TS+m&&y>TOWN.y0*TS-m&&y<TOWN.y1*TS+m}
function coroner(name,x,y,silent){if(!nearTown(x,y))return false;
  if(!BURNS.some(b=>Math.hypot(b.x-PYRE.x,b.y-PYRE.y)<8&&b.l>20))BURNS.push({x:PYRE.x,y:PYRE.y,l:34});
  return true}
function pickExec(){const r=Math.random();return r<.7?'hang':r<.83?'behead':r<.95?'shot':'hands'}
function execGuard(){return (PATROL&&!PATROL.dead&&G.includes(PATROL))?PATROL:G.find(n=>n.guard&&!n.dead)||null}
function updBodies(){for(let i=BODIES.length-1;i>=0;i--){const b=BODIES[i];if(now<b.until)continue;
  coroner(b.name,b.x,b.y);BODIES.splice(i,1)}}
function finishExec(){const A=EXEC_A;if(!A)return;const name=A.name,m=A.meth;
  const line={hang:`They put the rope round ${name}'s neck and drop the platform. ${name} hangs.`,
    behead:`The executioner sets the block and swings once. ${name}'s head comes off.`,
    shot:`They turn ${name} around and shoot him in the back of the head.`,
    hands:`They chop both hands off ${name} and turn him loose. He will not get far.`}[m];
  witness(A.x,A.y,line,620);addNews(`They ${m==='hang'?'hanged':m==='hands'?'took the hands off':'put down'} ${name} in the square.`,`${name} never stole anything. They did it anyway.`,null,A.x,A.y,700);
  for(const c of A.cheer.slice(0,2))if(G.includes(c))bubble(c,pick(['About time.','That is what the law looks like.','One less mouth.','Hang the rest of them.']),A.cheer.indexOf(c)*1.5);
  if(m==='hang')BODIES.push({x:A.x,y:A.y,name,look:A.look,id:A.id,kind:'hang',meth:m,until:now+24*HOUR,ph:Math.random()*6});
  else if(m==='hands'){BLEED={name,first:A.first,look:A.look,id:A.id,x:A.x,y:A.y+20,t:now+45};witness(A.x,A.y,`${name} staggers south, leaving a trail in the dirt.`)}
  else BODIES.push({x:A.x,y:A.y+34,name,look:A.look,id:A.id,kind:'ground',meth:m,until:now+9,dir:1});
  PRISONER=null;EXEC=null;EXEC_A=null}
function updExecAnim(dt){const A=EXEC_A;A.t+=dt;const m=A.meth;
  if(m==='hang'){if(A.step===0&&A.t>=.55){A.step=1;sfx('bash',1,GALLOWS.x,GALLOWS.y)}if(A.t>=2.4)finishExec()}
  else if(m==='behead'){if(A.step===0&&A.t>=.55){A.step=1;sfx('swing',1,GALLOWS.x,GALLOWS.y)}if(A.step===1&&A.t>=.8){A.step=2;sfx('bash',1,GALLOWS.x,GALLOWS.y)}if(A.t>=2.2)finishExec()}
  else if(m==='shot'){if(A.step===0&&A.t>=.3){A.step=1;const g=execGuard();if(g){const a=Math.atan2(GALLOWS.y+16-g.y,GALLOWS.x-g.x);
      g.aim=a;g.shotT=now;{const m=folkMuzzle(g,a);flashes.push({x:m[0],y:m[1],l:.09})}tracers.push({x1:g.x,y1:g.y-22,x2:A.x,y2:A.y-20,l:.08});sfx('rifle',.9,g.x,g.y)}}if(A.t>=2.0)finishExec()}
  else{if(A.step===0&&A.t>=.5){A.step=1;sfx('swing',1,GALLOWS.x,GALLOWS.y)}if(A.step===1&&A.t>=.85){A.step=2;sfx('bash',1,GALLOWS.x,GALLOWS.y)}if(A.t>=2.0)finishExec()}}
function updExecution(dt){
  updBodies();
  if(BLEED){BLEED.y+=4*dt;if(Math.random()<.25)parts.push({x:BLEED.x+R(-6,6),y:BLEED.y,vx:0,vy:0,l:.4,c:'#7a1a12',glow:0});
    if(now>BLEED.t){BODIES.push({x:BLEED.x,y:BLEED.y,name:BLEED.name,look:BLEED.look,id:BLEED.id,kind:'ground',meth:'hands',until:now+9,dir:1});BLEED=null}}
  if(EXEC_A){updExecAnim(dt);return}
  if(EXEC){if(now<EXEC.at)return;const p=PRISONER;if(!p){EXEC=null;return}
    p.x=GALLOWS.x+(BODIES.some(b=>b.kind==='hang')?72:0);p.y=GALLOWS.y+16;p.anim=1;
    const g=execGuard();if(g){g.x=GALLOWS.x-56;g.y=GALLOWS.y+16;g.lx=g.x;g.ly=g.y;g.aim=Math.atan2(p.y-g.y,p.x-g.x);g.watchExec=now+4;g.goal={x:g.x,y:g.y};g.act='watch';g.needPath=true;g.path=[]}
    EXEC_A={t:0,step:0,meth:EXEC.method,look:p.look,id:p.id,name:p.name,first:p.first,x:p.x,y:GALLOWS.y,cheer:EXEC.cheer};
    return}
  if(!PRISONER)return;
  if(!PRISONER.sentenced&&now>PRISONER.at){PRISONER.sentenced=true;
    const m=G.find(x=>x.role==='mayor');
    bubble(m,'He stole from a shop in this town. He answers for it in the square. Everyone come and see.');
    const watch=G.filter(n=>!n.guard&&n.role!=='mayor'&&!n.dead&&Math.hypot(n.x-GALLOWS.x,n.y-GALLOWS.y)<1000).slice(0,4);
    for(const n of watch){n.watchExec=now+220;n.goal=spotOf(n,'watch');n.act='watch';n.needPath=true}
    EXEC={method:pickExec(),at:now+45,cheer:watch,name:PRISONER.name};
    }
}
function drawAxe(x,y,a){lc.save();lc.translate(x,y);lc.rotate(a);lc.strokeStyle='#0b0908';lc.lineWidth=6;lc.beginPath();lc.moveTo(0,0);lc.lineTo(44,0);lc.stroke();
  lc.strokeStyle='#7a5632';lc.lineWidth=4;lc.beginPath();lc.moveTo(0,0);lc.lineTo(44,0);lc.stroke();
  lc.fillStyle='#0b0908';lc.fillRect(36,-13,20,26);lc.fillStyle='#c6cace';lc.fillRect(38,-11,16,22);lc.fillStyle='#8a8e92';lc.fillRect(38,-11,16,4);lc.restore()}
// the condemned and the dead, drawn as the same people who walked in. (x,y) is where the feet are; a turns them about the feet
function layOut(c,x,y,a,al){if(!c)return;lc.save();lc.translate(x,y);if(a)lc.rotate(a);if(al)lc.globalAlpha=al;folkPut(c,0,0);lc.restore()}
function drawExecAnim(){const A=EXEC_A;if(!A)return;const [px,py]=scr(A.x,A.y+16),L=A.look,st=o=>folkStill(L,o);
  if(A.meth==='hang'){
    if(A.t<.55)layOut(st(),px,py);
    else{const [hx,hy]=scr(GALLOWS.x-8,GALLOWS.y-67),k=Math.min(1,(A.t-.55)/.4),drop=(1-k)*34,sw=Math.sin((A.t-.55)*8)*.14*Math.max(0,1-(A.t-.55)*.7);
      lc.save();lc.translate(hx,hy);lc.rotate(.12+sw);layOut(st(k<1?null:{dead:1}),0,61+drop);lc.restore()}}
  else if(A.meth==='behead'){
    if(A.t<.8){drawAxe(px-34,py-52,A.t<.55?-.9:-.9+(A.t-.55)/.25*1.7);layOut(st({sink:6}),px,py);folkStill(L,{nohead:1})}
    else{const k=Math.min(1,(A.t-.8)/.35);layOut(st({nohead:1}),px,py,Math.PI/2*k);
      folkHead(L,px+8+(A.t-.8)*40,py-6-Math.sin(Math.min(1,(A.t-.8)/.5)*Math.PI)*14,(A.t-.8)*2.4)}}
  else if(A.meth==='shot'){
    if(A.t<.3)layOut(st({d:4}),px,py);
    else{const k=Math.min(1,(A.t-.3)/.35);layOut(st({d:4,sink:k<.5?6:0}),px,py,Math.PI/2*k*k)}}
  else{
    if(A.t<.5)drawAxe(px-34,py-46,-.9);
    else if(A.t<.85)drawAxe(px-34,py-46,-.9+(A.t-.5)/.35*1.7);
    else if(A.t<1.2)drawAxe(px-34,py-40,-.9+(A.t-.85)/.35*1.7);
    layOut(st(A.t>=.5?{sink:4}:null),px,py);
    if(A.t>=.85){lc.fillStyle='#8a2a20';lc.fillRect(px-30,py-2,6,3);lc.fillRect(px+24,py-2,6,3)}}
}
function drawBody(b){const [x,y]=scr(b.x,b.y);
  if(b.kind==='hang'){const [hx,hy]=scr(GALLOWS.x-8,GALLOWS.y-67),sw=Math.sin(now*1.3+b.ph)*.06;
    lc.save();lc.translate(hx,hy);lc.rotate(.12+sw);layOut(folkStill(b.look,{dead:1}),0,61);lc.restore();return}
  const cut=b.meth==='behead',d=cut?0:[0,1,7,4][((b.look.seed|0)>>>2)%4];
  layOut(folkStill(b.look,{d,dead:1,nohead:cut?1:0,sink:cut?0:4}),x,y,b.dir>0?Math.PI/2:-Math.PI/2,.96);
  if(cut)folkHead(b.look,x+26,y-6,1.9)}
function drawBleed(){if(!BLEED)return;const [x,y]=scr(BLEED.x,BLEED.y);fshadow(x,y);drawFolk({x:BLEED.x,y:BLEED.y,aim:Math.PI/2,look:BLEED.look,id:BLEED.id},x,y,null)}
function updVagrants(dt){
  const patrol=PATROL&&!PATROL.dead&&G.includes(PATROL)?PATROL:null;const dayT=clock>=6&&clock<22;
  THEFT.t-=dt;if(THEFT.t<=0){THEFT.t=R(50,90);tryTheft()}
  for(const v of [...VAGRANTS]){v.walk+=dt*.6;v.moving=0;
    const nearPlayer=Math.hypot(P.x-v.x,P.y-v.y)<80;
    if(v.wanted){walkTo(v,NW.road.x,NW.road.y,40,dt);v.moving=1;
      const g=G.find(n=>n.guard&&!n.dead&&Math.hypot(n.x-v.x,n.y-v.y)<100);
      if(g){captureVagrant(v,g);continue}
      if(v.y<(NW.y-3)*TS){witness(v.x,v.y,`${v.first} slips out of the gate and is gone.`);VAGRANTS.splice(VAGRANTS.indexOf(v),1);continue}}
    else{
      if(!v.goal||Math.hypot(v.x-v.goal.x,v.y-v.goal.y)<10||now>(v.newGoal||0)){v.newGoal=now+R(18,34);
        v.goal=Math.random()<.45?{x:MKT_AT.x+R(-2,5)*TS,y:MKT_AT.y+R(2,6)*TS}:{x:NW.in.x+R(-1,2)*TS,y:NW.in.y+R(0,8)*TS}}
      walkTo(v,v.goal.x,v.goal.y,v.calm>now?22:30,dt);v.moving=1;
      if(patrol&&dayT&&!nearPlayer&&!(v.calm>now)){const dg=Math.hypot(patrol.x-v.x,patrol.y-v.y);
        if(dg<70){v.aim=Math.atan2(patrol.y-v.y,patrol.x-v.x);
          if(v.warn===0){v.warn=1;v.warnT=now+14;bubble(patrol,'Mayor says move on. Get a job or get gone.')}
          else if(v.warn===1&&now>v.warnT){v.warn=2;v.warnT=now+14;bubble(patrol,'Last time I say it.')}
          else if(v.warn===2&&now>v.warnT){shootVagrant(patrol,v);continue}}
        else if(dg<600&&(now-(patrol.repT||0)>2)){patrol.repT=now;patrol.goal={x:v.x,y:v.y+10};patrol.needPath=true;patrol.act='street'}}}
    if(now>v.askT&&v.calm<=now&&!nearPlayer&&Math.hypot(P.x-v.x,P.y-v.y)<170){v.askT=now+R(35,60);
      bubble(v,pick(['Spare a drink?','Got a bottle on you?','Any laudanum? I will pay you back.','Just one drink.','Something for the pain?']))}}
  for(let i=BURNS.length-1;i>=0;i--){BURNS[i].l-=dt;if(BURNS[i].l<=0)BURNS.splice(i,1)}
}
function assignPatrol(){const gs=G.filter(n=>n.guard&&!n.dead);PATROL=gs.length?gs[R(0,gs.length-1)]:null;
  }
PATROL=G.filter(n=>n.guard)[0]||null;if(PATROL)PATROL.patrolWeek=1;
