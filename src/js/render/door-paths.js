// ---------- the ground outside a back or side door: a path worn by whoever used it, a doorstep, and sometimes what they left there ----------
// A roof hides these doors (doors-seen.js), so the yard has to say there is one. No markers: only what a door that gets used does to the ground.
// It is all paint. Nothing here blocks anyone, and it always comes out the same for the same door.
const PATH_CFG={side:7,back:4.6,half:13,fade:.35,used:.45};
let DPATH=null;const roofTall=b=>130+(b.up||0);                     // how far up the screen a roof stands over the ground behind it
function doorPaths(){if(DPATH)return DPATH;const at=new Map(),props=new Map(),put=(M,i,o)=>{const l=M.get(i);if(l)l.push(o);else M.set(i,[o])};DPATH={at,props};
  for(const b of buildings){if(b.upper||b.roofOf||b.cellar)continue;for(const d of b.doors||[]){if(d.side===1)continue;const [vx,vy]=d.side===0?[0,-1]:d.side===2?[-1,0]:[1,0],ok=(x,y)=>{const t=tAt(x,y);return t===T.GROUND||t===T.DIRT||t===T.OUT};
      const want=(d.side===0?roofTall(b)/TS+PATH_CFG.back:PATH_CFG.side)|0;let n=0;while(n<want&&ok(d.x+vx*(n+1),d.y+vy*(n+1)))n++;if(!n)continue;
      const r=k=>hh(d.x,d.y,300+k),q={b,d,x0:d.x*TS+16+vx*14,y0:d.y*TS+16+vy*14,vx,vy,len:n*TS+6,bend:(r(1)-.5)*30,w:PATH_CFG.half*(.85+r(2)*.4)};
      for(let k=1;k<=n+1;k++)for(let s=-2;s<=2;s++){const x=d.x+vx*k+(vy?s:0),y=d.y+vy*k+(vx?s:0);if(x>=0&&y>=0&&x<MW&&y<MH)put(at,idx(x,y),q)}
      put(props,idx(d.x+vx,d.y+vy),{...q,step:1});
      if(r(3)<PATH_CFG.used){const kind=(d.side===0?['wood','block','bucket']:['wood','bucket','boots','tub'])[r(4)*(d.side===0?3:4)|0],s=r(5)<.5?-1:1;let x,y;
        if(d.side===0){x=q.x0+s*(q.w+14);y=b.y*TS-roofTall(b)-16;if(n*TS<roofTall(b)+16)continue}else{x=q.x0+vx*16;y=q.y0+(s<0?-26:34)}
        const tx=x/TS|0,ty=y/TS|0;if(ok(tx,ty)&&tAt(tx,ty)!==T.OUT)put(props,idx(tx,ty),{kind,x:Math.round(x),y:Math.round(y)})}}}
  return DPATH}
// how worn the ground is here, 0 to 1
function wornAt(L,px,py){let m=0;for(const q of L){const t=(px-q.x0)*q.vx+(py-q.y0)*q.vy;if(t<-4||t>q.len)continue;const u=t/q.len,s=(px-q.x0)*Math.abs(q.vy)+(py-q.y0)*Math.abs(q.vx),off=q.bend*u*u,w=q.w*(1-.25*u)*(.75+.5*FN.n3(px,py)),e=Math.abs(s-off);
    const a=clamp((w-e)/4,0,1)*(u>1-PATH_CFG.fade?(1-u)/PATH_CFG.fade:1);if(a>m)m=a}return m}
const pathTile=(x,y)=>doorPaths().at.get(idx(x,y));
// the doorstep, and what stands by it
function doorThings(x,y){const L=doorPaths().props.get(idx(x,y));if(!L)return;for(const o of L){if(o.step){const d=o.d,px=d.x*TS,py=d.y*TS,O='#1c1712';
      if(d.side===0){fr(px+2,py-11,28,11,O);fr(px+3,py-10,26,9,'#6a655b');fr(px+3,py-10,26,2,'#8a8478');fr(px+14,py-8,1,7,'#4a463f')}
      else{const x0=d.side===2?px-17:px+TS+1;fr(x0,py-1,16,34,O);fr(x0+1,py,14,32,'#7a6246');fr(x0+1,py,14,2,'#947a58');for(const k of [10,20])fr(x0+1,py+k,14,1,'#4a3a28');fr(d.side===2?x0+1:x0+13,py,2,32,'#8a7050')}continue}
    const X=o.x,Y=o.y,O='#17120e';fr(X-11,Y+5,23,3,'rgba(10,8,6,.45)');
    if(o.kind==='wood'){for(const [a,c] of [[-11,0],[-4,0],[3,0],[-7,-6],[0,-6],[-4,-12]]){fr(X+a,Y+c,8,7,O);fr(X+a+1,Y+c+1,6,5,'#9a7a50');fr(X+a+1,Y+c+1,6,1,'#b8966a');fr(X+a+3,Y+c+3,2,1,'#5e4630')}}
    else if(o.kind==='block'){fr(X-8,Y-7,17,14,O);fr(X-7,Y-6,15,5,'#a88860');fr(X-7,Y-1,15,7,'#5e4630');fr(X-3,Y-4,6,1,'#7a5e3e');fr(X+1,Y-18,3,14,O);fr(X+2,Y-17,1,13,'#8a6a44');fr(X-3,Y-9,7,5,O);fr(X-2,Y-8,5,3,'#8a8a86');for(const [a,c] of [[-15,4],[12,2],[10,8],[-12,9]]){fr(X+a,Y+c,4,2,'#9a7a50')}}
    else if(o.kind==='bucket'){fr(X-6,Y-8,13,15,O);fr(X-5,Y-6,11,12,'#6c7274');fr(X-5,Y-6,3,12,'#8e9496');fr(X-5,Y-7,11,3,'#2a2e30');fr(X-5,Y,11,1,'#4a4e50');fr(X-7,Y-12,1,5,O);fr(X+7,Y-12,1,5,O);fr(X-6,Y-13,13,1,'#4a4e50')}
    else if(o.kind==='tub'){fr(X-11,Y-5,23,12,O);fr(X-10,Y-3,21,9,'#74797a');fr(X-10,Y-4,21,3,'#3a4448');fr(X-10,Y+1,21,1,'#50565a');fr(X-10,Y-3,3,9,'#949a9b')}
    else for(const a of [-7,2]){fr(X+a,Y-7,7,13,O);fr(X+a+1,Y-6,4,11,'#5a4030');fr(X+a+1,Y-6,1,11,'#7a5a44');fr(X+a+1,Y-7,4,2,'#241a14');fr(X+a+4,Y+2,3,4,O);fr(X+a+3,Y+2,3,3,'#5a4030')}}}
