// ---------- only look at what is close: the map's big lists, sorted into squares so each frame touches a screenful instead of the whole county ----------
function makeNear(list,X,Y){const C=512;let n=-1,m=null;return(x0,y0,x1,y1,f)=>{
  if(list.length!==n){n=list.length;m=new Map();list.forEach((o,i)=>{o._i=i;const k=Math.floor(Y(o)/C)*4096+Math.floor(X(o)/C),a=m.get(k);a?a.push(o):m.set(k,[o])})}
  for(let r=Math.floor(y0/C),r1=Math.floor(y1/C);r<=r1;r++)for(let c=Math.floor(x0/C),c1=Math.floor(x1/C);c<=c1;c++){const a=m.get(r*4096+c);if(a)for(const o of a)f(o)}}}
const nearConts=makeNear(containers,c=>c.x,c=>c.y),nearCars=makeNear(cars,c=>c.tx*TS,c=>c.ty*TS),nearStruct=makeNear(STRUCTS,s=>s.x*TS,s=>s.y*TS),nearStair=makeNear(STAIRS,s=>s.x,s=>s.y),nearBld=makeNear(buildings,b=>b.x*TS,b=>b.y*TS);
