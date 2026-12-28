// ---------- one hit ----------
// A test of one thing: does it feel good to hit somebody once with something heavy. Branch one-hit only. The build opens straight into it and nothing here is saved.
// One room (the farmhouse kitchen, cleared), one ordinary zombie, a wall, a table, a sledgehammer. None of the game's own fighting, stamina, wounds or dead run while it is on: this file is the whole of it.
// Keys 1 to 7 turn each part of the blow off and on, 0 all of them, so they can be felt one at a time.
const OH={on:true,fx:{freeze:1,shake:1,zoom:1,sound:1,fast:1,body:1,slam:1},s:'idle',t:0,aim:0,frz:0,age:9,dir:0,pow:0,z:null,grab:null,over:0,txt:'',room:null,down:false,hits:0,shoveT:0,stag:0,zoomed:0};
const OH_CFG={raise:.45,strike:.06,slow:.3,rec:.7,moveAt:.3,shoveAt:.22,reach:64,half:.62,near:96,step:13,hold:.42,
  freeze:.08,shake:4,shakeT:.17,zoom:.055,zoomIn:.035,zoomT:.34,
  hp:3,back:21,backT:.17,look:31,stag:[.8,1.3],fold:1.75,catchT:.27,walk:74,warn:.95,swipe:{at:50,reach:64,dmg:30,rec:.95},
  slide:330,shove:{d:58,back:34,t:.75,cd:.5},bite:[.8,12],free:3};
const OH_FX=[['freeze','freeze'],['shake','shake'],['zoom','zoom'],['sound','crack'],['fast','fast strike'],['body','body reacts'],['slam','wall and table hurt']];
Object.assign(SFX,{
  // the crack: a hard edge with nothing before it, bone under that, and the weight of the head last
  oh_crack:(t,v,p)=>{nz(t,.018,{type:'highpass',f:3400,v:1.05*v,a:.0005,pan:p});nz(t,.05,{type:'bandpass',f:1750,q:1.1,v:.95*v,a:.0005,pan:p});tn(t,.035,{w:'square',f:820,f2:190,v:.3*v,pan:p});nz(t+.012,.07,{type:'bandpass',f:900,q:2.5,v:.55*v,pan:p});tn(t+.002,.2,{f:128,f2:38,v:.95*v,pan:p});nz(t+.05,.06,{type:'bandpass',f:2300,q:3,v:.16*v,pan:p})},
  oh_wall:(t,v,p)=>{tn(t,.24,{f:92,f2:34,v:.9*v,pan:p});nz(t,.12,{type:'lowpass',f:520,v:.8*v,pan:p});nz(t+.03,.3,{type:'bandpass',f:1300,q:.8,v:.1*v,a:.03,pan:p})},
  oh_table:(t,v,p)=>{nz(t,.03,{type:'bandpass',f:1500,q:1.5,v:.75*v,pan:p});tn(t,.12,{w:'triangle',f:240,f2:110,v:.6*v,pan:p});tn(t,.18,{f:98,f2:44,v:.6*v,pan:p});for(const [d,f] of [[.07,620],[.12,540],[.2,480]])nz(t+d,.035,{type:'bandpass',f,q:4,v:.28*v,pan:p})},
  oh_swing:(t,v,p)=>{nz(t,.11,{type:'bandpass',f:380,f2:1500,q:1.1,v:.42*v,a:.012,pan:p})},
  oh_set:(t,v,p)=>{nz(t,.05,{type:'bandpass',f:420,q:1.5,v:.16*v,pan:p});tn(t,.05,{f:110,f2:80,v:.1*v,pan:p})}});
const ohCos=(a,b)=>Math.abs(angDiff(a,b));

// ---- the room
function ohRoom(){const H=HOUSES[0],[hx,hy]=H.at.ground,R0={x:hx+5,y:hy+5,w:8,h:7},inR=o=>o.tx>=R0.x-1&&o.tx<=R0.x+R0.w&&o.ty>=R0.y-1&&o.ty<=R0.y+R0.h;
  for(const L of [containers,decos])for(let i=L.length-1;i>=0;i--)if(inR(L[i])&&L[i].art!=='Table')L.splice(i,1);
  for(const b of BAR_ALL)if(b.H===H)barOff(b);for(const [a,b] of H.doors)doorOpen[idx(a,b)]=0;rebuildSolid();OH.H=H;OH.room=R0}
