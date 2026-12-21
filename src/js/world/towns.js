// ---------- towns: straight grids clipped to irregular outlines, with buildings that line the streets ----------
const townHash=(x,y,k)=>{const s=Math.sin(x*127.1+y*311.7+k*74.7)*43758.5453;return s-Math.floor(s)};
function wavyPts(a,b,bend,ph){
  const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,nx=-dy/len,ny=dx/len;
  const steps=Math.max(3,Math.round(len/14)),pts=[],p1=rng()*6.283,p2=ph==null?rng()*6.283:ph;
  for(let i=0;i<=steps;i++){const t=i/steps,env=Math.sin(t*Math.PI),off=env*(bend*Math.sin(t*Math.PI+p2)+bend*.35*Math.sin(t*5.1+p1));pts.push({x:a.x+dx*t+nx*off,y:a.y+dy*t+ny*off})}
  return pts;
}
function townLine(pts,width,type,cells,cob,ext){
  const lo=-((width-1)>>1),hi=lo+width-1;
  for(let s=1;s<pts.length;s++){
    const a=pts[s-1],b=pts[s],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),n=Math.max(1,Math.ceil(len*1.2));
    for(let k=0;k<=n;k++){
      const x=Math.round(a.x+dx*k/n),y=Math.round(a.y+dy*k/n);
      for(let yy=lo;yy<=hi;yy++)for(let xx=lo;xx<=hi;xx++){
        const tx=x+xx,ty=y+yy;if(tx<0||ty<0||tx>=MW||ty>=MH_W)continue;
        const i=idx(tx,ty),c=map[i];
        if(c===T.GROUND||c===T.DIRT||c===T.FIELD||c===T.CROP||c===T.TREE||c===T.FENCE){map[i]=type;if(cob)COB[i]=1}
        if(map[i]===T.ROAD||map[i]===T.DIRT){
          if(cells)cells.add(i);
          if(ext){if(tx<ext.x0)ext.x0=tx;if(tx>ext.x1)ext.x1=tx;if(ty<ext.y0)ext.y0=ty;if(ty>ext.y1)ext.y1=ty}
        }
      }
    }
  }
}
function townBlob(nd,x,y,sc){sc=sc==null?1:sc;const dx=x-nd.x,dy=y-nd.y,a=Math.atan2(dy,dx);const w=1+.16*Math.sin(3*a+nd.p1)+.09*Math.sin(5*a+nd.p2)+.06*Math.sin(2*a+nd.p3);return Math.hypot(dx/nd.rx,dy/nd.ry)<=w*sc}
function gridRoads(c,nodes,cells,ext,o){
  const inMask=o.inMask||((x,y)=>nodes.some(nd=>townBlob(nd,x,y,o.sc==null?.95:o.sc)));
  const bx0=Math.floor(Math.min(...nodes.map(nd=>nd.x-nd.rx*1.35))),bx1=Math.ceil(Math.max(...nodes.map(nd=>nd.x+nd.rx*1.35)));
  const by0=Math.floor(Math.min(...nodes.map(nd=>nd.y-nd.ry*1.35))),by1=Math.ceil(Math.max(...nodes.map(nd=>nd.y+nd.ry*1.35)));
  const drawV=(x,w,type)=>{let ya=-1;for(let y=by0;y<=by1+1;y++){const ok=y<=by1&&inMask(x,y);if(ok&&ya<0)ya=y;else if(!ok&&ya>=0){if(y-ya>=o.minLen)townLine([{x,y:ya},{x,y:y-1}],w,type,cells,false,ext);ya=-1}}};
  const drawH=(y,w,type)=>{let xa=-1;for(let x=bx0;x<=bx1+1;x++){const ok=x<=bx1&&inMask(x,y);if(ok&&xa<0)xa=x;else if(!ok&&xa>=0){if(x-xa>=o.minLen)townLine([{x:xa,y},{x:x-1,y}],w,type,cells,false,ext);xa=-1}}};
  const sx=o.sx,sy=o.sy;
  for(let k=Math.floor((bx0-c.cx)/sx)-1;k<=Math.ceil((bx1-c.cx)/sx)+1;k++){
    const x=Math.round(c.cx+k*sx),w=Math.abs(k)===0?o.centerW:(k%3===0?o.wide:o.w);
    drawV(x,w,o.typeOf?o.typeOf(k,true):o.type);
  }
  for(let j=Math.floor((by0-c.cy)/sy)-1;j<=Math.ceil((by1-c.cy)/sy)+1;j++){
    const y=Math.round(c.cy+j*sy),w=Math.abs(j)===0?o.centerW:(j%3===0?o.wide:o.w);
    drawH(y,w,o.typeOf?o.typeOf(j,false):o.type);
  }
}
function ellPoint(cx,cy,rx,ry,ang,f){const r=1/Math.hypot(Math.cos(ang)/rx,Math.sin(ang)/ry);return{x:cx+Math.cos(ang)*r*f,y:cy+Math.sin(ang)*r*f}}
function ringPts(cx,cy,rx,ry,frac){
  const n=Math.max(24,Math.round((rx+ry)*.09)),pts=[],p1=rng()*6.283,p2=rng()*6.283,p3=rng()*6.283;
  const ox=(rng()*2-1)*rx*.09,oy=(rng()*2-1)*ry*.09;
  for(let i=0;i<=n;i++){const a=i/n*6.283,w=1+.13*Math.sin(3*a+p1)+.07*Math.sin(5*a+p2)+.05*Math.sin(2*a+p3);pts.push({x:cx+ox+Math.cos(a)*rx*frac*w,y:cy+oy+Math.sin(a)*ry*frac*w})}
  return pts;
}
function cobBlob(cx,cy,r,cells,ext){
  for(let y=Math.round(cy-r-3);y<=cy+r+3;y++)for(let x=Math.round(cx-r-3);x<=cx+r+3;x++){
    if(x<0||y<0||x>=MW||y>=MH_W)continue;
    const a=Math.atan2(y-cy,x-cx),rr=r*(1+.14*Math.sin(3*a+1.7)+.08*Math.sin(5*a+.4));
    if(Math.hypot(x-cx,y-cy)>rr)continue;
    const i=idx(x,y),c=map[i];
    if(c===T.GROUND||c===T.DIRT||c===T.FIELD||c===T.CROP||c===T.TREE||c===T.FENCE){map[i]=T.ROAD;COB[i]=1;if(cells)cells.add(i);if(ext){if(x<ext.x0)ext.x0=x;if(x>ext.x1)ext.x1=x;if(y<ext.y0)ext.y0=y;if(y>ext.y1)ext.y1=y}}
  }
}
function plantTree(x,y){
  if(x<1||y<1||x>=MW-1||y>=MH_W-1||map[idx(x,y)]!==T.GROUND)return false;
  for(let q=0;q<8;q++)if(tAt(x+DX[q],y+DY[q])===T.DOOR)return false;
  map[idx(x,y)]=T.TREE;return true;
}
function addCountryField(x,y,w,h){
  if(x<2||y<2||x+w>=MW-2||y+h>=MH_W-2)return false;
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)if(map[idx(xx,yy)]!==T.GROUND)return false;
  const crop=rng()<.55?T.CROP:T.FIELD;
  for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)map[idx(xx,yy)]=crop;
  if(rng()<.75){
    for(let xx=x-1;xx<=x+w;xx++)for(const yy of [y-1,y+h])if(yy>0&&yy<MH_W&&map[idx(xx,yy)]===T.GROUND)map[idx(xx,yy)]=T.FENCE;
    for(let yy=y-1;yy<=y+h;yy++)for(const xx of [x-1,x+w])if(xx>0&&xx<MW&&map[idx(xx,yy)]===T.GROUND)map[idx(xx,yy)]=T.FENCE;
    const side=ri(0,3);let gx,gy;
    if(side===0){gx=ri(x+1,x+w-2);gy=y-1}
    else if(side===1){gx=ri(x+1,x+w-2);gy=y+h}
    else if(side===2){gx=x-1;gy=ri(y+1,y+h-2)}
    else{gx=x+w;gy=ri(y+1,y+h-2)}
    if(gx>0&&gy>0&&gx<MW&&gy<MH_W&&map[idx(gx,gy)]===T.FENCE){
      map[idx(gx,gy)]=crop===T.CROP?crop:T.GROUND;
      const gx2=side<2?gx+1:gx,gy2=side<2?gy:gy+1;
      if(gx2>0&&gy2>0&&gx2<MW&&gy2<MH_W&&map[idx(gx2,gy2)]===T.FENCE)map[idx(gx2,gy2)]=crop===T.CROP?crop:T.GROUND;
    }
  }
  return true;
}
function townStyle(c,x,y,w,h){
  const nx=(x+w/2-c.cx)/c.rx,ny=(y+h/2-c.cy)/c.ry,core=clamp(1-Math.hypot(nx,ny),0,1);
  const patch=townHash(Math.floor(x/18),Math.floor(y/18),c.seed||7);
  const brick=rng()<clamp((c.brick||0)*(.6+.9*core+.45*patch),0,.98);
  const s2=clamp((c.st2||0)*(.45+1.05*core)*(.55+.9*patch),0,.8);
  const s3=clamp((c.st3||0)*(.3+1.35*core)*(.5+1.1*patch),0,.65);
  const r=rng(),st=r<s3?3:r<s2+s3?2:1;
  return{brick,st};
}
function placeLots(o){
  const roads=o.roads||[];if(!roads.length)return{placed:0,x0:1e9,y0:1e9,x1:-1,y1:-1};
  const res=o.reserved,pad=o.margin==null?2:o.margin,target=o.target||0,tries=o.tries||Math.round(target*(o.tryMul||24));
  const wmin=o.wmin==null?6:o.wmin,wmax=o.wmax==null?10:o.wmax,hmin=o.hmin==null?5:o.hmin,hmax=o.hmax==null?8:o.hmax;
  let placed=0,x0=1e9,y0=1e9,x1=-1,y1=-1;
  for(let t=0;t<tries&&placed<target;t++){
    const i=roads[(rng()*roads.length)|0];if(map[i]!==T.ROAD&&map[i]!==T.DIRT)continue;
    const tx=i%MW,ty=(i/MW)|0,side=(rng()*4)|0,w=ri(wmin,wmax),h=ri(hmin,hmax);
    let x,y,front;
    if(side===0){let wy=ty-1;while(wy>0&&(map[wy*MW+tx]===T.ROAD||map[wy*MW+tx]===T.DIRT))wy--;x=tx-(w>>1);y=wy-h+1;front=1}
    else if(side===1){let wy=ty+1;while(wy<MH_W-1&&(map[wy*MW+tx]===T.ROAD||map[wy*MW+tx]===T.DIRT))wy++;x=tx-(w>>1);y=wy;front=0}
    else if(side===2){let wx=tx+1;while(wx<MW-1&&(map[ty*MW+wx]===T.ROAD||map[ty*MW+wx]===T.DIRT))wx++;x=wx;y=ty-(h>>1);front=2}
    else{let wx=tx-1;while(wx>0&&(map[ty*MW+wx]===T.ROAD||map[ty*MW+wx]===T.DIRT))wx--;x=wx-w+1;y=ty-(h>>1);front=3}
    if(x<1||y<1||x+w>=MW-1||y+h>=MH_W-1)continue;
    if(res&&res.size){let bad=false;for(let yy=y-1;yy<=y+h&&!bad;yy++)for(let xx=x-1;xx<=x+w;xx++)if(res.has(yy*MW+xx)){bad=true;break}if(bad)continue}
    if(!freeFor(x,y,w,h,pad))continue;
    const sty=townStyle(o,x,y,w,h);
    townBld(x,y,w,h,sty.brick,{st:sty.st,dist:o.name,front});
    placed++;if(x<x0)x0=x;if(y<y0)y0=y;if(x+w-1>x1)x1=x+w-1;if(y+h-1>y1)y1=y+h-1;
  }
  return{placed,x0,y0,x1,y1};
}

