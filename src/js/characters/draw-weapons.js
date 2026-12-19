// ---------- weapon art: drawn along the aim angle, in hand, on the body or on the ground ----------
const WS={
  knife:[[-4,1,-1,1,'#4a3020'],[-5,-5,-1,1,'#2a1a10'],[2,2,-2,2,'#8a8a80'],[3,12,-1,1,'#c0c0bc'],[4,11,1,1,'#e4e4e0'],[13,14,0,0,'#c0c0bc']],
  hatchet:[[-5,16,0,1,'#6a4a2a'],[-5,-4,0,1,'#4a3018'],[12,17,-2,1,'#4a4a48'],[11,18,2,6,'#8a8a86'],[11,18,6,6,'#d0d0cc']],
  hammer:[[-5,14,0,1,'#6a4a2a'],[-5,-1,0,1,'#2a2420'],[13,17,-4,4,'#4a4a4e'],[13,13,-4,4,'#6a6a6e'],[14,17,-7,-5,'#4a4a4e']],
  bat:[[-6,-5,-2,1,'#6a4a28'],[-4,4,-1,0,'#2a2420'],[5,12,-1,1,'#9a7a48'],[13,25,-2,2,'#a8844e'],[8,24,-2,-2,'#c09a60'],[25,26,-1,1,'#8a6a3e']],
  rebar:[[-5,3,-1,1,'#4a4038'],[4,27,0,1,'#6a4a3a'],[4,27,0,0,'#8a5a42'],[7,7,-1,2,'#3e2a1e'],[11,11,-1,2,'#3e2a1e'],[15,15,-1,2,'#3e2a1e'],[19,19,-1,2,'#3e2a1e'],[23,23,-1,2,'#3e2a1e']],
  pipe:[[-5,24,-1,1,'#5c5e60'],[-4,23,-1,-1,'#8a8c8e'],[22,26,-2,2,'#46484a'],[-5,1,-1,1,'#3a3430']],
  machete:[[-5,3,-1,1,'#3a2a1c'],[-5,3,0,0,'#5a4030'],[3,3,-2,3,'#6a6a64'],[4,25,-1,2,'#a8a8a4'],[4,25,-1,-1,'#6a6a66'],[4,24,2,2,'#e0e0dc'],[26,27,0,1,'#a8a8a4']],
  brick:[[-2,6,-3,3,'#8a4a32'],[-1,5,-3,-3,'#aa6a4a'],[3,3,-2,2,'#6a3624']],
  board:[[-5,26,-2,1,'#7a5a3a'],[-5,26,-2,-2,'#94744e'],[-4,25,0,0,'#5a3e26'],[18,19,2,3,'#9a9a96'],[23,24,2,3,'#9a9a96'],[26,27,-2,1,'#5a3e26']],
  bone:[[-4,2,-1,1,'#5a3a22'],[-6,-5,-2,2,'#d8d0b8'],[3,12,-1,0,'#cfc6ae'],[3,11,-1,-1,'#e8e0c8'],[13,15,0,0,'#e0d8c0']],
  rev:[[-1,3,1,5,'#5a3a22'],[-1,3,1,1,'#3a2414'],[0,7,-2,0,'#3a3836'],[2,7,-3,1,'#4a4846'],[3,6,-3,-3,'#6a6866'],[7,17,-1,0,'#2a2826'],[8,16,-1,-1,'#5a5856'],[-2,-1,-3,-2,'#2a2826']],
  shot:[[-12,0,-1,2,'#6a4a2a'],[-12,-1,-1,-1,'#8a6a3a'],[0,6,-1,1,'#3a3836'],[6,30,-1,-1,'#2a2826'],[6,30,0,0,'#3a3836'],[6,30,1,1,'#2a2826'],[9,17,2,3,'#6a4a2a'],[14,14,-2,2,'#8a7a5a'],[24,24,-2,2,'#8a7a5a'],[30,31,-1,1,'#1a1816']],
  rifle:[[-12,0,-1,2,'#5a3e22'],[-12,-1,-1,-1,'#7a5a32'],[0,6,-1,1,'#3a3836'],[6,32,-1,0,'#2a2826'],[7,31,-1,-1,'#4a4846'],[8,20,1,2,'#5a3e22'],[2,4,2,4,'#2a2826']],
  arrow:[[-9,9,0,0,'#a88a5a'],[9,11,-1,1,'#8a8a86'],[12,12,0,0,'#8a8a86'],[-10,-6,-1,1,'#c8b8a0'],[-10,-7,0,0,'#a83a2a']],
  pipeshot:[[-13,-1,-1,2,'#6a4a2a'],[-13,-2,-1,-1,'#8a6a3a'],[-13,-12,-1,2,'#3a2614'],[-1,4,-2,1,'#3a3836'],[0,2,2,4,'#2a2826'],[4,28,-2,1,'#3e3c3a'],[4,28,-2,-2,'#6a6866'],[4,28,1,1,'#2a2826'],[8,8,-3,2,'#a08050'],[17,17,-3,2,'#a08050'],[24,24,-3,2,'#8a8a86'],[28,29,-2,1,'#141210'],[-3,-1,-3,-3,'#6a6866']],
  eoka:[[-1,3,1,6,'#6a4a2a'],[-1,3,1,1,'#4a3018'],[0,14,-3,0,'#4a4846'],[0,14,-3,-3,'#7a7876'],[3,3,-4,1,'#a08050'],[7,7,-4,1,'#a08050'],[11,11,-4,1,'#a08050'],[14,15,-3,0,'#141210'],[0,3,-6,-5,'#9a9a92'],[-2,-1,-6,-4,'#5a5856'],[4,4,-5,-4,'#c8c0a8']],
  piperifle:[[-14,-1,-1,2,'#5a3e22'],[-14,-2,-1,-1,'#7a5a32'],[-14,-13,-1,2,'#2e2012'],[-1,6,-1,1,'#3a3836'],[1,3,2,4,'#2a2826'],[6,34,-1,0,'#3a3836'],[6,34,-1,-1,'#6a6866'],[11,11,-2,1,'#8a8a86'],[22,22,-2,1,'#8a8a86'],[34,35,-1,0,'#141210'],[3,4,-3,-2,'#8a8a86'],[30,30,-2,-2,'#8a8a86']]};

