// ---------- workbench: repair and hand-load ammo ----------
const benchEl=document.getElementById('bench'),benchList=document.getElementById('benchList');let benchOpen=false;
const scrapHave=()=>P.scrap+stash;
function payScrap(n){const a=Math.min(P.scrap,n);P.scrap-=a;stash-=n-a}
const RECIPES=[
  {name:'Pack a repair kit',cost:'3 scrap',ok:()=>scrapHave()>=3&&INV.slots.some(s=>!s||(s.k==='repairkit'&&s.n<5)),run:()=>{payScrap(3);invAdd('repairkit',1);return'A repair kit. Wire, cloth and oil in a tin.'}},
  {name:'Repair your most worn weapon',cost:'3 scrap',ok:()=>scrapHave()>=3&&worstWeapon(),run:()=>{const t=worstWeapon();if(!t)return'Nothing needs fixing.';payScrap(3);const pct=t.apply(false,.4);return`Worked on the ${t.name.toLowerCase()}. Condition ${Math.round(pct*100)}%.`}},
  {name:'Hand-load 2 shotgun shells',cost:'1 black powder + 2 scrap',ok:()=>P.powder>=1&&scrapHave()>=2,run:()=>{P.powder--;payScrap(2);P.shells+=2;return'Two paper shells, packed tight.'}},
  {name:'Hand-load 2 pistol rounds',cost:'1 black powder + 3 scrap',ok:()=>P.powder>=1&&scrapHave()>=3,run:()=>{P.powder--;payScrap(3);P.rounds+=2;return'Two pistol cartridges. Crude, but they\'ll fire.'}},
  {name:'Hand-load 2 rifle rounds',cost:'1 black powder + 4 scrap',ok:()=>P.powder>=1&&scrapHave()>=4,run:()=>{P.powder--;payScrap(4);P.rifle+=2;return'Two rifle cartridges, long and heavy.'}},
  {name:'Pack a signal flare',cost:'1 black powder + 3 scrap',ok:()=>P.powder>=1&&scrapHave()>=3,run:()=>{P.powder--;payScrap(3);P.flares+=1;return'One flare, packed tight.'}},
  {name:'Strip a spare gun from your pack',cost:'scrap, its rounds, parts',ok:()=>INV.slots.some(s=>s&&isG(s.k)),run:()=>{const i=INV.slots.findIndex(s=>s&&isG(s.k)),s=INV.slots[i];INV.slots[i]=null;invDirty=1;
    const sc=R(3,5)|0,st=s.dur||{},g=GUNS[s.k],ammo=s.k==='rev'?'rounds':g?g.ammo:null;P.scrap+=sc;if(ammo&&st.loaded)P[ammo]+=st.loaded;const eq=W[gunSlot(s.k)];let part='';
    if(eq.owned&&gunIdOf(eq)===s.k&&eq.type==='gun'){eq.cond=Math.min(100,eq.cond+30);eq.jammed=false;part=` Its parts bring your ${eq.name.toLowerCase()} to ${Math.round(eq.cond)}%.`}
    return`Stripped the ${gunName(s.k).toLowerCase()} for ${sc} scrap${ammo&&st.loaded?` and ${itemName({kind:ammo,n:st.loaded})}`:''}.${part}`}},
  {name:'Whittle 4 arrows',cost:'1 board + 1 scrap',ok:()=>invCount('board')>=1&&scrapHave()>=1,run:()=>{invRemove('board',1);payScrap(1);P.arrows+=4;return'Four shafts, scrap-metal heads.'}}];
const BENCH_SHOW=[['repairkit','Repair kit'],['hammer','Repair most worn weapon'],['shells','2 shotgun shells'],['rounds','2 pistol cartridges'],['rifle','2 rifle cartridges'],['flares','Signal flare'],['scrap','Strip a spare gun'],['arrows','4 arrows']],BENCH_HAVE={scrap:scrapHave,'black powder':()=>P.powder,board:()=>invCount('board')},BENCH_ICON={scrap:'scrap','black powder':'powder',board:'board'};
function renderBench(){benchList.innerHTML=RECIPES.map((r,i)=>{const ok=r.ok(),need=r.cost.split(' + ').map(c=>c.match(/^(\d+) (.+)$/)).filter(Boolean).map(m=>{const h=BENCH_HAVE[m[2]]();return `<span class="${h<+m[1]?'red':''}"><img alt="${m[2]}" src="${iconURL(BENCH_ICON[m[2]])}">${h} / ${m[1]}</span>`}).join('')||`<span class="${ok?'':'red'}"><img alt="spare guns" src="${iconURL('rev')}">${INV.slots.filter(s=>s&&isG(s.k)).length} / 1</span>`;
  return `<div class="rc${ok?'':' no'}"><img alt="" src="${iconURL(BENCH_SHOW[i][0])}"><div><h2>${BENCH_SHOW[i][1]}</h2>${need}</div><button class="bt go" data-mk="${i}" ${ok?'':'disabled'}>Make ${i+1}</button></div>`}).join('')}
benchList.addEventListener('click',e=>{const b=e.target.closest('[data-mk]');if(b)craft(+b.dataset.mk)});
function craft(i){const r=RECIPES[i];if(!r||!r.ok()){msg(i===1&&!worstWeapon()?'Nothing needs fixing.':'You don\'t have what that takes.');return}sfx('craft');msg(r.run());sfx('loot');renderBench()}
function openBench(){closeTables();benchOpen=true;tMsgT=now;benchEl.hidden=false;renderBench();tableTick()}
function closeBench(){benchOpen=false;benchEl.hidden=true}
