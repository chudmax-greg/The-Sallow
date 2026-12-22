const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('begin').click());await p.waitForTimeout(1500);
const outdoor=await p.evaluate(()=>window.__game.ev(`(()=>{const sx=P.x/TS|0,sy=P.y/TS|0;let best=null,bd=1e9;for(let y=Math.max(1,sy-45);y<Math.min(MH_W-1,sy+45);y++)for(let x=Math.max(1,sx-45);x<Math.min(MW-1,sx+45);x++){if(map[idx(x,y)]!==T.ROAD)continue;const d=(x-sx)**2+(y-sy)**2;if(d>36&&d<bd){bd=d;best=[x,y]}}if(best){P.x=best[0]*TS+16;P.y=best[1]*TS+16;P.lvl=0;P.vx=P.vy=0;P.aim=0;return {x:P.x,y:P.y,d:Math.sqrt(bd)}}return {error:'No nearby road tile'}})()`));console.log('outdoor camera position',outdoor);await p.waitForTimeout(1000);
for(const k of ['KeyW','KeyA','KeyS','KeyD']){await p.keyboard.down(k);await p.waitForTimeout(700);await p.keyboard.up(k)}
await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.screenshot({path:''+__dirname+'/out_play.png'});console.log('errors',errs);await b.close()})();
