const winSet=new Set();
{const wood=buildings.filter(b=>!b.brick&&!b.kind&&b.w>=9).sort((a,b)=>b.w*b.h-a.w*a.h);if(wood[0])wood[0].kind='CHURCH';if(wood[1])wood[1].kind='SCHOOL'}
buildings.forEach((b,bi)=>{const sDoor=b.doors.some(d=>d.side===1);if(b.upper){const B=b.base;b.mat=B.mat;b.paint=B.paint;b.paper=pick(['#4e4436','#3e4a46','#4a3e48','#4c4a38']);b.roof='flat';b.rug=rng()<.5;
    for(const yy of [b.y,b.y+b.h-1])for(let xx=b.x+1;xx<b.x+b.w-1;xx++)if(map[idx(xx,yy)]===T.WALL&&rng()<.35)winSet.add(idx(xx,yy));return}
  if(b.kind==='BARN'){b.mat=4;b.roof='gambrel'}
  else if(b.kind==='FARMHOUSE'){b.mat=pick([5,5,3,6,2]);b.roof=b.mat===6?'sod':rng()<.7?'gable':'tin';b.porch=sDoor}
  else if(b.kind==='CHURCH'){b.mat=5;b.roof='gable';b.steeple=1}
  else if(b.kind==='SCHOOL'){b.mat=rng()<.5?5:0;b.roof='gable';b.cupola=1}
  else if(b.kind==='DEPOT'||b.kind==='STATION'){b.mat=0;b.roof='tin';b.awning=sDoor}
  else if(b.kind==='BANK'){b.mat=3;b.roof='flat'}
  else if(b.kind==='TAVERN'){b.mat=1;b.roof='gable';b.porch=sDoor}
  else if(b.kind==='WORKSHOP'){b.mat=1;b.roof='tin'}
  else if(b.kind==='TRADER'){b.mat=2;b.roof='flat';b.awning=sDoor}
  else if(b.kind==='RUIN'){b.mat=1;b.roof='ruin';b.ruin=1}
  else if(b.kind==='TOWNHALL'){b.mat=3;b.roof='flat';b.cupola=1}
  else if(b.kind==='LANDOFFICE'||b.kind==='LIBRARY'){b.mat=3;b.roof='gable';b.porch=sDoor}
  else if(b.kind==='COMMUNITY'){b.mat=1;b.roof='gable';b.porch=sDoor;b.cupola=1}
  else if(b.kind==='STORE'||b.kind==='OUTFITTER'){b.mat=2;b.roof='gable';b.awning=sDoor;b.porch=sDoor}
  else if(b.kind==='BUTCHER'||b.kind==='HERALD'){b.mat=0;b.roof='gable';b.awning=sDoor}
  else if(b.kind==='GUNSMITH'){b.mat=0;b.roof='tin';b.awning=sDoor}
  else if(b.kind==='SMITHY'||b.kind==='LUMBER'){b.mat=0;b.roof='tin'}
  else if(b.kind==='LAUNDRY'){b.mat=2;b.roof='tin'}
  else if(b.kind==='BOARDING'){b.mat=2;b.roof='gable';b.porch=sDoor}
  else if(b.kind==='HOME'||b.kind==='PHOME'){b.mat=b.brick||b.st>1?3:pick([1,2,5,6]);b.roof=b.mat===6?'sod':rng()<.75?'gable':'tin';if(b.brick)b.roof='gable';b.porch=sDoor}
  else if(b.brick){b.mat=rng()<.3?3:0;b.roof=b.st>1?(rng()<.85?'flat':'tin'):rng()<.6?'flat':rng()<.5?'tin':'gable';b.awning=sDoor&&rng()<.5}
  else if(b.st>1){b.mat=pick([2,2,5,1]);b.roof=rng()<.7?'flat':'gable';b.porch=sDoor&&rng()<.4}
  else{b.mat=pick([1,2,2,5,3]);b.roof=rng()<.8?'gable':'tin';b.porch=sDoor&&rng()<.55}
  b.paint=pick(['#6e6a5c','#5e6662','#6e5e50','#566268','#8a8478','#5a6a52','#6a5a3e','#4e5a68']);b.paper=pick(['#4e4436','#3e4a46','#4a3e48','#4c4a38']);b.chim=rng()<.55;b.rug=rng()<.6;
  for(const yy of [b.y,b.y+b.h-1])for(let xx=b.x+1;xx<b.x+b.w-1;xx++){const i=idx(xx,yy);if(map[i]!==T.WALL)continue;if(tAt(xx-1,yy)===T.DOOR||tAt(xx+1,yy)===T.DOOR)continue;if(rng()<(yy===b.y?.25:.38))winSet.add(i)}});
