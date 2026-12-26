// ---------- the player: 8 directions, his own frames for every weapon (pictures in player-art.js) ----------
// Two layers: the legs, and everything above the belt. That is why he can walk any way he likes while aiming or swinging.
const HERO_CFG={step:12,fireHold:.5,raise:.1,heavyAt:.25,cw:134,ch:112,fx:67,fy:103};
const HERO_BOB=[1,1,0,0,1,1,0,0];                                                        // the body drops a pixel on these walk steps
const HERO_SIDE=[0,-1,-1,-1,0,1,1,1];                                                    // which way "forward" is on screen, for the lunge
const HERO_POSE={one:['hq','hh','hs','hf'],stab:['jb','hh','js','hf'],two:['aq','ah','as','af'],punch:['pg','pg','pj','pj'],thrust:['tb','tb','tf','tf']};   // cock back, held up high, strike, low finish
const HERO={raw:{},dye:'',img:{},heads:[],cells:new Map(),aimAt:-9,fireAt:-9,wasAiming:false,last:null};
// 0 toward you, then clockwise on the compass: 1 down-left, 2 left, 3 up-left, 4 away, 5 up-right, 6 right, 7 down-right
const dir8=a=>((Math.round(a/(Math.PI/4))+6)%8+8)%8;
// his colours (the suspenders always stay brown leather). Each part keeps its own light and shade: only the colour underneath changes. null = leave it as drawn
const HERO_SKIN=['#cda482',null,'#a47a5b','#8a6347','#6c4a35','#5a3f2f'],HERO_HAIR={'#1e1a16':'#332c28','#5a3e26':'#704d30','#8a6a3e':'#87663e','#b89a5e':'#ad8f59','#7a2e1a':'#783b24','#9a9a92':'#888680','#d8d0c0':'#b9b2a2'};
// hat colours, a shade lighter than the swatches so the folds still show
const HERO_HAT={'#2e2218':'#4c3b2c','#3a3a3e':'#58585b','#5a3a2a':'#6c4936','#4e5a3e':'#5c6449','#6a5a3a':'#7c6b4a','#7a2e1a':'#773c2d'};
const HERO_MID={hat:92,skin:150,hair:70,shirt:160,trousers:80,boots:75};                // how bright the middle shade of each part is in the drawing
const lumOf=n=>.299*(n>>16)+.587*(n>>8&255)+.114*(n&255);
function heroColors(L){const w=k=>{const o=wearOf(L,k);return o===WEARC[k][0]?null:o[2]};return{hat:HERO_HAT[L.headC]||L.headC||'#4c3b2c',skin:HERO_SKIN[L.skin]||null,hair:HERO_HAIR[L.hairC]||null,shirt:w('shirt'),trousers:w('trousers'),boots:w('boots')}}
function heroDye(im,C){const parts=Object.keys(C).filter(k=>C[k]);if(!parts.length)return im;
  const lut=new Map();for(const k of parts){const n=parseInt(C[k].slice(1),16),B=[n>>16,n>>8&255,n&255],m=HERO_MID[k];
    for(const c of HERO_PARTS[k]){const r=Math.min(1.6,lumOf(c)/m),s=(r-1)*9,o=B.map(v=>clamp(Math.round(v*r+s),0,235));lut.set((255<<24|(c&255)<<16|(c>>8&255)<<8|c>>16)>>>0,(255<<24|o[2]<<16|o[1]<<8|o[0])>>>0)}}
  const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const d=g.getImageData(0,0,c.width,c.height),u=new Uint32Array(d.data.buffer);let last=0,to=0;for(let i=0;i<u.length;i++){const v=u[i];if(!v)continue;if(v!==last){last=v;to=lut.get(v)||v}u[i]=to}g.putImageData(d,0,0);return c}
// the scar over his eye is one colour of its own in the drawing, so without the scar each of those pixels takes the one beside it
const HERO_SCAR=0xe0b199,heroScar=()=>(LOOK.marks||[]).includes('scar');
function heroUnscar(im){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const d=g.getImageData(0,0,c.width,c.height),u=new Uint32Array(d.data.buffer),s=(255<<24|(HERO_SCAR&255)<<16|(HERO_SCAR>>8&255)<<8|HERO_SCAR>>16)>>>0;
  for(let i=u.length-1;i>=0;i--)if(u[i]===s)u[i]=u[i+1]||u[i-1];g.putImageData(d,0,0);return c}
