// ---------- old habits ----------
// Some of the dead in Hollow Creek are still doing something they used to do. They do it until they notice somebody, and go back to it afterwards.
// A habit is a post in town-dead.js whose roll holds an 'h' for each of them. HABITS[post id].who[n] says where the nth one stands (pixels from the corner of the house), which way it faces, and what it does.
// A killed one never comes back, and nobody takes its place. It is always one of the ordinary dead: no tougher, no faster, nothing drawn over it to say it is special.
// What they say is a shared list per habit, in no order. Noah decides how they talk: ask him before writing more.
const HAB_CFG={hear:330,every:[5.5,11],again:.34,clear:.05,aware:.5,turn:[.5,1.7],after:[6,14]};
const HAB_UP=-Math.PI/2,HAB_DOWN=Math.PI/2;
const HABITS={
  church:{who:[{x:146,y:236,a:HAB_DOWN,do:'preach',sex:'m'},{x:118,y:298,a:HAB_UP,do:'pew'},{x:340,y:298,a:HAB_UP,do:'pew'},{x:180,y:354,a:HAB_UP,do:'pew'},{x:300,y:410,a:HAB_UP,do:'pew'}],
    say:['Dearly beloved. Dearly... dearly beloved.','We are gathered. We are all of us gathered.','The Lord is my... He is my... He makes me lie down.','Turn to page... turn to... who has the book?','Is it Sunday? They said it was Sunday.','Let us stand. No. Sit. Let us sit.','I had it a minute ago. It was right there.','Where is everybody? They were all just here.'],
    back:['Amen.','Amen. Amen.','Is it over?','I want to go home now.','Hush.','Amen... what?'],stir:['You\'re late. Come in, you\'re... who is that?','We have a visitor. Do we know him? Who is that?']},
  'hab smith':{who:[{x:208,y:284,a:HAB_DOWN,do:'hammer',sex:'m',tool:'hammer'}],
    say:['Hold him still. Hold his foot.','Hot. Mind, it\'s hot. It\'s hot.','Where\'s my boy? He was to hold the horse.','One. Two. Four. One...','He\'s coming back for it at noon.','It won\'t take. It won\'t take the... it won\'t.'],stir:['You come for the horse?','That you, Pa?']},
  'hab shop':{who:[{x:250,y:282,a:HAB_DOWN,do:'count'}],
    say:['Help you? Help you find something?','That\'s ten cents. No. That\'s... it\'s ten cents.','I counted it. I counted it and I counted it.','We\'re out of the... the white. For bread. We\'re out.','Tell your mother hello.','Somebody moved it. Who moved it?'],stir:['Did you pay for that?','I know you. Don\'t tell me. I know you.']},
  'hab school':{who:[{x:150,y:62,a:HAB_UP,do:'write',sex:'f'}],
    say:['Sit up, please. Sit up straight.','Nine and nine. Nine and... nine.','Somebody knows it. Who knows it?','A, B. A, B...','Where are the little ones? It\'s past time.','Now I\'ve forgotten what I was... now I\'ve forgotten.'],stir:['You\'re not one of mine.','Take your seat, please. Take your...']},
  'hab door':{who:[{door:1,a:HAB_UP,do:'knock',sex:'m'}],
    say:['Ruth? It\'s me. It\'s only me.','I live here. I do live here.','This is the right house. Isn\'t it?','I had a key. I had it in my... I had one.','Let me in, honey. It\'s getting dark.','Ruth?'],stir:['You tell her. Tell her I\'m home.','Do you live here?']},
  'hab table':{who:[{x:145,y:82,a:HAB_DOWN,do:'set',sex:'f'}],
    say:['Wash your hands. Did you wash your hands?','Set six. No. How many are we?','Call them in. It\'s getting cold, call them in.','He\'s only late. He\'s been late before.','I made the... what did I make?','Don\'t touch the stove. Don\'t touch it.'],stir:['There you are. I was worried sick.','Sit down. You\'re so thin.']},
  'hab cradle':{who:[{x:86,y:98,a:Math.PI,do:'rock',sex:'f'}],
    say:['Shh. Shh, now.','She only just went down. She only just.','Hush, little... hush, little... how does it go?','She\'s a good baby. She\'s so quiet.','Whose baby is this?','Shh. Shh, now.'],stir:['Don\'t wake her.','Give her here. You give her here!']},
  'hab rake':{who:[{at:[292,1487],a:HAB_DOWN,do:'rake',sex:'m',tool:'rake'}],
    say:['Leaves. Every day, leaves.','I did this. I already did this side.','My brother\'s here. He\'s just... he\'s here.','Was that the bell? Did you hear the bell?','Almost done. Almost done. Almost done.'],stir:['Mind the flowers.','You the new man?']}};
