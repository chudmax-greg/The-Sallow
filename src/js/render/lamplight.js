// ---------- lamplight and lightning ----------
// A. Every flame stops at walls, the same way your own lantern does. It no longer shines on rooftops or through a wall.
// B. A window is lit only when somebody is really in there and still up. A dark house is an empty one, or a sleeping one.
// C. In a storm the lightning shows the whole field for a moment, and whoever is really standing in it. It shows you to them too.

// ---- A. what one light can reach, worked out again only when the light moves or a door might have changed
const LIT_POLY=new WeakMap();
function lightPoly(o,x,y,r){let c=LIT_POLY.get(o);if(!c||Math.abs(c.x-x)>5||Math.abs(c.y-y)>5||now-c.t>.4||now<c.t){c={x,y,t:now+Math.random()*.15,p:visPoly(x,y,r)};LIT_POLY.set(o,c)}return c.p}
function clipLight(g,p){g.beginPath();for(let k=0;k<p.length;k+=2){const X=p[k]-cx,Y=p[k+1]-cy;k?g.lineTo(X,Y):g.moveTo(X,Y)}g.closePath();g.clip()}
// every light near you but your own: [x, y, radius, strength, what it can reach]. y is the flame; gy is where it stands
// a roof is drawn over the ground behind its house, so a lamp back there must not seem to shine on top of it
function offRoofs(g,p){if(p.off)for(const [x,y,w,h] of p.off){g.beginPath();g.rect(-400,-400,LW+800,LH+800);g.rect(x,y,w,h);g.clip('evenodd')}}
const roofBox=q=>[q[0]+3,q[1]+26,q[2]-6,q[4]+TS-cy-q[1]-26];   // the picture has 26 px of empty sky above the shingles
let ROOFS_ON=[];
function nearLights(roofs){ROOFS_ON=roofs;const L=[],near=o=>Math.abs(o.x-P.x)<900&&Math.abs(o.y-P.y)<700,add=(o,x,y,r,a,gy)=>{const [sx,sy]=scr(x,y);if(sx+r<0||sy+r<0||sx-r>LW||sy-r>LH)return;const p=lightPoly(o,x,gy,r+(gy-y)+8);p.off=roofs.filter(q=>gy<q[4]&&q[0]<sx+r&&q[0]+q[2]>sx-r&&q[1]<sy+r&&q[4]+TS-cy>sy-r).map(roofBox);L.push([x,y,r,a,p])};
  add(FIRE,FIRE.x,FIRE.y-10,170+Math.random()*10,1,FIRE.y-4);
  for(const t of torches)if(near(t))t.lamp?add(t,t.x,t.y-62,135+Math.random()*4,.9,t.y-4):add(t,t.x,t.y-30,120+Math.random()*10,.92,t.y-4);
  for(const f of flashes)add(f,f.x,f.y,330,1,f.y);
  const pb=bIdx[idx(P.x/TS|0,P.y/TS|0)];for(const r of WARM_ROOMS)if(!P.lvl&&bIdx[idx(r[0]/TS|0,r[1]/TS|0)]===pb&&pb>=0)add(r,r[0],r[1],r[2]+Math.random()*4,.5,r[1]);   // a warm room lights itself. From outside you see its windows
  for(const n of G)if(near(n)&&!n.dead&&bIdx[idx(n.x/TS|0,n.y/TS|0)]<0)add(n,n.x,n.y-30,92+Math.random()*4,.7,n.y-10);
  for(const o of OUTLAWS)if(o.mind&&!o.dead&&NIGHT&&NIGHT.stage==='road'&&!o.angry&&near(o)&&!nIn(o))add(o,o.x,o.y-30,104+Math.random()*4,.8,o.y-10);
  if(nightLit()&&nIn(P))add(NIGHT_SAFE,NIGHT_SAFE.x-40,NIGHT_SAFE.y+26,190+Math.random()*7,.95,NIGHT_SAFE.y+34);
  for(const f of FLARES)add(f,f.x,f.y-8,190+Math.random()*25,Math.min(1,f.t/2),f.y);return L}

