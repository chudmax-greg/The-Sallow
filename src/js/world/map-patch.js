// ---------- saved map edits ----------
// The editor iframe passes ?editor=1 so it can work from a clean generated county.
// Normal game launches apply the saved patch after procedural generation.
(()=>{
  if(new URLSearchParams(location.search).has('editor'))return;
  let raw;
  try{raw=localStorage.getItem('the-sallow-map-patch-v1')}catch(e){return}
  if(!raw)return;
  try{
    const data=JSON.parse(raw),kinds=new Set(['HOME','PHOME','FARMHOUSE','BARN','CHURCH','SCHOOL','BANK','TAVERN','WORKSHOP','STORE','BUTCHER','OUTFITTER','GUNSMITH','RUIN','TOWNHALL','LANDOFFICE','COMMUNITY','LIBRARY','BOARDING','SMITHY','LUMBER','LAUNDRY','STATION','TRADER']);
    const dims={well:[2,2],hay:[2,1],tank:[3,1],silo:[3,3],outhouse:[1,1],tower:[5,5],hill:[4,2],ridge:[5,2],bridge:[4,2],chapel:[3,4],gate:[3,2],cage:[2,2],gallows:[3,2],watch:[2,2]};
    if(data.format!=='the-sallow-map-patch'||!Array.isArray(data.actions))return;
    for(const a of data.actions){
      if(!a||!Number.isInteger(a.x)||!Number.isInteger(a.y)||a.x<0||a.y<0||a.x>=MW||a.y>=MH)continue;
      if(a.type==='tile'&&Number.isInteger(a.value)&&[0,1,2,3,4,8,9,10,11,12,13,15].includes(a.value)){map[idx(a.x,a.y)]=a.value;continue}
      if(a.type==='building'&&kinds.has(a.kind)&&Number.isInteger(a.w)&&a.w>=4&&a.w<=24&&Number.isInteger(a.h)&&a.h>=4&&a.h<=24&&a.x+a.w<MW&&a.y+a.h<MH_W){
        addBld(a.x,a.y,a.w,a.h,{kind:a.kind,brick:false,mat:1,paint:'#6e6a5c',paper:'#4e4436',roof:'gable',chim:true,rug:true},[1],[],0);continue;
      }
      if(a.type==='struct'&&dims[a.kind]&&a.x+dims[a.kind][0]<MW&&a.y+dims[a.kind][1]<MH_W)addStruct(a.x,a.y,dims[a.kind][0],dims[a.kind][1],a.kind);
    }
    // Imported buildings and tile edits must obey the same street-access rule as generated towns.
    enforceStreetFrontage();
    window.__mapPatchApplied=data.actions.length;
  }catch(e){console.warn('The Sallow map patch could not be applied:',e)}
})();
