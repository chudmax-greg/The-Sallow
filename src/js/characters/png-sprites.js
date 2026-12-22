// ---------- external sprite assets (PNG pipeline, stage 1: manifest and loader) ----------
// Standalone character art is stored under src/Assets and embedded by build.js.
// If an atlas fails to load, the original procedural sprite remains the fallback.
const ASSETS_DIR='Assets/';
const ASSET_MANIFEST={
  sheets:{player_01:{files:{normal:PLAYER_ATLAS_DATA}},items_01:{files:{normal:ITEM_ATLAS_DATA}}},
  groups:{
    body:'body/',legs:'legs/',boots:'boots/',shirt:'shirt/',top:'top/',
    hair:'hair/',head:'head/',face:'face/',detail:'detail/',scarf:'scarf/',pack:'pack/'
  }
};
const renderMode={player:'png',npc:'code',guard:'code',zombie:'code',creator:'code'};
const ASSET_CACHE={img:new Map(),missing:[],loaded:0,failed:0,pending:0};
function assetList(){
  const out=[];
  for(const id in ASSET_MANIFEST.sheets){const s=ASSET_MANIFEST.sheets[id];
    for(const pose in s.files)out.push({key:id+'|'+pose,url:s.files[pose]})}
  return out;
}
function loadAssets(){
  const list=assetList();
  ASSET_CACHE.missing.length=0;ASSET_CACHE.loaded=0;ASSET_CACHE.failed=0;ASSET_CACHE.pending=list.length;
  return Promise.all(list.map(({key,url})=>new Promise(res=>{
    const im=new Image();
    im.onload=()=>{ASSET_CACHE.img.set(key,im);ASSET_CACHE.loaded++;ASSET_CACHE.pending--;res(true)};
    im.onerror=()=>{ASSET_CACHE.failed++;ASSET_CACHE.pending--;ASSET_CACHE.missing.push(url);res(false)};
    im.src=url;
  }))).then(()=>{if(window.clearPlayerSprites)window.clearPlayerSprites();return assetStatus()});
}
function assetStatus(){return{loaded:ASSET_CACHE.loaded,failed:ASSET_CACHE.failed,pending:ASSET_CACHE.pending,
  missing:ASSET_CACHE.missing.slice(),sheets:[...ASSET_CACHE.img.keys()],mode:Object.assign({},renderMode)}}
try{loadAssets()}catch(e){}
window.FW_ASSETS={status:assetStatus,load:loadAssets,mode:renderMode,manifest:ASSET_MANIFEST};
// one cell of a sheet, 92 x 144, feet at (46,138). No relight, no outline, no post work.
function pngSprite(d,f,st){
  const sheet=ASSET_CACHE.img.get('player_01|normal');if(!sheet)return null;
  const row=d===3?2:(d===0?0:1);
  const col=(st&&st.idle)?4:Math.max(0,Math.min(3,f|0));
  const c=document.createElement('canvas');c.width=92;c.height=144;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(d===2){g.translate(92,0);g.scale(-1,1)}
  g.drawImage(sheet,col*92,row*144,92,144,0,0,92,144);
  return c;
}
if(/[?&]png=1/.test(location.search))renderMode.player='png';


function finishSprite(){const W=CW,Hh=CH,src=scx.getImageData(0,0,W,Hh),d=src.data,out=new ImageData(W+2,Hh+2),o=out.data;const A=(x,y)=>x<0||y<0||x>=W||y>=Hh?0:d[(y*W+x)*4+3];
  for(let y=0;y<Hh;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(!d[i+3])continue;let k=0;if(!A(x,y-1))k+=14;if(!A(x-1,y))k+=9;if(!A(x+1,y))k-=13;if(!A(x,y+1)&&y<61)k-=9;if(!A(x-1,y-1)&&A(x,y-1)&&A(x-1,y))k+=4;k+=y<22?4:y>52?-6:0;
    const j=((y+1)*(W+2)+x+1)*4;o[j]=clamp(d[i]+k,0,255);o[j+1]=clamp(d[i+1]+k,0,255);o[j+2]=clamp(d[i+2]+k*.9,0,255);o[j+3]=d[i+3]<255?Math.max(d[i+3],200):255}
  for(let y=-1;y<=Hh;y++)for(let x=-1;x<=W;x++){if(A(x,y))continue;let n=0,r=0,g=0,b=0,below=0;for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){if(A(x+dx,y+dy)){const i=((y+dy)*W+x+dx)*4;r+=d[i];g+=d[i+1];b+=d[i+2];n++;if(dy===-1)below=1}}
    if(!n)continue;const t=below?.84:.7,j=((y+1)*(W+2)+x+1)*4;o[j]=r/n*(1-t)+11*t;o[j+1]=g/n*(1-t)+9*t;o[j+2]=b/n*(1-t)+8*t;o[j+3]=255}
  return out}
function breathShift(){const im=scx.getImageData(0,0,CW,46);scx.clearRect(0,0,CW,45);scx.putImageData(im,0,-1)}
