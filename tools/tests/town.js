const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack.slice(0,300)));await p.goto(GAME);await p.waitForTimeout(2000);
await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await p.evaluate(()=>{const s=document.getElementById('skipOpen');if(s)s.checked=true;document.getElementById('begin').click()});await p.waitForTimeout(1500);
const d=await p.evaluate(()=>window.__game.ev(`(()=>{const x0=TWX0-6,y0=TWY0-10,x1=TWX1+8,y1=RAIL_Y+2,rows=[];const inv={};for(const k in T)inv[T[k]]=k;
 for(let y=y0;y<=y1;y++){let r='';for(let x=x0;x<=x1;x++){const t=inv[map[idx(x,y)]]||'?';r+=t==='PAL'?'#':t==='WALL'?'W':t==='FLOOR'?'.':t==='DOOR'?'D':t==='DIRT'?':':t==='ROAD'?'=':t==='FIELD'?'f':t==='FENCE'?'+':t==='GROUND'?(SAFE[idx(x,y)]?' ':','):t==='STRUCT'?'S':t==='CAR'?'C':t==='RAIL'?'R':t==='GRASS'?',':t[0].toLowerCase()}rows.push(r)}
 return JSON.stringify({rows,npcs:G.filter(n=>!n.dead&&inOutpost(n)).length})})()`));
require('fs').writeFileSync(''+__dirname+'/out_town.txt',JSON.parse(d).rows.join('\n'));console.log('errors',errs);await p.screenshot({path:''+__dirname+'/out_town_start.png'});await b.close()})();
