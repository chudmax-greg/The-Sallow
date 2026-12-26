const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
console.log(await p.evaluate(()=>window.__game.ev(`(()=>{CHEAT.god=true;const out=[];const track={};
 const goal=(n)=>n.goal?Math.hypot(n.x-n.goal.x,n.y-n.goal.y)/TS:0;
 for(const H of [9,14,22]){while(Math.floor(clock)!==H)update(.05);for(let k=0;k<600;k++)update(.05);   // let them settle 30s past the hour
   const far=G.filter(n=>!n.dead&&!n.settlement&&!n.settler&&!n.away&&inOutpost(n)&&n.goal&&goal(n)>6).map(n=>n.name+'('+n.role+','+n.act+') '+goal(n).toFixed(0)+'t');
   const baker=supNPC('baker');out.push('h'+H+' far from goal: '+far.length+' '+far.slice(0,8).join('; ')+' | baker '+baker.act+' '+goal(baker).toFixed(1)+'t');}
 const posts=G.filter(n=>n.guard&&n.onPost).length;out.push('guards on post '+posts+'/'+G.filter(n=>n.guard&&!n.dead).length);
 return out.join('\\n')})()`)));console.log('errors',errs);await b.close()})();