// once in a long while one of them is nearly itself
const HAB_CLEAR=['I think something\'s the matter with me.','I don\'t live here anymore, do I.','I\'m sorry. I don\'t know where I am.'];
// the ones who still shout when they fight also talk to themselves when nobody is there
const HAB_LOOSE=['I want to go home.','Where did I put it?','They were just here.','Is it morning?','Somebody\'s got my coat.','Mama?','I was going to... I was going to...'];
Object.assign(SFX,{mumble:(t,v,p)=>mumbleVoice(t,v,p,96),mumblef:(t,v,p)=>mumbleVoice(t,v,p,172)});SFX_GAP.mumble=SFX_GAP.mumblef=.35;
function mumbleVoice(t,v,p,f){let q=t;for(let i=0,n=4+(Math.random()*5|0);i<n;i++){const d=rnd(.09,.2),h=f*rnd(.9,1.12);tn(q,d,{w:'sawtooth',f:h,f2:h*rnd(.86,1.02),v:.05*v,lp:rnd(380,820),a:.03,pan:p});q+=d*rnd(.9,1.3)+(Math.random()<.2?.16:0)}}
// ---- putting them where they belong
function habSpot(p,w){if(w.at)return navPt(w.at[0],w.at[1]);const H=p.H;if(!H)return null;
  if(w.door){const D=outDoors(H).filter(([x,y])=>y<MH_W&&bIdx[idx(x,y+1)]<0&&passZ(x,y+1)).sort((a,b)=>b[1]-a[1])[0];return D?{x:D[0]*TS+16,y:(D[1]+1)*TS+14,door:idx(D[0],D[1])}:null}
  return{x:H.at.ground[0]*TS+w.x,y:H.at.ground[1]*TS+w.y}}
// one of the ordinary dead, rolled again until it is somebody who could do this
function habBody(at,w){for(let t=0;t<60;t++){const z=newZombie(at.x,at.y),ok=(z.kind==='walker'||z.kind==='shambler')&&!z.zx.oneArm&&!z.crawler&&(!w.sex||z.look.sex===w.sex);if(ok||t===59){z.weapon=w.tool||null;z.lucid=false;return z}Z.pop()}}
function habWake(p){const K=townKill[p.id];if(K&&!K.gone)K.gone=Array.from({length:K.n},(_,i)=>i);   /* a save from before habits only has the count */
  const gone=K&&K.gone||[],who=postWho(p),B=HABITS[p.id];B.who.forEach((w,i)=>{if(who[i]!=='h'||gone.includes(i)||Z.some(z=>z.post===p.id&&z.hab&&z.hab.i===i))return;const at=habSpot(p,w);if(!at)return;const z=habBody(at,w);z.post=p.id;z.dir=w.a;z.hab={id:p.id,i,x:at.x,y:at.y,a:w.a,do:w.do,door:at.door,t:R(0,3),tries:0,n:0,last:''};z.look={...z.look,lantern:0,pack:0}})}
