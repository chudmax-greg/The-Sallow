// ---------- world generation ----------
function addBld(x,y,w,h,props,doorSides,kinds,nc){const bi=buildings.length,b={x,y,w,h,brick:false,patches:[],doors:[],...props};
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){map[idx(xx,yy)]=(xx===x||yy===y||xx===x+w-1||yy===y+h-1)?T.WALL:T.FLOOR;bIdx[idx(xx,yy)]=bi}
  for(const sd of doorSides){let dx,dy;if(sd===0||sd===1){dx=x+Math.floor(w/2)+ri(-1,1);dy=sd===0?y:y+h-1}else{dx=sd===2?x:x+w-1;dy=y+Math.floor(h/2)+ri(-1,1)}map[idx(dx,dy)]=T.DOOR;doorOpen[idx(dx,dy)]=rng()<.3?1:0;b.doors.push({x:dx,y:dy,side:sd})}
  for(let k=0;k<4;k++)b.patches.push([rng(),rng(),rng()]);
  for(let k=0;k<(nc||ri(2,3));k++)for(let t2=0;t2<40;t2++){const cx=ri(x+1,x+w-2),cy=ri(y+1,y+h-2);if(map[idx(cx,cy)]!==T.FLOOR)continue;if(wallish(tAt(cx,cy+1)))continue;
    let nearDoor=false,nearWall=false;for(let q=0;q<8;q++){const tt=tAt(cx+DX[q],cy+DY[q]);if(tt===T.DOOR)nearDoor=true;if(q<4&&tt===T.WALL)nearWall=true}
    if(nearDoor||!nearWall||CTILE.has(cy*MW+cx))continue;addCont({tx:cx,ty:cy,x:cx*TS+16,y:cy*TS+16,kind:pick(kinds),searched:false,b:bi});break}
  b.frontDoor=b.doors.find(d=>d.side===b.front)||b.doors[0]||null;buildings.push(b);return b}
function addStruct(x,y,w,h,kind){for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)map[idx(xx,yy)]=T.STRUCT;const st={x,y,w,h,kind,v:(rng()*4)|0};STRUCTS.push(st);return st}
const areaFree=(x,y,w,h,m=1)=>{for(let yy=y-m;yy<y+h+m;yy++)for(let xx=x-m;xx<x+w+m;xx++){if(xx<0||yy<0||xx>=MW||yy>=MH)return false;if(map[idx(xx,yy)]!==T.GROUND)return false}return true};