// ---- new weapon art: [along0, along1, across0, across1, colour], grip at 0
Object.assign(WS,(()=>{const W='#6a4a2a',WL='#8a6a3e',WD='#4a3018',ST='#8a8a86',SB='#c0c0bc',ED='#e0e0dc',IR='#4a4a4c',DK='#2a2826',RC='#3a3836',BR='#b08a3a';
  const chain=[];for(let t=-4;t<24;t+=3){chain.push([t,t+1,-1,1,'#5a5a5c']);chain.push([t+1.5,t+2.5,0,0,'#7a7a7c'])}chain.push([25,27,-2,1,IR]);
  return{
  bottle:[[-3,2,-1,0,'#3a5a3a'],[3,8,-2,2,'#2e4a2e'],[3,8,-2,-2,'#5a7a5a'],[9,10,-2,-1,'#6a8a6a'],[9,11,0,1,'#6a8a6a']],
  golf:[[-5,1,-1,1,'#2a2420'],[1,22,0,0,'#7a5a3a'],[22,25,0,4,'#5a5a58'],[22,25,0,0,ST]],
  singletree:[[-6,22,-1,1,W],[-6,22,-1,-1,WL],[-7,-6,-1,1,IR],[22,24,-2,2,IR],[8,9,-3,-2,IR]],
  spoke:[[-5,-4,-1,0,WD],[-4,12,-1,0,WL],[12,18,-2,1,'#7a5a32']],
  axehandle:[[-5,-3,-1,1,W],[-3,20,-1,0,WL],[20,25,-2,1,'#7a5a32']],
  tireiron:[[-6,-4,0,2,'#3a3a3c'],[-4,18,0,0,'#3a3a3c'],[-4,18,-1,-1,'#6a6a6e'],[18,20,-3,1,'#3a3a3c']],
  cornknife:[[-5,2,-1,1,'#5a3a22'],[3,22,-1,2,'#9a9a94'],[3,22,2,2,ED],[22,23,-1,1,'#9a9a94']],
  shovel:[[-6,-4,-1,1,WD],[-4,16,0,0,'#7a5a3a'],[16,24,-3,3,'#5a5c58'],[16,24,-3,-3,'#8a8c88'],[24,25,-2,2,'#6a6c68']],
  cleaver:[[-4,2,-1,0,'#4a3020'],[3,12,-5,1,'#9a9a94'],[3,12,1,1,ED],[4,5,-4,-3,'#3a3a38']],
  razor:[[-4,3,-1,0,'#d8d0b8'],[4,10,-1,0,'#c8c8c4'],[4,10,0,0,'#f0f0ec']],
  knuckles:[[0,5,-2,2,BR],[0,5,-2,-2,'#d8b860'],[1,1,-3,3,'#8a6a2a'],[4,4,-3,3,'#8a6a2a']],
  poker:[[-5,1,-1,1,'#3a3a3c'],[1,25,0,0,IR],[25,28,0,0,'#6a6a6e'],[22,24,1,3,IR]],
  sickle:[[-4,3,-1,1,W],[4,10,-2,-1,'#9a9a94'],[10,14,-4,-2,'#9a9a94'],[14,16,-6,-4,'#9a9a94'],[16,18,-4,-2,SB],[12,16,-1,0,'#9a9a94']],
  hoe:[[-6,-4,-1,1,'#5a3e22'],[-4,24,0,0,'#7a5a3a'],[24,26,0,6,'#5a5c58'],[24,24,1,6,'#8a8c88']],
  rake:[[-4,24,0,0,'#7a5a3a'],[24,25,-5,5,IR],[26,28,-5,-5,IR],[26,28,-2,-2,IR],[26,28,1,1,IR],[26,28,4,4,IR]],
  huskhook:[[-2,2,-2,2,W],[3,6,0,0,ST],[6,7,-2,0,ST]],
  shears:[[-5,-4,-2,2,'#6a6a66'],[-4,2,-2,-1,ST],[-4,2,1,2,ST],[3,11,-1,0,'#a8a8a4'],[3,11,0,1,'#c8c8c4']],
  scoop:[[-6,-4,-1,1,'#5a3e22'],[-4,14,0,0,'#7a5a3a'],[14,24,-4,4,'#6a6c68'],[14,24,-4,-4,'#9a9c98'],[24,25,-4,4,'#4a4c48']],
  hoofknife:[[-4,2,-1,1,W],[3,8,-1,0,'#a8a8a4'],[8,10,-2,-1,'#a8a8a4'],[9,10,0,0,'#c8c8c4']],
  crowbar:[[-8,-7,2,3,'#3a3a3c'],[-7,-5,0,2,'#3a3a3c'],[-5,22,0,0,'#3a3a3c'],[-5,22,-1,-1,'#6a6a6e'],[22,24,-3,0,'#3a3a3c']],
  pitchfork:[[-5,24,0,0,'#7a5a3a'],[24,25,-3,3,IR],[25,32,-3,-3,'#6a6a6e'],[25,32,0,0,'#6a6a6e'],[25,32,3,3,'#6a6a6e']],
  hayhook:[[-2,0,-3,3,W],[1,8,0,0,'#6a6a6e'],[8,11,-1,-1,'#6a6a6e'],[11,12,0,2,'#6a6a6e'],[10,10,3,3,ST]],
  icepick:[[-4,2,-1,1,'#7a5a3a'],[3,14,0,0,'#a8a8a4'],[14,15,0,0,'#d0d0cc']],
  blackjack:[[-4,2,-1,0,'#2a2018'],[3,8,-2,1,'#3a2a20'],[3,8,-2,-2,'#5a4030']],
  nightstick:[[-5,-4,-1,0,'#2a2018'],[-4,18,-1,0,'#3a2a1c'],[-4,18,-1,-1,'#5a4030'],[-2,-2,1,3,'#3a2a1c']],
  flail:[[-5,12,0,0,'#7a5a3a'],[12,14,0,0,'#5a3e22'],[14,26,-1,1,WL],[14,26,-1,-1,'#a8844e']],
  hayknife:[[-4,-2,-3,3,W],[-2,8,0,0,'#5a5c58'],[8,24,-2,3,ST],[8,24,3,3,SB],[10,10,4,4,SB],[14,14,4,4,SB],[18,18,4,4,SB],[22,22,4,4,SB]],
  billhook:[[-4,3,-1,1,W],[4,14,-1,2,'#9a9a94'],[14,17,-3,2,'#9a9a94'],[16,17,-4,-3,SB],[4,14,2,2,'#d0d0cc']],
  posthole:[[-6,18,-2,-1,'#7a5a3a'],[-6,18,1,2,'#7a5a3a'],[18,26,-3,-1,'#5a5c58'],[18,26,1,3,'#5a5c58']],
  chain,
  snare:[[-6,30,0,0,'#7a5a3a'],[30,34,-2,-2,'#9a9a96'],[30,34,2,2,'#9a9a96'],[34,34,-2,2,'#9a9a96']],
  brand:[[-5,0,-1,1,W],[0,22,0,0,'#3a3a3c'],[22,23,-3,3,'#3a3a3c'],[23,26,-3,-2,'#3a3a3c'],[23,26,2,3,'#3a3a3c']],
  woodaxe:[[-6,-4,0,1,'#5a3e22'],[-4,22,0,1,WL],[19,24,-3,1,'#4a4a48'],[18,25,2,7,ST],[18,25,7,7,'#d0d0cc']],
  pickaxe:[[-6,20,0,1,'#7a5a3a'],[19,22,-8,8,IR],[20,21,-10,-9,'#6a6a6e'],[20,21,9,10,'#6a6a6e']],
  sledge:[[-6,20,0,1,WL],[19,26,-4,5,'#3a3a3e'],[19,19,-4,5,'#5a5a5e']],
  scythe:[[-6,28,0,0,'#7a5a3a'],[8,9,-3,0,'#5a3e22'],[27,29,-1,2,'#7a7a76'],[24,27,3,6,ST],[18,24,6,9,'#9a9a94'],[14,18,8,10,'#b0b0ac'],[14,24,9,9,ED]],
  maul:[[-6,20,0,1,WL],[18,25,-3,4,IR],[18,25,4,7,'#7a7a76'],[18,25,7,7,SB]],
  mattock:[[-6,20,0,1,'#7a5a3a'],[19,22,-7,7,IR],[18,23,7,9,'#6a6a6e'],[20,21,-9,-8,'#6a6a6e']],
  trenchknife:[[-3,1,-3,2,BR],[-3,1,-3,-3,'#d8b860'],[2,13,-1,1,'#9a9a94'],[2,13,-1,-1,'#d0d0cc'],[14,15,0,0,'#9a9a94']],
  canesword:[[-6,-5,-2,2,'#c0a060'],[-5,3,-1,1,'#3a2418'],[3,4,-2,2,'#c0a060'],[5,24,0,0,SB],[5,24,-1,-1,'#e8e8e4'],[25,26,0,0,SB]],
  broadaxe:[[-6,20,0,1,WL],[17,24,-2,1,'#4a4a48'],[15,26,2,9,ST],[15,26,9,9,ED]],
  saber:[[-5,1,-1,1,'#2a2420'],[-5,1,2,3,'#a8a8a4'],[1,2,-3,3,'#a8a8a4'],[3,28,-1,0,'#c8c8c4'],[3,28,-1,-1,'#f0f0ec'],[28,30,0,0,'#c8c8c4']],
  pulaski:[[-6,21,0,1,WL],[19,23,-6,1,'#5a3a2a'],[20,22,-7,-6,'#7a5a3a'],[18,25,2,7,ST],[18,25,7,7,'#d0d0cc'],[19,23,-1,1,'#8a2a1c']],
  // guns
  derringer:[[-1,2,1,4,W],[0,6,-2,0,'#5a5a58'],[0,6,-2,-2,ST],[1,6,1,1,'#3a3a38']],
  pocketrev:[[-1,2,1,4,'#2a2420'],[0,5,-2,0,IR],[2,5,-3,1,'#5a5a5c'],[5,12,-1,0,'#3a3a3c']],
  stevens:[[-12,0,-1,2,'#7a5a32'],[0,4,-1,1,RC],[4,30,0,0,DK],[4,30,-1,-1,'#5a5856'],[6,14,1,1,'#7a5a32']],
  singleshot:[[-12,0,-1,2,W],[0,5,-2,1,IR],[5,30,-1,0,DK],[5,30,-2,-2,'#5a5856'],[7,16,1,2,W],[30,31,-1,0,'#141210']],
  saa:[[-1,3,1,6,'#5a3a22'],[0,7,-2,1,RC],[2,7,-3,1,'#4a4846'],[7,19,-1,0,DK],[8,18,-1,-1,'#5a5856']],
  sw38:[[-1,3,1,5,'#4a3020'],[0,7,-2,1,'#3a3a40'],[2,7,-3,1,'#4a4a52'],[7,16,-1,0,'#2a2a30'],[8,15,-1,-1,'#5a5a62']],
  coach:[[-12,0,-1,2,W],[0,6,-2,1,IR],[6,26,-2,-1,DK],[6,26,0,1,DK],[6,26,-1,-1,'#4a4846'],[8,18,2,3,W],[26,27,-2,1,'#141210']],
  win94:[[-13,0,-1,2,'#7a5a32'],[0,7,-2,1,RC],[1,6,2,4,RC],[7,32,-1,0,DK],[7,32,-1,-1,'#5a5856'],[7,26,1,1,RC],[8,18,1,2,'#7a5a32']],
  spring03:[[-14,0,-1,2,W],[0,8,-2,1,RC],[3,4,-4,-2,'#6a6866'],[8,36,-1,0,DK],[8,30,1,2,W],[30,31,-1,1,RC]],
  win97:[[-12,0,-1,2,W],[0,7,-2,1,RC],[7,30,-2,-1,DK],[10,26,-3,-3,'#5a5856'],[7,24,0,0,RC],[12,20,1,2,'#7a5a32'],[29,31,0,0,'#5a5856']],
  m1911:[[-1,3,1,6,'#5a3a22'],[0,10,-2,0,'#3a3a3c'],[0,10,-2,-2,'#6a6a6e'],[9,11,-1,0,'#2a2a2c']],
  luger:[[-2,2,1,6,W],[0,6,-2,0,'#4a4a4e'],[2,4,-4,-3,'#6a6a6e'],[6,13,-1,0,'#2a2a2c']],
  c96:[[-2,2,1,6,'#5a3a22'],[2,6,1,3,'#3a3a3c'],[0,8,-2,0,'#3a3a3c'],[8,16,-1,0,'#2a2a2c']],
  rem8:[[-13,0,-1,2,'#7a5a32'],[0,9,-2,1,RC],[9,30,-2,0,RC],[9,30,-2,-2,'#5a5856'],[9,20,1,2,'#7a5a32'],[2,5,2,4,DK]],
  flare:[[-1,3,1,6,'#5a3a22'],[0,4,-2,1,'#7a6a3a'],[4,12,-2,1,'#9a8a4a'],[4,12,-2,-2,'#c8b870']],
  thompson:[[-12,0,-1,2,W],[0,9,-2,1,RC],[1,3,2,5,W],[11,13,2,5,W],[9,22,-1,0,DK],[10,18,-2,-2,'#4a4846'],[22,24,-1,0,RC],[5,7,2,7,DK]],
  bar:[[-14,0,-1,2,W],[0,12,-2,1,RC],[4,7,2,6,DK],[12,36,-1,0,DK],[12,28,1,1,RC],[12,22,1,2,W],[36,38,-1,0,RC]]}})());
