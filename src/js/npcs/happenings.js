// ---------- happenings: something real takes place out in the county, then people talk about it ----------
// The thing itself comes first and is there whether anybody mentions it or not. Word reaches town hours later. Other people hear it too, so it does not last.
const HAP=[],HAP_MAX=7;let hapSeq=1,hapSeeded=0;
const HAP_LOOK={wagon:'Wagon',cellar:'Cellar',guns:'Footlocker',camp:'Trunk'},HAP_LABEL={wagon:'Search the wagon',cellar:'Open the cellar',guns:'Force the footlocker',camp:'Go through what they left'};
const HAP_F=['Hollis','Ezekiel','Alma','Otho','Prudy','Lemuel','Vesta','Orrin','Thelma','Cyrus'],HAP_L=['Strake','Penrose','Gandy','Mullins','Teel','Barlow','Kinch','Sutter','Voight','Lantz'];
const COMPASS=['east','southeast','south','southwest','west','northwest','north','northeast'],compass=(dx,dy)=>COMPASS[(Math.round(Math.atan2(dy,dx)/(Math.PI/4))+8)%8];
// "just north of Rooke", or "between Kettle Stop and Rooke"
function whereIs(x,y){const L=DISTRICTS.filter(d=>!d.noMap).map(d=>{const cx=d.lx??(d.x0+d.x1)/2,cy=d.ly??(d.y0+d.y1)/2,gx=Math.max(d.x0-x,0,x-d.x1),gy=Math.max(d.y0-y,0,y-d.y1);return{d,cx,cy,g:Math.hypot(gx,gy)}}).sort((a,b)=>a.g-b.g);
  const a=L[0],b=L[1];return a.g<70||!b?`just ${compass(x-a.cx,y-a.cy)} of ${a.d.name}`:`on the road between ${a.d.name} and ${b.d.name}`}
function hapSpot(){for(let t=0;t<300;t++){const v=Math.random()<.45,near=Math.random()<.65?720:2400;let x,y;if(v){x=pick([WX0+26,...HWX.slice(0,3)]);y=R(60,WY0-70)}else{y=pick(HWY);x=R(40,MW-60)}
    if(Math.hypot(x-TOWN.cx,y-TOWN.cy)>near)continue;const s=Math.random()<.5?-1:1;x+=v?s*R(6,14):R(-6,6);y+=v?R(-6,6):s*R(6,14);
    if(x<6||y<6||x>MW-8||y>MH_W-8||inDist(x,y,0,0,9)||nearW(x-20,y-20,40,40)||HAP.some(h=>Math.hypot(h.tx-x,h.ty-y)<70))continue;
    let ok=true;for(let q=-2;q<=2&&ok;q++)for(let p=-2;p<=2;p++)if(tAt(x+p,y+q)!==T.GROUND||CTILE.has((y+q)*MW+x+p)){ok=false;break}if(ok)return{x,y}}return null}