function ohRound(){const R0=OH.room;Z.length=G.length=OUTLAWS.length=0;ZFALL.length=items.length=parts.length=floats.length=msgs.length=rings.length=0;
  for(let y=Math.floor((R0.y-3)*TS/FCS);y<=Math.floor((R0.y+R0.h+3)*TS/FCS);y++)for(let x=Math.max(0,Math.floor((R0.x-3)*TS/FCS));x<=Math.floor((R0.x+R0.w+3)*TS/FCS);x++){const h=FCH[y*FCX+x];if(h&&(h.log.length||h.pend&&h.pend.length)){h.g=h.c=null;h.job=null;h.log=[];h.pend=[]}}
  const x=(R0.x+2)*TS,y=(R0.y+5.3)*TS;Object.assign(P,{x,y,lx:x,ly:y,hp:100,st:100,stMax:100,tired:false,dead:false,atk:null,charge:null,dodge:null,downT:0,stumble:0,stag:0,shoveT:0,action:null,crouch:false,stowed:false,drawT:0,slot:0,hurt:0,lampOn:false,grime:.1,wounds:[],moving:false,blocking:false,lvl:null,aiming:false});P.grabs.length=0;
  W[0]=makeMelee('sledge');W[0].owned=true;Object.assign(OH,{s:'idle',t:0,frz:0,age:9,grab:null,over:0,txt:'',down:false,hits:0,shoveT:0,stag:0});
  newZombie((R0.x+6.4)*TS,(R0.y+1.6)*TS);const z=OH.z=Z[0];if(OH.look){z.look=OH.look;z.zx=OH.zx}else{OH.look=z.look;OH.zx=z.zx}      // always the same one: only the blow should change
Object.assign(z,{kind:'walker',profile:'standard',weapon:null,art:null,hp:80,maxHp:80,spd:1,r:12,sc:1,style:'',lucid:false,state:'chase',tgt:P,crawler:false,limp:0,dir:Math.PI,path:[],oh:{s:'walk',t:0,left:OH_CFG.hp,mv:null,a:0}});z.zx.oneArm=false;OH.warm=OH.warm||0}
// the pictures a blow needs, made before it lands: the freeze has to hold the right one
const OH_WARM=['stag1','stag2','stag3','thrown','fold1','fold2','foldt','tell','after','catch'].flatMap(k=>[0,1,2,3,4,5,6,7].map(d=>[k,d]));
function ohWarm(){const z=OH.z;if(!z||!z.oh||OH.warm>=OH_WARM.length||!folkReady('fists')||!folkReady('hoe'))return;const o=z.oh,F=zedFitOf(z);for(let n=0;n<3&&OH.warm<OH_WARM.length;n++){const [k,d]=OH_WARM[OH.warm++],f=(s,x)=>{z.oh={s,t:1,d:1.2,a:0,mv:null,...x};return ohPose(z)},q=k==='stag1'?f('stag',{mv:{t:0,d:1}}):k==='stag2'?f('stag',{mv:{t:.9,d:1}}):k==='stag3'?f('stag',{t:.1}):k==='fold1'?f('fold',{t:.1}):k==='fold2'?f('fold'):k==='foldt'?f('fold',{table:1}):f(k);if(q)folkCell(F,q.id,d,q.up,q.leg||0,0,q.o||{},1)}z.oh=o}

