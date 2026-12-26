// ---------- upper floors: laid out in a hidden strip below the map, linked to the street by stairs ----------
function stairSpot(b,avoid){const opts=[];for(let y=b.y+1;y<b.y+b.h-2;y++)for(let x=b.x+1;x<b.x+b.w-1;x++){if(map[idx(x,y)]!==T.FLOOR||map[idx(x,y+1)]!==T.FLOOR)continue;let bad=false;for(let q=0;q<8;q++)if(tAt(x+DX[q],y+DY[q])===T.DOOR)bad=true;
    if(bad||nearCont(x,y)||(avoid&&Math.abs(avoid[0]-x)<=2&&Math.abs(avoid[1]-y)<=2))continue;opts.push([x,y,tAt(x,y-1)===T.WALL?0:1])}
  if(!opts.length)return null;const best=opts.filter(o=>o[2]===Math.min(...opts.map(o=>o[2])));return best[(rng()*best.length)|0]}
function upperFloor(b,ox,oy,L,dn){const bi=buildings.length,u={x:ox,y:oy,w:b.w,h:b.h,brick:b.brick,patches:[],doors:[],upper:1,base:b,level:L,kind:'UPPER'};
  for(let yy=oy;yy<oy+b.h;yy++)for(let xx=ox;xx<ox+b.w;xx++){map[idx(xx,yy)]=(xx===ox||yy===oy||xx===ox+b.w-1||yy===oy+b.h-1)?T.WALL:T.FLOOR;bIdx[idx(xx,yy)]=bi}
  for(let k=0;k<4;k++)u.patches.push([rng(),rng(),rng()]);
  for(let k=0,nc=ri(2,4);k<nc;k++)for(let t2=0;t2<40;t2++){const cx=ri(ox+1,ox+b.w-2),cy=ri(oy+1,oy+b.h-2);if(map[idx(cx,cy)]!==T.FLOOR||wallish(tAt(cx,cy+1))||(Math.abs(cx-dn[0])<=1&&Math.abs(cy-dn[1])<=1))continue;
    let nw=false;for(let q=0;q<4;q++)if(tAt(cx+DX[q],cy+DY[q])===T.WALL)nw=true;if(!nw||CTILE.has(cy*MW+cx))continue;
    addCont({tx:cx,ty:cy,x:cx*TS+16,y:cy*TS+16,kind:pick(['Dresser','Trunk','Cabinet','Shelf','Footlocker','Desk','Icebox','Locker']),searched:false,b:bi,place:'UPSTAIRS'});break}
  buildings.push(u);return u}
function genUpstairs(){let sx=3,sy=STRIP_Y0,rowH=0;
  for(const b of buildings.slice()){if(!(b.st>1)||b.upper)continue;b.up=(b.st-1)*72;if(rng()<.3){b.noStairs=1;continue}
    let cur=b,spot=stairSpot(b);if(!spot){b.noStairs=1;continue}
    for(let L=2;L<=b.st;L++){if(sx+b.w+5>MW){sx=3;sy+=rowH+5;rowH=0}if(sy+b.h+3>MH)break;
      const ox=sx,oy=sy;sx+=b.w+5;rowH=Math.max(rowH,b.h);const dn=[ox+(spot[0]-cur.x),oy+(spot[1]-cur.y)],u=upperFloor(b,ox,oy,L,dn);
      const a={x:spot[0]*TS+16,y:spot[1]*TS+16,tx:spot[0],ty:spot[1],dir:'up',lvl:cur.upper?cur:null},c={x:dn[0]*TS+16,y:dn[1]*TS+16,tx:dn[0],ty:dn[1],dir:'down',lvl:u};a.to=c;c.to=a;STAIRS.push(a,c);
      if(rng()<.4)UPZ.push(u);if(L<b.st){const ns=stairSpot(u,dn);if(!ns)break;cur=u;spot=ns}}}}
const STAIRQ=[];
const gpos=()=>P.lvl?{x:(P.lvl.base.x+P.lvl.base.w/2)*TS,y:(P.lvl.base.y+P.lvl.base.h+1)*TS}:{x:P.x,y:P.y};
function useStairs(s){const t=s.to;if(TRADE)closeTrade();if(benchOpen)closeBench();if(typeof CIVIC!=='undefined'&&CIVIC)closeCivic();for(const z of [...P.grabs])releaseGrab(z);
  for(const z of Z)if(!z.dormant&&(z.state==='chase'||z.state==='investigate')&&Math.hypot(z.x-s.x,z.y-s.y)<260)STAIRQ.push({z,t,at:now+1.2+Math.random()*1.4+Math.hypot(z.x-s.x,z.y-s.y)/110});
  P.x=P.lx=t.x;P.y=P.ly=t.y+30;P.lvl=t.lvl;sfx('stairs',1);msg(P.lvl?P.lvl.cellar?'The cellar.':`Floor ${P.lvl.level}.`:s.lvl&&s.lvl.cellar?'Back up out of the cellar.':'Back down to the street floor.')}