const habGone=z=>{if(!z.hab)return;for(const b of BUB)if(b.n===z&&b.end>now)b.end=now+.15;const k=townKill[z.post];if(k)(k.gone||(k.gone=[])).push(z.hab.i)};
const habBusy=z=>!!(z.hab&&z.hab.on&&z.state==='wander');
const habMates=z=>HABITS[z.hab.id].who.length>1?Z.filter(o=>o!==z&&o.hab&&o.post===z.post&&Math.hypot(o.x-z.x,o.y-z.y)<520):[];
// ---- talking. Through a wall you only get pieces of it
const habMuffle=s=>s.split(' ').map((w,i)=>hh(i,s.length,now|0)<.5?w.replace(/[.,?!]+$/,''):'...').join(' ').replace(/(\.\.\. ?)+/g,'... ').trim();
function habSay(z,s,delay){if(Math.hypot(z.x-P.x,z.y-P.y)>HAB_CFG.hear||(z.up??null)!==(P.lvl?buildings.indexOf(P.lvl):null))return;const clear=los(z.x,z.y,P.x,P.y),t=clear?s:habMuffle(s);if(t!=='...')bubble(z,t,delay);if(!clear)capt('mutter','someone muttering',z.x);z.heardT=now;sfx(z.look.sex==='f'?'mumblef':'mumble',clear?.8:.45,z.x,z.y)}
function habTalk(z,B){const h=z.hab;h.n++;if(h.do==='pew'){return}
  let s=h.last&&Math.random()<HAB_CFG.again?h.last:pick(B.say);if(h.n>4&&!h.clear&&Math.random()<HAB_CFG.clear){h.clear=1;s=pick(HAB_CLEAR)}h.last=s;habSay(z,s);
  if(B.back&&Math.random()<.6){const M=habMates(z).filter(habBusy);if(M.length)habSay(pick(M),pick(B.back),1.6+s.length*.04)}}
// it half notices you: it takes you for somebody
function habStir(z){const h=z.hab;if(!h||now-(h.stirT??-99)<25)return;h.stirT=now;if(h.do==='pew')return;habSay(z,pick(HABITS[h.id].stir));for(const b of BUB)if(b.at>now&&b.n.hab&&b.n.post===z.post)b.end=0}
// ---- what it does, every frame that nothing else has hold of it. True while it is this that moves it
function habitMind(z,dt){const h=z.hab;if(h.lost)return false;
  // in a room full of them, one starts and the rest stop, turn round, and then come
  const c=habMates(z).find(o=>o.state==='chase'&&o.tgt===P&&now-o.lastSeen<3);
  if(c){if(!h.turnAt){h.turnAt=now+R(...HAB_CFG.turn);z.mark=h.turnAt-now+.75;z.path=[]}z.dir+=angDiff(Math.atan2(c.lk.y-z.y,c.lk.x-z.x),z.dir)*Math.min(1,dt*6);h.on=0;
    if(now>=h.turnAt){h.turnAt=0;z.state='chase';z.tgt=P;z.prey=null;z.lastSeen=now;z.lk={x:c.lk.x,y:c.lk.y};z.path=[];z.repath=0}return true}
  h.turnAt=0;const d=Math.hypot(h.x-z.x,h.y-z.y);
  if(d>5){h.on=0;if(z.idle>0&&d>40){z.idle-=dt;z.dir+=Math.sin(now+z.id)*dt*.6;return true}
    if(d<30&&wayClear(z.x,z.y,h.x,h.y,z.r-3)){z.path=[];steer(z,h.x,h.y,30,dt);h.near=(h.near||0)+dt;if(h.near>2){h.near=0;h.x=z.x;h.y=z.y}return true}
    if(followPath(z,36*z.spd,dt))return true;z.path=findPath(z.x,z.y,h.x,h.y)||[];if(!z.path.length||++h.tries>14){if(++h.tries>6){h.lost=1;return false}z.idle=R(1,3)}return true}
  if(!h.on){h.on=1;h.near=0;h.tries=0;h.say=R(1,5);h.t=0}
  z.path=[];z.dir+=angDiff(h.a,z.dir)*Math.min(1,dt*5);h.t+=dt;habWork(z,h);
  const close=Math.hypot(z.x-P.x,z.y-P.y)<HAB_CFG.hear+60;if(close&&(h.say-=dt)<=0){h.say=R(...HAB_CFG.every);habTalk(z,HABITS[h.id])}return true}