// ---- the blow
const ohSfx=(n,v,z)=>{if(OH.fx.sound)sfx(n,v,z.x,z.y)};
// every step costs one call. pow: how much of the freeze, shake and zoom this one gets
function ohFeel(a,pow){OH.dir=a;OH.pow=pow;OH.age=0;if(OH.fx.freeze)OH.frz=OH_CFG.freeze*(pow>=1?1:.5)}
function ohStop(x,y,ux,uy,r,max){for(let i=2;i<=max;i+=2){const X=x+ux*i,Y=y+uy*i;if(!footFree(X,Y,r)||tAt(Math.floor((X+ux*r)/TS),Math.floor((Y+uy*r)/TS))===T.DOOR)return i-2}return -1}
function ohHit(z){const C=OH_CFG,a=OH.aim,o=z.oh,ux=Math.cos(a),uy=Math.sin(a);OH.hits++;o.left-=1;o.a=a;o.n=(o.n||0)+1;
  ohSfx('oh_crack',1.25,z);sfx('zhurt',.6,z.x,z.y);ohFeel(a,1);
  for(let i=0;i<6;i++){const q=a+(Math.random()-.5)*1.1,v=R(50,150);parts.push({x:z.x+ux*4,y:z.y-R(26,46),vx:Math.cos(q)*v,vy:Math.sin(q)*v-20,l:R(.15,.3),c:i%2?'#8a8070':'#5a4c40'})}
  if(!OH.fx.body){o.v=C.slide;if(o.left<=0)return ohDie(z);ohGo(z,'slide',1);return}
  const at=ohStop(z.x,z.y,ux,uy,z.r-1,C.look);
  if(at>=0&&OH.fx.slam){o.mv={x:z.x,y:z.y,tx:z.x+ux*at,ty:z.y+uy*at,t:0,d:.05,slam:1,table:ohTable(z.x+ux*(at+14),z.y+uy*(at+14))};ohGo(z,'thrown',9);return}
  if(o.left<=0)return ohDie(z);
  const b=at>=0?Math.max(0,at-1):C.back;o.mv={x:z.x,y:z.y,tx:z.x+ux*b,ty:z.y+uy*b,t:0,d:C.backT};
  if(o.n>1)ohGo(z,'fold',C.fold*.85);else ohGo(z,'stag',C.stag[0]+Math.random()*(C.stag[1]-C.stag[0]))}
const ohTable=(x,y)=>{const l=BOXAT.get(idx(x/TS|0,y/TS|0));return !!l&&l.some(b=>x>b.x0-12&&x<b.x1+12&&y>b.y0-12&&y<b.y1+12)};
function ohSlam(z,m){const o=z.oh;if(!m.soft)o.left-=1;sfx(m.table?'oh_table':'oh_wall',OH.fx.sound?1.1:0,z.x,z.y);ohFeel(o.a,.55);for(let i=0;i<7;i++)parts.push({x:z.x+Math.cos(o.a)*12+R(-5,5),y:z.y-R(8,34)+Math.sin(o.a)*8,vx:-Math.cos(o.a)*R(10,70)+R(-30,30),vy:-R(5,60),l:R(.25,.6),c:m.table?'#7a5c3e':'#9a8f7a'});
  if(o.left<=0)return ohDie(z);o.table=m.table;ohGo(z,'fold',m.soft?OH_CFG.fold*.7:OH_CFG.fold)}
function ohDie(z){Z.length=0;sfx('zdie',.9,z.x,z.y);sfx('crunch',1,z.x,z.y);z.oh=null;z.dir=z.dir;zFall(z,OH.aim);OH.over=now+2.2;OH.txt=`Down in ${OH.hits}.`}
function ohGo(z,s,t){const o=z.oh;o.s=s;o.t=o.d=t;if(s!=='fold')o.table=0}

