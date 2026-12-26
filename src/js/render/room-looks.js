// ---------- room looks: wallpaper, floor, rug, wear and wall hangings are separate choices, so one floor plan can be many homes ----------
// STYLES names a look for one room. LOOKS in world/houses.js picks a style for each room of a house and lists its furniture.
// Floors: tones, board width, rug, marks. Walls: paper, dado (the lower wall), things hung, tears.
const R0C=(f,cx,cy,rx,ry,c)=>{for(let j=-ry;j<=ry;j++){const a=Math.round(rx*Math.sqrt(Math.max(0,1-j*j/(ry*ry+.01))));f(cx-a,cy+j,a*2+1,1,c)}};
function boardFloor(f,w,h,S){const B=S.tones,bw=S.bw||9,g=S.gap||'#2c1d15';for(let y=0,r=0;y<h;y+=bw,r++){let x=-(hh(r,S.seed,1)*70|0);while(x<w){const L=(S.len||64)+(hh(r,x,S.seed+3)*60|0),c=B[(hh(r,x,S.seed+4)*B.length)|0],a=Math.max(0,x),n=Math.min(w,x+L)-a;if(n>0){f(a,y,n,bw,c);f(a,y,n,1,tone(c,11));f(a,y+bw-1,n,1,g);if(x+L<w){f(x+L-1,y,1,bw,g);f(x+L+2,y+(bw>>1),1,1,g);f(x+L-5,y+(bw>>1),1,1,g)}
  if(hh(r,x,S.seed+5)<.35&&n>40)f(a+12+(hh(r,x,6)*(n-34)|0),y+(bw>>1)-1,8,1,tone(c,-12))}x+=L}}}
const floorShade=(f,w,h)=>{for(const [k,al] of [[3,.34],[8,.2],[14,.12]]){f(0,0,w,k,`rgba(18,10,6,${al})`);f(0,0,k,h,`rgba(18,10,6,${al*.8})`);f(w-k,0,k,h,`rgba(18,10,6,${al*.8})`)}};
const RUGS={
  // a parlor carpet: fringe, two borders, a lozenge in the middle
  oriental:(f,x,y,w,h,C)=>{f(x-1,y-1,w+2,h+2,INK);f(x,y,w,h,C.edge);for(let k=1;k<h;k+=4){f(x-4,y+k,3,2,C.fringe);f(x+w+1,y+k,3,2,C.fringe)}f(x+3,y+3,w-6,h-6,C.band);for(let k=x+7;k<x+w-9;k+=9){f(k,y+5,4,3,C.accent);f(k,y+h-8,4,3,C.accent)}for(let k=y+11;k<y+h-11;k+=9){f(x+5,k,3,4,C.accent);f(x+w-8,k,3,4,C.accent)}
    f(x+11,y+11,w-22,h-22,INK);f(x+12,y+12,w-24,h-24,C.field);const cx=x+(w>>1),cy=y+(h>>1),m=Math.min(w,h)/2-18|0;for(const [q,c] of [[m,C.band],[m-3,C.accent],[m-6,C.edge],[Math.max(2,m-13),C.accent]])for(let j=-q;j<=q;j++){const a=q-Math.abs(j);f(cx-a,cy+j,a*2+1,1,c)}
    for(const sx of [-1,1])for(const sy of [-1,1]){const X=cx+sx*(w/2-20)|0,Y=cy+sy*(h/2-18)|0;f(X-2,Y,5,1,C.accent);f(X,Y-2,1,5,C.accent)}},
  runner:(f,x,y,w,h,C)=>{f(x-1,y-1,w+2,h+2,INK);f(x,y,w,h,C.edge);f(x+3,y+3,w-6,h-6,C.band);f(x+6,y+6,w-12,h-12,C.field);for(let k=y+14;k<y+h-12;k+=18){const cx=x+(w>>1);for(let j=-4;j<=4;j++){const a=4-Math.abs(j);f(cx-a,k+j,a*2+1,1,C.accent)}}for(let k=2;k<w;k+=4){f(x+k,y-4,2,3,C.fringe);f(x+k,y+h+1,2,3,C.fringe)}},
  // rag strips wound in an oval
  braided:(f,x,y,w,h,C)=>{const cx=x+(w>>1),cy=y+(h>>1),K=[C.edge,C.band,C.field,C.accent,C.band,C.edge,C.field];R0C(f,cx,cy,(w>>1)+1,(h>>1)+1,INK);for(let k=0;k<h/2-3;k+=5){const c=K[(k/5|0)%K.length];R0C(f,cx,cy,(w>>1)-k,(h>>1)-k,tone(c,-16));R0C(f,cx,cy,(w>>1)-k-1,(h>>1)-k-1,c)}},
  rag:(f,x,y,w,h,C)=>{f(x-1,y-1,w+2,h+2,INK);const K=[C.edge,C.field,C.band,C.accent,C.field,C.band];for(let k=0,i=0;k<h;k+=5,i++){const c=K[(hh(i,x,3)*K.length)|0];f(x,y+k,w,Math.min(5,h-k),c);f(x,y+k,w,1,tone(c,12))}for(let k=1;k<h;k+=4){f(x-3,y+k,2,2,C.fringe);f(x+w+1,y+k,2,2,C.fringe)}}};