let WT=lc;const wr=(x,y,w,h,c)=>{WT.fillStyle=c;WT.fillRect(Math.round(x*2)/2,Math.round(y*2)/2,w,h)};
const wsCache=new Map();
function wshape(id,hx,hy,a,scale=1){const S0=WS[id];if(!S0)return;const S=Math.cos(a)<0?S0.map(([t0,t1,o0,o1,col])=>[t0,t1,-o1,-o0,col]):S0;/* pointing left: mirror across the handle so the edge stays down, as a real right hand holds it */const q=((Math.round(a/(Math.PI*2)*96)%96)+96)%96,key=id+'|'+q+'|'+scale+(Math.cos(a)<0?'|m':'');let c=wsCache.get(key);
  if(!c){c=document.createElement('canvas');c.width=c.height=192;const g=c.getContext('2d'),aa=q/96*Math.PI*2,ca=Math.cos(aa),sa=Math.sin(aa),im=g.createImageData(192,192),u=new Uint32Array(im.data.buffer);
    const pk=h=>{const n=parseInt(h.slice(1),16);return(255<<24|(n&255)<<16|((n>>8)&255)<<8|(n>>16))>>>0};
    // shapes are authored in world units; plot them at two pixels per unit with a one-pixel outline
    for(const pass of [0,1])for(const [t0,t1,o0,o1,col] of S){const base=pk(pass?col:'#0b0908'),e=pass?0:.5,hi=pk(pass?mixHex(col,'#ffffff',.12):'#0b0908'),lo=pk(pass?mixHex(col,'#000000',.22):'#0b0908');
      for(let t=(t0-.5-e)*scale;t<=(t1+.5+e)*scale;t+=.25)for(let o=o0-.5-e;o<=o1+.5+e;o+=.25){const X=Math.round(96+(ca*t-sa*o)*2),Y=Math.round(96+(sa*t+ca*o)*2);if(X>=0&&Y>=0&&X<192&&Y<192)u[Y*192+X]=pass&&o<o0?hi:pass&&o>o1?lo:base}}
    g.putImageData(im,0,0);wsCache.set(key,c)}
  WT.drawImage(c,Math.round(hx*2)/2-48,Math.round(hy*2)/2-48,96,96)}