// new colours picked: throw away the dyed copies, they are made again from the pictures already loaded
function heroRecolor(){const k=JSON.stringify([heroColors(LOOK),LOOK.hair,LOOK.facial,LOOK.head,heroScar()]);if(k===HERO.dye)return;HERO.dye=k;HERO.img={};HERO.heads=[];HERO.cells.clear();HERO.last=null}
function heroImg(id){let h=HERO.img[id];if(h)return h;const A=id==='heads'?HERO_HEADS:HERO_ART[id];if(!A)return null;let r=HERO.raw[id];if(!r){r=HERO.raw[id]=new Image();r.src='data:image/png;base64,'+A.p}
  if(!r.complete||!r.naturalWidth)return null;return HERO.img[id]={im:heroDye(id==='heads'&&!heroScar()?heroUnscar(r):r,heroColors(LOOK)),ok:true}}
const heroReady=id=>{const h=heroImg(id);return !!(h&&h.ok)};
// his head from one side: hair, then beard, then hat. A hat first hides the hair that would be under it
function heroHead(d){let c=HERO.heads[d];if(c)return c;c=HERO.heads[d]=document.createElement('canvas');c.width=HERO_CFG.cw;c.height=HERO_CFG.ch;const g=c.getContext('2d'),im=HERO.img.heads.im,M=HERO_HEADS.m;
  const put=k=>{const m=M[d+k];if(m)g.drawImage(im,m[0],m[1],m[2],m[3],m[4],m[5],m[2],m[3])};
  put(M[d+'h_'+LOOK.hair]?'h_'+LOOK.hair:'h_messy');if(LOOK.facial!=='stubble')put(M['0b_'+LOOK.facial]?'b_'+LOOK.facial:'b_none');
  if(LOOK.head&&LOOK.head!=='none'){g.globalCompositeOperation='destination-out';put('c_'+LOOK.head);g.globalCompositeOperation='source-over';put('t_'+LOOK.head)}return c}
// one frame: his body, his head in its place, then the arm or gun that passes in front of his head
function heroPut(g,id,key,dx,dy){const A=HERO_ART[id],m=A.m[key],im=HERO.img[id].im;if(!m)return;const draw=q=>g.drawImage(im,q[0],q[1],q[2],q[3],q[4]+dx,q[5]+dy,q[2],q[3]);
  draw(m);if(m.length>6){g.drawImage(heroHead(+key[0]),m[6]+dx,m[7]+dy);if(m.length>8)draw(A.o[m[8]])}}
// one finished frame: up = the pose above the belt (null = just carrying the weapon), leg = 0 standing or 1 to 8 walking
function heroCell(id,d,up,leg,frame,dx,dy){const key=id+d+(up||'')+'|'+leg+'|'+frame+'|'+dx+'|'+dy;let c=HERO.cells.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=HERO_CFG.cw;c.height=HERO_CFG.ch;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  if(!up)heroPut(g,id,d+(leg?'w'+(leg-1):'i'+frame),0,0);
  else{heroPut(g,'legs',d+''+leg,0,0);heroPut(g,id,d+up,dx,dy+(leg?HERO_BOB[leg-1]:0))}
  if(HERO.cells.size>600)HERO.cells.clear();HERO.cells.set(key,c);return c}