const FLOOR_MARKS={
  // bedding straw, thick in the middle and thin at the edges
  straw:(f,x,y)=>{for(let k=0;k<150;k++){const a=(hh(k,x,1)+hh(k,x,2))*48|0,b=(hh(k,y,3)+hh(k,x+y,4))*26|0;f(x+a,y+b,4+k%4,1,['#8a7443','#a08a50','#6f5d37','#97804a'][k%4])}},
  news:(f,x,y)=>{f(x-1,y-1,20,15,'#2a1c15');f(x,y,18,13,'#a29473');f(x,y,18,1,'#c3b48f');f(x+2,y+2,14,2,'#5b4f3b');for(let k=6;k<12;k+=2)for(const q of [2,10])f(x+q,y+k,6,1,'#776a50')},
  leaves:(f,x,y)=>{for(const [a,b] of [[0,0],[9,5],[4,13],[16,2],[20,11]]){f(x+a,y+b,4,2,'#7d5128');f(x+a+1,y+b-1,2,1,'#96652f');f(x+a+4,y+b+1,1,1,'#543619')}},
  glass:(f,x,y)=>{for(const [a,b,c] of [[0,0,3],[6,3,2],[3,7,4],[10,8,2],[12,1,3]]){f(x+a,y+b,c,2,'#7f9196');f(x+a,y+b,1,1,'#cfdcd8')}},
  papers:(f,x,y)=>{for(const [a,b,c] of [[0,0,0],[11,6,1],[4,13,0]]){f(x+a-1,y+b-1,12,10,'#2a1c15');f(x+a,y+b,10,8,c?'#b0a27e':'#a29473');f(x+a+2,y+b+2,6,1,'#6d6048');f(x+a+2,y+b+4,5,1,'#6d6048')}},
  cans:(f,x,y)=>{for(const [a,b] of [[0,0],[9,4],[3,9]]){f(x+a-1,y+b-1,9,7,INK);f(x+a,y+b,7,5,'#7c7a72');f(x+a,y+b,7,1,'#a9a69a');f(x+a+5,y+b,2,5,'#2b2723');f(x+a+1,y+b+2,3,2,'#84402f')}},
  scorch:(f,x,y)=>{for(const [r,a] of [[20,.22],[14,.3],[8,.4]])R0C(f,x,y,r,r*.6|0,`rgba(14,9,7,${a})`);f(x-6,y-2,9,3,'#1b1411');f(x-1,y+1,8,2,'#2e2520');f(x-3,y-3,3,2,'#5b5148')},
  hole:(f,x,y)=>{f(x,y,24,16,'#0c0807');f(x-6,y+2,8,4,'#0c0807');f(x+22,y+8,9,5,'#0c0807');f(x,y,24,1,'#8a6643');f(x+3,y+11,12,3,'#3a281b');f(x+3,y+11,12,1,'#5a4129')},
  blanket:(f,x,y)=>{f(x-1,y-1,32,46,INK);f(x,y,30,44,'#5b5a4c');f(x,y,30,2,'#77765f');f(x+3,y+3,24,9,'#8c8268');f(x+3,y+3,24,1,'#a89e80');f(x,y+16,30,3,'#7b4334');f(x,y+34,30,3,'#7b4334');f(x+18,y+22,2,16,'#474639');f(x+8,y+20,2,10,'#474639')}
};
const WALLPAPERS={
  stripe:(f,w,r,S)=>{for(let x=4;x<w;x+=14){f(x,0,5,r,S.ink);if(S.ink2)f(x+8,0,1,r,S.ink2)}},
  damask:(f,w,r,S)=>{for(let y=8,k=0;y<r+8;y+=13,k++)for(let x=(k%2)*11-2;x<w;x+=22){for(let j=-5;j<=5;j++){const a=Math.max(0,4-Math.abs(j)*.9|0);if(y+j<r&&y+j>=0)f(x+6-a,y+j,a*2+1,1,S.ink)}if(y<r)f(x+6,y-1,1,3,S.base)}},
  sprig:(f,w,r,S)=>{for(let y=12,k=0;y<r-4;y+=15,k++)for(let x=(k%2)*9+4;x<w-4;x+=18){f(x,y,4,3,S.ink2);f(x+1,y+1,2,1,tone(S.ink2,24));f(x+1,y+3,1,4,S.ink);f(x+3,y+4,2,1,S.ink)}},
  // bare plaster: cracks, damp and patches
  plaster:(f,w,r,S)=>{for(let k=0;k<5;k++){const x=hh(k,w,1)*w|0,y=hh(k,w,2)*r|0;R0C(f,x,Math.min(r-12,Math.max(12,y)),14+hh(k,w,3)*12|0,9,S.ink)}for(let k=0;k<3;k++){let x=18+hh(k,w,5)*(w-36)|0,y=4;while(y<r-6-k*9){const n=3+(hh(k,y,6)*4|0);f(x,y,1,n,S.ink2);y+=n;const d=hh(k,y,7)<.5?-2:2;f(Math.min(x,x+d),y,3,1,S.ink2);x+=d}}},
  // newspaper pasted up to stop the wind
  news:(f,w,r,S)=>{for(let y=0,j=0;y<r;y+=26,j++)for(let x=-(j%2)*11,i=0;x<w;x+=21,i++){const c=['#8f815f','#877957','#968866','#7f7252'][(hh(i,j,w)*4)|0],H=Math.min(26,r-y);f(x,y,21,H,c);f(x,y,21,1,tone(c,12));f(x+20,y,1,H,tone(c,-26));f(x+2,y+3,15,3,'#5a4e39');if(hh(i,j,4)<.4)f(x+3,y+9,7,8,'#5f543e');else for(let k=9;k<18;k+=3)f(x+2,y+k,7,1,'#6d6047');for(let k=9;k<H-3;k+=3)f(x+12,y+k,6,1,'#6d6047')}},
  planks:(f,w,r,S)=>{for(let x=0,k=0;x<w;x+=13,k++){const c=tone(S.base,(hh(k,w,1)*18|0)-9);f(x,0,13,r,c);f(x,0,1,r,tone(c,14));f(x+12,0,1,r,S.ink);if(hh(k,w,2)<.5)f(x+5,14+hh(k,w,3)*34|0,3,3,S.ink)}}
};
function wallTear(f,x,y,a,b,back){for(let j=0;j<b;j++){const l=hh(j>>1,x,1)*5|0,r=hh(j>>1,x,2)*6|0;f(x+l-1,y+j,1,1,'#a8966e');f(x+l,y+j,a-l-r,1,j%7<5?'#6a4e35':'#231812');if(j%7===0)f(x+l,y+j,a-l-r,1,'#846548')}f(x+a-7,y+b-2,8,7,back);f(x+a-7,y+b-2,8,1,tone(back,26))}
const HUNG={
  portrait:(f,x,y)=>{R0C(f,x,y,10,13,INK);R0C(f,x,y,9,12,'#94784a');R0C(f,x,y,7,10,'#3a2c20');f(x-3,y-6,6,7,'#9c8a68');f(x-3,y-7,6,2,'#2a1d15');f(x-5,y+2,10,6,'#1f1712');f(x-1,y+2,2,3,'#9c8a68');f(x-2,y-4,1,1,INK);f(x+1,y-4,1,1,INK)},
  picture:(f,x,y)=>{f(x-13,y-10,26,20,INK);f(x-12,y-9,24,18,'#7a5b38');f(x-12,y-9,24,1,'#a5824f');f(x-9,y-6,18,12,'#6f7a72');f(x-9,y+1,18,5,'#55583f');f(x+1,y-2,6,4,'#4a3a2a');f(x-6,y-1,2,4,'#3e4631')},
  crooked:(f,x,y)=>{for(let k=0;k<22;k++){const d=k/5|0;f(x-11+k,y-9+d,1,16,k<2||k>19?'#7a5b38':'#8a7c5c');f(x-11+k,y-10+d,1,2,'#a5824f');f(x-11+k,y+6+d,1,2,'#5e452b')}f(x-4,y-3,7,7,'#4b4032');f(x-2,y-15,1,6,'#6c6b70')},
  ghost:(f,x,y,S)=>{f(x-10,y-11,20,22,tone(S.base,16));f(x-10,y-11,20,1,tone(S.base,-12));f(x-1,y-15,2,2,INK)},
  mirror:(f,x,y)=>{f(x-11,y-15,22,30,INK);f(x-10,y-14,20,28,'#6d4d30');f(x-10,y-14,20,1,'#9b7549');f(x-7,y-11,14,22,'#59686b');for(let k=0;k<9;k++)f(x-5+k,y+3-k,2,2,'#7f9194');f(x+1,y-4,1,14,'#2b3436');f(x+1,y+2,6,1,'#2b3436')},
  sconce:(f,x,y)=>{f(x-3,y+1,6,8,INK);f(x-2,y+2,4,6,'#94784a');f(x-4,y-8,8,10,INK);f(x-3,y-7,6,8,'#a9b0a2');f(x-3,y-7,2,8,'#d3dacb');R0C(f,x,y-17,6,5,'rgba(20,13,9,.3)')},
  tally:(f,x,y)=>{for(let g=0;g<5;g++){const X=x+(g%3)*17,Y=y+(g/3|0)*14;for(let k=0;k<4;k++)f(X+k*3,Y,1,9,'#2b211a');if(g<4)for(let k=0;k<13;k++)f(X-1+k,Y+8-(k*.6|0),1,1,'#2b211a')}},
  hooks:(f,x,y)=>{f(x-20,y,40,4,'#5f4530');f(x-20,y,40,1,'#8a6643');for(const k of [-15,-3,9])f(x+k,y+4,2,4,'#8b8b8d');f(x+6,y+7,9,22,'#4a4a40');f(x+6,y+7,2,22,'#626253');f(x+13,y+12,3,14,'#4a4a40')},
  cross:(f,x,y)=>{f(x-2,y-9,5,20,INK);f(x-6,y-4,13,5,INK);f(x-1,y-8,3,18,'#6d4d30');f(x-5,y-3,11,3,'#6d4d30');f(x-1,y-8,1,18,'#94704a')},
  calendar:(f,x,y)=>{f(x-9,y-13,18,26,INK);f(x-8,y-12,16,24,'#a89a76');f(x-8,y-12,16,10,'#7b3a2b');f(x-5,y-10,9,6,'#b98d50');for(let r=0;r<3;r++)for(let q=0;q<4;q++)f(x-6+q*4,y+1+r*4,2,1,'#5f533d')},
  soot:(f,x,y)=>{for(const [r,a] of [[30,.12],[20,.16],[11,.2]])R0C(f,x,y,r,r,`rgba(16,10,8,${a})`)}
};
function lookFloor(S){return (w,h)=>mk(w,h,f=>{(S.check?checkFloor:boardFloor)(f,w,h,S);if(S.rug){const [k,x,y,a,b,C]=S.rug;RUGS[k](f,x,y,a,b,C)}for(const [k,x,y] of S.marks||[])FLOOR_MARKS[k](f,x,y);floorShade(f,w,h)})}
function lookWall(S){return (w,h)=>mk(w,h,f=>{const base=h-7,dado=S.dado&&S.dado!=='none',r=dado?h-(S.rail||38):base;f(0,0,w,h,S.base);WALLPAPERS[S.paper](f,w,r,S);
  for(const [x,y,a,b] of S.tears||[])wallTear(f,x,y,a,b,tone(S.base,34));
  if(dado){const D=S.dadoC;f(0,r,w,h-r,D);if(S.dado==='bead')for(let x=0;x<w;x+=12)f(x,r+4,1,h-r,tone(D,-20));else for(let x=4;x<w-10;x+=30){const a=Math.min(24,w-x-4);f(x,r+7,a,base-r-11,tone(D,-13));f(x,r+7,a,1,tone(D,-30));f(x,r+7,1,base-r-11,tone(D,-30));f(x,base-5,a,1,tone(D,18))}
    f(0,r-2,w,5,tone(D,18));f(0,r-2,w,1,tone(D,42));f(0,r+3,w,1,tone(D,-30))}
  f(0,0,w,4,'#33271d');f(0,4,w,2,'#5c4c35');f(0,6,w,4,'rgba(24,14,8,.28)');f(0,base,w,7,S.skirt||'#4a3626');f(0,base,w,1,tone(S.skirt||'#4a3626',34));f(0,h-1,w,1,'#1d130e');
  for(const [k,x,y] of S.hung||[])HUNG[k](f,x,y,S)})}