function drawBow(hx,hy,a,draw,nocked){const ca=Math.cos(a),sa=Math.sin(a),pt=(t,o,c)=>wr(hx+ca*t-sa*o,hy+sa*t+ca*o,.5,.5,c);
  const limb=o=>3+(1-(o/13)**2)*5-draw*Math.abs(o)/13*2.5,nock=limb(13)-draw*10;
  const str=(t0,o0,t1,o1,c)=>{const n=Math.ceil(Math.max(Math.abs(t1-t0),Math.abs(o1-o0))*4);for(let i=0;i<=n;i++)pt(t0+(t1-t0)*i/n,o0+(o1-o0)*i/n,c)};
  str(limb(13),13,nock,0,'#d8d0c0');str(limb(-13),-13,nock,0,'#d8d0c0');
  for(let o=-13;o<=13;o+=.25){const t=limb(o);pt(t-.5,o,'#0b0908');pt(t+1.25,o,'#0b0908')}for(const o of [-13.5,13.5])pt(limb(o),o,'#0b0908');
  for(let o=-13;o<=13;o+=.25){const t=limb(o);pt(t,o,Math.abs(o)<2.5?'#3a2a1c':'#8a6a3a');pt(t+.5,o,Math.abs(o)<2.5?'#2a1d14':'#5a3e22');pt(t+.25,o,Math.abs(o)<2.5?'#3a2a1c':'#7a5a32')}
  if(nocked)wshape('arrow',hx+ca*(nock+9),hy+sa*(nock+9),a)}
function heldPos(x,y,d){return[d===1?x-2:d===2?x+2:x+10,y-22]}
const TWO_H={bat:5,rebar:6,pipe:7,board:6,pipeshot:11,piperifle:13,shot:13,rifle:14,bow:1,golf:5,singletree:6,axehandle:6,shovel:8,poker:7,hoe:10,rake:10,scoop:8,crowbar:7,pitchfork:12,flail:6,hayknife:8,posthole:8,chain:5,snare:14,brand:8,woodaxe:7,pickaxe:7,sledge:7,scythe:12,maul:7,mattock:7,broadaxe:6,pulaski:7,
  stevens:12,singleshot:12,coach:11,win94:13,spring03:14,win97:12,rem8:13,thompson:10,bar:13};
const holdOf=(id,one)=>!id||id==='fists'?'':!one&&TWO_H[id]!=null?'2':'1';
function armCols(L,skinHex){const sc=L.top==='tank'||L.top==='dress'?skinHex:(['vest','overalls','scrap'].includes(L.top)?(L.shirtC||'#8a7a62'):(L.topC||'#6a4a30'));
  const gl=L.gloves==='work'?'#5a4028':L.gloves==='fingerless'?'#3a2e24':null;return{s:RAMP(sc),h:RAMP(gl&&L.gloves==='work'?gl:skinHex),c:gl?RAMP(gl):null}}
// where the hands go for a weapon aimed at angle a
function armRig(x,y,d,a,id,draw,one,pose){const ca=Math.cos(a),sa=Math.sin(a),bow=id==='bow';let S,S2,C;x+=(pose&&pose.bx)||0;y+=(pose&&pose.by)||0;
  // weapons are always in the RIGHT hand: facing you that is the screen-left arm, from behind the screen-right one; facing left it is the far arm
  if(d===0){S=[x-10.5,y-45];S2=[x+10.5,y-45];C=[x-6,y-31]}else if(d===3){S=[x+10.5,y-45];S2=[x-10.5,y-45];C=[x+6,y-35]}
  else if(d===1){S=[x+3,y-44];S2=[x-1,y-44];C=[x-1,y-32]}else{S=[x+1,y-44];S2=[x-4,y-44];C=[x+2,y-32]}
  if(pose){C[0]+=pose.cx||0;C[1]+=pose.cy||0}
  const r=bow?12:id&&TWO_H[id]>9?6:8,H=[C[0]+ca*r,C[1]+sa*r*.7],two=holdOf(id,one)==='2';
  if(pose&&pose.oh){H[0]=C[0]+pose.oh[0];H[1]=C[1]+pose.oh[1]}                    // an overhead swing places the hands itself
  if(pose){H[0]+=pose.hx||0;H[1]+=pose.hy||0}
  const t=bow?-5-(draw||0)*10:TWO_H[id]||0,H2=two?[H[0]+ca*t,H[1]+sa*t]:null;return{S,S2,H,H2,two}}
