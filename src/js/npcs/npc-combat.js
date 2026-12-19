// ---------- the living fight back: anyone holding a melee weapon swings it at the dead in reach; the unarmed and the badly hurt run ----------
const NPC_FIGHT={swing:.32,coolMul:2.1,dmgMul:.85,flee:210,fleeHurt:.35,guardFleeHurt:.22,fleeSp:196,ally:520};
function npcMelee(n,dt){const m=MELEE[n.gun];if(!m||n.dead||n.away||n.lostId)return;
  if(n.swingT&&now-n.swingT<NPC_FIGHT.swing)return;n.ncd=(n.ncd||0)-dt;if(n.ncd>0)return;
  let nz=null,nd=(m.range||46)+6;for(const z of Z){if(z.dormant)continue;const d=Math.hypot(z.x-n.x,z.y-n.y)-(z.r||11);if(d<nd&&los(n.x,n.y-12,z.x,z.y-12)){nd=d;nz=z}}
  if(!nz){n.ncd=.15;return}
  const a=Math.atan2(nz.y-n.y,nz.x-n.x);n.aim=a;n.swingT=now;n.swingA=a;n.ncd=(m.cd||.5)*NPC_FIGHT.coolMul*(.85+Math.random()*.3);n.threatT=now+8;
  sfx(m.cls==='sharp'?'swing':'swingH',.7,n.x,n.y);
  const z=nz;setTimeout0(()=>{if(!Z.includes(z)||Math.hypot(z.x-n.x,z.y-n.y)>(m.range||46)+z.r+10)return;hitZ(z,(m.dmg||16)*NPC_FIGHT.dmgMul,a,24,n);
    if(m.bleed&&Z.includes(z))z.bleed=Math.min(30,(z.bleed||0)+m.bleed*.6)},NPC_FIGHT.swing*.55)}
// a tiny game-time timer (setTimeout would run while paused)
const NPC_LATER=[];const setTimeout0=(f,t)=>NPC_LATER.push({f,at:now+t});
function npcLaterTick(){for(let i=NPC_LATER.length-1;i>=0;i--)if(now>=NPC_LATER[i].at){const q=NPC_LATER[i];NPC_LATER.splice(i,1);try{q.f()}catch(e){}}}
// running away: from the nearest of the dead they can see, leaning toward the nearest armed neighbour; stops once nothing is close
function npcFlee(n,dt){if(n.dead||n.away||n.lostId||n.talkT>0)return false;
  const gun=!!GUNS[n.gun],mel=!!MELEE[n.gun],hurt=n.hp/(n.maxHp||100),guard=n.guard||n.settlerGuard;
  const scared=guard?hurt<NPC_FIGHT.guardFleeHurt:(gun||mel)?hurt<NPC_FIGHT.fleeHurt:true;
  let nz=null,nd=scared?NPC_FIGHT.flee:0;if(scared)for(const z of Z){if(z.dormant)continue;const d=Math.hypot(z.x-n.x,z.y-n.y);if(d<nd&&(d<70||los(n.x,n.y-12,z.x,z.y-12))){nd=d;nz=z}}
  if(!nz){if(n.fleeing){n.fleeing=false;n.needPath=true;n.retry=0}return false}
  if(nd<(nz.r||11)+24&&!(n.shoveT>now)&&!nz.grabbing){n.shoveT=now+2.4;const sa=Math.atan2(nz.y-n.y,nz.x-n.x);n.aim=sa;moveCircle(nz,Math.cos(sa)*20,Math.sin(sa)*20,true);   // cornered: shove it off and run
    nz.stun=Math.max(nz.stun||0,.7);nz.atk=0;nz.atkK=null;nz.atkD=null;nz.atkTarget=null;nz.lunge=null;nz.snapT=now+.22;nz.flinchA=sa;sfx('thud',.5,n.x,n.y)}
  let ax=n.x-nz.x,ay=n.y-nz.y;const al=Math.hypot(ax,ay)||1;ax/=al;ay/=al;
  let best=null,bd=NPC_FIGHT.ally;for(const o of G){if(o===n||o.dead||!GUNS[o.gun])continue;const d=Math.hypot(o.x-n.x,o.y-n.y);if(d<bd&&Math.hypot(o.x-nz.x,o.y-nz.y)>d*.6){bd=d;best=o}}
  if(best){const bx=best.x-n.x,by=best.y-n.y,bl=Math.hypot(bx,by)||1;ax+=bx/bl*.7;ay+=by/bl*.7;const l2=Math.hypot(ax,ay)||1;ax/=l2;ay/=l2}
  const sp=NPC_FIGHT.fleeSp*ailSlow(n)*dt,base=Math.atan2(ay,ax);
  for(const off of [0,.6,-.6,1.2,-1.2,1.8,-1.8]){const t=base+off,nx=n.x+Math.cos(t)*sp,ny=n.y+Math.sin(t)*sp;if(passN(nx/TS|0,ny/TS|0)){n.x=nx;n.y=ny;n.aim=t;break}}
  if(!n.fleeing&&!(n.cryT>now)){n.cryT=now+6;if(Math.random()<.5)bubble(n,pick(['Get away from me!','Help!','They\'re here!','Run!']))}
  n.fleeing=true;n.path=[];n.alarmT=Math.max(n.alarmT||0,now+15);return true}
