// ---------- rooms drawn to match the player: clean shapes, dark outlines, light from the upper left, no speckle ----------
// A room uses this when its entry in HOUSE_ROOMS has art:'name' (see world/houses.js). ROOM_ART holds the floor and back wall, PIECES the furniture.
const INK='#17100c';
// a picture with a one-pixel dark outline put round whatever was drawn
function inked(w,h,fn){const c=mk(w+2,h+2,(f,g)=>fn((x,y,a,b,col)=>f(x+1,y+1,a,b,col),g)),g=c.getContext('2d'),k=c.width/(w+2),im=g.getImageData(0,0,c.width,c.height),D=im.data,W=c.width,H=c.height,s=new Uint8Array(W*H);
  for(let i=0;i<W*H;i++)s[i]=D[i*4+3]>200?1:0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x;if(s[i])continue;let n=0;for(const [dx,dy] of [[k,0],[-k,0],[0,k],[0,-k]]){const X=x+dx,Y=y+dy;if(X>=0&&Y>=0&&X<W&&Y<H&&s[Y*W+X])n=1}if(n){D[i*4]=23;D[i*4+1]=16;D[i*4+2]=12;D[i*4+3]=255}}g.putImageData(im,0,0);c.w=w+2;c.h=h+2;return c}
const tone=(c,n)=>{n=Math.round(n);if(c[0]==='#')return hex2(c,n);const m=c.match(/\d+/g);return `rgb(${m.slice(0,3).map(v=>clamp(+v+n,0,255)).join()})`};   // takes its own answers back in, so shades can be stacked
// a lit slab: bright top and left edges, dark right and bottom
function slab(f,x,y,w,h,c){f(x,y,w,h,c);f(x,y,w,1,tone(c,30));f(x,y+1,1,h-1,tone(c,16));f(x+w-2,y+1,2,h-1,tone(c,-20));f(x,y+h-2,w,2,tone(c,-26))}
function grain(f,x,y,w,h,c,n,sd){for(let k=0;k<n;k++){const a=hh(k,sd,1)*(w-8)|0,b=hh(k,sd,2)*(h-2)|0;f(x+2+a,y+1+b,3+(hh(k,sd,3)*Math.min(12,w/3)|0),1,tone(c,hh(k,sd,4)<.6?-14:12))}}
const OAK='#7d5a39',PINE='#96734a',WALNUT='#5c3f2a',IRON='#37363a',ENAMEL='#b7ad97';
// SIZES: the player is 70 pixels tall and stands 5'11", so one pixel is one inch. Look up the real piece and draw it that size.
// DETAIL: he is made of shapes two to six pixels across. Nothing on the furniture should be busier than that.
const PIECES={
  // 48 wide, stovetop at 31, warming shelf at 55
  Range:()=>inked(50,102,f=>{
    f(29,0,9,50,'#3b3a3e');f(29,0,3,50,'#59585c');f(28,16,11,3,'#4c4b50');
    f(3,47,44,4,'#4a494e');f(3,47,44,1,'#7c7b80');f(5,51,40,19,'#2b2a2d');f(5,51,3,19,'#37363a');f(42,51,3,19,'#37363a');
    f(11,61,12,9,'#66777c');f(11,61,3,9,'#8b9b9f');f(13,58,8,3,'#66777c');f(23,62,3,3,'#66777c');
    slab(f,0,70,50,6,'#4b4a4f');slab(f,2,76,46,20,IRON);
    slab(f,5,79,12,13,'#434146');slab(f,20,79,24,14,'#434146');f(25,88,14,2,'#a08c58');f(8,87,6,2,'#a08c58');
    f(4,96,6,6,'#2c2b2e');f(40,96,6,6,'#2c2b2e');f(38,79,6,4,'#6b4029');f(5,90,5,3,'#6b4029')}),
  // 42 wide, 72 tall, counter at 33
  Cupboard:()=>inked(42,72,f=>{const C='#71583c';
    slab(f,0,0,42,4,tone(C,14));slab(f,2,4,38,35,C);f(5,7,32,29,'#2a1f17');f(5,20,32,2,tone(C,4));
    for(const [x,c] of [[8,ENAMEL],[17,'#84939a'],[27,ENAMEL]]){f(x,12,7,8,c);f(x,12,2,8,tone(c,24))}
    for(const [x,c] of [[8,'#84402f'],[16,'#84402f'],[27,'#50636f']]){f(x,28,6,8,c);f(x,28,2,8,tone(c,22))}
    slab(f,0,39,42,5,PINE);slab(f,1,44,40,25,C);slab(f,3,46,17,7,tone(C,10));slab(f,22,46,17,7,tone(C,10));f(10,49,4,2,'#c2a566');f(29,49,4,2,'#c2a566');
    slab(f,3,55,17,12,tone(C,4));f(16,60,2,2,'#c2a566');f(22,55,17,12,'#1f1711');f(25,61,7,6,'#8a7a5a');
    f(3,69,5,3,tone(C,-24));f(34,69,5,3,tone(C,-24))}),
  // 26 wide, 46 tall
  Icebox:()=>inked(26,46,f=>{const C='#84603a';
    slab(f,0,0,26,4,tone(C,12));slab(f,1,4,24,39,C);slab(f,3,6,20,13,tone(C,10));slab(f,3,21,20,20,tone(C,10));f(6,9,14,7,tone(C,-6));f(6,24,14,14,tone(C,-6));
    for(const y of [11,29])f(18,y,5,3,'#b39a5c');f(3,43,4,3,tone(C,-30));f(19,43,4,3,tone(C,-30))}),
  // 62 wide, top at 30
  Table:()=>inked(62,42,f=>{const C=PINE;
    for(const x of [3,54]){f(x,15,5,27,'#6e5133');f(x,15,2,27,'#8f6c45')}f(8,15,46,6,'#694c30');f(8,15,46,2,'#4a3521');
    f(0,2,62,10,C);f(0,2,62,2,tone(C,18));f(0,7,62,1,tone(C,-22));f(0,12,62,3,tone(C,-28));f(0,12,62,1,tone(C,20));
    f(8,5,10,5,'#aaa08a');f(10,4,6,2,'#aaa08a');f(10,6,6,2,'#8d8470');
    f(31,6,8,3,'#8d7a49');f(33,0,4,6,'#aebab8');f(33,0,2,6,'#d3dcd8')}),
  // 17 wide, seat at 18, back at 38
  Chair:()=>inked(18,38,f=>{const C=OAK;
    f(1,0,3,22,C);f(14,0,3,22,C);f(1,0,1,22,tone(C,24));slab(f,1,1,16,5,tone(C,8));f(6,6,2,14,tone(C,4));f(10,6,2,14,tone(C,4));
    slab(f,0,19,18,5,tone(C,12));f(1,24,3,14,tone(C,-6));f(14,24,3,14,tone(C,-6));f(4,30,10,2,tone(C,-14))}),
  ChairDown:()=>inked(36,18,f=>{const C=OAK;
    f(17,2,18,3,C);f(17,13,18,3,C);f(17,2,18,1,tone(C,24));slab(f,30,1,5,16,tone(C,8));f(18,7,12,2,tone(C,4));slab(f,12,1,6,16,tone(C,12));f(0,3,12,3,tone(C,-8));f(0,13,12,3,tone(C,-8))}),
  WaterStand:()=>inked(18,41,f=>{const C='#6b4e34';
    f(3,3,12,10,'#74838a');f(3,3,3,10,'#9aa9ae');f(2,2,14,2,'#a9b6ba');f(5,4,8,1,'#3c4a50');slab(f,0,13,18,4,tone(C,14));f(1,17,3,24,C);f(14,17,3,24,C);f(1,17,1,24,tone(C,22));f(4,31,10,2,C)}),
  WoodBox:()=>inked(22,20,f=>{const C='#6b4e34';f(2,2,6,8,'#7a5a3c');f(3,3,4,4,'#b0925e');f(9,0,6,9,'#6a4c32');f(10,1,4,4,'#b0925e');f(15,3,5,8,'#7a5a3c');slab(f,0,8,22,12,C);f(0,14,22,1,tone(C,-30))}),
  Basket:()=>inked(20,17,f=>{const C='#8f7143';f(2,1,2,6,'#6d5431');f(16,1,2,6,'#6d5431');f(3,0,14,2,'#a48450');f(1,6,18,11,C);f(0,6,20,3,tone(C,18));f(1,12,18,2,tone(C,-22))}),
  CellarHole:()=>inked(38,38,f=>{slab(f,0,0,38,38,'#6a4b30');f(4,4,30,30,'#0b0807');[['#8a6a44',27],['#6d5236',21],['#4f3b27',15],['#33261a',9]].forEach(([c,y])=>f(4,y,30,4,c))})
};
const pieceCache={};const pieceImg=k=>pieceCache[k]||(pieceCache[k]=PIECES[k]());
// draw a piece standing at (x, y): bottom middle, with a tight shadow under it
function drawPiece(k,wx,wy,open){const s=pieceImg(open&&PIECES[k+'Open']?k+'Open':k),[x,y]=scr(wx,wy),X=Math.round(x-s.w/2),Y=Math.round(y-s.h);
  if(k!=='CellarHole'&&k!=='StairUp'){rect(X+2,y-3,s.w-1,5,'rgba(12,7,4,.5)');rect(X+6,y+2,s.w-6,2,'rgba(12,7,4,.28)')}
  lc.drawImage(s,X,Y,s.w,s.h);if(open&&k==='Cupboard'){rect(X+4,Y+47,17,6,'#1b130d');rect(X+3,Y+52,19,3,'#8a6a48')}}
