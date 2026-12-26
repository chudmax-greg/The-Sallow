const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(500);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
for(const k of ['KeyW','KeyA','KeyS','KeyD']){await p.keyboard.down(k);await p.waitForTimeout(700);await p.keyboard.up(k)}
await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.screenshot({path:''+__dirname+'/out_play.png'});console.log('errors',errs);await b.close()})();
