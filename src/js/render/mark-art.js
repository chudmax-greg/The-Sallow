// ---------- drawing a drifter's mark: chalk on dark walls, charcoal or old paint on pale ones ----------
const MARK_ART=(()=>{const L=(f,c,x0,y0,x1,y1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)f(Math.round(x0+(x1-x0)*i/n),Math.round(y0+(y1-y0)*i/n),2,2,c)},C=(f,c,x,y,r)=>{for(let a=0;a<48;a++)f(Math.round(x+Math.cos(a/7.64)*r),Math.round(y+Math.sin(a/7.64)*r),2,2,c)};
  const D={out:(f,c)=>{C(f,c,11,13,6);L(f,c,14,10,25,10);L(f,c,25,10,22,7);L(f,c,25,10,22,13);L(f,c,14,16,25,16);L(f,c,25,16,22,13);L(f,c,25,16,22,19)},
    unsafe:(f,c)=>{for(const x of [6,13,20])L(f,c,x+5,5,x-1,20)},camp:(f,c)=>{L(f,c,7,6,7,20);L(f,c,7,20,23,20);L(f,c,23,20,23,6)},
    water:(f,c)=>{for(let x=4;x<26;x++)f(x,7+Math.round(Math.sin(x*.85)*2),2,2,c);L(f,c,9,12,21,21);L(f,c,21,12,9,21)},
    money:(f,c)=>{L(f,c,3,18,15,18);L(f,c,6,17,6,7);L(f,c,6,7,12,7);L(f,c,12,7,12,17);L(f,c,23,7,18,19);L(f,c,23,7,28,19);L(f,c,18,19,28,19)},
    gun:(f,c)=>{L(f,c,15,6,8,21);L(f,c,15,6,22,21);L(f,c,8,21,22,21);L(f,c,11,14,5,7);L(f,c,19,14,25,7);L(f,c,5,7,3,9);L(f,c,25,7,27,9)},
    cat:(f,c)=>{for(const [x,y,w] of [[9,3,2],[17,3,2],[9,4,3],[16,4,3],[9,5,10],[9,6,10],[9,7,1],[12,7,4],[18,7,1],[9,8,10],[10,9,8],[11,10,6]])f(x,y,w,1,c);L(f,c,10,11,7,21);L(f,c,17,11,20,21);L(f,c,7,21,20,21);L(f,c,13,16,13,21);L(f,c,21,21,26,19);L(f,c,26,19,26,13);f(4,7,3,1,c);f(21,7,3,1,c)},
    held:(f,c)=>{C(f,c,10,13,6);C(f,c,19,13,6)}},A={};
  return(k,old,col)=>A[k+old+col]||(A[k+old+col]=mk(32,26,(f,g)=>{g.globalAlpha=old?.62:.9;D[k]((x,y,a,b,c)=>{for(let j=0;j<b;j++)for(let i=0;i<a;i++)if(hh(x+i,y+j,9)>(old?.3:.09))g.clearRect(x+i+1,y+j+1,1,1),f(x+i+1,y+j+1,1,1,c)},col)}))})();
// a clean piece of wall beside the door, at chest height: whichever patch has the least going on in it
function markSpot(m){const b=m.H.b,im=facade(b),g=im.getContext('2d'),OX=im._ox,OY=im._oy,W=b.w*TS,dc=OX+dcOf(b),p=b.spec.porch,X=[];if(p)for(let k=0;k<p.posts;k++){let x=p.x0+4+(p.x1-p.x0-34)*k/(p.posts-1);if(Math.abs(x+13-dcOf(b))<34)x=x+13<dcOf(b)?dcOf(b)-50:dcOf(b)+24;X.push(OX+x+13)}let best=null;const under=x=>p?p.out-p.beam+18+((b.spec.wear||0)>1?porchRuin(b).sag(x-OX):0):-999;for(let y=OY-70;y<=OY-30;y+=5)for(let x=OX+20;x<=OX+W-20;x+=5){const away=Math.abs(x-dc);if(away<34||y-OY<under(x)||X.some(q=>Math.abs(q-x)<27))continue;const D=g.getImageData(x-14,y-1,28,22).data;let s=0,q=0,n=0,lo=255;for(let i=0;i<D.length;i+=12){const v=D[i]*.3+D[i+1]*.59+D[i+2]*.11;s+=v;q+=v*v;n++;if(v<lo)lo=v}const mu=s/n,sd=Math.sqrt(Math.max(0,q/n-mu*mu)),c=sd+away*.05+(mu<34?60:0);   /* not on window glass */ if(!best||c<best.c)best={c,x:x-OX,y:y-OY,mu}}
  m.at=best||{x:W/2,y:-60,mu:60};m.x=b.x*TS+m.at.x;m.col=m.at.mu>78?(m.k==='out'||m.k==='held'?'#64190f':'#17120f'):'#ddd6c0'}
function drawMark(m){if(m.H&&!m.fence){if(!m.at)markSpot(m);const [x,y]=scr(m.x,(m.H.b.y+m.H.b.h)*TS);lc.drawImage(MARK_ART(m.k,m.old,m.col),x-16,y+m.at.y-2);return}
  const [x,y]=scr(m.x,m.y);if(m.well){lc.drawImage(MARK_ART(m.k,m.old,'#e6dfc8'),x-16,y-20);return}
  // a wide slat nailed across the fence, as old as the rest of it
  rect(x-19,y-38,38,27,'#0e0b09');rect(x-18,y-37,36,25,'#54442f');rect(x-18,y-37,36,1,'#86704e');rect(x-18,y-28,36,1,'#3d3122');rect(x-18,y-19,36,1,'#3d3122');rect(x-15,y-35,1,1,'#0e0b09');rect(x+14,y-35,1,1,'#0e0b09');lc.drawImage(MARK_ART(m.k,m.old,'#ddd6c0'),x-16,y-38)}
