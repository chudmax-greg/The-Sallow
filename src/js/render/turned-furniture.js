// ---------- the same furniture seen from behind or from the side ----------
// <Name>Back faces north, away from you. <Name>East and <Name>West face that way.
const mirrored=k=>{const s=pieceImg(k),c=mk(s.width,s.height,(f,g)=>{g.translate(s.width,0);g.scale(-1,1);g.drawImage(s,0,0)});c.w=s.w;c.h=s.h;return c};
Object.assign(PIECES,{
  CouchBack:()=>inked(68,33,f=>{const C='#4e5a60';f(8,0,52,5,tone(C,10));slab(f,0,5,68,23,C);f(0,5,68,3,tone(C,18));f(1,14,66,1,tone(C,-14));for(const x of [22,45])f(x,9,1,18,tone(C,-20));f(0,25,68,3,tone(C,-22));f(3,28,5,5,'#3a281b');f(60,28,5,5,'#3a281b');f(50,2,12,7,'#6b3a2f');f(50,2,12,2,'#87503f')}),
  SetteeBack:()=>inked(56,36,f=>{const C='#6b3f36',W='#5a3c28';f(4,0,48,4,W);f(4,0,48,1,tone(W,30));f(20,0,16,2,tone(W,16));f(2,4,52,22,tone(C,-8));f(4,6,48,18,tone(C,-18));f(4,6,48,1,tone(C,-40));f(27,6,2,18,W);f(0,8,3,24,W);f(53,8,3,24,W);f(2,25,52,5,W);f(2,25,52,1,tone(W,24));f(2,30,4,6,W);f(50,30,4,6,W)}),
  BookcaseBack:()=>inked(34,62,f=>{const C='#5f4330';slab(f,0,0,34,4,tone(C,14));slab(f,1,4,32,55,tone(C,-8));for(const x of [9,17,25])f(x,6,1,51,tone(C,-32));f(3,22,28,2,tone(C,8));f(3,42,28,2,tone(C,8));f(1,59,4,3,tone(C,-30));f(29,59,4,3,tone(C,-30))}),
  WardrobeBack:()=>inked(42,74,f=>{const C='#694529';slab(f,0,0,42,6,tone(C,16));slab(f,1,6,40,62,tone(C,-10));for(const x of [9,17,25,33])f(x,8,1,58,tone(C,-34));f(3,26,36,3,tone(C,6));f(3,50,36,3,tone(C,6));f(1,68,5,6,tone(C,-26));f(36,68,5,6,tone(C,-26))}),
  BureauBack:()=>inked(38,64,f=>{const C='#74502f';f(6,0,26,26,tone(C,-10));f(9,3,20,20,tone(C,-22));f(18,3,1,20,tone(C,-40));slab(f,0,26,38,4,tone(C,16));slab(f,1,30,36,30,tone(C,-10));for(const x of [10,19,28])f(x,32,1,26,tone(C,-34));f(1,60,4,4,tone(C,-26));f(33,60,4,4,tone(C,-26))}),
  // drawers to the east, mirror against the wall
  BureauEast:()=>inked(20,72,f=>{const C='#74502f';f(0,0,4,38,tone(C,-6));f(0,0,4,1,tone(C,26));f(4,3,1,30,'#8b9da0');slab(f,1,18,18,22,tone(C,16));f(4,20,1,18,tone(C,-8));slab(f,1,40,17,28,C);f(4,43,11,21,tone(C,-12));f(4,43,11,1,tone(C,-36));for(const y of [44,52,60])f(18,y,2,3,'#b99a5a');f(1,68,4,4,tone(C,-26));f(14,68,4,4,tone(C,-26))}),
  BureauWest:()=>mirrored('BureauEast'),
  WritingDeskBack:()=>inked(42,38,f=>{const C='#6b4a31';slab(f,0,8,42,6,tone(C,12));f(6,3,11,6,'#a89a76');f(8,5,6,1,'#6d6048');f(30,1,4,8,'#2f3d42');f(30,1,1,8,'#5b6e74');slab(f,1,14,40,22,C);f(4,17,34,16,tone(C,-10));f(4,17,34,1,tone(C,-34));f(20,17,2,16,tone(C,4));f(2,36,4,2,tone(C,-24));f(36,36,4,2,tone(C,-24))}),
  // hinges and no lock
  SteamerTrunkBack:()=>inked(36,22,f=>{const C='#5b4a35';slab(f,0,0,36,8,tone(C,10));slab(f,0,8,36,14,tone(C,-6));for(const x of [5,28]){f(x,0,3,22,'#7d5a39');f(x,0,1,22,'#a37c51')}f(0,7,36,1,INK);for(const x of [11,21]){f(x,5,4,6,'#8a7850');f(x,5,4,1,'#b3a070')}f(12,14,13,5,'#8d7f60');f(13,16,9,1,'#5a4e39')}),
  SteamerTrunkBackOpen:()=>inked(36,30,f=>{const C='#5b4a35';f(1,0,34,17,tone(C,6));f(1,0,34,1,tone(C,30));f(3,3,30,11,tone(C,-8));slab(f,0,16,36,14,tone(C,-6));for(const x of [5,28]){f(x,0,3,30,'#7d5a39');f(x,0,1,30,'#a37c51')}f(0,16,36,1,INK);f(12,21,13,5,'#8d7f60')}),
  // seat beyond, back toward you
  ChairBack:()=>inked(18,38,f=>{const C=OAK;slab(f,0,17,18,5,tone(C,12));f(4,24,2,10,tone(C,-30));f(12,24,2,10,tone(C,-30));f(1,0,3,38,C);f(14,0,3,38,C);f(1,0,1,38,tone(C,24));slab(f,1,1,16,5,tone(C,2));f(6,6,2,14,tone(C,-4));f(10,6,2,14,tone(C,-4));f(1,20,16,3,tone(C,-8));f(4,30,10,2,tone(C,-14))}),
  ChairEast:()=>inked(18,38,f=>{const C=OAK;f(1,0,3,38,C);f(1,0,1,38,tone(C,24));f(0,1,5,3,tone(C,10));slab(f,1,18,17,6,tone(C,12));f(14,24,3,14,tone(C,-6));f(4,26,2,10,tone(C,-26));f(11,24,2,11,tone(C,-26));f(4,31,10,2,tone(C,-14))}),
  ChairWest:()=>mirrored('ChairEast'),
  ArmchairEast:()=>inked(30,38,f=>{const C='#5d5140';slab(f,0,0,9,31,tone(C,-4));f(0,0,9,2,tone(C,22));f(9,12,17,5,tone(C,14));slab(f,7,15,20,7,tone(C,8));slab(f,6,22,20,11,tone(C,-6));f(25,17,4,14,tone(C,14));f(27,18,2,12,tone(C,-4));f(2,33,4,5,'#4a3222');f(23,33,4,5,'#4a3222');f(9,4,2,9,tone(C,10))}),
  ArmchairWest:()=>mirrored('ArmchairEast'),
  RockerEast:()=>inked(30,42,f=>{const C=OAK;for(let y=0;y<26;y++){const x=3+(y*.16|0);f(x,y,3,1,C);f(x,y,1,1,tone(C,24))}f(2,0,5,4,tone(C,10));f(7,15,16,3,tone(C,14));f(20,17,2,7,C);slab(f,6,23,18,5,tone(C,10));f(8,28,3,9,C);f(20,28,3,9,C);f(3,37,24,3,tone(C,-10));f(0,35,4,3,tone(C,-10));f(26,35,4,3,tone(C,-10))}),
  RockerWest:()=>mirrored('RockerEast')
});
