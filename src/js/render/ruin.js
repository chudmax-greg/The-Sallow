// ---------- half a century of nobody living here ----------
// spec.wear: 0 looked after, 1 weathered, 2 run down, 3 close to falling in. Set per building in world/hollow-creek.js.
// Only the picture changes: doors, barricades and search spots stay where they are. Everything comes out of the building's own seed, so a house always looks the same.
const GREYWOOD=['#6d675b','#5c564b','#7f796b','#655f54'],DECK=['#6b6153','#5c5346','#746a5a','#635949'].map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)));
// what a spot of roof looks like after losing its covering: null while the shingles are still on
function roofRuin(U,V,key,wr,tin,side=0){const n=tin?0:.0,a=vnoise(U/38+key*3+side,V/24+5,1)*.68+vnoise(U/11+side,V/9+key,1)*.32,h=[9,.80,.715,.655][wr]+n;if(a<h-[0,.035,.055,.075][wr])return null;
  if(a>=h){const r=((U%26)+26)%26;if(r<5)return r===0?[96,80,60]:r===4?[36,28,21]:[74,60,45];const p=((V%31)+31)%31;return p<3?[58,48,37]:[13,11,10]}
  const p=((V%9)+9)%9,c=DECK[(hh((U/70)|0,(V/9)|0,key)*4)|0];return p===8?[26,21,17]:p===0?c.map(v=>v+16):hh(U>>1,V>>1,key)<.05?c.map(v=>v-26):c}
