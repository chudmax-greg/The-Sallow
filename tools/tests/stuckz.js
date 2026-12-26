const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage();await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>window.__game.ev(`(()=>{CHEAT.god=true;npcDie(G.find(n=>n.role==='miller'),0,'test');const d0=day;const out=[];let k=0;
 const insideZ=()=>Z.filter(z=>!z.dormant&&SAFE[idx(z.x/TS|0,z.y/TS|0)]&&!GATE_AT.has(idx(z.x/TS|0,z.y/TS|0)));
 while(day<d0+12&&k<300000){update(.05);k++;if(k%4000===0){const z=insideZ();if(z.length)out.push('d'+day+' h'+Math.floor(clock)+' '+z.map(z=>'('+(z.x/TS|0)+','+(z.y/TS|0)+') hp'+Math.round(z.hp)+' st='+z.state+' hide='+(z.hideUntil?Math.round(z.hideUntil-now):0)+' up='+(z.lvl||0)+' kind='+z.kind+' target='+(z.target?(z.target.name||'P'):'-')).join(' | '))}}
 return out.slice(0,6).concat(out.slice(-4)).join('\\n')})()`)));await b.close()})();
