const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
const r={};for(const k of ['fog','storm']){r[k]=await p.evaluate(k=>window.__game.ev(`CHEAT.god=true;clock=13;P.x=(WX0+30)*TS;P.y=(WY0+21)*TS;wxSet('${k}',9999);const t=WX_KINDS['${k}'];for(const f of ['fog','rain','wind','dark'])WX[f]=t[f];JSON.stringify({sight:wxSight().toFixed(2),noise:wxNoise().toFixed(2),light:wxLight().toFixed(2)})`),k);await p.waitForTimeout(800);await p.screenshot({path:`${__dirname}/out_wx_${k}.png`})}
// a natural day: what weather comes up, and do people shelter in rain

console.log(JSON.stringify(r,null,1));console.log('errors',errs);await b.close()})();