// ---- B. who is in, and still up
const LAMPS={t:-9,on:new Set()};
const asleepNow=n=>n.act==='home'&&(clock>=22.5||clock<5.5);
function lampsTick(){if(now-LAMPS.t<1&&now>=LAMPS.t)return;LAMPS.t=now;LAMPS.on.clear();if(daylight()>.45)return;for(const n of G){if(n.dead||asleepNow(n))continue;const b=buildings[bAt(n.x,n.y)];if(b&&!b.upper){LAMPS.on.add(b);if(b.wingB)LAMPS.on.add(b.wingB);if(b.roofOf)LAMPS.on.add(b.roofOf)}}if(nightLit())LAMPS.on.add(nHouse())}
const winGlow=()=>clamp(1.15-daylight()*2.2,0,1);
const flameOf=(b,k)=>.86+.09*Math.sin(now*2.3+b.x*1.7+k)+.05*Math.sin(now*7.1+b.y+k*3);
// four panes with the sash left showing between them. gap is how tall the middle rail is
function pane(x,y,w,h,a,gap=2){lc.save();lc.globalAlpha=(lc.globalAlpha||1)*a;const hw=(w-2)>>1,h1=((h-gap)>>1);for(const [X,Y,H,c] of [[x,y,h1,'#e0a04c'],[x+hw+2,y,h1,'#cf8c3c'],[x,y+h1+gap,h-h1-gap,'#b87530'],[x+hw+2,y+h1+gap,h-h1-gap,'#c98436']])rect(X,Y,hw,H,c);rect(x+1,y+1,3,2,'#f6d79a');lc.restore()}
// a shop's display window: the whole sheet of glass, with the goods standing dark against it
function shopPane(b,x,y,w,a,key){lc.save();lc.globalAlpha=(lc.globalAlpha||1)*a;if(!b.spec.awning)for(let q=0;q<w;q+=16)rect(x+q+1,y-18,Math.min(15,w-q-1),14,q%32?'#c98436':'#d8963f');rect(x,y,w,48,'#c07c34');rect(x,y,w,20,'#d8963f');rect(x,y,w,2,'#f0c070');
  for(let k=0;k<Math.floor((w+4)/22);k++){const q=hh(k,key,8);if(q<.75){const hq=8+(hh(k,key,9)*10|0);rect(x+6+k*20,y+48-hq,10,hq,'#3a2416');rect(x+6+k*20,y+48-hq,10,1,'#8a5426')}}lc.restore()}
// every piece of ground-floor glass in a front wall: [left edge, width, top, height, kind], measured from the west corner and up from the foot of the wall.
// The numbers are the ones the fronts are painted with (house-front.js, bungalow-front.js, building-fronts.js). Boarded windows are left out
const GLASS_AT=new WeakMap();
function glassOf(b){let L=GLASS_AT.get(b);if(L)return L;L=[];const S=b.spec,W=b.w*TS;
  if(b.face===3){if(S.show){const dc=dcOf(b);for(const [l,r] of [[12,dc-34],[dc+34,W-12]])if(r-l>24&&(S.kept||hh(l+34,S.seed,2)<.6-(S.wear||0)*.12))L.push([l+2,r-l-4,-77,48,'shop'])}
    for(const [c,bd] of S.win||[])if(!bd)L.push(S.arch?[c-15,30,-86,62,'arch']:[c-12,24,S.tallWin?-88:-85,S.tallWin?64:52,S.barsWin?'bars':'sash']);
    if(S.bay){const [l,r]=S.bay,w=(r-l)/2,ww=(w-18)/3;for(let k=0;k<2;k++)for(let q=0;q<3;q++)L.push([l+k*w+9+q*ww,ww-2,-82,22,'light'])}}
  else for(const [c,bd] of b.frontWin||[])if(!bd)L.push([c-12,24,b.face===1?-81:-85,b.face===1?54:52,'sash']);
  GLASS_AT.set(b,L);return L}