const ROOM_ART={kitchen:{
  // worn linoleum over pine boards, 8 x 7 tiles
  floor:(w,h)=>mk(w,h,f=>{const B=['#5f4530','#664b34','#594029','#614832'];
    for(let y=0,r=0;y<h;y+=11,r++){let x=-(hh(r,2,1)*60|0);while(x<w){const L=58+(hh(r,x,3)*62|0),c=B[(hh(r,x,4)*4)|0];f(Math.max(0,x),y,Math.min(w,x+L)-Math.max(0,x),11,c);f(Math.max(0,x),y,Math.min(w,x+L)-Math.max(0,x),1,tone(c,14));f(Math.max(0,x),y+10,Math.min(w,x+L)-Math.max(0,x),1,'#32221a');if(x+L<w){f(x+L-1,y,1,11,'#32221a');f(x+L+2,y+3,1,1,'#2a1c15');f(x+L+2,y+7,1,1,'#2a1c15');f(x+L-5,y+3,1,1,'#2a1c15');f(x+L-5,y+7,1,1,'#2a1c15')}
        for(let k=0;k<1;k++)if(hh(k,x+r,5)<.45){const a=x+8+(hh(k,x,6)*(L-26)|0);if(a>0&&a<w-14)f(a,y+3+k*2,6+(hh(k,r,7)*9|0),1,tone(c,-13))}x+=L}}
    const lx=34,ly=36,lw=w-66,lh=h-76,Q=14,torn=(x,y)=>x+y*.8<lx+ly+24||(lx+lw-x)+(ly+lh-y)*.7<34||(x>lx+lw-26&&y>ly+34&&y<ly+62);
    for(let y=ly;y<ly+lh;y+=Q)for(let x=lx;x<lx+lw;x+=Q){const X=(x-lx)/Q|0,Y=(y-ly)/Q|0;if(torn(x+7,y+7))continue;const worn=Math.max(0,1-Math.hypot((x-w*.5)/92,(y-h*.62)/52)),e=X===0||Y===0||x+Q>=lx+lw||y+Q>=ly+lh,c=e?'#4b3a30':(X+Y)%2?tone('#6f5a44',worn*12):tone('#614d3b',worn*16),W2=Math.min(Q,lx+lw-x),H2=Math.min(Q,ly+lh-y);
      f(x,y,W2,H2,c);f(x,y,W2,1,tone(c,7));f(x,y+H2-1,W2,1,tone(c,-9));if(torn(x+7+Q,y+7)||torn(x+7,y+7+Q)||torn(x+7-Q,y+7)){f(x,y+H2,W2,1,'#271a13');f(x+W2-1,y,1,H2,tone(c,20))}}
    for(const [x,y,a] of [[96,62,16],[170,120,20],[70,136,12]]){f(x,y,a,1,'#43332a');f(x+a-2,y+1,a>>1,1,'#43332a');f(x+a,y+2,1,5,'#43332a')}
    // shade gathers along the walls
    for(const [k,al] of [[3,.34],[8,.2],[16,.12]]){f(0,0,w,k,`rgba(18,10,6,${al})`);f(0,0,k,h,`rgba(18,10,6,${al*.8})`);f(w-k,0,k,h,`rgba(18,10,6,${al*.8})`)}
    // a dropped plate, leaves blown in, a page of newspaper
    for(const [x,y,a,b] of [[196,166,6,4],[203,163,4,3],[199,172,3,3],[208,170,5,3],[191,171,3,2]]){f(x-1,y-1,a+2,b+2,'#2a1c15');f(x,y,a,b,'#b3a88f');f(x,y,a,1,'#d6ccb4')}
    f(43,168,20,15,'#2a1c15');f(44,169,18,13,'#a29473');f(44,169,18,1,'#c3b48f');f(46,171,14,2,'#5b4f3b');for(let y=175;y<181;y+=2)for(const x of [46,54])f(x,y,6,1,'#776a50');
    for(const [x,y] of [[236,136],[228,148],[241,156],[219,140],[232,161]]){f(x,y,4,2,'#7d5128');f(x+1,y-1,2,1,'#96652f');f(x+4,y+1,1,1,'#543619')}}),
  // faded paper over painted beadboard; smoke above the range
  wall:(w,h)=>mk(w,h,f=>{const P='#80704f',D='#6f6044',W='#515c62',base=h-7,rail=h-38;
    f(0,0,w,h,P);for(let x=3;x<w;x+=12){f(x,0,4,rail,'#786849')}
    f(0,0,w,4,'#33271d');f(0,4,w,2,'#5c4c35');f(0,6,w,4,'rgba(24,14,8,.28)');
    for(const [cx,cy,r] of [[146,14,40]])for(let y=-r;y<r;y++){const a=Math.sqrt(r*r-y*y)*(1.05);if(cy+y>6&&cy+y<rail)f(cx-a,cy+y,a*2,1,'rgba(30,20,14,.2)')}
    // torn paper with lath behind
    const tear=(x,y,a,b)=>{for(let j=0;j<b;j++){const l=hh(j>>1,x,1)*5|0,r=hh(j>>1,x,2)*6|0;f(x+l-1,y+j,1,1,'#b7a57d');f(x+l,y+j,a-l-r,1,j%7<5?'#6a4e35':'#231812');if(j%7===0)f(x+l,y+j,a-l-r,1,'#846548')}f(x+a-7,y+b-2,8,7,'#a8966e');f(x+a-7,y+b-2,8,1,'#c8b68c');f(x+a-1,y+b,2,6,'#5a4b34')};
    tear(226,22,20,20);
    for(let y=6;y<rail-6;y++){f(188+(hh(y>>2,3,1)*3|0),y,1,1,'#5a4b34')}
    f(0,rail,w,h-rail,W);for(let x=0;x<w;x+=12)f(x,rail+4,1,h-rail,'#414b50');
    f(0,rail-2,w,5,'#697780');f(0,rail-2,w,1,'#8797a0');f(0,rail+3,w,1,'#333b40');
    for(const [x,y,a,b] of [[4,20,9,6],[92,12,8,10],[184,18,9,7]]){f(x,rail+y,a,b,'#7a5b3d');f(x,rail+y,a,1,'#3c454a');f(x+1,rail+y+1,a-2,1,'#94724e')}
    f(0,base,w,7,'#4a3626');f(0,base,w,1,'#78593c');f(0,h-1,w,1,'#1d130e');
    // pans on nails
    const pan=(x,y,r,c)=>{f(x-1,y-13,3,14,INK);f(x,y-13,1,14,'#6c6b70');for(let j=-r-1;j<=r+1;j++){const a=Math.round(Math.sqrt(Math.max(0,(r+1)*(r+1)-j*j)));f(x-a,y+r+j,a*2+1,1,INK)}for(let j=-r;j<=r;j++){const a=Math.round(Math.sqrt(r*r-j*j));f(x-a,y+r+j,a*2+1,1,j<-r*.3?tone(c,16):c)}f(x-r+2,y+r-2,2,3,tone(c,44));f(x-r*.5,y+r*.6,r,1,tone(c,-14))};
    pan(104,26,6,'#4a484d');pan(178,25,5,'#8a5a38')})
}};
// pictures are kept while they are being used; the ones not looked at for longest are dropped and painted again if you come back
function picStore(max){const m=new Map();return(k,make)=>{let c=m.get(k);if(c)m.delete(k);else{c=make();while(m.size>=max)m.delete(m.keys().next().value)}m.set(k,c);return c}}
const roomPic=picStore(110);
const artOf=(b,x,y)=>b&&b.art&&b.art[letterAt(b,x,y)]||null;
// floor picture for the ground painter: called once per painted square
function paintRoomFloors(g,cx0,cy0,cw,ch){for(const H of HOUSES)for(const R0 of H.art){const x=R0.x*TS,y=R0.y*TS,w=R0.w*TS,h=R0.h*TS;if(x+w<=cx0||y+h<=cy0||x>=cx0+cw||y>=cy0+ch)continue;const k=R0.art+'f'+w+'x'+h;const im=roomPic(k,()=>ROOM_ART[R0.art].floor(w,h));g.drawImage(im,x-cx0,y-cy0,w,h)}}
const roomsIn=new Map();for(const H of HOUSES)for(const R0 of H.art){const i=H.at[R0.f][2];if(!roomsIn.has(i))roomsIn.set(i,[]);roomsIn.get(i).push(R0)}   // building number to its drawn rooms
function roomWall(b,x,y,px,py){for(const R0 of roomsIn.get(bIdx[idx(x,y)])||[])if(y===R0.y-1&&x>=R0.x&&x<R0.x+R0.w){const w=R0.w*TS,k=R0.art+'w'+w,im=roomPic(k,()=>ROOM_ART[R0.art].wall(w,104)),s=im.width/w;lc.drawImage(im,(x-R0.x)*32*s,0,32*s,104*s,px,py-72,32,104);return true}return false}
// a proper doorway in the back wall of such a room
function roomDoor(x,y,px,py,open){roomDoor0(x,y,px,py,open);drawBar(x,y,px,py,'face')}
function roomDoor0(x,y,px,py,open){if(STEEL.has(idx(x,y))){vaultDoor(px,py,open);return}const T='#7d6a4c',O=py-48;rect(px-2,O-6,36,86,INK);rect(px-1,O-5,34,85,T);rect(px-1,O-5,2,85,tone(T,18));rect(px-4,O-10,40,6,INK);rect(px-3,O-9,38,4,tone(T,12));rect(px-3,O-9,38,1,tone(T,36));
  rect(px+3,O-1,26,81,INK);if(open){rect(px+4,O,24,80,'#120c09');rect(px+4,py+16,24,16,'#3d2b1e');rect(px+4,py+24,24,1,'#241812');rect(px+4,O,6,80,'#6b4c30');rect(px+4,O,2,80,'#8f6a44');rect(px+7,py-10,2,3,'#c2a566')}
  else{rect(px+4,O,24,80,'#6b4c30');rect(px+4,O,1,80,'#8f6a44');rect(px+27,O,1,80,'#42301f');for(const [yy,h] of [[5,32],[43,30]]){rect(px+8,O+yy,16,h,'#5d4129');rect(px+8,O+yy,16,1,'#3a281a');rect(px+8,O+yy+h-1,16,1,'#8f6a44')}rect(px+24,py-10,3,3,'#d2be84')}}