// how long one round of each takes. The sound lands on the stroke, and only ever because it really did it
const HAB_ROUND={hammer:1.5,rake:2.2,write:5.2,knock:7,set:4.4,count:3.8,rock:2.4,preach:6.5,pew:5};
function habWork(z,h){const T0=HAB_ROUND[h.do],k=Math.floor(h.t/T0),u=h.t/T0-k,rest=habRest(z,k);h.u=u;h.rest=rest;const at=q=>{const m=k+q/10;if(u<q||h.done>=m)return false;h.done=m;return u-q<.12};if(rest)return;
  const far=Math.hypot(z.x-P.x,z.y-P.y);if(far>900)return;const q=los(z.x,z.y,P.x,P.y)?0:1000;
  if(h.do==='hammer'&&at(.5)){shot('anvil',{v:.34*R(.75,1),rate:R(.9,.95),x:z.x,y:z.y,range:640,dull:q?1900:0});if(far<560)capt('anvil','a hammer on iron',z.x);z.heardT=now}
  else if(h.do==='rake'&&at(.45))sfx('cloth',.8,z.x,z.y);
  else if(h.do==='write'&&at(.1)){shot('scratch_b',{v:.4,x:z.x,y:z.y,range:420,len:2.2,dull:q});z.heardT=now}
  else if(h.do==='knock'&&at(.1)){shot('knock_a',{v:.55,x:z.x,y:z.y,range:560,dull:q});z.heardT=now}
  else if(h.do==='set'&&at(.4))sfx('clink',.35,z.x,z.y);else if(h.do==='count'&&at(.5))sfx('thunk',.16,z.x,z.y);
  else if(h.do==='rock'&&at(.1))sfx('creak',.8,z.x,z.y)}
// every few rounds it loses the thread and just stands there
const habRest=(z,k)=>hh(k>>1,z.hab.i+3,h7(z.hab.id))<.24,h7=s=>{let n=7;for(const c of s)n=(n*31+c.charCodeAt(0))%997;return n};
// ---- how it looks doing it. Called from zedPose
function habitPose(z){const h=z.hab,u=h.u||0,F={id:'fists',up:null,leg:0,o:{hy:1}};if(h.rest)return h.do==='hammer'||h.do==='rake'?null:F;const A=(id,up,o)=>({id,up,leg:0,o:o||{}});
  switch(h.do){
    case'hammer':return z.weapon?A('hammer',u<.18?'hq':u<.48?'hh':u<.56?'hs':u<.8?'hf':'hq',{armed:1}):A('hammer',u<.48?'hh':'hf');
    case'rake':return z.weapon?A('rake',u<.45?'as':'af',{armed:1,hy:u<.45?0:1}):A('hoe',u<.45?'as':'af');
    case'write':return u<.5?A('hammer',u*8%1<.5?'hh':'hq'):F;
    case'knock':return u<.16?A('hammer',u*25%2<1?'hh':'hq'):F;
    case'set':case'count':return u>.3&&u<.7?A('hoe','af',{hy:u>.45&&u<.55?1:0}):F;
    case'rock':return A('hoe','af',{hy:u<.5?0:1});
    case'preach':return u<.3?A('hammer','hh'):u<.55?A('hoe','as'):F;
    case'pew':return{id:'fists',up:null,leg:0,o:{hy:u<.5?0:1}}}return null}
// the pews all sway together
const habSway=z=>z.hab.on&&z.state==='wander'&&!z.hab.turnAt?z.hab.do==='pew'?Math.round(Math.sin(now*1.15)*3):z.hab.do==='rock'?Math.round(Math.sin(now*2.6)*2):0:0;
// ---- the rest of them: one that still talks mutters to itself as it wanders
let habT=0;function updHabits(dt){if((habT-=dt)>0)return;habT=1;if(P.dead||!started)return;for(const z of Z)if(z.lucid&&!z.hab&&!z.dormant&&z.state==='wander'&&now>(z.mutT||0)&&Math.hypot(z.x-P.x,z.y-P.y)<HAB_CFG.hear){const first=z.mutT==null;z.mutT=now+R(...HAB_CFG.after);if(!first)habSay(z,pick(HAB_LOOSE))}}
