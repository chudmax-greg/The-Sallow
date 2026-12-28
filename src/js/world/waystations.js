// ---------- the roads: waystations to rest at, farms where people still live, and things to find along the way ----------
// side: the yard sits above a west-east road ('h') or to the right of a north-south road ('v')
const WAYS=[{name:'Kettle Stop',x:806,y:1366},{name:"Drover's Rest",x:1986,y:1132},{name:'Tollhouse',x:1748,y:344},{name:'Last Light',x:2700,y:716},{name:'Northfork',x:240,y:905},{name:"Pilgrim's Post",x:930,y:704}];
const HOMESTEADS=[{name:'Haskell Farm',x:455,y:1440},{name:'Sorrel Farm',x:672,y:1330},{name:'Pruett Farm',x:842,y:1452},{name:'Ames Farm',x:1130,y:1270},{name:'Doyle Farm',x:1170,y:1420}];
const SPOTS=[]; // places along the road that the dead have settled on: [tileX, tileY, how many]