// a window in a side wall, seen from above: bright glass, pale frame, and a sill that sticks out into the room. T is the wall top at tile y
function sideWindow(x,y,px,T){for(const R0 of roomsIn.get(bIdx[idx(x,y)])||[])for(const E of [0,1]){const V=E?R0.winE:R0.winW;if(!V||x!==(E?R0.x+R0.w:R0.x-1)||!V.some(w=>Math.floor(R0.y+w+.3)===y))continue;const D=daylight(),Y=T-14,mixc=(a,b)=>`rgb(${a.map((v,i)=>v+(b[i]-v)*D|0).join()})`,G=mixc([44,58,78],[176,190,176]),G2=mixc([60,78,102],[214,220,196]);
    const F='#9c8862',L='#c4ae82',S2='#6d5b3e',sx=E?px-4:px+32;if(R0.tall){rect(E?px-5:px-2,Y-16,39,20,INK);rect(px-1,Y-15,33,20,F);rect(px-1,Y-15,33,1,L);rect(px+2,Y-11,27,17,INK);rect(px+3,Y-10,11,13,G);rect(px+17,Y-10,11,13,G);for(let k=0;k<5;k++){rect(px+10-k,Y-8+k,3,1,G2);rect(px+24-k,Y-8+k,3,1,G2)}rect(sx,Y-15,4,19,L);rect(sx,Y-15,1,19,S2);rect(sx+3,Y-15,1,19,S2)}rect(E?px-5:px-2,Y+(R0.tall?6:2),39,R0.tall?39:43,INK);rect(px-1,Y+3,33,41,F);rect(px-1,Y+3,33,1,L);
    rect(px+2,Y+7,27,33,INK);for(const [gx,gy] of [[3,8],[17,8],[3,25],[17,25]]){rect(px+gx,Y+gy,11,14,G);for(let k=0;k<6;k++)rect(px+gx+7-k,Y+gy+2+k,3,1,G2)}rect(px+14,Y+7,3,33,F);rect(px+14,Y+7,1,33,L);rect(px+3,Y+22,25,3,F);rect(px+3,Y+22,25,1,L);
    const wr=R0.made&&R0.made.wear||0;if(wr)wornWindow(px+3,Y+8,x*31+y,wr,G,D);sideHole(idx(x,y),px,Y);
    rect(sx,Y+3,4,41,L);rect(sx,Y+3,1,41,S2);rect(sx+3,Y+3,1,41,S2)}}
