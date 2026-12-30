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
function heroColors(L){const w=k=>{const o=wearOf(L,k);return o===WEARC[k][0]?null:o[2]};let hair=HERO_HAIR[L.hairC]||null;if(L.age==='old')hair=mixHex(hair||'#5c3f2f','#a3a196',.45);
  return{hat:HERO_HAT[L.headC]||L.headC||'#4c3b2c',skin:HERO_SKIN[L.skin]||null,hair,shirt:w('shirt'),trousers:w('trousers'),boots:w('boots')}}
// old colour -> new colour, 0xRRGGBB, for the parts that are recoloured
function heroLut(C){const lut=new Map();for(const k in C){if(!C[k])continue;const n=parseInt(C[k].slice(1),16),B=[n>>16,n>>8&255,n&255],m=HERO_MID[k];
    for(const c of HERO_PARTS[k]){const r=Math.min(1.6,lumOf(c)/m),s=(r-1)*9,o=B.map(v=>clamp(Math.round(v*r+s),0,235));lut.set(c,o[0]<<16|o[1]<<8|o[2])}}return lut}
const heroAbgr=c=>(255<<24|(c&255)<<16|c&0xff00|c>>16)>>>0;
function heroDye(im,C){if(!Object.values(C).some(Boolean))return im;const lut=new Map();for(const [a,b] of heroLut(C))lut.set(heroAbgr(a),heroAbgr(b));
  const c=document.createElement('canvas');c.width=im.naturalWidth||im.width;c.height=im.naturalHeight||im.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const d=g.getImageData(0,0,c.width,c.height),u=new Uint32Array(d.data.buffer);let last=0,to=0;for(let i=0;i<u.length;i++){const v=u[i];if(!v)continue;if(v!==last){last=v;to=lut.get(v)||v}u[i]=to}g.putImageData(d,0,0);return c}
// the scar in the drawing is one colour of its own, and on both sides of his face. Each of those pixels takes the one beside it, and heroMarks() puts the scar back where it belongs
const HERO_SCAR=0xe0b199;
function heroUnscar(im){const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  const d=g.getImageData(0,0,c.width,c.height),u=new Uint32Array(d.data.buffer),s=(255<<24|(HERO_SCAR&255)<<16|(HERO_SCAR>>8&255)<<8|HERO_SCAR>>16)>>>0;
  for(let i=u.length-1;i>=0;i--)if(u[i]===s)u[i]=u[i+1]||u[i-1];g.putImageData(d,0,0);return c}
// new colours picked: throw away the dyed copies, they are made again from the pictures already loaded
function heroRecolor(){const k=JSON.stringify([heroColors(LOOK),LOOK.hair,LOOK.facial,LOOK.head,LOOK.face,LOOK.sex,LOOK.build,LOOK.age,LOOK.eyes,LOOK.eyewear,LOOK.marks,LOOK.wear]);if(k===HERO.dye)return;HERO.fit=null;HERO.collar=[];HERO.warm=null;HERO.gen=(HERO.gen|0)+1;HERO.dye=k;HERO.img={};HERO.heads=[];HERO.lut=null;HERO.cells.clear();HERO.last=null}
function heroImg(id){let h=HERO.img[id];if(h)return h;const A=id==='heads'?HERO_HEADS:HERO_ART[id];if(!A)return null;let r=HERO.raw[id];if(!r){r=HERO.raw[id]=new Image();r.src='data:image/png;base64,'+A.p}
  if(!r.complete||!r.naturalWidth)return null;return HERO.img[id]={im:heroDye(id==='heads'?heroUnscar(r):r,heroColors(LOOK)),ok:true}}
