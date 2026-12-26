const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>window.__game.ev(`(()=>{CHEAT.god=true;const r={};
 clock=12;let c0=clock;for(let k=0;k<2000;k++)update(.05);r.dayHourSec=(100/(clock-c0)).toFixed(1);clock=1;c0=clock;for(let k=0;k<2000;k++)update(.05);r.nightHourSec=(100/(clock-c0)).toFixed(1);r.dayMin=((13*r.dayHourSec+11*r.nightHourSec)/60).toFixed(1);r.darkPct=Math.round(9*r.nightHourSec/(13*r.dayHourSec+11*r.nightHourSec)*100);CHEAT.god=false;P.hunger=.12;P.thirst=.15;P.hp=100;let s=0;while(!P.dead&&s<20000){P.hunger=Math.min(P.hunger,.12);update(.05);s+=.05}r.thirstMin=(s/60).toFixed(1);CHEAT.god=true;P.dead=false;window.__h=1;
 return JSON.stringify(r)})()`)));console.log('errors',errs);await b.close()})();
