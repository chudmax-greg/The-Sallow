// ---------- external sprite assets (environment art pipeline) ----------
// Character sprites remain on the original renderer. Environmental atlases are
// loaded independently and never replace player, NPC, guard, or infected art.
const ASSETS_DIR='Assets/';
const ASSET_MANIFEST={
  sheets:{items_01:{files:{normal:ITEM_ATLAS_DATA}},props_01:{files:{normal:PROP_ATLAS_DATA}},weapons_01:{files:{normal:WEAPON_ATLAS_DATA}}},
  groups:{}
};
const renderMode={player:'code',npc:'code',guard:'code',zombie:'code',creator:'code'};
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
  }))).then(()=>assetStatus());
}
function assetStatus(){return{loaded:ASSET_CACHE.loaded,failed:ASSET_CACHE.failed,pending:ASSET_CACHE.pending,
  missing:ASSET_CACHE.missing.slice(),sheets:[...ASSET_CACHE.img.keys()],mode:Object.assign({},renderMode)}}
try{loadAssets()}catch(e){}
window.FW_ASSETS={status:assetStatus,load:loadAssets,mode:renderMode,manifest:ASSET_MANIFEST};