// ---- the zombie. It walks at you, and it has one slow swipe. Everything else it does is because of something you did
function ohMind(z,dt){const o=z.oh,C=OH_CFG,dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy)||1,face=k=>{z.dir+=angDiff(Math.atan2(dy,dx),z.dir)*Math.min(1,dt*k)};o.t-=dt;
  if(o.mv){const m=o.mv;m.t+=dt;const u=Math.min(1,m.t/m.d),e=m.slam?u:1-(1-u)**2;z.x=m.x+(m.tx-m.x)*e;z.y=m.y+(m.ty-m.y)*e;if(u>=1){o.mv=null;if(m.slam){ohSlam(z,m);return}sfx('zstep',1,z.x,z.y)}}      // one step, set down, and then it stays put
  if(P.dead||OH.over)return;
  if(o.s==='slide'){const x=z.x,y=z.y,v=o.v;moveCircle(z,Math.cos(o.a)*v*dt,Math.sin(o.a)*v*dt,true);if(OH.fx.slam&&v>90&&Math.hypot(z.x-x,z.y-y)<v*dt*.4){o.v=0;ohSlam(z,{table:ohTable(z.x+Math.cos(o.a)*14,z.y+Math.sin(o.a)*14)});return}o.v*=Math.pow(.86,dt*60);if(o.t<=0)ohGo(z,'walk',0);return}
  if(o.s==='stag'||o.s==='fold'){if(o.t<=0){if(d<70&&o.s==='stag')ohGo(z,'catch',C.catchT);else ohGo(z,'walk',0)}return}
  if(o.s==='catch'){face(9);if(o.t<=0){if(d<66)ohGrab(z);else ohGo(z,'walk',0)}return}
  if(o.s==='grab'){const a=o.ga;z.x=P.x+Math.cos(a)*19;z.y=P.y+Math.sin(a)*15;z.dir=a+Math.PI;if(o.t<=0){o.t=C.bite[0];ohHurt(C.bite[1],z.dir,1)}return}
  if(o.s==='tell'){if(o.t>.2)face(7);if(o.t<=0){z.dir=o.a=Math.atan2(dy,dx);if(d<C.swipe.reach)ohHurt(C.swipe.dmg,o.a);sfx('swing',1,z.x,z.y);ohGo(z,'after',C.swipe.rec)}return}
  if(o.s==='after'){if(o.t<=0)ohGo(z,'walk',0);return}
  if(o.s==='lurch'){z.dir=Math.atan2(dy,dx);const m=Math.min(420*dt,Math.max(0,d-22));moveCircle(z,dx/d*m,dy/d*m,true);if(d<30||o.t<=0){if(d<44)ohGrab(z);else ohGo(z,'walk',0)}return}
  face(6);if(d<=C.swipe.at){ohGo(z,'tell',C.warn);sfx('nf_slam',.9,z.x,z.y);return}if(!goAround(z,P.x,P.y,C.walk,dt))steer(z,P.x,P.y,C.walk,dt)}
function ohGrab(z){ohGo(z,'grab',.55);z.oh.ga=Math.atan2(z.y-P.y,z.x-P.x);z.oh.mv=null;OH.grab={n:0,z};OH.s='idle';P.charge=null;P.atk=null;sfx('grab');sfx('nf_grab',.8,z.x,z.y)}
function ohHurt(n,a,held){P.hp-=n;P.hurt=.35;P.hitA=a;sfx(held?'bite':'hurt');if(held)sfx('hurt',.6);if(!held){P.charge=null;P.atk=null;OH.s='idle';OH.stag=now+.35;const f=ohStop(P.x,P.y,Math.cos(a),Math.sin(a),P.r-1,12);const m=f<0?10:f;P.x+=Math.cos(a)*m;P.y+=Math.sin(a)*m}
  if(P.hp<=0){P.hp=0;P.dead=true;P.deadT=99;OH.over=now+1.9;OH.txt='It got you.';OH.grab=null;sfx('die')}}