// how far down the front of a house its porch roof hangs
const porchHides=b=>b.face===1?FRONT.porchLip-6:b.face===2?BUNG.beam-BUNG.out-8:b.spec&&b.spec.porch?b.spec.porch.beam-b.spec.porch.out-8:999;
// painted straight onto the wall, so the porch roof, the posts and whoever walks past all stand in front of it
function lampPanes(b){winHoles(b);if(!LAMPS.on.has(b))return;const a=winGlow();if(a<=.02)return;const [px,py]=scr(b.x*TS,(b.y+b.h)*TS);glassOf(b).forEach(([x,w,y,h,k],i)=>{const s=a*flameOf(b,i),X=px+Math.round(x),Y=py+y;
  if(k==='shop')shopPane(b,X,Y,w,s,b.spec.seed);
  else if(k==='arch'){lc.save();lc.globalCompositeOperation='lighter';lc.globalAlpha=.5*s;const c=X+w/2;for(let j=3;j<h;j++){const r=Math.round(w/2*Math.min(1,Math.sqrt(j/(w*.95))))-2;if(r>0)rect(c-r,Y+j,r*2,1,'#d08a3a')}lc.restore()}
  else if(k==='light'){lc.save();lc.globalAlpha=s;rect(X,Y,Math.round(w),h,'#cf8c3c');rect(X,Y,Math.round(w),2,'#f0c070');lc.restore()}
  else{pane(X,Y,w,h,s,4);if(k==='bars')for(let q=-9;q<=9;q+=6)rect(X+12+q,Y,2,h,'#17110d')}})}
function lampTile(x,y,px,py,i){if(!winSet.has(i))return;const b=buildings[bIdx[i]];if(!b||y!==b.y+b.h-1||b.ruin||!LAMPS.on.has(b))return;const a=winGlow();if(a>.02)b.sign?pane(px+3,py-24,26,34,a*flameOf(b,x)):pane(px+7,py-24,18,32,a*flameOf(b,x))}
// where light comes out of each lit window: [center x, the top and bottom of the glass you can see, half its width, half the width of its beam (0 = none)]
const WIN_AT=new WeakMap();
function winsOf(b){let L=WIN_AT.get(b);if(L)return L;L=[];const by=(b.y+b.h)*TS;if(b.face){const lip=-porchHides(b);const p=b.face===3&&b.spec.porch;let n=0;for(const [x,w,y,h,k] of glassOf(b)){const under=!p||x+w>p.x0&&x<p.x1,y0=Math.max(k==='shop'&&!b.spec.awning?y-18:y,under?lip:-999),mid=k!=='light'||n++%3===1;if(y+h-y0>4)L.push([b.x*TS+x+w/2,by+y0,by+y+h,w/2,mid?(k==='light'?w*1.5:w/2):0])}}
  else if(!b.ruin)for(let x=b.x;x<b.x+b.w;x++)if(winSet.has(idx(x,b.y+b.h-1)))L.push([x*TS+16,by-56,by-22,b.sign?13:9]);WIN_AT.set(b,L);return L}
