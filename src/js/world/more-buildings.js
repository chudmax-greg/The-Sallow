// ---------- setting a building from the catalog down on the map ----------
// placeBuilding(plan name, x, y, {look, life, paint, trim, roofC, wall, mirror, seed, bars, bare}). life picks the furniture (LIVES in world/furnish.js), shops bring their own.
// It returns the same kind of record as placeHouse, so barricades, kept rooms, loot, solid furniture and lighting treat them alike.
const STRIP={x:48,y:MH-30},STEEL=new Set();   // STEEL: doors that are vault doors
function placeBuilding(name,hx,hy,o){const P0=o.mirror?mirrorPlan(PLANS[name]):PLANS[name],P1=o.back?backPlan(P0):P0,E={},DR=[],sd=o.seed||1,W=P1.ground[0].length,HH=P1.ground.length,O={};const keep=seed;seed=(hx*7919+hy*104729)|0;
  const lay=(rows,ox,oy,b)=>{const bi=buildings.length;buildings.push(b);Object.assign(b,{plan:rows,px:ox,py:oy});rows.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=r[i],k=idx(ox+i,oy+j);if(c==='.')continue;map[k]=c==='#'?T.WALL:c==='+'?T.DOOR:T.FLOOR;bIdx[k]=bi;doorOpen[k]=0;if(c==='+')DR.push([ox+i,oy+j])}});return bi};
  for(let y=hy-3;y<hy+HH+5;y++)for(let x=hx-2;x<hx+W+2;x++){const k=idx(x,y);if(map[k]!==T.ROAD&&bIdx[k]<0)map[k]=T.GROUND}
  if(o.wear)o={...o,paint:mixTone(o.paint||'#8f8a78','#746e60',.13*o.wear),trim:mixTone(o.trim||'#c2b99f','#6f685b',.17*o.wear)};
  const out={...P1.out,...(o.out||{}),paint:o.paint||'#8f8a78',trim:o.trim||'#c2b99f',roofC:o.roofC||'brown',wall:o.wall||P1.out.wall||'lap',seed:sd,wear:o.wear||0,kept:o.kept||0},st=P1.st||1,fr0=P1.ground[HH-1],fx=P1.door?P1.door[0]:[...fr0].findIndex(c=>c==='+'),dN=[...P1.ground[0]].findIndex(c=>c==='+'),fd=fx>=0?{x:hx+fx,y:hy+(P1.door?P1.door[1]:HH-1),side:1}:{x:hx+dN,y:hy,side:0},BD=P1.body||{x:0,w:W,h:HH};
  const b={x:hx+BD.x,y:hy,w:BD.w,h:BD.h,fdoor:fd.y===hy+BD.h-1?fd:null,back:P1.back?{x:hx+dN,y:hy}:0,brick:false,patches:[],doors:[fd],kind:P1.shop?'SHOP':'HOMEPLACE',st,up:(st-1)*96,house:1,face:3,spec:out,mat:2,roof:'gable',porch:false,chim:false,rug:false,paint:out.paint,paper:'#4e4436',porchOut:out.porch?out.porch.out:0};
  O.ground=[hx,hy,lay(P1.ground,hx,hy,b)];let u=null,wg=null;
  if(P1.wing){const w=P1.wing;wg={x:hx+w.x,y:hy+w.y,w:w.w,h:w.h,patches:[],doors:[fd],fdoor:fd,kind:'WING',st:1,up:0,house:1,roofOf:b,face:3,spec:{...out,porch:null,attic:0,...w.out},mat:2,roof:'gable',chim:false,rug:false,paint:out.paint,paper:b.paper,porchOut:w.out.porch?w.out.porch.out:0,frontWin:[]};buildings.push(wg);b.wingB=wg;E.wing=wg}
  for(const [x,y] of P1.steel||[])STEEL.add(idx(hx+x,hy+y));for(const [x,y] of P1.pumps||[]){const tx=hx+x,ty=hy+HH-1+y;pumps.push({x:tx*TS+16,y:ty*TS+14,ty});map[idx(tx,ty)]=T.DIRT;(E.pumps||(E.pumps=[])).push([tx,ty])}
  if(P1.up){const w=P1.up[0].length,open=x=>{for(let j=STRIP.y-1;j<STRIP.y+30;j++)for(let i=x-1;i<=x+w;i++)if(map[idx(i,j)]!==T.VOID)return false;return true};while(STRIP.x+w+6>MW||!open(STRIP.x)){STRIP.x++;if(STRIP.x+w+6>MW){STRIP.x=48;STRIP.y-=32}}u={x:STRIP.x,y:STRIP.y,w,h:P1.up.length,patches:[],doors:[],upper:1,base:b,level:2,kind:'UPPER',house:1,mat:2,roof:'flat',paper:b.paper,paint:b.paint,rug:false};STRIP.x+=w+5;O.up=[u.x,u.y,lay(P1.up,u.x,u.y,u)];UPZ.push(u);
    const at=(f,p,dir,lvl,q)=>({x:(O[f][0]+p[0])*TS+16,y:(O[f][1]+p[1])*TS+16,tx:O[f][0]+p[0],ty:O[f][1]+p[1],dir,lvl,...q}),a=at('ground',P1.stairs.up,'up',null,{art:'StairUp'}),d=at('up',P1.stairs.top,'down',u,{label:'Go down',art:'CellarHole'});a.to=d;d.to=a;STAIRS.push(a,d)}
  const rooms=[...planRooms(P1.ground,'ground'),...(P1.up?planRooms(P1.up,'up'):[])],life0=P1.party?rooms.forEach(q=>{delete q.winW;delete q.winE}):0,life1=P1.sideWin&&rooms.forEach(q=>{const w=P1.sideWin[q.r];if(w){q.winW=w;q.winE=w;q.tall=1}}),life2=P1.hideWin&&rooms.forEach(q=>{if(q.r===P1.hideWin){delete q.winW;delete q.winE}}),life=P1.shop||P1.life||(name==='barn'||name==='school'?name:o.life||'family'),mapArt={ground:{},up:{}};E.art=[];
  for(const R0 of rooms){const id=`${name}_${sd}_${o.mirror?1:0}${o.back?'b':''}_${R0.f}_${R0.r}${R0.x}_${R0.y}`,rows=P1[R0.f],doors=[];rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(r[x]==='+'&&(x>=R0.x-1&&x<=R0.x+R0.w&&y>=R0.y&&y<R0.y+R0.h||y>=R0.y-1&&y<=R0.y+R0.h&&x>=R0.x&&x<R0.x+R0.w))doors.push([x,y]);else if(r[x]==='o'&&R0.r!=='o'&&(y===R0.y-1||y===R0.y+R0.h)&&x>=R0.x&&x<R0.x+R0.w)doors.push([x,y])});
    if(R0.r==='Y'&&R0.h>3)for(let x=R0.x;x<R0.x+R0.w;x++)if(rows[R0.y-1]&&rows[R0.y-1][x]==='Y')doors.push([x,R0.y-1]);if(R0.r==='Y'&&R0.y<6)for(let x=R0.x;x<R0.x+R0.w;x++)doors.push([x,R0.y+R0.h]);
    for(const [x,y] of P1.keepClear||[])if(y===R0.y-1&&x>=R0.x&&x<R0.x+R0.w)doors.push([x,y]);
    const blocks=[];if(P1.stairs){const q=P1.stairs[R0.f==='ground'?'up':'top'];if(q[0]>=R0.x&&q[0]<R0.x+R0.w&&q[1]>=R0.y&&q[1]<R0.y+R0.h){const x=(q[0]-R0.x)*32+16,y=(q[1]-R0.y)*32+16;blocks.push([x-20,y-16,x+20,y+18,[x,y+34]])}}
    const F=R0.r==='o'?{out:[],clear:[]}:furnishRoom(R0,life,sd*13+R0.x+R0.y*7+(R0.f==='up'?50:0),doors,blocks,o.farm!=null?o.farm:P1.farm);
    if(R0.r==='o')addDeco({tx:hx+R0.x,ty:hy+R0.y,x:(hx+R0.x)*TS+32,y:(hy+R0.y)*TS+19,kind:'Arch',art:'Archway',searched:false});
    for(const q of F.out){const [ax,ay,bi]=O[R0.f],X=(ax+R0.x)*TS+q.x,Y=(ay+R0.y)*TS+q.y1-12,c={tx:Math.floor(X/TS),ty:Math.max(ay+R0.y,Math.floor(Y/TS)),x:X,y:Y,kind:q.kind,art:q.art,searched:false};if(q.place)addCont({...c,b:bi,place:q.place});else addDeco(c)}
    const back=R0.y===1&&R0.f==='ground'||R0.f==='up'&&R0.y===1,art={...R0,art:id,x:O[R0.f][0]+R0.x,y:O[R0.f][1]+R0.y,made:{wear:out.wear,scuff:P1.keepClear&&P1.keepClear[0][1]===R0.y-1?(P1.keepClear[0][0]-R0.x)*32-20:0,stone:out.wall==='stone',outer:R0.y===1,kind:ROOM_KIND[R0.r]||'hall',life:LIVES[life]?life:'shop',shop:P1.shop||0,seed:sd*31+R0.x*5+R0.y*3+(R0.f==='up'?17:0),clear:F.clear,back}};E.art.push(art);(mapArt[R0.f])[R0.r]=id}
  // windows in the front wall, two to a wide room and one to a narrow one, clear of the door
  const wins=(rows,lv,y=rows.length-2,ox=0,mx=99)=>{const L=[];for(const q of planRooms(rows,'g'))if(q.y+q.h-1===y&&q.x>=ox&&q.x<ox+mx){const x0=(q.x-ox)*32,w=q.w*32,c=w>=170?[x0+w*.27,x0+w*.73]:[x0+w/2];for(let v of c){const D=([...rows[y+1]].findIndex((z,i)=>z==='+'&&i>=ox&&i<ox+mx)-ox)*32+16;if(lv||D<0||Math.abs(v-D)>=46)L.push([Math.round(v),0]);else{const t=v<D?D-50:D+50;if(t-22>x0&&t+22<x0+w)L.push([Math.round(t),0])}}}return L.map((w,k)=>{const r=hh(k+sd,W+(lv?9:0),6);return[w[0],o.board?1:o.kept?0:o.life==='wrecked'?r<.55:r<.16+(o.wear||0)*.07?1:0,['rag','bare','glass'][(hh(k,sd,12)*3)|0]]})};
  out.win=out.show||out.barnDoor?[]:wins(P1.ground,0,HH-2,BD.x,BD.w);if(out.bay)out.win=out.win.filter(w=>w[0]<out.bay[0]-20||w[0]>out.bay[1]+20);if(wg){wg.spec.win=wins(P1.ground,0,P1.wing.y+P1.wing.h-2,P1.wing.x,P1.wing.w);wg.spec.winUp=[];wg.frontWin=wg.spec.win}out.winUp=P1.up?wins(P1.up,1):[];b.frontWin=out.win;
  if(out.columns){const D=(fd.x-hx)*32+16;out.win.forEach((w,k)=>{w[0]=k?Math.round((D+62+W*32-26)/2):Math.round((26+D-62)/2)})}
  if(out.show){const D=(fd.x-hx)*32+16;b.frontWin=[[Math.round(D/2-4),0],[Math.round((D+W*32)/2+4),0]]}
  b.art=mapArt.ground;if(u)u.art=mapArt.up;
  // the yard
  const mid=fd.x,fy=fd.side?fd.y-hy+1:HH+9;if(P1.back)for(let y=1;y<6;y++){const k=idx(hx+dN,hy-y);if(map[k]===T.GROUND)map[k]=T.DIRT}
  for(let y=fy;y<HH+5;y++)for(let x=-1;x<=W;x++){const k=idx(hx+x,hy+y);if(map[k]===T.GROUND&&(out.porch&&y<HH+1&&x*32>=out.porch.x0-20&&x*32<out.porch.x1-10||Math.abs(hx+x-mid)<=(P1.yard==='barn'?2:P1.shop?1:0)))map[k]=T.DIRT}
  const inYard=q=>q.x>(hx-2)*TS&&q.x<(hx+W+2)*TS&&q.y>(hy-3)*TS&&q.y<(hy+HH+4)*TS;for(let k=poles.length-1;k>=0;k--)if(inYard(poles[k]))poles.splice(k,1);for(let k=poleLines.length-1;k>=0;k--)if(poleLines[k].some(inYard))poleLines.splice(k,1);
  // outhouses: beside the house and clear of its side door, where you can see them. Behind it the roof would hide them
  {const west=P1.ground.some(r=>r[0]==='+'),at=[];for(const e of west?[W+1,-2]:[-2,W+1])for(const y of P1.back?[HH+3,HH+4]:[2,5,8,11])at.push([hx+(P1.back?(e<0?2:W-3):e),hy+y]);if(!west&&!P1.ground.some(r=>r[W-1]==='+'))at.sort((a,b)=>a[1]-b[1]);let left=P1.privy||0;
    for(const [x,y] of at){if(left<=0)break;if([-1,0,1].some(d=>map[idx(x+d,y)]!==T.GROUND||map[idx(x+d,y+1)]!==T.GROUND)||P1.privy>1&&at.used===x)continue;addStruct(x,y,1,1,'outhouse');addCont({tx:x,ty:y+1,x:x*TS+16,y:(y+1)*TS+4,kind:'Outhouse',place:'OUTHOUSE',hidden:1,searched:false,outOf:E});at.used=x;left--}E.privy=(P1.privy||0)-left}
  if(P1.yard==='house'&&!o.bare){const x=o.mirror?hx+W+1:hx-3;for(const [a,c] of [[x,hy-1],[o.mirror?hx-3:hx+W+2,hy+6]])if(map[idx(a,c)]===T.GROUND)map[idx(a,c)]=T.TREE}
  for(const c of doors0(P1.ground)){const y=hy+c[1],x=hx+(c[0]===0?-1:c[0]===W-1?W:c[0]);if(c[1]===0){if(bIdx[idx(x,hy-1)]<0)map[idx(x,hy-1)]=T.DIRT}else if((c[0]===0||c[0]===W-1)&&bIdx[idx(x,y)]<0)map[idx(x,y)]=T.DIRT}
  b.trade=name;E.look=`${name}${sd}${o.mirror?'m':''}${o.back?'b':''}`;E.name=P1.name+(o.back?' (back view)':'');E.bars=[...(P1.bars||[]),...(o.bars||[])];E.plan={ground:P1.ground,up:P1.up,loot:P1.loot};E.b=b;E.u=u;E.c=null;E.doors=DR;E.at=O;E.town=o.town||0;seed=keep;HOUSES.push(E);return E}
