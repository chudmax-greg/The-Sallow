// ---------- the farmhouse where the game begins ----------
// The approved two-story farmhouse (TFARM in houses.js), stripped and wrecked, in the open field north of the Pruett farm. The story that happens in it is in story/first-hour.js.
// The kitchen opens onto the parlor and the sitting room, and both of those open onto the hall and the front door. So there are always two ways out.
LOOKS.robbed={art:{k:'kitchen',a:'parlorRobbed',h:'hallRobbed',s:'sittingRobbed'},bars:[{f:'ground',x:13,y:9,t:'planks',side:'E'}],things:[
  PUT(3,13,'Bookshelf','ShelfDown',-14,4),PUT(1,14,'Barrel','OilBarrel',4,-2),PUT(1,20,'Crate','PackCrate',4,-12),PUT(3,16,'Chair','ChairDown',8,-4),
  PUT(9,14,'Chair','ChairDown',-4,0),
  PUT(14,13,'ColdStove','Heater',2),PUT(15,13,'Crate','WoodBox',2,2),PUT(13,16,'Chair','ChairDown',-4,4),PUT(15,20,'Crate','PackCrate',2,-12)]};
const FIRST_AT=[425,1423],FIRST=placeHouse(TFARM,FIRST_AT[0],FIRST_AT[1],'robbed',[STRIP.x,STRIP.x+22]);STRIP.x+=40;
FIRST.name='The robbed farmhouse';FIRST.first=1;FIRST.plan={...TFARM,loot:1};FIRST.sure=['p'];HOUSES.push(FIRST);
// nothing lives upstairs, and the cellar is spoken for
for(let i=UPZ.length-1;i>=0;i--)if(UPZ[i]===FIRST.u||UPZ[i]===FIRST.c)UPZ.splice(i,1);
const fxy=(x,y)=>({x:(FIRST_AT[0]+x)*TS+16,y:(FIRST_AT[1]+y)*TS+16});
// the doors it walks through all day have been standing open for years
for(const [x,y] of [[6,18],[10,18]])doorOpen[idx(FIRST_AT[0]+x,FIRST_AT[1]+y)]=1;
