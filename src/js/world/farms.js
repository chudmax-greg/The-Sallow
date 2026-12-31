// farmland: fenced farmsteads off the dirt roads, then fields of stubble and dead corn
function genFarm(){const inFarm=(x,y)=>y<MH_W-2&&!inDist(x,y,0,0,3)&&!nearW(x,y,2,2);let nF=0;
  for(let t=0;t<200000&&nF<0;t++){const pw=ri(27,30),ph=ri(15,17),x=ri(1,MW-pw-2),y=ri(1,MH_W-ph-2);if(inDist(x,y,pw,ph))continue;if(!inFarm(x,y)||!inFarm(x+pw,y+ph)&&!inFarm(x,y+ph)&&!inFarm(x+pw,y))continue;if(nearW(x,y,pw,ph))continue;if(!areaFree(x,y,pw,ph,1))continue;
    let near=false;for(let r=1;r<5&&!near;r++)for(const [xx,yy] of [[x-r,y+ph/2|0],[x+pw+r,y+ph/2|0],[x+pw/2|0,y-r],[x+pw/2|0,y+ph+r]])if(tAt(xx,yy)===T.DIRT||tAt(xx,yy)===T.ROAD)near=true;if(!near)continue;
    nF++;
    // fence ring with a gate on each side
    for(let xx=x;xx<x+pw;xx++)for(const yy of [y,y+ph-1])map[idx(xx,yy)]=T.FENCE;for(let yy=y;yy<y+ph;yy++)for(const xx of [x,x+pw-1])map[idx(xx,yy)]=T.FENCE;
    for(const [gx,gy,hz] of [[x+(pw>>1),y,1],[x+(pw>>1),y+ph-1,1],[x,y+(ph>>1),0],[x+pw-1,y+(ph>>1),0]]){map[idx(gx,gy)]=T.GROUND;map[idx(gx+(hz?1:0),gy+(hz?0:1))]=T.GROUND}
    const hw=ri(7,9),hh2=ri(6,7),hx=x+2,hy=y+2;
    addBld(hx,hy,hw,hh2,{kind:'FARMHOUSE',farm:1},[1,0],['Dresser','Icebox','Trunk','Cabinet','Shelf'],ri(2,3));
    const bw=ri(11,12),bh=ri(8,9),bx=x+pw-bw-2,by=y+ph-bh-2;
    if(bx>hx+hw+1||by>hy+hh2+1){addBld(bx,by,bw,bh,{kind:'BARN',farm:1},[bx>hx+hw+1?2:0,1],['Hay','Hay','Crate','Trunk','Feed bin'],ri(3,4))}
    // yard: windmill + tank, silo, haystacks, root cellar, wagon, outhouse
    const yard=[];for(let yy=y+2;yy<y+ph-2;yy++)for(let xx=x+2;xx<x+pw-2;xx++)if(map[idx(xx,yy)]===T.GROUND)yard.push([xx,yy]);
    const spot=(w,h)=>{for(let k=0;k<60;k++){const [xx,yy]=pick(yard);if(areaFree(xx,yy,w,h,1))return[xx,yy]}return null};
    let sp=spot(1,1);if(sp){map[idx(sp[0],sp[1])]=T.STRUCT;FARM_MILLS.push({tx:sp[0],ty:sp[1],x:sp[0]*TS+16,y:sp[1]*TS+28,ph:rng()*4});const tk=spot(3,1);if(tk)addStruct(tk[0],tk[1],3,1,'tank')}
    if(rng()<.7){sp=spot(3,3);if(sp)addStruct(sp[0],sp[1],3,3,'silo')}
    for(let k=0;k<ri(2,4);k++){sp=spot(2,1);if(sp)addStruct(sp[0],sp[1],2,1,'hay')}
    sp=spot(1,1);if(sp)addCont({tx:sp[0],ty:sp[1],x:sp[0]*TS+16,y:sp[1]*TS+16,kind:'Cellar',place:'CELLAR',searched:false});
    if(rng()<.6){sp=spot(2,1);if(sp){map[idx(sp[0],sp[1])]=T.CAR;map[idx(sp[0]+1,sp[1])]=T.CAR;addCont({tx:sp[0]+1,ty:sp[1],x:sp[0]*TS+32,y:sp[1]*TS+16,kind:'Wagon',place:'WAGON',wagon:1,searched:false})}}
    if(rng()<.8){sp=spot(1,1);if(sp&&tAt(sp[0],sp[1]+1)===T.GROUND){addStruct(sp[0],sp[1],1,1,'outhouse');addCont({tx:sp[0],ty:sp[1]+1,x:sp[0]*TS+16,y:(sp[1]+1)*TS+4,kind:'Outhouse',place:'OUTHOUSE',hidden:1,searched:false})}}}
  // fields
  for(let t=0,nf=0;t<260000&&nf<1100;t++){const w=ri(7,13),h=ri(5,9),x=ri(1,MW-w-2),y=ri(1,MH_W-h-2);if(!inFarm(x,y)||!inFarm(x+w,y+h)||inDist(x,y,w,h))continue;if(nearW(x,y,w,h))continue;if(!areaFree(x,y,w,h,1))continue;if(woods(x,y)>.45||x>2150&&y<1050&&rng()<.85)continue;nf++;
    const crop=rng()<.55?T.CROP:T.FIELD;for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)map[idx(xx,yy)]=crop;
    if(rng()<.45){for(let xx=x-1;xx<=x+w;xx++)for(const yy of [y-1,y+h])if(map[idx(xx,yy)]===T.GROUND)map[idx(xx,yy)]=T.FENCE;for(let yy=y-1;yy<=y+h;yy++)for(const xx of [x-1,x+w])if(map[idx(xx,yy)]===T.GROUND)map[idx(xx,yy)]=T.FENCE;
      const gs=ri(0,3),gx2=gs<2?x+ri(1,w-2):gs===2?x-1:x+w,gy2=gs<2?(gs===0?y-1:y+h):y+ri(1,h-2);map[idx(gx2,gy2)]=T.GROUND;map[idx(gs<2?gx2+1:gx2,gs<2?gy2:gy2+1)]=crop===T.CROP?crop:T.GROUND}
    if(rng()<.25){const yy=y+h+1;for(let xx=x;xx<x+w;xx+=ri(1,2))if(map[idx(xx,yy)]===T.GROUND)map[idx(xx,yy)]=T.TREE}}
  for(let k=0,t2=0;k<11000&&t2<260000;t2++){const x=ri(0,MW-1),y=ri(0,MH_W-1);if(!inFarm(x,y)||map[idx(x,y)]!==T.GROUND||rng()>woods(x,y))continue;map[idx(x,y)]=T.TREE;k++}
  // groves: the open country is broken up by stands of trees instead of bare grass
  for(let k=0,n=0;k<9000&&n<1500;k++){const gx=ri(4,MW-5),gy=ri(4,MH_W-5),r=ri(4,11);if(!inFarm(gx,gy)||map[idx(gx,gy)]!==T.GROUND||rng()>woods(gx,gy)*1.25)continue;n++;
    for(let q=0;q<r*r*.55;q++){const a=rng()*6.283,d=Math.sqrt(rng())*r,x=Math.round(gx+Math.cos(a)*d*1.3),y=Math.round(gy+Math.sin(a)*d);if(inFarm(x,y)&&!nearW(x-3,y-3,6,6))plantTree(x,y)}}}
