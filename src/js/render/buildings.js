// ---------- walls and roofs: full resolution, cached per tile and per building ----------
const wallCache=new Map(),roofCache=new Map(),WEX=40;
function wallBand(f,b,t,interior){const Y=32,H=WEX;
  if(t===T.PAL){f(0,Y,32,H,'#2e2014');for(let k=0;k<32;k+=6){f(k,Y,6,H,'#4a331e');f(k+1,Y,2,H,'#6a4a2c');f(k+3,Y,2,H,'#58402a');f(k+5,Y,1,H,'#2a1c10')}return}
  if(interior){const P0=b.kind==='BARN'||b.mat===6?'#4a3a2a':b.paper,PD=hex2(P0,-12);f(0,Y,32,H,P0);for(let k=2;k<32;k+=8)f(k,Y,2,H,PD);f(0,Y,32,2,'#2a2420');f(0,Y+2,32,3,hex2(P0,-18));return}
  const m=b.mat||0;
  if(m===0){f(0,Y,32,H,'#2e1d18');for(let r=0;r<H/4;r++){const yy=Y+r*4,off=(r%2)*4;for(let bx=-off;bx<32;bx+=8){const bc=fpick(['#5e3b30','#6a4236','#523229','#5a3a2c','#64402f']);f(bx,yy,7,3,bc);f(bx,yy,7,1,hex2(bc,12))}}}
  else if(m===3){f(0,Y,32,H,'#4a4234');for(let r=0;r<H/9+1;r++){const yy=Y+r*9,off=(r%2)*8;for(let bx=-off;bx<32;bx+=16){const bc=fpick(['#9a8a6a','#8e7e60','#a49474','#8a7a5c']);f(bx,yy,15,8,bc);f(bx,yy,15,1,hex2(bc,14));f(bx,yy+7,15,1,hex2(bc,-20))}}}
  else if(m===4){f(0,Y,32,H,'#3a1610');for(let bx=0;bx<32;bx+=5){const bc=fpick(['#6a2a1e','#5e261a','#72301f']);f(bx,Y,4,H,bc);f(bx,Y,1,H,hex2(bc,10));f(bx+4,Y,1,H,'#2a100a')}}
  else if(m===6){f(0,Y,32,H,'#3a2e20');for(let r=0;r<H/8;r++){const yy=Y+r*8,off=(r%2)*6;for(let bx=-off;bx<32;bx+=12)f(bx,yy,11,7,fpick(['#4a3a28','#52402c','#443624']))}}
  else{const base=m===5?'#aaa292':m===1?'#57432f':b.paint;for(let yy=Y;yy<Y+H;yy+=6){const bc=hex2(base,R(-6,6));f(0,yy,32,6,bc);f(0,yy,32,1,hex2(base,12));f(0,yy+5,32,1,m===5?'#5a5448':'#2a2018')}}
  f(0,Y,32,3,'rgba(10,8,6,.45)')}