function makeHap(aged,want){if(HAP.length>=HAP_MAX&&!want)return null;const s=hapSpot();if(!s)return null;const d=dangerAt(s.x,s.y),people=HAP.some(h=>h.kind==='person'),kind=want||pick(['wagon','wagon','cellar','cellar','camp','camp',d>.25?'guns':'camp',people?'wagon':'person',people?'camp':'person']),nm=`${pick(HAP_F)} ${pick(HAP_L)}`,st=newStory(kind),what=storyWhat(kind,st);
  const h={id:hapSeq++,kind,nm,st,tx:s.x,ty:s.y,x:s.x*TS+16,y:s.y*TS+16,born:worldHr()-(aged||0),state:'fresh',loot:kind==='person'?[]:storyLoot(kind,st,d),cash:kind==='person'||Math.random()<.5?0:Math.round(R(6,22)*(1+d)),dead:kind==='person'?R(1,3):what==='dead'?R(3,5):kind==='cellar'?R(0,2):R(1,3),woke:0};
  if(kind==='person'){const t=tellStory(kind,st,'',nm),sex=/^(A girl|A woman)/.test(t)?'f':/^(An old man|A trader's boy)/.test(t)?'m':Math.random()<.4?'f':'m',[first,last]=freshName(),look=npcLook(sex,{pack:1}),l=addLost({name:`${first} ${last}`,first,look,x:h.x,y:h.y,state:'hurt',src:'road',dead:R(34,54),trouble:what,kin:null}),n=joinTown({first,last,sex,look,x:h.x,y:h.y},'resident','Townsfolk');l.npc=n.name;l.born=h.born;putLost(n,l);h.lid=l.id}
  HAP.push(h);const wrong=hapSpot()||{x:s.x+90,y:s.y};spreadLead({hap:h.id,text:tellStory(kind,st,whereIs(s.x,s.y),nm),x:s.x,y:s.y,alt:tellStory(kind,st,whereIs(wrong.x,wrong.y),nm),ax:wrong.x,ay:wrong.y},aged?0:kind==='person'?R(1,5):R(3,16));return h}
// somebody simply made this one up
function makeLie(){const s=hapSpot();if(!s)return;const k=pick(['wagon','cellar','guns','guns','person']),t=tellStory(k,newStory(k),whereIs(s.x,s.y),`${pick(HAP_F)} ${pick(HAP_L)}`);spreadLead({hap:0,lie:1,text:t,x:s.x,y:s.y,alt:t,ax:s.x,ay:s.y},0)}
const LEADQ=[];function spreadLead(r,hrs){LEADQ.push({at:worldHr()+hrs,r})}
// how likely a person is to get a story right. Guards and the doctor are careful; greedy or jumpy people are not
function reliable(n){const s=n.soul||{},b={guard:.95,doctor:.95,wayGuard:.95,preacher:.85,registrar:.9,barkeep:.7,vagrant:.35,trader:.6,printer:.6}[n.role]??.75;return clamp(b-Math.max(0,(s.greed||.5)-.55)*.9-Math.max(0,.45-(s.courage||.5))*.5,.2,.97)}
function giveLead(n,r,first){n.knownNews=n.knownNews||[];if(n.knownNews.includes(r.id))return;n.knownNews.push(r.id);if(first)(r.first=r.first||[]).push(n.name);if(!r.lie&&hashStr(n.name+'|'+r.id)>=1-(1-reliable(n))*(first?.6:.3)){n.newsAlt=n.newsAlt||{};n.newsAlt[r.id]=r.alt}}
function postLead(r){const n=addNews(r.text,r.alt,null,-9e5,-9e5,1);Object.assign(n,{lead:1,hap:r.hap,lie:r.lie?1:0,x:r.x,y:r.y,ax:r.ax,ay:r.ay,first:[]});
  const town=G.filter(g=>!g.dead&&!g.settlement),pool=r.lie?town.filter(g=>reliable(g)<.65):town;for(let i=0,k=r.lie?1:R(3,4);i<k&&pool.length;i++)giveLead(pool.splice(Math.random()*pool.length|0,1)[0],n,!r.lie);
  for(const g of G)if(g.settlement&&!g.dead&&!r.lie&&Math.hypot(g.x/TS-r.x,g.y/TS-r.y)<260&&Math.random()<.6)giveLead(g,n,true)}
// ---------- what you have been told ----------
P.leads=[];P.trust={};
const newsById=id=>NEWS.find(r=>r.id===id),leadText=(n,r)=>!r.lie&&n.newsAlt&&n.newsAlt[r.id]?r.alt:r.text,hasLead=(id,t)=>P.leads.some(l=>l.nid===id&&l.text===t);
function leadFor(n){if((n.opinion||0)<=-25||n.attitude==='hostile')return null;for(const id of n.knownNews||[]){const r=newsById(id);if(r&&r.lead&&day-r.day<=8&&!hasLead(id,leadText(n,r)))return r}return null}
function tellLead(n,r,over){learn('news');const wrong=!!(n.newsAlt&&n.newsAlt[r.id])&&!r.lie,h=HAP.find(h=>h.id===r.hap),text=wrong?r.alt:r.text,j=()=>R(-14,14),first=(r.first||[]).includes(n.name);
  const l={nid:r.id,text,who:n.name,x:(wrong?r.ax:r.x)+j(),y:(wrong?r.ay:r.y)+j(),day,state:'open',wrong:wrong||r.lie?1:0,look:0};
  n.toldNews=n.toldNews||[];if(!n.toldNews.includes(r.id))n.toldNews.push(r.id);if(h&&h.mine)l.state='mine';P.leads.unshift(l);if(P.leads.length>40)P.leads.length=40;
  const lead=r.lie?pick(['Swear on my mother.','I shouldn\'t be telling you this.','You didn\'t hear it from me.','Would I make that up?','Buy me a drink and I\'ll tell you the rest.','Nobody else knows.']):first?pick(['I saw it myself.','I was there. I know what I saw.','Came past it on the road.','I didn\'t stop. I\'m not proud of it.','Saw it from the ridge.','I kept walking. You would have too.']):pick(['This is only what I heard.','That\'s the talk, anyhow.','Somebody told me that.','Could be nothing.','Take it for what it\'s worth.','Mae had it from a trader.','It was further out the first time I heard it.']);
  if(l.state==='mine')return`"${text}" That would be the one you already cleaned out.`;jot(over?`Overheard ${n.first}: ${text}`:`${n.first} told me: ${text}`);sfx('loot',.5);return`"${text} ${lead}" Marked on your map.`}
function askNews(n){for(const id of n.knownNews||[]){const h=newsById(id);if(h&&h.hot){jot(h.hot);delete h.hot;return`${n.first}: "${h.text} Sounds like it might be yours."`}}const r=leadFor(n);if(r)return`${n.first}: ${tellLead(n,r)}`;if((n.opinion||0)<=-25||n.attitude==='hostile')return`${n.first} has nothing to say to you.`;
  const o=(n.knownNews||[]).map(newsById).filter(r=>r&&!r.lead&&day-r.day<=10);if(o.length){const q=o[o.length-1-(n.li++%Math.min(4,o.length))];return`${n.first}: "${rumorText(n,q)}"`}return`${n.first}: "Nothing you haven't heard already."`}
function extraButtons(n){let b='';b+=`<button data-news="1">Ask for news</button>`;const o=owedTo(n);const desk=n.role==='landlord'?['rent','Talk about rent']:(n.act==='work'||n.act==='stall')&&{registrar:['records','Deeds and property'],mayor:['tax','Taxes'],banker:['tax','Property tax and town records']}[n.role];if(desk)b+=`<button data-desk="${desk[0]}">${desk[1]}</button>`;if(o)b+=`<button data-owe="1">Pay what you owe · $${o}</button>`;return b}
function settleLead(l,ok,line){if(l.state!=='open')return;l.state=ok;const t=P.trust[l.who]||(P.trust[l.who]=[0,0]);if(ok==='true'||ok==='late')t[0]++;else t[1]++;msg(line);jot(line)}
// ---------- time passes ----------
function hapHour(){const t=worldHr(),g=gpos();if(Math.random()<.045)makeHap();if(Math.random()<.013)makeLie();
  for(let i=HAP.length-1;i>=0;i--){const h=HAP[i],age=t-h.born,near=Math.hypot(h.x-g.x,h.y-g.y)<1500;if(near)continue;if(h.kind==='person'){const l=lostById(h.lid);if(!l||l.out||age>200)HAP.splice(i,1);continue}
    if(h.state==='fresh'&&age>44&&Math.random()<.022){h.state='picked';h.loot=Math.random()<.5?[{t:'stack',k:'scrap',n:R(1,3)}]:[];h.cash=0;const s=G.filter(n=>n.scav&&!n.dead),who=s.length?pick(s):null;if(who&&Math.random()<.4)addNews(`${who.name} came back with a full pack. Somebody's loss.`,`${who.name} came back with more than one man could carry.`,who,who.x,who.y,400)}
    else if(age>(h.state==='fresh'?260:170)){HAP.splice(i,1)}}
  for(let i=items.length-1;i>=0;i--){const it=items[i];if(it.lost==null||t-it.lost<72||Math.hypot(it.x-g.x,it.y-g.y)<1500)continue;packFound(it,i)}}
// nobody leaves a full pack lying on the road for ever
function packFound(it,i){items.splice(i,1);const pool=G.filter(n=>!n.dead&&!n.settlement&&(n.scav||n.role==='trader'||n.role==='tinker'));if(!pool.length)return;const n=items.finder&&pool.find(p=>p.name===items.finder)||pick(pool);items.finder=n.name;
  if(it.kind==='cash'){n.cash=(n.cash||0)+it.n;return}n.found=n.found||[];for(const s of it.stacks||[])n.found.push({k:s.k,n:s.n||1,dur:s.dur});
  const r=addNews(`${n.name} found somebody's pack out on the road, and is selling what was in it.`,`${n.name} robbed somebody on the road and is selling the goods.`,null,n.x,n.y,900);r.hot=`${n.name} has my pack. If I want it back I will have to buy it.`}
function hapTick(g){const t=worldHr();if(!hapSeeded){hapSeeded=1;for(let i=0;i<3;i++)makeHap(R(4,20));makeLie()}
  for(let i=LEADQ.length-1;i>=0;i--)if(LEADQ[i].at<=t)postLead(LEADQ.splice(i,1)[0].r);
  for(const h of HAP){const d=Math.hypot(h.x-g.x,h.y-g.y);if(!h.woke&&d<1050&&!h.mine){h.woke=1;for(let i=0,k=0;k<h.dead&&i<60;i++){const x=h.tx+R(-7,7),y=h.ty+R(-7,7);if(!zSpotOk(x,y)||Math.hypot(x*TS-g.x,y*TS-g.y)<420)continue;const z=newZombie(x*TS+16,y*TS+16);z.cell=(y/CELL|0)*CCW+(x/CELL|0);k++;if(Math.random()<.35)makeDormant(z)}}
    if(d<330&&!P.dead)for(const l of P.leads)if(l.state==='open'&&(newsById(l.nid)||{}).hap===h.id&&!l.wrong)settleLead(l,h.state==='fresh'?'true':'late',h.kind==='person'?`${l.who} was right. Somebody is out here.`:h.state==='fresh'?`${l.who} was right. It is all still here.`:`${l.who} was right, but somebody got here first.`)}
  for(const l of P.leads){if(l.state!=='open')continue;const d=Math.hypot(l.x*TS-g.x,l.y*TS-g.y);if(d<520){l.look+=.4;if(l.look>11)settleLead(l,'false',`There is nothing here. ${l.who} was mistaken, or lying.`)}}
  visitTick(g)}
function searchHap(h){if(h.state==='picked'&&!h.loot.length){h.mine=1;msg('Picked over. Nothing left worth carrying.');return}const c={x:h.x,y:h.y,tx:h.tx,ty:h.ty,kind:'Trunk'};h.mine=1;h.state='picked';const loot=h.loot;h.loot=[];if(h.cash){loot.push({t:'cash',n:h.cash,why:'At the bottom of it.'});h.cash=0}
  jot({wagon:'Went through a wrecked wagon on the road.',cellar:`Cleared out old ${h.nm}'s cellar. He has no use for it.`,guns:'Found the deputy\'s footlocker. Not the deputy.',camp:`Went through a camp. ${sceneOf(h).line}`}[h.kind]);{const c=sceneOf(h);if(c.line)msg(c.line)}if(loot.length)showOffers(loot,c)}
function drawHap(h){if(h.kind==='person')return;drawContainer({kind:HAP_LOOK[h.kind],x:h.x,y:h.y,searched:h.state!=='fresh'||!!h.mine})}