// a side door standing open: seen face on, full height, like any other door in the house
// drawn hinged on its left edge, knob on the right; mirrored when the wall is on its right
const doorLeafImg=()=>pieceCache.leaf||(pieceCache.leaf=inked(27,78,f=>{const W0='#6f5033';f(0,0,27,78,W0);f(0,0,27,1,tone(W0,34));f(0,0,2,78,tone(W0,24));f(24,1,3,77,'#4a3421');f(24,1,1,77,tone(W0,-10));
  for(const [x,y,w,h] of [[5,6,7,28],[14,6,7,28],[5,41,7,30],[14,41,7,30]]){f(x,y,w,h,'#5e422a');f(x,y,w,1,'#3b2819');f(x,y,1,h,'#3b2819');f(x,y+h-1,w,1,'#8a6643')}
  f(2,70,22,5,tone(W0,-12));f(2,75,22,3,'#4a3421');f(20,36,3,4,'#3b2819');f(20,36,2,3,'#d2be84')}));
// a doorway in a side wall: a frame across the wall at each end and a worn sill between. The door opens into the room, never into the hall
const T_FLOOR=T.FLOOR;
function sideDoor(x,y,px,py,open){sideDoor0(x,y,px,py,open);drawBar(x,y,px,py,'side')}
function sideDoor0(x,y,px,py,open){const F='#8d7852',HI='#b39d74',LO='#5e4d34',W0='#6f5033',b=bIdx[idx(x,y)],B=buildings[b],fl=q=>tAt(q,y)===T_FLOOR&&bIdx[idx(q,y)]===b,hall=q=>{const m=roomAt(B,q,y);return m&&m.name==='Hall'};
  const r=fl(x+1)&&(!fl(x-1)||hall(x-1))?1:-1;
  if(open){rect(px-1,py-8,34,30,'#6b4f35');for(const k of [-1,6,13])rect(px-1,py+k,34,1,'#46321f');rect(px-1,py-8,34,4,'rgba(16,9,5,.45)');rect(px+12,py-4,9,24,'rgba(190,150,100,.10)')}
  else{const D='#855f3b';rect(px+2,py-10,28,34,INK);rect(px+3,py-10,26,33,D);rect(px+3,py-10,2,33,tone(D,32));rect(px+27,py-10,2,33,tone(D,-32));for(const [k,l] of [[-5,11],[8,5]])rect(px+8,py+k,16,l,tone(D,-16)),rect(px+8,py+k,16,1,'#4a3421');rect(px+24,py+9,3,3,INK);rect(px+24,py+9,2,2,'#d2be84')}
  const post=Y=>{rect(px-2,Y-1,36,8,INK);rect(px-1,Y,34,6,F);rect(px-1,Y,34,2,HI);rect(px-1,Y+5,34,1,LO)};post(py-14);
  if(open){const s=doorLeafImg(),X=r>0?px+31:px-28,Y=py-3-s.h,hid=e=>{const [ax,ay]=scr(e.x,e.y);return ax>X-14&&ax<X+42&&ay<py-3&&ay>Y-4},behind=!P.dead&&hid(P)||Z.some(z=>z._live&&hid(z));   // never hides you, or a zombie you have a clear line to
    rect(X+2,py-5,28,5,'rgba(12,7,4,.45)');lc.save();if(behind)lc.globalAlpha=.45;if(r>0)lc.drawImage(s,X,Y,s.w,s.h);else{lc.translate(X+s.w,Y);lc.scale(-1,1);lc.drawImage(s,0,0,s.w,s.h)}lc.restore()}
  post(py+14)}