const heroReady=id=>{const h=heroImg(id);return !!(h&&h.ok)};
// ---- who he is. The Veteran is the drawing as made. Any other face is worked out by the townspeople's tools (dress-people.js) in his colours
const heroOwnFace=()=>LOOK.sex!=='f'&&headFace(LOOK)==='veteran';
// a woman is a little narrower and shorter, a sturdy man wider. Same frames and same clothes, reshaped
const heroForm=()=>LOOK.sex==='f'?'slim':LOOK.build==='sturdy'?'broad':'';
const HERO_EYE=0x9d977f,HERO_COLLAR=[0x6d5c48,0x887559,0xa89576,0xc0ae8c];
// marks on his face, for the front, the half turn and the side: [x,y]. Those over his left eye show when he looks left, those over the right eye are the same turned round.
// They sit where the portrait has them (portraits.js): scar, burn and bruise on the right of the picture, the cut eye on the left
const HERO_MARKS={scar:{c:HERO_SCAR,k:.85,at:[[[71,40],[70,41],[70,42],[70,43],[69,46]],[[65,40],[65,41],[65,42],[65,43],[64,46]],[[61,40],[61,41],[61,42],[61,43],[60,46]]],far:[[73,42],[73,43],[73,46]]},
  burn:{c:0x9a6152,k:.7,at:[[[71,47],[70,48],[71,48],[71,49],[70,50],[69,51]],[[65,47],[65,48],[66,48],[65,49],[64,50]],[[62,47],[62,48],[61,49],[62,49],[61,50]]]},
  bruise:{c:0x64424e,k:.6,at:[[[69,47],[70,47],[70,48],[71,47]],[[64,47],[65,47],[64,48]],[[61,47],[62,47],[61,48]]]},
  eyescar:{c:HERO_SCAR,k:.85,left:1,at:[[[63,40],[63,41],[63,42],[63,43],[63,46],[63,47]],[[65,41],[65,42],[65,43],[65,46],[65,47]],[[61,41],[61,42],[61,43],[61,46],[61,47]]],far:[[60,43],[60,46]]},
  freckles:{c:0x8c6248,k:.75,both:1,at:[[[63,47],[65,47],[69,47],[71,47]],[[63,47],[65,47]],[[60,47],[62,47]]]}};
function heroMarks(o,d,skin,skip){const W=FOLK.W,has=new Set(LOOK.marks||[]),S=skin||0xb98f70,mix=(a,b,k)=>[16,8,0].reduce((r,q)=>r|Math.round((a>>q&255)*(1-k)+(b>>q&255)*k)<<q,0);
  for(const k in HERO_MARKS){if(!has.has(k))continue;const M=HERO_MARKS[k];let P=null,fl=false;
    if(d===0)P=M.at[0];else if(d<3&&(!M.left||M.both))P=M.at[d];else if(d>5&&(M.left||M.both)){P=M.at[8-d];fl=true}
    else if(d===7&&M.far&&!M.left)P=M.far;else if(d===1&&M.far&&M.left)P=M.far;
    if(P)for(const [x,y] of P){const i=y*W+(fl?W-1-x:x);if(o[i]>=0&&!skip(i))o[i]=mix(S,M.c,M.k)}}}