// ridges bow where the rafters have gone
const roofSag=(S,x0,x1,yB,yT)=>{const A=[0,2,8,15][S.wear||0],c=.36+hh(S.seed,41,2)*.28;return(x,y)=>{if(!A)return 0;const t=clamp((x-x0)/(x1-x0),0,1),q=t<c?t/c:(1-t)/(1-c);return Math.round(A*Math.sin(q*Math.PI/2)*clamp((yB-y)/(yB-yT)*1.6,0,1))}};
// boards off, stains, rot. Works on whatever wallFace has just drawn
function wearWall(f,X,Y,w,h,S,key){const wr=S.wear,N=Math.round(w*h/9000*wr*(S.wall==='brick'||S.wall==='stone'||S.wall==='ashlar'?.8:1.25)+(hh(key,51,w)<.5?1:0)),rnd=(k,q)=>hh(k+3,q+50,key+(w|0));
  for(let k=0;k<w/26*wr;k++){const x=rnd(k,1)*(w-4)|0,y=rnd(k,2)*h*.5|0,l=Math.min(h-y,18+rnd(k,3)*50|0);f(X+x,Y+y,2+k%3,l,'rgba(28,24,16,.16)');f(X+x+1,Y+y,1,l*.7|0,'rgba(28,24,16,.2)')}
  if(S.wall==='brick')for(let k=0;k<N;k++){const cx=rnd(k,4)*(w-34)|0,cy=rnd(k,5)*(h-16)|0,n=2+(rnd(k,6)*3*wr|0);for(let i=0;i<n;i++){const r=(cy/5|0)+(hh(i,k,key)*3|0),x=Math.round((cx+hh(i,k+9,key)*26)/10)*10-(r%2)*5;if(x>1&&x<w-11&&r*5+5<h){f(X+x,Y+r*5,9,5,'#1d1410');f(X+x,Y+r*5+4,9,1,'#54382c')}}if(k%2)f(X+cx,Y+cy+14,20+rnd(k,7)*16|0,4,'rgba(178,166,146,.14)');
      if(k%3===0){let x=cx,y=cy;for(let i=0;i<7+wr*4&&y<h-4;i++){f(X+x,Y+y,6,1,'#1d1410');f(X+x+5,Y+y,1,5,'#1d1410');x+=5;y+=5;if(x>w-10)break}}}
  else if(S.wall==='stone'||S.wall==='ashlar')for(let k=0;k<N;k++){const x=rnd(k,4)*(w-24)|0,y=rnd(k,5)*(h-14)|0;if(k%2){f(X+x,Y+y,11+(rnd(k,6)*9|0),9,'#1f1a13');f(X+x,Y+y+8,12,1,'#8d8162')}else{let a=x,b=y;for(let i=0;i<14+wr*8&&b<h-3;i++){f(X+a,Y+b,1,2,'#3c3424');b+=2;a+=hh(i,k,key)<.5?1:hh(i,k,key)<.7?-1:0}}f(X+x-4,Y+y+10,14,4,'rgba(82,96,50,.4)')}
  else{const lap=S.wall==='batten'?0:5;for(let k=0;k<N;k++){const L=16+(rnd(k,4)*(wr>2?58:38)|0),x=4+(rnd(k,5)*Math.max(1,w-L-8)|0);
      if(lap){const n=1+(rnd(k,6)*(wr+1)|0),y=((rnd(k,7)*(h-n*5-8))/5|0)*5;f(X+x,Y+y,L,n*5,'#17120e');for(let q=((x/16|0)+1)*16;q<x+L-3;q+=16){f(X+q,Y+y,4,n*5,'#4f4232');f(X+q,Y+y,1,n*5,'#6b5a45')}f(X+x,Y+y,L,1,'#0c0907');for(let r=0;r<n;r++)if(hh(r,k,key)<.5)f(X+x,Y+y+r*5,3+(hh(r,k,key+1)*9|0),4,GREYWOOD[r%4]);
        // the board that came loose, hanging by one nail
        if(rnd(k,8)<.5){const c=GREYWOOD[k%4],s=rnd(k,9)<.5?1:-1,l=Math.min(L,26);for(let i=0;i<l;i++){const yy=Y+y+n*5+(i*.55|0),xx=s>0?X+x+i:X+x+L-i;if(yy+4<Y+h){f(xx,yy,1,4,c);f(xx,yy,1,1,'#8b8576');f(xx,yy+4,1,1,'#1a1510')}}}}
      else{const q=(x/16|0)*16,l=20+(rnd(k,6)*h*.5|0),y=rnd(k,7)<.6?h-l:rnd(k,7)*(h-l)|0;f(X+q+4,Y+y,11,l,'#17120e');f(X+q+4,Y+y,11,1,'#0c0907');for(let j=0;j<3;j++)f(X+q+4+j*4,Y+y-3,3,3+(hh(j,k,key)*5|0),GREYWOOD[j]);f(X+q+4,Y+y+(l*.5|0),11,4,'#4f4232')}}
    // rot coming up from the ground
    for(let x=0;x<w;x+=3){const a=(vnoise(x/14+key,3,1)*.6+hh(x,7,key)*.4)*(8+wr*9);f(X+x,Y+h-a,3,a,'rgba(34,32,20,.38)');if(hh(x,8,key)<.06*wr)f(X+x,Y+h-a*.6,3,a*.6,'#17120e')}}}