// ---- arms for the full-size body when a weapon is in hand: drawn to the same detail as the body art (half-unit pixels), in the outfit's
// own sleeve: rolled shirt sleeves with a cuff band and a bare forearm, a jacket's full sleeve to the wrist, a dress's elbow sleeve.
// Each limb is a shaded cylinder: ink edge, dark underside, base, a lit strip toward the light (upper left), then the hand.
function armStyle(L,skinHex){const hx2=h=>{const n=parseInt(String(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]},OC=outfitOf(L),t=OC.key.split('|')[0],sl=SLEEVED.has(t)||t==='dress'?OC.outer:t==='tank'?skinHex:OC.shirt,gl=L.gloves==='work'?'#5a4028':L.gloves==='fingerless'?'#3a2e24':null;
  return{sleeve:hx2(sl),skin:hx2(skinHex),glove:gl?hx2(gl):null,full:SLEEVED.has(t),roll:!SLEEVED.has(t)&&t!=='dress'&&t!=='tank'}}
function drawArmNB(S,H,A){const dx=H[0]-S[0],dy=H[1]-S[1],l=Math.hypot(dx,dy)||1;let px=-dy/l,py=dx/l;if(py<0){px=-px;py=-py}
  const bend=Math.max(0,11-l)*.4+1.2,E=[(S[0]+H[0])/2+px*bend,(S[1]+H[1])/2+py*bend],ux=(H[0]-E[0])/(Math.hypot(H[0]-E[0],H[1]-E[1])||1),uy=(H[1]-E[1])/(Math.hypot(H[0]-E[0],H[1]-E[1])||1);
  const W=[H[0]-ux*1.6,H[1]-uy*1.6],r2=v=>Math.round(v*2)/2,css=(c,k)=>`rgb(${Math.min(255,c[0]*k[0])|0},${Math.min(255,c[1]*k[1])|0},${Math.min(255,c[2]*k[2])|0})`;
  const K0=[.43,.46,.5],K1=[.66,.7,.76],K2=[1,1,1],K3=[1.25,1.2,1.12];
  const seg=(p,q,w)=>{const n=Math.max(2,Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*4)),o=[];for(let i=0;i<=n;i++)o.push([p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,w]);return o};
  const limbs=[[seg(S,E,3.8),A.sleeve],A.full?[seg(E,W,3.4),A.sleeve]:[seg(E,W,2.8),A.skin]];
  if(A.roll)limbs.push([seg([E[0]-ux*.4,E[1]-uy*.4],[E[0]+ux*1.1,E[1]+uy*1.1],4.2),A.sleeve,1]);        // the rolled cuff above the elbow
  if(A.full)limbs.push([seg([W[0]-ux*1.1,W[1]-uy*1.1],W,3.8),A.sleeve,2]);                                // the jacket's cuff at the wrist
  const hand=[seg(W,H,3.2),A.glove||A.skin];
  for(const [pts] of [...limbs,hand])for(const [x,y,w] of pts)rect(r2(x-w/2)-.5,r2(y-w/2)-.5,w+1,w+1,'#0b0908');      // ink edge round everything
  for(const [pts,c,kind] of [...limbs,hand]){
    for(const [x,y,w] of pts)rect(r2(x-w/2),r2(y-w/2),w,w,css(c,K1));                                               // underside in shade
    for(const [x,y,w] of pts)rect(r2(x-w/2),r2(y-w/2),w-.5,w-.5,css(c,kind===2?K1:K2));                              // base
    for(const [x,y,w] of pts)rect(r2(x-w/2),r2(y-w/2),Math.max(.5,w*.4),Math.max(.5,w*.4),css(c,K3));                // lit toward the upper left
    if(kind){const [x,y,w]=pts[pts.length-1];rect(r2(x-w/2),r2(y+w/2)-.5,w,.5,css(c,K0))}}                           // the cuff's lower edge
  const [hx,hy]=H;rect(r2(hx)-1,r2(hy)+.5,2,.5,css(A.glove||A.skin,K0));rect(r2(hx)-.5,r2(hy)-1,.5,.5,css(A.glove||A.skin,K0))}  // knuckles and the thumb's crease
// ---- the character's own arms, posed: the arm layer of the body art (characters/body-art.js) for this outfit and facing is cut into
// upper arm and forearm + hand, each a small canvas with an ink edge, and turned at the shoulder and elbow (two-bone reach) so the hand
// lands on the weapon's grip. Same pixels, sleeves, cuffs and hands as the walking body. Cached per look and facing.
const ARMC=new Map(),ARMLAY=[document.createElement('canvas'),document.createElement('canvas')];
const zRot=c=>{const g=(c[0]+c[1]+c[2])/3;return[(c[0]*.55+g*.25+66*.2)*.78,(c[1]*.55+g*.25+64*.2)*.78,(c[2]*.55+g*.25+52*.2)*.78]};
function bodyPalette(L){const hx=h=>{const n=parseInt(String(h).slice(1),16);return[(n>>16)&255,(n>>8)&255,n&255]},OC=outfitOf(L);
  const ramp=c=>[[c[0]*.43,c[1]*.46,c[2]*.5],[c[0]*.66,c[1]*.7,c[2]*.76],c,[Math.min(255,c[0]*1.25),Math.min(255,c[1]*1.2),c[2]*1.12]];
  const soil=c=>[(c[0]*.7+74*.3)*.9,(c[1]*.7+60*.3)*.9,(c[2]*.7+42*.3)*.9];
  const CL={top:hx(OC.shirt),bottom:hx(L.bottomC||'#3a3028'),boot:hx(L.boots||'#2a2016'),leather:[104,70,40],metal:[150,138,100],skin:hx(L._zs||SKINS[L.skin]||SKINS[1]),patch:[112,102,92],brace:[70,58,48],outer:hx(OC.outer),dirt:[88,72,52]};
  if(L._zs)for(const k of ['top','bottom','outer','boot','patch','leather','brace'])CL[k]=zRot(CL[k]);   // the dead: months of weather, faded and dark
  for(const k of ['top','bottom','outer','boot','patch'])CL[k+'d']=soil(CL[k]);
  return BODY_ART.mats.map(m=>m==='line'?[[26,18,14],[26,18,14],[26,18,14],[26,18,14]]:ramp(CL[m]||[128,128,128]))}
function artArms(L,d){
  const V=d===3?'back':d===0?'front':'side',key=[L.sex,L.build,L.top,L.bottom,L.topC,L.shirtC,L.skin,L.bottomC,L._zs||'',V].join('|');let A=ARMC.get(key);if(A)return A;
  if(ARMC.size>400)ARMC.clear();
  const BV=BODY_ART[L.sex==='f'?'f':'m'][L.build==='sturdy'?'sturdy':'gaunt'][V],SET=bodySet(BV,L),R=SET.ia[0],PAL=bodyPalette(L),px=[];
  for(let i=0;i<R.length;i+=3)for(let k=0;k<R[i+2].length;k++){const code=BODY_AL[R[i+2][k]];px.push([R[i],R[i+1]+k,PAL[code>>2][code&3]])}
  const mid=32+BV.ox,groups=V==='side'?[px]:[px.filter(p=>p[1]<mid),px.filter(p=>p[1]>=mid)];
  const piece=list=>{if(!list.length)return null;let r0=1e9,r1=-1,c0=1e9,c1=-1;for(const [r,c] of list){r0=Math.min(r0,r);r1=Math.max(r1,r);c0=Math.min(c0,c);c1=Math.max(c1,c)}
    const w=c1-c0+3,h=r1-r0+3,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d'),id=g.createImageData(w,h),D=id.data,on=new Uint8Array(w*h);
    for(const [r,c,col] of list){const o=(r-r0+1)*w+(c-c0+1);on[o]=1;D[o*4]=col[0];D[o*4+1]=col[1];D[o*4+2]=col[2];D[o*4+3]=255}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const o=y*w+x;if(on[o])continue;if((x>0&&on[o-1])||(x<w-1&&on[o+1])||(y>0&&on[o-w])||(y<h-1&&on[o+w])){D[o*4]=11;D[o*4+1]=9;D[o*4+2]=8;D[o*4+3]=255}}
    g.putImageData(id,0,0);return{cv,r0:r0-1,c0:c0-1}};
  const mean=(list,ra,rb)=>{const q=list.filter(p=>p[0]>=ra&&p[0]<=rb);return q.length?q.reduce((s,p)=>s+p[1]+.5,0)/q.length:null};
  A={ox:BV.ox,arms:groups.map(g=>{if(!g.length)return null;const up=g.filter(p=>p[0]<25),lo=g.filter(p=>p[0]>=25);
    const sh=[4,mean(g,3,8)],el=[24.5,mean(g,21,24)],hd=[44,mean(g,40,46)??mean(g,25,47)];if(sh[1]==null||el[1]==null||hd[1]==null)return null;
    return{up:piece(up),lo:piece(lo),sh,el,hd}})};
  ARMC.set(key,A);return A}
