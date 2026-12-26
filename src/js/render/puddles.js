// ---------- mud and standing water ----------
// Puddles lie in the wheel ruts and the low spots of yards. A few never dry. WX.wet (world/weather.js) fills the rest in the rain and lets them shrink over hours.
// PUD[shape][which][size]: shape 0 lies along an east-west rut, 1 along a north-south one, 2 is a yard puddle
const PUD=[[46,11],[11,46],[42,20]].map(([W,H])=>[0,1,2].map(v=>[.45,.7,1].map(k=>mk(W+4,H+4,f=>{const w=W*k/2,h=H*Math.min(1,k+.2)/2,cx0=W/2+2,cy0=H/2+2;
  for(let y=0;y<H+4;y++)for(let x=0;x<W+4;x++){const dx=(x-cx0)/w,dy=(y-cy0)/h,a=Math.atan2(dy,dx),e=Math.hypot(dx,dy)/(1+.16*Math.sin(a*3+v*2)+.1*Math.sin(a*5+v));if(e<1.18)f(x,y,1,1,e>1?'rgba(38,29,21,.75)':e>.82?'#2b2822':dy<-.25&&(x+v*3)%9<5&&y%3===0?'#85806f':'#45433c')}}))));
function drawWet(cx,cy,pB){if(P.lvl)return;const wet=WX.wet;
  if(wet>.03){lc.save();lc.beginPath();lc.rect(0,0,LW,LH);if(pB>=0){const b=buildings[pB],[x,y]=scr(b.x*TS,b.y*TS);lc.rect(x,y,b.w*TS,b.h*TS)}lc.clip('evenodd');lc.fillStyle=`rgba(18,13,8,${(.26*wet).toFixed(3)})`;lc.fillRect(0,0,LW,LH);lc.restore()}
  const x0=Math.max(0,(cx/TS|0)-2),x1=Math.min(MW-1,((cx+LW)/TS|0)+2),y0=Math.max(0,(cy/TS|0)-2),y1=Math.min(MH_W-1,((cy+LH)/TS|0)+2);
  for(let by=y0>>5;by<=y1>>5;by++)for(let bx=x0>>5;bx<=x1>>5;bx++)for(const p of grassBlock(bx,by).p){const full=p.low<.22?Math.max(.35,wet):wet-p.low*.45;if(full<.08)continue;const s=PUD[p.v][p.k][full<.4?0:full<.75?1:2],[x,y]=scr(p.x,p.y);if(x<-40||y<-40||x>LW+40||y>LH+40)continue;
    lc.drawImage(s,Math.round(x-s.width/2),Math.round(y-s.height/2));
    if(WX.rain>.25){const t=(now*1.7+p.low*9)%1,r=1+t*4,ox=Math.round((((now*1.7+p.low*9)|0)*7%5-2)*s.width*.12);lc.strokeStyle=`rgba(150,150,138,${(.6*(1-t)).toFixed(2)})`;lc.lineWidth=1;lc.beginPath();lc.ellipse(x+ox,y,r,r*.5,0,0,6.283);lc.stroke()}}}   // rain rings
