// ---------- social groundwork: personalities, bonds, memory, opinions and rumors ----------
const SOULS={banker:[.72,.35,.45,.35],mayor:[.6,.55,.65,.45],barkeep:[.42,.52,.75,.55],trader:[.68,.45,.55,.4],arms:[.62,.55,.45,.35],tinker:[.55,.5,.5,.5],produce:[.45,.45,.6,.65],farmer:[.4,.5,.55,.65],preacher:[.2,.45,.6,.7],doctor:[.35,.58,.45,.6],scav:[.58,.62,.4,.35],guard:[.4,.7,.45,.4],resident:[.45,.48,.55,.5],vagrant:[.6,.3,.55,.45],
  vellElder:[.35,.55,.72,.75],vellTrader:[.5,.45,.7,.6],vellFarmer:[.4,.5,.62,.65],vellGuard:[.35,.68,.5,.55],vellCook:[.38,.45,.68,.7],northCaptain:[.45,.82,.32,.45],northTrader:[.78,.55,.38,.3],northGuard:[.48,.75,.35,.35],northResident:[.5,.42,.4,.45],
  harrowLeader:[.58,.55,.55,.42],harrowTrader:[.86,.5,.55,.3],harrowGuard:[.5,.65,.4,.4],harrowResident:[.6,.42,.55,.38],harrowWorker:[.48,.5,.5,.45],fenwickWarden:[.55,.65,.3,.45],fenwickTrader:[.48,.5,.35,.55],fenwickGuard:[.4,.68,.3,.4],fenwickForager:[.5,.45,.35,.55],
  coldForeman:[.65,.85,.18,.15],coldResident:[.6,.6,.2,.2],coldGuard:[.58,.8,.2,.2],
  landlord:[.45,.52,.72,.5],registrar:[.35,.45,.5,.55],grocer:[.6,.45,.55,.45],butcher:[.55,.5,.5,.45],clothier:[.48,.42,.62,.5],gunsmith:[.64,.58,.4,.3],blacksmith:[.5,.6,.45,.5],printer:[.35,.42,.68,.4],
  seamstress:[.35,.4,.55,.6],labourer:[.35,.5,.5,.55],clerk:[.35,.4,.5,.6],carpenter:[.42,.52,.55,.55],laundress:[.3,.42,.55,.65],hallkeeper:[.22,.45,.65,.7]};