// where an art point (row, column) lands in the world for a body drawn at (x, y) facing d
function artPt(A,d,x,y,p){const ux=12-A.ox+p[1];return[x-23+((d===2?88-ux:ux)+2)/2,y-69+(44+p[0])/2]}
// reach an arm from its shoulder to the hand point H: returns a draw function and where the hand ended up
function poseArm(A,arm,d,x,y,H,dark,g){const mir=d===2,S=artPt(A,d,x,y,arm.sh),E0=artPt(A,d,x,y,arm.el),H0=artPt(A,d,x,y,arm.hd);
  const L1=Math.hypot(E0[0]-S[0],E0[1]-S[1]),L2=Math.hypot(H0[0]-E0[0],H0[1]-E0[1]),restU=Math.atan2(E0[1]-S[1],E0[0]-S[0]),restL=Math.atan2(H0[1]-E0[1],H0[0]-E0[0]);
  let dx=H[0]-S[0],dy=H[1]-S[1],D=Math.hypot(dx,dy)||1;const base=Math.atan2(dy,dx);D=Math.max(Math.abs(L1-L2)+.2,Math.min(L1+L2-.05,D));
  const al=Math.acos(Math.max(-1,Math.min(1,(L1*L1+D*D-L2*L2)/(2*L1*D)))),u1=base+al,u2=base-al,y1=Math.sin(u1),y2=Math.sin(u2),u=y1>=y2?u1:u2;   // the elbow hangs low
  const E=[S[0]+Math.cos(u)*L1,S[1]+Math.sin(u)*L1],Hn=[S[0]+Math.cos(base)*D,S[1]+Math.sin(base)*D],lw=Math.atan2(Hn[1]-E[1],Hn[0]-E[0]);
  const put=(pc,piv,at,rot)=>{if(!pc)return;g.save();g.translate(at[0],at[1]);g.rotate(rot);g.scale(mir?-.5:.5,.5);if(dark)g.filter='brightness(0.72)';
    g.drawImage(pc.cv,-(piv[1]-pc.c0),-(piv[0]-pc.r0));g.restore()};
  return{H:Hn,draw:()=>{put(arm.up,arm.sh,S,u-restU);put(arm.lo,arm.el,E,lw-restL)}}}
function drawArm(S,H,cols,up){const mx=(S[0]+H[0])/2,my=(S[1]+H[1])/2,dx=H[0]-S[0],dy=H[1]-S[1],l=Math.hypot(dx,dy)||1;
  let px=-dy/l,py=dx/l;if(py<0){px=-px;py=-py}const bend=Math.max(0,10-l)*.35+1,E=[mx+px*bend,my+py*bend];
  // round to the half-unit pixel grid; widths in world units (1 unit = 2 px)
  const r2=v=>Math.round(v*2)/2,seg=(p,q,w)=>{const n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])*4),o=[];for(let i=0;i<=n;i++)o.push([p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n,w]);return o};
  const pts=[...seg(S,E,3.4),...seg(E,H,2.8)];
  for(const [x,y,w] of pts)rect(r2(x-w/2)-.5,r2(y-w/2)-.5,w+1,w+1,'#0b0908');
  for(const [x,y,w] of pts){rect(r2(x-w/2),r2(y-w/2),w,w,cols.s.B);rect(r2(x-w/2),r2(y-w/2)+w-1,w,1,cols.s.D);rect(r2(x-w/2)+w-.5,r2(y-w/2),.5,w,cols.s.D)}
  for(const [x,y,w] of pts){rect(r2(x-w/2),r2(y-w/2),.5,w*.6,cols.s.L);rect(r2(x-w/2),r2(y-w/2),w*.6,.5,cols.s.L)}
  if(cols.c){const [x,y]=pts[pts.length-6]||H;rect(r2(x)-1.5,r2(y)-1,3,2,cols.c.B);rect(r2(x)-1.5,r2(y)-1,3,.5,cols.c.L)}
  const hx=r2(H[0]),hy=r2(H[1]);rect(hx-2,hy-2,4.5,4.5,'#0b0908');rect(hx-1.5,hy-1.5,3.5,3.5,cols.h.B);rect(hx-1.5,hy-1.5,1,1,cols.h.L);rect(hx+.5,hy+1,1.5,.5,cols.h.D);rect(hx-1,hy+1.5,2.5,.5,cols.h.D)}
// draws a weapon with the hands actually on it; sprite() paints the body
function drawHolding(x,y,d,a,id,L,skinHex,sprite,opts={}){
  if(!holdOf(id)){sprite();return}
  const rig=armRig(x,y,d,a,id,opts.draw,opts.one,opts.pose),cols=armCols(L,skinHex),bow=id==='bow',ca=Math.cos(a),sa=Math.sin(a);
  const weapon=()=>{if(bow)drawBow(rig.H[0]-ca*8,rig.H[1]-sa*8,a,opts.draw||0,opts.nocked);else if(id==='brick')wshape('brick',rig.H[0]-2,rig.H[1],a);else wshape(id,rig.H[0],rig.H[1],a)};
  // the character's own arms reach for the grip (see artArms); facing the camera or away, the weapon hand is the screen-right arm
  const AA=artArms(L,d),bx=(opts.pose&&opts.pose.bx)||0,by=(opts.pose&&opts.pose.by)||0,ax=x+bx,ay=y+by;
  const side=d===1||d===2,main=side?AA.arms[0]:d===0?AA.arms[0]:AA.arms[1],off=side?AA.arms[0]:d===0?AA.arms[1]:AA.arms[0];   // side views: the arm behind the body is the near arm's pixels, shaded
  // each arm is drawn into its own layer the size of the body's box, then lit exactly as the body is (litDraw), so its colours match
  const ox=x-33,oy=y-77,lay=k=>{const c=ARMLAY[k];c.width=132;c.height=160;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(2,0,0,2,-ox*2,-oy*2);return g};
  const P1=main?poseArm(AA,main,d,ax,ay,rig.H,d===1,lay(0)):null,P2=rig.two&&off?poseArm(AA,off,d,ax,ay,rig.H2,d===2,lay(1)):null;
  const arm=Pq=>{if(!Pq)return;Pq.draw();const c=ARMLAY[Pq===P1?0:1];if(opts.lw)litDraw(c,ox,oy,66,80,opts.lw[0],opts.lw[1],opts.lw[2]);else lc.drawImage(c,ox,oy,66,80)};
  if(d===3){arm(P2);weapon();arm(P1);sprite()}
  else if(d===0){sprite();weapon();arm(P1);arm(P2)}
  else if(d===1){arm(P1);weapon();sprite();arm(P2)}                                // facing left the weapon hand is behind him
  else{arm(P2);sprite();weapon();arm(P1)}}
