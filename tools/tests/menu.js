const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!m.text().includes('Failed to load'))errs.push(m.text().slice(0,200))});
await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
await p.mouse.click(640,300);await p.waitForTimeout(200);
const st=async()=>p.evaluate(()=>{const m=document.getElementById('mtabs');return [!m.hidden,(m.querySelector('.on')||{}).textContent,!document.getElementById('inv').hidden,!document.getElementById('journal').hidden,!document.getElementById('mapOv').hidden]});
const out=[];await p.keyboard.press('Tab');await p.waitForTimeout(150);out.push(await st());await p.screenshot({path:''+__dirname+'/out_m_pack.png'});
for(let k=0;k<4;k++){await p.keyboard.press('KeyE');await p.waitForTimeout(150);out.push(await st());if(k===0)await p.screenshot({path:''+__dirname+'/out_m_health.png'});if(k===2)await p.screenshot({path:''+__dirname+'/out_m_map.png'})}
await p.keyboard.press('KeyQ');await p.waitForTimeout(150);out.push(await st());
await p.keyboard.press('KeyQ');await p.waitForTimeout(150);out.push(await st());
await p.keyboard.press('Tab');await p.waitForTimeout(150);out.push(await st());
await p.keyboard.press('Tab');await p.waitForTimeout(150);out.push(await st());await p.keyboard.press('Escape');await p.waitForTimeout(150);out.push(await st());
console.log(JSON.stringify(out),'errors',errs.slice(0,3));await b.close()})();