// which pose the weapon arm is in right now, from the same state the fight itself runs on
function heroUpper(w,d){const f=HERO_ART[w.id].f,at=P.atk&&P.atk.weaponId===w.id?P.atk:null,v=HERO_SIDE[d],out=(up,dx=0,dy=0)=>({up,dx,dy});
  if(f==='pistol'||f==='long'){const on=!!P.aiming;if(on&&!HERO.wasAiming)HERO.aimAt=now;HERO.wasAiming=on;if(HERO.aimAt>now)HERO.aimAt=-9;if(HERO.fireAt>now)HERO.fireAt=-9;
    if(!on&&now-HERO.fireAt>HERO_CFG.fireHold)return null;if(P.action&&P.action.kind==='reload')return null;
    const u=on?(now-HERO.aimAt)/HERO_CFG.raise:1;return out(f==='pistol'?'aimr':'aims',0,u<.5?2:u<1?1:!P.moving&&Math.floor(now/.6)%3===2?1:0)}
  if(f==='bow')return out(P.draw>.15?'tb':'tbr');
  const tremble=Math.floor(now*20)%4===1?1:0;
  if(f==='sweep'){const across=d===0||d===1||d===7||d===4,mid=across?['mw',d===4?'mw':'mm']:['mu','mw'],end=across?'me':'mt';
    if(at){const u=at.t/Math.max(.0001,at.durs[at.stage]),big=at.chg>HERO_CFG.heavyAt?1:0;if(at.stage===0)return out('aq');if(at.stage===1)return out(mid[0],v*(1+big));if(at.stage===2)return out(mid[1],v*(1+big));if(at.stage===3||u<.45)return out(end,v*big);return null}
    if(P.charge)return out('aq',P.charge.t>P.charge.full*.6?tremble:0);
    return (P.guard||0)>.4?out('aq'):null}
  const S=HERO_POSE[f];if(!S)return null;
  if(at){const u=at.t/Math.max(.0001,at.durs[at.stage]),big=at.chg>HERO_CFG.heavyAt;if(at.stage===0)return out(big?S[1]:S[0]);if(at.stage<=2)return out(S[2],v*(big?2:1));if(at.stage===3||u<.45)return big?out(S[3],v):out(S[2]);return null}
  if(P.charge)return P.charge.t<CHARGE_CFG.tap+.04?out(S[0]):out(S[1],P.charge.t>P.charge.full*.6?tremble:0);
  return (P.guard||0)>.4?out(S[0]):null}
// the frame to draw now, or null while the pictures are still loading (or for a weapon that has none)
function heroFrame(){heroRecolor();for(const w of W)if(w.owned)heroImg(w.id);
  const held=curW(),id=handsEmpty()||!held?'fists':held.id;if(!HERO_ART[id])return null;if(!heroReady('heads')||!heroReady('legs')||!heroReady('fists')||!heroReady(id))return HERO.last;
  const d=dir8(P.aim);let leg=0;if(P.moving){const back=(P.vx||0)*Math.cos(P.aim)+(P.vy||0)*Math.sin(P.aim)<-20,k=Math.floor(P.walk/HERO_CFG.step)%8;leg=1+(back?7-k:k)}
  const u=id==='fists'&&(handsEmpty()||!held)?null:heroUpper(held,d);
  return HERO.last=u?heroCell(id,d,u.up,leg,0,u.dx,u.dy):heroCell(id,d,null,leg,Math.floor(now/.45)%4,0,0)}
function drawHero(c,x,y){const X=x-HERO_CFG.fx,Y=y-HERO_CFG.fy,w=HERO_CFG.cw,h=HERO_CFG.ch;litDraw(c,X,Y,w,h,P.x,P.y,true);P._sil=[c,X,Y,now,P.y,w,h];
  if(P.hurt>0){lc.save();lc.globalAlpha=Math.min(.2,P.hurt);lc.drawImage(silOf(c,'#a02a1c'),X,Y,w,h);lc.restore()}}
// the creator's little figure: him, walking on the spot with the weapon he is holding or will start with
function heroPreview(g,x,y,d,id){heroRecolor();if(!HERO_ART[id])id='fists';if(!heroImg('heads')||!heroImg(id))return;const c=heroCell(id,d,null,1+Math.floor(performance.now()/130)%8,0,0,0);g.drawImage(c,x-HERO_CFG.fx,y-HERO_CFG.fy)}
// where a shot leaves the gun, in world units. Only the flash and the tracer start here: what the shot hits is worked out in aim.js as before
function heroMuzzle(w){HERO.fireAt=now;const A=w&&HERO_ART[w.id],t=A&&A.tip&&A.tip[dir8(P.aim)];return t?[P.x+t[0],P.y+t[1]]:[P.x+Math.cos(P.aim)*28,P.y-22+Math.sin(P.aim)*28]}