// ---------- the dead reach with their own arms (same rig as a held weapon): hands out toward you, swipes, grabs, flinches ----------
// H(main) is the screen-left arm facing you / screen-right from behind / the near arm side-on; H2 the other
function zombieArms(x,y,d,z,L,sprite,lw){
  const AA=artArms(L,d),side=d===1||d===2,fw=d===1?-1:1,sm=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],ez=t=>t<0?0:t>1?1:t*t*(3-2*t);
  const sw=k=>Math.sin(now*2.6+z.id*1.7+k)*1.1,ms=d===0?-1:1,ox_=(k,v)=>x+ms*(k?-v:v);    // ms: the screen side of the main arm facing you (left) or away (right)
  const reach=k=>side?[x+fw*(15-k*2)+sw(k)*.6,y-39-k*2+sw(k+1)*.8]:[ox_(k,7)+sw(k)*.5,(d===0?y-28:y-30)+sw(k+2)*.6];   // facing you or away the arms hang out and forward; side-on they reach
  const up=k=>side?[x-fw*(2+k*2),y-58+k*2]:[ox_(k,13),y-57];
  const rake=k=>side?[x+fw*(17-k*2),y-30-k*2]:[ox_(k,-4),y-28];
  const grab=k=>side?[x+fw*(19-k*2),y-40-k*2]:[ox_(k,3),y-35];
  const fling=k=>side?[x-fw*(8+k*2),y-47]:[ox_(k,15),y-41];
  let H=reach(0),H2=reach(1);const ak=z.atkK||'swipe';
  if(z.atk>0&&z.atk0>0&&!z.weapon){const u=clamp(1-z.atk/z.atk0,0,1),wind=ez(u/.6),hit=ez((u-.6)/.25);
    const path=k=>u<.6?sm(reach(k),up(k),wind):sm(up(k),rake(k),hit);
    if(ak==='swipe'){H=path(0);H2=sm(reach(1),up(1),wind*.35)}else if(ak==='heavy'){H=path(0);H2=path(1)}
    else{const g=ez(u/.7);H=sm(reach(0),grab(0),g);H2=sm(reach(1),grab(1),g)}}
  else if(z.recT>0){const ru=z.recDur>0?clamp(z.recT/z.recDur,0,1):1;if(ak==='swipe'||ak==='heavy'){H=sm(reach(0),rake(0),ru);if(ak==='heavy')H2=sm(reach(1),rake(1),ru)}else{H=sm(reach(0),grab(0),ru);H2=sm(reach(1),grab(1),ru)}}
  const hitU=z.stun>0&&(z.rx==='stagger'||z.rx==='knockback')?1:z.snapT>now?clamp((z.snapT-now)/.22,0,1):0;
  if(hitU>0){H=sm(H,fling(0),hitU*.85);H2=sm(H2,fling(1),hitU*.85)}
  const ox=x-33,oy=y-77,lay=k=>{const c=ARMLAY[k];c.width=132;c.height=160;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(2,0,0,2,-ox*2,-oy*2);return g};
  const m=side?AA.arms[0]:d===0?AA.arms[0]:AA.arms[1],o=side?AA.arms[0]:d===0?AA.arms[1]:AA.arms[0];
  const A1=m?poseArm(AA,m,d,x,y,H,false,lay(0)):null,A2=o?poseArm(AA,o,d,x,y,H2,side,lay(1)):null;
  const arm=Q=>{if(!Q)return;Q.draw();litDraw(ARMLAY[Q===A1?0:1],ox,oy,66,80,lw[0],lw[1],false)};
  if(d===3){arm(A1);arm(A2);sprite()}else if(d===0){sprite();arm(A1);arm(A2)}else{arm(A2);sprite();arm(A1)}}
// a derived look for the dead: their own clothes, with the dead skin carried along for the palette
function zLook(z){if(!z._zl||z._zl.src!==z.look)z._zl={...z.look,_zs:z.zx.skin,src:z.look};return z._zl}
const skinOf=L=>mixHex(SKINS[L.skin|0]||SKINS[1],'#8a8478',L.build==='sturdy'?.07:.16);
function drawHeld(x,y,d,w,a){const [hx,hy]=heldPos(x,y,d);
  if(w.type==='bow'){drawBow(hx,hy,a,P.draw,P.arrows>0);return}
  if(w.id==='fists')return;
  if(w.id==='brick'){wshape('brick',hx-2,hy,a);return}
  wshape(w.id,hx,hy,a)}
// ---- stowed gear: everything hangs from a strap, a belt or the pack ----
function wline(x0,y0,x1,y1,c,th=1){const n=Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*2);for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;wr(x,y,th,th,c)}}
function strap(x0,y0,x1,y1,buckle){wline(x0,y0+.5,x1,y1+.5,'#0b0908',1.5);wline(x0,y0,x1,y1,'#3e2c1c',1.5);wline(x0,y0,x1,y1,'#5a4230',.5);
  if(buckle){const bx=x0+(x1-x0)*.55,by=y0+(y1-y0)*.55;wr(bx-.5,by-.5,2,2,'#0b0908');wr(bx-.5,by-.5,1.5,1.5,'#a08050');wr(bx-.5,by-.5,.5,.5,'#e0c070')}}
function bez(p0,p1,p2,c,th,out){const pts=[];for(let i=0;i<=80;i++){const t=i/80,u=1-t;pts.push([u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1],t])}
  if(out)for(const [x,y] of pts)wr(x-.5,y-.5,th+1,th+1,'#0b0908');for(const [x,y,t] of pts)wr(x,y,th,th,typeof c==='function'?c(t):c);return pts}
