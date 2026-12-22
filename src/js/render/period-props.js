// ---------- 1932, left to rot: period cars, signs, poles, pumps and windmills, drawn at 2 px per world unit ----------
const W2=(()=>{
let PROP_ART_SEED=1;
const mk2=(w,h,fn)=>{const c=document.createElement('canvas');c.width=w*2;c.height=h*2;const g=c.getContext('2d');
  const f=(x,y,ww,hh,col)=>{g.fillStyle=col;g.fillRect(Math.round(x*2)/1,Math.round(y*2)/1,Math.max(1,Math.round(ww*2)),Math.max(1,Math.round(hh*2)))};
  // f works in world units; p works in pixels (half units). Keep authored wear stable between launches.
  const p=(x,y,col,ww=1,hh=1)=>{g.fillStyle=col;g.fillRect(x,y,ww,hh)};
  let seed=(Math.imul(w,73856093)^Math.imul(h,19349663)^Math.imul(PROP_ART_SEED++,83492791))>>>0;
  const random=Math.random;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  try{fn(f,p,g)}finally{Math.random=random}
  // Fine material grain and edge falloff unite the old code-built props with the rebuilt world.
  const im=g.getImageData(0,0,c.width,c.height),d=im.data;
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){const i=(y*c.width+x)*4;if(d[i+3]<8)continue;
    let n=(faPropHash(x,y,w,h)-.5)*7;
    const edge=Math.min(x,y,c.width-1-x,c.height-1-y),shade=edge<2?-5:0;
    d[i]=Math.max(0,Math.min(255,d[i]+n+shade));d[i+1]=Math.max(0,Math.min(255,d[i+1]+n*.88+shade));d[i+2]=Math.max(0,Math.min(255,d[i+2]+n*.72+shade));
  }g.putImageData(im,0,0);c.lw=w;c.lh=h;return c};
function faPropHash(x,y,w,h){let n=Math.imul((x+1)^Math.imul(w+3,0x9e3779b1),0x85ebca6b);n=Math.imul(n^((y+1)+Math.imul(h+7,0x27d4eb2d)),0xc2b2ae35);n^=n>>>16;return(n>>>0)/4294967295}
const shade=(h,k)=>hex2(h,k);
const ell=(p,cx,cy,rx,ry,col)=>{for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x+.5-cx)/rx)**2+((y+.5-cy)/ry)**2<=1)p(x,y,col)};
const rustify=(p,x0,y0,w,h,n,cols)=>{for(let k=0;k<n;k++){const x=x0+Math.random()*w|0,y=y0+Math.random()*h|0,r=1+Math.random()*3;ell(p,x,y,r*1.3,r,cols[Math.random()*cols.length|0])}};
const MOSSC=['#2e4422','#3d5a2a','#4a6a32','#5a7a3c'];
// ---- Model A-era cars: long hood, separate fenders and running boards, upright cab, spare on the back
const CAR_COLS=['#1e1c1a','#2e3a2a','#4a1e1c','#1e2838','#4a4232'];
function wheel(p,cx,cy,r,flat){ell(p,cx,cy+(flat?1:0),r,r-(flat?1:0),'#0e0c0b');ell(p,cx,cy,r-2,r-2-(flat?1:0),'#1e1a18');for(let a=0;a<12;a++){const t=a/12*6.283;for(let k=2;k<r-2;k++)p(Math.round(cx+Math.cos(t)*k),Math.round(cy+Math.sin(t)*k*.95),'#5a4a3a')}ell(p,cx,cy,2.5,2.5,'#6a5a46');p(cx-1,cy-1,'#8a7a5a')}
function carH(col){const C=col,CL=shade(col,22),CD=shade(col,-14),CDD=shade(col,-26);return mk2(72,50,(f,p)=>{
    // ground shadow
    for(let y=88;y<98;y++)for(let x=6;x<138;x++)if(((x-72)/66)**2+((y-93)/5)**2<1)p(x,y,'rgba(0,0,0,.42)');
    // running board between the fenders
    p(38,74,'#1a1714',66,4);p(38,74,'#2e2a26',66,1);
    // body: hood (front, left), cab, rear deck
    for(let y=52;y<72;y++)p(14,y,y<55?CL:y>67?CD:C,38,1);for(let x=18;x<50;x+=3)p(x,56,CDD,1,8);
    for(let y=40;y<74;y++)p(50,y,y<43?CL:y>70?CD:C,70,1);p(50,40,CDD,1,34);p(84,44,CDD,1,28);p(118,40,CDD,1,34);p(78,58,'#a89a7a',4,1);p(112,58,'#a89a7a',4,1);
    for(let y=48;y<72;y++)p(118,y,y>68?CD:C,10,1);
    // windows on the near side, glass long gone
    for(const [x0,x1] of [[54,82],[88,116]]){p(x0,44,'#0c0e10',x1-x0,12);p(x0,44,'#2a3438',x1-x0,1);if(Math.random()<.5)p(x0+3,47,'#3a4a52',4,2)}
    // roof seen from above, and the windscreen frame
    for(let y=22;y<40;y++)p(52+(y<24?2:0),y,y<25?CL:y>36?CD:C,66-(y<24?4:0),1);p(48,26,'#0c0e10',4,16);p(47,24,CD,1,20);
    // radiator shell and grille, headlamps on stalks
    p(6,46,'#3a3632',10,26);p(7,47,'#8a8070',8,24);for(let x=8;x<14;x+=2)p(x,48,'#2a2622',1,22);p(9,43,'#a89a7a',4,3);
    for(const hx of [18]){ell(p,hx,47,4,4,'#0e0c0b');ell(p,hx,47,3,3,'#8a8070');ell(p,hx-1,46,1.5,1.5,'#d8d0b0');p(hx,51,'#1a1714',1,6)}
    p(2,66,'#5a5650',4,8);p(130,64,'#5a5650',6,8);
    // fenders swoop over the wheels into the running board
    for(const [fx,fw] of [[10,38],[92,40]]){for(let x=0;x<fw;x++){const t=x/fw,top=Math.round(76-Math.sin(t*3.1416)*18);for(let y=top;y<80;y++)p(fx+x,y,y<top+2?CL:y>76?CDD:CD)}}
    // wheels with wire spokes, sunk and flat
    wheel(p,28,84,12,true);wheel(p,112,84,12,Math.random()<.6);
    // spare on the back
    wheel(p,134,58,10,false);p(128,56,'#2a2622',4,4);
    // decades of rust, broken glass, moss on the flat surfaces, weeds through the wheels
    rustify(p,14,40,110,36,26,['#6a3a1e','#7a4a24','#5a2e14','#8a5a2a']);
    for(let k=0;k<70;k++)p(52+Math.random()*64|0,22+Math.random()*16|0,MOSSC[Math.random()*4|0]);for(let k=0;k<30;k++)p(16+Math.random()*34|0,52+Math.random()*3|0,MOSSC[Math.random()*4|0]);
    for(let k=0;k<5;k++){let x=10+Math.random()*120|0;for(let y=96;y>60+Math.random()*16;y--){if(Math.random()<.85)p(x,y,'#2e4422');if(y%3===0)p(x+1,y,'#4a6a32');if(Math.random()<.2)x+=Math.random()<.5?1:-1}}})}
