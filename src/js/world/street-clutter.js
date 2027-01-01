// ---------- what is left lying in the streets of Hollow Creek ----------
// An empty street is a bad place to fight and a dull one to walk down. These break the sight lines and give you something to keep between you and them.
// It has to look like a town that came apart: each thing is where somebody left it. Never lay them out like cover.
// A clutter square is solid without changing the map (CLUT, core/setup.js), so saves and the painted ground stay as they were. 1 hides what is behind it, 2 is low: you can see and shoot over it.
// Each line: column, row (the row its feet stand on), kind. Gaps between things are two squares or more, or none at all.
const CLUTTER_KIND={wagon:[3,1],tipped:[3,1],goods:[3,1],crateheap:[2,1],casks:[2,2],beams:[3,2],trough:[2,2],horses:[3,2],poledown:[6,2]},STREET_THINGS=[];
(()=>{const MAIN=1490,ELM=1425;
  const L=[
    /* in from the west: somebody tried to close the road at the smithy, and it did not hold */
    [143,MAIN+2,'tipped'],[152,MAIN-2,'casks'],[162,MAIN+3,'crateheap'],[172,MAIN-1,'wagon'],[177,MAIN-1,'horses'],[174,MAIN+3,'horses'],[180,MAIN+2,'crateheap'],
    /* the shops: awnings down, and what people dropped */
    [191,MAIN-2,'crateheap'],[196,MAIN+1,'poledown'],[206,MAIN-3,'beams'],[210,MAIN-1,'casks'],[219,MAIN+2,'goods'],[222,MAIN-2,'trough'],[226,MAIN-1,'tipped'],
    /* the bank: a run on it, then something worse */
    [233,MAIN-2,'horses'],[237,MAIN,'crateheap'],[233,MAIN+3,'wagon'],[242,MAIN+2,'goods'],[245,MAIN-3,'casks'],[256,MAIN-1,'tipped'],[261,MAIN-3,'beams'],[260,MAIN+2,'crateheap'],[266,MAIN-1,'goods'],[268,MAIN+3,'trough'],
    /* out past the church, where the last ones got away */
    [283,MAIN+1,'wagon'],[291,MAIN-1,'goods'],[295,MAIN+2,'crateheap'],[307,MAIN-1,'casks'],[311,MAIN+1,'poledown'],[322,MAIN+1,'tipped'],
    /* the green */
    [203,MAIN+13,'wagon'],[214,MAIN+19,'crateheap'],[222,MAIN+12,'horses'],[242,MAIN+12,'goods'],[252,MAIN+18,'tipped'],[262,MAIN+12,'casks'],
    /* Elm Street: families packing */
    [146,ELM+1,'goods'],[157,ELM,'wagon'],[167,ELM+2,'crateheap'],[174,ELM,'goods'],[180,ELM+2,'horses'],[193,ELM+1,'tipped'],[199,ELM+2,'crateheap'],[212,ELM,'goods'],[219,ELM+2,'poledown'],[231,ELM,'wagon'],[240,ELM+2,'casks'],[247,ELM,'crateheap'],[255,ELM+1,'goods'],[265,ELM+2,'tipped'],[272,ELM,'horses'],[289,ELM+1,'goods'],[297,ELM+2,'wagon'],[305,ELM,'crateheap'],[316,ELM+1,'tipped'],
    /* the two side roads, and behind the shops */
    [182,1438,'crateheap'],[185,1447,'wagon'],[182,1460,'horses'],[186,1472,'goods'],[277,1438,'goods'],[281,1447,'crateheap'],[281,1470,'tipped'],
    [194,1462,'beams'],[203,1464,'crateheap'],[212,1463,'casks'],[224,1461,'goods'],[238,1463,'crateheap'],[247,1462,'wagon'],[258,1460,'casks'],[268,1463,'beams']];
  const open=k=>bIdx[k]<0&&!CLUT[k]&&(map[k]===T.GROUND||map[k]===T.ROAD||map[k]===T.DIRT),doors=HOUSES.filter(H=>H.town===1).flatMap(H=>H.doors.filter(([x,y])=>bIdx[idx(x,y)]===H.at.ground[2]));
  for(const [x,y,kind] of L){const [w,c]=CLUTTER_KIND[kind];let ok=true;
    for(let i=0;i<w;i++)if(!open(idx(x+i,y)))ok=false;
    /* never against a door, and never leaving a slot one square wide beside something solid */
    if(doors.some(([a,b])=>a>=x-2&&a<=x+w+1&&Math.abs(b-y)<4))ok=false;
    const solid=k=>CLUT[k]||bIdx[k]>=0||[T.CAR,T.STRUCT,T.FENCE,T.TREE].includes(map[k]);
    for(let i=0;i<w&&ok;i++)for(const s of [-1,1])if(!solid(idx(x+i,y+s))&&solid(idx(x+i,y+s*2)))ok=false;for(const [a,b] of [[x-1,x-2],[x+w,x+w+1]])if(!solid(idx(a,y))&&solid(idx(b,y)))ok=false;
    if(!ok)continue;for(let i=0;i<w;i++){CLUT[idx(x+i,y)]=c;FURNT[idx(x+i,y)]|=2}STREET_THINGS.push({x,y,w,kind,v:hh(x,y,31)})}})();
const nearClutter=makeNear(STREET_THINGS,s=>s.x*TS,s=>s.y*TS);