function stowBow(top,bot,ctl){const st=t=>Math.abs(t-.5)<.07?'#2a1d14':t<.04||t>.96?'#c8b8a0':'#7a5a32';
  wline(top[0],top[1],bot[0],bot[1],'#0b0908',1);wline(top[0]+.5,top[1],bot[0]+.5,bot[1],'#d8d0c0',1);
  bez(top,ctl,bot,st,1.5,true);bez(top,ctl,bot,t=>Math.abs(t-.5)<.07?'#4a3424':'#9a7a4a',.5,false)}
function quiver(x,y){wr(x-1,y-4,6,15,'#0b0908');const F=[[0,'#a83a2a'],[2,'#c8b8a0'],[1,'#a83a2a']];for(const [j,c] of F){wr(x+j,y-8,1,4,'#0b0908');wr(x+j+.5,y-8,1,4,'#a88a5a')}for(const [j,c] of F){wr(x+j-.5,y-10,2,3,'#0b0908');wr(x+j,y-10,1,2,c)}
  wr(x,y-3,4,13,'#5a3a22');wr(x,y-3,1,13,'#7a5232');wr(x+3,y-3,1,13,'#3a2414');wr(x,y-3,4,1,'#3a2414');wr(x,y+2,4,1,'#2a1a10');wr(x+1,y+6,2,1,'#3a2414');wr(x+1,y-6,2,3,'#3e2c1c')}
const LONGGUN=w=>w.type==='gun'&&!w.pistol;
// d: 0 facing viewer, 1 left, 2 right, 3 away. front: true for the pass drawn over the body.
function drawStowed(x,y,d,front,list){
  const gun=list.find(LONGGUN),bow=list.find(w=>w.type==='bow'),mel=list.find(w=>w.type==='melee'&&w.id!=='fists'),pist=list.find(w=>w.id==='eoka');
  const m=d===2?-1:1,X=v=>x+v*m,A=a=>m<0?Math.PI-a:a;
  // long gun: slung butt-down over the back, muzzle past the right shoulder
  if(gun){if(d===0){if(!front)wshape(gun.id,x+7,y-29,Math.atan2(-.8,-.6),.92);else strap(x-8,y-46,x+8,y-27,true)}
    else if(d===3){if(front){strap(x-6,y-26,x+9,y-45,false);wshape(gun.id,x-7,y-29,Math.atan2(-.8,.6),.92)}}
    else if(front){wshape(gun.id,X(7),y-26,A(-Math.PI/2+.12),.92);strap(X(4),y-46,X(-4),y-28,true)}}
  // bow: worn across the body, string over the chest
  if(bow){if(d===0){if(!front)stowBow([x-11,y-54],[x+12,y-20],[x+12,y-50]);else{wline(x-10,y-50,x+11,y-23,'#2a2018',1);wline(x-10,y-51,x+11,y-24,'#d8d0c0',1)}}
    else if(d===3){if(front)stowBow([x+11,y-54],[x-12,y-20],[x-10,y-50])}
    else{if(!front)wline(X(5),y-57,X(7),y-15,'#d8d0c0',1);else bez([X(5),y-57],[X(gun?16:14),y-36],[X(7),y-15],t=>Math.abs(t-.5)<.07?'#2a1d14':t<.04||t>.96?'#c8b8a0':'#7a5a32',2,true)}}
  // long melee: through the pack straps, grip up past the left shoulder
  if(mel&&mel.slot==='back'){if(d===0){if(!front)wshape(mel.id,x+12,y-55,Math.atan2(.95,-.32))}
    else if(d===3){if(front){wshape(mel.id,x-12,y-55,Math.atan2(.95,.32));wr(x-8,y-44,4,2,'#0b0908');wr(x-8,y-45,4,2,'#8a7a52')}}
    else if(front){wshape(mel.id,X(gun||bow?12:10),y-57,A(Math.PI/2+.1));wr(X(gun||bow?10:8)-1,y-41,4,2,'#8a7a52')}}
  // belt tools: loop on the left hip, head up (machete in a scabbard)
  if(mel&&mel.slot==='belt'){const vis=d===0||d===3||d===1;if(vis===front){const bx=d===0?x+9:d===3?x-9:d===1?x+3:x-1;
    if(mel.id==='machete'){wr(bx-2,y-31,5,22,'#0b0908');wr(bx-1,y-30,3,20,'#4a3020');wr(bx-1,y-30,1,20,'#6a4a30');wr(bx-1,y-22,3,1,'#a08050');wr(bx-1,y-37,3,7,'#0b0908');wr(bx,y-36,1,6,'#5a3a22');wr(bx-2,y-31,5,2,'#0b0908');wr(bx-1,y-31,3,1,'#8a8478')}   // wooden grip and a steel guard above the scabbard
    else{wshape(mel.id,bx,y-14,-Math.PI/2);wr(bx-2,y-27,5,2,'#0b0908');wr(bx-2,y-27,5,1,'#3e2c1c')}}}
  // quiver on the right hip
  if(bow){const vis=d===0||d===3;if(vis===front){const qx=d===0?x-13:d===3?x+9:X(5)-(m<0?4:0);quiver(qx,d===0||d===3?y-24:y-27)}}
  // spark pistol tucked through the belt, grip out
  if(pist&&front&&d!==3){const px=d===0?x-3:X(-5);wshape('eoka',px,y-31,d===0?Math.PI/2+.15:A(Math.PI/2-.2),.8)}
  // handgun in a leather holster on the right hip, grip up and back. Facing left, that hip is behind him
  const hol=list.find(w=>w.type==='gun'&&w.pistol&&w.id!=='eoka');
  if(hol&&front&&d!==1){const hx=d===0?x-7:d===3?x+7:x-3,hy=y-30,bk=d===3?-1:1;   // bk: which way the grip leans (toward his back)
    wr(hx-1+bk,hy-5,3,6,'#0b0908');wr(hx+bk,hy-4,1,4,'#5a4030');wr(hx-2,hy-2,5,3,'#0b0908');wr(hx-1,hy-1,3,1,'#6a6a66');   // grip and hammer above the holster
    wr(hx-2,hy,5,12,'#0b0908');wr(hx-1,hy+1,3,10,'#5a3a22');wr(hx-1,hy+1,1,10,'#7a5232');wr(hx-1,hy+10,3,1,'#3a2414')}}
function stowedList(){const e=handsEmpty();return W.filter((w,i)=>w.owned&&w.id!=='fists'&&(i!==P.slot||e))}
function drawItemW(it){const [x,y]=scr(it.x,it.y);rect(x-12,y+3,24,2,'rgba(0,0,0,.35)');
  if(it.kind==='arrows'){wshape('arrow',x,y,-.4);if((it.n||1)>1)wshape('arrow',x+2,y+3,-.3)}
  else if(it.kind==='brick')wshape('brick',x-2,y,0);
  else wshape(it.kind,x-10,y+2,-.35);
  if(Math.floor(now*2)%2){rect(x+8,y-6,1,3,'#fff2c8');rect(x+7,y-5,3,1,'#fff2c8')}}
