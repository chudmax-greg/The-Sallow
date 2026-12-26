const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage();await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>window.__game.ev(`(()=>{P.hunger=.12;P.thirst=0;P.hp=100;let s=0;while(!P.dead&&s<20000){P.thirst=0;update(.05);s+=.05}return 'hungerMin '+(s/60).toFixed(1)})()`)));await b.close()})();