function carV(col){const C=col,CL=shade(col,22),CD=shade(col,-14),CDD=shade(col,-26);return mk2(38,78,(f,p)=>{
    for(let y=140;y<154;y++)for(let x=4;x<72;x++)if(((x-38)/34)**2+((y-147)/7)**2<1)p(x,y,'rgba(0,0,0,.42)');
    // spare tyre at the back (top), rear deck, cab roof, windscreen, long hood, radiator facing us
    wheel(p,38,14,10,false);
    for(let y=22;y<40;y++)p(16,y,C,44,1);for(let y=36;y<98;y++)p(12,y,y<40?CL:C,52,1);p(12,36,CL,1,62);p(63,36,CDD,1,62);
    for(let y=40;y<92;y++)p(16,y,y<43?CL:y>88?CD:C,44,1);
    p(16,92,'#0c0e10',44,8);p(15,91,CD,46,1);
    for(let y=100;y<132;y++)p(22,y,C,32,1);p(37,100,CDD,2,32);for(let y=104;y<128;y+=4){p(23,y,CD,4,1);p(49,y,CD,4,1)}
    p(24,130,'#3a3632',28,16);p(25,131,'#8a8070',26,14);for(let x=27;x<50;x+=2)p(x,132,'#2a2622',1,12);p(35,127,'#a89a7a',6,3);
    for(const hx of [14,62]){ell(p,hx,128,4.5,4.5,'#0e0c0b');ell(p,hx,128,3.5,3.5,'#8a8070');ell(p,hx-1,127,1.5,1.5,'#d8d0b0')}
    p(20,146,'#5a5650',36,3);
    // fenders and wheels at the four corners
    for(const [wy,ry] of [[48,0],[118,0]])for(const s of [-1,1]){const wx=s<0?8:68;for(let y=wy-14;y<wy+12;y++)for(let x=-6;x<=6;x++){const yy=(y-wy)/13;if(x*x/36+yy*yy<1)p(wx+x,y,y<wy-10?CL:CD)}ell(p,wx,wy+8,5,6,'#0e0c0b')}
    p(4,62,'#1a1714',6,44);p(66,62,'#1a1714',6,44);
    rustify(p,12,22,52,110,24,['#6a3a1e','#7a4a24','#5a2e14','#8a5a2a']);
    for(let k=0;k<90;k++)p(16+Math.random()*44|0,40+Math.random()*50|0,MOSSC[Math.random()*4|0]);
    for(let k=0;k<4;k++){let x=6+Math.random()*64|0;for(let y=154;y>120+Math.random()*20;y--){if(Math.random()<.85)p(x,y,'#2e4422');if(Math.random()<.2)x+=Math.random()<.5?1:-1}}})}