// light lying on the ground outside. part 0 opens the darkness, part 1 warms it
function windowLight(part){const a=winGlow();if(a<=.02||!LAMPS.on.size)return;const pb=P.lvl?P.lvl.base:buildings[bIdx[idx(P.x/TS|0,P.y/TS|0)]],g=part?lc:lx;
  for(const b of LAMPS.on){const bx=(b.x+b.w/2)*TS-cx,by=(b.y+b.h)*TS-cy;if(bx+b.w*TS<-60||bx-b.w*TS>LW+60||by<-60||by>LH+240||b===pb)continue;
    g.save();offRoofs(g,{off:ROOFS_ON.filter(q=>q[4]>(b.y+b.h)*TS&&q[1]<by+130&&q[4]-cy>by&&q[0]<bx+b.w*TS&&q[0]+q[2]>bx-b.w*TS).map(roofBox)});
    const beam=(x,y,w0,w1,len,s)=>{const X=x-cx,Y=y-cy,q=g.createLinearGradient(0,Y,0,Y+len);s*=.45;if(part){q.addColorStop(0,`rgba(190,110,40,${.30*s})`);q.addColorStop(1,'rgba(190,110,40,0)')}else{q.addColorStop(0,`rgba(0,0,0,${.8*s})`);q.addColorStop(.5,`rgba(0,0,0,${.45*s})`);q.addColorStop(1,'rgba(0,0,0,0)')}g.fillStyle=q;for(const e of [-7,0,7]){g.beginPath();g.moveTo(X-w0-e*.4,Y);g.lineTo(X+w0+e*.4,Y);g.lineTo(X+w1+e*1.6,Y+len);g.lineTo(X-w1-e*1.6,Y+len);g.closePath();g.fill()}};
    winsOf(b).forEach(([x,y0,y1,w,bw=w],k)=>{const s=a*flameOf(b,k);if(!part){g.fillStyle=`rgba(0,0,0,${.95*s})`;g.fillRect(x-w-cx,y0-cy,w*2,y1-y0);const h=g.createRadialGradient(x-cx,(y0+y1)/2-cy,4,x-cx,(y0+y1)/2-cy,46);h.addColorStop(0,`rgba(0,0,0,${.4*s})`);h.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=h;g.fillRect(x-cx-46,(y0+y1)/2-cy-46,92,92)}
      if(bw)beam(x,(b.y+b.h)*TS,bw+2,bw+24,92,s)});
    for(const d of b.doors||[])if(d.side===1&&doorOpen[idx(d.x,d.y)])beam(d.x*TS+16,(b.y+b.h)*TS,14,38,120,a);g.restore()}}

// ---- C. lightning. k() is how bright the sky is this instant, 0 to 1. dist is how far off it struck, 0 to 1, for the thunder that comes later
const LTN={next:5,at:-1e9,pow:0,dist:0,soft:(()=>{try{const s=localStorage.getItem('sallowSoftFlash');return s!=null?s==='1':matchMedia('(prefers-reduced-motion:reduce)').matches}catch(e){return false}})(),
  k(){const e=(performance.now()-this.at)/1000;if(e<0||e>2.4)return 0;if(this.soft)return .5*this.pow*Math.sin(e/2.4*Math.PI);return this.pow*(e<.04?e/.04:e<.4?Math.exp(-(e-.04)*5.2):.72*Math.exp(-(e-.4)*4.4))}};
function strike(dist=Math.random()){LTN.dist=dist;LTN.pow=1-.5*dist;LTN.at=performance.now()}
function lightningTick(dt){if(WX.kind!=='storm'||WX.rain<.3){LTN.next=Math.min(LTN.next,6);return}LTN.next-=dt;if(LTN.next<=0){strike();LTN.next=6+Math.random()*12}}
// the flash bleaches the picture; the darkness itself is lifted in render.js
function flashWash(k){if(k<.02)return;lc.save();lc.globalCompositeOperation='color-dodge';lc.fillStyle=`rgb(${104*k|0},${112*k|0},${128*k|0})`;lc.fillRect(0,0,LW,LH);lc.restore()}
{const b=document.getElementById('mmFlash'),show=()=>{b.textContent='Lightning: '+(LTN.soft?'Soft':'Full')};if(b){show();b.addEventListener('click',()=>{LTN.soft=!LTN.soft;try{localStorage.setItem('sallowSoftFlash',LTN.soft?'1':'0')}catch(e){}show()})}}
