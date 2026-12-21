// ---------- bounty sites: every camp sits on a named landmark out in the county ----------
function siteClear(x,y,w,h){for(let yy=y-1;yy<=y+h;yy++)for(let xx=x-1;xx<=x+w;xx++){if(xx<2||yy<2||xx>=MW-2||yy>=MH_W-2)return false;const t=map[idx(xx,yy)];if(t!==T.GROUND&&t!==T.DIRT&&t!==T.FIELD&&t!==T.CROP)return false}return true}
function findSite(tx,ty,w,h,r){for(let d=0;d<=r;d++){const steps=Math.max(1,d*8);for(let a=0;a<steps;a++){const an=a/steps*6.283,x=Math.round(tx+Math.cos(an)*d),y=Math.round(ty+Math.sin(an)*d);
    if(nearW(x,y,w,h)||inDist(x,y,w,h,6))continue;if(!siteClear(x,y,w,h))continue;return{x,y}}}return null}
function markSite(key,tx,ty,w,h,kind){const s=findSite(tx,ty,w,h,70);if(!s)return null;if(kind)addStruct(s.x,s.y,w,h,kind);SITES[key]={x:(s.x+w/2)*TS,y:(s.y+h)*TS+(kind?56:22)};return s}
function genSites(){const X0=WX0,Y0=WY0;
  // the mill: the farm windmill nearest the west road
  let best=null,bd=1e9;for(const m of FARM_MILLS){if(nearW(m.tx,m.ty,2,2)||inDist(m.tx,m.ty,1,1,3))continue;const d=Math.hypot(m.tx-(X0-60),m.ty-(Y0-40));if(d<bd){bd=d;best=m}}
  if(best)SITES.mill={x:best.x,y:best.y+44};
  // the Red Barn: the farm barn nearest the north fields, and it gets a signboard
  let barn=null;bd=1e9;for(const b of buildings){if(b.kind!=='BARN'||nearW(b.x,b.y,b.w,b.h))continue;const d=Math.hypot(b.x-(X0+40),b.y-(Y0-90));if(d<bd){bd=d;barn=b}}
  if(barn){barn.sign='RED BARN';barn.signDoor=barn.doors.find(d=>d.side===1)||barn.doors[0];barn.signSeed=(rng()*1e9)|0;SITES.barn={x:(barn.x+barn.w/2)*TS,y:(barn.y+barn.h+1)*TS+4}}
  markSite('hill',12,Y0+58,6,4,'hill');
  markSite('creek',18,Y0-100,4,2,'bridge');
  markSite('well',X0+150,Y0-120,2,2,'well');
  markSite('ridge',X0+260,Y0-30,5,3,'ridge');
  markSite('chapel',X0+210,Y0-190,3,4,'chapel');
  markSite('turnpike',8,Y0-240,3,2,'gate');
}
function townBld(x,y,w,h,brick,extra){
    const bi=buildings.length,b={x,y,w,h,brick,patches:[],doors:[],...(extra||{})};
    for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++){map[idx(xx,yy)]=(xx===x||yy===y||xx===x+w-1||yy===y+h-1)?T.WALL:T.FLOOR;bIdx[idx(xx,yy)]=bi}
    let mx=-1;
    if(w>=10){mx=x+Math.floor(w/2);const gy=ri(y+2,y+h-3);for(let yy=y+1;yy<y+h-1;yy++)map[idx(mx,yy)]=yy===gy?T.DOOR:T.WALL;doorOpen[idx(mx,gy)]=rng()<.5?1:0}
    const sides=[1,0,2,3];for(let k=3;k>0;k--){const j=Math.floor(rng()*(k+1)),t=sides[k];sides[k]=sides[j];sides[j]=t}if(b.front!=null){sides.splice(sides.indexOf(b.front),1);sides.unshift(b.front)}else if(rng()<.6){sides.splice(sides.indexOf(1),1);sides.unshift(1)}
    const nd=w*h>=80?3:2;
    for(let k=0;k<nd;k++){const s=sides[k];let dx,dy;
      for(let t2=0;t2<10;t2++){
        if(s===0){dx=ri(x+2,x+w-3);dy=y}else if(s===1){dx=ri(x+2,x+w-3);dy=y+h-1}else if(s===2){dx=x;dy=ri(y+2,y+h-3)}else{dx=x+w-1;dy=ri(y+2,y+h-3)}
        if(dx!==mx)break}
      if(dx===mx)dx=mx+1;
      map[idx(dx,dy)]=T.DOOR;doorOpen[idx(dx,dy)]=rng()<.3?1:0;b.doors.push({x:dx,y:dy,side:s})}
    b.frontDoor=b.doors.find(d=>d.side===b.front)||b.doors[0]||null;
    for(let k=0;k<4;k++)b.patches.push([rng(),rng(),rng()]);
    const nc=ri(2,3);
    for(let k=0;k<nc;k++)for(let t2=0;t2<40;t2++){const cx=ri(x+1,x+w-2),cy=ri(y+1,y+h-2);if(map[idx(cx,cy)]!==T.FLOOR)continue;
      if(wallish(tAt(cx,cy+1)))continue;
      let nearDoor=false,nearWall=false;for(let q=0;q<8;q++){const tt=tAt(cx+DX[q],cy+DY[q]);if(tt===T.DOOR)nearDoor=true;if(q<4&&tt===T.WALL)nearWall=true}
      if(nearDoor||!nearWall||CTILE.has(cy*MW+cx))continue;
      addCont({tx:cx,ty:cy,x:cx*TS+16,y:cy*TS+16,kind:pick(['Cabinet','Crate','Icebox','Footlocker','Shelf','Dresser','Trunk']),searched:false,b:buildings.length});break}
    buildings.push(b);return b}