const CARS2=CAR_COLS.map(c=>[carH(c),carV(c)]);
// ---- signs: paint faded onto a weathered board above a shop door
const SIGN_NAMES=['GENERAL STORE','FEED & SEED','DRUGS','HARDWARE','MERCANTILE','CAFE','BARBER','BANK','HOTEL','POST OFFICE','GARAGE','PICTURE SHOW','DRY GOODS','BAKERY','SALOON'];
function signBoard(text,seed){const r=seeded(seed),w=Math.max(40,text.length*5+10);return mk2(w,12,(f,p,g)=>{
    const wood=['#4a3420','#3e2c1a','#54402a'][r()*3|0];p(0,0,'#140e0a',w*2,24);for(let y=2;y<22;y+=5)p(2,y,shade(wood,(r()*12|0)-6),w*2-4,5);for(let y=6;y<22;y+=5)p(2,y,'#24180f',w*2-4,1);
    g.font='bold 15px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(20,14,10,.6)';g.fillText(text,w+1,13);g.fillStyle=['#c8b890','#b8a070','#a8b0a0','#c0a080'][r()*4|0];g.globalAlpha=.85;g.fillText(text,w,12);g.globalAlpha=1;
    // peeling: knock holes out of the paint
    const im=g.getImageData(0,0,w*2,24);for(let k=0;k<w*3;k++){const x=r()*w*2|0,y=4+r()*16|0,o=(y*w*2+x)*4;if(im.data[o]>120){im.data[o]=im.data[o+1]=im.data[o+2]=50}}g.putImageData(im,0,0);
    if(r()<.4){g.fillStyle='#0e0a08';g.beginPath();g.moveTo(w*2-2,0);g.lineTo(w*2-2-r()*20,24);g.lineTo(w*2-2,24);g.fill()}})}
