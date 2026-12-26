// long economy run: node econ.js DAYS SHOCKS(json {dayIndex:'courier'|...}) TAG
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const DAYS=+process.argv[2]||30,SHOCK=JSON.parse(process.argv[3]||'{}'),TAG=process.argv[4]||'base';
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:800,height:600}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,400)));
await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
if(errs.length){console.log(errs);process.exit(1)}
await p.evaluate(()=>{const g=window.__game;g.CHEAT.god=true;g.ev('window.SUP=SUP;window.TAX=TAX;window.NPC_DEATHS=NPC_DEATHS;window.NEWS=NEWS;window.npcDie=npcDie;window.BREACH=BREACH;window.GG=G')});
const t0=Date.now();const events=[];
for(let d=0;d<DAYS;d++){
  const sh=SHOCK[d];if(sh)events.push('d'+d+' '+await p.evaluate(sh=>{const G=window.GG;const kill=r=>{const n=G.find(n=>n.role===r&&!n.dead);if(n){npcDie(n,0,'test shock');return 'killed '+n.name}return 'none '+r};
    if(['courier','miller','baker','escort'].includes(sh))return kill(sh);
    if(sh==='farm'){let k=0;for(const n of [...G])if(!n.dead&&n.settlement==='Haskell Farm'){npcDie(n,0,'test shock');k++}return 'wiped Haskell '+k}
    if(sh==='farms3'){let k=0;for(const f of ['Haskell Farm','Sorrel Farm','Pruett Farm'])for(const n of [...G])if(!n.dead&&n.settlement===f){npcDie(n,0,'test shock');k++}return 'wiped 3 farms '+k}
    if(sh==='guards'){let k=0;for(const n of [...G])if(!n.dead&&n.guard&&!n.settlement&&k<4){npcDie(n,0,'test shock');k++}return 'killed guards '+k}
    if(sh==='drain'){TAX.treasury=0;return 'treasury emptied'}
    if(sh==='raid'){window.__game.ev('startBreach(pick(WEAK))');return 'real breach started'}if(sh==='endraid')return 'breach left to play out';
    return '?'},sh));
  const r=await p.evaluate(()=>{const g=window.__game,P=g.P;const d0=g.dayN;let k=0;while(g.dayN===d0&&k<40000){
    try{g.updateFn(.05)}catch(e){return 'ERR '+e.message+' '+JSON.stringify(window.GG.filter(n=>!isFinite(n.x)||!isFinite(n.y)).map(n=>[n.name,n.role,n.act,n.goal,n.haulGoal]))+' P '+P.x+','+P.y}k++}return k});
  if(typeof r==='string'){console.log('day',d,r);break}console.log('day',d,'steps',r,Math.round((Date.now()-t0)/1000)+'s');
}
const out=await p.evaluate(()=>{const G=window.GG;return {log:SUP.log,stats:SUP.stats,vac:SUP.vac,deaths:NPC_DEATHS.map(d=>`d${d.day} ${d.name} (${d.role}) ${d.cause}`),
  news:NEWS.slice(-40).map(n=>`d${n.day} ${n.text}`),tax:{inc:TAX.lastIncome,levy:TAX.levy,sales:TAX.sales,tre:Math.round(TAX.treasury),pay:TAX.lastPayroll},
  unpaid:G.filter(n=>!n.dead&&n.unpaid).map(n=>n.name+':'+n.unpaid),
  poorest:G.filter(n=>!n.dead&&!n.settlement&&!n.settler).map(n=>[n.name,n.role,(n.cash|0)+(n.bank|0)]).sort((a,b)=>a[2]-b[2]).slice(0,8),
  richest:G.filter(n=>!n.dead&&!n.settler).map(n=>[n.name,n.role,(n.cash|0)+(n.bank|0)]).sort((a,b)=>b[2]-a[2]).slice(0,6)}});
out.events=events;out.errs=errs.slice(0,5);out.secs=Math.round((Date.now()-t0)/1000);
require('fs').writeFileSync(`${__dirname}/out_econ_${TAG}.json`,JSON.stringify(out,null,1));
console.log(TAG,'secs',out.secs,'errs',errs.length);for(const l of out.log)console.log(`d${l.day} coop${l.coop} fl${l.flour}/${l.bflour} bread${l.bread} $${l.pb} | ${l.farms} | tre${l.tre} levy${l.levy} st${l.sales} inf${l.inf} hungry${l.hungry} W${l.cash} F${l.fcash} O${l.ocash}`);
console.log(JSON.stringify(out.stats),events,out.errs);await b.close()})();