// windows: whole, smashed, or nothing left but the hole
function ruinWin(f,cx,y,h,bd,kind,t,lo,S){const wr=S.wear||0,r=hh(cx,y|0,S.seed+wr),sack=S.seed%3===0,rag=k=>sack?k%5===2?'#626e7e':k%3?'#9a9072':'#7f765c':k%3?'#5d5646':'#4c4638';if(!wr){frontWin(f,cx,y,h,bd?'board':kind,t,lo);return}
  if(bd){frontWin(f,cx,y,h,'board',t,lo);if(r<.3*wr){const q=[.14,.4,.68][(r*37|0)%3],Y=y+h*q|0;f(cx-12,Y-1,24,9,'#0b0b0c');for(let k=0;k<24;k++)f(cx-13+k,Y+3+k*.8|0,1,5,k%2?'#5e4830':'#66503a')}return}
  const mode=wr===1?(r<.5?0:1):wr===2?(r<.14?0:r<.68?1:2):(r<.45?1:2),x=cx-15;frontWin(f,cx,y,h,mode?'bare':kind,t,lo);if(!mode)return;const mid=y+(h>>1);
  if(mode===1){for(let p=0;p<4;p++){if(hh(p,cx,S.seed)>.55+wr*.14)continue;const a=x+3+(p%2)*13,b=p<2?y+3:mid+3,hh2=(p<2?mid-y:y+h-mid)-6;f(a,b,11,hh2,'#060707');for(let i=0;i<11;i++){const j=(hh(i>>1,p,cx)*hh2*.42)|0,j2=(hh(i>>1,p+4,cx)*hh2*.3)|0;if(i<3||i>7||hh(i,p,cx)<.25)f(a+i,b,1,j,'#46565c');if(i<2||i>8)f(a+i,b+hh2-j2,1,j2,'#3a484e')}}
    if(r>.4&&r<.6)for(let k=0;k<9;k++)f(x+4+k,y+4,1,h*.7-k*4,rag(k))}
  else{f(x+1,y+1,28,h-2,'#060707');f(x+1,y+1,28,1,'#2c2219');f(x+2,y+1,2,h-2,'#3c3024');f(x+26,y+1,2,h-2,'#3c3024');for(let k=0;k<22;k++)f(x+4+k,mid+(k*.5|0),1,3,t);if(r>.75)for(let k=0;k<12;k++)f(x+4+k,y+3,1,h*.55-Math.abs(k-5)*3+hh(k,2,cx)*6,rag(k));const n=r<.8?15:-6;f(x+n,y+h-1,22,6,'#1a1510')}}
// bites out of a painted board, and grey wood where the paint has gone
function gnaw(f,x0,x1,y,h,key,wr){for(let x=Math.round(x0);x<x1;x+=3){const w=Math.min(3,x1-x),g=vnoise(x/21+key,(y|0)+3,1),b=vnoise(x/13+key*2,(y|0)+9,1);if(g>.74-wr*.1)f(x,y+1,w,h-1,GREYWOOD[(x/29|0)&3]);else if(hh(x,y|0,key)<.05*wr)f(x,y+2,w,h-3,'#6d675b');
    const e=(b-(.93-wr*.055))*h*9;if(e>0){const q=Math.min(h,Math.ceil(e));f(x,y+h-q,w,q,'#17110d');if(q<h)f(x,y+h-q-1,w,1,'#4f4232')}}}
// what grows on it: creeper up the walls, weeds along the foot
function overgrow(f,OX,OY,W,H,S,key){const wr=S.wear,C=['#3d5a2a','#34502a','#4a6632','#2e4422'],runs=3+wr*(wr>1?6:3);for(let k=0;k<runs;k++){const side=hh(k,61,key);let x=side<.38?OX+2+hh(k,62,key)*34|0:side<.76?OX+W-3-(hh(k,62,key)*34|0):OX+(hh(k,62,key)*W|0);const e=OY-16-(hh(k,63,key)*H*(.35+(wr>1?.27:.2)*wr)|0);
    for(let y=OY-1;y>e;y--){f(x,y,1,1,'#2a3420');if(hh(y,k,65)<.6)f(x-4+(hh(y,k,66)*8|0),y,3,2,C[(hh(y,k,67)*4)|0]);if(hh(y,k,68)<.32)x+=hh(y,k,69)<.5?-1:1}
    if(side<.76)for(let j=0;j<14*wr;j++)f(x-13+(hh(j,k,70)*26|0),e-9+(hh(j,k,71)*20|0),4,3,C[(hh(j,k,72)*4)|0])}
  for(let x=OX-4;x<OX+W+4;x+=2){const q=vnoise(x/22+key,9,1);if(q<.42)continue;const l=3+(q-.42)*[0,18,42,56][wr]*hh(x,64,key)*2|0;f(x,OY-l,1,l,['#4a5a30','#5a6a38','#3d4a28','#6e7446'][x&3])}}