// ---- telephone pole: crossarm, glass insulators
const POLE=mk2(20,78,(f,p)=>{p(17,4,'#140e0a',6,152);p(18,4,'#4a3624',4,152);p(18,4,'#5e4630',1,152);for(let y=20;y<150;y+=9)p(19,y,'#3a2a1c',2,1);
  p(0,12,'#140e0a',40,6);p(1,13,'#4e3a26',38,4);p(1,13,'#644c34',38,1);for(const x of [3,11,27,35]){p(x,8,'#2e4a4e',3,5);p(x,8,'#7aa0a0',1,2)}
  for(let y=110;y<156;y+=2)if(Math.random()<.4)p(17+(Math.random()*6|0),y,MOSSC[Math.random()*4|0]);p(10,152,'rgba(0,0,0,.4)',20,4)});
// ---- visible-glass gas pump, globe on top
const PUMP=mk2(14,44,(f,p)=>{p(4,84,'rgba(0,0,0,.4)',22,4);p(6,40,'#140e0a',16,46);p(7,40,'#7a2a20',14,44);p(7,40,'#9a3a2a',2,44);p(19,40,'#5a1e16',2,44);rustify(p,7,40,14,44,10,['#5a3a1e','#6a4a2a']);
  p(7,62,'#2a2420',14,6);p(9,63,'#c8b890',10,3);p(5,20,'#140e0a',18,22);p(6,21,'#4a5a5a',16,20);p(7,22,'#7a9090',4,18);for(let y=24;y<40;y+=4)p(6,y,'#2a3434',16,1);
  ell(p,14,12,7,7,'#140e0a');ell(p,14,12,6,6,'#c8b8a0');ell(p,12,10,2,2,'#f0e8d8');p(9,11,'#7a2a20',10,2);p(22,44,'#2a2420',3,22);p(24,60,'#1a1612',2,8)});
// ---- farm windmill on a lattice tower
function windmill(rot){return mk2(48,120,(f,p,g)=>{const cx=48;
    for(let y=228;y<240;y++)p(20,y,'rgba(0,0,0,.4)',56,1);
    g.strokeStyle='#2a2420';g.lineWidth=3;g.beginPath();g.moveTo(30,236);g.lineTo(44,70);g.moveTo(66,236);g.lineTo(52,70);g.stroke();
    g.strokeStyle='#5a5650';g.lineWidth=1.4;g.beginPath();g.moveTo(30,236);g.lineTo(44,70);g.moveTo(66,236);g.lineTo(52,70);for(let k=0;k<7;k++){const y=230-k*24,t=k/7,l=30+t*14,r2=66-t*14,y2=y-24,l2=30+(k+1)/7*14,r3=66-(k+1)/7*14;g.moveTo(l,y);g.lineTo(r3,y2);g.moveTo(r2,y);g.lineTo(l2,y2);g.moveTo(l,y);g.lineTo(r2,y)}g.stroke();
    g.fillStyle='#3a3632';g.fillRect(42,62,12,10);g.fillStyle='#5a5650';g.fillRect(52,58,26,4);g.beginPath();g.moveTo(78,50);g.lineTo(92,48);g.lineTo(92,76);g.lineTo(78,70);g.closePath();g.fillStyle='#6a5a4a';g.fill();g.strokeStyle='#2a2420';g.lineWidth=1;g.stroke();
    for(let k=0;k<16;k++){const a=rot+k/16*6.283;g.strokeStyle=k%2?'#7a7468':'#5a564e';g.lineWidth=3.4;g.beginPath();g.moveTo(cx+Math.cos(a)*6,60+Math.sin(a)*6);g.lineTo(cx+Math.cos(a)*34,60+Math.sin(a)*34);g.stroke()}
    g.strokeStyle='#3a3632';g.lineWidth=2;g.beginPath();g.arc(cx,60,34,0,6.283);g.stroke();g.beginPath();g.arc(cx,60,20,0,6.283);g.stroke();g.fillStyle='#2a2420';g.beginPath();g.arc(cx,60,5,0,6.283);g.fill();
    if(Math.random()<.5){g.fillStyle='#0a0908';g.fillRect(cx+16,40,8,14)}})}
const MILLS=[0,1,2,3].map(k=>windmill(k/4*6.283/16));
return{CARS2,signBoard,SIGN_NAMES,POLE,PUMP,MILLS};
})();

