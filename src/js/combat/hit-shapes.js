// ---------- where things really are: what a swing touches, what the cursor is on, and a way to see both ----------
// The rule: what you SEE is what counts. A blade drawn into a body has hit it. Nothing hits from further off than it is drawn.
// How far each weapon is drawn, from his feet, in the strike frame looking left and right. Up and down are foreshortened, so this length is used all round.
// New weapon or new picture: measure it again (AGENTS.md, "Hit shapes").
const DRAWN_REACH={fists:37,knife:44,hatchet:46,hammer:45,bat:56,rebar:55,pipe:55,machete:53,brick:37,board:55,bone:42,bottle:42,golf:59,singletree:54,spoke:47,axehandle:55,tireiron:47,cornknife:50,shovel:57,cleaver:45,razor:42,knuckles:37,poker:50,sickle:48,hoe:60,rake:60,huskhook:43,shears:43,scoop:59,hoofknife:40,crowbar:55,pitchfork:56,hayhook:45,icepick:41,blackjack:42,nightstick:50,flail:52,hayknife:59,billhook:49,posthole:60,chain:49,snare:58,brand:59,woodaxe:57,pickaxe:57,sledge:57,scythe:55,maul:57,mattock:56,trenchknife:44,canesword:60,broadaxe:58,saber:63,pulaski:57};
for(const id in DRAWN_REACH)if(MELEE[id])MELEE[id].range=DRAWN_REACH[id];
// which pixels of a picture are filled in, worked out once for each picture
const PIC_MASK=new WeakMap();
function picMask(c){let m=PIC_MASK.get(c);if(m)return m;const w=c.width,h=c.height,k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d',{willReadFrequently:true});g.drawImage(c,0,0);const d=g.getImageData(0,0,w,h).data,a=new Uint8Array(w*h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]>90?1:0;PIC_MASK.set(c,m={w,h,a});return m}
// a crawling or lying one is long: from here to here on the ground, measured from the pictures. 0 toward you, then clockwise
const CRAWL_LINE=[[-2,-4,-2,-28],[-10,-12,24,-28],[-16,-8,22,-8],[-10,-26,20,-6],[-1,-38,-1,-14]];
function zLine(z){const s=z.sc||1;if(z.downT>0||z.dormant)return[-26*s,2,26*s,2];if(!z.crawler)return null;const d=dir8(z.dir),l=CRAWL_LINE[d>4?8-d:d],k=d>4?-1:1;return[l[0]*k*s,l[1]*s,l[2]*k*s,l[3]*s]}
const Z_BODY=12,ON_EXACT=[[0,0],[3,0],[-3,0],[0,3],[0,-3]],ON_NEAR=[...ON_EXACT,[9,0],[-9,0],[0,9],[0,-9],[6,6],[-6,6],[6,-6],[-6,-6]];      // in the new fight a near miss with the cursor still counts
// is this point of the world on it, as it is drawn?
function onZed(z,x,y){const s=z._sil,off=z._silAt;if(!(z.downT>0||z.dormant)&&s&&off&&now-s[3]<.3){const m=picMask(s[0]),sc=s[5]/m.w,px=(x-Math.round(z.x)-off[0])/sc,py=(y-Math.round(z.y)-off[1])/sc;
    for(const [i,j] of NF.on?ON_NEAR:ON_EXACT){const X=Math.floor(px+i),Y=Math.floor(py+j);if(X>=0&&Y>=0&&X<m.w&&Y<m.h&&m.a[Y*m.w+X])return true}return false}
  const l=zLine(z);if(l)return distSeg2(x,y,z.x+l[0],z.y+l[1]-6,z.x+l[2],z.y+l[3]-6)<=18*18;return Math.abs(x-z.x)<15&&y>z.y-66&&y<z.y+5}
// the one the cursor is on. Two of them, one in front of the other: the one in front
function zedAtCursor(){const x=mouse.wx,y=mouse.wy;let b=null;for(const z of Z){if(z.hideUntil>now||z.hp<=0||Math.abs(z.x-x)>60||Math.abs(z.y-y)>90)continue;if(b&&z.y<=b.y)continue;if(onZed(z,x,y))b=z}return b}
// where he aims. With something to swing in his hands, and the cursor on one of them, he swings at where it STANDS, not at the spot on the screen
function playerAim(){const w=curW();if(w&&w.type==='melee'){const z=NF.on&&mouse.aim&&nfLocked()?nfLocked().z:zedAtCursor();if(z&&Math.hypot(z.x-P.x,z.y-P.y)<220){const l=zLine(z),dx=z.x+(l?(l[0]+l[2])/2:0)-P.x,dy=z.y+(l?(l[1]+l[3])/2:0)-P.y;if(Math.abs(dx)+Math.abs(dy)>2)return Math.atan2(dy,dx)}}
  return Math.atan2(mouse.wy-(P.y-22),mouse.wx-P.x)}
// does this swing touch it? On the ground first; then by what is drawn: his weapon and arms, past his own body, over its picture
function swingTouches(z,x,y,atk){const l=zLine(z),pic=z._sil&&z._silAt&&now-z._sil[3]<1;let low=0;
  if(l){for(let i=0;i<=4;i++){const u=i/4;if(meleeContact(x,y,atk.aim,atk.reach,atk.arc,z.x+l[0]+(l[2]-l[0])*u,z.y+l[1]+(l[3]-l[1])*u,Z_BODY)){if(!z.crawler||!pic||distSeg2(x,y,z.x+l[0],z.y+l[1],z.x+l[2],z.y+l[3])<30*30)return true;low=1;break}}}      // low and long, and a weapon pointing down the screen is drawn short: the picture has to get there too, give or take a hand
  else if(meleeContact(x,y,atk.aim,atk.reach,atk.arc,z.x,z.y,z.r))return true;
  const s=z._sil,off=z._silAt;if(l&&!z.crawler||!s||!off||now-s[3]>1||Math.hypot(z.x-x,z.y-y)>atk.reach+z.r+(l?34:12))return false;
  if(Math.abs(angDiff(Math.atan2(z.y-y,z.x-x),atk.aim))>atk.arc/2+.45)return false;const c=heroFrame();if(!c)return false;
  const H=picMask(c),M=picMask(s[0]),sc=s[5]/M.w,ca=Math.cos(atk.aim),sa=Math.sin(atk.aim);let n=0;
  for(let j=0;j<H.h;j++)for(let i=0;i<H.w;i++){if(!H.a[j*H.w+i])continue;const px=i-HERO_CFG.fx,py=j-HERO_CFG.fy;if(px*ca+(py+28)*sa<14||py<-36&&Math.abs(px)<14)continue;      // not his own head or hat
    const X=Math.floor((x+px-z.x-off[0])/sc),Y=Math.floor((y+py-z.y-off[1])/sc);const on=(X,Y)=>X>=0&&Y>=0&&X<M.w&&Y<M.h&&M.a[Y*M.w+X];if(on(X,Y)||low&&(on(X,Y+8)||on(X+8,Y+4)||on(X-8,Y+4)||on(X+8,Y)||on(X-8,Y)||on(X,Y-8)))if(++n>=5)return true}
  return false}
// ---- F2, "Show hit shapes". Yours in white (red while it can hit), their bodies in green, head and leg zones in yellow, their blows in orange (red as they land)
function drawHitShapes(){if(!CHEAT.hits||P.dead)return;const g=ctx,S=KS,line=(c,w=1.5)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
  const poly=(pts,c,fill)=>{g.beginPath();pts.forEach(([x,y],i)=>{const [X,Y]=toS(x,y);i?g.lineTo(X,Y):g.moveTo(X,Y)});g.closePath();if(fill){g.fillStyle=fill;g.fill()}line(c)};
  const fan=(x,y,a,arc,r0,r1)=>{const o=[];for(let i=0;i<=14;i++){const q=a-arc/2+arc*i/14;o.push([x+Math.cos(q)*r1,y+Math.sin(q)*r1])}for(let i=14;i>=0;i--){const q=a-arc/2+arc*i/14;o.push([x+Math.cos(q)*r0,y+Math.sin(q)*r0])}return o};
  const pill=(x0,y0,x1,y1,r)=>{const a=Math.atan2(y1-y0,x1-x0),o=[];for(let i=0;i<=10;i++){const q=a+Math.PI/2+Math.PI*i/10;o.push([x0+Math.cos(q)*r,y0+Math.sin(q)*r])}for(let i=0;i<=10;i++){const q=a-Math.PI/2+Math.PI*i/10;o.push([x1+Math.cos(q)*r,y1+Math.sin(q)*r])}return o};
  g.save();const w=curW();if(w&&w.type==='melee'){const d=meleeDef(w),A=P.atk,live=A&&A.live;poly(fan(P.x,P.y,A?A.aim:P.aim,d.arc,d.reach*COMBAT_CFG.hitBaseReach,d.reach),live?'#ff4030':'rgba(255,255,255,.55)',live?'rgba(255,60,40,.3)':null)}
  poly(pill(P.x,P.y,P.x+.01,P.y,P.r),'#60a8ff');
  for(const z of Z){if(Math.abs(z.x-P.x)>500||Math.abs(z.y-P.y)>320)continue;const l=zLine(z);poly(l?pill(z.x+l[0],z.y+l[1],z.x+l[2],z.y+l[3],Z_BODY):pill(z.x,z.y,z.x+.01,z.y,z.r),'#60d060');
    if(!l){const [hx,hy,hr]=nfHead(z),s=z.sc||1;poly(pill(z.x+hx*s,z.y+hy*s,z.x+hx*s+.01,z.y+hy*s,hr*s),'#f0d040');poly([[z.x-12*s,z.y-24*s],[z.x+12*s,z.y-24*s],[z.x+12*s,z.y+6],[z.x-12*s,z.y+6]],'rgba(240,208,64,.6)')}
    if(NF.on&&z.nf){const [tx,ty]=toS(z.x,z.y-82);text(`${Math.max(0,Math.round(z.hp/z.maxHp*100))}%${z.nfThroat>0?'  bleeding out '+z.nfThroat.toFixed(1):''}${z.nfBlind?'  blind':''}${z.nfDaze>now?'  dazed':''}${z.nfLimp?'  bad leg':''}${z.zx.oneArm?'  arm off':z.nfArm>0?'  bad arm':''}`,tx,ty,'#60d060',400,13,'center')}
    const n=z.nf;if(n&&(n.s==='tell'||n.s==='strike')){const K=NF_CFG[n.k],on=n.s==='strike',a=n.a==null?z.dir:n.a,c=Math.cos(a),s=Math.sin(a),sw=n.k==='sweep',m=sw?n.side:1,s0=sw?-K.near:-K.half,s1=sw?K.far:K.half,at=(f,q)=>[z.x+c*f-s*q*m,z.y+s*f+c*q*m];
      poly([at(-9,s0),at(K.front,s0),at(K.front,s1),at(-9,s1)],on?'#ff4030':'#f09030',on?'rgba(255,60,40,.3)':null)}
    else if(!n&&(z.atk>0||z.lunge)){const D=infAtkDef(z,z.atkK||'swipe');poly(fan(z.x,z.y,z.dir,Math.min(6.28,D.arc*2),0,z.r+D.reach),'#f09030')}}
  g.restore()}