const RUG_RED={edge:'#5a2f28',band:'#3f3a3c',field:'#6b3a2f',accent:'#a08256',fringe:'#9a8a68'},RUG_BLUE={edge:'#3d4a57',band:'#6f5a44',field:'#4b5863',accent:'#94845f',fringe:'#8d8064'},RUG_DRAB={edge:'#5d4a3a',band:'#6d5c49',field:'#574c44',accent:'#7a4a38',fringe:'#8a7c62'},RUG_GOLD={edge:'#6b5230',band:'#54392b',field:'#7a6240',accent:'#4a4a4c',fringe:'#8a7c62'};
const BOARDS_DARKW=['#5d412d','#634631','#573c2a','#5f432f'],BOARDS_MIDW=['#6b4d35','#715239','#654831','#6d4f37'],BOARDS_GREYW=['#61513f','#675744','#5b4b3a','#64533f'];
const STYLES={
  // the family that never came back
  parlorFamily:{floor:{tones:BOARDS_DARKW,bw:8,seed:11,rug:['oriental',14,92,112,92,RUG_RED],marks:[['papers',124,206]]},wall:{paper:'damask',base:'#6b453b',ink:'#603c33',dado:'panel',dadoC:'#4f3726',hung:[['portrait',48,34],['ghost',84,30],['sconce',118,38]]}},
  hallFamily:{floor:{tones:BOARDS_DARKW,bw:8,seed:12,rug:['runner',31,62,34,166,RUG_RED],marks:[['leaves',14,214]]},wall:{paper:'stripe',base:'#7a6443',ink:'#715c3d',ink2:'#88714d',dado:'panel',dadoC:'#4f3726',hung:[]}},
  sittingFamily:{floor:{tones:BOARDS_DARKW,bw:8,seed:13,rug:['oriental',34,92,108,92,RUG_BLUE],marks:[['news',20,206]]},wall:{paper:'sprig',base:'#56606a',ink:'#465059',ink2:'#94846a',dado:'panel',dadoC:'#4f3726',hung:[['picture',62,32],['soot',118,26]],tears:[[136,24,18,22]]}},
  // squatters, years later
  parlorSquat:{floor:{tones:BOARDS_GREYW,bw:10,seed:21,marks:[['blanket',26,96],['blanket',80,104],['cans',122,136],['hole',98,196],['news',16,170]]},wall:{paper:'plaster',base:'#7d705a',ink:'#706450',ink2:'#443a2d',dado:'none',tears:[[70,30,26,34],[8,58,20,24]],hung:[['tally',18,16]]}},
  hallSquat:{floor:{tones:BOARDS_GREYW,bw:10,seed:22,marks:[['glass',52,206],['leaves',30,190],['papers',56,110]]},wall:{paper:'plaster',base:'#786b56',ink:'#6b5f4b',ink2:'#443a2d',dado:'none',tears:[[54,22,28,30]],hung:[]}},
  sittingSquat:{floor:{tones:BOARDS_GREYW,bw:10,seed:23,marks:[['scorch',84,150],['cans',116,168],['blanket',62,96],['glass',30,206]]},wall:{paper:'plaster',base:'#7a6d57',ink:'#6d614c',ink2:'#443a2d',dado:'none',tears:[[118,40,24,32]],hung:[['crooked',62,36],['soot',96,20]]}},
  // the farmhouse the game begins in
  parlorRobbed:{floor:{tones:BOARDS_GREYW,bw:10,seed:81,marks:[['leaves',26,96],['papers',84,120],['hole',98,196],['glass',30,186]]},wall:{paper:'stripe',base:'#6a5c44',ink:'#5f523c',ink2:'#75674e',dado:'none',tears:[[70,30,26,34],[8,58,20,24]],hung:[['crooked',46,32]]}},
  hallRobbed:{floor:{tones:BOARDS_GREYW,bw:10,seed:82,marks:[['leaves',14,214],['leaves',52,150]]},wall:{paper:'plaster',base:'#6f634f',ink:'#645845',ink2:'#443a2d',dado:'none',tears:[[54,22,28,30]],hung:[]}},
  sittingRobbed:{floor:{tones:BOARDS_GREYW,bw:10,seed:83,marks:[['leaves',116,196],['papers',40,170],['glass',30,206]]},wall:{paper:'damask',base:'#5f4f42',ink:'#55463a',dado:'none',tears:[[118,40,24,32],[20,26,18,26]],hung:[['ghost',62,30]]}},
  // tenants with nothing to spare
  parlorPoor:{floor:{tones:BOARDS_MIDW,bw:13,seed:31,rug:['rag',26,112,66,40,RUG_DRAB],marks:[['leaves',116,196]]},wall:{paper:'news',base:'#8a7c5a',dado:'none',hung:[['cross',98,34],['calendar',34,36]]}},
  hallPoor:{floor:{tones:BOARDS_MIDW,bw:13,seed:32,marks:[['news',58,170]]},wall:{paper:'planks',base:'#6d563d',ink:'#46331f',dado:'none',hung:[['hooks',70,40]]}},
  sittingPoor:{floor:{tones:BOARDS_MIDW,bw:13,seed:33,rug:['braided',36,104,96,64,RUG_GOLD]},wall:{paper:'planks',base:'#66523c',ink:'#42311f',dado:'none',hung:[['portrait',60,38]],tears:[]}}
};
for(const k in STYLES)ROOM_ART[k]={floor:lookFloor(STYLES[k].floor),wall:lookWall(STYLES[k].wall)};
Object.assign(PIECES,{
  // 58 wide, 50 tall
  Piano:()=>inked(58,50,f=>{const C='#56392a';slab(f,0,0,58,4,tone(C,14));slab(f,1,4,56,20,C);for(const x of [5,31]){f(x,8,22,12,tone(C,-10));f(x,8,22,1,tone(C,-30));f(x,19,22,1,tone(C,16))}f(23,6,12,8,'#a89a76');f(25,8,8,1,'#6d6048');f(25,10,8,1,'#6d6048');
    slab(f,0,24,58,7,tone(C,6));f(4,25,50,4,'#b5a98c');for(let x=6;x<53;x+=5)f(x,25,2,2,'#1b1410');f(17,25,5,4,'#3a2a20');f(3,31,52,15,tone(C,-14));f(1,31,4,19,C);f(53,31,4,19,C);f(1,31,1,19,tone(C,24));f(24,43,3,3,'#94784a');f(31,43,3,3,'#94784a');f(4,46,50,2,tone(C,-26))}),
  Stool:()=>inked(16,19,f=>{const C='#56392a';slab(f,0,0,16,5,'#6b3a2f');f(7,5,3,8,C);f(2,13,12,3,C);f(1,15,3,4,C);f(12,15,3,4,C)}),
  Bookcase:()=>inked(34,62,f=>{const C='#5f4330';slab(f,0,0,34,4,tone(C,14));slab(f,1,4,32,55,C);f(4,6,26,50,'#1f1610');for(const y of [18,31,44])f(4,y,26,2,tone(C,8));
    const K=['#6b3a2f','#4b5863','#7a6240','#5a5548','#54392b'];for(const [y,n,s] of [[8,5,0],[21,3,2],[34,4,1]])for(let k=0;k<n;k++){const c=K[(k+s)%5],hgt=9-((k+s)%3);f(5+k*5,y+10-hgt,4,hgt,c);f(5+k*5,y+10-hgt,1,hgt,tone(c,22))}f(21,29,8,2,'#6b3a2f');f(20,27,8,2,'#7a6240');f(7,51,9,5,'#8a7a5a');f(3,59,5,3,tone(C,-24));f(26,59,5,3,tone(C,-24))}),
  Settee:()=>inked(56,36,f=>{const C='#6b3f36',W='#5a3c28';f(4,0,48,4,W);f(4,0,48,1,tone(W,30));f(20,0,16,2,tone(W,16));f(2,3,52,17,C);f(2,3,52,1,tone(C,20));for(const x of [14,28,42])f(x,9,2,2,tone(C,-26));slab(f,3,19,50,7,tone(C,10));f(27,20,2,5,tone(C,-22));f(0,12,5,17,W);f(51,12,5,17,W);f(0,12,5,2,tone(W,30));f(51,12,5,2,tone(W,30));f(4,26,48,4,W);f(2,30,4,6,W);f(50,30,4,6,W);f(36,21,7,4,'#a89a76')}),
  OvalTable:()=>inked(34,40,f=>{const C='#6b4a31';f(1,13,32,5,C);f(4,11,26,2,tone(C,14));f(1,13,32,1,tone(C,20));f(2,18,30,3,tone(C,-26));f(15,21,5,12,C);f(15,21,1,12,tone(C,24));f(8,33,19,3,C);f(6,35,4,5,C);f(25,35,4,5,C);f(14,0,7,6,'#a9b0a2');f(14,0,2,6,'#d3dacb');f(13,6,9,5,'#94784a');f(13,6,9,1,'#c2a566');f(4,13,6,3,'#8a3f30')}),
  Armchair:()=>inked(28,38,f=>{const C='#5d5140';f(3,0,22,20,C);f(3,0,22,2,tone(C,22));f(3,2,2,18,tone(C,12));f(9,8,2,2,tone(C,-24));f(17,8,2,2,tone(C,-24));slab(f,4,18,20,8,tone(C,12));slab(f,0,13,6,20,tone(C,4));slab(f,22,13,6,20,tone(C,4));f(6,26,16,7,tone(C,-14));f(1,33,4,5,'#4a3222');f(23,33,4,5,'#4a3222');f(14,20,6,4,'#8f7d5a')}),
  WritingDesk:()=>inked(42,38,f=>{const C='#6b4a31';slab(f,0,8,42,6,tone(C,12));slab(f,1,14,14,22,C);slab(f,27,14,14,22,C);f(15,14,12,20,'#1f1610');for(const y of [16,23,30])for(const x of [3,29]){f(x,y,10,5,tone(C,8));f(x+4,y+2,2,1,'#c2a566')}f(2,36,4,2,tone(C,-24));f(36,36,4,2,tone(C,-24));f(6,4,11,5,'#a89a76');f(8,6,6,1,'#6d6048');f(30,2,4,7,'#2f3d42');f(30,2,1,7,'#5b6e74')}),
  WritingDeskOpen:()=>inked(42,38,f=>{const C='#6b4a31';slab(f,0,8,42,6,tone(C,12));slab(f,1,14,14,22,C);slab(f,27,14,14,22,C);f(15,14,12,20,'#1f1610');for(const y of [16,23,30])for(const x of [3,29])f(x,y,10,5,'#1b130d');f(2,20,12,4,tone(C,18));f(28,27,12,4,tone(C,18));f(2,20,12,1,tone(C,40));f(28,27,12,1,tone(C,40));f(2,36,4,2,tone(C,-24));f(36,36,4,2,tone(C,-24))}),
  RadioSet:()=>inked(26,40,f=>{const C='#5f4330';slab(f,0,0,26,3,tone(C,18));slab(f,1,3,24,31,C);f(5,6,16,12,'#8a7650');for(const x of [8,12,16])f(x,6,2,12,tone(C,-6));f(8,21,10,4,'#b98d50');f(8,21,10,1,'#dcb878');f(12,21,1,4,INK);f(5,28,3,3,'#1b1410');f(12,28,3,3,'#1b1410');f(18,28,3,3,'#1b1410');f(2,34,3,6,C);f(21,34,3,6,C)}),
  Heater:()=>inked(26,102,f=>{f(9,0,8,64,'#3b3a3e');f(9,0,2,64,'#59585c');f(8,28,10,3,'#4c4b50');f(13,14,4,8,'#5f3d2c');f(6,62,14,3,'#8a7650');slab(f,2,65,22,5,'#4b4a4f');slab(f,3,70,20,22,IRON);f(6,74,14,12,'#232225');f(8,76,10,8,'#38373a');for(const x of [10,13,16])f(x,76,1,8,'#1b1a1c');f(4,88,18,2,'#8a7650');f(1,92,24,3,'#4b4a4f');f(3,95,4,7,'#2c2b2e');f(19,95,4,7,'#2c2b2e');f(18,71,4,3,'#6b4029')}),
  Couch:()=>inked(68,33,f=>{const C='#4e5a60';f(3,0,62,17,C);f(3,0,62,2,tone(C,22));f(33,2,2,15,tone(C,-20));slab(f,5,15,29,9,tone(C,10));slab(f,34,15,29,9,tone(C,10));slab(f,0,8,7,20,tone(C,4));slab(f,61,8,7,20,tone(C,4));f(7,24,54,5,tone(C,-16));f(3,29,4,4,'#3a281b');f(61,29,4,4,'#3a281b');f(44,16,9,6,'#94866a');f(46,17,5,2,'#b3a686');f(14,5,12,8,'#6b3a2f');f(14,5,12,2,'#87503f')}),
  LowTable:()=>inked(38,20,f=>{const C='#6b4a31';f(0,2,38,7,C);f(0,2,38,1,tone(C,24));f(0,9,38,3,tone(C,-26));f(2,12,4,8,C);f(32,12,4,8,C);f(2,12,1,8,tone(C,20));f(7,3,9,4,'#a89a76');f(9,4,5,1,'#6d6048');f(24,0,5,5,'#94866a');f(24,0,5,1,'#c8bc98')}),
  Rocker:()=>inked(24,42,f=>{const C=OAK;f(3,0,3,26,C);f(18,0,3,26,C);slab(f,3,1,18,6,tone(C,8));for(const x of [8,12,15])f(x,7,2,15,tone(C,4));f(0,17,4,3,tone(C,12));f(20,17,4,3,tone(C,12));slab(f,2,22,20,6,tone(C,12));f(3,28,3,9,C);f(18,28,3,9,C);f(1,37,22,3,tone(C,-12));f(0,35,3,3,tone(C,-12));f(21,35,3,3,tone(C,-12))}),
  SteamerTrunk:()=>inked(36,22,f=>{const C='#5b4a35';slab(f,0,0,36,8,tone(C,10));slab(f,0,8,36,14,C);for(const x of [5,28]){f(x,0,3,22,'#7d5a39');f(x,0,1,22,'#a37c51')}f(0,7,36,1,INK);f(16,6,5,5,'#a08c58');f(17,8,2,2,INK);f(0,12,2,4,'#7d5a39');f(34,12,2,4,'#7d5a39')}),
  SteamerTrunkOpen:()=>inked(36,30,f=>{const C='#5b4a35';slab(f,0,0,36,12,tone(C,-4));f(3,2,30,8,'#8a7a5a');f(0,12,36,6,'#17100c');f(5,13,12,4,'#6d604a');slab(f,0,17,36,13,C);for(const x of [5,28]){f(x,17,3,13,'#7d5a39');f(x,17,1,13,'#a37c51')}}),
  TallClock:()=>inked(20,78,f=>{const C='#5f4028';slab(f,1,3,18,20,C);f(4,0,12,3,tone(C,14));f(9,0,2,1,'#a08c58');f(4,6,12,12,'#b3a686');f(4,6,12,1,'#d6ccb4');f(9,8,2,5,INK);f(9,12,5,1,INK);slab(f,3,23,14,38,tone(C,-4));f(6,27,8,29,'#1b130d');f(9,27,1,20,'#8a7650');f(7,45,5,5,'#a08c58');slab(f,0,61,20,15,C);f(4,65,12,7,tone(C,-10));f(1,76,4,2,tone(C,-24));f(15,76,4,2,tone(C,-24))}),
  // a coat and hat on a stand. In the dark it is a man
  CoatTree:()=>inked(28,70,f=>{const C='#5f4330',K='#4c3e31',D='#352a21';f(13,8,3,58,C);f(13,8,1,58,tone(C,24));f(6,66,17,4,C);f(6,66,17,1,tone(C,24));
    f(9,0,11,6,'#3a3029');f(9,0,11,1,'#5a4c40');f(9,4,11,2,'#211a15');f(4,6,21,2,'#3a3029');f(4,6,21,1,'#5a4c40');
    for(let k=0;k<6;k++)f(10-k,11+k,9+k*2,1,K);f(5,17,19,29,K);f(5,46,8,2,K);f(16,46,8,2,K);f(2,18,4,21,K);f(23,18,4,21,K);f(2,18,1,21,tone(K,18));f(5,18,1,28,D);f(23,18,1,28,D);f(10,11,9,1,tone(K,24));
    f(13,14,3,34,D);f(10,12,3,9,tone(K,14));f(16,12,3,9,tone(K,14));f(17,26,2,2,'#8a7650');f(17,34,2,2,'#8a7650');f(7,32,4,1,D);f(18,40,4,1,D);f(2,38,4,2,tone(K,-12));f(23,38,4,2,tone(K,-12))}),
  // straight stair against the back wall, going up into the dark
  StairUp:()=>inked(42,100,f=>{f(0,0,42,100,'#2a1d14');f(3,0,30,26,'#0b0807');for(let k=0;k<10;k++){const y=92-k*8,d=-k*5;f(3,y,30,3,tone('#8a6543',d));f(3,y,30,1,tone('#a9825a',d));f(3,y+3,30,5,tone('#4f3826',d));f(12,y,11,3,tone('#6f5038',d))}
    f(0,14,3,86,'#5f4330');f(0,14,1,86,'#8a6543');for(let k=0;k<9;k++)f(35,30+k*8,2,16,'#6b4d35');for(let k=0;k<64;k++)f(33,24+k,5,1,k%8<1?'#7d5a39':'#6b4a31');f(33,24,1,64,'#a07a50');slab(f,33,74,8,26,'#6b4a31');f(32,71,10,4,'#8a6543');f(32,71,10,1,'#b58a5a')}),
  PackCrate:()=>inked(24,19,f=>{const C='#75573a';slab(f,0,0,24,6,tone(C,14));slab(f,0,6,24,13,C);f(0,12,24,1,tone(C,-30));f(3,6,3,13,tone(C,12));f(18,6,3,13,tone(C,12));f(9,8,6,3,tone(C,-26))}),
  OilBarrel:()=>inked(22,33,f=>{const C='#55483e';f(1,2,20,30,C);f(1,2,4,30,tone(C,16));f(17,2,4,30,tone(C,-16));f(2,0,18,6,'#16110e');f(1,1,20,1,tone(C,30));for(const y of [11,21]){f(0,y,22,2,tone(C,14));f(0,y+2,22,1,tone(C,-22))}f(6,14,6,5,'#6b4029');f(13,25,5,4,'#6b4029');f(5,3,8,2,'#3a312a')}),
  ShelfDown:()=>inked(62,20,f=>{const C='#5f4330';slab(f,0,0,62,18,C);f(3,3,56,12,'#1f1610');for(const x of [17,31,45])f(x,3,2,12,tone(C,8));f(5,9,9,6,'#6b3a2f');f(21,11,8,4,'#4b5863');f(48,8,4,7,'#7a6240');f(53,9,4,6,'#5a5548')}),
  Bench:()=>inked(46,18,f=>{const C=PINE;f(0,0,46,5,C);f(0,0,46,1,tone(C,24));f(0,5,46,3,tone(C,-28));f(4,8,4,10,'#6e5133');f(38,8,4,10,'#6e5133')}),
  Sewing:()=>inked(34,40,f=>{f(6,2,18,4,'#28272a');f(6,2,18,1,'#5d5c60');f(6,6,4,8,'#28272a');f(20,6,5,8,'#28272a');f(24,3,3,6,'#4b4a4f');f(12,3,8,1,'#a08c58');slab(f,0,14,34,5,'#7d5a39');f(3,19,28,3,'#5c3f2a');for(const x of [4,27]){f(x,22,2,18,'#2f2e31');f(x-1,38,5,2,'#2f2e31')}f(6,28,21,1,'#2f2e31');f(8,34,18,3,'#3f3e42');f(9,14,12,2,'#8d8470')}),
  Cradle:()=>inked(34,24,f=>{const C='#7d5a39';slab(f,0,0,8,18,tone(C,8));f(8,7,26,12,C);f(8,7,26,1,tone(C,26));f(9,4,22,4,'#94866a');f(9,4,22,1,'#b3a686');f(31,3,3,16,tone(C,10));f(8,12,26,1,tone(C,-22));f(2,19,7,3,tone(C,-16));f(26,19,7,3,tone(C,-16));f(4,22,26,2,tone(C,-26))}),
  CandleBox:()=>inked(18,22,f=>{const C='#75573a';f(7,0,4,8,'#b8ab88');f(7,0,2,8,'#d6ccb4');f(9,-0,1,1,INK);f(4,7,10,2,'#7c7a72');slab(f,0,9,18,13,C);f(0,15,18,1,tone(C,-30))})
});
// a window in the front wall, seen from inside: same places, and the same boards, as on the outside of the house
function frontWindows(b,x,y,px,T){if(b.wingB&&y!==b.y+b.h-1)b=b.wingB;if(!b.face||y!==b.y+b.h-1)return;const D=daylight();for(const [cx,k] of b.frontWin)if(((cx+20)/TS|0)===x-b.x){const X=px-(x-b.x)*TS+cx-20,g=(a,q)=>`rgb(${a.map((v,i)=>v+(q[i]-v)*D|0).join()})`;
  rect(X-1,T+3,42,24,INK);rect(X,T+4,40,22,'#9c8862');rect(X,T+4,40,1,'#c4ae82');rect(X+4,T+8,32,14,g([44,58,78],[176,190,176]));rect(X+18,T+8,4,14,'#9c8862');for(const q of [6,24])for(let r=0;r<5;r++)rect(X+q+5-r,T+10+r,3,1,g([60,78,102],[214,220,196]));
  const wr=b.spec&&b.spec.wear||0;if(wr&&!k){const G=g([44,58,78],[176,190,176]);for(const [q,s2] of [[4,1],[22,2]]){const r=hh(cx,s2,b.spec.seed+5);if(r>.3+wr*.2)continue;rect(X+q,T+8,14,14,g([20,26,30],[92,106,84]));for(let j=0;j<14;j++){const u=hh(j>>1,s2,cx)*5|0;rect(X+q+j,T+8,1,1+u,G);if(j<4||j>10)rect(X+q+j,T+22-u,1,u,G)}}}
  if(k)for(const [q,r] of [[5,8],[22,11]]){rect(X+q-1,T+4,r+2,22,INK);rect(X+q,T+5,r,20,'#6e5236');rect(X+q,T+5,1,20,'#94724e');rect(X+q+3,T+7,1,1,INK)}}}