// ---- you
function ohYou(dt){const C=OH_CFG,z=OH.z&&Z.includes(OH.z)?OH.z:null,d=z?Math.hypot(z.x-P.x,z.y-P.y):1e9,za=z?Math.atan2(z.y-P.y,z.x-P.x):0;let mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0);const l=Math.hypot(mx,my);if(l){mx/=l;my/=l}
  OH.t+=dt;const free=!OH.grab&&!(OH.stag>now);let sp=free?145:0;
  if(OH.s==='idle'||OH.s==='raise'||OH.s==='held'){P.aim=Math.atan2(mouse.wy-(P.y-24),mouse.wx-P.x);if(z&&Math.hypot(mouse.wx-z.x,mouse.wy-(z.y-28))<44)P.aim=za}
  if(OH.s==='idle'){if(OH.down&&free&&!(OH.shoveT>now)){OH.s='raise';OH.t=0;P.charge={w:W[0],t:0,full:C.raise,rung:false};sfx('cloth',.7)}}
  else if(OH.s==='raise'){sp*=C.hold;P.charge.t=Math.min(OH.t,C.raise*.59);if(!OH.down){OH.s='idle';P.charge=null}else if(OH.t>=C.raise){OH.s='held';P.charge.t=C.raise;sfx('oh_set',1)}}
  else if(OH.s==='held'){sp*=C.hold;P.charge.t=C.raise;if(!OH.down){OH.s='strike';OH.t=0;OH.aim=z&&d<C.reach+22&&ohCos(za,P.aim)<C.half+.25?za:P.aim;P.aim=OH.aim;P.charge=null;const D=OH.fx.fast?C.strike:C.slow;P.atk={id:++atkSeq,weaponId:'sledge',weapon:W[0],aim:OH.aim,chg:1,quick:false,stage:OH.fx.fast?1:0,t:0,durs:[D*.5,D*.5,D,.34,C.rec-.34],reach:C.reach,arc:1.6,from:OH.aim-.8,to:OH.aim+.8,angle:OH.aim,startAngle:OH.aim,hitZ:new Set(),hitOutlaws:new Set()};sfx('oh_swing',1.1)}}
  else if(OH.s==='strike'){sp=0;const D=OH.fx.fast?C.strike:C.slow,k=P.atk,u=OH.t/D;k.stage=u<.5&&!OH.fx.fast?0:u<.5?1:2;k.t=0;{const f=ohStop(P.x,P.y,Math.cos(OH.aim),Math.sin(OH.aim),P.r-1,C.step),s=(f<0?C.step:f)/D*dt,room=z?d-30:99;const m=Math.max(0,Math.min(s,room));P.x+=Math.cos(OH.aim)*m;P.y+=Math.sin(OH.aim)*m}
    if(OH.t>=D){k.stage=2;OH.s='rec';OH.t=0;const ok=z&&d<=C.reach&&ohCos(za,OH.aim)<C.half&&los(P.x,P.y,z.x,z.y);if(ok)ohHit(z);else{const w=ohStop(P.x,P.y,Math.cos(OH.aim),Math.sin(OH.aim),4,34);sfx(w>=0?'oh_wall':'zstep',w>=0?.8:1,P.x,P.y);if(w>=0&&OH.fx.shake){OH.dir=OH.aim;OH.pow=.4;OH.age=0}
      if(z&&d<C.near&&['walk','tell','after','catch'].includes(z.oh.s)){z.oh.mv=null;ohGo(z,'lurch',.5);sfx('snarl',1,z.x,z.y)}}}}
  else if(OH.s==='rec'){sp=OH.t<C.moveAt?0:sp*.62;const k=P.atk;if(k){if(OH.t<.05)k.stage=2;else if(OH.t<.39){k.stage=3;k.t=OH.t-.05}else{k.stage=4;k.t=OH.t-.39}}if(OH.t>=C.rec){OH.s='idle';OH.t=0;P.atk=null}}
  if(l&&sp)moveCircle(P,mx*sp*dt,my*sp*dt,false)}
function ohShove(){if(P.dead||OH.over||OH.stag>now)return;const z=OH.z&&Z.includes(OH.z)?OH.z:null,S=OH_CFG.shove;
  if(OH.grab){P.swing=.14;sfx('shove',.6);if(++OH.grab.n>=OH_CFG.free){const a=z.oh.ga;OH.grab=null;ohPush(z,a)}else{sfx('cloth',1)}return}
  if(OH.shoveT>now||OH.s==='strike'||OH.s==='rec'&&OH.t<OH_CFG.shoveAt)return;OH.shoveT=now+S.cd;OH.s='idle';OH.t=0;P.charge=null;P.atk=null;P.swing=.16;sfx('shove');if(!z)return;const d=Math.hypot(z.x-P.x,z.y-P.y),a=Math.atan2(z.y-P.y,z.x-P.x);if(d<S.d&&ohCos(a,P.aim)<1.1)ohPush(z,a)}
function ohPush(z,a){const S=OH_CFG.shove,o=z.oh,ux=Math.cos(a),uy=Math.sin(a),was=o.s==='fold';o.a=a;z.grabbing=false;const at=ohStop(z.x,z.y,ux,uy,z.r-1,S.back+8);sfx('thud',.6,z.x,z.y);if(at>=0){o.mv={x:z.x,y:z.y,tx:z.x+ux*at,ty:z.y+uy*at,t:0,d:.1,slam:1,soft:1,table:ohTable(z.x+ux*(at+14),z.y+uy*(at+14))};ohGo(z,'thrown',9)}else{o.mv={x:z.x,y:z.y,tx:z.x+ux*S.back,ty:z.y+uy*S.back,t:0,d:.26};ohGo(z,was?'fold':'stag',Math.max(S.t,was?o.t:0));o.s=was?'fold':'stag'}}