// 0 to 1, easing: how much of the finer look is on. The shader lowers its grain and palette there
let fineK=0;const fineLook=()=>fineK+=(inRoomArt()-fineK)*.07;
const inRoomArt=()=>{const i=bIdx[idx(P.x/TS|0,P.y/TS|0)];return !P.dead&&i>=0&&buildings[i].art?1:0};
// daylight through the side windows: slanting patches on the floor. cut(poly, alpha) opens the darkness, glow(poly, alpha) warms it
let SUN_C='190,140,72';   // cold when it is lightning coming through
function roomDaylight(DL,part){if(DL<.08||!inRoomArt())return;for(const R0 of roomsIn.get(bIdx[idx(P.x/TS|0,P.y/TS|0)])||[]){if(P.lvl||roomShut(R0.x,R0.y))continue;const [x0,y0]=scr(R0.x*TS,R0.y*TS),w=R0.w*TS,h=R0.h*TS,g=part?lc:lx,shown=h-((P.y/TS|0)>=R0.y+R0.h?104:0);   // a tall wall between you and the room covers the bottom of it
    g.save();g.beginPath();g.rect(x0,y0-104,w,shown+104);g.clip();
    if(!part){g.fillStyle=`rgba(0,0,0,${.5*DL})`;g.fillRect(x0,y0-104,w,h+104)}
    if(R0.east!=null&&doorOpen[idx(R0.x+R0.w,R0.y+R0.east)]){const t=y0+R0.east*TS,e=x0+w;g.fillStyle=part?`rgba(${SUN_C},${.16*DL})`:`rgba(0,0,0,${.6*DL})`;g.beginPath();[[e,t],[e,t+26],[e-62,t+50],[e-62,t+20]].forEach(([X,Y],i)=>i?g.lineTo(Math.round(X),Math.round(Y)):g.moveTo(Math.round(X),Math.round(Y)));g.closePath();g.fill()}
    for(const [V,E] of [[R0.winW,0],[R0.winE,1]])for(const wy of V||[])for(let q=0;q<2;q++)for(let r=0;r<2;r++){const a=14+q*35,b=a+32,t=y0+wy*TS+4+r*15,s=.42,pt=(d,y)=>[E?x0+w-d:x0+d,y+d*s];g.fillStyle=part?`rgba(${SUN_C},${.2*DL})`:`rgba(0,0,0,${.75*DL})`;g.beginPath();[pt(a,t),pt(b,t),pt(b,t+13),pt(a,t+13)].forEach(([X,Y],i)=>i?g.lineTo(Math.round(X),Math.round(Y)):g.moveTo(Math.round(X),Math.round(Y)));g.closePath();g.fill()}
    g.restore()}}