function updStairs(){for(let i=STAIRQ.length-1;i>=0;i--){const q=STAIRQ[i];if(now<q.at)continue;STAIRQ.splice(i,1);const z=q.z;if(!Z.includes(z)||z.dormant)continue;
  z.x=z.sx=z.lx=q.t.x+R(-6,6);z.y=z.sy=z.ly=q.t.y+26;z.path=[];z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y};z.mark=1.3;sfx('stairs',.6,z.x,z.y)}}
function drawStairs(s){const [x,y]=scr(s.x,s.y);if(s.art){drawPiece(s.art,s.x,s.y+20);return}if(s.hatch){drawContainer({x:s.x,y:s.y,kind:'Cellar',searched:true});return}if(s.dir==='up'){rect(x-15,y-48,30,64,'#0e0b09');for(let k=0;k<8;k++){const yy=y+9-k*7;rect(x-13,yy,26,6,k%2?'#5a4430':'#6a5238');rect(x-13,yy,26,1,'#8a6e4a');rect(x-13,yy+5,26,1,'#2e2218')}
    rect(x-15,y-48,2,62,'#3a2a1c');rect(x+13,y-48,2,62,'#3a2a1c');rect(x+13,y-52,2,8,'#6a5238');rect(x-15,y-52,2,8,'#6a5238')}
  else{rect(x-15,y-15,30,32,'#0e0b09');for(let k=0;k<5;k++){const yy=y-13+k*6,c=60-k*10;rect(x-13,yy,26,5,`rgb(${c},${c*.75|0},${c*.55|0})`);rect(x-13,yy,26,1,`rgb(${c+24},${(c+24)*.75|0},${(c+24)*.55|0})`)}rect(x-15,y-15,30,2,'#6a5238');rect(x-17,y-17,2,34,'#3a2a1c');rect(x+15,y-17,2,34,'#3a2a1c')}}
// tall street fronts: each floor above the first adds a band of wall with its own windows
function tallBand(f,b,x,y,U){const m=b.mat||0,base=m===0?'#5e3b30':m===3?'#8e7e60':m===2?b.paint:WALLC[m]||'#5e3b30';
  f(0,0,32,32,'#2e2924');for(let k=0;k<24;k++)f(R(1,30),R(1,30),R(1,2),1,fpick(['#28231f','#35302a','#2a2520']));if(!wallish(tAt(x,y-1)))f(0,0,32,2,'#55493f');if(!wallish(tAt(x-1,y)))f(0,0,2,32,'#433a32');if(!wallish(tAt(x+1,y)))f(30,0,2,32,'#1e1a17');
  for(let yy=32;yy<32+U;yy++){}
  if(m===0){f(0,32,32,U,'#2e1d18');for(let r=0;r<U/4;r++){const yy=32+r*4,off=(r%2)*4;for(let bx=-off;bx<32;bx+=8){const bc=fpick(['#5e3b30','#6a4236','#523229','#5a3a2c','#64402f']);f(bx,yy,7,3,bc);f(bx,yy,7,1,hex2(bc,12))}}}
  else if(m===3){f(0,32,32,U,'#4a4234');for(let r=0;r<U/9+1;r++){const yy=32+r*9,off=(r%2)*8;for(let bx=-off;bx<32;bx+=16){const bc=fpick(['#9a8a6a','#8e7e60','#a49474','#8a7a5c']);f(bx,yy,15,8,bc);f(bx,yy,15,1,hex2(bc,14));f(bx,yy+7,15,1,hex2(bc,-20))}}}
  else for(let yy=32;yy<32+U;yy+=6){const bc=hex2(base,R(-6,6));f(0,yy,32,6,bc);f(0,yy,32,1,hex2(base,12));f(0,yy+5,32,1,'#2a2018')}
  f(0,32,32,5,hex2(base,-34));f(0,37,32,2,hex2(base,18));for(let k=2;k<32;k+=6)f(k,37,2,4,hex2(base,-22));
  const corner=x===b.x||x===b.x+b.w-1;for(let st=0;st<U/72;st++){const sy=32+st*72;f(0,sy+70,32,2,hex2(base,-28));
    if(!corner&&hh(x,y,11+st)<.62){const lit=hh(x,y,21+st)<.08;f(5,sy+18,22,36,'#2a1d14');f(7,sy+20,18,32,lit?'#6a4a20':'#0e1216');f(15,sy+20,2,32,'#2a1d14');f(7,sy+35,18,1,'#2a1d14');
      if(!lit){f(8,sy+21,6,4,'#26323a');if(hh(x,y,31+st)<.35){f(9,sy+28,5,9,'#3a4a52');f(18,sy+40,4,6,'#1a2228')}}else{f(8,sy+21,6,13,'#a87030')}f(4,sy+54,24,3,hex2(base,-16));f(4,sy+54,24,1,hex2(base,14));f(5,sy+16,22,3,hex2(base,-24))}
    if(hh(x,y,41+st)<.3){let vx=R(3,28);for(let vy=sy+4;vy<sy+R(20,60);vy++){f(vx,vy,1,1,'#2a3e20');if(Math.random()<.4)f(vx+(Math.random()<.5?1:-2),vy,2,2,'#3d5a2a');if(Math.random()<.25)vx=clamp(vx+R(-1,1),1,30)}}
    for(let k=0;k<3;k++){const gx=R(1,30);f(gx,sy,1,R(8,30),'rgba(20,14,10,.4)')}}}
