// ---------- the empty house north of the highway ----------
// About half way to Hollow Creek, two screens back from the road, where nobody on it can see the roof. npcs/one-night.js uses it.
// Runs after road-bends.js and moves nothing else in the county.
LIVES.lockbox={...LIVES.wrecked,bed:{n:['Safe'],any:['PackCrate','ChairDown']}};
const NIGHT_HOUSE=placeBuilding('pyramid',418,1433,{seed:621,life:'lockbox',paint:'#8a8574',trim:'#6b6250',roofC:'brown',wear:2});
// one safe in the back bedroom. The front bedroom gets an ordinary chest of drawers where the plan put a second one
const NIGHT_SAFE=(()=>{const b=NIGHT_HOUSE.b,L=decos.filter(d=>d.art==='Safe'&&d.x>b.x*TS&&d.x<(b.x+b.w)*TS&&d.y>b.y*TS&&d.y<(b.y+b.h)*TS).sort((a,c)=>a.y-c.y);for(const d of L.slice(1)){d.art='Bureau';d.kind='Bureau'}return L[0]})();