function mk2(w,h,fn){const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');g.scale(2,2);fn((x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh)},g);c.lw=w;c.lh=h;return c}
const STRUCT_SPR={
  silo:mk2(58,132,f=>{f(3,18,52,112,'#0e0b09');const cols=['#5a564c','#6a665a','#7e786a','#8e8878','#9a9484','#8e8878','#7e786a','#6a665a','#5a564c'];for(let i=0;i<9;i++)f(4+i*5.6,20,5.6,108,cols[i]);for(let yy=26;yy<126;yy+=9)f(4,yy,50,1,'#4a463e');
    for(let k=0;k<8;k++)f(R(6,48),R(30,120),R(2,5),R(4,12),'rgba(70,40,20,.35)');f(44,22,2,104,'#3a3632');for(let yy=26;yy<126;yy+=5)f(42,yy,6,1,'#3a3632');
    for(let k=0;k<10;k++){const ww=52-k*5;f(29-ww/2,19-k*1.8,ww,2,k%2?'#6a6c6e':'#5a5c5e')}f(27,1,4,3,'#4a4c4e');f(4,126,50,4,'#3a3632')}),
  hay:mk2(36,28,f=>{const rows=[[4,32],[6,28],[8,24],[11,18],[14,12]];rows.forEach(([x0,ww],i)=>{f(x0-1,24-i*5-1,ww+2,7,'#0e0b09');f(x0,24-i*5,ww,6,i%2?'#a08a4a':'#94804a')});for(let k=0;k<40;k++)f(R(5,30),R(4,26),R(2,4),1,fpick(['#c8b070','#7a6a3a','#b09a5a']));f(3,26,30,2,'rgba(0,0,0,.35)')}),
  tank:mk2(60,22,f=>{f(2,4,56,16,'#0e0b09');f(3,5,54,14,'#5a5c5e');f(3,5,54,2,'#7a7c7e');f(6,7,48,6,'#1e2a2e');f(10,8,14,1,'#3a4a52');for(let xx=3;xx<57;xx+=6)f(xx,13,1,6,'#3a3c3e');f(3,17,54,2,'#3a3c3e')}),
  outhouse:mk2(28,50,f=>{f(2,8,24,42,'#0e0b09');f(3,10,22,40,'#5a4632');for(let xx=3;xx<25;xx+=4)f(xx,10,1,40,'#3a2c20');f(1,4,26,8,'#0e0b09');f(2,5,24,6,'#3e3a36');f(2,5,24,1,'#5a5650');f(7,18,14,30,'#4a3826');f(7,18,14,1,'#6a5440');f(12,21,4,4,'#0e0b09');f(13,20,2,1,'#0e0b09');f(18,32,2,3,'#a08050')}),
  tower:mk2(100,196,f=>{for(const lx of [16,40,60,84]){f(lx-2,90,5,104,'#0e0b09');f(lx-1,90,3,104,'#4a3a2a')}for(let yy=104;yy<190;yy+=28){f(16,yy,70,2,'#3a2c20');for(let k=0;k<26;k++){f(16+k*2.7,yy+k,2,1,'#3a2c20');f(84-k*2.7,yy+k,2,1,'#3a2c20')}}
    f(6,40,88,54,'#0e0b09');for(let xx=7;xx<93;xx+=4){const tn=fpick(['#6a5a48','#5e5040','#726250']);f(xx,41,4,52,tn);f(xx,41,1,52,hex2(tn,10))}for(const yy of [48,64,80,90])f(7,yy,86,2,'#2a2a2c');
    for(let k=0;k<18;k++){const ww=88-k*5;f(50-ww/2,40-k*2.2,ww,3,k%2?'#3a3632':'#46423e')}f(48,0,4,4,'#8a8a86');f(70,58,3,40,'#2a2a2c');for(let k=0;k<6;k++)f(R(10,88),R(44,90),R(2,4),R(4,10),'rgba(40,24,14,.4)')}),
  elevator:mk2(132,236,f=>{f(4,60,124,176,'#0e0b09');for(let xx=5;xx<127;xx+=4){const tn=fpick(['#7a7c7e','#6e7072','#828486']);f(xx,62,4,172,tn);f(xx,62,1,172,hex2(tn,12))}for(let yy=70;yy<234;yy+=20)f(5,yy,122,1,'#4a4c4e');
    f(30,6,72,58,'#0e0b09');for(let xx=31;xx<101;xx+=4)f(xx,8,4,56,fpick(['#6a6c6e','#727476']));f(28,2,76,8,'#3a3632');f(28,2,76,1,'#5a5650');
    for(const [wx,wy] of [[44,24],[80,24],[20,100],[100,100],[20,160],[100,160]]){f(wx,wy,10,12,'#0e1014');f(wx+5,wy,1,12,'#3a3a3c')}f(56,190,20,44,'#2a2a2c');f(56,190,20,2,'#5a5a5c');
    f(110,70,3,120,'#4a4c4e');for(let k=0;k<12;k++)f(R(8,120),R(66,230),R(3,8),R(8,24),'rgba(110,60,30,.35)');
    const L=[[0,0,1,5],[0,0,4,1],[0,4,4,1],[6,0,1,5],[6,0,4,1],[6,4,4,1],[9,0,1,5],[12,2,3,1],[17,0,1,5],[17,0,4,1],[17,4,4,1],[23,0,1,5],[23,0,4,1],[23,4,4,1],[26,0,1,5],[29,0,1,3],[29,0,3,1]];for(const [lx,ly,lw,lh] of L)f(38+lx*1.8,120+ly*1.8,lw*1.8,lh*1.8,'rgba(220,210,190,.35)')}),
  hill:mk2(124,54,f=>{const rows=[[6,112],[12,100],[22,84],[34,64],[48,44]];rows.forEach(([y,w],i)=>f(62-w/2,y,w,10,i%2?'#454132':'#3b382a'));for(let k=0;k<16;k++)f(R(8,116),R(14,50),R(2,7),R(1,3),'#6e6750');f(20,30,11,11,'#4a4842');f(84,24,14,10,'#43413a');f(56,10,10,8,'#514e44');f(0,50,124,4,'rgba(0,0,0,.35)')}),
  ridge:mk2(150,62,f=>{for(let k=0;k<12;k++){const x=k*12,y=34+((k*37)%14);f(x,y,14,28,'#3e3a30');f(x,y,14,2,'#575243');f(x+2,y+6,4,16,'#332f28')}for(let k=0;k<20;k++)f(R(4,146),R(8,40),R(2,6),R(1,3),'#6a6350');f(0,58,150,4,'rgba(0,0,0,.35)')}),
  well:mk2(52,76,f=>{const O='#0e0b09';f(1,71,50,5,'rgba(0,0,0,.3)');
    // two posts, a windlass with its crank, the rope and the bucket
    for(const px of [6,41]){f(px-1,18,7,38,O);f(px,18,5,37,'#5a4630');f(px,18,1,37,'#75603f')}f(10,28,32,6,O);f(11,29,30,4,'#6a5236');f(11,29,30,1,'#8a6e48');f(46,28,4,2,O);f(48,28,2,8,O);
    for(let x=21;x<29;x+=2)f(x,28,1,6,'#a08a5e');f(25,34,1,11,'#a08a5e');f(20,43,11,11,O);f(21,45,9,8,'#6b5334');f(21,45,2,8,'#86693f');f(21,48,9,1,'#3a3630');
    // stone ring
    f(3,50,46,5,O);f(5,51,42,4,'#1a1612');f(1,54,50,20,O);f(2,54,48,19,'#4c473d');for(let r=0;r<3;r++)for(let x=-(r%2)*5;x<48;x+=10){const a=Math.max(0,x),b=Math.min(48,x+9);if(b-a>1){const c=['#7b7565','#6d6758','#857e6c','#747a62'][(x+r*7+20)%4];f(2+a,55+r*6,b-a,5,c);f(2+a,55+r*6,b-a,1,hex2(c,16))}}
    f(2,53,48,2,'#8f8875');
    // shingled roof
    for(let k=0;k<4;k++){const y=2+k*5,w=36+k*5;f(26-w/2-1,y,w+2,6,O);f(26-w/2,y+(k?0:1),w,k?5:4,k%2?'#5a4a36':'#64533c');for(let x=3+k*2%5;x<w;x+=6)f(26-w/2+x,y+1,1,4,'#3e3226')}f(8,2,36,1,'#7d6a4c');f(14,9,5,2,'#4a5a34');f(33,14,6,2,'#4a5a34')}),
  bridge:mk2(116,44,f=>{f(0,26,116,16,'#1a1a14');for(let k=0;k<30;k++)f(R(0,112),R(30,40),R(2,5),1,'#33301f');f(4,20,108,8,'#6a5236');for(let xx=6;xx<110;xx+=8)f(xx,20,7,8,'#7a5e3c');for(const px of [6,50,94]){f(px,12,4,28,'#3a2c1c');f(px-2,10,8,3,'#4e3a26')}f(4,28,108,2,'#a07a48');f(0,42,116,3,'rgba(0,0,0,.3)')}),
  chapel:mk2(84,124,f=>{f(4,34,76,88,'#0e0b09');f(6,36,72,84,'#6a665a');for(let yy=38;yy<118;yy+=6)f(6,yy,72,5,'#5e5a4e');for(let k=0;k<10;k++)f(R(8,74),R(40,116),R(4,9),R(6,16),'#2a2822');
    for(let k=0;k<6;k++){const w=70-k*8;f(42-w/2,34-k*6,w,7,k%2?'#4e4a40':'#5a564a')}f(38,0,8,40,'#3a3630');f(34,18,16,4,'#4a463c');f(6,90,20,32,'#3a2c1c');f(6,90,20,2,'#5a4630');f(58,60,16,22,'#2a2620');f(0,120,84,4,'rgba(0,0,0,.3)')}),
  gate:mk2(88,64,f=>{for(const px of [8,72]){f(px,16,6,46,'#4a3a2a');f(px,16,2,46,'#6a5238');f(px-3,12,12,4,'#3a2c1e')}f(10,14,68,4,'#3a2c1e');f(14,22,60,6,'#6a5236');f(16,24,56,2,'#8a6a44');for(let xx=18;xx<72;xx+=6)f(xx,28,3,10,'#7a5e3c');f(24,38,40,4,'#5a4630');f(0,60,88,4,'rgba(0,0,0,.3)')}),
  cage:mk2(62,72,f=>{f(0,64,62,6,'rgba(0,0,0,.35)');f(4,4,54,5,'#2a2420');f(4,9,3,56,'#2a2420');f(55,9,3,56,'#2a2420');f(4,60,54,5,'#2a2420');
    for(let x=8;x<56;x+=6){f(x,10,2,52,'#4a4640');f(x,10,1,52,'#6a665e')}f(4,20,54,2,'#3a342c');f(4,46,54,2,'#3a342c');for(let x=8;x<56;x+=6)f(x,10,2,52,'#4a4640');
    f(26,2,10,4,'#3a3028');f(28,0,6,3,'#2a2420')}),
  gallows:mk2(104,150,f=>{f(2,140,100,6,'rgba(0,0,0,.35)');f(10,34,8,108,'#3a2c1c');f(12,36,4,106,'#5a4630');f(84,34,8,108,'#3a2c1c');f(86,36,4,106,'#5a4630');
    f(6,26,92,9,'#3a2c1c');f(8,28,88,5,'#5a4630');f(8,28,88,1,'#7a6240');f(48,35,3,40,'#8a7a58');f(44,72,11,4,'#8a7a58');f(40,74,8,9,'#8a7a58');
    f(10,96,84,8,'#4a3a26');f(10,96,84,2,'#6a5236');for(let x=12;x<94;x+=10)f(x,104,3,38,'#3a2c1c')})};
const STRUCT_K={silo:1.7,hay:1.6,tank:1.5,outhouse:1.7,tower:1.6,elevator:1.8};
// ---- Warwick pieces: watchtowers, statue, derrick crane, crate stacks, grave markers
function watchSpr(st){return mk2(40,112,f=>{const post=(x,y0,y1,c='#5a4430')=>{f(x-1,y0,4,y1-y0,'#0e0b09');f(x,y0,2,y1-y0,c);f(x,y0,1,y1-y0,hex2(c,16))};
  f(4,108,32,4,'rgba(0,0,0,.35)');
  if(st===2){post(26,70,110,'#4a3a2a');post(13,96,110,'#4a3a2a');post(6,74,110);post(33,88,110);
    for(const [px,py] of [[6,74],[33,88],[26,70],[13,96]])for(let j=0;j<4;j++)f(px-1+j,py-R(1,4),1,R(2,4),j%2?'#a8865a':'#8a6a44');
    for(let k=0;k<14;k++)f(11+k,60+Math.round(k*1.2),3,2,'#3a2c20');
    for(let k=0;k<32;k++){const xx=3+k,yy=80+Math.round(k*.5);f(xx,yy,1,7,'#0e0b09');f(xx,yy+1,1,5,k%3?'#5a4632':'#4e3c2a')}
    for(let k=0;k<10;k++)f(R(0,32),R(98,108),R(5,10),2,fpick(['#5a4632','#4e3c2a','#3a3632','#46403a']));for(let k=0;k<6;k++)f(R(2,34),R(100,108),2,2,'#2a2420');return}
  post(9,54,108,'#3e3022');post(31,54,108,'#3e3022');post(5,54,110);post(35,54,110);
  for(let k=0;k<=24;k++){const t=k/24,a=6+Math.round(t*28),b=34-Math.round(t*28);f(a,58+Math.round(t*22),2,2,'#3a2c20');f(b,58+Math.round(t*22),2,2,'#3a2c20');f(a,82+Math.round(t*24),2,2,'#3a2c20');f(b,82+Math.round(t*24),2,2,'#3a2c20')}
  f(5,80,31,3,'#0e0b09');f(5,81,31,1,'#5a4430');
  f(16,54,2,56,'#0e0b09');f(23,54,2,56,'#0e0b09');f(16,54,1,56,'#76603e');f(23,54,1,56,'#76603e');for(let yy=58;yy<110;yy+=6)f(17,yy,6,1,'#86704e');
  f(0,50,40,6,'#0e0b09');f(1,51,38,4,'#5e4830');f(1,51,38,1,'#7a6040');
  f(1,31,38,20,'#0e0b09');for(let xx=2;xx<38;xx+=3){const tn=fpick(['#5a4632','#4e3c2a','#624c36']);f(xx,32,3,18,tn);f(xx,32,1,18,hex2(tn,12));f(xx+2,32,1,18,hex2(tn,-14))}
  f(1,31,38,2,'#7a6040');f(1,44,38,1,'#3a2c20');f(12,37,16,3,'#0a0807');for(let k=0;k<5;k++)f(R(3,35),R(33,48),2,1,MOSS[R(0,3)]);
  for(const px of [2,35]){f(px,12,3,20,'#0e0b09');f(px+1,12,1,20,'#6a5440')}
  for(let k=0;k<11;k++){const ww=44-k*4;f(20-ww/2,13-k*1.2,ww,2.4,k%2?'#3a3632':'#46403a')}f(19,0,2,2,'#5a5650');
  if(st===1)for(const bx of [5,27]){f(bx-1,45,10,35,'#0e0b09');f(bx,45,8,31,'#8a1e16');f(bx,45,8,2,'#a8281c');f(bx,45,1,31,'#9e2a1e');f(bx+7,45,1,31,'#6a140e');f(bx,76,3,3,'#8a1e16');f(bx+5,76,3,3,'#8a1e16');
    f(bx+3,54,2,1,'#c8b890');f(bx+2,55,4,5,'#c8b890');f(bx+3,56,2,3,'#d8a040');f(bx+2,60,4,1,'#c8b890')}})}
Object.assign(STRUCT_SPR,{watch:watchSpr(0),watchG:watchSpr(1),watchB:watchSpr(2),
  statue:mk2(30,66,f=>{f(2,62,26,4,'rgba(0,0,0,.35)');f(1,50,28,14,'#0e0b09');f(2,51,26,12,'#7a7464');f(2,51,26,2,'#9a9484');f(2,61,26,2,'#5a5448');for(let k=0;k<8;k++)f(R(3,26),R(52,61),R(1,3),1,'#6a6456');
    f(5,40,20,11,'#0e0b09');f(6,41,18,10,'#86806e');f(6,41,18,1,'#a49e8a');f(9,44,12,5,'#3e3a2c');f(10,45,10,1,'#8a7a4a');f(10,47,8,1,'#8a7a4a');f(7,38,16,3,'#0e0b09');f(8,38,14,2,'#9a9484');
    const B='#4e6050',BD='#3a4a3c',BL='#6a7e68';f(11,26,8,12,'#0e0b09');f(12,26,6,12,B);f(12,26,1,12,BL);f(17,26,1,12,BD);f(10,36,4,2,'#0e0b09');f(16,36,4,2,'#0e0b09');
    f(11,14,8,13,'#0e0b09');f(12,15,6,12,B);f(12,15,1,12,BL);f(13,8,5,7,'#0e0b09');f(14,9,3,5,BL);f(12,7,7,2,'#0e0b09');f(13,7,5,1,BD);
    f(18,8,3,10,'#0e0b09');f(19,9,1,8,B);f(18,2,5,7,'#0e0b09');f(19,4,3,4,'#8a7a3a');f(20,5,1,2,'#c8a040');f(19,1,3,1,'#0e0b09');
    f(10,16,2,10,'#0e0b09');f(10,16,1,9,BD);for(let k=0;k<7;k++)f(R(12,17),R(16,34),1,R(2,5),'rgba(120,160,130,.35)');for(let k=0;k<3;k++)f(R(4,24),R(41,49),2,1,MOSS[R(0,3)])}),
  jobs:mk2(46,64,(f,g)=>{f(2,60,42,4,'rgba(0,0,0,.35)');
    for(const px of [8,32]){f(px-1,22,6,40,'#0e0b09');f(px,22,4,39,'#5a4430');f(px,22,1,39,'#7a5c3e');f(px,57,4,4,'#3a2c20')}
    f(0,6,46,4,'#0e0b09');f(1,7,44,2,'#3a2c20');
    for(let k=0;k<3;k++){f(1+k*15,9,14,4,'#0e0b09');f(2+k*15,10,12,2,k%2?'#5a4430':'#4e3a28')}
    f(4,14,38,34,'#0e0b09');f(5,15,36,32,'#6d5742');f(5,15,36,1,'#8a7054');f(5,46,36,1,'#4a3826');
    g.textAlign='center';g.textBaseline='middle';g.font='bold 6px Georgia,serif';g.fillStyle='#2a1e14';g.fillText('JOBS',23,17.5);
    for(let k=0;k<6;k++){const w=7+(k*3)%4,h=6+(k*2)%3,x=7+(k*7)%25,y=21+(k*5)%16;
      f(x-1,y-1,w+2,h+2,'#0e0b09');f(x,y,w,h,k%2?'#cfc4a8':'#bfb49a');for(let l=2;l<h-1;l+=2)f(x+1,y+l,w-2,1,'#8a7a5c');
      if(!k){f(x+2,y+2,1,1,'#a83a1e');f(x+w-2,y+2,1,1,'#a83a1e')}}
    f(4,48,38,2,'#3a2c20');f(4,22,2,4,'#3a2c20');f(38,22,2,4,'#3a2c20')}),
  market:mk2(60,78,(f,g)=>{f(2,74,56,4,'rgba(0,0,0,.35)');
    for(const px of [8,50]){f(px-1,18,5,56,'#0e0b09');f(px,18,3,55,'#5a4430');f(px,18,1,55,'#7a5c3e')}
    f(0,2,60,4,'#0e0b09');for(let k=0;k<7;k++){const c=k%2?'#b8ac8c':'#8a6a4e';f(1+k*8,5,7,8,c);f(1+k*8,5,7,1,hex2(c,18))}
    f(0,13,60,2,'#0e0b09');for(let k=0;k<7;k++){f(2+k*8,15,5,3,k%2?'#a89c7e':'#7a5c42');f(3+k*8,18,3,2,'#0e0b09')}
    f(6,34,48,3,'#0e0b09');f(7,35,46,1,'#6a4c32');
    for(let k=0;k<6;k++){f(8+k*8,28,5,6,'#0e0b09');f(9+k*8,29,3,4,['#a08a52','#8a8a6a','#b8794a'][k%3]);f(9+k*8,29,3,1,'#c8be9a')}
    f(3,54,54,4,'#0e0b09');f(4,55,52,2,'#8a7054');
    f(40,46,12,9,'#0e0b09');f(41,47,10,7,'#86704e');f(41,47,10,1,'#a08a60');f(46,47,1,7,'#6a5440');
    f(4,57,52,17,'#0e0b09');f(5,58,50,15,'#7a3a2a');for(let k=0;k<6;k++){f(5+k*9,58,1,15,'#5e2c20');f(6+k*9,70,3,3,'#7a3a2a')}
    g.textAlign='center';g.textBaseline='middle';g.font='bold 6px Georgia,serif';g.fillStyle='#e8dcc0';g.fillText('PRODUCE',30,64)}),
  crane:mk2(64,116,f=>{f(4,110,56,6,'rgba(0,0,0,.35)');f(2,100,30,12,'#0e0b09');for(let yy=101;yy<111;yy+=3)f(3,yy,28,2,fpick(['#5a4632','#4e3c2a']));
    for(let k=0;k<=40;k++){const t=k/40;f(15-Math.round(t*12),14+Math.round(t*86),2,2,'#3a2c20');f(15+Math.round(t*14),14+Math.round(t*86),2,2,'#3a2c20')}
    f(13,10,5,92,'#0e0b09');f(14,10,3,92,'#5e4830');f(14,10,1,92,'#7a6040');f(12,8,7,3,'#3a3632');
    for(let k=0;k<=48;k++){const t=k/48;f(16+Math.round(t*44),95-Math.round(t*79),3,3,'#0e0b09')}for(let k=0;k<=48;k++){const t=k/48;f(17+Math.round(t*44),96-Math.round(t*79),1,1,'#7a6040')}
    for(let k=0;k<=44;k++){const t=k/44;f(16+Math.round(t*44),10+Math.round(t*6),1,1,'#2a2420')}
    f(19,86,10,8,'#0e0b09');f(20,87,8,6,'#4a4c4e');f(20,87,8,1,'#6a6c6e');f(28,88,3,2,'#3a3632');
    f(60,18,1,50,'#2a2420');f(58,68,5,3,'#3a3c3e');f(59,71,2,3,'#3a3c3e');f(56,73,1,4,'#2a2420');f(63,73,1,4,'#2a2420');
    f(52,76,16,13,'#0e0b09');f(53,77,14,11,'#7a6040');f(53,77,14,1,'#9a7e54');f(53,82,14,1,'#5a4630');f(59,77,1,11,'#5a4630')}),
  crates:mk2(34,30,f=>{f(1,27,32,3,'rgba(0,0,0,.35)');f(0,25,34,4,'#0e0b09');f(1,25,32,2,'#6a5440');for(const xx of [2,15,28])f(xx,27,4,2,'#4a3a2a');
    const crate=(x,y,w,h,c)=>{f(x-1,y-1,w+2,h+2,'#0e0b09');f(x,y,w,h,c);f(x,y,w,1,hex2(c,16));f(x,y+h-1,w,1,hex2(c,-20));f(x,y,1,h,hex2(c,10));f(x+w-1,y,1,h,hex2(c,-14));for(let yy=y+3;yy<y+h-1;yy+=4)f(x+1,yy,w-2,1,hex2(c,-10));for(let k=0;k<w-2;k++)f(x+1+k,y+1+Math.round(k*(h-3)/(w-3)),1,1,hex2(c,-24))};
    crate(2,13,14,12,'#7a6040');crate(18,13,14,12,'#6e5636');crate(8,2,14,11,'#86704e');f(4,17,6,2,'rgba(40,30,20,.6)');f(24,5,8,8,'#0e0b09');f(25,6,6,6,'#a08a60');f(26,5,4,1,'#8a7450');f(27,8,2,1,'#6a5838')}),
  graveS:mk2(14,20,f=>{f(1,18,12,2,'rgba(0,0,0,.35)');f(2,16,10,3,'#3a3024');f(3,3,8,14,'#0e0b09');f(4,4,6,13,'#8a8678');f(4,4,6,1,'#a8a494');f(4,2,6,2,'#0e0b09');f(5,2,4,2,'#8a8678');f(9,4,1,13,'#5e5a50');f(5,7,4,1,'#4e4a42');f(5,9,3,1,'#4e4a42');f(4,14,2,2,MOSS[1])}),
  graveC:mk2(14,20,f=>{f(1,18,12,2,'rgba(0,0,0,.35)');f(2,16,10,3,'#3a3024');f(6,2,3,16,'#0e0b09');f(7,2,1,15,'#6a5440');f(3,6,9,3,'#0e0b09');f(4,7,7,1,'#6a5440');f(8,9,1,7,'#4a3a2a')})});
Object.assign(STRUCT_K,{watch:1.7,watchG:1.7,watchB:1.7,statue:2.1,crane:1.8,crates:1.5,jobs:1.5,market:1.6});
const WARCH_Y=NW.y*TS-110,WARCH_SIGN=mk2(80,18,(f,g)=>{f(0,0,80,18,'#140e0a');for(let y=1;y<17;y+=4)f(1,y,78,4,fpick(['#4a3420','#3e2c1a','#54402a']));for(let y=5;y<17;y+=4)f(1,y,78,1,'#24180f');
  g.font='bold 12px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(10,8,6,.75)';g.fillText('WARWICK',40.6,10.6);g.fillStyle='#d8c8a0';g.fillText('WARWICK',40,10);for(let k=0;k<30;k++)f(R(1,78),R(1,16),1,1,'rgba(20,14,10,.5)')});
function drawArch(){const yb=(NW.y+1)*TS,[x1,yB]=scr((NW.AVE-1)*TS+18,yb-112),[x2]=scr((NW.AVE+5)*TS-18,0),cxm=(x1+x2)>>1;if(x2<-80||x1>LW+80)return;
  for(const [oy,c] of [[0,'#5a4430'],[9,'#4e3a28']]){rect(x1,yB+oy-1,x2-x1,8,'#0e0b09');rect(x1,yB+oy,x2-x1,6,c);rect(x1,yB+oy,x2-x1,1,hex2(c,18));for(let k=x1+8;k<x2-4;k+=23)rect(k,yB+oy+2,2,2,hex2(c,-20))}
  const s=WARCH_SIGN,sw=s.lw*1.5,sh=s.lh*1.5;rect(cxm-sw/2+8,yB-14,3,14,'#2a1d12');rect(cxm+sw/2-11,yB-14,3,14,'#2a1d12');lc.drawImage(s,Math.round(cxm-sw/2),Math.round(yB-12-sh),sw,sh)}
// garden plants: cabbages, pole beans, squash, potatoes (drawn at 2x like the corn)
const GREENS=[0,1,2,3].map(v=>[0,1,2].map(()=>mk(17,21,f=>{const G=['#4e6a34','#5e7a3c','#3e5428','#6e8a44'];
  if(v===0)for(const cx of [R(3,5),R(11,13)]){const r=R(2,3),cy=18-r;for(let dy=-r;dy<=r;dy++){const w=Math.round(Math.sqrt(r*r-dy*dy))+1;f(cx-w,cy+dy,w*2,1,dy<0?G[3]:G[0])}f(cx-1,cy-1,2,2,'#8aa05a');f(cx-r-1,cy+1,2,2,G[2]);f(cx+r,cy,2,2,G[2])}
  else if(v===1)for(const px of [4,12]){f(px,1,1,20,'#6a5440');for(let y=3;y<20;y+=2){const s2=(y>>1)%2?1:-1;f(px+s2,y,2,2,fpick(G));if(Math.random()<.15)f(px+s2*2,y+1,1,3,'#7a8a4a')}}
  else if(v===2){for(let k=0;k<9;k++){const lx=R(1,14),ly=R(12,18);f(lx,ly,3,2,fpick(G));f(lx+1,ly,1,1,G[3])}if(Math.random()<.6){const px=R(2,10),pw=R(4,6);f(px,15,pw,5,'#0e0b09');f(px+1,15,pw-2,4,fpick(['#b8661e','#a85a1a','#c8782a']));f(px+1,15,pw-2,1,'#d8883a');f(px+(pw>>1),14,1,1,'#4a3a20')}}
  else{for(let k=0;k<14;k++){const lx=R(1,15),ly=R(13,19);f(lx,ly,2,2,fpick(G))}for(let k=0;k<3;k++)f(R(2,14),R(12,16),1,1,'#d8d0c0')}
  f(0,20,17,1,'rgba(0,0,0,.25)')})));
function drawFence(x,y){const [px,py]=scr(x*TS,y*TS),L=tAt(x-1,y)===T.FENCE,Rt=tAt(x+1,y)===T.FENCE,U=tAt(x,y-1)===T.FENCE,D=tAt(x,y+1)===T.FENCE,brk=shade[idx(x,y)]<.12,rc='#6a5440',rh='#86704e';
  if(U||D){const y0=U?py-14:py-2,y1=D?py+30:py+18;for(const ox of [12,18]){rect(px+ox,y0,3,y1-y0,'#0e0b09');rect(px+ox+1,y0,1,y1-y0,rc)}}
  if(L||Rt||(!U&&!D)){const x0=L?px:px+14,x1=Rt?px+32:px+18;for(const yy of [py-6,py+6,py+16]){if(brk&&yy===py-6)continue;rect(x0,yy-1,x1-x0,4,'#0e0b09');rect(x0,yy,x1-x0,2,rc);rect(x0,yy,x1-x0,1,rh)}}
  rect(px+13,py-14,6,42,'#0e0b09');rect(px+14,py-13,4,40,'#4a3a2a');rect(px+14,py-13,4,1,rh);rect(px+17,py-13,1,40,'#2e2218')}
const CORN=[0,1,2,3,4,5].map(v=>[0,1].map(fr2=>mk(34,48,f=>{const n=3+(v%2);for(let k=0;k<n;k++){const sx=4+k*(26/n)+R(0,3),hgt=R(30,44),lean=fr2?(k%2?1:-1):0,broken=Math.random()<.15;const top=48-hgt;
    for(let yy=47;yy>top;yy--){const t=(47-yy)/hgt,xx=Math.round(sx+lean*t*2);f(xx,yy,2,1,t<.5?'#6a5434':'#8a7448');if(broken&&t>.6)break}
    for(let j=0;j<4;j++){const ly=47-Math.round(hgt*(.3+j*.16)),dir=(j+k)%2?1:-1,len=R(5,9);for(let q=0;q<len;q++)f(Math.round(sx+lean+dir*q),ly+Math.floor(q*q/12),1,1,q<2?'#7a6440':'#9a8458')}
    if(Math.random()<.4){const ey=47-Math.round(hgt*.55);f(sx+2,ey,2,5,'#a89060');f(sx+2,ey,1,5,'#c8b078')}}})));
// a stretch of palisade that has come down: snapped stakes, junk stuffed in the gap, wire across it
function brokenPal(f0,g0){for(let k=0;k<32;k+=6){const snap=Math.random()<.65,top=snap?R(40,92):R(0,10),H2=136-top;
    f0(k,top,6,H2,'#2e2014');f0(k,top,5,H2,'#4a331e');f0(k+1,top,2,H2,'#6a4a2c');f0(k+3,top,1,H2,'#58402a');
    if(snap){for(let j=0;j<5;j++)f0(k+j,top-R(0,5),1,R(3,7),j%2?'#a8865a':'#8a6a44');f0(k,top+5,5,1,'#2a1c10')}else{f0(k+1,top,3,2,'#6e5032');f0(k+2,top-2,1,2,'#8a6a44')}}
  for(let k=0;k<R(2,3);k++){const yy=R(94,118),x0=R(-6,2),w=R(26,38),c2=fpick(['#5e4830','#6a5236','#54402a']);f0(x0,yy-1,w,7,'#0e0b09');f0(x0,yy,w,5,c2);f0(x0,yy,w,1,hex2(c2,16));for(const nx of [x0+3,x0+w-4])f0(nx,yy+2,1,1,'#8a8a80')}
  if(Math.random()<.2){const wx=R(9,23),wy=R(104,114);g0.lineWidth=4;g0.strokeStyle='#0e0b09';g0.beginPath();g0.arc(wx,wy,9,0,6.283);g0.stroke();g0.lineWidth=2;g0.strokeStyle='#5a4430';g0.stroke();
    g0.lineWidth=1;g0.strokeStyle='#4a3624';for(let a=0;a<6;a++){g0.beginPath();g0.moveTo(wx,wy);g0.lineTo(wx+Math.cos(a)*8,wy+Math.sin(a)*8);g0.stroke()}f0(wx-1,wy-1,3,3,'#2a2420')}
  let wy=R(84,96);for(let xx=0;xx<32;xx++){wy=clamp(wy+R(-1,1),82,100);f0(xx,wy,1,1,'#6a6a66');if(xx%5===0){f0(xx-1,wy-1,1,1,'#9a9a96');f0(xx+1,wy+1,1,1,'#9a9a96')}}
  for(let k=0;k<16;k++)f0(R(0,30),R(124,134),R(2,4),R(1,3),fpick(['#3a3024','#4a3a28','#5a5048','#2a2018']))}
function wallTile(i,flat){const WK=flat?-1-i:i;let c=wallCache.get(WK);if(c)return c;const x=i%MW,y=i/MW|0,t=map[i],south=wallish(tAt(x,y+1)),s=shade[i];
  const bb0=buildings[bIdx[i]],U=!flat&&t===T.WALL&&bb0&&bb0.up&&!south?bb0.up:0,RM=bb0&&bb0.house?roomAt(bb0,x,y+1):null;
  c=mk(32,96+WEX+U,(F0,g0)=>{const f0=U?(a,b2,w,h,col)=>F0(a,b2+U,w,h,col):F0;(()=>{if(t===T.PAL&&BROKEN.has(i)){brokenPal(f0,g0);return}const f=(x2,y2,w,h,col)=>{if(y2+h<=32)f0(x2,y2,w,h,col);else if(y2>=32)f0(x2,y2+WEX,w,h,col);else{f0(x2,y2,w,32-y2,col);f0(x2,32+WEX,w,y2+h-32,col)}};
    if(!south){const bb=RM?{...buildings[bIdx[i]],paper:RM.paper||'#4e4436',mat:RM.stone?3:5}:buildings[bIdx[i]];wallBand(f0,bb||{},t,!(RM&&RM.stone)&&!!bb&&map[idx(x,y+1)]===T.FLOOR&&bIdx[idx(x,y+1)]===bIdx[i])}
    const vine=(x0,y0,len)=>{let vx=x0;for(let vy=y0;vy<y0+len;vy++){f(vx,vy,1,1,'#2a3e20');if(Math.random()<.5){const lx=vx+(Math.random()<.5?1:-2);f(lx,vy,2,2,Math.random()<.5?'#4a6a32':'#3d5a2a');f(lx,vy,1,1,'#5a7a3c')}if(Math.random()<.25)vx=clamp(vx+R(-1,1),1,30)}};
    const weeds=y0=>{for(let k=0;k<R(5,10);k++){const bx=R(0,31),h=R(3,10);f(bx,y0-h,1,h,fpick(['#4e5c32','#5a6a3a','#3d4a28']));if(Math.random()<.4)f(bx+1,y0-h+2,1,h-2,'#46522e')}};
    if(t===T.PAL){f(0,0,32,34,'#2e2014');for(let k=0;k<32;k+=6){f(k,2,5,32,'#4a3420');f(k+1,2,3,32,'#5a4026');f(k+1,0,3,2,'#6e5032');f(k+2,0,1,1,'#8a6a44');f(k+4,2,1,32,'#3a2818')}
      if(hh(x,y,1)<.3)for(let k=0;k<10;k++)f(R(0,31),R(4,30),2,1,MOSS[R(0,3)]);
      if(!south){for(let k=0;k<32;k+=6){f(k,32,6,64,'#4a331e');f(k+1,32,2,64,'#6a4a2c');f(k+3,32,2,64,'#58402a');f(k+5,32,1,64,'#2a1c10');for(let j=0;j<12;j++)f(k+1+R(0,3),R(33,93),1,R(1,3),'#3a2818');f(k+1,R(40,80),3,1,'#2a1c10')}
        for(const yy of [44,76]){f(0,yy,32,2,'#8a7a5a');f(0,yy,32,1,'#a89a74');for(let k=3;k<32;k+=6)f(k,yy-1,2,4,'#6a5a3a')}f(0,90,32,6,'#1e150c');if(hh(x,y,2)<.35)vine(R(4,26),32,R(16,44));weeds(96)}return}
    const bi=bIdx[i],b=buildings[bi];
    f(0,0,32,32,'#2e2924');for(let k=0;k<30;k++)f(R(1,30),R(1,30),R(1,2),1,fpick(['#28231f','#35302a','#2a2520']));
    if(!wallish(tAt(x,y-1))){f(0,0,32,2,'#55493f');f(0,2,32,1,'#3e352d')}if(!wallish(tAt(x-1,y)))f(0,0,2,32,'#433a32');if(!wallish(tAt(x+1,y)))f(30,0,2,32,'#1e1a17');
    if(hh(x,y,1)<.35)for(let k=0;k<3;k++){const mx=R(4,27),my=R(4,27);blob(f,mx,my,R(2,4),'#2e3a24',.8);blob(f,mx-1,my-1,R(1,2),MOSS[R(0,3)],.9)}
    if(south)return;
    const interior=map[idx(x,y+1)]===T.FLOOR&&bIdx[idx(x,y+1)]===bi,win=winSet.has(i);
    if(interior&&RM&&RM.stone){cellarWall(f,x,y,s);return}
    if(interior){const P0=RM&&RM.paper?RM.paper:b.kind==='BARN'||b.mat===6?'#4a3a2a':b.paper,PD=hex2(P0,-12),PL=hex2(P0,10);f(0,32,32,64,P0);for(let k=2;k<32;k+=8)f(k,32,2,54,PD);for(let yy=36;yy<84;yy+=6)for(let xx=5+((yy/6)%2)*4;xx<32;xx+=8){f(xx,yy,1,1,PL);f(xx-1,yy+1,3,1,PL);f(xx,yy+2,1,1,PL)}
      f(0,34,32,1,hex2(P0,-20));f(0,40,32,1,hex2(P0,-6));
      for(let k=0;k<R(1,3);k++){const px=R(0,22),py=R(36,70),w=R(5,12),h=R(6,16);f(px,py,w,h,'#7a7468');f(px,py+h,w,1,'#4a443c');f(px+w,py,1,h,'#5a544a');for(let j=0;j<4;j++)f(px+R(0,w-1),py+R(0,h-1),1,1,'#8a8478')}
      if(s>.6)for(let yy=32;yy<32+R(10,30);yy++)f(R(2,28),yy,R(2,4),1,'rgba(60,40,20,.25)');
      if(RM&&RM.wain){const W=RM.wain;f(0,66,32,20,W);for(let k=0;k<32;k+=5){f(k,68,1,18,hex2(W,-16));f(k+1,68,1,18,hex2(W,8))}f(0,65,32,3,hex2(W,-24));f(0,65,32,1,hex2(W,18))}
      f(0,32,32,1,'#2a2420');f(0,86,32,10,'#2e2218');f(0,86,32,1,'#5a4630');f(0,87,32,1,'#3e3020');for(let k=4;k<32;k+=9)f(k,88,1,7,'#241a12');
      if(hh(x,y,3)<.18){for(let k=0;k<9;k++){f(1+k,33,1,1,'#9a948a');f(1,33+k,1,1,'#9a948a');f(1+k,33+k,1,1,'#7a766c')}f(3,36,4,1,'#8a8478');f(3,36,1,4,'#8a8478');f(5,38,2,1,'#8a8478')}
      if(!win&&hh(x,y,7)<.18){const fx=R(5,12),fy=R(44,52),tilt=hh(x,y,8)<.5;f(fx+7,fy-3,1,3,'#1a1410');for(let r=0;r<16;r++){const sh=tilt?Math.floor(r/8):0;f(fx+sh,fy+r,16,1,r===0||r===15?'#6a4a2a':'#4a3420');if(r>1&&r<14){f(fx+2+sh,fy+r,12,1,'#1a1612');if(r>3&&r<12){f(fx+6+sh,fy+r,4,1,'#2e2a26');if(r>4&&r<7)f(fx+7+sh,fy+r,2,1,'#5a5248')}}}f(fx+1,fy+1,1,1,'#a08050')}
      if(win){f(6,40,20,30,'#2a1d14');f(8,42,16,26,'#0a0c0e');f(15,42,2,26,'#2a1d14');f(8,54,16,1,'#2a1d14');f(4,46,24,4,'#5e4830');f(4,46,24,1,'#7a6040');f(4,56,24,4,'#54402a');f(4,64,24,3,'#5e4830');for(const nx of [5,26]){f(nx,47,1,1,'#2a2420');f(nx,57,1,1,'#2a2420')}}return}
    if(b.mat===3){f(0,32,32,56,'#4a4234');for(let r=0;r<6;r++){const yy=32+r*9,off=(r%2)*8;for(let bx=-off;bx<32;bx+=16){const bc=fpick(['#9a8a6a','#8e7e60','#a49474','#8a7a5c','#968668']);f(bx,yy,15,8,bc);f(bx,yy,15,1,hex2(bc,14));f(bx,yy+7,15,1,hex2(bc,-20));for(let k=0;k<3;k++)f(bx+R(1,13),yy+R(1,6),1,1,hex2(bc,-14))}}}
    else if(b.mat===4){f(0,32,32,56,'#3a1610');for(let bx=0;bx<32;bx+=5){const bc=fpick(['#6a2a1e','#5e261a','#72301f','#662a1c']);f(bx,32,4,56,bc);f(bx,32,1,56,hex2(bc,10));f(bx+4,32,1,56,'#2a100a')}for(let k=0;k<6;k++){const px=R(0,26),py=R(34,80);f(px,py,R(3,7),R(3,9),'#6a5a48')}}
    else if(b.mat===5){const base='#aaa292';for(let yy=32;yy<88;yy+=6){const bc=hex2(base,R(-8,6));f(0,yy,32,6,bc);f(0,yy,32,1,hex2(base,10));f(0,yy+5,32,1,'#5a5448');f(0,yy+4,32,1,hex2(base,-16))}for(let k=0;k<7;k++){const px=R(0,26),py=R(32,80),w=R(3,9),h=R(2,6);f(px,py,w,h,'#6a5a48');f(px,py+h,w,1,'#3a2e22')}for(let k=0;k<3;k++){const gx=R(1,30);f(gx,32,1,R(10,40),'rgba(60,50,30,.35)')}}
    else if(b.mat===6){f(0,32,32,56,'#3a2e20');for(let r=0;r<7;r++){const yy=32+r*8,off=(r%2)*6;for(let bx=-off;bx<32;bx+=12){const bc=fpick(['#4a3a28','#52402c','#443624','#5a4630']);f(bx,yy,11,7,bc);f(bx,yy,11,1,'#5a6a3a');for(let k=0;k<2;k++)f(bx+R(1,9),yy-R(1,3),1,R(1,3),fpick(['#5a6a3a','#4e5c32']))}}}
    else if(b.mat===0){f(0,32,32,56,'#2e1d18');for(let r=0;r<14;r++){const yy=32+r*4,off=(r%2)*4;for(let bx=-off;bx<32;bx+=8){if(Math.random()<.035){f(bx,yy,7,3,'#160e0c');continue}const bc=fpick(['#5e3b30','#6a4236','#523229','#5a3a2c','#64402f']);f(bx,yy,7,3,bc);f(bx,yy,7,1,hex2(bc,12));f(bx+R(0,6),yy+R(1,2),1,1,hex2(bc,-14))}}}
    else{const base=b.mat===1?'#57432f':b.paint;for(let yy=32;yy<88;yy+=6){const bc=hex2(base,R(-6,6));f(0,yy,32,6,bc);f(0,yy,32,1,hex2(base,14));f(0,yy+5,32,1,'#2a2018');f(0,yy+4,32,1,hex2(base,-10));for(let k=0;k<3;k++)f(R(0,26),yy+R(1,3),R(3,7),1,hex2(base,-16));f(R(2,29),yy+2,1,1,'#2a2420')}
      if(b.mat===2)for(let k=0;k<9;k++){const px=R(0,26),py=R(32,80),w=R(3,10),h=R(2,6);f(px,py,w,h,'#57432f');f(px,py+h,w,1,'#3a2a1e')}}
    if(win&&b.sign&&y===b.y+b.h-1){f(1,38,30,40,'#2a1d14');f(3,40,26,36,'#0c1014');f(4,41,10,6,'#26323a');f(5,42,6,1,'#3e4e58');f(15,40,2,36,'#2a1d14');f(3,58,26,1,'#2a1d14');if(hh(x,y,4)<.5){f(3,52,26,4,'#6a5236');f(3,52,26,1,'#866a46');f(5,63,24,4,'#5e4830')}else{f(18,46,8,10,'#3a4a52');f(7,70,20,3,'#1a1a1a')}f(1,76,30,3,'#4a3a2a');f(1,76,30,1,'#6a5440')}
    else if(win){const lit=b.ww&&!b.ruin;f(5,38,22,36,'#2a1d14');f(7,40,18,32,lit?'#6a4418':'#0e1216');f(8,41,7,4,'#26323a');f(9,42,4,1,'#3e4e58');f(15,40,2,32,'#2a1d14');f(7,55,18,1,'#2a1d14');f(5,38,22,1,'#3a2a1e');
      if(lit){f(8,41,7,13,'#c8903a');f(17,41,7,13,'#b8802e');f(8,57,7,14,'#a87028');f(17,57,7,14,'#c08836');f(9,42,3,1,'#f0c878');f(18,42,2,1,'#e8b868');f(15,40,2,32,'#2a1d14');f(7,55,18,2,'#2a1d14');if(hh(x,y,6)<.5){f(7,40,4,32,'#5a2a1e');f(21,40,4,32,'#5a2a1e')}}
      else if(hh(x,y,4)<.6){for(const [by,sh] of [[44,0],[53,1],[62,-1]]){f(3+sh,by,26,4,'#6a5236');f(3+sh,by,26,1,'#866a46');f(3+sh,by+3,26,1,'#4e3c28');for(const nx of [4+sh,27+sh]){f(nx,by+1,1,1,'#2a2420');f(nx,by,1,1,'#8a8a80')}}}
      else{f(7,40,6,8,'#3a4a52');f(18,57,6,9,'#2e3c44');f(11,44,1,1,'#6a7a82');f(20,60,2,1,'#5a6a72');f(7,68,18,3,'#1a1a1a');for(let k=0;k<5;k++)f(R(4,28),88,1,1,'#7a8a92')}
      f(3,74,26,3,'#4a3a2a');f(3,74,26,1,'#6a5440')}
    f(0,88,32,8,'#3a3632');for(let sx=0;sx<32;sx+=8)f(sx+((y%2)?4:0),88,1,8,'#26231f');f(0,91,32,1,'#2a2622');for(let k=0;k<6;k++)f(R(0,31),R(88,95),1,1,'#4a4640');
    for(let k=0;k<(s>.5?3:1);k++){const gx=R(1,30);f(gx,32,1,R(8,30),'rgba(20,14,10,.5)');f(gx+1,32,1,R(4,14),'rgba(20,14,10,.35)')}
    if(b.ruin){for(let k=0;k<R(1,2);k++){const hx=R(0,22),hy=R(40,74),hw=R(5,10),hh2=R(6,14);f(hx-1,hy-1,hw+2,hh2+2,'#2a1e14');f(hx,hy,hw,hh2,'#0a0807')}for(let k=0;k<R(3,6);k++)f(R(0,28),32,R(3,7),R(10,40),'rgba(12,10,8,.5)')}
    if(s<.05&&!b.ww){f(8,58,7,9,'#5a1a14');f(9,67,2,8,'#4a140e');f(13,66,1,6,'#4a140e');f(9,59,5,5,'#6a2018');f(18,62,3,3,'#5a1a14')}
    if(hh(x,y,2)<.45)vine(R(3,28),32,R(16,50));if(hh(x,y,5)<.25)vine(R(3,28),32,R(10,30));
    weeds(96)})();if(U)tallBand(F0,bb0,x,y,U)});
  if(wallCache.size>5000)wallCache.clear();wallCache.set(WK,c);return c}
const upOf=i=>{const b=buildings[bIdx[i]];return b&&b.up?b.up:0};
function drawWall(x,y){const [px,py]=scr(x*TS,y*TS),i=idx(x,y);lc.drawImage(wallTile(i),px,py-64-WEX-upOf(i));lampTile(x,y,px,py,i)}
function drawWallCut(x,y){const [px,py]=scr(x*TS,y*TS),c=wallTile(idx(x,y));lc.drawImage(c,0,0,32,12,px,py-12,32,12);lc.drawImage(c,0,c.height-10,32,10,px,py,32,10);rect(px,py-1,32,1,'#1a1612')}
function drawDoor(x,y,cut){drawDoor0(x,y,cut);const i=idx(x,y);if(BLUE.includes(i)&&!doorOpen[i]){const [px,py]=scr(x*TS,y*TS);lc.save();lc.globalAlpha=.62;if(cut)rect(px,py+23,32,9,'#24506e');else if(wallish(tAt(x-1,y))&&wallish(tAt(x+1,y)))rect(px+4,py-48,24,80,'#24506e');else rect(px,py-64-WEX,32,32,'#24506e');lc.restore()}}
function drawDoor0(x,y,cut,flat){const i=idx(x,y),open=doorOpen[i],[px,py]=scr(x*TS,y*TS),horiz=wallish(tAt(x-1,y))&&wallish(tAt(x+1,y)),U=cut||flat?0:upOf(i),T0=py-64-WEX-(horiz?0:U);
  if(cut){rect(px,py+22,32,10,open?'#2a1d14':'#5b3a22');rect(px,py+22,32,1,'#7a5232');return}
  if(horiz){rect(px,T0,32,32,'#2e2924');if(!wallish(tAt(x,y-1)))rect(px,T0,32,2,'#55493f');
    rect(px,py-32-WEX,32,WEX+64,'#24180f');rect(px,py-32-WEX,32,6,'#3a2a1e');rect(px,py-32-WEX,32,1,'#4a3a2a');
    rect(px+5,py-24-WEX,22,WEX-28,'#0e1216');rect(px+15,py-24-WEX,2,WEX-28,'#2a1d14');rect(px+6,py-23-WEX,5,3,'#26323a');rect(px+3,py-52,26,4,'#3a2a1e');rect(px+3,py-52,26,1,'#5a4630');
    if(!open){rect(px+4,py-48,24,80,'#5b3a22');for(const k of [10,16,22])rect(px+k,py-48,1,80,'#46301c');rect(px+4,py-48,24,1,'#7a5232');
      for(const yy of [-44,-18,8]){rect(px+6,py+yy,9,20,'#4e321e');rect(px+17,py+yy,9,20,'#4e321e');rect(px+6,py+yy,9,1,'#6a4628');rect(px+17,py+yy,9,1,'#6a4628')}
      rect(px+24,py-6,2,4,'#c0a060');rect(px+24,py-6,1,1,'#f0d890');rect(px+4,py-42,3,2,'#3a3632');rect(px+4,py+22,3,2,'#3a3632');
      if(shade[i]<.3){rect(px+8,py-10,4,6,'#5a1a14');rect(px+9,py-4,2,6,'#4a140e');rect(px+13,py-9,1,4,'#5a1a14')}}
    else{rect(px+4,py-48,24,80,'#0c0a08');rect(px+4,py-48,4,78,'#4a2f1c');rect(px+4,py-48,1,78,'#6a4628');rect(px+6,py-6,1,3,'#c0a060')}
    if(U){const nb=tAt(x-1,y)===T.WALL?idx(x-1,y):idx(x+1,y);lc.drawImage(wallTile(nb),0,0,32,32+U,px,py-64-WEX-U,32,32+U)}}
  else{if(!open){rect(px,T0,32,32,'#5b3a22');for(const k of [6,12,18,24])rect(px,T0+k,32,1,'#46301c');rect(px,T0,32,2,'#7a5232');rect(px+2,T0+3,2,26,'#3a3632')}
    else{rect(px,T0,32,32,'#2e2924');rect(px+6,T0+2,20,28,'#100c0a');rect(px+6,T0+2,20,3,'#4a2f1c')}}}
// a cellar wall: rough limestone, damp at the foot
function cellarWall(f,x,y,s){f(0,32,32,64,'#26221c');for(let r=0;r<8;r++){const yy=32+r*8,off=(r%2)*7;for(let bx=-off;bx<32;bx+=14){const w=12+((bx+r)&1),bc=fpick(['#665848','#5c4e40','#6e5e4c','#54483c']);f(bx,yy,w,7,bc);f(bx,yy,w,1,hex2(bc,14));f(bx,yy+6,w,1,hex2(bc,-16))}}
  f(0,32,32,4,'#1a1612');for(let k=0;k<14;k++)f(R(0,30),R(74,95),R(1,4),1,'rgba(30,44,30,.6)');f(0,92,32,4,'#1e1a16')}
// ---- inside a house with rooms: walls between you and the camera drop low, the ones behind you stand full height
// Walls that run up and down the screen are always low, so the doors and windows in them sit where they really are. Walls that run across stand tall behind you.
function houseWall(x,y,pr){const [px,py]=scr(x*TS,y*TS),south=wallish(tAt(x,y+1)),across=wallish(tAt(x-1,y))||wallish(tAt(x+1,y)),low=y>pr||!across,T0=low?py-12:py-64-WEX;
  const cap=()=>{rect(px,T0,32,32,'#2f241b');for(let k=0;k<2;k++)rect(px+(hh(x,y,70+k)*22|0),T0+5+(hh(x,y,80+k)*22|0),7,1,k%2?'#3a2d22':'#261c15');if(!wallish(tAt(x,y-1)))rect(px,T0,32,2,'#6b543e');if(!wallish(tAt(x-1,y)))rect(px,T0,2,32,'#5c4835');if(!wallish(tAt(x+1,y)))rect(px+30,T0,2,32,'#18110d')};
  if(low){cap();if(!south){rect(px,py+20,32,12,'#2e2218');rect(px,py+20,32,1,'#5a4630')}sideWindow(x,y,px,T0);frontWindows(buildings[bIdx[idx(x,y)]],x,y,px,T0);return}
  if(south){cap();rect(px,py-32-WEX,32,WEX+52,'#2a1f16');rect(px,py-32-WEX,32,2,'#5a4632');if(!wallish(tAt(x-1,y)))rect(px,py-32-WEX,2,WEX+52,'#4a3a2b');if(!wallish(tAt(x+1,y)))rect(px+30,py-32-WEX,2,WEX+52,'#14100c');return}
  if(roomWall(buildings[bIdx[idx(x,y)]],x,y,px,py)){cap();if(tAt(x-1,y)===T.DOOR)roomDoor(x-1,y,px-32,py,doorOpen[idx(x-1,y)]);return}
  lc.drawImage(wallTile(idx(x,y),true),px,py-64-WEX);cap()}
function houseDoor(x,y,pr){const i=idx(x,y),open=doorOpen[i],[px,py]=scr(x*TS,y*TS),horiz=wallish(tAt(x-1,y))&&wallish(tAt(x+1,y));
  if(!horiz){sideDoor(x,y,px,py,open);return}
  if(y>pr){const T2='#b39d74';if(open){rect(px,py-4,32,36,'#7a5c3e');rect(px,py+8,32,1,'#4c3726');rect(px,py+20,32,1,'#4c3726')}else{rect(px,py-12,32,32,'#8a623c');rect(px,py-12,32,2,'#b58a5a');rect(px,py+20,32,12,'#5d4129');rect(px+22,py+23,3,3,'#d2be84')}
    for(const k of [0,27]){rect(px+k-1,py-14,7,46,'#17100c');rect(px+k,py-13,5,33,T2);rect(px+k,py-13,5,2,'#d8c59a');rect(px+k,py+20,5,12,'#7a6748')}drawBar(x,y,px,py,'low');return}
  if(artOf(buildings[bIdx[i]],x,y+1)){houseWall(x,y,pr);roomDoor(x,y,px,py,open);return}
  drawDoor0(x,y,false,true);drawBar(x,y,px,py,'face')}
function roofAlt(f,b,w,h,ox,oy){const horiz=w>=h;
  if(b.roof==='tin'){f(ox-2,oy-2,w+4,h+4,'#141414');for(let xx=0;xx<w;xx+=4){const tn=fpick(['#4a4c4e','#46484a','#525456']);f(ox+xx,oy,4,h,tn);f(ox+xx,oy,1,h,'#6a6c6e');f(ox+xx+3,oy,1,h,'#2e3032')}
    for(let k=0;k<R(5,10);k++){const mx=ox+R(4,w-6),my=oy+R(4,h-6);blob(f,mx,my,R(3,9),fpick(['#6a3a22','#7a4a2a','#5a301c']),.7)}
    for(let yy=0;yy<h;yy+=16)f(ox,oy+yy,w,1,'#2a2c2e');if(horiz)f(ox,oy+(h>>1)-2,w,4,'#5a5c5e');else f(ox+(w>>1)-2,oy,4,h,'#5a5c5e')}
  else if(b.roof==='flat'){const pc=b.mat===3?'#8e7e60':b.mat===0?'#5e3b30':'#6a5a48';f(ox-2,oy-2,w+4,h+4,'#141210');f(ox,oy,w,h,'#262422');for(let k=0;k<w*h/40;k++)f(ox+R(0,w-2),oy+R(0,h-2),R(1,2),1,fpick(['#3a3632','#4a4640','#1e1c1a']));
    for(let k=0;k<R(1,3);k++){const px=ox+R(8,w-24),py=oy+R(8,h-20);f(px,py,R(10,18),R(8,12),'rgba(40,46,52,.5)')}
    for(let k=0;k<R(1,3);k++){const vx=ox+R(10,w-20),vy=oy+R(10,h-20);f(vx,vy,10,8,'#4a4a4c');f(vx,vy,10,1,'#6a6a6e');f(vx+2,vy+2,6,3,'#1a1a1a')}
    f(ox,oy,w,4,pc);f(ox,oy+h-4,w,4,pc);f(ox,oy,4,h,pc);f(ox+w-4,oy,4,h,pc);f(ox,oy,w,1,hex2(pc,16));f(ox,oy+h-4,w,1,hex2(pc,16))}
  else if(b.roof==='sod'){f(ox-2,oy-2,w+4,h+4,'#1a140e');f(ox,oy,w,h,'#4a3e2c');for(let k=0;k<w*h/12;k++){const gx=ox+R(0,w-1),gy=oy+R(0,h-1);f(gx,gy-R(1,3),1,R(2,4),fpick(['#5a6a3a','#4e5c32','#6a7a44','#3a4628']))}for(let k=0;k<R(3,6);k++)blob(f,ox+R(6,w-8),oy+R(6,h-8),R(4,9),'#3a2e20',.6)}
  else if(b.roof==='ruin'){f(ox-2,oy-2,w+4,h+4,'#0a0807');const holes=[];for(let k=0;k<R(2,3);k++){const hw=R(Math.min(40,w/3|0),Math.min(80,w/2|0)),ht=R(20,Math.max(22,h*.55|0));holes.push([R(6,Math.max(7,w-hw-6)),R(4,Math.max(5,h-ht-4)),hw,ht])}
    const inHole=(x,y)=>holes.some(([hx,hy,hw,ht])=>x>hx&&x<hx+hw&&y>hy&&y<hy+ht);
    for(let yy=0,row=0;yy<h;yy+=6,row++)for(let xx=(row%2)*5-10;xx<w;xx+=10){const x0=Math.max(0,xx),ww=Math.min(10,w-x0,xx+10-x0);if(ww<=0)continue;if(inHole(x0+ww/2+R(-3,3),yy+3+R(-2,2)))continue;let tone=fpick(['#2e2826','#34302c','#262220','#3a3430']);if(Math.random()<.25)tone='#1a1614';f(ox+x0,oy+yy,ww,6,tone);f(ox+x0,oy+yy,ww,1,hex2(tone,8));f(ox+x0,oy+yy+5,ww,1,'#141210')}
    for(const [hx,hy,hw,ht] of holes){for(let k=0;k<8;k++)f(ox+hx+R(0,hw),oy+hy+R(0,ht),R(3,8),R(2,3),'rgba(70,50,30,.55)');for(let rx=hx+3;rx<hx+hw-2;rx+=9){if(Math.random()<.25)continue;const top=hy+R(-4,4),len=ht+R(-8,6);f(ox+rx,oy+top,3,len,'#0e0b09');f(ox+rx,oy+top,2,len,fpick(['#3e2c1e','#2a1e14','#1a120c']));f(ox+rx,oy+top,1,len,'#4a3626')}}
    for(let k=0;k<R(4,8);k++)blob(f,ox+R(6,w-8),oy+R(4,h-6),R(4,10),'#141010',.5);if(w>=h)for(let xx=0;xx<w;xx+=6)if(!inHole(xx,h/2))f(ox+xx,oy+(h>>1)-2,6,4,'#3e3832')}
  else{f(ox-2,oy-2,w+4,h+4,'#120d0a');for(let yy=0,row=0;yy<h;yy+=6,row++){const band=Math.abs(yy-h*.32)<4||Math.abs(yy-h*.68)<4;for(let xx=(row%2)*5-10;xx<w;xx+=10){const x0=Math.max(0,xx),ww=Math.min(10,w-x0,xx+10-x0);if(ww<=0)continue;let tone=fpick(['#4a2a22','#52302a','#5a3a2e','#4e2c24']);if(band)tone=hex2(tone,18);if(Math.random()<.04){f(ox+x0,oy+yy,ww,6,'#100c0a');continue}f(ox+x0,oy+yy,ww,6,tone);f(ox+x0,oy+yy,ww,1,hex2(tone,10));f(ox+x0,oy+yy+5,ww,1,'#1a1210')}}
    if(horiz)f(ox,oy+(h>>1)-2,w,4,'#3a2420');else f(ox+(w>>1)-2,oy,4,h,'#3a2420');for(let k=0;k<R(0,2);k++){const hw=R(14,22),ht=R(10,16),hx=ox+R(4,w-hw-4),hy=oy+R(4,h-ht-4);f(hx,hy,hw,ht,'#0c0907');for(let rx=hx+2;rx<hx+hw;rx+=6)f(rx,hy,2,ht,'#3e2c1e')}}
  for(let k=0;k<R(2,5);k++){const mx=ox+R(6,w-8),my=oy+R(4,h-6),r=R(3,7);blob(f,mx,my,r,'#2a3420',.7);blob(f,mx-1,my-1,Math.max(1,r-2),MOSS[R(0,3)],.75)}
  f(ox,oy+h,w,2,'#4a4440');f(ox,oy+h,w,1,'#6a625a');for(let k=0;k<6;k++)f(ox+R(2,w-3),oy+h+2,1,R(2,5),'#3a2a20')}
function roofImg(bi){let c=roofCache.get(bi);if(c)return c;if(roofCache.size>500)roofCache.clear();const b=buildings[bi],w=b.w*32,h=(b.h-1)*32,ox=4,oy=26;
  c=mk(w+8,h+oy+20,f=>{if(b.roof&&b.roof!=='gable'){roofAlt(f,b,w,h,ox,oy);return}f(ox-2,oy-2,w+4,h+4,'#120d0a');const horiz=w>=h;
    for(let yy=0,row=0;yy<h;yy+=6,row++){const north=horiz?yy<h/2:false;for(let xx=(row%2)*5-10;xx<w;xx+=10){const x0=Math.max(0,xx),ww=Math.min(10,w-x0,xx+10-x0);if(ww<=0)continue;let tone=north?fpick(['#2e2a28','#2a2624','#34302c','#302b28']):fpick(['#3d3632','#433c36','#38322e','#3f3833']);
        if(Math.random()<.03){f(ox+x0,oy+yy,ww,6,'#100c0a');continue}if(Math.random()<.05)tone=hex2(tone,14);f(ox+x0,oy+yy,ww,6,tone);f(ox+x0,oy+yy,ww,1,hex2(tone,10));f(ox+x0,oy+yy+5,ww,1,'#1a1614');f(ox+x0,oy+yy,1,5,'#1e1a17');if(Math.random()<.3)f(ox+x0+R(1,Math.max(1,ww-2)),oy+yy+R(1,3),R(1,3),1,hex2(tone,-10))}}
    if(!horiz){f(ox,oy,w/2|0,h,'rgba(0,0,0,.2)');for(let yy=0;yy<h;yy+=4){f(ox+(w/2|0)-2,oy+yy,4,4,'#4e4842');f(ox+(w/2|0)-2,oy+yy,4,1,'#625a52')}}
    else for(let xx=0;xx<w;xx+=6){f(ox+xx,oy+(h/2|0)-2,6,4,'#4e4842');f(ox+xx,oy+(h/2|0)-2,6,1,'#6a625a');f(ox+xx,oy+(h/2|0)+1,6,1,'#2a2622');f(ox+xx,oy+(h/2|0)-2,1,4,'#3a3430')}
    for(let k=0;k<R(0,2);k++){const hw=R(12,20),ht=R(8,14),hx=ox+R(4,w-hw-4),hy=oy+R(4,h-ht-4);f(hx-2,hy-2,hw+4,ht+4,'#4a4038');for(let j=0;j<6;j++)f(hx-2+R(0,hw+2),hy-2+R(0,1)*(ht+3),3,2,'#2a2420');f(hx,hy,hw,ht,'#0c0907');for(let rx=hx+2;rx<hx+hw;rx+=6){f(rx,hy,2,ht,'#3e2c1e');f(rx,hy,1,ht,'#5a4230')}}
    for(let k=0;k<R(3,7);k++){const mx=ox+R(6,w-8),my=oy+R(4,h-6),r=R(3,8);blob(f,mx,my,r,'#2a3420',.75);blob(f,mx-1,my-1,Math.max(1,r-2),MOSS[R(0,3)],.8);blob(f,mx-2,my-2,Math.max(1,r-5),'#5a7040',.6)}
    for(let k=0;k<6;k++){const sx=ox+R(2,w-8);f(sx,oy+R(2,h-12),R(3,6),R(6,14),'rgba(122,62,30,.22)')}
    f(ox,oy+h,w,2,'#4a4440');f(ox,oy+h,w,1,'#6a625a');for(let k=0;k<6;k++)f(ox+R(2,w-3),oy+h+2,1,R(2,5),'#3a2a20');
    for(let k=0;k<R(2,6);k++){let vx=ox+R(4,w-5);const len=R(5,16);for(let i=0;i<len;i++){f(vx,oy+h+i,1,1,'#2a3e20');if(Math.random()<.5){const lx=vx+(Math.random()<.5?1:-2);f(lx,oy+h+i,2,2,Math.random()<.5?'#4a6a32':'#3d5a2a')}if(Math.random()<.25)vx+=R(-1,1)}}
    if(b.chim){const cx0=ox+R(8,w-24),cy0=oy+R(8,Math.max(10,(h/2|0)-6));f(cx0+14,cy0-4,5,18,'rgba(0,0,0,.3)');f(cx0,cy0-12,14,24,'#5e3b30');for(let r=0;r<6;r++){const yy=cy0-11+r*4;f(cx0,yy+3,14,1,'#3e2620');for(let bx=(r%2)*3;bx<14;bx+=6)f(cx0+bx,yy,1,3,'#3e2620')}f(cx0,cy0-12,2,24,'#6e4a3c');f(cx0-2,cy0-16,18,4,'#3a3632');f(cx0-2,cy0-16,18,1,'#5a5650');f(cx0+3,cy0-16,8,2,'#0a0807');f(cx0+4,cy0-18,6,2,'rgba(20,18,16,.6)')}});
  roofCache.set(bi,c);return c}
const WALLC=['#5e3b30','#57432f','#6a5a48','#8e7e60','#6a2a1e','#aaa292','#4a3a28'];
function drawRoof(b,bi){const U=b.up||0,[px,py0]=scr(b.x*TS,b.y*TS),bw=b.w*TS,yr=py0+(b.h-1)*TS,ye=yr-64-WEX-U,wc=b.mat===2?b.paint:WALLC[b.mat||0];if(b.face===2){drawBungalow(b);return}if(b.face===3){drawBuilding(b);return}
  if(b.roof==='flat'&&b.sign){rect(px-3,ye-20,bw+6,22,'#0e0b09');rect(px-2,ye-19,bw+4,20,wc);rect(px-2,ye-19,bw+4,2,hex2(wc,16));rect(px-4,ye-22,bw+8,4,hex2(wc,-20));rect(px-4,ye-22,bw+8,1,hex2(wc,10));for(let k=0;k<bw;k+=11)rect(px+k,ye-17,1,16,hex2(wc,-12))}
  lc.drawImage(roofImg(bi),px-4,py0-90-WEX-U);if(b.face){drawFront(b,lc.globalAlpha);return}
  if(b.steeple){const cx2=px+(bw>>1);rect(cx2-12,ye-62,24,64,'#0e0b09');rect(cx2-11,ye-61,22,62,'#aaa292');rect(cx2-11,ye-61,2,62,'#c4bcac');rect(cx2+8,ye-61,3,62,'#7a7466');rect(cx2-5,ye-50,10,14,'#1a1612');rect(cx2-3,ye-46,6,8,'#a08040');rect(cx2-1,ye-38,2,2,'#c8a860');
    for(let k=0;k<26;k++){const ww=Math.max(1,Math.round(12-k*12/26));rect(cx2-ww,ye-62-k*2,ww*2,2,k%3?'#3a3632':'#46423e')}rect(cx2-1,ye-128,2,16,'#8a8a86');rect(cx2-5,ye-122,10,2,'#8a8a86')}
  if(b.cupola){const cx2=px+(bw>>1),cy2=py0-90-WEX-U+26+((b.h-1)*TS>>1);rect(cx2-9,cy2-28,18,22,'#0e0b09');rect(cx2-8,cy2-27,16,20,'#aaa292');rect(cx2-4,cy2-22,8,10,'#1a1612');rect(cx2-2,cy2-19,4,5,'#a08040');for(let k=0;k<6;k++)rect(cx2-10+k*2,cy2-30-k*2,20-k*4,2,'#3a3632')}
  if(b.deck){const [dx,dy,dw,dh]=b.deck,[ax,ay]=scr(dx*TS,dy*TS),W3=dw*TS,H3=dh*TS,ry=ay-58;   // lean-to over the back porch
    for(const xx of [ax+W3-6])for(const yy of [ry+30,ry+H3-6]){rect(xx-1,yy,6,ay+H3-yy-(yy<ry+60?H3-60:0),'#0e0b09');rect(xx,yy,4,ay+H3-yy-(yy<ry+60?H3-60:0)-1,'#6a5440');rect(xx,yy,1,ay+H3-yy-(yy<ry+60?H3-60:0)-1,'#86704e')}
    rect(ax-2,ry-2,W3+6,H3+4,'#120d0a');for(let k=0;k<W3+2;k+=5){const tn=['#4a4c4e','#46484a','#525456','#4e4a46'][(k*7)%4];rect(ax+k,ry,5,H3-4,tn);rect(ax+k,ry,1,H3-4,'#65686a')}
    for(let k=0;k<9;k++)rect(ax+(k*37)%(W3-14),ry+(k*53)%(H3-20),8+(k%3)*4,5+(k%2)*4,'rgba(122,70,38,.4)');rect(ax,ry+H3-4,W3+4,4,'#2e2a26');rect(ax,ry+H3-4,W3+4,1,'#6a625a')}
  const sd=b.doors.find(d=>d.side===1);
  if(sd&&b.porch){const x0=Math.max(b.x,sd.x-2),x1=Math.min(b.x+b.w-1,sd.x+2),[ax]=scr(x0*TS,0),pw=(x1-x0+1)*TS;rect(ax-2,yr-58,pw+4,10,'#0e0b09');rect(ax-1,yr-57,pw+2,8,'#46403a');rect(ax-1,yr-57,pw+2,1,'#625a52');for(let k=4;k<pw;k+=6)rect(ax+k,yr-56,1,6,'#2e2a26');
    for(const xx of [ax+1,ax+pw-5]){rect(xx-1,yr-49,5,82,'#0e0b09');rect(xx,yr-49,3,80,'#6a5440');rect(xx,yr-49,1,80,'#86704e')}rect(ax,yr+22,pw,2,'#5a4632')}
  if(sd&&b.awning){const [ax]=scr((sd.x-1)*TS,0),aw=3*TS;rect(ax-2,yr-62,aw+4,12,'#0e0b09');for(let k=0;k<aw;k+=8){rect(ax+k,yr-61,4,10,'#6a2a20');rect(ax+k+4,yr-61,4,10,'#a89a80')}rect(ax-2,yr-62,aw+4,2,'#3a3632');for(let k=0;k<aw;k+=4){const tl=hh(sd.x,k,3)<.3?R(2,5):1;rect(ax+k,yr-51,3,tl,(k>>2)%2?'#a89a80':'#6a2a20')}}
  for(const d of b.doors){const [dx,dy]=scr(d.x*TS,d.y*TS);if(d.side===0){rect(dx+3,dy-70,26,6,'#5b3a22');rect(dx+3,dy-70,26,1,'#7a5232');rect(dx+3,dy-64,26,2,'#2a1d14')}else if(d.side===2){rect(dx-6,dy-60,8,24,'#5b3a22');rect(dx-6,dy-60,8,1,'#7a5232')}else if(d.side===3){rect(dx+30,dy-60,8,24,'#5b3a22');rect(dx+30,dy-60,8,1,'#7a5232')}}}
function drawContainer(c){if(c.art==='Archway'){drawArchway(c);return}if(c.art){drawPiece(c.art,c.x,c.y+13,c.searched);return}const [x0,y0]=scr(c.x,c.y+12);lc.save();lc.translate(x0,y0);lc.scale(1.5,1.5);lc.translate(-x0,-y0);try{drawContainer0(c)}finally{lc.restore()}}
function drawContainer0(c){const [x,y]=scr(c.x,c.y+12),o=c.searched;
  const box=(w,h,col,top)=>{rect(x-w/2-1,y-h-1,w+2,h+2,'#0e0b09');rect(x-w/2,y-h,w,h,col);rect(x-w/2,y-h,w,2,top);rect(x-w/2,y-2,w,2,hex2(col,-26));rect(x+w/2-2,y-h,2,h,hex2(col,-18));rect(x-w/2,y-h,1,h,hex2(col,16))};
  rect(x-14,y,28,3,'rgba(0,0,0,.35)');
  switch(c.kind){
    case 'Cabinet':box(24,28,'#4e3624','#6a4a32');rect(x-10,y-24,9,18,o?'#0e0a08':'#5a3e28');rect(x+1,y-24,9,18,'#5a3e28');if(!o){rect(x-3,y-16,1,3,'#c0a060');rect(x+2,y-16,1,3,'#c0a060')}else{rect(x-14,y-24,3,18,'#5a3e28');rect(x-8,y-20,4,6,'#2a2a28')}rect(x-10,y-5,20,3,'#3a281a');break;
    case 'Icebox':box(22,32,'#6a4a2a','#8a6438');rect(x-10,y-29,20,11,'#5e4224');rect(x-10,y-16,20,12,'#5e4224');rect(x-10,y-18,20,1,'#2e2014');for(const yy of [-26,-21,-13,-8])rect(x+7,y+yy,2,2,'#c8a860');rect(x-9,y-29,1,25,'#8a6a40');if(o){rect(x-10,y-16,20,12,'#140e0a');rect(x-16,y-16,6,12,'#5e4224')}break;
    case 'Trunk':box(28,16,'#4a3a26','#6a5236');rect(x-14,y-18,28,4,'#5a4630');rect(x-14,y-18,28,1,'#7a6040');for(const xx of [-8,0,8])rect(x+xx,y-17,1,16,'#2e2216');for(const [xx,yy] of [[-14,-18],[12,-18],[-14,-4],[12,-4]])rect(x+xx,y+yy,2,3,'#b09050');rect(x-1,y-13,3,3,'#c8a860');if(o){rect(x-14,y-24,28,6,'#5a4630');rect(x-12,y-15,24,3,'#140e0a')}break;
    case 'Hay':for(const [x0,ww,yy] of [[-14,28,-4],[-12,24,-9],[-9,18,-14],[-5,10,-18]]){rect(x+x0-1,y+yy-1,ww+2,7,'#0e0b09');rect(x+x0,y+yy,ww,6,'#a08a4a')}for(let k=0;k<14;k++)rect(x+R(-12,10),y-R(2,18),R(2,4),1,fpick(['#c8b070','#7a6a3a']));if(o)rect(x-6,y-8,12,4,'#3a2e1a');break;
    case 'Feed bin':box(26,20,'#5a4a32','#76603e');rect(x-13,y-22,26,3,'#4a3a26');rect(x-6,y-14,12,6,'#c8b890');rect(x-4,y-12,8,2,'#3a2a1c');if(o)rect(x-12,y-26,24,4,'#4a3a26');break;
    case 'Cellar':rect(x-17,y-13,34,15,'#0e0b09');rect(x-16,y-12,15,13,o?'#0a0806':'#4a3420');rect(x+1,y-12,15,13,'#4a3420');for(let k=-14;k<16;k+=5)if(!o||k>0)rect(x+k,y-12,1,13,'#2e2014');rect(x-16,y-12,32,1,'#6a4c30');rect(x-1,y-12,2,13,'#2a1e14');if(!o){rect(x-4,y-7,2,3,'#7a7a72');rect(x+2,y-7,2,3,'#7a7a72')}else{rect(x-16,y-22,15,8,'#4a3420');rect(x-10,y-8,8,2,'#1a1410')}break;
    case 'Wagon':rect(x-28,y-24,56,16,'#0e0b09');rect(x-27,y-23,54,14,'#6a4a2a');rect(x-27,y-23,54,2,'#86643e');for(let k=-22;k<27;k+=8)rect(x+k,y-21,1,11,'#4a3018');rect(x-27,y-10,54,2,'#3a2a18');for(const wx of [-17,17]){rect(x+wx-7,y-10,14,14,'#0e0b09');rect(x+wx-6,y-9,12,12,'#3a2a18');rect(x+wx-4,y-7,8,8,'#5a4228');rect(x+wx-1,y-4,2,2,'#7a7a72')}rect(x+27,y-16,14,2,'#4a3018');if(o)rect(x-24,y-20,48,6,'#2a1e12');break;
    case 'Pew':rect(x-17,y-15,34,15,'#0e0b09');rect(x-16,y-14,32,4,'#5a3e28');rect(x-16,y-14,32,1,'#7a5a3a');rect(x-16,y-8,32,4,'#4e3624');rect(x-15,y-4,2,4,'#3a281a');rect(x+13,y-4,2,4,'#3a281a');if(o)rect(x-6,y-7,8,2,'#a89a80');break;
    case 'Desk':box(24,16,'#5a4430','#6e5640');rect(x-12,y-16,24,3,'#3a2a1c');rect(x+5,y-19,3,3,'#1a1a2a');rect(x-8,y-18,8,2,'#c8bca0');if(o)rect(x-10,y-12,20,3,'#140e0a');break;
    case 'Locker':box(20,34,'#4a4e50','#62676a');for(let k=0;k<4;k++)rect(x-6,y-28+k*3,12,1,'#2e3234');rect(x+5,y-16,2,4,'#8a8e90');if(o){rect(x-8,y-30,16,26,'#0c0b0b');rect(x-14,y-30,6,26,'#5a5e60')}for(let k=0;k<3;k++)rect(x-9+R(0,16),y-33+R(0,28),2,2,'#6a3a24');break;
    case 'Footlocker':box(26,14,'#3e4a3a','#556650');rect(x-2,y-10,4,4,'#a08050');rect(x-12,y-12,24,1,'#2a3428');rect(x-12,y-6,2,4,'#7a7a72');rect(x+10,y-6,2,4,'#7a7a72');if(o)rect(x-12,y-18,24,5,'#2a3428');break;
    case 'Shelf':box(24,30,'#3e2c1e','#54402c');for(const k of [10,20])rect(x-11,y-k,22,2,'#24180f');if(!o){rect(x-8,y-17,4,6,'#7a8a6a');rect(x-8,y-17,4,1,'#9aaa8a');rect(x+2,y-27,4,6,'#8a6a4a');rect(x+5,y-16,3,5,'#6a5a7a');rect(x-2,y-26,3,5,'#a89a80')}else rect(x-6,y-14,3,2,'#5a5650');break;
    case 'Dresser':box(28,22,'#553a28','#6e4e36');for(const k of [8,15])rect(x-12,y-k,24,1,'#2e2016');for(const k of [5,12,19])rect(x-1,y-k,2,1,'#c0a060');if(o){rect(x-11,y-14,22,5,'#0e0a08');rect(x-12,y-9,24,2,'#6e4e36')}break;
    case 'Table':rect(x-17,y-17,34,6,'#0e0b09');rect(x-16,y-16,32,4,'#6e4e32');rect(x-16,y-16,32,1,'#8e6a44');rect(x-16,y-13,32,1,'#4a3220');for(const k of [-15,12])rect(x+k,y-12,3,12,'#0e0b09'),rect(x+k+1,y-12,1,11,'#5a3e28');rect(x-4,y-20,5,4,'#c8bca0');rect(x-3,y-21,3,1,'#e8e0cc');rect(x+6,y-19,4,3,'#7a5a3a');break;
    case 'Chair':rect(x-7,y-24,14,13,'#0e0b09');rect(x-6,y-23,12,11,'#6a4a2e');for(const k of [-4,0,4])rect(x+k,y-22,1,9,'#4a3220');rect(x-8,y-12,16,4,'#0e0b09');rect(x-7,y-11,14,2,'#7a5636');rect(x-7,y-8,2,8,'#4a3220');rect(x+5,y-8,2,8,'#4a3220');break;
    case 'Armchair':rect(x-14,y-24,28,24,'#0e0b09');rect(x-13,y-23,26,10,'#6a2e28');rect(x-13,y-23,26,2,'#8a443a');rect(x-13,y-13,26,7,'#5a2620');rect(x-14,y-17,5,11,'#7a3a30');rect(x+9,y-17,5,11,'#7a3a30');rect(x-10,y-13,20,2,'#8a443a');rect(x-12,y-6,3,6,'#3a2418');rect(x+9,y-6,3,6,'#3a2418');break;
    case 'Rug':for(const [rw,col] of [[34,'#0e0b09'],[32,'#6a3a2a'],[26,'#8a5a3a'],[18,'#5a4a3a'],[10,'#a07a4a']]){const h2=Math.round(rw*.34);rect(x-rw/2,y-h2/2+2,rw,h2,col)}for(let k=-14;k<15;k+=4)rect(x+k,y+7,1,2,'#c8b090');break;
    case 'Bookshelf':box(26,36,'#3a2818','#54402c');for(const k of [12,24])rect(x-12,y-k,24,2,'#24180f');{const C=['#7a2a22','#2e4a3a','#6a5a2a','#3a3a5a','#8a6a3a','#5a2a3a'];for(const [row,yy] of [[0,-34],[1,-22],[2,-10]])for(let k=0;k<6;k++){const hh=7+((k*3+row)%3);rect(x-11+k*4,y+yy+(9-hh),3,hh,C[(k+row*2)%6])}}break;
    case 'Wardrobe':box(28,40,'#4a3020','#66442c');rect(x-12,y-36,11,32,'#553824');rect(x+1,y-36,11,32,'#553824');rect(x-1,y-36,2,32,'#2a1a10');rect(x-3,y-22,1,4,'#c0a060');rect(x+2,y-22,1,4,'#c0a060');rect(x-14,y-40,28,3,'#7a5434');break;
    case 'Stove':rect(x-11,y-20,22,20,'#0e0b09');rect(x-10,y-19,20,18,'#2e2c2a');rect(x-10,y-19,20,2,'#4a4844');rect(x-6,y-13,12,7,'#1a1816');rect(x-5,y-12,10,5,Math.floor(now*6)%2?'#c0501e':'#e8802a');rect(x-3,y-11,6,2,'#ffd27a');rect(x-3,y-40,6,21,'#0e0b09');rect(x-2,y-40,4,21,'#3a3836');rect(x-10,y-1,4,2,'#1a1816');rect(x+6,y-1,4,2,'#1a1816');break;
    case 'Washstand':box(22,16,'#5a4430','#6e5640');rect(x-9,y-21,18,5,'#0e0b09');rect(x-8,y-20,16,3,'#d8d4c8');rect(x-6,y-20,12,1,'#8aa0a8');rect(x+3,y-27,5,7,'#0e0b09');rect(x+4,y-26,3,5,'#d8d4c8');break;
    case 'IronBed':rect(x-13,y-38,26,40,'#0e0b09');rect(x-12,y-32,24,32,'#8a8068');rect(x-12,y-32,24,1,'#a89c80');rect(x-10,y-31,20,8,'#b8ae94');rect(x-10,y-31,20,1,'#d0c6aa');rect(x-10,y-24,20,1,'#7a7058');
      rect(x-12,y-19,24,18,'#5a4a44');for(let r=0;r<3;r++)for(let q=0;q<4;q++)if((r+q)%2)rect(x-12+q*6,y-19+r*6,6,6,['#6a3e34','#44505a','#6a6040'][r]);rect(x-12,y-19,24,1,'#7a6a60');rect(x+2,y-14,7,5,'rgba(50,30,20,.45)');rect(x-9,y-28,5,3,'rgba(90,60,30,.4)');
      for(const yy of [-40,-4]){rect(x-13,y+yy,26,1,'#6a665e');for(const k of [-13,-7,-1,5,12])rect(x+k,y+yy,1,8,'#4a463e');rect(x-14,y+yy-2,3,3,'#a08a4a');rect(x+12,y+yy-2,3,3,'#a08a4a')}break;
    case 'Range':box(30,20,'#2a2826','#44423e');rect(x-15,y-22,30,3,'#3a3834');for(const k of [-9,3]){rect(x+k,y-22,7,2,'#1a1816')}rect(x-12,y-16,10,10,'#1e1c1a');rect(x-12,y-16,10,1,'#4a4844');rect(x+1,y-16,11,10,'#1e1c1a');rect(x+1,y-16,11,1,'#4a4844');rect(x-8,y-12,3,1,'#8a8478');rect(x+5,y-12,3,1,'#8a8478');
      rect(x-15,y-37,30,4,'#0e0b09');rect(x-14,y-36,28,2,'#3a3834');for(const k of [-14,12])rect(x+k,y-34,2,12,'#24221f');rect(x+7,y-54,6,18,'#0e0b09');rect(x+8,y-54,4,18,'#3a3632');rect(x-9,y-28,9,6,'#0e0b09');rect(x-8,y-27,7,5,'#4e5c5e');rect(x-8,y-27,7,1,'#7a8a8a');for(let k=0;k<5;k++)rect(x-13+k*5,y-19+(k*3)%13,2,2,'#6a3a24');break;
    case 'ColdStove':rect(x-11,y-20,22,20,'#0e0b09');rect(x-10,y-19,20,18,'#2e2c2a');rect(x-10,y-19,20,2,'#4a4844');rect(x-6,y-13,12,7,'#0c0b0a');rect(x-5,y-8,10,2,'#6a645a');rect(x-3,y-50,6,31,'#0e0b09');rect(x-2,y-50,4,31,'#3a3836');rect(x-10,y-1,4,2,'#1a1816');rect(x+6,y-1,4,2,'#1a1816');for(let k=0;k<4;k++)rect(x-8+k*5,y-16+(k*5)%9,2,2,'#6a3a24');break;
    case 'Piano':rect(x-20,y-36,40,36,'#0e0b09');rect(x-19,y-35,38,34,'#3e2416');rect(x-19,y-35,38,2,'#6a4228');rect(x-16,y-30,14,10,'#4a2c1a');rect(x+2,y-30,14,10,'#4a2c1a');rect(x-16,y-30,14,1,'#5e3a22');rect(x+2,y-30,14,1,'#5e3a22');rect(x-20,y-17,40,6,'#0e0b09');rect(x-19,y-16,38,4,'#c8bc9c');for(let k=-18;k<19;k+=3)rect(x+k,y-16,1,4,'#6a604c');for(const k of [-17,-14,-8,-5,-2,4,7,13])rect(x+k,y-16,2,2,'#14100c');rect(x+10,y-13,3,1,'#14100c');
      rect(x-18,y-10,3,10,'#2e1a10');rect(x+15,y-10,3,10,'#2e1a10');rect(x-6,y-40,9,6,'#0e0b09');rect(x-5,y-39,7,4,'#b8ae90');rect(x-4,y-38,5,1,'#5a5040');break;
    case 'Sofa':rect(x-22,y-24,44,24,'#0e0b09');rect(x-21,y-23,42,11,'#3e4a3c');rect(x-21,y-23,42,2,'#5a6854');rect(x-19,y-12,38,8,'#4a5846');rect(x-19,y-12,38,1,'#667460');rect(x-1,y-12,1,8,'#2e382c');rect(x-22,y-17,5,14,'#465442');rect(x+17,y-17,5,14,'#465442');rect(x-22,y-17,5,1,'#667460');rect(x+17,y-17,5,1,'#667460');rect(x+6,y-10,6,4,'#8a7e62');rect(x+7,y-9,3,1,'#b0a486');rect(x-20,y-4,3,4,'#2a1a10');rect(x+17,y-4,3,4,'#2a1a10');break;
    case 'Plant':rect(x-7,y-10,14,10,'#0e0b09');rect(x-6,y-9,12,9,'#8a4a2a');rect(x-6,y-9,12,2,'#a85e36');for(const [dx,dy,w2] of [[-9,-22,6],[-5,-27,5],[1,-29,5],[4,-23,6],[-2,-19,6],[-8,-15,5],[4,-16,5]]){rect(x+dx,y+dy,w2,3,'#2e5a2a');rect(x+dx+1,y+dy,w2-2,1,'#4a8a3e')}break;
    case 'Clock':box(14,44,'#4a2e1c','#66402a');rect(x-5,y-40,10,10,'#0e0b09');rect(x-4,y-39,8,8,'#e0d8c0');rect(x,y-38,1,4,'#1a1410');rect(x,y-35,3,1,'#1a1410');rect(x-3,y-26,6,16,'#2a1a10');{const sw=Math.round(Math.sin(now*3.1)*2);rect(x-1+sw,y-24,2,9,'#c0a060');rect(x-2+sw,y-16,4,3,'#d8b870')}break;
    default:box(24,18,'#5a4430','#725840');rect(x-12,y-10,24,2,'#3a2a1c');rect(x-2,y-18,3,18,'#3a2a1c');for(const k of [-10,9])rect(x+k,y-16,2,2,'#7a7a72');if(o){rect(x-12,y-22,24,5,'#3a2a1c');rect(x-10,y-16,20,4,'#140e0a')}}
  if(!o&&Math.floor(now*1.5+c.x)%5===0){rect(x+8,y-12,1,1,'#fff2c8');rect(x+7,y-11,3,1,'rgba(255,240,200,.5)')}}
function drawStation(s){if(s.vell){drawVell(s);return}if(s.noDraw||s.kind==='chest'&&!chestUse(s.home))return;if(s.art){drawPiece(s.art,s.x,s.y+13);return}const [x0,y0]=scr(s.x,s.y+12);lc.save();lc.translate(x0,y0);lc.scale(1.4,1.4);lc.translate(-x0,-y0);try{drawStation0(s)}finally{lc.restore()}}
function drawStation0(s){const [x,y]=scr(s.x,s.y+12);if(s.kind!=='bounty')rect(x-22,y,44,3,'rgba(0,0,0,.35)');
  if(s.kind==='bench'){rect(x-23,y-19,46,7,'#0e0b09');rect(x-22,y-18,44,5,'#6a4a2e');rect(x-22,y-18,44,1,'#86643e');rect(x-22,y-13,44,2,'#3a2818');rect(x-20,y-12,3,12,'#3a2818');rect(x+17,y-12,3,12,'#3a2818');rect(x-20,y-5,40,2,'#2e2014');
    rect(x-15,y-23,10,4,'#7a7a76');rect(x-15,y-23,10,1,'#9a9a96');rect(x+2,y-21,13,2,'#5a5a58');rect(x+8,y-25,4,4,'#a83a1e');rect(x+16,y-24,4,6,'#4a4a48');rect(x+17,y-26,2,2,'#6a6a68');rect(x-4,y-21,2,2,'#c0a060')}
  else if(s.kind==='stash'){rect(x-21,y-21,23,21,'#0e0b09');rect(x-20,y-20,21,20,'#5a4028');rect(x-20,y-20,21,2,'#74563a');rect(x-10,y-20,2,20,'#3a2a1c');rect(x-20,y-11,21,1,'#3a2a1c');rect(x+1,y-14,19,14,'#4e3824');rect(x+1,y-14,19,2,'#6a4c32');rect(x+10,y-14,1,14,'#3a2a1c');
    for(let k=0;k<Math.min(8,stash/7|0);k++)rect(x-17+k*4,y-25+(k%2),3,5,['#7a7a76','#6a6a66','#8a8a86'][k%3]);rect(x-21,y-8,42,1,'#8a7a52')}
  else if(s.kind==='market'){rect(x-26,y-13,52,3,'rgba(0,0,0,.35)');rect(x-24,y-22,48,8,'#0e0b09');rect(x-23,y-21,46,6,'#6a4c32');rect(x-23,y-21,46,1,'#8a6a44');
    rect(x-20,y-24,40,2,'#3a2c20');rect(x-9,y-14,18,14,'#0e0b09');rect(x-8,y-13,16,12,'#7a6040');rect(x-8,y-13,16,1,'#9a7c52');rect(x-8,y-17,16,3,'#cfc4a8');rect(x-6,y-16,12,1,'#8a7a5c')}
  else if(s.kind==='chest'){const full=chestCount(s.home);rect(x-17,y-19,34,20,'#0e0b09');rect(x-16,y-18,32,18,'#5a3e26');rect(x-16,y-18,32,7,'#6e4c2e');rect(x-16,y-18,32,1,'#8e6840');rect(x-16,y-11,32,1,'#2a1a10');rect(x-12,y-18,3,18,'#3a3a38');rect(x+9,y-18,3,18,'#3a3a38');rect(x-12,y-18,1,18,'#6a6a66');rect(x+9,y-18,1,18,'#6a6a66');rect(x-3,y-13,6,6,'#0e0b09');rect(x-2,y-12,4,4,full?'#c8a050':'#8a8a84');rect(x-16,y-1,32,1,'#2e1e12')}
  else if(s.kind==='water'&&!s.settle&&!s.way){ // Warwick's iron hand pump and its bucket
    rect(x-13,y-4,26,6,'#0e0b09');rect(x-12,y-3,24,4,'#5a564c');rect(x-12,y-3,24,1,'#78746a');rect(x-5,y-31,10,28,'#0e0b09');rect(x-4,y-30,8,27,'#3e4a44');rect(x-4,y-30,2,27,'#5e6e66');rect(x-6,y-34,12,5,'#0e0b09');rect(x-5,y-33,10,3,'#4e5c54');rect(x-1,y-38,3,5,'#4e5c54');
    rect(x-17,y-37,17,4,'#0e0b09');rect(x-16,y-36,16,2,'#6a5238');rect(x-18,y-36,4,15,'#0e0b09');rect(x-17,y-35,2,13,'#6a5238');rect(x+4,y-24,10,5,'#0e0b09');rect(x+4,y-23,9,3,'#4e5c54');rect(x+10,y-21,3,4,'#3e4a44');rect(x+11,y-17,1,6,'#9ab8c0');
    rect(x+5,y-11,13,12,'#0e0b09');rect(x+6,y-10,11,10,'#6a6a66');rect(x+6,y-10,11,2,'#4a6a74');rect(x+6,y-5,11,1,'#4a4a48')}
  else if(s.kind==='water'){const sp=STRUCT_SPR.well,w=sp.lw*1.05,h=sp.lh*1.05;lc.drawImage(sp,x-w/2,y-h+6,w,h)}
  else if(s.kind==='bounty'){} // the notice board itself is drawn as a building piece
  else if(s.kind==='vault'){rect(x-15,y-25,30,26,'#0e0b09');rect(x-14,y-24,28,24,'#4a4e50');rect(x-14,y-24,28,2,'#6e7476');rect(x-11,y-20,22,17,'#3a3e40');rect(x-3,y-15,7,7,'#0e0b09');rect(x-2,y-14,5,5,'#b09a5a');rect(x+7,y-14,2,6,'#8a8a84')}
  else{rect(x-13,y-37,26,37,'#0e0b09');rect(x-12,y-36,24,36,'#3a3a30');rect(x-10,y-34,20,32,'#4a4f3a');for(let k=0;k<5;k++)rect(x-10,y-26+k*5,20,1,'#3e4230');rect(x-10,y-34,20,8,'#bfb39a');rect(x-10,y-34,20,1,'#d8ccb2');rect(x-10,y-27,20,1,'#8a8070');rect(x-10,y-22,20,2,'#5a6048')}}
function drawTorch(t){const [x0,y0]=scr(t.x,t.y);lc.save();lc.translate(x0,y0);lc.scale(1.6,1.6);lc.translate(-x0,-y0);try{drawTorch0(t)}finally{lc.restore()}}
function drawTorch0(t){const [x,y]=scr(t.x,t.y);if(t.lamp){rect(x-2,y-1,6,2,'rgba(0,0,0,.35)');rect(x-1,y-46,3,46,'#140e0a');rect(x,y-46,1,46,'#4a3624');rect(x-1,y-47,12,2,'#140e0a');rect(x,y-47,10,1,'#5a4430');rect(x+7,y-45,1,3,'#2a2420');const fl=.85+Math.random()*.15;rect(x+4,y-42,7,10,'#140e0a');rect(x+5,y-41,5,8,`rgb(${240*fl|0},${178*fl|0},90)`);rect(x+5,y-41,5,1,'#fff0c0');rect(x+7,y-41,1,8,'#c8803a');rect(x+3,y-43,9,1,'#3a3632');rect(x+5,y-44,5,1,'#3a3632');rect(x+4,y-33,7,1,'#3a3632');return}rect(x-1,y-26,3,26,'#2a1d12');rect(x,y-26,1,26,'#4a3420');rect(x-3,y-26,7,3,'#3a2a1c');const fl=Math.random(),h2=fl>.5?1:0;
  rect(x-2,y-33,5,7,'#c0501e');rect(x-1,y-35-h2,3,9,'#e8802a');rect(x,y-37-h2,1,6,'#ffd27a');rect(x-1,y-30,3,2,'#fff0b0');if(fl>.8)rect(x+R(-2,2),y-40,1,1,'#ffb050')}
function drawFire(){const [x,y]=scr(FIRE.x,FIRE.y);rect(x-16,y+2,32,4,'rgba(0,0,0,.35)');for(let k=0;k<10;k++){const a=k/10*6.28,sx=Math.round(x+Math.cos(a)*11),sy=Math.round(y+Math.sin(a)*6);rect(sx-2,sy-2,5,4,'#4a4440');rect(sx-2,sy-2,5,1,'#6a6460')}
  rect(x-8,y-2,16,3,'#3a2414');rect(x-6,y-4,3,6,'#2a1a0e');rect(x+3,y-4,3,6,'#2a1a0e');
  for(let k=0;k<12;k++){const fx=x-5+R(0,10),hgt=R(4,14);rect(fx,y-1-hgt,R(1,3),hgt,k%3===0?'#ffd27a':k%2?'#ff9a3a':'#d8501e')}rect(x-3,y-3,6,3,'#fff0b0');for(let k=0;k<3;k++)rect(x+R(-6,6),y-18-R(0,10),1,1,'#ffb050')}
function drawIconItem(it){const [x,y]=scr(it.x,it.y);rect(x-10,y+5,20,3,'rgba(0,0,0,.35)');lc.drawImage(itemIcon(it.kind),x-13,y-17);if(it.kind==='pack'&&Math.floor(now*2)%2){rect(x+9,y-16,1,3,'#fff2c8');rect(x+8,y-15,3,1,'#fff2c8')}}
function drawItem(it){const [x,y]=scr(it.x,it.y);rect(x-8,y+3,16,2,'rgba(0,0,0,.35)');
  if(it.kind==='machete'){for(let i=0;i<16;i++){rect(x-8+i,y+2-(i>>1),1,3,'#0e0b09');rect(x-8+i,y+3-(i>>1),1,1,i<5?'#4a3020':'#b8b8b4')}rect(x-3,y,8,1,'#e0e0dc')}
  else if(it.kind==='pipe'){for(let i=0;i<16;i++){rect(x-8+i,y+1-(i>>2),1,3,'#0e0b09');rect(x-8+i,y+2-(i>>2),1,1,'#6c6f72')}rect(x+6,y-3,3,3,'#5a5c5e')}
  else{const c=it.kind==='rounds'?'#c8a050':'#7a7a76';for(const [a,b] of [[-6,0],[-1,-2],[4,1],[0,2]]){rect(a+x-1,b+y-1,5,4,'#0e0b09');rect(a+x,b+y,3,2,c);rect(a+x,b+y,3,1,hex2(c,30))}}
  if(Math.floor(now*2)%2){rect(x+6,y-6,1,3,'#fff2c8');rect(x+5,y-5,3,1,'#fff2c8')}}
function visPoly(ox,oy,Rad){const pts=[],N=360;for(let k=0;k<N;k++){const a=k/N*Math.PI*2,dx=Math.cos(a),dy=Math.sin(a);let mx=Math.floor(ox/TS),my=Math.floor(oy/TS);const ddx=Math.abs(TS/dx),ddy=Math.abs(TS/dy);let sx,sy,stx,sty;
    if(dx<0){stx=-1;sx=(ox-mx*TS)/-dx}else{stx=1;sx=((mx+1)*TS-ox)/(dx||1e-9)}if(dy<0){sty=-1;sy=(oy-my*TS)/-dy}else{sty=1;sy=((my+1)*TS-oy)/(dy||1e-9)}
    let dd=0,hit=false,cropN=0,yStep=0;for(let g=0;g<40;g++){if(sx<sy){dd=sx;sx+=ddx;mx+=stx;yStep=0}else{dd=sy;sy+=ddy;my+=sty;yStep=1}if(dd>Rad)break;const t=tAt(mx,my);if(t===T.WALL&&!BROKE.has(idx(mx,my))||t===T.PAL||t===T.STRUCT||(t===T.DOOR&&!doorOpen[idx(mx,my)])){hit=true;break}if(t===T.CROP&&++cropN>=3){hit=true;break}}
    if(hit&&yStep&&dy<0){const hb=buildings[bIdx[idx(mx,my)]];if(hb&&hb.face&&dd<Rad&&(my===hb.y+hb.h-1||hb.wingB&&my===hb.wingB.y+hb.wingB.h-1)){const hx=ox+dx*dd,L=pts.front||(pts.front=new Map());L.set(hb,1);if(hb.wingB)L.set(hb.wingB,1)}}   // where you can see a house front
    const L2=hit?Math.min(Rad,dd+(dy<0?62+WEX:12)):Rad;pts.push(ox+dx*L2,oy+dy*L2)}return pts}