// his head from one side, 134 x 112: hair, then beard, then hat. A hat first hides the hair that would be under it
function heroHead(d){let c=HERO.heads[d];if(c)return c;const w=HERO_CFG.cw,h=HERO_CFG.ch,M=HERO_HEADS.m;c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d',{willReadFrequently:true});
  const S=folkSheet('heads');if(!S)return c;HERO.heads[d]=c;
  const layer=k=>{const m=S.m[k];if(!m)return null;const l=new Int32Array(w*h).fill(-1);FOLK.blit(l,S,m,0,0);return l},hat=LOOK.head&&LOOK.head!=='none'?layer(d+'t_'+LOOK.head):null,hair=layer(d+'h_'+LOOK.hair)||layer(d+'h_messy');
  const eye=parseInt((LOOK.eyes||'#3e5a7a').slice(1),16),near=(r,g_,b)=>[r,g_,b].map((v,i)=>Math.round(v*.62+[150,146,124][i]*.38)),E=near(eye>>16,eye>>8&255,eye&255),eyeC=E[0]<<16|E[1]<<8|E[2],flip=d>4,e=flip?8-d:d,C=heroColors(LOOK);
  const wear={glasses:LOOK.eyewear==='glasses',patch:LOOK.eyewear==='patch',flip};let o;
  if(heroOwnFace()){const im=HERO.img.heads.im,put=k=>{const m=M[d+k];if(m)g.drawImage(im,m[0],m[1],m[2],m[3],m[4],m[5],m[2],m[3])};
    put(M[d+'h_'+LOOK.hair]?'h_'+LOOK.hair:'h_messy');if(LOOK.facial!=='stubble')put(M['0b_'+LOOK.facial]?'b_'+LOOK.facial:'b_none');
    if(hat){g.globalCompositeOperation='destination-out';put('c_'+LOOK.head);g.globalCompositeOperation='source-over';put('t_'+LOOK.head)}
    const u=new Uint32Array(g.getImageData(0,0,w,h).data.buffer);o=new Int32Array(w*h);for(let i=0;i<o.length;i++){const v=u[i];o[i]=v>>>24>127?(v&255)<<16|v&0xff00|v>>16&255:-1;if(o[i]===HERO_EYE)o[i]=eyeC}
    if(flip)o=FOLK.mirror(o);FOLK.eyewear(o,e,wear);if(flip)o=FOLK.mirror(o)}
  else{const f=FOLK.fitOf({...LOOK,seed:0,age:'adult',marks:[],top:'suspenders',bottom:'pants',skin:1,hairC:C.hair||'#5c3f2f',headC:C.hat,eyewear:'none'});f.collar=HERO_COLLAR;f.eye=eyeC;const T=(c,ks)=>{const n=parseInt(c.slice(1),16);return ks.map(k=>[16,8,0].reduce((r,q)=>r|clamp(Math.round((n>>q&255)*k),0,225)<<q,0))};f.hairC=T(C.hair||'#5c3f2f',[.47,.73,.9,1.06]);   // as dark as the hair he was drawn with
    f.flip=flip;Object.assign(f,{glasses:wear.glasses,patch:wear.patch});
    f.face=[...f.face];f.face[5]=(f.face[5]||'').split(',').filter(k=>k&&!/scar|freckles|rosy/.test(k)&&(k!=='stubble'||LOOK.facial==='stubble')).join(',');   // marks come from the player's own choices, further down
    if(LOOK.age==='old'&&!f.face[5].includes('folds'))f.face[5]+=(f.face[5]?',':'')+'folds';
    o=FOLK.head(e,f,k=>layer((flip?e:d)+k.slice(1)));if(flip)o=FOLK.mirror(o);
    const lut=heroLut({skin:C.skin,shirt:C.shirt});const sk=C.skin||'#b98f70';if(C.skin)lut.set(0x805e48,T(sk,[.72])[0]);
    {const [a_]=T(mixHex(sk,'#8a3c30',.3),[.74]),[b_]=T(mixHex(sk,'#a04a3c',.28),[.88]);lut.set(0x864c40,a_);lut.set(0xa86858,b_)}   // lips in the colour of her own skin, not painted
    if(lut.size)for(let i=0;i<o.length;i++){const v=lut.get(o[i]);if(v!==undefined)o[i]=v}}
  heroMarks(o,d,C.skin?parseInt(C.skin.slice(1),16):0,i=>hat&&hat[i]>=0||hair&&FOLK.isHair(hair[i])&&i<43*w);
  const im=g.createImageData(w,h),u=new Uint32Array(im.data.buffer);for(let i=0;i<o.length;i++)if(o[i]>=0)u[i]=heroAbgr(o[i]);g.putImageData(im,0,0);return c}
// one frame for a woman or a sturdy man: his own frame as numbers, made narrower or wider, then coloured like his
function heroShaped(g,form,id,d,up,leg,frame,dx,dy){const w=HERO_CFG.cw,h=HERO_CFG.ch,A=folkSheet(id),lg=folkSheet('legs'),a=new Int32Array(w*h).fill(-1),bob=leg?HERO_BOB[leg-1]:0;let m;
  if(up){FOLK.blit(a,lg,lg.m[d+''+leg],0,0);dy+=bob;m=A.m[d+up]}else{dx=dy=0;m=A.m[d+(leg?'w'+(leg-1):'i'+frame)]}if(!m)return;
  FOLK.blit(a,A,m,dx,dy);const L=[a];if(m.length>8){const ov=new Int32Array(w*h).fill(-1);FOLK.blit(ov,A,A.o[m[8]],dx,dy);L.push(ov)}
  FOLK[form](L,d);const lut=HERO.lut||(HERO.lut=heroLut(heroColors(LOOK))),t=document.createElement('canvas');t.width=w;t.height=h;const tg=t.getContext('2d');
  L.forEach((o,k)=>{const im=tg.createImageData(w,h),u=new Uint32Array(im.data.buffer);for(let i=0;i<o.length;i++)if(o[i]>=0){const v=lut.get(o[i]);u[i]=heroAbgr(v===undefined?o[i]:v)}tg.putImageData(im,0,0);if(k)g.drawImage(heroHead(d),m[6]+dx,m[7]+dy+(form==='slim'?2:0));g.drawImage(t,0,0)});
  if(L.length<2&&m.length>6)g.drawImage(heroHead(d),m[6]+dx,m[7]+dy+(form==='slim'?2:0))}
