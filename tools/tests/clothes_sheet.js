const {chromium}=require(process.env.PLAYWRIGHT||'playwright');
const GAME='file://'+require('path').resolve(__dirname,'../../Fifty_Winters.html');
const TOPS=process.argv[2]?process.argv[2].split(','):null,BOTS=process.argv[3]?process.argv[3].split(','):null,OUT=process.argv[4]||__dirname+'/out_clothes.png';
(async()=>{const b=await chromium.launch({...(process.env.CHROME?{executablePath:process.env.CHROME}:{}),args:['--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1280,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.stack));
await p.goto(GAME);await p.waitForTimeout(2500);
const res=await p.evaluate(([TOPS,BOTS])=>{const g=window.__game,out=[];
  const K=TOPS?TOPS:['fedora','widebrim','bowler','flatcap','beanie','hood','bandana','goggles','facewrap'];
  const cv=document.createElement('canvas');cv.width=K.length*96;cv.height=3*150*2;const x=cv.getContext('2d');x.fillStyle='#5a5648';x.fillRect(0,0,cv.width,cv.height);x.imageSmoothingEnabled=false;
  const base=g.randLook(false);
  K.forEach((k,i)=>{for(const [row,sex] of [[0,'m'],[1,'f']]){const L={...base,sex,face:sex==='m'?g.FACES[0]:g.FACES[3],hair:sex==='m'?'short':'long',hairC:'#5a3e26',skin:1,facial:'none',marks:[],eyewear:'none',scarf:null,
      head:TOPS&&!BOTS?'none':(TOPS?'none':k),headC:'#4a3a2c',top:TOPS?k:'suspenders',bottom:BOTS?BOTS[i%BOTS.length]:(TOPS?'pants':'pants'),topC:'#6a5a44',shirtC:'#a89a7e',bottomC:'#4e4438',boots:'#3a2c22'};
    [0,1,3].forEach((d,c)=>{try{const s=g.HY.make(L,d,0,null,{});x.drawImage(s,i*96+2,(row*3+c)*150+2)}catch(e){out.push(k+' '+d+' '+e.message)}})}});
  return {out,url:cv.toDataURL()}},[TOPS,BOTS]);
require('fs').writeFileSync(OUT,Buffer.from(res.url.split(',')[1],'base64'));console.log('errors',errs.slice(0,3),res.out.slice(0,5));await b.close()})();