// ---- one frame. The freeze stops the two of them and the room; the shake, the zoom and the sound go on through it
function ohFrame(dt){OH.age+=dt;ohView();ohWarm();if(OH.frz>0){OH.frz-=dt;return}
  now+=dt;clock=17.6;if(OH.over&&now>OH.over){ohRound();return}
  if(!P.dead&&!(OH.over&&!OH.z))ohYou(dt);for(const z of [...Z])ohMind(z,dt);
  if(OH.z&&Z.includes(OH.z)&&!OH.grab&&!['lurch','thrown'].includes(OH.z.oh.s)){const z=OH.z,dx=P.x-z.x,dy=P.y-z.y,d=Math.hypot(dx,dy)||1,m=P.r+z.r+2;if(d<m)moveCircle(P,dx/d*(m-d),dy/d*(m-d),false)}      // you give way, not it: a planted one stays where it is
  if(P.swing>0)P.swing-=dt;if(P.hurt>0)P.hurt-=dt;
  for(const e of [P,...Z]){const m=Math.hypot(e.x-e.lx,e.y-e.ly);e.moving=m>.2&&!(e.oh&&e.oh.mv);if(e.moving)e.walk+=m;e.lx=e.x;e.ly=e.y;e.rs=(e.rs||0)*.8+m/Math.max(dt,1e-4)*.2;e.running=false}
  if(P.moving){OH.st=(OH.st||0)-dt;if(OH.st<=0){OH.st=.42;sfx(surfOf(P.x,P.y),.5)}}
  for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.9;p.vy*=.9;if((p.l-=dt)<=0)parts.splice(i,1)}}
// small: a jolt the way the blow went and back, not a rattle
function ohCam(){const u=OH.age/OH_CFG.shakeT;if(!OH.fx.shake||u>=1)return[0,0];const k=(1-u)**2*OH_CFG.shake*OH.pow,w=Math.cos(OH.age*88);return[Math.cos(OH.dir)*k*w+(Math.random()-.5)*k*.5,Math.sin(OH.dir)*k*w*.8+(Math.random()-.5)*k*.5]}
function ohView(){if(VIEW.rest)return;const C=OH_CFG,a=OH.age;let k=0;if(OH.fx.zoom&&a<C.zoomT)k=a<C.zoomIn?a/C.zoomIn:a<.1?1:1-smooth01((a-.1)/(C.zoomT-.1));if(!k&&!OH.zoomed)return;OH.zoomed=k>0;VIEW.z=VIEW.to*(1+C.zoom*OH.pow*k);viewNow()}
const smooth01=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};

// ---- how it looks
// the hammer has to be seen to land: he is drawn over it while the blow is in it
const ohFront=()=>OH.on&&OH.z&&(OH.s==='strike'||OH.s==='rec'&&OH.t<.2)&&Math.abs(OH.z.y-P.y)<15?Math.max(P.y,OH.z.y+1):P.y;
function ohPose(z){const o=z.oh,e=o.d-o.t;if(o.s==='grab'||o.s==='lurch'||o.s==='catch')return{id:'hoe',up:'as',leg:o.s==='lurch'?3:0,o:{shout:1}};
  // the head goes back first, whatever happens next. Then it doubles over, or a knee goes
  if(o.s==='thrown'||o.mv&&(o.s==='stag'||o.s==='fold'))return{id:'fists',up:'pg',leg:!o.mv||o.mv.t<o.mv.d*.55?5:0,o:{sink:2,ang:-35,stoop:-4}};
  if(o.s==='slide')return{id:'fists',up:'pg',o:{sink:2}};
  if(o.s==='stag')return o.t<.24?{id:'fists',up:'pj',o:{stoop:1}}:{id:'fists',up:'pg',o:{sink:8,stoop:8,ang:45}};
  if(o.s==='fold')return o.t<.28?{id:'fists',up:null,o:{sink:8,stoop:10,ang:55}}:o.table?{id:'hoe',up:'af',o:{sink:10,stoop:6,ang:40}}:{id:'hoe',up:'af',o:{kneel:1,stoop:8,ang:45}};
  if(o.s==='tell')return{id:'hoe',up:'ah',o:{shout:1,ang:-6}};if(o.s==='after')return e<.16?{id:'hoe',up:'as',leg:4,o:{shout:1,ang:8,sink:3}}:{id:'hoe',up:'af',o:{sink:1}};return null}