// a porch that has lost a post: which one, and how far the roof has come down over it
function porchRuin(b){const S=b.spec,p=S.porch;if(p.ruin)return p.ruin;const wr=S.wear||0,dc=dcOf(b),X=[];for(let k=0;k<p.posts;k++){let x=p.x0+4+(p.x1-p.x0-34)*k/(p.posts-1);if(Math.abs(x+13-dc)<34)x=x+13<dc?dc-50:dc+24;X.push(Math.round(x))}
  let gone=-1;if(wr>1){let bd=70;X.forEach((x,k)=>{const d=Math.abs(x+13-dc)+hh(k,S.seed,33)*40;if(d>bd){bd=d;gone=k}})}const A=gone<0?0:[0,0,9,17][wr],c=gone<0?0:X[gone]+13,L=(p.x1-p.x0)*.42;return p.ruin={X,gone,sag:x=>A?Math.round(A*Math.exp(-(((x-c)/L)**2)*2.2)):0}}
// the same fifty years, indoors: rain through the roof, plaster off the laths, leaves blown in. hung = pictures and windows to keep clear of
function wearRoomWall(look,wr,key,hung,bare){return(w,h)=>{const src=look(w,h);return mk(w,h,(f,g)=>{g.drawImage(src,0,0);const clear=(a,z)=>!hung.some(q=>q[1]>a-26&&q[1]<z+26),foot=h-10;
  for(let k=0;k<w/34*wr;k++){const x=hh(k,81,key)*w|0,l=(.25+hh(k,82,key)*.65)*foot|0,n=3+(hh(k,83,key)*9|0);for(let i=0;i<n;i+=2)f(x+i,0,2,Math.max(3,l-Math.abs(i-n/2)*4),'rgba(46,34,16,.13)');f(x+(n>>1),0,1,l*.8|0,'rgba(40,28,14,.22)')}
  for(let x=0;x<w;x+=4){const a=6+vnoise(x/22+key,5,1)*9*wr|0;f(x,0,4,a,'rgba(34,30,18,.24)');const b=vnoise(x/18+key,8,1)*8*wr|0;f(x,foot-b,4,b,'rgba(30,34,20,.3)')}
  if(!bare)for(let k=0;k<w*h/26000*wr+(hh(key,84,1)<.6?1:0);k++){const pw=22+(hh(k,85,key)*(wr>2?46:28)|0),ph=16+(hh(k,86,key)*(wr>2?34:22)|0),x=6+(hh(k,87,key)*Math.max(1,w-pw-12)|0),y=4+(hh(k,88,key)*Math.max(1,foot-ph-30)|0);if(!clear(x,x+pw))continue;
    for(let r=0;r<ph;r++){const t=Math.abs(r-ph/2)/(ph/2),i=Math.round(t*t*pw*.14+vnoise(r/7+k*9,key+89,1)*pw*.42+hh(r>>1,k,key)*3),j=Math.round(t*t*pw*.14+vnoise(r/6+k*9,key+97,1)*pw*.42+hh(r>>1,k,key+4)*3),n=pw-i-j;if(n<4)continue;const e=(y+r)%5;f(x+i,y+r,n,1,e===4?'#15100c':e===0?'#7a6548':'#5f4c36');f(x+i-1,y+r,1,1,'#2a2118');f(x+pw-j,y+r,1,1,'#a89e88')}}
  // paper hanging off in a strip
  if(!bare&&hh(key,91,2)<.35*wr){const x=10+(hh(key,92,2)*Math.max(1,w-40)|0);if(clear(x,x+14))for(let r=0;r<34;r++){f(x,8+r,13-(r/6|0),1,r<3?'#2a2118':'#8f8468');if(r>20)f(x+2-(r-20>>2),8+r,12-(r/6|0),1,r%2?'#a39a80':'#8f8468')}}})}}
