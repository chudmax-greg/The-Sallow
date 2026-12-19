// ---------- characters: 64px modular body with procedural faces (44x70 cell, foot at y68) ----------
const CW=44,CH=70;
const SCc=document.createElement('canvas');SCc.width=CW;SCc.height=CH;const scx=SCc.getContext('2d');
const SLc=document.createElement('canvas');SLc.width=CW;SLc.height=CH;const slx=SLc.getContext('2d');
let MIR=false;
let POSEX=0,POSEY=0;
let CLEAN_ART=false; // true while painting in the new style: no speckle, so the finish can shade in clean bands
let HEAD_AT=null; // where the full-size head goes (characters/head-art.js); set by paintChar, used by HY.make
function sp(x,y,w,h,c){scx.fillStyle=c;scx.fillRect((MIR?CW-x-w:x)+POSEX,y+POSEY,w,h)}
function clr(x,y){scx.clearRect((MIR?CW-1-x:x)+POSEX,y+POSEY,1,1)}
function seeded(s){let t=s>>>0;return()=>{t=t+0x6D2B79F5|0;let r=Math.imul(t^t>>>15,1|t);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296}}
const th=(x,y)=>(((x*73856093)^(y*19349663))>>>0)%997/997;
const RAMP=c=>({L:hex2(c,18),B:c,D:hex2(c,-18),DD:hex2(c,-36)});
function fillRows(rows,r,tex){for(const [y,x0,w] of rows){sp(x0,y,w,1,r.B);sp(x0,y,1,1,r.L);if(w>2)sp(x0+w-1,y,1,1,r.D);if(w>8)sp(x0+w-2,y,1,1,r.D);if(tex&&!CLEAN_ART)for(let x=x0+1;x<x0+w-2;x++)if(th(x,y)<tex)sp(x,y,1,1,r.D)}}
const box=(x,y,w,h)=>{const o=[];for(let i=0;i<h;i++)o.push([y+i,x,w]);return o};
const rowsRange=(y0,y1,x,w)=>box(x,y0,w,y1-y0+1);
function faceOf(L,seed){const r=seeded(((L.seed||seed||1)^0x2c9277)>>>0),pk=a=>a[Math.floor(r()*a.length)];
  const f={shape:pk(FACE_SHAPES),eyes:pk(FACE_EYES),brows:pk(FACE_BROWS),nose:pk(FACE_NOSES),mouth:pk(FACE_MOUTHS),bigEars:r()<.3,sp:r()<.35?1:0,mole:r()<.3?[2+Math.floor(r()*10),8+Math.floor(r()*5)]:null,cleft:r()<.25,socket:r(),noNose:r(),cheek:r(),skull:r(),bite:r()};
  if(L.fshape)f.shape=L.fshape;if(L.feyes)f.eyes=L.feyes;if(L.fbrows)f.brows=L.fbrows;if(L.fnose)f.nose=L.fnose;if(L.fmouth)f.mouth=L.fmouth;return f}
function headRows(shape,fem,gaunt,side){
  let R0;
  if(side)R0=[[0,4,7],[1,2,10],[2,1,12],[3,1,13],[4,0,14],[5,0,14],[6,1,13],[7,1,13],[8,0,14],[9,0,14],[10,1,13],[11,1,12],[12,2,10],[13,2,8],[14,3,5]];
  else{const m={oval:[[0,4,6],[1,2,10],[2,1,12],[3,0,14],[4,0,14],[5,0,14],[6,0,14],[7,0,14],[8,0,14],[9,0,14],[10,1,12],[11,1,12],[12,2,10],[13,3,8],[14,5,4]],
    round:[[0,4,6],[1,2,10],[2,1,12],[3,0,14],[4,0,14],[5,0,14],[6,0,14],[7,0,14],[8,0,14],[9,0,14],[10,0,14],[11,1,12],[12,1,12],[13,2,10],[14,4,6]],
    square:[[0,3,8],[1,1,12],[2,0,14],[3,0,14],[4,0,14],[5,0,14],[6,0,14],[7,0,14],[8,0,14],[9,0,14],[10,0,14],[11,0,14],[12,0,14],[13,1,12],[14,3,8]],
    long:[[0,4,6],[1,2,10],[2,1,12],[3,1,12],[4,1,12],[5,1,12],[6,1,12],[7,1,12],[8,1,12],[9,1,12],[10,1,12],[11,1,12],[12,2,10],[13,3,8],[14,4,6]],
    narrow:[[0,4,6],[1,3,8],[2,2,10],[3,1,12],[4,1,12],[5,1,12],[6,1,12],[7,1,12],[8,1,12],[9,1,12],[10,2,10],[11,2,10],[12,3,8],[13,4,6],[14,5,4]]};R0=m[shape]||m.oval}
  return R0.map(([r,x,w])=>{if(!side&&fem&&r>=12&&w>4){x+=1;w-=2}if(!side&&gaunt&&r>=9&&r<=11&&w>=12){x+=1;w-=2}return[r,x,w]})}