const STONE_ROW={x:326,y:1554};
const doors0=rows=>rows.flatMap((r,y)=>[...r].map((c,x)=>c==='+'?[x,y]:0).filter(Boolean));
// ---- the test street: one of everything, and a few twice so you can see how different two of a kind are
const SHOW={x:182,y:1554,w:123,on:false};   // off since the county was laid out again: it stood in the fields south of Hollow Creek. Set on:true to build it for a look
if(SHOW.on){const lane=y=>{for(let x=SHOW.x-3;x<SHOW.x+SHOW.w;x++)for(let j=0;j<3;j++){map[idx(x,y+j)]=T.ROAD}};
  for(let y=SHOW.y-4;y<SHOW.y+70;y++)for(let x=SHOW.x-4;x<SHOW.x+SHOW.w+1;x++){const k=idx(x,y);if([T.TREE,T.FIELD,T.CROP,T.FENCE].includes(map[k]))map[k]=T.GROUND}
  lane(SHOW.y+27);lane(SHOW.y+62);
  const row=(base,L)=>{let x=SHOW.x;for(const [n,gap,o] of L){placeBuilding(n,x,base-PLANS[n].ground.length,o);x+=PLANS[n].ground[0].length+gap}};
  row(SHOW.y+22,[
    ['pyramid',4,{seed:3,life:'family',paint:'#9a9276',trim:'#5a6450',roofC:'green'}],
    ['pyramid',4,{seed:8,life:'wrecked',paint:'#8c897b',trim:'#b9b5a6',roofC:'brown',mirror:1}],
    ['shotgun',4,{seed:5,life:'poor',paint:'#a08a5e',trim:'#b8ae92',roofC:'tin'}],
    ['shotgun',4,{seed:12,life:'poor',paint:'#6f8078',trim:'#c2b99f',roofC:'brown',bars:[{f:'ground',x:5,y:20,t:'planks',side:'S',prize:['any'],keep:{at:[4,17],mix:'house'}},{f:'ground',x:3,y:0,t:'planks',side:'N'}]}],
    ['shotgun',4,{seed:21,life:'family',paint:'#8a5f4c',trim:'#b8ae92',roofC:'grey',mirror:1}],
    ['foursquare',5,{seed:4,life:'family',paint:'#b0a888',trim:'#6b4a38',roofC:'brown'}],
    ['gablefront',4,{seed:7,life:'family',paint:'#a9a698',trim:'#c9c4b4',roofC:'grey'}]]);
  row(SHOW.y+57,[
    ['cabin',3,{seed:6,life:'poor',roofC:'shake'}],
    ['tenant',3,{seed:9,life:'poor',paint:'#77705f',trim:'#8b8370',roofC:'tin'}],
    ['tenant',3,{seed:15,life:'family',paint:'#a39a80',trim:'#7a3d2e',roofC:'brown',mirror:1}],
    ['general',1,{seed:2,paint:'#7a8468',trim:'#c2b99f',roofC:'brown'}],
    ['drug',0,{seed:3,trim:'#5b6a5c',roofC:'tar'}],
    ['cafe',4,{seed:4,trim:'#7a3d2e',roofC:'tar'}],
    ['school',3,{seed:5,paint:'#b3ad9b',trim:'#cdc7b5',roofC:'brown'}],
    ['barn',4,{seed:6,paint:'#6f3527',trim:'#b8ae98',roofC:'grey'}]]);
  // the stone row, on open ground past the end of the first street: the same plans in limestone
  const Q=STONE_ROW;for(let y=Q.y-6;y<Q.y+32;y++)for(let x=Q.x-3;x<Q.x+68;x++){const k=idx(x,y);if([T.TREE,T.FIELD,T.CROP,T.FENCE].includes(map[k]))map[k]=T.GROUND}
  for(let x=SHOW.x+SHOW.w;x<Q.x+68;x++)for(let j=0;j<3;j++){const k=idx(x,SHOW.y+27+j);if(bIdx[k]<0)map[k]=T.ROAD}
  let x=Q.x;for(const [n,gap,o] of [
    ['gablefront',4,{seed:31,life:'family',wall:'stone',trim:'#c4bca6',roofC:'grey',mirror:1,farm:1}],
    ['tenant',4,{seed:34,life:'family',wall:'stone',trim:'#8b8370',roofC:'shake'}],
    ['school',4,{seed:37,wall:'stone',trim:'#c9c2ae',roofC:'brown'}],
    ['barn',4,{seed:39,wall:'stone',paint:'#6b5d4c',trim:'#a89c82',roofC:'tin',out:{gableWall:'batten'}}]]){placeBuilding(n,x,SHOW.y+22-PLANS[n].ground.length,o);HOUSES[HOUSES.length-1].name='Limestone '+PLANS[n].name[0].toLowerCase()+PLANS[n].name.slice(1);x+=PLANS[n].ground[0].length+gap}
  // the second batch: two big houses at the end of the stone row, a small Main Street below it, and across that street the backs of four houses
  for(let y=Q.y-10;y<Q.y+96;y++)for(let x=Q.x-3;x<Q.x+122;x++){const k=idx(x,y);if([T.TREE,T.FIELD,T.CROP,T.FENCE].includes(map[k])&&bIdx[k]<0&&!(x<Q.x+68&&y<Q.y+32))map[k]=T.GROUND}
  for(let x=SHOW.x+SHOW.w;x<Q.x+116;x++)for(const y0 of [27,62])for(let j=0;j<3;j++){const k=idx(x,SHOW.y+y0+j);if(bIdx[k]<0)map[k]=T.ROAD}
  const line=(x,base,L)=>{for(const [n,gap,o] of L){placeBuilding(n,x,o.back?base:base-PLANS[n].ground.length,o);x+=PLANS[n].ground[0].length+gap}};
  line(x+3,SHOW.y+22,[['queen',6,{seed:41,life:'family',paint:'#8c8a6a',trim:'#cbbf9f',roofC:'grey'}],['ell',4,{seed:43,life:'family',paint:'#b3ac98',trim:'#d0c8b4',roofC:'brown'}]]);
  line(Q.x,SHOW.y+57,[['church',5,{seed:45,paint:'#bdb7a6',trim:'#d2ccbc',roofC:'brown'}],['bank',2,{seed:47,trim:'#bcae88'}],['pool',2,{seed:49,paint:'#76604a',trim:'#a8977a',roofC:'brown'}],['hotel',4,{seed:51,trim:'#b9ab88',roofC:'brown'}],['smithy',4,{seed:53,paint:'#6a5a48',trim:'#8f8168',roofC:'tin'}],['gas',4,{seed:55,paint:'#b5a98a',trim:'#7a3527',roofC:'green'}]]);
  line(Q.x,SHOW.y+71,[['pyramid',6,{seed:61,life:'family',paint:'#a39a80',trim:'#6b4a38',roofC:'brown',back:1}],['shotgun',5,{seed:63,life:'poor',paint:'#8a8468',trim:'#b8ae92',roofC:'tin',back:1}],['gablefront',6,{seed:65,life:'wrecked',paint:'#9c9684',trim:'#c9c4b4',roofC:'grey',back:1}],['foursquare',6,{seed:67,life:'family',paint:'#a58f68',trim:'#c2b99f',roofC:'green',back:1}],['tenant',4,{seed:69,life:'poor',wall:'stone',trim:'#8b8370',roofC:'shake',back:1}]])}
