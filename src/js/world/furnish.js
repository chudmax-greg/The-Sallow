// ---------- furnishing a room by rule ----------
// Give it a room and it picks furniture that belongs there, stands it against a wall facing in, and checks you can still walk between every door.
// Same seed, same room. Change the seed or the way of life (LIVES) and the same plan becomes somebody else's home.
// Pieces are written 'Art' or 'Art/Kind/PLACE': a kind and a place make it searchable. Sizes come from FOOT.
const TURN_ART={N:a=>a,S:a=>FOOT_BACK.has(a)?a+'Back':FOOT_PLAIN.has(a)?a:null,W:a=>FOOT_SIDE.has(a)?a+'East':FOOT_PLAIN.has(a)?a:null,E:a=>FOOT_SIDE.has(a)?a+'West':FOOT_PLAIN.has(a)?a:null};
const FOOT_BACK=new Set(['Couch','CouchGreen','CouchBrown','Settee','WritingDesk','SteamerTrunk','Chair']),FOOT_SIDE=new Set(['Armchair','ArmchairRed','ArmchairBlue','Rocker','Bureau','Chair']);
const FOOT_PLAIN=new Set(['PackCrate','OilBarrel','Keg','CandleBox','Bench','Basket','WoodBox','Table','LowTable','OvalTable','CafeTable','Sacks','Hay','FeedBin','Washtub','BookStack','ChairDown','Stool','NightStand','Cradle','DressForm','GlobeStand','WaterStand','CoatTree','ShelfDown','Tub','WagonWheel','TireStack','Safe','OilRack']);
Object.assign(FOOT,{Stool:FOOT.Stool||[12,8],Basket:[18,10],CandleBox:[16,10],ChairDown:[34,12],CouchGreen:FOOT.Couch,CouchBrown:FOOT.Couch,ArmchairRed:FOOT.Armchair,ArmchairBlue:FOOT.Armchair,BedRed:FOOT.BedMade,BedPlain:FOOT.BedMade});
// pieces you can step over do not block, but should not sit on top of each other either
const STEP_OVER=new Set(['Stool','Basket','CandleBox','ChairDown']);
// what a room holds. n = north wall, any = whichever wall has space, mid = middle of the floor. A list inside a list means pick one
const LIVES={
  family:{kitchen:{n:[['Range','GasRange'],'Hoosier/Cabinet/PANTRY',['Icebox','KitchenSink']],mid:['set:Table'],any:['WoodBox','Basket','WaterStand']},living:{n:[['Hearth','Heater'],['Piano','Bookcase','RadioSet','Phonograph'],['TallClock','Bookcase','RadioSet']],any:[['Couch','CouchGreen','CouchBrown','Settee'],['Armchair','ArmchairRed','ArmchairBlue'],['Rocker','Armchair'],'WritingDesk/Desk/HOUSE'],mid:[['OvalTable','LowTable']]},
    dining:{n:['Sideboard/Cabinet/HOUSE',['TallClock','Phonograph','Bookcase']],mid:['set:DiningTable']},bed:{n:['bed:BedMade,BedRed,BedPlain','Bureau/Dresser/UPSTAIRS',['Wardrobe/Wardrobe/UPSTAIRS','Wardrobe']],any:['SteamerTrunk',['Rocker','Chair']]},bath:{n:['Basin/Washstand/WASHROOM','Toilet'],any:['Tub']},hall:{n:['CoatTree',['TallClock','Bookcase']],any:[['Bench','Chair']]},back:{n:[['Sewing','Bookcase'],['Wardrobe','Icebox']],any:['PackCrate/Crate/HOUSE','Washtub','Basket']},pantry:{n:['BareShelf','StoreShelf/Shelf/PANTRY'],any:['Keg','Sacks']},
    cabin:{n:['Hearth','bed:BedPlain,BedRed',['Cupboard/Cabinet/PANTRY']],mid:['set:Table'],any:['Rocker','SteamerTrunk/Trunk/HOUSE','WoodBox']}},
  poor:{kitchen:{n:['Range',['Cupboard/Cabinet/PANTRY','Hoosier/Cabinet/PANTRY']],mid:['set:Table'],any:['WaterStand','WoodBox','Washtub']},living:{n:['Heater',['Sewing','RadioSet']],any:['Rocker','Chair','Cradle','SteamerTrunk/Trunk/HOUSE',['Bench','Armchair']],mid:[['Table','OvalTable']]},
    dining:{n:['Cupboard/Cabinet/HOUSE'],mid:['set:Table'],any:['Bench']},bed:{n:['cot:CotFrame','cot:CotFrame',['Bureau/Dresser/UPSTAIRS','SteamerTrunk/Trunk/UPSTAIRS']],any:['PackCrate','Chair','Cradle']},bath:{n:['Basin/Washstand/WASHROOM'],any:['Washtub']},hall:{n:['CoatTree'],any:['Bench']},back:{n:['cot:CotFrame'],any:['PackCrate/Crate/HOUSE','Washtub','CandleBox']},pantry:{n:['BareShelf/Shelf/PANTRY','BareShelf'],any:['Keg','WoodBox','PackCrate']},
    cabin:{n:['Heater','cot:CotFrame','cot:CotFrame','Cupboard/Cabinet/PANTRY'],mid:['Table'],any:['Chair','WoodBox','SteamerTrunk/Trunk/HOUSE','CandleBox']}},
  wrecked:{kitchen:{n:[['Range','GasRange'],['Hoosier/Cabinet/PANTRY','Cupboard/Cabinet/PANTRY']],any:['ChairDown','PackCrate','OilBarrel','ChairDown'],mid:['Table']},living:{n:[['Hearth','Heater']],any:[['Couch','CouchBrown','Settee'],'ShelfDown','PackCrate/Crate/HOUSE','OilBarrel','CandleBox','ChairDown']},
    dining:{n:['Sideboard/Cabinet/HOUSE'],mid:['DiningTable'],any:['ChairDown','ChairDown','PackCrate']},bed:{n:['cot:CotFrame',['Bureau/Dresser/UPSTAIRS','Wardrobe/Wardrobe/UPSTAIRS']],any:['ChairDown','PackCrate','ShelfDown']},bath:{n:['Basin/Washstand/WASHROOM','Toilet'],any:['Tub']},hall:{n:[],any:['ChairDown','PackCrate']},back:{n:[],any:['PackCrate/Crate/HOUSE','OilBarrel','ShelfDown','CandleBox']},pantry:{n:['BareShelf/Shelf/PANTRY'],any:['PackCrate','ChairDown']},
    cabin:{n:['Hearth','cot:CotFrame','Cupboard/Cabinet/PANTRY'],any:['ChairDown','OilBarrel','PackCrate/Crate/HOUSE','CandleBox','ShelfDown'],mid:['Table']}}
};
const WORKPLACES={
  general:{shop:{n:['StoreShelf/Shelf/GENERAL STORE','StoreShelf','StoreShelf/Shelf/GENERAL STORE','BareShelf'],mid:['counter:CounterTill,Counter','GlassCase/Cabinet/GENERAL STORE','Heater'],any:['Keg','Keg','Sacks','Keg','DressForm','PackCrate','Bench','OilBarrel']},stock:{n:['BareShelf/Shelf/GENERAL STORE','StoreShelf'],any:['PackCrate/Crate/GENERAL STORE','PackCrate','Sacks','Sacks','Keg','Keg','PackCrate']},office:{n:['cot:CotFrame','Bureau/Dresser/HOUSE'],any:['WritingDesk/Desk/HOUSE','Chair']}},
  drug:{shop:{n:['BackBar/Cabinet/DRUGS','StoreShelf/Shelf/DRUGS'],mid:['fountain:SodaFountain','GlassCase/Cabinet/DRUGS'],any:['GlassCase','CafeTable','CafeTable']},stock:{n:['StoreShelf/Shelf/DRUGS','BareShelf'],any:['PackCrate/Crate/DRUGS','PackCrate','Keg']},office:{n:['WritingDesk/Desk/DRUGS'],any:['Chair','PackCrate']}},
  cafe:{shop:{n:['BackBar','Icebox/Icebox/CAFE'],mid:['fountain:SodaFountain','tables:CafeTable'],any:['CoatTree','RadioSet']},kitchen:{n:['Range','KitchenSink','Hoosier/Cabinet/CAFE'],any:['Sacks','Keg','PackCrate/Crate/CAFE'],mid:['Table']},pantry:{n:['BareShelf/Shelf/PANTRY'],any:['Sacks','Keg']}},
  barn:{barn:{n:['FeedBin/Feed bin/BARN','Hay'],any:['Workbench/Desk/BARN','Hay','Keg','OilBarrel','PackCrate','Washtub'],mid:['stalls:StallSide']},feed:{n:['FeedBin/Feed bin/BARN','Hay'],any:['Sacks','Sacks','Sacks','Keg']},tack:{n:['HangRack/Cabinet/BARN'],any:['SteamerTrunk/Trunk/BARN','Bench','Keg']}},
  church:{nave:{n:['Organ','Heater'],mid:['altar:Altar','pews:Pew'],any:[]},office:{n:['Wardrobe/Wardrobe/CHURCH','Bookcase'],any:['WritingDesk/Desk/CHURCH','Chair']},stock:{n:['BareShelf/Shelf/CHURCH'],any:['PackCrate/Crate/CHURCH','CandleBox','CandleBox','Bench']},cloak:{n:['HangRack'],any:['Bench','Bench','CandleBox']}},
  bank:{lobby:{n:[],mid:['teller:TellerCage'],any:['Bench','WritingDesk','CoatTree','Bench']},vault:{n:['DepositBoxes/Cabinet/BANK','Safe/Cabinet/BANK'],any:['PackCrate']},office:{n:['Bookcase','Safe/Cabinet/BANK','TallClock'],mid:['Table'],any:['Chair','WritingDesk/Desk/BANK','Armchair']}},
  pool:{pool:{n:['BackBar/Cabinet/POOL HALL','RadioSet'],mid:['bar:Counter','tables2:PoolTable'],any:['Bench','CoatTree','Bench','Stool']},stock:{n:['BareShelf','StoreShelf/Shelf/POOL HALL'],any:['PackCrate/Crate/POOL HALL','Keg','PackCrate','ChairDown']},hidden:{n:['Still','BottleShelf/Shelf/POOL HALL','BottleShelf'],any:['Keg','Keg','PackCrate/Crate/POOL HALL','Keg','CandleBox'],mid:['CafeTable']}},
  hotel:{lobby:{n:['TallClock'],mid:['desk:DeskBell'],any:['Couch','Armchair','ArmchairRed','SteamerTrunk/Trunk/HOTEL','CoatTree']},dining:{n:['Sideboard/Cabinet/HOTEL'],mid:['tables:CafeTable'],any:['RadioSet']},kitchen:{n:['Range','KitchenSink','Hoosier/Cabinet/PANTRY'],mid:['Table'],any:['Sacks','Keg','PackCrate']},office:{n:['Safe/Cabinet/HOTEL'],any:['WritingDesk/Desk/HOTEL','Chair']},
    bed:{n:['bed:BedMade,BedRed,BedPlain,CotFrame',['Bureau/Dresser/HOTEL','Wardrobe/Wardrobe/HOTEL','Bureau']],any:[['SteamerTrunk/Trunk/HOTEL','Chair','SteamerTrunk'],'Chair']},hall:{n:['CoatTree'],any:['Bench','ChairDown']}},
  smithy:{smithy:{n:['Forge','Workbench/Desk/SMITHY'],mid:['anvil:Anvil'],any:['Keg','WagonWheel','WagonWheel','PackCrate/Crate/SMITHY','OilBarrel']},stock:{n:['BareShelf/Shelf/SMITHY','WoodBox'],any:['Keg','WagonWheel','PackCrate','Sacks']},office:{n:['cot:CotFrame','NightStand'],any:['SteamerTrunk/Trunk/SMITHY','PackCrate/Crate/SMITHY','Chair']}},
  gas:{shop:{n:['StoreShelf/Shelf/GARAGE'],any:['WritingDesk/Desk/GARAGE','Chair']},bay:{n:['Workbench/Desk/GARAGE','OilRack'],any:['TireStack','TireStack','OilBarrel','PackCrate/Crate/GARAGE','OilBarrel']},stock:{n:['BareShelf/Shelf/GARAGE'],any:['TireStack','PackCrate']}},
  school:{school:{n:['Heater','Bookcase/Bookshelf/SCHOOL','GlobeStand'],mid:['teacher:Table','desks:SchoolDesk'],any:['SteamerTrunk/Trunk/SCHOOL','PackCrate']},cloak:{n:['HangRack','HangRack'],any:['Bench','PackCrate/Crate/SCHOOL','WaterStand','WoodBox']}}
};
const EARLY=['counter','fountain','teacher','stalls','altar','pews','teller','bar','tables2','desk','anvil'];   // big fixtures go in before the walls fill up
// R0 is a room in tiles. doors: [x,y] of every door that opens onto it. blocks: rectangles already taken (stairs), in pixels from the room's corner. Returns pieces, and the clear stretches of its back wall
function furnishRoom(R0,life,seed0,doors,blocks,farm){const W=R0.w*32,H=R0.h*32,kind=ROOM_KIND[R0.r],book=(LIVES[life]||WORKPLACES[life]||{})[kind]||LIVES.family[kind];let n=0;const rnd=()=>hh(seed0+R0.x*3.7,R0.y*5.1+(n++)*1.31,seed0%97+7),pickOne=a=>a[rnd()*a.length|0];
  const boxes=[],taken=blocks.map(b=>b.slice()),out=[],keep=[],goals=[],G=8,gw=Math.floor(W/G),gh=Math.floor(H/G),pad=13;
  // leave room in front of every door
  for(const [dx,dy] of doors){const x=(dx-R0.x)*32,y=(dy-R0.y)*32;if(dy<R0.y){keep.push([x-6,0,x+38,44]);goals.push([x+16,16])}else if(dy>=R0.y+R0.h){keep.push([x-6,H-46,x+38,H]);goals.push([x+16,H-16])}else if(dx<R0.x){keep.push([0,y-6,46,y+38]);goals.push([16,y+16])}else{keep.push([W-46,y-6,W,y+38]);goals.push([W-16,y+16])}}
  for(const b of blocks)if(b[4]){goals.push(b[4]);keep.push([b[0]-4,b[1],b[2]+4,b[3]+40])}   // the foot of the stairs stays clear
  const hit=(a,b,g)=>a[0]<b[2]+g&&a[2]>b[0]-g&&a[1]<b[3]+g&&a[3]>b[1]-g;
  // can you still get from every door to every other, and to within reach of everything searchable?
  const open=()=>{const all=[...boxes,...blocks],ok=(i,j)=>{const x=i*G+4,y=j*G+4;if(x<pad||y<pad||x>W-pad||y>H-pad)return false;for(const b of all){const cx=clamp(x,b[0],b[2]),cy=clamp(y,b[1],b[3]);if((cx-x)**2+(cy-y)**2<pad*pad)return false}return true};
    if(!goals.length)return true;const seen=new Uint8Array(gw*gh),q=[];let s=null;const near=([x,y])=>{let bd=1e9,b=null;for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){const d=(i*G+4-x)**2+(j*G+4-y)**2;if(d<bd&&d<900&&ok(i,j)){bd=d;b=j*gw+i}}return b};
    s=near(goals[0]);if(s===null)return false;seen[s]=1;q.push(s);while(q.length){const k=q.pop(),i=k%gw,j=k/gw|0;for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=i+a,y=j+b;if(x<0||y<0||x>=gw||y>=gh||seen[y*gw+x]||!ok(x,y))continue;seen[y*gw+x]=1;q.push(y*gw+x)}}
    for(const g of goals){const k=near(g);if(k===null||!seen[k])return false}
    for(const o of out)if(o.place){let r=false;for(let j=0;j<gh&&!r;j++)for(let i=0;i<gw;i++)if(seen[j*gw+i]&&Math.hypot(i*G+4-o.x,j*G+4-(o.y1-12))<40){r=true;break}if(!r)return false}
    return true};
  // a gap you fit through and the dead do not is a free safe spot, so gaps are either closed or wide enough for both
  const tight=g=>g>17&&g<42,snug=b=>{if(tight(b[0])||tight(W-b[2])||tight(H-b[3]))return true;for(const c of [...boxes,...blocks]){const dx=Math.max(b[0]-c[2],c[0]-b[2]),dy=Math.max(b[1]-c[3],c[1]-b[3]);if(dy<=17&&tight(dx)||dx<=17&&tight(dy)||dx>12&&dy>12&&dx<26&&dy<26&&tight(Math.hypot(dx,dy)))return true}return false};
  const parts=s=>{const [art,kind,place]=s.split('/');return{art,kind:kind||art,place:place||0}};
  const put=(s,art,x,y1,gap,free)=>{const f=FOOT[art]||FOOT[art.replace(/(Back|East|West)$/,'')];if(!f)return false;const b=[x-f[0]/2,y1-f[1],x+f[0]/2,y1],p=parts(s);if(b[0]<1||b[2]>W-1||b[1]<1||y1>H-2)return false;for(const t of taken)if(hit(b,t,gap))return false;if(!free)for(const k of keep)if(hit(b,k,0))return false;
    const o={art,kind:p.kind,place:p.place,x:Math.round(x),y1:Math.round(y1)};out.push(o);taken.push(b);const solid=!STEP_OVER.has(art);if(solid&&snug(b)){out.pop();taken.pop();return false}if(solid)boxes.push(b);if(solid&&!open()){out.pop();taken.pop();boxes.pop();return false}return o};
  const wall=(s,side,gap=5)=>{const a0=parts(s).art,art=TURN_ART[side](a0);if(!art)return false;const f=FOOT[art]||FOOT[art.replace(/(Back|East|West)$/,'')],c=[];
    if(side==='N')for(let x=f[0]/2+2;x<=W-f[0]/2-2;x+=6)c.push([x,f[1]+4]);else if(side==='S')for(let x=f[0]/2+4;x<=W-f[0]/2-4;x+=6)c.push([x,H-7]);else for(let y=Math.max(44,f[1]+10);y<=H-14;y+=6)c.push([side==='W'?f[0]/2+4:W-f[0]/2-4,y]);
    for(let t=0;t<30&&c.length;t++){const k=rnd()*c.length|0,[x,y]=c.splice(k,1)[0],o=put(s,art,x,y,gap);if(o)return o}return false};
  const any=s=>{const L=['S','W','E'].map(v=>[rnd(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1]);for(const d of L)if(wall(s,d))return true;return FOOT_PLAIN.has(parts(s).art)&&wall(s,'N')};
  const choose=v=>Array.isArray(v)?pickOne(farm?v.filter(q=>q!=='GasRange'):v):v;   // no gas main runs out to a farm
  // groups: a table with its chairs, a bed with a stand, a shop counter with shelves behind it
  const group={
    set:a=>{const f=FOOT[a],cx=W/2+(rnd()-.5)*Math.max(0,W-f[0]-120),cy=H/2+f[1]/2+(rnd()-.5)*30;for(const [dx,dy] of [[0,0],[0,14],[-20,8],[20,8],[0,28],[-34,20],[34,20]]){const x=clamp(cx+dx,f[0]/2+36,W-f[0]/2-36),y=clamp(cy+dy,f[1]+50,H-34);if(!put(a,a,x,y,8))continue;const c=[['ChairEast',x-f[0]/2-13,y-5],['ChairWest',x+f[0]/2+13,y-5],['Chair',x-10,y-f[1]-4],['ChairBack',x+12,y+17]];const lost=rnd()*4|0;c.forEach((q,k)=>{if(k!==lost||life==='family')put('Chair',q[0],q[1],q[2],1)});return}},
    bed:a=>{const o=wall(choose(a.split(',')),'N',4);if(o){const f=FOOT[o.art];const y=FOOT.NightStand[1]+6;for(const d of rnd()<.5?[1,-1]:[-1,1])if(put('NightStand','NightStand',o.x+d*(f[0]/2+13),y,2))break}},
    cot:a=>wall(a,'N',6),
    counter:a=>{const [c1,c2]=a.split(','),y=Math.min(H-90,104),n2=Math.max(1,Math.floor((W-120)/76));const x0=(W-n2*74)/2+37;for(let k=0;k<n2;k++)put(k===0?c1:c2,k===0?c1:c2,x0+k*74,y,1)},
    fountain:a=>{const f=FOOT[a],y=100,d=rnd()<.5?-1:1,x=W/2+d*(W/2-f[0]/2-8);const o=put(a,a,x,y,2);if(o)for(const k of [-30,0,30])put('Stool','Stool',o.x+k,y+14,0,1)},
    tables:a=>{const f=FOOT[a];for(let r=0;r<2;r++)for(let q=0;q<2;q++){const x=q?W-77:77,y=H-122+r*72;if(put(a,a,x,y,4)){put('Chair','ChairEast',x-24,y-3,0);if(rnd()<.8)put('Chair','ChairWest',x+24,y-3,0)}}},
    // three stalls down each side of the barn, open to the middle, a manger at the back of each
    stalls:a=>{if(W<300)return;const f=FOOT[a];for(const s of [0,1])for(const y of [70,139])put(a,a,s?W-f[0]/2-2:f[0]/2+2,y,0);for(const s of [0,1])for(const y of [54,121,176])put('Manger',s?'MangerWest':'MangerEast',s?W-14:14,y,0)},
    altar:a=>{put(a,a,W/2,72,4);const s=rnd()<.5?-1:1;put('Pulpit','Pulpit',W/2+s*94,82,4)},
    pews:a=>{for(let y=142;y<H-40;y+=56)for(const x of [-94,94])if(rnd()<.93)put(a,a,W/2+x,y,2)},
    teller:a=>{for(let k=0;k<3;k++)put(k===1?a+'/Cabinet/BANK':a,a,50+k*93,112,0)},
    bar:a=>{for(const k of [0,1])put(a,a,W-38-k*73,104,0);for(const k of [0,1,2])put('Stool','Stool',W-30-k*38,120,0,1)},
    tables2:a=>{for(const x of [91,W-91])put(a,a,x,204,2)},
    desk:a=>{put(a+'/Desk/HOTEL',a,39,116,0)},
    anvil:a=>{for(const [x,y] of [[.5,.52],[.42,.55],[.58,.55]])if(put(a,a,W*x,H*y,2)){put('Keg','Keg',W*x+62,H*y,2);break}},
    teacher:a=>{if(put(a,a,W/2,84,4))put('Chair','Chair',W/2,42,2)},
    desks:a=>{for(let y=146;y<H-44;y+=68)for(const x of [-80,-43,43,80])if(rnd()<.92)put(a,a,W/2+x,y,2)}};
  for(const v of book.mid||[]){const s=choose(v),m=s.match(/^(\w+):(.+)/);if(m&&EARLY.includes(m[1]))group[m[1]](m[2])}
  for(const v of book.n||[]){const s=choose(v),m=s.match(/^(\w+):(.+)/);m?group[m[1]](m[2]):wall(s,'N')||any(s)}
  for(const v of book.mid||[]){const s=choose(v),m=s.match(/^(\w+):(.+)/);if(m){if(!EARLY.includes(m[1]))group[m[1]](m[2])}else{const a=parts(s).art;for(let t=0;t<10;t++)if(put(s,a,W*(.3+rnd()*.4),H*(.42+rnd()*.34),14))break}}
  for(const v of book.any||[]){const s=choose(v);any(s)}
  // where the back wall is bare, for things to hang on
  const clear=[];let a=6;const bl=[...out.filter(o=>o.y1<62).map(o=>{const f=FOOT[o.art]||FOOT[o.art.replace(/(Back|East|West)$/,'')];return[o.x-f[0]/2-5,o.x+f[0]/2+5]}),...doors.filter(d=>d[1]<R0.y).map(d=>[(d[0]-R0.x)*32-8,(d[0]-R0.x)*32+40]),...blocks.filter(b=>b[1]<40).map(b=>[b[0]-6,b[2]+6])].sort((p,q)=>p[0]-q[0]);
  for(const [p,q] of bl){if(p-a>=26)clear.push([a,p]);a=Math.max(a,q)}if(W-6-a>=26)clear.push([a,W-6]);
  return{out,clear}}