/* A town building is only valid when one of its public entrances reaches a street.
   Short empty-ground connections become dirt walks; walls, fences, trees and other
   buildings are never crossed. Farmsteads outside settlements are intentionally exempt. */
let FRONTAGE_REPORT={checked:0,connected:0,exempt:0,failed:[]};
function frontageWalkable(x,y){
  if(x<1||y<1||x>=MW-1||y>=MH_W-1)return false;
  const t=map[idx(x,y)];return t===T.GROUND||t===T.DIRT||t===T.ROAD;
}
function frontageRoute(candidates,maxSteps){
  const queue=[],parent=new Map(),origin=new Map(),depth=new Map(),dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const c of candidates){
    if(!frontageWalkable(c.x,c.y))continue;
    const i=idx(c.x,c.y);if(parent.has(i))continue;
    parent.set(i,-1);origin.set(i,c);depth.set(i,0);queue.push(i);
  }
  for(let head=0;head<queue.length;head++){
    const i=queue[head],x=i%MW,y=(i/MW)|0,t=map[i],d=depth.get(i);
    if(t===T.ROAD||t===T.DIRT){
      const path=[];let p=i;while(p>=0){path.push(p);p=parent.get(p)}path.reverse();
      return{path,origin:origin.get(i),length:path.length-1};
    }
    if(d>=maxSteps)continue;
    for(const [dx,dy] of dirs){const nx=x+dx,ny=y+dy;if(!frontageWalkable(nx,ny))continue;
      const ni=idx(nx,ny);if(parent.has(ni))continue;
      parent.set(ni,i);origin.set(ni,origin.get(i));depth.set(ni,d+1);queue.push(ni);
    }
  }
  return null;
}
function frontageUrbanDistrict(b){
  const cx=b.x+b.w/2,cy=b.y+b.h/2;
  return DISTRICTS.find(d=>!d.noMap&&(d.name==='Warwick'||(d.tier||0)>0||d.way===1)&&cx>=d.x0&&cx<=d.x1&&cy>=d.y0&&cy<=d.y1)||null;
}
function frontageDoorCandidates(b){
  const doors=(b.doors||[]).filter(d=>d&&Number.isInteger(d.side));
  const preferred=b.frontDoor||doors.find(d=>d.side===b.front)||doors[0];
  doors.sort((a,c)=>(a===preferred?-1:c===preferred?1:0));
  return doors.map(d=>({x:d.x+(d.side===2?-1:d.side===3?1:0),y:d.y+(d.side===0?-1:d.side===1?1:0),door:d,side:d.side,wallX:d.x,wallY:d.y}));
}
function frontageFacadeCandidates(b){
  const preferred=b.frontDoor?.side??b.front??(b.doors&&b.doors[0]?b.doors[0].side:1);
  const sides=[preferred,0,1,2,3].filter((v,i,a)=>a.indexOf(v)===i),out=[];
  for(const side of sides){
    const len=side<2?b.w:b.h,mid=Math.floor((len-1)/2),offsets=[0,-1,1,-2,2,-3,3];
    for(const off of offsets){const p=mid+off;if(p<1||p>=len-1)continue;
      let wx,wy,ox,oy;
      if(side===0){wx=b.x+p;wy=b.y;ox=wx;oy=wy-1}
      else if(side===1){wx=b.x+p;wy=b.y+b.h-1;ox=wx;oy=wy+1}
      else if(side===2){wx=b.x;wy=b.y+p;ox=wx-1;oy=wy}
      else{wx=b.x+b.w-1;wy=b.y+p;ox=wx+1;oy=wy}
      if(map[idx(wx,wy)]!==T.WALL&&map[idx(wx,wy)]!==T.DOOR)continue;
      out.push({x:ox,y:oy,door:null,side,wallX:wx,wallY:wy});
    }
  }
  return out;
}
function enforceStreetFrontage(){
  const report={checked:0,connected:0,exempt:0,failed:[]};
  for(let bi=0;bi<buildings.length;bi++){
    const b=buildings[bi];if(!b||b.upper||!Number.isInteger(b.x)||!Number.isInteger(b.y)||!b.w||!b.h)continue;
    const district=frontageUrbanDistrict(b),ruralFarm=!district&&b.farm&&(b.kind==='FARMHOUSE'||b.kind==='BARN');
    if(ruralFarm){b.frontageExempt=true;b.frontAccess=null;report.exempt++;continue}
    report.checked++;
    let route=frontageRoute(frontageDoorCandidates(b),36),created=false;
    if(!route){route=frontageRoute(frontageFacadeCandidates(b),48);created=!!route}
    if(!route){
      b.frontAccess=false;b.frontageError='No unblocked route to a public street';
      report.failed.push({name:b.sign||b.propId||b.kind||('Building '+bi),x:b.x,y:b.y});
      continue;
    }
    const c=route.origin;let door=c.door;
    if(!door){
      door=(b.doors||[]).find(d=>d.x===c.wallX&&d.y===c.wallY);
      if(!door){
        const di=idx(c.wallX,c.wallY);map[di]=T.DOOR;doorOpen[di]=0;
        door={x:c.wallX,y:c.wallY,side:c.side};b.doors.push(door);
      }
    }
    for(const i of route.path)if(map[i]===T.GROUND)map[i]=T.DIRT;
    b.front=door.side;b.frontDoor=door;b.frontAccess=true;b.frontageExempt=false;b.frontPathLength=route.length;
    if(b.sign)b.signDoor=door;
    report.connected++;
    if(created)b.frontDoorCreated=true;
  }
  FRONTAGE_REPORT=report;return report;
}
function placeOrgCars(roads,count){
  let placed=0;
  for(let t=0;t<count*90&&placed<count;t++){
    const i=roads[(rng()*roads.length)|0],x=i%MW,y=(i/MW)|0;
    if(map[i]!==T.ROAD||COB[i])continue;
    const hasH=(x>0&&map[idx(x-1,y)]===T.ROAD)||(x<MW-1&&map[idx(x+1,y)]===T.ROAD);
    const hasV=(y>0&&map[idx(x,y-1)]===T.ROAD)||(y+1<MH_W&&map[idx(x,y+1)]===T.ROAD);
    if(!hasH&&!hasV)continue;
    const hz=hasH&&!hasV?true:hasV&&!hasH?false:rng()<.5;
    const w=hz?4:2,h=hz?2:4;let x0,y0;
    if(hz){x0=x-ri(0,3);y0=y-ri(0,1)}else{x0=x-ri(0,1);y0=y-ri(0,3)}
    let ok=true;
    for(let yy=y0;yy<y0+h&&ok;yy++)for(let xx=x0;xx<x0+w;xx++){if(xx<1||yy<1||xx>=MW-1||yy>=MH_W-1||map[idx(xx,yy)]!==T.ROAD||COB[idx(xx,yy)]){ok=false;break}}
    if(!ok)continue;
    for(let yy=y0;yy<y0+h;yy++)for(let xx=x0;xx<x0+w;xx++)map[idx(xx,yy)]=T.CAR;
    cars.push({tx:x0,ty:y0,h:hz,v:Math.floor(rng()*4)});
    addCont({x:(x0+w/2)*TS,y:(y0+h)*TS-4,tx:x0+(w>>1),ty:y0+h-1,kind:'Car',car:true,searched:false});placed++;
  }
  return placed;
}
const NG_ARM={x:2288,y:335},CAL_ARM={x:2587,y:390};
function genOrganicTown(c){
  const kind=c.kind||'town';
  const d={name:c.name,tier:c.tier||1,x0:Math.round(c.cx-c.rx),y0:Math.round(c.cy-c.ry),x1:Math.round(c.cx+c.rx),y1:Math.round(c.cy+c.ry),u:c.u==null?.5:c.u,walk:c.walk?1:0,noMap:c.noMap?1:0,lx:c.cx,ly:c.cy};
  DISTRICTS.push(d);
  const cells=new Set(),ext={x0:c.cx,y0:c.cy,x1:c.cx,y1:c.cy};
  const mainType=c.type==null?T.ROAD:c.type;
  const nodes=[{x:c.cx,y:c.cy,rx:c.rx,ry:c.ry,p1:rng()*6.283,p2:rng()*6.283,p3:rng()*6.283}];
  const lobes=c.lobes==null?(kind==='city'?2:kind==='town'?1:kind==='village'?1:0):c.lobes;
  const lbase=rng()*6.283;
  for(let q=0;q<lobes;q++){
    const ang=lbase+q*6.283/Math.max(1,lobes)+(rng()-.5)*.9;
    const lx=c.cx+Math.cos(ang)*c.rx*(.52+rng()*.14),ly=c.cy+Math.sin(ang)*c.ry*(.52+rng()*.14);
    const lrx=c.rx*(.2+rng()*.12),lry=c.ry*(.2+rng()*.12);
    nodes.push({x:lx,y:ly,rx:lrx,ry:lry,p1:rng()*6.283,p2:rng()*6.283,p3:rng()*6.283});
  }
  const arm=(ox,oy,ex,ey,w,t)=>{const len=Math.hypot(ex-ox,ey-oy);if(len<3)return null;townLine([{x:ox,y:oy},{x:ex,y:ey}],w,t,cells,false,ext);return{x:ex,y:ey}};
  if(kind==='village'){
    gridRoads(c,nodes,cells,ext,{sx:27,sy:25,w:2,wide:2,centerW:2,type:T.DIRT,typeOf:k=>k===0?T.ROAD:T.DIRT,minLen:8,sc:.94});
  }else{
    const big=kind==='city';
    gridRoads(c,nodes,cells,ext,{sx:big?34:30,sy:big?28:26,w:2,wide:big?3:2,centerW:big?4:3,type:mainType,minLen:10,sc:.95});
    // a straight diagonal avenue out to each edge neighborhood keeps the grid joined and gives an old-town layout
    for(let q=1;q<nodes.length;q++){const nd=nodes[q];townLine([{x:c.cx,y:c.cy},{x:nd.x,y:nd.y}],big?3:2,mainType,cells,false,ext)}
  }
  for(const ta of (c.armTo||[]))arm(c.cx,c.cy,ta.x,ta.y,ta.w||2,ta.type==null?mainType:ta.type);
  {
    let best=null,bd=1e9;
    for(const hx of HWX){const dd=Math.abs(c.cx-hx);if(dd<bd){bd=dd;best={x:hx,y:c.cy}}}
    for(const hy of HWY){const dd=Math.abs(c.cy-hy);if(dd<bd){bd=dd;best={x:c.cx,y:hy}}}
    if(best&&bd>4&&bd<=Math.max(c.rx,c.ry)*2.8+45){
      const t=kind==='village'?T.DIRT:mainType;
      townLine([{x:c.cx,y:c.cy},best],2,t,cells,false,ext);
    }
  }
  if(kind==='city'||kind==='town')cobBlob(c.cx,c.cy,kind==='city'?6:4,cells,ext);
  if(c.walk){
    const add=new Set();
    for(const i of cells){const x=i%MW,y=(i/MW)|0;for(let q=0;q<4;q++){const nx=x+DX[q],ny=y+DY[q];if(nx<1||ny<1||nx>=MW-1||ny>=MH_W-1)continue;const j=idx(nx,ny);if(map[j]===T.GROUND)add.add(j)}}
    for(const j of add)if(map[j]===T.GROUND){map[j]=T.ROAD;COB[j]=1}
  }
  const reserved=new Set(),patches=[];
  const greenTarget=c.greens||0;
  for(let g=0,t=0;g<greenTarget&&t<greenTarget*45;t++){
    const a=rng()*6.283,f=Math.sqrt(rng())*.82,x=Math.round(c.cx+Math.cos(a)*c.rx*f),y=Math.round(c.cy+Math.sin(a)*c.ry*f),r=ri(2,kind==='city'?5:3),list=[];
    let ok=true;
    for(let yy=y-r;yy<=y+r&&ok;yy++)for(let xx=x-r;xx<=x+r;xx++){if(xx<2||yy<2||xx>=MW-2||yy>=MH_W-2||Math.hypot(xx-x,yy-y)>r)continue;const i=idx(xx,yy);if(map[i]!==T.GROUND||reserved.has(i)){ok=false;break}list.push(i)}
    if(ok&&list.length>5){for(const i of list)reserved.add(i);patches.push({x,y,r});g++}
  }
  const roads=[...cells],margin=c.margin==null?(kind==='city'?1:kind==='town'?1:2):c.margin;
  const opts={name:c.name,cx:c.cx,cy:c.cy,rx:c.rx,ry:c.ry,seed:c.seed,reserved,wmin:c.wmin,wmax:c.wmax,hmin:c.hmin,hmax:c.hmax,brick:c.brick,st2:c.st2,st3:c.st3,margin,fillTries:c.fillTries};
  // Every town building must be placed against a street frontage; never fill spare space with disconnected infill.
  const frontGoal=Math.max(1,Math.round(c.target||60));
  const res=placeLots({...opts,roads,target:frontGoal,tries:c.tries||Math.round(frontGoal*(c.tryMul||24))});
  if(res.placed){ext.x0=Math.min(ext.x0,res.x0);ext.x1=Math.max(ext.x1,res.x1);ext.y0=Math.min(ext.y0,res.y0);ext.y1=Math.max(ext.y1,res.y1)}
  d.buildingsPlaced=res.placed;d.requestedBuildings=c.target||60;d.frontageShortfall=Math.max(0,d.requestedBuildings-res.placed);
  for(let f=0,nf=0;nf<(c.fields||0)&&f<(c.fields||0)*80;f++){
    const a=rng()*6.283,fac=.55+rng()*.55,x=Math.round(c.cx+Math.cos(a)*c.rx*fac),y=Math.round(c.cy+Math.sin(a)*c.ry*fac),fw=ri(7,13),fh=ri(5,8);
    if(addCountryField(Math.round(x-fw/2),Math.round(y-fh/2),fw,fh)){nf++;if(x<ext.x0)ext.x0=x;if(x>ext.x1)ext.x1=x;if(y<ext.y0)ext.y0=y;if(y>ext.y1)ext.y1=y}
  }
  for(const p of patches){const n=Math.max(2,Math.round(p.r*p.r*.9));for(let k=0;k<n;k++){const a=rng()*6.283,dd=Math.sqrt(rng())*p.r;plantTree(Math.round(p.x+Math.cos(a)*dd),Math.round(p.y+Math.sin(a)*dd))}}
  const treeTarget=c.trees||0;
  for(let t=0,p=0;t<treeTarget*25&&p<treeTarget;t++){
    const a=rng()*6.283,f=Math.sqrt(rng())*1.05;
    if(kind==='city'&&f<.8&&rng()<.7)continue;
    const x=Math.round(c.cx+Math.cos(a)*c.rx*f),y=Math.round(c.cy+Math.sin(a)*c.ry*f);
    if(plantTree(x,y))p++;
  }
  placeOrgCars(roads,c.cars||0);
  d.x0=Math.max(0,Math.floor(ext.x0-6));d.y0=Math.max(0,Math.floor(ext.y0-6));
  d.x1=Math.min(MW-1,Math.ceil(ext.x1+6));d.y1=Math.min(MH_W-1,Math.ceil(ext.y1+6));
}
function genCorridor(){
  const A=NG_ARM,B=CAL_ARM;
  const cells=new Set(),ext={x0:Math.min(A.x,B.x),y0:Math.min(A.y,B.y),x1:Math.max(A.x,B.x),y1:Math.max(A.y,B.y)};
  const dx=B.x-A.x,dy=B.y-A.y,len=Math.hypot(dx,dy),px=-dy/len,py=dx/len;
  const bend=(rng()<.5?-1:1)*(18+rng()*10);
  const main=[A,{x:A.x+dx*.32+px*bend,y:A.y+dy*.32+py*bend},{x:A.x+dx*.68+px*bend*.8,y:A.y+dy*.68+py*bend*.8},B];
  townLine(main,3,T.ROAD,cells,false,ext);
  const mainAt=t=>{const f=t*(main.length-1),i=Math.min(main.length-2,f|0),q=f-i;return{x:main[i].x+(main[i+1].x-main[i].x)*q,y:main[i].y+(main[i+1].y-main[i].y)*q}};
  const laneLoop=(t1,t2,off)=>{
    const ma=mainAt(t1),mb=mainAt(t2);
    const a={x:ma.x+px*off,y:ma.y+py*off},b={x:mb.x+px*off,y:mb.y+py*off};
    townLine([a,b],2,T.ROAD,cells,false,ext);
    townLine([ma,a],2,T.ROAD,cells,false,ext);
    townLine([mb,b],2,T.ROAD,cells,false,ext);
  };
  laneLoop(.10,.48,-34-rng()*8);
  laneLoop(.50,.90,32+rng()*8);
  laneLoop(.28,.68,26+rng()*8);
  const roads=[...cells];
  const res=placeLots({name:'Calder Outskirts',cx:(A.x+B.x)/2,cy:(A.y+B.y)/2,rx:180,ry:80,seed:31,roads,reserved:new Set(),target:95,tryMul:45,wmin:6,wmax:10,hmin:5,hmax:8,brick:.34,st2:.07,st3:0,margin:2});
  if(res.placed){ext.x0=Math.min(ext.x0,res.x0);ext.x1=Math.max(ext.x1,res.x1);ext.y0=Math.min(ext.y0,res.y0);ext.y1=Math.max(ext.y1,res.y1)}
  placeOrgCars(roads,4);
  for(let t=0,p=0;t<700&&p<55;t++){const x=ri(Math.min(A.x,B.x)-25,Math.max(A.x,B.x)+25),y=ri(Math.min(A.y,B.y)-55,Math.max(A.y,B.y)+65);if(plantTree(x,y))p++}
}
function genOutskirts(){
  const outD={name:'Calder Outskirts',tier:1,x0:1600,y0:45,x1:3512,y1:860,u:.22,walk:0,noMap:1};
  DISTRICTS.push(outD);
  const inOther=(x,y,w=0,h=0,m=8)=>DISTRICTS.some(t=>t!==outD&&x+w>=t.x0-m&&x<=t.x1+m&&y+h>=t.y0-m&&y<=t.y1+m);
  const inCorr=(x,y,w=0,h=0,m=10)=>x+w>=NG_ARM.x-m&&x<=CAL_ARM.x+m&&y+h>=Math.min(NG_ARM.y,CAL_ARM.y)-65-m&&y<=Math.max(NG_ARM.y,CAL_ARM.y)+75+m;
  const spots=[[1710,200],[2390,140],[3470,140],[3445,860],[1760,560],[2360,765],[3220,795],[1700,780]];
  for(const [ox,oy] of spots){
    const cells=new Set(),ext={x0:ox,y0:oy,x1:ox,y1:oy},r=ri(12,20);
    const armL=(ex,ey)=>{const len=Math.hypot(ex-ox,ey-oy);if(len<4)return;townLine([{x:ox,y:oy},{x:ex,y:ey}],2,T.DIRT,cells,false,ext)};
    const cnt=ri(3,4);
    for(let k=0;k<cnt;k++){const a=rng()*6.283,ln=r*(.75+rng()*.65);armL(ox+Math.cos(a)*ln,oy+Math.sin(a)*ln)}
    const loopPts=[],nseg=ri(4,5),a0=rng()*6.283;
    for(let k=0;k<nseg;k++){const a=a0+k*6.283/nseg+(rng()-.5)*.35,rr=r*(.6+rng()*.25);loopPts.push({x:ox+Math.cos(a)*rr,y:oy+Math.sin(a)*rr})}
    loopPts.push(loopPts[0]);
    townLine(loopPts,2,T.DIRT,cells,false,ext);
    let best=null,bd=1e9;
    for(const hx of HWX){const dd=Math.abs(hx-ox);if(dd<bd){bd=dd;best={x:hx,y:oy}}}
    for(const hy of HWY){const dd=Math.abs(hy-oy);if(dd<bd){bd=dd;best={x:ox,y:hy}}}
    if(best&&bd>2&&bd<=245){
      const ang=Math.atan2(best.y-oy,best.x-ox),sx=ox+Math.cos(ang)*r*.6,sy=oy+Math.sin(ang)*r*.6;
      townLine([{x:sx,y:sy},best],2,T.DIRT,cells,false,ext);
    }
    const roads=[...cells];
    placeLots({name:'Calder Outskirts',cx:ox,cy:oy,rx:r,ry:r,seed:ri(1,99),roads,reserved:new Set(),target:ri(2,4),tries:320,wmin:5,wmax:8,hmin:4,hmax:6,brick:.06,st2:.04,st3:0,margin:3});
    for(let t=0;t<80;t++){
      const a=rng()*6.283,dd=r*(.55+rng()*.9),bx=Math.round(ox+Math.cos(a)*dd-3.5),by=Math.round(oy+Math.sin(a)*dd-2.5);
      if(bx<2||by<2||bx+7>=MW-2||by+5>=MH_W-2)continue;
      if(inOther(bx,by,7,5,6)||inCorr(bx,by,7,5,8)||!areaFree(bx,by,7,5,1))continue;
      addBld(bx,by,7,5,{kind:'BARN',farm:1},[1],['Hay','Hay','Crate'],2);break;
    }
    for(let t=0;t<80;t++){
      const a=rng()*6.283,dd=r*(.4+rng()*.9),mx=Math.round(ox+Math.cos(a)*dd),my=Math.round(oy+Math.sin(a)*dd);
      if(mx<2||my<2||mx+3>=MW-2||my+3>=MH_W-2)continue;if(inOther(mx-2,my-2,7,7,5)||inCorr(mx-2,my-2,7,7,6))continue;
      if(rng()<.5){if(areaFree(mx,my,3,3,1)){addStruct(mx,my,3,3,'silo');break}}
      else if(areaFree(mx,my,1,1,1)){map[idx(mx,my)]=T.STRUCT;FARM_MILLS.push({tx:mx,ty:my,x:mx*TS+16,y:my*TS+28,ph:rng()*4});break}
    }
    for(let t=0,nf=0;nf<ri(2,4)&&t<90;t++){
      const a=rng()*6.283,dd=r*(.9+rng()*1.7),fw=ri(7,12),fh=ri(5,8),fx=Math.round(ox+Math.cos(a)*dd-fw/2),fy=Math.round(oy+Math.sin(a)*dd-fh/2);
      if(inOther(fx,fy,fw,fh,5)||inCorr(fx,fy,fw,fh,8))continue;
      if(addCountryField(fx,fy,fw,fh))nf++;
    }
    for(let t=0,p=0;t<420&&p<ri(12,22);t++){
      const a=rng()*6.283,dd=r*(.7+rng()*1.9),x=Math.round(ox+Math.cos(a)*dd),y=Math.round(oy+Math.sin(a)*dd);
      if(inOther(x-1,y-1,3,3,3)||inCorr(x-1,y-1,3,3,4))continue;
      if(plantTree(x,y))p++;
    }
  }
  let nf=0;
  for(let t=0;t<900&&nf<24;t++){
    const fw=ri(7,13),fh=ri(5,9),fx=ri(outD.x0+4,outD.x1-fw-4),fy=ri(outD.y0+4,outD.y1-fh-4);
    if(inOther(fx,fy,fw,fh,7)||inCorr(fx,fy,fw,fh,10))continue;
    if(addCountryField(fx,fy,fw,fh))nf++;
  }
  let ng=0;
  for(let t=0;t<600&&ng<14;t++){
    const gx=ri(outD.x0+20,outD.x1-20),gy=ri(outD.y0+20,outD.y1-20),gr=ri(7,15);
    if(inOther(gx-gr,gy-gr,gr*2,gr*2,5)||inCorr(gx-gr,gy-gr,gr*2,gr*2,6))continue;
    let any=false;
    for(let k=0;k<gr*3;k++){
      const a=rng()*6.283,dd=Math.sqrt(rng())*gr,tx=Math.round(gx+Math.cos(a)*dd),ty=Math.round(gy+Math.sin(a)*dd);
      if(inOther(tx,ty,1,1,3))continue;
      if(plantTree(tx,ty))any=true;
    }
    if(any)ng++;
  }
}
