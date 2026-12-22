const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME=process.env.GAME||'file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));
await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(500);await p.evaluate(()=>document.getElementById('begin').click());await p.waitForTimeout(1500);
const outdoor=await p.evaluate(()=>window.__game.ev(`(()=>{const sx=P.x/TS|0,sy=P.y/TS|0;let road=null,ground=null,rd=1e9,gd=1e9;for(let y=Math.max(1,sy-60);y<Math.min(MH_W-1,sy+60);y++)for(let x=Math.max(1,sx-60);x<Math.min(MW-1,sx+60);x++){const i=idx(x,y),t=map[i];if(bIdx[i]>=0)continue;const d=(x-sx)**2+(y-sy)**2;if(d>36&&t===T.ROAD&&d<rd){rd=d;road=[x,y]}if(d>36&&(t===T.GROUND||t===T.DIRT||t===T.OUT)&&d<gd){gd=d;ground=[x,y]}}const best=road||ground;if(best){P.x=best[0]*TS+16;P.y=best[1]*TS+16;P.lvl=0;P.vx=P.vy=0;P.aim=0;return {x:P.x,y:P.y,d:Math.sqrt(road?rd:gd),kind:road?'road':'ground'}}return {error:'No unoccupied outdoor tile',start:[sx,sy],types:[T.ROAD,T.GROUND,T.DIRT,T.OUT]}})()`));console.log('outdoor camera position',outdoor);await p.waitForTimeout(1000);
for(const k of ['KeyW','KeyA','KeyS','KeyD']){await p.keyboard.down(k);await p.waitForTimeout(700);await p.keyboard.up(k)}
await p.keyboard.press('Enter');await p.waitForTimeout(800);
await p.screenshot({path:''+__dirname+'/out_play.png'});console.log('errors',errs);await b.close()})();
