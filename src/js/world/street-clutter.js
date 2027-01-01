// ---------- what is left lying in the streets of Hollow Creek ----------
// An empty street is a bad place to fight and a dull one to walk down. These break the sight lines and give you something to keep between you and them.
// It has to look like a town that came apart in 1932 and has been left to the weather for more than fifty years since. Nothing newer than 1932, nothing that looks fresh. Never lay them out like cover.
// Three things happened here and the street still shows them: a barricade at the west end that did not hold, the townspeople's last stand at the bank corner, and the cars that never got out to the east. Nobody came to help.
// A clutter square is solid without changing the map (CLUT, core/setup.js), so saves and the painted ground stay as they were. 1 hides what is behind it, 2 is low: you can see and shoot over it.
// A kind is [squares wide, 1 or 2, squares deep]. The deep ones stick out into a street, so there are corners to be backed into. Every corner is open on at least one side.
// Each line: column, row (the row its feet stand on), kind. Gaps between things are two squares or more, or none at all.
const CLUTTER_KIND={wagon:[3,1],tipped:[3,1],goods:[3,1],crateheap:[2,1],casks:[2,2],beams:[3,2],trough:[2,2],poledown:[6,2],endwagon:[2,1,3],lumber:[2,2,3],rubble:[4,2,2],treedown:[5,2,2],boards:[5,2],boardside:[1,2,3],wreck:[4,1,2],wreckover:[4,1,2],wreckend:[2,1,3],truck:[5,1,2],tractor:[3,1,2],garbage:[3,2,2],sacks:[4,2],sackside:[1,2,3],wire:[4,2],barricade:[4,1],barside:[2,1,3],poleacross:[1,2,4],desk:[2,2],cans:[2,0],brass:[2,0],helmet:[1,0],tires:[2,0]},STREET_THINGS=[];
(()=>{const MAIN=1490,ELM=1425;
  const L=[
    /* the barricade across the west road, and the hole in it */
    [152,MAIN-3,'barside'],[152,MAIN+4,'barside'],[143,MAIN,'wire'],[146,MAIN+4,'wire'],[162,MAIN+2,'wreckover'],[147,MAIN+2,'cans'],[155,MAIN-1,'tires'],
    /* the bank corner, where the town fell back to: sacks from the lumber yard and the feed store, a truck across the road, a desk out of the bank */
    [231,MAIN,'sacks'],[235,MAIN+2,'sackside'],[231,MAIN+1,'desk'],[240,MAIN+1,'truck'],[224,MAIN+3,'wire'],[246,MAIN+3,'sackside'],[247,MAIN+3,'sacks'],[237,MAIN+5,'sacks'],[254,MAIN-1,'wire'],[233,MAIN+2,'brass'],[236,MAIN,'helmet'],[238,MAIN-1,'brass'],[248,MAIN+1,'brass'],[244,MAIN+3,'brass'],
    /* the cars that tried for the east road */
    [279,MAIN+1,'wreck'],[285,MAIN+2,'wreckend'],[289,MAIN+1,'wreckover'],[295,MAIN,'wreck'],[306,MAIN+2,'wreckend'],[310,MAIN+1,'wreck'],[317,MAIN+2,'wreckover'],[324,MAIN+1,'wreck'],[331,MAIN+2,'wreckend'],[283,MAIN-1,'tires'],[303,MAIN+3,'tires'],[314,MAIN-1,'cans'],
    /* wires down everywhere */
    [222,MAIN+2,'poleacross'],[195,MAIN+2,'poleacross'],[268,MAIN+2,'poleacross'],[203,ELM+3,'poleacross'],[275,ELM+3,'poleacross'],[162,ELM+3,'poleacross'],
    /* tractors, and the heaps behind the shops */
    [203,MAIN+13,'tractor'],[227,1459,'tractor'],[254,1457,'tractor'],[332,MAIN+18,'tractor'],[242,MAIN+12,'wreck'],
    [194,1463,'garbage'],[203,1465,'garbage'],[213,1465,'garbage'],[237,1465,'garbage'],[259,1462,'garbage'],[270,1464,'garbage'],[207,1460,'wreck'],[246,1460,'wreckover'],[199,1463,'cans'],[222,1464,'tires'],[250,1464,'cans'],
    /* Elm Street: the yards people blocked up, and what stood in the road when they stopped */
    [157,ELM-1,'barricade'],[172,ELM-1,'barricade'],[237,ELM-1,'barricade'],[258,ELM-1,'barricade'],[291,ELM-1,'barricade'],[145,ELM+2,'wreck'],[189,ELM+1,'wreckover'],[213,ELM+2,'wreck'],[244,ELM+3,'garbage'],[264,ELM+2,'wreck'],[297,ELM+2,'truck'],[314,ELM+2,'wreckover'],[154,ELM+4,'cans'],[221,ELM+4,'cans'],[254,ELM+4,'tires'],[286,ELM+4,'cans'],
    /* in from the west: somebody tried to close the road at the smithy, and it did not hold */
    [143,MAIN+2,'tipped'],[152,MAIN-2,'casks'],[162,MAIN+3,'crateheap'],[172,MAIN-1,'wagon'],[177,MAIN-1,'wire'],[174,MAIN+3,'garbage'],[180,MAIN+2,'crateheap'],
    /* the shops: awnings down, and what people dropped */
    [191,MAIN-2,'crateheap'],[196,MAIN+1,'poledown'],[206,MAIN-3,'beams'],[210,MAIN-1,'casks'],[219,MAIN+2,'goods'],[222,MAIN-2,'trough'],[226,MAIN-1,'tipped'],
    /* the bank: a run on it, then something worse */
    [260,MAIN+5,'sacks'],[237,MAIN,'crateheap'],[245,MAIN-3,'casks'],[256,MAIN-1,'tipped'],[261,MAIN-3,'beams'],[260,MAIN+2,'crateheap'],[266,MAIN-1,'goods'],[268,MAIN+3,'trough'],
    /* out past the church, where the last ones got away */
    [283,MAIN+1,'wagon'],[291,MAIN-1,'goods'],[295,MAIN+2,'crateheap'],[307,MAIN-1,'casks'],[311,MAIN+1,'poledown'],[322,MAIN+1,'tipped'],
    /* the green */
    [203,MAIN+13,'wagon'],[214,MAIN+19,'crateheap'],[222,MAIN+12,'garbage'],[242,MAIN+12,'goods'],[252,MAIN+18,'tipped'],[262,MAIN+12,'casks'],
    /* Elm Street: families packing */
    [146,ELM+1,'goods'],[157,ELM,'wagon'],[167,ELM+2,'crateheap'],[174,ELM,'goods'],[180,ELM+2,'garbage'],[193,ELM+1,'tipped'],[199,ELM+2,'crateheap'],[212,ELM,'goods'],[219,ELM+2,'poledown'],[231,ELM,'wagon'],[240,ELM+2,'casks'],[247,ELM,'crateheap'],[255,ELM+1,'goods'],[265,ELM+2,'tipped'],[272,ELM,'garbage'],[289,ELM+1,'goods'],[297,ELM+2,'wagon'],[305,ELM,'crateheap'],[316,ELM+1,'tipped'],
    /* the two side roads, and behind the shops */
    [182,1438,'crateheap'],[185,1447,'wagon'],[182,1460,'garbage'],[186,1472,'goods'],[277,1438,'goods'],[281,1447,'crateheap'],[281,1470,'tipped'],
    [194,1462,'beams'],[203,1464,'crateheap'],[212,1463,'casks'],[224,1461,'goods'],[238,1463,'crateheap'],[247,1462,'wagon'],[258,1460,'casks'],[268,1463,'beams'],
    /* Main Street, run up against the shopfronts and left */
    [175,MAIN-3,'wreckend'],[166,MAIN-3,'barside'],[189,MAIN-3,'endwagon'],[201,MAIN-3,'barside'],[215,MAIN-3,'wreckend'],[229,MAIN-4,'rubble'],[239,MAIN-3,'endwagon'],[253,MAIN-3,'barside'],[262,MAIN-3,'wreckend'],[273,MAIN-4,'rubble'],[286,MAIN-3,'barside'],[297,MAIN-3,'endwagon'],[310,MAIN-3,'wreckend'],
    /* and across the road itself */
    [148,MAIN+1,'endwagon'],[168,MAIN+2,'endwagon'],[186,MAIN+1,'treedown'],[203,MAIN+1,'wreckend'],[214,MAIN+2,'endwagon'],[230,MAIN+2,'lumber'],[249,MAIN+2,'endwagon'],[264,MAIN+2,'treedown'],[278,MAIN+2,'endwagon'],[288,MAIN+2,'treedown'],[300,MAIN+2,'endwagon'],[318,MAIN+1,'endwagon'],
    /* yard and lot fences on the far side of the road, half of them gone */
    [151,MAIN+5,'boards'],[156,MAIN+5,'boardside'],[190,MAIN+5,'boards'],[189,MAIN+5,'boardside'],[200,MAIN+5,'boards'],[205,MAIN+5,'boardside'],[210,MAIN+5,'boards'],[209,MAIN+5,'boardside'],[219,MAIN+5,'boards'],[224,MAIN+5,'boardside'],[238,MAIN+5,'boards'],[237,MAIN+5,'boardside'],[247,MAIN+5,'boards'],[252,MAIN+5,'boardside'],[257,MAIN+5,'boards'],[256,MAIN+5,'boardside'],[274,MAIN+5,'boards'],[279,MAIN+5,'boardside'],[303,MAIN+5,'boards'],[302,MAIN+5,'boardside'],
    /* Elm Street: fences between the yards, trees down, wagons crossways */
    [141,ELM-1,'boards'],[146,ELM-1,'boardside'],[157,ELM-1,'boards'],[162,ELM-1,'boardside'],[172,ELM-1,'boards'],[177,ELM-1,'boardside'],[193,ELM-1,'boards'],[198,ELM-1,'boardside'],[208,ELM-1,'boards'],[207,ELM-1,'boardside'],[219,ELM-1,'boards'],[224,ELM-1,'boardside'],[236,ELM-1,'boards'],[241,ELM-1,'boardside'],[258,ELM-1,'boards'],[263,ELM-1,'boardside'],[268,ELM-1,'boards'],[267,ELM-1,'boardside'],[290,ELM-1,'boards'],[295,ELM-1,'boardside'],[308,ELM-1,'boards'],[307,ELM-1,'boardside'],
    [150,ELM+5,'boards'],[155,ELM+7,'boardside'],[170,ELM+5,'boards'],[175,ELM+7,'boardside'],[186,ELM+5,'boards'],[204,ELM+5,'boards'],[209,ELM+7,'boardside'],[223,ELM+5,'boards'],[222,ELM+7,'boardside'],[242,ELM+5,'boards'],[247,ELM+7,'boardside'],[260,ELM+5,'boards'],[283,ELM+5,'boards'],[282,ELM+7,'boardside'],[303,ELM+5,'boards'],
    [151,ELM+3,'endwagon'],[163,ELM+2,'treedown'],[187,ELM+3,'wreckend'],[205,ELM+2,'treedown'],[226,ELM+3,'endwagon'],[235,ELM+3,'lumber'],[251,ELM+3,'wreckend'],[260,ELM+2,'treedown'],[279,ELM+3,'wreckend'],[284,ELM+2,'treedown'],[310,ELM+3,'endwagon'],[144,ELM+3,'lumber'],[169,ELM+3,'lumber'],[197,ELM+4,'endwagon'],[216,ELM+3,'endwagon'],[244,ELM+3,'lumber'],[269,ELM+3,'endwagon'],[292,ELM+3,'lumber'],[301,ELM+4,'endwagon'],[321,ELM+2,'treedown'],[178,ELM+3,'endwagon'],
    /* the side roads and the backs of the shops */
    [184,1441,'wreckend'],[183,1452,'treedown'],[184,1465,'barside'],[279,1442,'treedown'],[278,1453,'wreckend'],[280,1464,'barside'],
    [190,1467,'endwagon'],[199,1467,'boardside'],[208,1467,'lumber'],[229,1467,'boardside'],[234,1467,'lumber'],[253,1467,'boardside'],[264,1467,'endwagon'],
    /* the lanes beside the big houses on the green */
    [162,MAIN+14,'lumber'],[160,MAIN+22,'endwagon'],[304,MAIN+12,'endwagon'],[304,MAIN+20,'lumber'],[330,MAIN+13,'boards'],[330,MAIN+15,'boardside'],[207,MAIN+8,'treedown'],[245,MAIN+7,'treedown'],[219,MAIN+21,'endwagon'],[258,MAIN+21,'treedown']];
  const open=k=>bIdx[k]<0&&!CLUT[k]&&(map[k]===T.GROUND||map[k]===T.ROAD||map[k]===T.DIRT),doors=HOUSES.filter(H=>H.town===1).flatMap(H=>H.doors.filter(([x,y])=>bIdx[idx(x,y)]===H.at.ground[2]));
  const solid=k=>CLUT[k]||bIdx[k]>=0||[T.CAR,T.STRUCT,T.FENCE,T.TREE].includes(map[k]);
  for(const [x,y,kind] of L){const [w,c,d=1]=CLUTTER_KIND[kind],top=y-d+1,yard=kind.startsWith('board');let ok=true;
    for(let j=top;j<=y;j++)for(let i=0;i<w;i++){const k=idx(x+i,j);if(!open(k)||yard&&map[k]!==T.GROUND)ok=false}
    if(!c){if(ok)STREET_THINGS.push({x,y,w,d,kind,flat:1,v:hh(x,y,31)});continue}   /* litter: nothing to trip on */
    /* never against a door, and never leaving a slot one square wide beside something solid */
    if(doors.some(([a,b])=>a>=x-2&&a<=x+w+1&&b>top-4&&b<y+4))ok=false;
    for(let i=0;i<w&&ok;i++)for(const [a,b] of [[top-1,top-2],[y+1,y+2]])if(!solid(idx(x+i,a))&&solid(idx(x+i,b)))ok=false;
    for(let j=top;j<=y&&ok;j++)for(const [a,b] of [[x-1,x-2],[x+w,x+w+1]])if(!solid(idx(a,j))&&solid(idx(b,j)))ok=false;
    if(!ok)continue;for(let j=top;j<=y;j++)for(let i=0;i<w;i++){CLUT[idx(x+i,j)]=c;FURNT[idx(x+i,j)]|=2}STREET_THINGS.push({x,y,w,d,kind,v:hh(x,y,31)})}})();
const nearClutter=makeNear(STREET_THINGS,s=>s.x*TS,s=>s.y*TS);