// one frame: his body, his head in its place, then the arm or gun that passes in front of his head
function heroPut(g,id,key,dx,dy){const A=HERO_ART[id],m=A.m[key],im=HERO.img[id].im;if(!m)return;const draw=q=>g.drawImage(im,q[0],q[1],q[2],q[3],q[4]+dx,q[5]+dy,q[2],q[3]);
  draw(m);if(m.length>6){g.drawImage(heroHead(+key[0]),m[6]+dx,m[7]+dy);if(m.length>8)draw(A.o[m[8]])}}
// one finished frame: up = the pose above the belt (null = just carrying the weapon), leg = 0 standing or 1 to 8 walking
function heroCell(id,d,up,leg,frame,dx,dy){const key=id+d+(up||'')+'|'+leg+'|'+frame+'|'+dx+'|'+dy;let c=HERO.cells.get(key);if(c)return c;
  if(!plainDressed(LOOK)&&folkReady(id)&&HERO_ART[id].m[d+(up||(leg?'w'+(leg-1):'i'+frame))]){const q=heroJob(id,d,up,leg,frame,dx,dy);if(q)return heroKeep(key,FOLK.pack(FOLK.cell(q,FKS.sheets)))}
  c=document.createElement('canvas');c.width=HERO_CFG.cw;c.height=HERO_CFG.ch;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const form=heroForm();if(form&&folkReady(id))heroShaped(g,form,id,d,up,leg,frame,dx,dy);
  else if(!up)heroPut(g,id,d+(leg?'w'+(leg-1):'i'+frame),0,0);
  else{heroPut(g,'legs',d+''+leg,0,0);heroPut(g,id,d+up,dx,dy+(leg?HERO_BOB[leg-1]:0))}
  if(HERO.cells.size>600)HERO.cells.clear();HERO.cells.set(key,c);return c}
// ---- anything but shirt and braces: the same frame, dressed by the tailor the townspeople use (dress-people.js), with his own head on it
function heroFit(){if(HERO.fit)return HERO.fit;const L=LOOK,b=baseOf(L),o=overOf(L),bc=baseHex(L),shirt=GARMENTS[b].c&&b!=='overalls'?bc:wearOf(L,'shirt')[2];
  const f=FOLK.fitOf({...L,seed:0,age:'adult',marks:[],skin:1,top:o||b,topC:o?overHex(L):b==='overalls'||GARMENTS[b].c?bc:shirt,shirtC:shirt,bottom:'pants',bottomC:wearOf(L,'trousers')[2],boots:wearOf(L,'boots')[2],scarf:null,gloves:'none',bandolier:false,plates:0,pack:0,eyewear:'none'});
  if(o&&b==='overalls')f.low=bc;if(o&&b==='dress'){if(f.skirt)f.low=bc;else{f.skirt=bc;f.low='dark';f.hem=92;f.belt='brown'}}
  const S=heroColors(L).skin;return HERO.fit={f,lut:S?[...heroLut({skin:S})]:[],collar:b==='tank'&&!o?S||'#b98f70':f.collar}}
// his head as numbers, with the neck of whatever he has on
function heroCollar(d){if(HERO.collar[d])return HERO.collar[d];const c=heroHead(d);if(!HERO.heads[d])return null;const F=heroFit(),w=HERO_CFG.cw,h=HERO_CFG.ch,u=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer),o=new Int32Array(w*h),sh=heroLut({shirt:wearOf(LOOK,'shirt')[2]}),was=new Map(),B=[16,8,0].map(q=>parseInt(F.collar.slice(1),16)>>q&255);
  for(const v of [...HERO_PARTS.shirt,...HERO_COLLAR]){const l=clamp(lumOf(v)/HERO_MID.shirt,.45,1.2),n=B.reduce((r,b,i)=>r|clamp(Math.round(b*l),0,235)<<[16,8,0][i],0);was.set(v,n);if(sh.has(v))was.set(sh.get(v),n)}
  for(let i=0;i<o.length;i++){const v=u[i];o[i]=v>>>24>127?(v&255)<<16|v&0xff00|v>>16&255:-1;if(i>=49*w&&was.has(o[i]))o[i]=was.get(o[i])}return HERO.collar[d]=o}