const NAMED_SOUL={'Harlan Whitcomb':[.78,.3,.4,.3],'Abram Quill':[.58,.55,.68,.42],'Mae Dunaway':[.42,.52,.75,.55],'Dr. Lena Voss':[.35,.58,.45,.6],'Brother Ezra Cole':[.2,.45,.6,.7],'Maren Calloway':[.35,.55,.72,.75],'Prudence Calloway':[.42,.52,.7,.45],'Millie Hargrove':[.25,.4,.5,.65],'Etta Marsh':[.35,.45,.5,.55],'Cordell Shaw':[.3,.42,.68,.35],'Edda Rook':[.45,.82,.32,.45],'Simeon Rudd':[.86,.5,.55,.3],'Nell Sager':[.55,.65,.3,.45],'Gault Kade':[.65,.85,.18,.15]};
const NEWS=[];let NEWS_SEQ=1,RUMOR_T=0;const DEAD_NPCS={};
function hashStr(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0)/4294967296}
function seededRand(seed){let s=(seed>>>0)||1;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function makeSoul(n){const pre=NAMED_SOUL[n.name],base=SOULS[n.role]||SOULS.resident,g=pre||base;const rnd=seededRand(Math.floor(hashStr(n.name+'|sallow')*4294967295));return{greed:clamp(g[0]+(rnd()-.5)*.24,.05,.96),courage:clamp(g[1]+(rnd()-.5)*.24,.05,.96),sociability:clamp(g[2]+(rnd()-.5)*.24,.05,.96),generosity:clamp(g[3]+(rnd()-.5)*.24,.05,.96)}}
function initSocial(n){if(!n.soul)n.soul=makeSoul(n);n.opinion=n.opinion||0;n.mem=n.mem||[];n.rel=n.rel||{};n.knownNews=n.knownNews||[];n.toldNews=n.toldNews||[];n.newsAlt=n.newsAlt||{};n.inv=n.inv||{};
  if(n.cash==null){const [a,b]=PURSE[n.role]||[8,30];n.cash=R(a,b)}if(n.bank==null)n.bank=R(10,60);
  if(!n.scav&&!(n.inv.food>0))n.inv.food=R(1,3);if(!(n.inv.water>0))n.inv.water=R(1,3);if(!(n.inv.bandages>0)&&Math.random()<.4)n.inv.bandages=1;}
function initAllSocial(){for(const n of G)initSocial(n)}
function seedBonds(){for(const n of G)n.rel={};for(let i=0;i<G.length;i++)for(let j=i+1;j<G.length;j++){const a=G[i],b=G[j];if(a.settlement!==b.settlement)continue;const h=hashStr([a.name,b.name].sort().join('&'));let kind=null,trust=0;
  if(h<.09){kind='rival';trust=-.55-h}else if(h>.88){kind='kin';trust=.65}else if(h>.68){kind='friend';trust=.35+h*.3}else if(h>.55){kind='neighbour';trust=.15}
  if(kind){const r={kind,trust:Math.round(trust*100)/100};a.rel[b.name]={...r};b.rel[a.name]={...r}}}}
function socialJoin(n){initSocial(n);for(const o of G){if(o===n||o.dead||o.settlement!==n.settlement)continue;const h=hashStr([n.name,o.name].sort().join('&'));let kind=null;if(h<.09)kind='rival';else if(h>.88)kind='kin';else if(h>.68)kind='friend';else if(h>.55)kind='neighbour';if(kind){const trust=kind==='rival'?-.6:kind==='kin'?.65:kind==='friend'?.45:.15;const r={kind,trust};n.rel[o.name]={...r};o.rel[n.name]={...r}}}}
function remember(n,type,line){if(!n)return;n.mem=n.mem||[];n.mem.push({d:day,type,line});if(n.mem.length>8)n.mem.shift()}
function witnessDanger(x,y,src){for(const n of G){if(n===src||n.dead)continue;if(Math.hypot(n.x-x,n.y-y)>520)continue;n.alarmT=Math.max(n.alarmT||0,now+(n.soul&&n.soul.courage>.55?15:28));if(!(n.lastWitnessT>now-20)){n.lastWitnessT=now;remember(n,'danger',`Danger near ${src&&src.first?src.first:'the square'}.`)}}}
function playerRep(delta,x,y,line){for(const n of G){if(n.dead||n.settlement==='Coldharbour')continue;if(x!=null&&Math.hypot(n.x-x,n.y-y)>760)continue;n.opinion=clamp((n.opinion||0)+delta,-100,100);if(line&&Math.random()<.4)remember(n,'player',line)}}
function socialDeath(n){DEAD_NPCS[n.name]=day;for(const g of G){if(g===n||g.dead)continue;if(Math.hypot(g.x-n.x,g.y-n.y)>650)continue;let line=`Saw ${n.name} die.`;const rel=g.rel&&g.rel[n.name];if(rel)line=`Saw ${n.name} die. ${rel.kind==='kin'?'Kin.':rel.kind==='friend'?'A friend.':'I knew them.'}`;remember(g,'death',line);g.alarmT=Math.max(g.alarmT||0,now+(g.soul&&g.soul.courage>.55?16:30))}
  if(n.leader||n.role==='mayor'||n.role==='banker')addNews(`${n.title||n.name} is dead.`,`${n.name} was killed, and nobody agrees on how.`,n,n.x,n.y,900)}
function addNews(text,alt,src,x,y,rad){const r={id:NEWS_SEQ++,text,alt:alt||text,day,src:src?src.name:null};NEWS.push(r);if(NEWS.length>70)NEWS.shift();
  for(const n of G){if(n.dead||n===src)continue;const near=x!=null&&Math.hypot(n.x-x,n.y-y)<(rad||420);const town=src&&n.settlement===src.settlement&&(n.knownNews||[]).length<2&&Math.random()<.18;if(!near&&!town)continue;n.knownNews=n.knownNews||[];if(!n.knownNews.includes(r.id))n.knownNews.push(r.id);if((n.soul&&(n.soul.greed>.65||n.soul.courage<.4))&&Math.random()<.4){n.newsAlt=n.newsAlt||{};n.newsAlt[r.id]=r.alt}}
  return r}
function rumorText(n,r){if(r.lead)return n.newsAlt&&n.newsAlt[r.id]||r.text;const alt=n.newsAlt&&n.newsAlt[r.id];const useAlt=alt&&((n.soul&&n.soul.courage<.45&&Math.random()<.65)||(n.soul&&n.soul.greed>.65&&Math.random()<.5));return useAlt?alt:r.text}
function socialLine(n,fb){n.soul=n.soul||makeSoul(n);const s=n.soul,op=n.opinion||0;
  if(n.lastTalkDay!==day){n.lastTalkDay=day;n.opinion=clamp(op+1,-100,100);remember(n,'talk',`Player spoke to me on day ${day}.`)}
  if(n.knownNews&&n.knownNews.length&&Math.random()<.28+s.sociability*.38){const id=pick(n.knownNews),r=NEWS.find(x=>x.id===id);if(r){n.li++;const lead=(s.courage<.45||s.greed>.65)?pick(['I heard this, and I believe it:','Don\'t spread it, but','Word is:']):pick(['Heard this:','They say:','Word round here is:']);return `${lead} ${rumorText(n,r)}`}}
  if(n.attitude==='hostile'&&Math.random()<.35)return pick(['Keep walking. I\'m not talking to you.','You\'ve got nerve, standing there.','Say your piece and get off our ground.']);
  if(n.attitude==='suspicious'&&Math.random()<.25)return pick(['You\'re a stranger. Strangers cost us.','State your business plain.','We watch outsiders here. Don\'t forget it.']);
  if(n.attitude==='friendly'&&Math.random()<.22)return pick(['You\'re welcome here, long as you work and keep the peace.','Sit a spell. We don\'t get many honest faces.','We share water and grain. We don\'t share lies.']);
  if(op>=22&&Math.random()<.32)return pick(['You\'ve been square with me. That counts.','I\'ll put in a good word for you. Don\'t make me regret it.','You\'re all right. For an outsider.']);
  if(op<=-22&&Math.random()<.36)return pick(['Don\'t push your luck with me.','I haven\'t forgotten how you carry yourself.','Keep away from my people.']);
  if(n.mem&&n.mem.length&&Math.random()<.22){const m=n.mem[n.mem.length-1];if(m&&m.line)return m.line}
  const L=fb||LINES[n.role]||LINES.resident;return L[(n.li++)%L.length]}
function updRumors(dt){if(!started)return;smallTalk(dt);RUMOR_T-=dt;if(RUMOR_T>0)return;RUMOR_T=4;if(clock<6||clock>=22.5)return;
  for(let i=0;i<G.length;i++){const a=G[i];if(a.dead||a.talkT>0||a.escort&&now<a.escort)continue;
    for(let j=i+1;j<G.length;j++){const b=G[j];if(b.dead)continue;if(Math.hypot(a.x-b.x,a.y-b.y)>76)continue;
      const aNew=(a.knownNews||[]).filter(id=>!(b.knownNews||[]).includes(id)),bNew=(b.knownNews||[]).filter(id=>!(a.knownNews||[]).includes(id));
      const speak=aNew.length&&(!bNew.length||(a.soul.sociability>=b.soul.sociability))?a:b,hear=speak===a?b:a;const pool=(speak.knownNews||[]).filter(id=>!(hear.knownNews||[]).includes(id));if(!pool.length||Math.random()>.35)continue;
      const id=pick(pool),r=NEWS.find(x=>x.id===id);if(!r)continue;overhear(speak,hear,r);if(r.lead){if(speak.newsAlt&&speak.newsAlt[id]){hear.knownNews=hear.knownNews||[];hear.knownNews.push(id);hear.newsAlt=hear.newsAlt||{};hear.newsAlt[id]=speak.newsAlt[id]}else giveLead(hear,r,false);continue}hear.knownNews=hear.knownNews||[];if(!hear.knownNews.includes(id))hear.knownNews.push(id);
      if((speak.soul.greed>.65||speak.soul.courage<.4)&&Math.random()<.55){hear.newsAlt=hear.newsAlt||{};hear.newsAlt[id]=r.alt||r.text}
      speak.toldNews=speak.toldNews||[];if(!speak.toldNews.includes(id))speak.toldNews.push(id);if(speak.rel&&speak.rel[hear.name])remember(hear,'talk',`${speak.first} told me: ${r.text}`)}}}