function ohLean(z){const o=z.oh,e=o.d-o.t,c=Math.cos(o.a),s=Math.sin(o.a),j=Math.max(0,1-e/.22);if(o.s==='stag'||o.s==='fold')return[c*7*j+(o.s==='fold'&&o.table?c*9:0),s*4*j+(o.s==='fold'&&!o.table?2:0)+(o.t<.3?0:Math.sin(now*8))];if(o.s==='thrown')return[c*8,s*4,.32,c>=0?1:-1];if(o.s==='tell'){const u=clamp(e/o.d,0,1);return[-Math.cos(z.dir)*8*Math.min(1,u*1.8)+(u>.7?Math.round(Math.sin(now*60)):0),-Math.sin(z.dir)*4*Math.min(1,u*1.8)-3*u]}if(o.s==='after'&&e<.2)return[Math.cos(z.dir)*8,Math.sin(z.dir)*4];if(o.s==='grab')return[Math.sin(now*24)*1.5,0];return null}
function ohHUD(){const y=VH-30,W1=VW-40;ctx.textBaseline='alphabetic';ctx.fillStyle='rgba(8,7,6,.72)';ctx.fillRect(0,VH-58,VW,58);
  let x=24;ctx.font='600 15px '+(getComputedStyle(document.body).fontFamily||'monospace');ctx.textAlign='left';for(let i=0;i<OH_FX.length;i++){const [k,n]=OH_FX[i],on=OH.fx[k],t=`${i+1} ${n}`;ctx.fillStyle=on?'#e8dcc4':'#6b6256';ctx.fillText(t,x,y);const w=ctx.measureText(t).width;if(!on){ctx.fillRect(x+ctx.measureText(`${i+1} `).width,y-5,w-ctx.measureText(`${i+1} `).width,2)}x+=w+22}ctx.fillStyle='#958c7c';ctx.fillText('0 all',x,y);
  ctx.font='400 14px '+(getComputedStyle(document.body).fontFamily||'monospace');ctx.fillText('Hold left mouse to raise, let go to strike     F shove     WASD move     T restart',24,VH-10);
  if(OH.txt||OH.grab){ctx.textAlign='center';ctx.font='600 20px '+(getComputedStyle(document.body).fontFamily||'monospace');ctx.fillStyle='#c9bda4';ctx.fillText(OH.grab?'F  F  F':OH.txt,VW/2,64);ctx.textAlign='left'}
  ctx.fillStyle='rgba(8,7,6,.72)';ctx.fillRect(22,20,184,14);ctx.fillStyle='#8a3024';ctx.fillRect(24,22,180*clamp(P.hp/100,0,1),10)}

// ---- the way in. No menu, no save
addEventListener('keydown',e=>{if(!OH.on||!running||e.code==='Escape')return;if(/^Key[WASD]$|^Arrow|^Equal$|^Minus$/.test(e.code))return;if(e.ctrlKey||e.code.startsWith('F')&&e.code!=='F2')return;e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;ohWake();
  if(e.code==='KeyT')ohRound();else if(e.code==='KeyF')ohShove();else if(e.code==='Digit0'){const any=Object.values(OH.fx).some(v=>v);for(const k in OH.fx)OH.fx[k]=any?0:1}else if(/^Digit[1-7]$/.test(e.code)){const k=OH_FX[+e.code[5]-1][0];OH.fx[k]=OH.fx[k]?0:1}},true);
addEventListener('mousedown',e=>{if(!OH.on||!running)return;ohWake();if(e.button===0)OH.down=true},true);addEventListener('mouseup',e=>{if(e.button===0)OH.down=false},true);addEventListener('blur',()=>{OH.down=false});
function ohWake(){if(AC&&AC.state==='suspended')AC.resume()}
function ohBoot(){P.hardcore=false;P.radioOff=[];SLOT=0;W[1]=makeGun('bow');W[1].owned=false;started=true;initAudio();P.lvl=null;fixLook();cc.hidden=true;clearPlayerSprites();ohRoom();folkReady('hoe');folkReady('hammer');resume();mapBtn.hidden=true;ohRound()}