function paintChar(L,d,f,ZX,st){
  scx.clearRect(0,0,CW,CH);MIR=d===2;POSEX=0;POSEY=0;CLEAN_ART=!!(st&&st.clean);
  const side=d===1||d===2,back=d===3,front=d===0,fem=L.sex==='f',zm=!!ZX,seed0=zm?ZX.seed:(L.seed||1234);
  if(st&&st.newBody){HEAD_AT={X:front||back?15:16,Y:5,mir:MIR,front,side,back};CLEAN_ART=true;return} // the full-size body and head are stamped in HY.make
  const rr=seeded((seed0^(d*7919))>>>0),fl=seeded(seed0>>>0);
  const F={kneeLeg:fl()<.5?1:2,knee:fl()<.55,elbow:fl()<.45,dirt:[0,1,2,3].map(()=>[fl(),fl()]),fray:fl()};
  const NF=!!(st&&st.noFace)&&!zm;
  const FC=faceOf(L,seed0),gaunt=(L.build||'gaunt')==='gaunt',marks=new Set(L.marks||[]),AGE=L.age||'adult';
  const base0=zm?ZX.skin:SKINS[L.skin];
  const sb=zm?ZX.skin:(st.hurt?'#d07050':mixHex(base0,'#8a8478',gaunt?.16:.07));
  const SK={L:hex2(sb,12),B:sb,D:hex2(sb,-22),DD:hex2(sb,-42)},GRIME=mixHex(sb,'#3a3020',.55),BAG=mixHex(sb,'#4a3040',AGE==='young'?.22:AGE==='old'?.48:.4);
  const HC=RAMP(AGE==='old'?mixHex(L.hairC,'#a8a8a0',.42):L.hairC),TC=RAMP(L.topC),SH=RAMP(L.shirtC),BC=RAMP(L.bottomC),BT=RAMP(L.boots),HW=RAMP(L.head==='helmet'?'#5a5e60':(L.headC||'#3a3a3e'));
  const H=L.hair,top=L.top,hw=L.head,hood=hw==='hood',dress=top==='dress',overalls=top==='overalls',skirt=(L.bottom==='skirt'&&!overalls)||dress,shorts=L.bottom==='knickers'&&!dress&&!overalls;
  const ragged=L.bottom==='ragged'&&!overalls,breeches=L.bottom==='breeches'&&!overalls&&!dress,cargo=false,PC=overalls?TC:BC,cloak=top==='cloak',poncho=top==='poncho',tank=top==='tank',greatcoat=top==='greatcoat',longTail=top==='duster'||greatcoat||cloak;
  const hx=zm&&side?-1:0,hy=(zm&&!side?1:0)+(gaunt&&!zm?1:0),bare=zm&&ZX.bare;
  const legW=gaunt?7:8,LX=gaunt?[14,24]:[12,24],ax=fem?(gaunt?[10,30]:[9,31]):(gaunt?[9,30]:[7,32]),armW=5;
  // 1930s legs: wool socks under knickers, wrapped puttees under breeches
  const SOCK=RAMP(mixHex(L.bottomC||'#6a5a48','#8a8478',.6)),PUT=RAMP('#6a6448');
  const SOCKLEG=(x,y0,y1,w)=>{fillRows(box(x,y0,w,y1-y0),SOCK,.05);for(let y=y0+1;y<y1-1;y+=3)for(let k=0;k<w;k++)if((k+y)%3===0)sp(x+k,y,1,1,SOCK.D);sp(x,y0,w,1,SOCK.L)};
  const PUTTEE=(x,y0,y1,w)=>{fillRows(box(x,y0,w,y1-y0),PUT,.05);for(let y=y0;y<y1;y+=2){sp(x,y,w,1,PUT.D);sp(x+w-1,y+1,1,1,PUT.DD)}sp(x,y0,w,1,PUT.L)};
  const SKINLEG=(x,y0,y1,w)=>{sp(x,y0,w,y1-y0,SK.B);sp(x+w-1,y0,1,y1-y0,SK.D);sp(x,y0,1,y1-y0,SK.L);sp(x,y1-3,w,2,GRIME);if(gaunt){sp(x+1,y0+Math.floor((y1-y0)*.45),2,1,SK.D);sp(x+w-2,y0+2,1,4,SK.D)}};
  // ---------------- behind the body
  if(front&&H==='long'&&!hood){sp(14,18,16,18,HC.D);for(let x=15;x<29;x+=2)sp(x,34,1,3,HC.DD)}
  if(side&&H==='long'&&!hood){sp(24+hx,16,7,20,HC.D);sp(30+hx,18,1,16,HC.DD)}
  if(cloak&&(front||side)){if(front){sp(9,24,4,36,TC.D);sp(31,24,4,36,TC.D);sp(9,24,1,36,TC.DD);sp(34,24,1,36,TC.DD)}else fillRows(box(22,24,10,36),{B:TC.D,L:TC.B,D:TC.DD})}
  if(side&&L.pack){fillRows(box(27,24,7,20),RAMP('#4a3f2e'),.07);sp(27,24,7,2,'#5a4c38');sp(33,25,1,18,'#3a3022');fillRows(box(26,18,8,6),RAMP('#6a5a40'));sp(29,18,1,6,'#3a2a1c');sp(27,32,7,1,'#2a2016');sp(30,32,1,2,'#a08050')}
  if(front&&L.pack){fillRows(box(11,18,4,4),RAMP('#6a5a40'));fillRows(box(29,18,4,4),RAMP('#6a5a40'))}
  // ---------------- legs and feet
  const lift=f===1?1:f===2?2:0;
  const boot=(bx,by,w,toe)=>{if(bare){sp(bx+1,by,w-1,5,SK.B);sp(bx+1,by+4,w-1,1,SK.D);for(let i=0;i<w-1;i++)sp(bx+1+i,by+5,1,1,i%2?SK.D:GRIME);sp(bx+w-1,by,1,5,SK.D);return}
    sp(bx,by,w,6,BT.B);sp(bx,by,w,1,BT.L);sp(bx+w-1,by,1,6,BT.D);sp(bx,by+4,w,1,BT.D);sp(bx,by+5,w,1,BT.DD);sp(bx,by+6,w,1,'#100c0a');
    if(!toe){sp(bx+1,by+1,w-2,1,BT.D);for(let i=0;i<2;i++){sp(bx+1+i,by+1+i*2,1,1,'#9a8a6a');sp(bx+w-2-i,by+2+i*2,1,1,'#8a7a5a')}sp(bx,by+3,1,2,BT.L)}else{sp(toe<0?bx:bx+w-3,by+3,3,2,BT.DD);sp(toe<0?bx+1:bx+w-3,by+3,2,1,BT.L)}
    sp(bx+Math.floor(rr()*w),by+4,1,1,'#4a3a26');sp(bx+Math.floor(rr()*w),by+5,2,1,'#4a3a26')};
  const pantsLeg=(lx,y0,yb,i,up)=>{const yEnd=ragged?55:yb;fillRows(box(lx,y0,legW,yEnd-y0),PC,.09);sp(i===1?lx:lx+legW-1,y0,1,yEnd-y0,PC.D);sp(lx+1,y0,1,yEnd-y0,PC.L);sp(lx+2,53-up,2,1,PC.L);sp(lx+1,54-up,1,1,PC.D);sp(lx+3,55-up,1,1,PC.D);sp(lx,48,legW,1,PC.D);
    if(ragged){SKINLEG(lx,55,yb,legW);for(let x=0;x<legW;x++)if(rr()<.7)sp(lx+x,55,1,1+Math.floor(rr()*3),PC.D);sp(lx+2,51-up,2,2,SK.D)}else{sp(lx,yb-1,legW,1,PC.DD);sp(lx,yb-3,legW,1,PC.L);sp(lx+1,yb-3,1,1,PC.D);sp(lx+3,yb-2,1,1,PC.D);sp(lx+Math.floor(rr()*legW),yb-4,1,1,'#4a3a26')}
    if(breeches){const ox=i===1?lx-1:lx+legW;sp(ox,47,1,6,PC.B);sp(ox,47,1,1,PC.L);sp(ox,52,1,1,PC.D);PUTTEE(lx,54-up,yb,legW)}
    if(!zm&&F.knee&&F.kneeLeg===i&&!ragged){const pc=mixHex(L.bottomC,'#8a7a5a',.45);sp(lx,52-up,legW,4,pc);for(let x=0;x<legW;x+=2){sp(lx+x,52-up,1,1,'#d8d0c0');sp(lx+x+1,55-up,1,1,'#d8d0c0')}}
    if(zm)for(let k=0;k<3;k++)sp(lx+Math.floor(rr()*legW),y0+2+Math.floor(rr()*12),1,2+Math.floor(rr()*3),'#4a100c')};
  if(!side){for(const [i,lx] of [[1,LX[0]],[2,LX[1]]]){const up=lift===i?1:0,y0=46,yb=62-up;
      if(skirt)SKINLEG(lx,y0,yb,legW);else if(shorts){fillRows(box(lx,y0,legW,10),PC,.07);sp(i===1?lx-1:lx+legW,y0+6,1,3,PC.B);sp(lx,y0+9,legW,1,PC.D);SOCKLEG(lx,y0+10,yb,legW)}else pantsLeg(lx,y0,yb,i,up);
      boot(lx-1,yb,legW+1,0)}
    if(!skirt&&!shorts){sp(20,46,4,5,PC.DD);sp(19,46,1,2,PC.D)}}
  else{const [fx,bk]=[[17,21],[14,23],[20,16]][f],legC={B:PC.D,L:PC.B,D:PC.DD,DD:PC.DD};
    for(const [lx,c,dark] of [[bk,legC,1],[fx,PC,0]]){
      if(skirt)SKINLEG(lx,46,62,legW);else if(shorts){fillRows(box(lx,46,legW,10),c,.07);SOCKLEG(lx,56,62,legW)}else{fillRows(box(lx,46,legW,ragged?9:16),c,.09);sp(lx+1,46,1,16,c.L);sp(lx+legW-1,52,1,2,c.D);if(ragged)SKINLEG(lx,55,62,legW);if(breeches){sp(lx+legW,47,1,6,c.B);PUTTEE(lx,54,62,legW)}}
      if(dark&&!bare){sp(lx-2,62,legW+2,6,BT.D);sp(lx-2,68,legW+2,1,'#100c0a')}else boot(lx-2,62,legW+2,-1)}}
  // ---------------- skirt or dress
  if(skirt){const C=dress?TC:BC,sx=side?15:13,sw=side?15:18;
    for(let y=40;y<=59;y++){const fl2=y<45?0:y<51?1:y<56?2:3,x0=sx-fl2+(y<45?1:0),w=sw+fl2*2-(y<45?2:0);sp(x0,y,w,1,C.B);sp(x0,y,1,1,C.L);sp(x0+w-1,y,1,1,C.D)}
    sp(sx-3,59,sw+6,1,C.D);for(const x of (side?[18,22,26]:[15,19,24,28]))sp(x,46,1,13,C.D);for(const x of (side?[20]:[17,22,26]))sp(x,48,1,10,C.L);sp(sx-3,60,sw+6,1,C.DD);for(let x=sx-3;x<sx+sw+3;x++)if(th(x,60+seed0%5)<.35)clr(x,60)}
  {const PZ=st&&st.pose;if(PZ&&!zm){POSEX=Math.round(PZ.bx)||0;POSEY=Math.round(PZ.by)||0}}
  // ---------------- torso geometry
  const TR=[];
  if(!side){const spec=gaunt?(fem?[[22,22,14,16],[23,27,12,20],[28,31,12,20],[32,37,14,16],[38,45,13,18]]:[[22,22,13,18],[23,24,11,22],[25,33,12,20],[34,45,13,18]]):(fem?[[22,22,13,18],[23,31,11,22],[32,37,13,18],[38,45,12,20]]:[[22,22,12,20],[23,33,10,24],[34,45,12,20]]);
    for(const [a,b,x,w] of spec)for(let y=a;y<=b;y++)TR.push([y,x,w])}
  else{const w=gaunt?(fem?12:13):(fem?14:15);TR.push([22,16,w-1]);for(let y=23;y<=45;y++)TR.push([y,15,fem&&y>=32&&y<=37?w-1:w])}
  const tb=y=>TR.find(r=>r[0]===y);
  const tsp=(x,y,w,h,c)=>{for(let yy=y;yy<y+h;yy++){const r=tb(yy);if(!r){sp(x,yy,w,1,c);continue}const a=Math.max(x,r[1]),b=Math.min(x+w,r[1]+r[2]);if(b>a)sp(a,yy,b-a,1,c)}};
  const TL=TR[2][1],TW=TR[2][2],WL=TR[TR.length-1][1],WW=TR[TR.length-1][2],MID=22;
  const fur=(x0,y0,w,h)=>{for(let y=y0;y<y0+h;y++)for(let x=x0;x<x0+w;x++){if((y===y0)&&(x<x0+2||x>x0+w-3))continue;sp(x,y,1,1,['#8a7a62','#a89878','#6a5a48','#7a6a52'][Math.floor(th(x,y)*4)])}};
  // ---------------- torso by top
  if(poncho){const pr=!side?[[21,17,10],[22,15,14],[23,13,18],[24,11,22],[25,10,24],...rowsRange(26,45,8,28)]:[[21,18,9],[22,17,11],[23,16,13],...rowsRange(24,45,14,17)];
    fillRows(pr,TC,.05);const pw=pr[pr.length-1];for(let x=pw[1];x<pw[1]+pw[2];x+=2)sp(x,46,1,3,TC.D);
    for(let x=pw[1];x<pw[1]+pw[2];x++){sp(x,31,1,2,'#8a5a3a');if((x+(back?1:0))%4===0){sp(x,30,1,1,TC.L);sp(x,33,1,1,TC.L)}if((x+1)%4===0){sp(x,29,1,1,TC.L);sp(x,34,1,1,TC.L)}sp(x,39,1,1,TC.DD);if(x%3===0)sp(x,40,1,1,'#8a5a3a')}
    if(front){sp(19,21,6,3,SH.B);sp(19,23,6,1,SH.D)}}
  else if(tank){fillRows(TR.filter(r=>r[0]>=25),TC,.05);for(const r of TR.filter(r=>r[0]<25))sp(r[1],r[0],r[2],1,SK.B);
    if(!side){sp(TL+2,22,3,4,TC.B);sp(TL+TW-5,22,3,4,TC.B);if(front){sp(19,23,6,2,SK.B);sp(16,23,3,1,SK.D);sp(25,23,3,1,SK.D);sp(19,25,6,1,TC.D);for(const y of [28,30,32])tsp(17,y,10,1,mixHex(L.topC,sb,.22));sp(19,35,6,4,mixHex(L.topC,'#8a7a50',.3))}}else sp(18,22,3,4,TC.B)}
  else if(top==='vest'){fillRows(TR,SH,.03);
    if(front){for(const [y,x0,w] of TR){const h2=Math.floor(w/2)-1;sp(x0,y,h2,1,TC.B);sp(x0+w-h2,y,h2,1,TC.B);sp(x0,y,1,1,TC.L);sp(x0+w-1,y,1,1,TC.D);sp(x0+h2-1,y,1,1,TC.D)}
      for(const y of [27,31,35,39])sp(20,y,1,1,'#a08050');tsp(TL+1,36,4,1,TC.DD);tsp(TL+TW-5,36,4,1,TC.DD);for(const [y,x0,w] of TR)sp(x0+Math.floor(w/2)-1,y,2,1,SH.B);for(const y of [26,30,34,38])sp(21,y,1,1,SH.L)}
    else if(back){fillRows(TR,TC,.05);tsp(TL,37,TW,1,TC.D);sp(21,37,2,1,'#a08050')}else{for(const [y,x0,w] of TR)sp(x0+3,y,w-3,1,TC.B);sp(TL+3,23,1,22,TC.L)}}
  else if(overalls){fillRows(TR,SH,.03);
    if(front){fillRows(rowsRange(28,45,16,12),TC,.07);sp(14,22,3,7,TC.B);sp(27,22,3,7,TC.B);sp(15,28,2,1,'#a08050');sp(27,28,2,1,'#a08050');fillRows(box(18,30,8,5),{B:TC.D,L:TC.B,D:TC.DD});sp(21,30,2,5,TC.DD);for(let y=36;y<46;y++){sp(WL,y,1,1,TC.B);sp(WL+WW-1,y,1,1,TC.B)}sp(17,41,1,1,TC.L);sp(26,41,1,1,TC.L)}
    else if(back){fillRows(rowsRange(34,45,WL,WW),TC,.07);for(let y=22;y<34;y++){sp(17+((y-22)>>1),y,2,1,TC.B);sp(25-((y-22)>>1),y,2,1,TC.B)}sp(19,33,6,1,'#a08050')}
    else{fillRows(rowsRange(28,45,18,TW-1),TC,.07);sp(19,22,3,7,TC.B);sp(19,28,1,1,'#a08050')}}
  else if(cloak){fillRows(TR,SH,.04);if(front){sp(18,24,8,20,SH.B);sp(19,28,6,12,SH.D)}else if(back){fillRows([[21,16,12],[22,14,16],...rowsRange(23,61,9,26)],TC,.07);sp(21,25,2,36,TC.D);for(let x=9;x<35;x++)if(th(x,61)<.45)clr(x,61);for(const x of [13,17,26,30])sp(x,30,1,30,TC.D);for(const x of [15,28])sp(x,32,1,26,TC.L)}}
  else{fillRows(TR,TC,top==='jacket'||top==='duster'||greatcoat||top==='scrap'?.1:.05);
    if(front){
      if(top==='shirt'||dress){sp(TL+3,22,4,3,TC.L);sp(TL+TW-7,22,4,3,TC.L);sp(20,22,4,1,TC.D);if(!dress){sp(21,24,2,21,TC.D);for(const y of [26,30,34,38,42])sp(21,y,1,1,'#d8d0c0');tsp(TL+2,27,4,3,TC.D);tsp(TL+2,27,4,1,TC.L);for(let y=26;y<44;y+=4)tsp(TL+1,y,1,2,TC.D)}else{tsp(TL,38,TW,1,TC.D);sp(19,25,6,1,TC.L);sp(20,22,4,2,TC.L)}}
      else if(top==='jacket'){tsp(TL,22,5,4,TC.L);tsp(TL+TW-5,22,5,4,TC.L);tsp(TL,25,5,1,TC.D);tsp(TL+TW-5,25,5,1,TC.D);sp(19,22,6,2,SH.B);sp(21,25,2,18,TC.D);for(const y of [27,31,35,39])sp(21,y,1,1,'#b8a880');tsp(TL+2,30,4,1,TC.DD);tsp(TL+TW-6,30,4,1,TC.DD);tsp(TL+2,31,4,3,TC.D);tsp(TL+TW-6,31,4,3,TC.D);tsp(WL,42,WW,3,TC.D);for(let x=WL;x<WL+WW;x+=2)sp(x,42,1,3,TC.DD);for(const y of [34,36])tsp(TL+1,y,2,1,TC.D)}
      else if(top==='cardigan'){for(let y=22;y<31;y++){const w=Math.max(1,4-Math.floor((y-22)/2));sp(22-w,y,w*2,1,SH.B);sp(22-w,y,1,1,TC.D);sp(21+w,y,1,1,TC.D)}sp(20,22,4,1,SH.L);sp(21,31,2,12,TC.D);for(const y of [32,35,38,41])sp(21,y,2,1,'#c8b890');tsp(TL+2,34,4,4,TC.D);tsp(TL+TW-6,34,4,4,TC.D);tsp(TL+2,34,4,1,TC.DD);tsp(TL+TW-6,34,4,1,TC.DD);tsp(WL,43,WW,3,TC.D);for(let x=WL+1;x<WL+WW;x+=2)sp(x,43,1,3,TC.DD)}
      else if(top==='suspenders'){sp(TL+3,22,4,3,TC.L);sp(TL+TW-7,22,4,3,TC.L);sp(20,22,4,1,TC.D);sp(21,24,2,18,TC.D);for(const y of [26,30,34,38])sp(21,y,1,1,'#d8d0c0');for(const x of [TL+3,TL+TW-5]){sp(x,22,2,21,'#2a1d14');sp(x,22,1,21,'#3e2c1e');sp(x,40,2,2,'#a8a090')}}
      else if(top==='duster'){sp(19,24,6,21,SH.B);sp(19,24,1,21,SH.L);sp(24,24,1,21,SH.D);for(const y of [27,31,35,39])sp(21,y,2,1,SH.D);for(let y=22;y<36;y++){sp(18-Math.max(0,y-30),y,1,1,TC.DD);sp(25+Math.max(0,y-30),y,1,1,TC.DD)}
        sp(15,20,4,4,TC.B);sp(25,20,4,4,TC.B);sp(15,20,4,1,TC.L);sp(25,20,4,1,TC.L);tsp(TL,38,4,1,TC.DD);tsp(TL+TW-4,38,4,1,TC.DD);sp(18,41,1,1,'#a08050');sp(18,36,1,1,'#a08050')}
      else if(greatcoat){for(const y of [27,31,35,39]){sp(18,y,2,1,'#b09050');sp(24,y,2,1,'#b09050')}sp(21,24,1,22,TC.DD);tsp(WL,38,WW,3,TC.D);sp(20,38,4,3,'#a08050');sp(21,39,2,1,'#5a4020');fur(12,20,20,6)}
      else if(top==='sweater'){sp(18,22,8,3,TC.L);sp(19,24,6,1,TC.D);for(const cx2 of [17,26])for(let y=26;y<41;y++)sp(cx2+((y>>1)%2),y,1,1,(y%2)?TC.L:TC.D);for(let y=26;y<41;y+=3)sp(21+((y/3)%2),y,1,1,TC.L);tsp(WL,41,WW,4,TC.D);for(let x=WL;x<WL+WW;x+=2)sp(x,41,1,4,TC.DD);for(let k=0;k<6;k++)tsp(TL+1+Math.floor(fl()*(TW-2)),26+Math.floor(fl()*14),1,1,TC.L)}
      else if(top==='scrap'){const LE=RAMP(mixHex(L.topC,'#5a3a22',.4));fillRows(TR,LE,.1);for(let y=25;y<42;y++)sp(Math.round(TL+(y-25)*(TW-3)/17),y,3,1,'#2a1d14');sp(Math.round(TL+8*(TW-3)/17),33,3,2,'#a08050');
        fillRows(box(TL-3,22,7,5),RAMP('#6a6a64'),.1);fillRows(box(TL+TW-4,22,7,5),RAMP('#6a6a64'),.1);sp(TL-2,23,1,1,'#2a2420');sp(TL+TW+1,23,1,1,'#2a2420');tsp(TL+2,28,6,5,'#5e6266');tsp(TL+2,28,6,1,'#7a7e82');sp(TL+3,30,1,1,'#2a2420');sp(TL+6,30,1,1,'#2a2420');
        for(const x of [WL,WL+5,WL+WW-5])fillRows(box(x,44,5,5),LE,.1)}
      if(fem&&!dress&&!greatcoat&&top!=='scrap'){tsp(TL+2,31,4,1,TC.D);tsp(TL+TW-6,31,4,1,TC.D);tsp(TL+2,28,3,1,TC.L);tsp(TL+TW-5,28,3,1,TC.L)}}
    else if(back){if(top==='duster'||greatcoat){sp(21,24,2,21,TC.D);tsp(TL,27,TW,1,TC.D)}if(greatcoat){tsp(WL,38,WW,3,TC.D);fur(14,20,16,4)}
      if(top==='jacket'||top==='cardigan'||top==='sweater'){tsp(WL,42,WW,3,TC.D);if(top==='jacket')sp(21,25,2,16,TC.D)}if(top==='suspenders'){for(let k=0;k<10;k++){sp(TL+3+Math.round(k*.6),22+k,2,1,'#2a1d14');sp(TL+TW-5-Math.round(k*.6),22+k,2,1,'#2a1d14')}sp(20,32,4,11,'#2a1d14');sp(20,32,1,11,'#3e2c1e')}if(top==='shirt')tsp(TL,27,TW,1,TC.D);if(dress)tsp(TL,38,TW,1,TC.D);
      if(top==='scrap'){fillRows(box(TL-3,22,7,5),RAMP('#6a6a64'),.1);fillRows(box(TL+TW-4,22,7,5),RAMP('#6a6a64'),.1);for(let y=25;y<42;y++)sp(Math.round(TL+TW-3-(y-25)*(TW-3)/17),y,3,1,'#2a1d14')}}
    else{if(top==='duster'){sp(17,24,1,21,SH.B);sp(18,22,2,12,TC.DD)}if(top==='jacket'){sp(17,22,4,4,TC.L);tsp(17,42,TW,3,TC.D)}if(top==='cardigan'){sp(17,24,1,19,TC.D);sp(17,26,1,1,'#c8b890');sp(17,32,1,1,'#c8b890')}if(top==='suspenders'){sp(21,22,2,21,'#2a1d14');sp(21,22,1,21,'#3e2c1e')}if(top==='shirt')sp(17,24,1,20,TC.D);
      if(greatcoat){fur(17,20,11,5);for(const y of [27,31,35,39])sp(17,y,2,1,'#b09050')}if(top==='sweater'){sp(17,22,5,3,TC.L);tsp(17,41,TW,4,TC.D)}if(top==='scrap')fillRows(box(19,22,8,5),RAMP('#6a6a64'),.1);if(fem&&!dress){sp(16,27,1,4,TC.B);sp(16,30,1,1,TC.D)}}
    if(top==='duster'||greatcoat){const C=TC,ts=[0,1,-1][f];if(front){fillRows(box(12,46,7,7),C,.09);fillRows(box(25,46,7,7),C,.09);fillRows(box(12+ts,53,7,7),C,.09);fillRows(box(25+ts,53,7,7),C,.09);sp(18,46,1,7,C.DD);sp(25,46,1,7,C.DD);sp(18+ts,53,1,7,C.DD);sp(25+ts,53,1,7,C.DD);sp(12+ts,59,7,1,C.D);sp(25+ts,59,7,1,C.D);sp(14,49,1,6,C.D);sp(29,48,1,6,C.D)}
      else if(back){fillRows(box(12,46,20,7),C,.09);fillRows(box(12-ts,53,20,7),C,.09);sp(21,48,2,5,C.DD);sp(21-ts,53,2,7,C.DD);sp(12-ts,59,20,1,C.D);sp(16,47,1,9,C.D);sp(27,47,1,9,C.D)}else{fillRows(box(15,46,14,14),C,.09);sp(15,46,1,14,C.L);sp(15,59,14,1,C.D);sp(22,48,1,10,C.D)}
      for(let x=11;x<33;x++)if(th(x+seed0%7,59)<.3)clr(x,59)}
    if(!skirt&&top!=='cardigan'&&top!=='sweater'&&!overalls){if(!side){tsp(WL,42,WW,2,'#2a1d14');tsp(WL,42,WW,1,'#3a2a1c');if(front){sp(20,42,4,2,'#a08050');sp(21,43,2,1,'#2a1d14');for(const x of [WL+2,WL+WW-3])sp(x,42,1,2,'#4a3828')}}else tsp(17,42,TW,2,'#2a1d14')}}
  if(L.plates){if(!side){fillRows(box(14,26,16,12),RAMP('#5e6266'));sp(21,26,2,12,'#7a7e82');for(const [a,b] of [[15,27],[28,27],[15,36],[28,36]])sp(a,b,1,1,'#2a2e32');fillRows(box(9,22,6,5),RAMP('#5a5e60'));fillRows(box(29,22,6,5),RAMP('#5a5e60'))}else{fillRows(box(17,26,12,12),RAMP('#5e6266'));fillRows(box(19,22,7,5),RAMP('#5a5e60'))}}
  // ---------------- grime and wear
  if(!poncho&&!CLEAN_ART){for(let k=0;k<7;k++){const y=30+Math.floor(rr()*14),r=tb(y);if(r)sp(r[1]+Math.floor(rr()*r[2]),y,1+Math.floor(rr()*2),1,hex2(L.topC,-30))}
    for(let k=0;k<4;k++){const y=39+Math.floor(rr()*6),r=tb(y);if(r)sp(r[1]+Math.floor(rr()*r[2]),y,2,1,'#4a3e2e')}
    if(!longTail&&!skirt)for(let k=0;k<4;k++){const r=tb(45);if(r)clr(r[1]+Math.floor(rr()*r[2]),45)}}
  if(L.bandolier){if(front){for(let i=0;i<20;i++){const x=Math.round(TL+1+i*(TW-3)/19),y=24+i;sp(x,y,3,1,'#3a2a1c');if(i%2===0){sp(x+1,y-1,1,2,'#c09a4a');sp(x+1,y-1,1,1,'#e0c070')}}}else if(back){for(let i=0;i<20;i++)sp(Math.round(TL+TW-4-i*(TW-3)/19),24+i,3,1,'#3a2a1c')}else{sp(17,24,TW-1,2,'#3a2a1c');for(let x=17;x<16+TW;x+=2)sp(x,23,1,1,'#c09a4a')}}
  // ---------------- gear
  const G_=new Set(L.gear||[]);
  if(G_.has('canteen')){const C1=RAMP('#5a6a50'),r=tb(40),cx=front?r[1]+r[2]-6:side?26:r[1]+1;
    sp(cx+2,34,1,4,'#3a2a1c');fillRows(box(cx,38,5,5),C1);sp(cx,38,5,1,C1.L);sp(cx+4,38,1,5,C1.D);
    sp(cx+1,37,3,1,'#2a2420');sp(cx+1,42,3,1,C1.DD);sp(cx+2,40,1,1,C1.L)}
  if(G_.has('holster')&&!skirt){if(front){const hx2=WL+WW-3;fillRows(box(hx2,40,5,11),RAMP('#4a3020'));sp(hx2+4,41,1,10,'#2a1a10');fillRows(box(hx2,37,4,4),RAMP('#2a1a10'));sp(hx2+1,37,2,3,'#5a3a22');sp(hx2,44,5,1,'#2a1a10');sp(hx2+2,47,1,1,'#a08050')}else if(side){fillRows(box(21,40,5,11),RAMP('#4a3020'));fillRows(box(22,37,4,4),RAMP('#2a1a10'));sp(23,37,2,3,'#5a3a22')}}
  if(G_.has('knife')&&!skirt){const kx=front?LX[1]+legW:side?21:LX[0]-2;fillRows(box(kx,52,3,9),RAMP('#3a2a1c'));sp(kx,49,3,3,'#5a3a22');sp(kx,48,3,1,'#9a9a90')}
  // WWI-style round identity discs on a cord
  if(G_.has('dogtags')&&!back){if(front){for(let i=0;i<4;i++){sp(17+i,23+i,1,1,'#6a5a42');sp(26-i,23+i,1,1,'#6a5a42')}fillRows([[27,20,3],[28,19,5],[29,19,5],[30,20,3]],RAMP('#9a7a4a'));sp(20,28,1,1,'#c8a870');fillRows([[29,23,2],[30,22,3],[31,23,2]],RAMP('#8a8a7a'))}else{sp(17,24,1,4,'#6a5a42');fillRows([[28,17,2],[29,16,3],[30,17,2]],RAMP('#9a7a4a'))}}
  if(G_.has('rope')&&L.pack){const RC='#8a7a52',RD='#5e5236';if(back){for(let k=0;k<4;k++){sp(16,38+k,12,1,k%2?RD:RC);sp(15,39,1,2,RC);sp(28,39,1,2,RD)}}else if(side){fillRows(box(27,37,7,5),{B:RC,L:'#a89a6a',D:RD});sp(29,38,3,2,RD)}}
  // ---------------- zombie damage on the body
  if(zm){for(let k=0;k<ZX.bloody+1;k++){const bx=TL+1+Math.floor(rr()*(TW-2)),by=26+Math.floor(rr()*16);const n=5+Math.floor(rr()*9);for(let j=0;j<n;j++)tsp(bx+Math.floor(rr()*4)-2,by+Math.floor(rr()*4)-2,1,1,rr()<.5?'#4a100c':'#6a1812');if(rr()<.7)sp(bx,by+2,1,4+Math.floor(rr()*8),'#4a100c')}
    for(let k=0;k<4;k++){const bx=TL+1+Math.floor(rr()*(TW-4)),by=27+Math.floor(rr()*14);tsp(bx,by,2+Math.floor(rr()*2),1+Math.floor(rr()*2),rr()<.5?SK.D:'#3a0c08')}
    for(let k=0;k<8;k++)clr(13+Math.floor(rr()*18),(longTail?59:skirt?59:45));
    if(ZX.ribs&&!back){if(front){const x0=TL+2,w=TW-4;sp(x0,27,w,12,'#2a0a08');for(const y of [28,30,32,34,36]){for(let x=x0;x<x0+w;x++)if(rr()>.12&&x!==21&&x!==22)sp(x,y,1,1,y%4?'#c8bfa6':'#b0a690')}sp(21,27,2,12,'#b0a690');sp(x0-1,27,1,12,SK.DD);sp(x0+w,27,1,12,SK.DD);sp(x0+2,38,w-4,2,'#5a1410')}else{sp(17,27,5,12,'#2a0a08');for(const y of [28,30,32,34,36])sp(17,y,5,1,'#c8bfa6')}}
    if(FC.bite<.35&&!back){sp(front?17:18,20,4,3,'#5a1410');sp(front?18:19,21,2,1,'#2a0806')}}
  // ---------------- arms
  const bareArm=tank,sl=bareArm?SK:(top==='vest'||overalls||cloak||top==='scrap'?SH:TC),missR=zm&&ZX.oneArm,aw=gaunt&&bareArm?3:armW;
  const glove=L.gloves&&L.gloves!=='none'?RAMP(L.gloves==='work'?'#5a4028':'#3a2e24'):null;
  const hand=(x,y)=>{if(glove){fillRows(box(x,y,4,5),glove);sp(x,y+1,4,1,glove.D);if(L.gloves==='fingerless'){sp(x,y+3,4,2,SK.B);sp(x+1,y+4,1,1,SK.D);sp(x+3,y+3,1,2,SK.D)}else{sp(x+1,y+4,1,1,glove.DD);sp(x+2,y+4,1,1,glove.DD)}}
    else{sp(x,y,4,5,SK.B);sp(x,y,4,1,SK.L);sp(x+3,y,1,5,SK.D);sp(x,y+1,1,1,SK.D);sp(x+3,y+1,1,1,SK.DD);sp(x+1,y+2,2,1,SK.L);sp(x+1,y+4,1,1,SK.DD);sp(x+2,y+4,1,1,SK.D);sp(x,y+4,1,1,SK.D);if(gaunt){sp(x+1,y+1,1,1,SK.D);sp(x+2,y+1,1,1,SK.D)}}};
  const armRows=(x,y0,h)=>{fillRows(box(x,y0,aw,h),sl,bareArm?0:.06);if(bareArm){sp(x,y0+8,aw,1,SK.D);sp(x+aw-1,y0,1,h,SK.D);sp(x,y0+2,1,6,SK.L)}};
  if(!poncho&&!(cloak&&!side)){
    if(!side){for(const i of [0,1]){if(i===1&&missR){fillRows(box(ax[1],23,4,6),sl);for(let x=0;x<4;x++)if(rr()<.7)sp(ax[1]+x,29,1,1+Math.floor(rr()*2),sl.D);sp(ax[1]+1,29,2,3,'#d8d0b8');sp(ax[1]+1,29,2,1,'#f0e8d0');sp(ax[1],31,4,1,'#5e1610');sp(ax[1]+1,32,2,3,'#4a100c');continue}
        if(st&&st.hold&&(i===1||st.hold==='2'))continue;
        const x=ax[i],dy=i===0?[0,1,-1][f]:-[0,1,-1][f];
        if(zm&&st.reach&&front){armRows(x,23,8);fillRows(box(x-1+(i?1:0),31,5,6),{B:SK.B,L:SK.L,D:SK.D});sp(x+(i?4:-1),31,1,6,SK.D);for(const k of [0,2,4])sp(x-1+(i?1:0)+k,37,1,1,SK.DD);sp(x+(i?2:0),33,2,1,'#4a2a2a')}
        else if(zm){armRows(x,23,13);sp(x,35,4,1,sl.D);sp(x,36,aw,10,SK.B);sp(x+(i?aw-1:0),36,1,10,i?SK.D:SK.L);sp(x,46,4,3,SK.D);for(const k of [0,2])sp(x+k,49,1,1,SK.DD);if(rr()<.5){sp(x+1,38,1,4,'#4a5a4a');sp(x+2,41,1,2,'#4a5a4a')}if(rr()<.4){sp(x,40,3,2,'#5a1410');sp(x+1,40,1,1,'#2a0806')}}
        else{armRows(x,23,19+dy);if(!bareArm){sp(x+(i?3:0),23,1,19+dy,i?sl.D:sl.L);sp(x,40+dy,4,2,sl.D);sp(x+1,32+dy,2,1,sl.DD);sp(x+(i?0:3),33+dy,1,1,sl.D);sp(x,26,4,1,sl.D);sp(x+1,35+dy,1,1,sl.D);if(F.elbow&&!zm&&i===0)fillRows(box(x,31+dy,4,3),RAMP(mixHex(sl===SH?L.shirtC:L.topC,'#8a7a5a',.45)))}hand(x,42+dy);if(!glove||L.gloves==='fingerless')sp(i?x-1:x+4,42+dy,1,3,SK.B)}}}
    else if(!(st&&st.hold)){const x=20+hx;
      if(zm&&st.reach){fillRows(box(10+hx,26,11,4),sl,.06);sp(10+hx,26,11,1,sl.L);fillRows(box(4+hx,26,6,4),{B:SK.B,L:SK.L,D:SK.D});sp(3+hx,27,1,1,SK.D);sp(3+hx,29,1,1,SK.DD);sp(5+hx,29,1,1,SK.DD)}
      else if(zm){armRows(x,23,13);sp(x,36,4,10,SK.B);sp(x+3,36,1,10,SK.D);sp(x,46,4,3,SK.D)}
      else{const hs=[0,-3,3][f];armRows(x,23,10);armRows(x+(hs>>1),33,8);if(!bareArm){sp(x+(hs>>1),40,4,2,sl.D);sp(x+1,32,2,1,sl.DD)}hand(x+hs,42)}}}
  else{const H=st&&st.hold;if(!side){if(H!=='2')hand(cloak?13:9,42);if(!missR&&!H)hand(cloak?27:31,42)}else if(!H)hand(15,42)}
  if(cloak&&front){fillRows([[21,16,12],[22,12,6],[22,26,6],...rowsRange(23,61,9,9),...rowsRange(23,61,26,9)],TC,.08);sp(17,23,1,38,TC.DD);sp(26,23,1,38,TC.DD);for(const x of [11,14,29,32])sp(x,30,1,28,TC.D);for(let x=9;x<35;x++)if(th(x,61)<.45)clr(x,61);fillRows(box(20,22,4,2),RAMP('#c0a060'))}
  if(cloak&&side){fillRows([[21,18,10],...rowsRange(22,61,16,13)],TC,.08);sp(16,22,1,40,TC.L);sp(22,26,1,32,TC.D);for(let x=16;x<29;x++)if(th(x,61)<.45)clr(x,61)}
  // pocket watch: a chain looped from the waistcoat pocket
  if((L.gear||[]).includes('watch')&&front&&!longTail&&!cloak&&!poncho){for(let k=0;k<6;k++)sp(17+k,36+Math.round(Math.sin(k/5*3.14)*2),1,1,'#c8b070');sp(16,35,2,2,'#d8c890');sp(16,35,1,1,'#f0e0b0')}
  // ---------------- pack and scarf
  if(back&&L.pack){fillRows(box(14,24,16,18),RAMP('#4a3f2e'),.07);fillRows(box(14,24,16,6),RAMP('#5a4c38'));sp(17,29,1,4,'#2a2016');sp(26,29,1,4,'#2a2016');sp(17,32,1,1,'#a08050');sp(26,32,1,1,'#a08050');fillRows(box(12,18,20,6),RAMP('#6a5a40'),.05);sp(15,18,1,6,'#3a2a1c');sp(28,18,1,6,'#3a2a1c');sp(12,20,20,1,'#7a6a4e');
    fillRows(box(30,33,5,6),RAMP('#5a5a58'));sp(31,32,3,1,'#3a3a38');fillRows(box(16,35,6,6),RAMP('#3a3022'));sp(16,35,6,1,'#5a4c38')}
  if(front&&L.pack&&!cloak){sp(TL+2,22,3,16,'#3a3022');sp(TL+TW-5,22,3,16,'#3a3022');sp(TL+2,22,1,16,'#4a3e2e');sp(TL+2,32,3,1,'#a08050');sp(TL+TW-5,32,3,1,'#a08050')}
  if(L.scarf){const S=RAMP(L.scarf);if(front){fillRows(box(15,20,14,5),S,.12);sp(15,20,14,1,S.L);for(let x=15;x<29;x+=3)sp(x,22,1,2,S.D);fillRows(box(23,24,4,3),{B:S.D,L:S.B,D:S.DD});fillRows(box(23,27,4,10),S,.12);for(let x=23;x<27;x++)sp(x,37,1,1+(x%2),x%2?S.B:S.D)}
    else if(back)fillRows(box(15,20,14,4),S,.12);else{fillRows(box(17,20,11,5),S,.12);fillRows(box(25,24,4,9),S,.12);sp(25,33,1,1,S.D);sp(27,33,1,2,S.D)}}
  // ---------------- head
  const X=front||back?15:16+hx,Y=4+hy,ey=Y+7,my=Y+13;
  const NH=!!(st&&st.newHead);HEAD_AT=NH?{X:X+(MIR?-POSEX:POSEX),Y:Y+POSEY,mir:MIR,front,side,back}:null;
  if(!NH){ // everyone gets the full-size head (characters/draw-finish.js) instead of everything down to the headwear
  // the neck sits behind collars, scarves and the pack: paint it only into empty pixels (first drawn ends up on top)
  const nw=gaunt?4:6;scx.globalCompositeOperation='destination-over';if(front&&gaunt){sp(20,Y+15,1,3,SK.B);sp(23,Y+15,1,3,SK.B)}sp(22-nw/2,Y+16,nw,1,SK.DD);sp(22-nw/2,Y+14,nw,5,SK.D);scx.globalCompositeOperation='source-over';
  const hr=headRows(FC.shape,fem,gaunt,side);for(const [r,x0,w] of hr)sp(X+x0,Y+r,w,1,SK.B);FACE_A={X:X+(MIR?-POSEX:POSEX),Y:Y+POSEY,ey:ey+POSEY,my:my+POSEY,sp:FC.sp,hr,mir:MIR,front,side,back,FC,sb};
  if(!back){if(front){for(const [r,x0,w] of hr){if(r>=2&&r<=10)sp(X+x0,Y+r,1,1,SK.L);if(r>=3)sp(X+x0+w-1,Y+r,1,1,SK.D);if(r>=4&&r<=12&&w>8)sp(X+x0+w-2,Y+r,1,1,SK.D)}sp(X+4,Y+2,5,1,SK.L);const lr=hr[hr.length-1];sp(X+lr[1],Y+14,lr[2],1,SK.D)}
    else{for(const [r,x0,w] of hr){if(r>=3)sp(X+x0+w-2,Y+r,2,1,SK.D)}sp(X+2,Y+2,4,1,SK.L)}}
  else for(const [r,x0,w] of hr)if(r>=2)sp(X+x0+w-2,Y+r,2,1,SK.D);
  const brim=hw==='widebrim'||hw==='bowler'||hw==='fedora',wrap=hw==='facewrap',IR=mixHex(L.eyes||'#3a2a1c','#100c0a',.2),PUP=mixHex(L.eyes||'#3a2a1c','#000000',.6),SCL='#d8d0c0';
  const LIP=mixHex('#8a3c36',sb,fem?.35:.55),LIPD=mixHex('#4a1c18',sb,.38),BRC=fem?HC.D:mixHex(L.hairC,'#14100c',.3);
  if(front){
    if(!hood&&H!=='long'){const e2=FC.bigEars?2:1;sp(X-e2,ey-1,e2,5,SK.B);sp(X-e2,ey,1,3,SK.D);sp(X+14,ey-1,e2,5,SK.D);sp(X+14,ey,1,3,SK.DD)}
    sp(X+1,ey+2,1,1,SK.L);sp(X+12,ey+2,1,1,SK.B);
    if(gaunt||zm){sp(X+1,ey+4,2,1,SK.D);sp(X+11,ey+4,2,1,SK.DD);sp(X+2,ey+5,1,1,SK.D);sp(X+11,ey+5,1,1,SK.DD);sp(X,Y+3,1,3,SK.D);sp(X+13,Y+3,1,3,SK.DD)}
    const lx=X+3-FC.sp,rx=X+8+FC.sp;
    const eye=(ex,left)=>{if(zm){const empty=left?FC.socket<.22:FC.socket>.9;if(empty){sp(ex,ey-1,3,3,'#1a0606');sp(ex,ey+2,3,1,'#5a1410');sp(ex+1,ey,1,1,'#3a0a08');return}
        sp(ex,ey-1,3,1,SK.DD);sp(ex,ey,3,1,'#c8c0a8');sp(ex+1,ey,1,1,'#a8a898');sp(ex,ey+1,3,1,BAG);sp(ex+(left?0:2),ey+1,1,1,'#5a3a3a');return}
      switch(FC.eyes){
        case 'narrow':sp(ex,ey-1,3,1,SK.D);sp(ex,ey,3,1,SK.DD);sp(ex+1,ey,1,1,IR);sp(ex,ey+1,3,1,BAG);break;
        case 'wide':sp(ex,ey-2,3,1,SK.DD);sp(ex,ey-1,3,2,SCL);sp(ex+1,ey-1,1,2,IR);sp(ex+1,ey,1,1,PUP);sp(ex,ey+1,3,1,BAG);break;
        case 'droopy':{const o=left?ex:ex+2;sp(ex,ey-1,3,1,SK.DD);sp(left?ex+1:ex,ey,2,1,SCL);sp(o,ey,1,1,SK.DD);sp(ex+1,ey,1,1,IR);sp(ex,ey+1,3,1,BAG);sp(o,ey+2,1,1,BAG);break}
        case 'hooded':sp(ex-1,ey-2,5,1,SK.D);sp(ex,ey-1,3,1,SK.DD);sp(ex,ey,3,1,SCL);sp(ex+1,ey,1,1,IR);sp(left?ex:ex+2,ey,1,1,SK.D);sp(ex,ey+1,3,1,BAG);break;
        default:sp(ex,ey-1,3,1,SK.DD);sp(ex,ey,3,1,SCL);sp(ex+1,ey,1,1,IR);sp(ex,ey+1,3,1,BAG)}
      if(fem&&!zm){sp(left?ex-1:ex+3,ey-1,1,1,'#1a1410');sp(ex,ey-1,3,1,'#1a1410')}};
    const brow=(ex,left)=>{const by=ey-(FC.eyes==='wide'?4:3),inner=left?ex+2:ex,outer=left?ex:ex+2;
      switch(FC.brows){case 'arched':sp(outer,by+1,1,1,BRC);sp(ex+1,by,1,1,BRC);sp(inner,by,1,1,BRC);break;case 'angled':sp(outer,by,1,1,BRC);sp(ex+1,by,1,1,BRC);sp(inner,by+1,1,1,BRC);break;
        case 'heavy':sp(left?ex-1:ex,by,4,1,BRC);sp(ex,by+1,3,1,BRC);break;case 'thin':sp(ex,by,3,1,mixHex(L.hairC,sb,.5));break;default:sp(ex,by,3,1,BRC)}};
    if(!NF){eye(lx,true);eye(rx,false);if(!zm){brow(lx,true);brow(rx,false)}else{sp(lx,ey-3,3,1,SK.DD);sp(rx,ey-3,3,1,SK.DD)}}
    // nose
    if(NF){}else if(zm&&FC.noNose<.25){sp(X+6,ey+2,2,3,'#1a0606');sp(X+5,ey+4,1,1,'#3a0a08');sp(X+8,ey+4,1,1,'#3a0a08')}
    else switch(FC.nose){
      case 'broad':sp(X+8,ey+1,1,3,SK.D);sp(X+5,ey+4,1,1,SK.DD);sp(X+8,ey+4,1,1,SK.DD);sp(X+6,ey+4,2,1,SK.D);sp(X+6,ey+3,2,1,SK.L);sp(X+5,ey+3,1,1,SK.D);break;
      case 'long':sp(X+7,ey,1,4,SK.D);sp(X+6,ey+1,1,3,SK.L);sp(X+6,ey+4,2,1,SK.L);sp(X+5,ey+5,1,1,SK.DD);sp(X+8,ey+5,1,1,SK.DD);sp(X+6,ey+5,2,1,SK.D);break;
      case 'hooked':sp(X+8,ey+1,1,1,SK.L);sp(X+7,ey+1,1,3,SK.D);sp(X+8,ey+2,1,2,SK.D);sp(X+6,ey+4,2,1,SK.DD);sp(X+6,ey+3,1,1,SK.L);break;
      case 'crooked':sp(X+7,ey+1,1,1,SK.D);sp(X+8,ey+2,1,1,SK.D);sp(X+7,ey+3,1,1,SK.D);sp(X+7,ey+2,1,1,SK.L);sp(X+6,ey+4,1,1,SK.DD);sp(X+8,ey+4,1,1,SK.DD);break;
      default:sp(X+7,ey+3,1,1,SK.D);sp(X+6,ey+2,1,1,SK.L);sp(X+6,ey+4,1,1,SK.D);sp(X+8,ey+4,1,1,SK.D)}
    if((AGE!=='young'||zm)&&!NF){sp(X+4,ey+4,1,2,SK.D);sp(X+9,ey+4,1,2,SK.D)}
    // mouth
    if(zm){sp(X+4,my-1,6,4,'#2a0806');for(let x=4;x<10;x++){if(rr()>.25)sp(X+x,my-1,1,1,'#c8c0a0');if(rr()>.4)sp(X+x,my+2,1,1,'#b8b090')}sp(X+6,my+3,1,4,'#5e1610');sp(X+7,my+3,1,2,'#4a100c');
      if(FC.cheek<.3){sp(X+1,ey+3,3,4,'#2a0806');sp(X+2,ey+4,1,2,'#c8c0a0');sp(X+1,ey+3,3,1,'#5a1410')}
      for(let k=0;k<5;k++)sp(X+1+Math.floor(rr()*12),Y+1+Math.floor(rr()*12),1+Math.floor(rr()*2),1,rr()<.5?SK.DD:'#5e1610');sp(X,Y+4,1,3,'#3a4a3a');sp(X+13,Y+5,1,3,'#3a4a3a');sp(X+3,Y+3,1,2,'#3a4a3a');
      if(FC.skull<.22){sp(X+4,Y,6,3,'#d8d0b8');sp(X+5,Y,3,1,'#f0e8d0');sp(X+3,Y+3,8,1,'#5a1410');sp(X+4,Y+1,1,1,'#3a0a08')}}
    else if(!NF){const fm=fem?'full':FC.mouth;switch(fm){
      case 'wide':sp(X+4,my,6,1,LIPD);sp(X+4,my+1,1,1,SK.D);sp(X+9,my+1,1,1,SK.D);sp(X+5,my+1,4,1,SK.L);break;
      case 'full':sp(X+5,my,4,1,LIPD);sp(X+5,my+1,4,1,LIP);sp(X+6,my+1,1,1,hex2(LIP,16));sp(X+5,my-1,4,1,mixHex(LIP,sb,.5));break;
      case 'frown':sp(X+5,my,4,1,LIPD);sp(X+4,my+1,1,1,LIPD);sp(X+9,my+1,1,1,LIPD);break;
      case 'smirk':sp(X+5,my,4,1,LIPD);sp(X+9,my-1,1,1,LIPD);sp(X+8,my+1,1,1,SK.D);break;
      default:sp(X+5,my,4,1,LIPD);sp(X+5,my+1,4,1,SK.L)}
      if(FC.cleft&&!fem)sp(X+7,Y+14,1,1,SK.DD);if(FC.mole)sp(X+FC.mole[0],Y+FC.mole[1],1,1,'#3a2418');
      if(AGE==='old'){for(let x=3;x<11;x++)if(x%3)sp(X+x,Y+3,1,1,SK.D);for(let x=4;x<10;x++)if(x%2)sp(X+x,Y+5,1,1,SK.D);sp(lx-1,ey,1,2,SK.D);sp(rx+3,ey,1,2,SK.D);sp(X+1,Y+12,1,2,SK.D);sp(X+12,Y+12,1,2,SK.D);sp(X+3,ey+2,1,1,SK.D);sp(X+10,ey+2,1,1,SK.D)}}
    if(brim)sp(X,Y,14,7,'rgba(10,6,4,.3)');
    // marks
    if(!NF&&marks.has('freckles'))for(const [a,b] of [[3,9],[4,10],[9,10],[10,9],[5,9],[8,9],[2,10],[11,10],[6,9],[7,10],[3,11],[10,11]])sp(X+a,Y+b,1,1,mixHex(sb,'#6a3a20',.45));
    if(!NF&&marks.has('dirt')||!zm){const dc=marks.has('dirt')?GRIME:mixHex(sb,'#3a3020',.3);for(const [a,b] of F.dirt.slice(0,marks.has('dirt')?4:2))sp(X+1+Math.floor(a*11),Y+2+Math.floor(b*11),1+(a>.5?1:0),1+(b>.6?1:0),dc)}
    if(!NF&&marks.has('bruise')){const bc=mixHex(sb,'#4a2a50',.45);sp(rx-1,ey-2,5,1,bc);sp(rx+3,ey-1,1,3,bc);sp(rx-1,ey+1,5,2,mixHex(sb,'#5a4a30',.35))}
    if(!NF&&marks.has('scar')){const sc=mixHex(sb,'#e8c0b0',.45);for(let i=0;i<7;i++)sp(X+8+Math.floor(i*.6),ey+1+i,1,1,sc);sp(X+9,ey+3,1,1,SK.DD);sp(X+10,ey+6,1,1,SK.DD)}
    if(!NF&&marks.has('eyescar')){const sc=mixHex(sb,'#e8c0b0',.5);for(let y=ey-5;y<ey+5;y++)if(y!==ey)sp(lx+1,y,1,1,sc);sp(lx+1,ey,1,1,'#b8b0a0');sp(lx+2,ey-4,1,1,sc)}
    if(marks.has('burn')){const bp=[mixHex(sb,'#a04a3a',.45),mixHex(sb,'#e0a090',.4),mixHex(sb,'#5a2a20',.42)];for(let y=ey-2;y<Y+14;y++)for(let x=8;x<14;x++){if(y>ey+4&&x<9)continue;if(th(x+seed0%11,y)<.78)sp(X+x,y,1,1,bp[Math.floor(th(x,y+3)*3)])}}
    if(!NF&&marks.has('stitches')){sp(X+3,Y+2,8,1,mixHex(sb,'#5a1a14',.5));for(const x of [4,6,8,10]){sp(X+x,Y+1,1,1,'#2a1a14');sp(X+x,Y+3,1,1,'#2a1a14')}}
    if(!fem&&!zm&&!wrap){const stub=mixHex(sb,'#2a2018',.32);
      if(L.facial==='stubble'&&!NF){for(const [r,x0,w] of hr)if(r>=11)for(let x=x0;x<x0+w;x++)if((x+r)%2===0)sp(X+x,Y+r,1,1,stub);for(let x=4;x<10;x++)if(x%2)sp(X+x,my-1,1,1,stub);sp(X,ey+5,1,2,stub);sp(X+13,ey+5,1,2,stub)}
      else if(L.facial==='beard'){const br=[[10,0,2],[10,12,2],[11,0,14],[12,0,14],[13,1,12],[14,1,12],[15,2,10],[16,3,8],[17,5,4]];fillRows(br.map(([a,b,c])=>[Y+a,X+b,c]),HC,.2);sp(X+5,my,4,1,'#3a2018');sp(X+4,my-1,6,1,HC.D);for(let k=0;k<6;k++)sp(X+2+Math.floor(fl()*10),Y+13+Math.floor(fl()*4),1,1,HC.L)}
      else if(L.facial==='mustache'){sp(X+4,my-1,6,1,HC.B);sp(X+4,my,1,1,HC.D);sp(X+9,my,1,1,HC.D);sp(X+5,my-1,4,1,HC.L)}}
    if(NF){}else if(L.eyewear==='glasses'){const fr2='#2a2420';for(const ex of [lx,rx]){sp(ex-1,ey-2,5,1,fr2);sp(ex-1,ey+2,5,1,fr2);sp(ex-1,ey-1,1,3,fr2);sp(ex+3,ey-1,1,3,fr2);sp(ex,ey-1,1,1,'#8aa0a8')}sp(lx+4,ey-1,rx-lx-4,1,fr2);if(zm){sp(rx+1,ey-2,1,5,'#c8d0d0');sp(rx,ey,3,1,'#c8d0d0')}}
    else if(L.eyewear==='patch'){fillRows(box(lx-1,ey-2,5,5),{B:'#141210',L:'#2a2622',D:'#0a0908'});for(let x=0;x<14;x++)sp(X+x,ey-3-Math.floor(Math.abs(x-6)/4),1,1,'#141210')}}
  else if(side){
    sp(X+8,ey-1,2,5,SK.B);sp(X+8,ey,1,3,SK.D);if(FC.bigEars)sp(X+10,ey-1,1,4,SK.D);
    if(gaunt||zm){sp(X+3,ey+4,3,1,SK.D);sp(X+4,ey+5,1,1,SK.DD);sp(X+1,Y+3,1,3,SK.D)}sp(X+4,Y+13,6,1,SK.D);
    if(zm){const empty=FC.socket<.22||FC.socket>.9;if(empty){sp(X+1,ey-1,2,3,'#1a0606')}else{sp(X+1,ey,1,1,'#a8a898');sp(X+2,ey,1,1,'#c8c0a8');sp(X+1,ey-1,3,1,SK.DD)}sp(X+1,ey+1,3,1,BAG);
      if(FC.noNose<.25)sp(X,ey+2,2,3,'#1a0606');else{sp(X-1,ey+2,1,3,SK.B);sp(X-1,ey+4,1,1,SK.D)}
      sp(X,my-1,4,4,'#2a0806');sp(X,my-1,3,1,'#c8c0a0');sp(X+1,my+2,2,1,'#b8b090');sp(X+1,my+3,1,4,'#5e1610');if(FC.cheek<.3){sp(X+3,my-1,3,3,'#2a0806');sp(X+3,my-1,2,1,'#c8c0a0')}sp(X+2,Y+4,1,3,'#3a4a3a');if(FC.skull<.22){sp(X+4,Y,6,3,'#d8d0b8');sp(X+3,Y+3,7,1,'#5a1410')}}
    else{if(!NF){sp(X+1,ey,1,1,IR);sp(X+2,ey,1,1,SCL);sp(X+1,ey-1,3,1,SK.DD);sp(X+1,ey+1,3,1,BAG);if(fem)sp(X,ey-1,1,1,'#1a1410');
      const by=ey-3;if(FC.brows==='heavy')sp(X,by,4,2,BRC);else if(FC.brows==='thin')sp(X+1,by,3,1,mixHex(L.hairC,sb,.5));else if(FC.brows==='angled'){sp(X,by+1,1,1,BRC);sp(X+1,by,3,1,BRC)}else sp(X,by,4,1,BRC);
      switch(FC.nose){case 'long':sp(X-1,ey+1,1,4,SK.B);sp(X-2,ey+3,1,2,SK.B);sp(X-1,ey+4,2,1,SK.D);break;case 'hooked':sp(X-1,ey+1,1,1,SK.B);sp(X-2,ey+2,1,2,SK.B);sp(X-1,ey+2,1,3,SK.B);sp(X-1,ey+4,1,1,SK.D);break;
        case 'broad':sp(X-1,ey+2,1,3,SK.B);sp(X,ey+4,1,1,SK.DD);sp(X-1,ey+4,1,1,SK.D);break;case 'crooked':sp(X-1,ey+2,1,1,SK.B);sp(X-2,ey+3,1,1,SK.B);sp(X-1,ey+3,1,2,SK.B);sp(X-1,ey+4,1,1,SK.D);break;default:sp(X-1,ey+2,1,3,SK.B);sp(X-1,ey+4,1,1,SK.D)}
      sp(X,my,2,1,LIPD);if(fem||FC.mouth==='full')sp(X,my+1,2,1,LIP);if(AGE==='old'){sp(X+3,ey,1,2,SK.D);sp(X+1,Y+3,5,1,SK.D);sp(X+3,ey+4,1,2,SK.D)}}if(brim)sp(X-1,Y,10,6,'rgba(10,6,4,.3)');
      if(!fem&&!wrap){const stub=mixHex(sb,'#2a2018',.32);if(L.facial==='beard'){fillRows([[Y+10,X+5,3],[Y+11,X,9],[Y+12,X,9],[Y+13,X,8],[Y+14,X+1,7],[Y+15,X+1,5],[Y+16,X+2,3]],HC,.18);sp(X,my,2,1,'#3a2018')}else if(L.facial==='mustache')sp(X-1,my-1,4,1,HC.B);else if(L.facial==='stubble'&&!NF){for(let y=Y+11;y<Y+15;y++)for(let x=0;x<8;x++)if((x+y)%2===0)sp(X+x,y,1,1,stub)}}}
    if(marks.has('freckles'))for(const [a,b] of [[1,9],[2,10],[3,9],[4,10],[2,8]])sp(X+a,Y+b,1,1,mixHex(sb,'#6a3a20',.45));
    if(marks.has('scar')){const sc=mixHex(sb,'#e8c0b0',.45);for(let i=0;i<6;i++)sp(X+4+(i>>1),ey+1+i,1,1,sc)}
    if(marks.has('burn')){const bp=[mixHex(sb,'#a04a3a',.45),mixHex(sb,'#e0a090',.4),mixHex(sb,'#5a2a20',.42)];for(let y=ey-2;y<Y+13;y++)for(let x=3;x<9;x++)if(th(x+seed0%11,y)<.72)sp(X+x,y,1,1,bp[Math.floor(th(x,y+3)*3)])}
    if(marks.has('dirt')||!zm)sp(X+3+Math.floor(F.dirt[0][0]*4),ey+3,2,1,marks.has('dirt')?GRIME:mixHex(sb,'#3a3020',.3));
    if(L.eyewear==='glasses'){sp(X,ey-2,4,1,'#2a2420');sp(X,ey+2,4,1,'#2a2420');sp(X+3,ey-1,1,3,'#2a2420');sp(X+4,ey,5,1,'#2a2420')}else if(L.eyewear==='patch'){fillRows(box(X,ey-2,4,4),{B:'#141210',L:'#2a2622',D:'#0a0908'});sp(X+4,ey-3,9,1,'#141210')}}
  else{const e2=FC.bigEars?2:1;if(!hood&&H!=='long'){sp(X-e2,ey-1,e2,5,SK.D);sp(X+14,ey-1,e2,5,SK.D)}if(L.eyewear==='patch')for(let x=0;x<14;x++)sp(X+x,ey-3,1,1,'#141210');if(L.eyewear==='glasses'){sp(X-1,ey,1,1,'#2a2420');sp(X+14,ey,1,1,'#2a2420')}}
  // ---------------- hair
  if(!hood&&H!=='bald'){const C=HC,sheen=hex2(AGE==='old'?mixHex(L.hairC,'#a8a8a0',.42):L.hairC,34),buzzC=mixHex(sb,L.hairC,.6);
    const cap=(extra)=>{fillRows([[Y-2,X+3,8],[Y-1,X+1,12],[Y,X,14],[Y+1,X,14],[Y+2,X,14],...(extra||[])],C,.15);sp(X+3,Y-1,3,1,C.L);sp(X+2,Y,3,1,C.L);sp(X+4,Y-1,1,1,sheen);sp(X+3,Y,1,1,sheen);for(const x of [3,6,9,12])sp(X+x,Y+1,1,2,C.D);sp(X+11,Y,2,2,C.D)};
    if(front){
      if(H==='buzz'){fillRows([[Y-1,X+3,8],[Y,X+1,12],[Y+1,X,14],[Y+2,X,14]],{B:buzzC,L:mixHex(sb,L.hairC,.45),D:mixHex(sb,L.hairC,.75)});for(let x=1;x<13;x+=3)sp(X+x,Y+1,1,1,mixHex(sb,L.hairC,.8));sp(X,Y+3,1,2,buzzC);sp(X+13,Y+3,1,2,buzzC)}
      else{cap();
        if(H==='short'||H==='messy'){sp(X+1,Y+3,4,1,C.B);sp(X+9,Y+3,4,1,C.B);sp(X+8,Y+3,1,1,C.D);sp(X,Y+3,2,6,C.B);sp(X+12,Y+3,2,6,C.D);sp(X+1,Y+4,1,1,C.D)}
        if(H==='messy'){for(const x of [2,6,10])sp(X+x,Y-3,1,1,C.B);sp(X+6,Y-4,1,1,C.B);sp(X+5,Y-3,1,1,C.L);for(const x of [3,5,8,10])sp(X+x,Y+4,1,1+((x*7)%3===0?1:0),C.B);sp(X-1,Y+1,1,2,C.B);sp(X+14,Y+2,1,1,C.D)}
        if(H==='long'||H==='braid'){sp(X+6,Y,2,2,C.D);sp(X+1,Y+3,4,1,C.B);sp(X+9,Y+3,4,1,C.B);sp(X+2,Y+4,2,1,C.D);sp(X+10,Y+4,2,1,C.D);const ln=H==='long'?26:10;fillRows(box(X-1,Y+3,3,ln),C,.22);fillRows(box(X+12,Y+3,3,ln),C,.22);sp(X,Y+3,1,ln,C.L);sp(X+13,Y+3,1,ln,C.D);if(H==='long'){sp(X-2,Y+14,1,6,C.D);sp(X+15,Y+15,1,5,C.DD)}}
        if(H==='braid'){for(let y=Y+13;y<Y+37;y++)sp(X+13+((y>>1)%2),y,2,1,(y>>1)%2?C.B:C.D);sp(X+13,Y+37,3,1,'#2a1d14');sp(X+13,Y+38,2,2,C.B)}
        if(H==='ponytail'||H==='bun'){sp(X,Y+3,1,3,C.B);sp(X+13,Y+3,1,3,C.D);sp(X+3,Y+3,1,1,C.B)}
        if(H==='ponytail')fillRows(box(X+14,Y+2,2,8),{B:C.D,L:C.B,D:C.DD});if(H==='bun'){fillRows([[Y-6,X+5,4],[Y-5,X+4,6],[Y-4,X+4,6],[Y-3,X+5,4]],C);sp(X+5,Y-6,2,1,C.L);sp(X+9,Y-5,1,2,C.DD);sp(X+4,Y-2,6,1,'#2a1d14')}}}
    else if(back){
      if(H==='buzz'){fillRows([[Y-1,X+3,8],...rowsRange(Y,Y+11,X,14)],{B:buzzC,L:mixHex(sb,L.hairC,.45),D:mixHex(sb,L.hairC,.75)})}
      else{fillRows([[Y-2,X+3,8],[Y-1,X+1,12],...rowsRange(Y,Y+11,X,14)],C,.17);sp(X+4,Y-1,3,1,C.L);sp(X+5,Y-1,1,1,sheen);for(let y=Y;y<Y+11;y+=2)sp(X+3+((y>>1)%4)*2,y,1,2,C.D);
        if(H!=='long')sp(X+3,Y+12,8,1,C.D);
        if(H==='long'){fillRows(box(X-1,Y+12,16,18),C,.2);for(let x=X;x<X+14;x+=2)sp(x,Y+29,1,2,C.D);for(const x of [3,7,11])sp(X+x,Y+13,1,15,C.D)}
        if(H==='ponytail'){sp(X+5,Y+8,4,1,'#2a1d14');fillRows([[Y+9,X+5,4],...rowsRange(Y+10,Y+24,X+5,4),[Y+25,X+6,2],[Y+26,X+6,2]],C,.18);sp(X+6,Y+10,1,14,C.L)}
        if(H==='braid'){for(let y=Y+12;y<Y+38;y++)sp(X+6+((y>>1)%2),y,2,1,(y>>1)%2?C.B:C.D);sp(X+6,Y+38,3,1,'#2a1d14')}
        if(H==='bun')fillRows([[Y-6,X+5,4],[Y-5,X+4,6],[Y-4,X+4,6],[Y-3,X+5,4]],C);if(H==='messy')for(const x of [2,6,10])sp(X+x,Y-3,1,1,C.B)}}
    else{
      if(H==='buzz'){fillRows([[Y-1,X+3,8],[Y,X+1,12],[Y+1,X+2,12],...rowsRange(Y+2,Y+9,X+7,7)],{B:buzzC,L:mixHex(sb,L.hairC,.45),D:mixHex(sb,L.hairC,.75)})}
      else{fillRows([[Y-2,X+3,8],[Y-1,X+1,12],[Y,X,14],[Y+1,X,14]],C,.15);fillRows(box(X+6,Y+2,8,10),C,.17);sp(X+3,Y-1,3,1,C.L);sp(X+4,Y-1,1,1,sheen);sp(X+6,Y+2,1,6,C.B);if(H!=='long')sp(X+7,Y+12,6,1,C.D);
        if(H==='short'||H==='messy'){sp(X+5,Y+2,1,5,C.D);sp(X+1,Y+2,3,1,C.B)}if(H==='messy'){sp(X+3,Y-3,1,1,C.B);sp(X+8,Y-3,1,1,C.B);sp(X,Y+2,2,2,C.B)}
        if(H==='long'){sp(X+1,Y+2,3,1,C.B);fillRows(box(X+8,Y+12,7,18),C,.2);sp(X+14,Y+12,1,18,C.D)}
        if(H==='ponytail'){sp(X+13,Y+4,2,2,'#2a1d14');fillRows([[Y+4,X+15,3],[Y+5,X+15,4],...rowsRange(Y+6,Y+18,X+16,4),[Y+19,X+16,3],[Y+20,X+17,2]],C,.18)}
        if(H==='bun')fillRows([[Y-4,X+10,5],[Y-3,X+10,6],[Y-2,X+11,4]],C);
        if(H==='braid'){for(let y=Y+12;y<Y+36;y++)sp(X+11+((y>>1)%2),y,2,1,(y>>1)%2?C.B:C.D);sp(X+11,Y+36,3,1,'#2a1d14')}}}}
  if(H==='bald'&&hw==='none'&&!back){sp(X+4,Y+1,2,1,SK.L);sp(X+4,Y+2,1,1,hex2(sb,26))}
  if(zm&&!back&&rr()<.45&&H!=='bald'&&!hood){sp(X+3+Math.floor(rr()*7),Y-1,3,2,SK.D);sp(X+4+Math.floor(rr()*5),Y,1,1,'#5a1410')}
  // ---------------- headwear
  if(hw==='widebrim'){if(!side){fillRows([[Y-9,X+3,8],...rowsRange(Y-8,Y-3,X+2,10)],HW,.08);clr(X+6,Y-9);clr(X+7,Y-9);sp(X+6,Y-8,2,1,HW.D);sp(X+2,Y-4,10,2,'#3a2a1c');sp(X+2,Y-4,10,1,'#4a3a2a');sp(X+3,Y-8,1,4,HW.L);fillRows(box(X-5,Y-2,24,3),HW,.05);sp(X-5,Y-2,24,1,HW.L);sp(X-4,Y+1,22,1,HW.DD);clr(X-5,Y);if(F.fray<.5){clr(X+17,Y-2);clr(X+18,Y-1)}}
    else{fillRows([[Y-9,X+4,7],...rowsRange(Y-8,Y-3,X+3,9)],HW,.08);sp(X+3,Y-4,9,2,'#3a2a1c');fillRows(box(X-4,Y-2,21,3),HW,.05);sp(X-4,Y-2,21,1,HW.L)}}
  else if(hw==='bowler'){fillRows([[Y-7,X+4,6],[Y-6,X+3,8],[Y-5,X+2,10],...rowsRange(Y-4,Y-1,X+2,10)],HW,.04);sp(X+4,Y-6,3,2,HW.L);sp(X+5,Y-6,1,1,hex2(L.headC||'#3a3a3e',36));sp(X+2,Y-2,10,1,'#141210');fillRows(box(X-1,Y,16,2),HW);sp(X-1,Y,16,1,HW.L);sp(X-2,Y-1,1,1,HW.B);sp(X+15,Y-1,1,1,HW.B)}
  else if(hw==='flatcap'){fillRows([[Y-5,X+2,10],[Y-4,X,14],[Y-3,X-1,16],[Y-2,X-1,16],[Y-1,X-1,16],[Y,X,14]],HW,.14);sp(X+2,Y-4,4,1,HW.L);for(const x of [3,7,11])sp(X+x,Y-4,1,4,HW.D);sp(X+6,Y-6,2,1,HW.L);sp(X+6,Y-5,2,1,HW.B);if(front){fillRows(box(X+1,Y+1,12,1),{B:HW.D,L:HW.B,D:HW.DD});sp(X+2,Y+2,10,1,HW.DD)}else if(side){fillRows(box(X-4,Y,5,2),{B:HW.D,L:HW.B,D:HW.DD})}}
  else if(hw==='beanie'){fillRows([[Y-5,X+3,8],[Y-4,X+1,12],...rowsRange(Y-3,Y+1,X,14)],HW);if(!side)for(let x=X+1;x<X+13;x+=2)sp(x,Y-4,1,5,HW.D);else for(let x=X+2;x<X+13;x+=2)sp(x,Y-4,1,5,HW.D);fillRows(box(X-1,Y+1,16,3),{B:HW.L,L:hex2(L.headC||'#3a3a3e',28),D:HW.B,DD:HW.D});for(let x=X;x<X+15;x+=2)sp(x,Y+1,1,3,HW.B);if(F.fray<.4){sp(X+8,Y-2,1,1,'#14110f');sp(X+3,Y,1,1,'#14110f')}}
  else if(hw==='fedora'){const cxo=side?1:0;fillRows([[Y-7,X+4+cxo,6],[Y-6,X+3+cxo,8],...rowsRange(Y-5,Y-2,X+2+cxo,10)],HW,.06);clr(X+6+cxo,Y-7);clr(X+7+cxo,Y-7);sp(X+6+cxo,Y-6,2,2,HW.D);sp(X+3+cxo,Y-6,1,3,HW.L);
    sp(X+2+cxo,Y-3,10,2,'#1e1610');sp(X+2+cxo,Y-3,10,1,'#30241a');
    if(front||back){fillRows(box(X-3,Y-1,20,2),HW,.04);sp(X-3,Y-1,20,1,HW.L);sp(X-2,Y+1,18,1,HW.DD);if(front){sp(X+2,Y+1,10,1,HW.D);clr(X-3,Y);clr(X+16,Y)}}else{fillRows(box(X-5,Y-1,21,2),HW,.04);sp(X-5,Y-1,21,1,HW.L);sp(X-5,Y+1,6,1,HW.D);sp(X+12,Y-2,4,1,HW.B)}}
  else if(hw==='hood'){if(back){fillRows([[Y-4,X+2,10],...rowsRange(Y-3,Y+15,X-1,16)],HW,.08);sp(X+6,Y-3,2,17,HW.D);fillRows(box(X-3,Y+15,20,5),HW,.08)}
    else if(side){fillRows([[Y-4,X+3,10],...rowsRange(Y-3,Y+15,X+2,13)],HW,.08);sp(X+2,Y-2,1,15,HW.DD);sp(X+3,Y-2,1,15,HW.D);fillRows(box(X+3,Y+15,13,5),HW,.08)}
    else{fillRows([[Y-4,X+2,10],[Y-3,X,14],[Y-2,X-1,16],[Y-1,X-1,16]],HW,.08);fillRows(box(X-2,Y,3,16),HW);fillRows(box(X+13,Y,3,16),HW);sp(X+1,Y,12,1,HW.DD);sp(X+1,Y,1,12,HW.DD);sp(X+12,Y,1,12,HW.DD);sp(X+2,Y+1,10,1,'rgba(10,6,4,.35)');fillRows(box(X-3,Y+15,20,5),HW,.08);sp(X+3,Y+15,8,1,HW.DD)}}
  else if(hw==='bandana'){if(!back){fillRows(box(X,Y+1,14,3),HW);for(let x=X+1;x<X+14;x+=3){sp(x,Y+2,1,1,'#d8d0c0');sp(x+1,Y+3,1,1,'#d8d0c0')}if(front){sp(X+14,Y+3,3,2,HW.D);sp(X+15,Y+5,1,4,HW.D);sp(X+16,Y+5,1,3,HW.DD)}else{sp(X+13,Y+3,3,2,HW.D);sp(X+14,Y+5,1,5,HW.D)}}else{fillRows(box(X,Y+1,14,3),HW);sp(X+5,Y+4,4,3,HW.D);sp(X+4,Y+7,1,4,HW.D);sp(X+9,Y+7,1,4,HW.D)}}
  else if(hw==='goggles'){sp(X-1,Y+2,16,2,'#2a2420');if(front){for(const gx of [2,8]){fillRows(box(X+gx,Y-1,5,5),RAMP('#8a6a3a'));sp(X+gx+1,Y,3,3,'#4a6a6a');sp(X+gx+1,Y,1,1,'#a8c8c8');sp(X+gx+2,Y+2,2,1,'#2a4a4a')}sp(X+7,Y+1,1,1,'#5a4a2a')}else if(side){fillRows(box(X,Y-1,5,5),RAMP('#8a6a3a'));sp(X+1,Y,3,3,'#4a6a6a');sp(X+1,Y,1,1,'#a8c8c8')}else{sp(X+5,Y+2,4,2,'#4a3a2a')}}
  else if(hw==='facewrap'){if(front){fillRows(rowsRange(Y+9,Y+17,X-1,16),HW,.14);for(const y of [Y+11,Y+14])sp(X,y,14,1,HW.D);sp(X+2,Y+9,10,1,HW.L);sp(X+14,Y+11,3,3,HW.D);sp(X+15,Y+14,2,6,HW.D)}else if(side){fillRows(rowsRange(Y+9,Y+17,X-2,11),HW,.14);sp(X-1,Y+12,9,1,HW.D)}else{fillRows(box(X,Y+10,14,3),HW);sp(X+5,Y+13,4,5,HW.D)}}
  // Brodie helmet: shallow steel bowl with a wide flat brim
  else if(hw==='helmet'){fillRows([[Y-6,X+3,8],[Y-5,X+1,12],...rowsRange(Y-4,Y-2,X,14)],HW,.05);sp(X+3,Y-5,3,2,'#8a8e90');sp(X+4,Y-5,1,1,'#b0b4b6');fillRows(box(X-4,Y-1,22,2),HW,.04);sp(X-4,Y-1,22,1,'#8a8e90');sp(X-3,Y+1,20,1,'#2a2e32');if(!back){sp(X,Y+2,1,9,'#3a2a1c');sp(X+13,Y+2,1,9,'#3a2a1c')}}
  }
  // ---------------- lantern
  if(L.lantern){const r=tb(41),lx=front?r[1]+1:side?16:r[1]+r[2]-5;
    sp(lx+1,36,1,3,'#3a3028');sp(lx,38,4,1,'#4a4038');
    fillRows(box(lx,39,4,6),{B:'#2a241e',L:'#3a3028',D:'#1a1612'});
    sp(lx,39,4,1,'#3a3028');sp(lx,44,4,1,'#1a1612');sp(lx+1,40,2,4,L.lantern===2?'#3a3a32':'#ffd27a');
    if(L.lantern!==2)sp(lx+1,41,1,1,'#fff0c0')}}
function x0edge(T){return T[1][1]}
const spriteCache=new Map();