function wearRoomFloor(look,wr,key){return(w,h)=>{const src=look(w,h);return mk(w,h,(f,g)=>{g.drawImage(src,0,0);
  for(let k=0;k<w*h/16000*wr;k++){const cx=hh(k,93,key)*w,cy=hh(k,94,key)*h,r=14+hh(k,95,key)*26;for(let y=-r*.6|0;y<r*.6;y+=2){const a=Math.sqrt(Math.max(0,1-(y/(r*.6))**2))*r*(.8+hh(y,k,96)*.2)|0;const x0=Math.max(0,cx-a|0),n=Math.min(w,cx+a|0)-x0;if(n>0&&cy+y>0&&cy+y<h-2)f(x0,cy+y|0,n,2,'rgba(22,20,12,.2)')}}
  // plaster and dirt, thickest along the walls
  for(let k=0;k<w*h/1500*wr;k++){const e=hh(k,97,key)<.55,x=e?(hh(k,98,key)<.5?hh(k,99,key)*26:w-6-hh(k,99,key)*26):hh(k,99,key)*(w-6),y=hh(k,100,key)*(h-5),q=hh(k,101,key);f(x|0,y|0,2+(q*5|0),2+(q*3|0),['#8d8570','#6f6753','#a39a82','#54493a','#4a4030'][(hh(k,102,key)*5)|0]);}
  for(let k=0;k<w*h/2600*wr;k++){const x=hh(k,103,key)*(w-4)|0,y=hh(k,104,key)*(h-3)|0;f(x,y,3,2,['#6b4a28','#7a5a2c','#5a4424','#4a4a26'][(hh(k,105,key)*4)|0])}
  for(let k=0;k<w*h/30000*wr;k++){const x=hh(k,106,key)*Math.max(1,w-34)|0,y=hh(k,107,key)*(h-8)|0,l=16+(hh(k,108,key)*16|0);for(let i=0;i<l;i++){const d=(i*(hh(k,109,key)-.5)*.6)|0;if(y+d<0||y+d>h-5)continue;f(x+i,y+d,1,4,'#2a2118');f(x+i,y+d,1,3,'#7a6a50');f(x+i,y+d,1,1,'#968569')}}})}}

// the same windows from indoors, in a side wall: panes gone, a board across, or a curtain run up out of sacking. x,y is the corner of the first pane
function wornWindow(x,y,key,wr,G,D){const m=(a,b)=>`rgb(${a.map((v,i)=>v+(b[i]-v)*D|0).join()})`,air=m([16,22,26],[92,106,84]),r=hh(key,1,31);
  for(const [q,[gx,gy]] of [[0,0],[14,0],[0,17],[14,17]].entries()){if(hh(key,q,32)>.22+wr*.17)continue;rect(x+gx,y+gy,11,14,air);for(let j=0;j<11;j++){const u=hh(j>>1,q,key)*5|0,v=hh(j>>1,q+4,key)*4|0;rect(x+gx+j,y+gy,1,1+u,G);if(j<3||j>7)rect(x+gx+j,y+gy+14-v,1,v,G)}}
  if(r<.1*wr)for(const [yy,o] of [[4,0],[20,2]]){rect(x-4,y+yy-1,33,9,'#17100c');for(let j=0;j<31;j++){rect(x-3+j,y+yy+(j*o/31|0),1,7,'#6e5236');rect(x-3+j,y+yy+(j*o/31|0),1,1,'#94724e')}}
  else if(r>.72)for(let j=0;j<9;j++){const l=30-(j>5?(j-5)*6:0)-hh(j,3,key)*5|0;rect(x-1+j,y-1,1,l,j%4===1?'#8a8064':'#a89e80');if(j%4<2&&j)for(const v of [9,14])if(l>v+3)rect(x-1+j,y+v,1,2,'#66738a')}}