const heroJob=(id,d,up,leg,fr,dx,dy)=>{const F=heroFit(),hd=heroCollar(d);return hd&&{own:1,f:F.f,lut:F.lut,hd,id,d,up,leg,fr,dx,dy}};
function heroKeep(key,r){const c=document.createElement('canvas');c.width=HERO_CFG.cw;c.height=HERO_CFG.ch;c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.b),r.w,r.h),r.ox,r.oy);if(HERO.cells.size>1300)HERO.cells.clear();HERO.cells.set(key,c);return c}
// a frame takes some thousandths of a second to dress, so the ones he is about to need are made ahead in the background, nearest the way he is facing first
function heroWarm(id,d0){if(!FKS.wk||plainDressed(LOOK))return;if(HERO.warm!==id){HERO.warm=id;const q=HERO.ahead=[],f=HERO_ART[id].f,D=[0,1,7,2,6,3,5,4].map(k=>(d0+k)%8);
    for(const d of D){for(let l=1;l<9;l++)q.push([id,d,null,l,0,0,0]);for(let i=0;i<4;i++)q.push([id,d,null,0,i,0,0])}
    const S=HERO_POSE[f];for(const d of D){const v=HERO_SIDE[d],a=d===0||d===1||d===7||d===4,L=S?[[S[0],0],[S[1],0],[S[2],v],[S[3],v]]:f==='sweep'?[['aq',0],[a?'mw':'mu',v],[a&&d!==4?'mm':'mw',v],[a?'me':'mt',0]]:f==='pistol'?[['aimr',0]]:f==='long'?[['aims',0]]:[['tb',0],['tbr',0]];
      for(const l of [0,1,2,3,4,5,6,7,8])for(const [up,dx] of L)q.push([id,d,up,l,0,dx,0])}}
  while(HERO.ahead.length&&(HERO.out|0)<4){const [i,d,up,leg,fr,dx,dy]=HERO.ahead.shift(),key=i+d+(up||'')+'|'+leg+'|'+fr+'|'+dx+'|'+dy;if(HERO.cells.has(key)||!HERO_ART[i].m[d+(up||(leg?'w'+(leg-1):'i'+fr))])continue;const q=heroJob(i,d,up,leg,fr,dx,dy);if(!q){HERO.ahead.push([i,d,up,leg,fr,dx,dy]);return}
    HERO.out=(HERO.out|0)+1;FKS.busy++;FKS.wk.postMessage({k:'HERO|'+HERO.gen+'|'+key,q})}}
function heroMade(k,r){HERO.out=Math.max(0,(HERO.out|0)-1);const g=k.split('|')[1],key=k.slice(6+g.length);if(+g===HERO.gen&&r&&!HERO.cells.has(key))heroKeep(key,r)}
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
  const held=curW(),id=handsEmpty()||!held?'fists':held.id;if(!HERO_ART[id])return null;if(!heroReady('heads')||!heroReady('legs')||!heroReady('fists')||!heroReady(id)||!folkReady(id))return HERO.last;
  const d=dir8(P.aim);heroWarm(id,d);let leg=0;if(P.moving){const back=(P.vx||0)*Math.cos(P.aim)+(P.vy||0)*Math.sin(P.aim)<-20,k=Math.floor(P.walk/HERO_CFG.step)%8;leg=1+(back?7-k:k)}
  const u=id==='fists'&&(handsEmpty()||!held)?null:heroUpper(held,d);
  return HERO.last=u?heroCell(id,d,u.up,leg,0,u.dx,u.dy):heroCell(id,d,null,leg,Math.floor(now/.45)%4,0,0)}
function drawHero(c,x,y){const X=x-HERO_CFG.fx,Y=y-HERO_CFG.fy,w=HERO_CFG.cw,h=HERO_CFG.ch;litDraw(c,X,Y,w,h,P.x,P.y,true);P._sil=[c,X,Y,now,P.y,w,h];
  if(P.hurt>0){lc.save();lc.globalAlpha=Math.min(.2,P.hurt);lc.drawImage(silOf(c,'#a02a1c'),X,Y,w,h);lc.restore()}}
// the creator's little figure: him, walking on the spot with the weapon he is holding or will start with
function heroPreview(g,x,y,d,id){heroRecolor();if(!HERO_ART[id])id='fists';if(!heroImg('heads')||!heroImg(id)||!heroImg('legs')||!heroImg('fists')||!folkReady(id))return;const c=heroCell(id,d,null,1+Math.floor(performance.now()/130)%8,0,0,0);g.drawImage(c,x-HERO_CFG.fx,y-HERO_CFG.fy)}
// where a shot leaves the gun, in world units. Only the flash and the tracer start here: what the shot hits is worked out in aim.js as before
function heroMuzzle(w){HERO.fireAt=now;const A=w&&HERO_ART[w.id],t=A&&A.tip&&A.tip[dir8(P.aim)];return t?[P.x+t[0],P.y+t[1]]:[P.x+Math.cos(P.aim)*28,P.y-22+Math.sin(P.aim)*28]}
