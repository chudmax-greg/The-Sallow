// ---------- look: a final shader pass over the world, and light that shapes the people in it ----------
// The world is still drawn exactly as before onto the low-res canvas. If WebGL is missing, nothing changes.

// 32 shades the whole world is pulled into: soot, earth, bone, olive, slate, old blood and lamp-flame
const FX_PALETTE=['#0b0a09','#17130f','#221c16','#2e2620','#3d3024','#4f3d2c','#64503a','#7a6448','#927c5c','#ab9a78','#c4b693','#ddd2b4',
  '#2b3122','#3b4430','#4f5a3d','#66704d','#828b60','#a59a52','#141a22','#1f2833','#2e3a46','#45525c','#63707a','#8b8f86',
  '#3a1612','#5c2219','#84342a','#a8503a','#9a5a22','#c47d34','#e0a85a','#6e2c1c',
  '#1c2a20','#26382a','#344a36','#4a6048','#3e4a5a','#5a6c80','#b8b8ac','#e8e4d8','#8a7a3a','#a89a88'];
const FX_CFG={grainDay:.028,grainNight:.05,dither:.05,palette:.7,satDay:.8,satNight:.58,liftDay:.035};
const FX={gl:null,cv:null,prog:null,tex:null,u:{},ok:false,tried:false};

function fxInit(){FX.tried=true;try{
  const c=document.createElement('canvas');c.id='fx';c.style.cssText='position:fixed;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges;pointer-events:none;background:#000';
  low.parentNode.insertBefore(c,cv);const gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl){c.remove();return}
  const vs=`attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
  const pal=FX_PALETTE.map(h=>{const n=parseInt(h.slice(1),16);return `vec3(${((n>>16)&255)/255},${((n>>8)&255)/255},${(n&255)/255})`});
  const fs=`precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec2 res;uniform float tm,dl,indoor,ill,grainA,dith,palA,satD,satN,lift,fear;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tm*61.7)*43758.5453);}
  float bayer(vec2 p){vec2 q=mod(p,4.);float x=q.x,y=q.y;float b=0.;
    if(y<1.){b=x<1.?0.:x<2.?8.:x<3.?2.:10.;}else if(y<2.){b=x<1.?12.:x<2.?4.:x<3.?14.:6.;}
    else if(y<3.){b=x<1.?3.:x<2.?11.:x<3.?1.:9.;}else{b=x<1.?15.:x<2.?7.:x<3.?13.:5.;}return b/16.-.47;}
  vec3 nearest(vec3 c){vec3 best=vec3(0.);float bd=9.;${pal.map(v=>`{vec3 q=${v};vec3 d=c-q;float e=dot(d*d,vec3(.32,.5,.18));if(e<bd){bd=e;best=q;}}`).join('')}return best;}
  void main(){vec2 px=floor(gl_FragCoord.xy/2.);vec3 c=texture2D(t,uv).rgb;
    // edges smear when you're feverish or badly hurt
    if(ill>0.){vec2 o=uv-.5;float e=smoothstep(.28,.62,length(o))*ill;vec2 s=o*.012*e+vec2(sin(tm*1.7),cos(tm*1.3))*.002*e;c=mix(c,(texture2D(t,uv+s).rgb+texture2D(t,uv-s).rgb)*.5,e);}
    if(fear>0.){vec2 o=uv-.5;o.x*=res.x/res.y;float r=length(o);float tn=smoothstep(.78-.4*fear,1.05-.32*fear,r)*fear;
      vec2 s=(uv-.5)*.018*tn;vec3 b=(texture2D(t,uv+s).rgb+texture2D(t,uv-s).rgb+texture2D(t,uv+vec2(s.y,-s.x)).rgb+texture2D(t,uv-vec2(s.y,-s.x)).rgb)*.25;
      c=mix(c,b,min(1.,tn*1.2));float lg=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(lg),tn*.6);c*=1.-.82*tn;}
    float night=1.-dl,l=dot(c,vec3(.299,.587,.114));
    float warm=smoothstep(.06,.22,c.r-c.b)*smoothstep(.12,.3,l);
    float sat=mix(satD,satN,night)*(1.-.12*indoor);sat=mix(sat,.96,warm*night);
    c=mix(vec3(l),c,sat);
    vec3 tint=mix(vec3(1.03,1.01,.9),vec3(.8,.9,1.13),night);tint=mix(tint,vec3(1.04,.98,.9),warm*night*.7);c*=tint;
    c+=(1.-l)*vec3(-.004,.01,-.008)*dl;
    float cr=.026*night;c=max(c-cr,0.)/(1.-cr);c=(c-.5)*1.06+.5;c+=lift*dl*(1.-l);
    c+=(hash(px)-.5)*grainA;
    vec3 q=nearest(clamp(c+bayer(px)*dith,0.,1.));
    gl_FragColor=vec4(mix(clamp(c,0.,1.),q,palA),1.);}`;
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
  const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  for(const n of ['t','res','tm','dl','indoor','ill','grainA','dith','palA','satD','satN','lift','fear'])FX.u[n]=gl.getUniformLocation(pr,n);
  Object.assign(FX,{gl,cv:c,prog:pr,tex:tx,ok:true});
}catch(e){console.warn('Shader pass off:',e);if(FX.cv)FX.cv.remove();FX.ok=false}}

function fxPresent(){if(!FX.tried)fxInit();const on=FX.ok&&!CHEAT.nofx&&started;
  if(!on){if(FX.cv)FX.cv.style.display='none';low.style.visibility='visible';return}
  const gl=FX.gl,c=FX.cv;if(c.width!==low.width||c.height!==low.height){c.width=low.width;c.height=low.height;gl.viewport(0,0,c.width,c.height)}
  c.style.width=low.style.width;c.style.height=low.style.height;c.style.display='block';low.style.visibility='hidden';
  gl.bindTexture(gl.TEXTURE_2D,FX.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,low);
  const DL=daylight(),u=FX.u,ill=clamp((P.fev?.55:0)+(P.hp<35?(35-P.hp)/35*.6:0)+(P.wounds.some(w=>w.k==='concussion')?.6:0),0,1);
  gl.uniform1i(u.t,0);gl.uniform2f(u.res,c.width,c.height);gl.uniform1f(u.tm,now%100);gl.uniform1f(u.dl,DL);gl.uniform1f(u.indoor,(pBnow()>=0||P.lvl)?1:0);gl.uniform1f(u.ill,ill);
  const fine=fineLook();gl.uniform1f(u.grainA,(FX_CFG.grainDay+(FX_CFG.grainNight-FX_CFG.grainDay)*(1-DL))*(1-.55*fine));gl.uniform1f(u.dith,FX_CFG.dither*(1-.75*fine));gl.uniform1f(u.palA,FX_CFG.palette*(1-.75*fine));gl.uniform1f(u.satD,FX_CFG.satDay);gl.uniform1f(u.satN,FX_CFG.satNight);gl.uniform1f(u.lift,FX_CFG.liftDay);gl.uniform1f(u.fear,fearLevel());
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function pBnow(){return bIdx[idx(P.x/TS|0,P.y/TS|0)]}

// ---------- light that shapes people: the side toward the flame is lit, the far side falls away ----------
const LIGHTS={list:[],dl:1,t:-1};
function buildLights(){const DL=daylight(),L=[];LIGHTS.dl=DL;LIGHTS.t=now;
  if(!P.dead&&P.lampOn)L.push({x:P.x,y:P.y-12,r:240,a:1,c:[255,186,112],lamp:true});
  L.push({x:FIRE.x,y:FIRE.y-10,r:175,a:1,c:[255,170,90]});
  for(const t of torches)if(Math.abs(t.x-P.x)<900&&Math.abs(t.y-P.y)<700)L.push(t.lamp?{x:t.x,y:t.y-62,r:140,a:.9,c:[255,196,120]}:{x:t.x,y:t.y-30,r:125,a:.92,c:[255,160,80]});
  LIGHTS.list=L}
function lightFor(wx,wy,isP){const DL=LIGHTS.dl,cy=wy-30;let vx=0,vy=0,r=0,g=0,b=0,wsum=0;
  for(const l of LIGHTS.list){if(l.lamp&&isP)continue;const dx=l.x-wx,dy=l.y-cy,d=Math.hypot(dx,dy);if(d>l.r||d<3)continue;
    if(l.lamp&&!los(l.x,l.y,wx,wy-12))continue;const w=Math.pow(1-d/l.r,.8)*l.a*(1-.82*DL);vx+=dx/d*w;vy+=dy/d*w;r+=l.c[0]*w;g+=l.c[1]*w;b+=l.c[2]*w;wsum+=w}
  if(isP&&P.lampOn&&!P.dead){const w=.5*(1-.82*DL);vx+=Math.cos(P.aim)*w;vy+=Math.sin(P.aim)*w;r+=255*w;g+=186*w;b+=112*w;wsum+=w}
  const sw=.42*DL;if(sw>0){vx+=-.5*sw;vy+=-.85*sw;r+=238*sw;g+=228*sw;b+=200*sw;wsum+=sw}
  const m=Math.hypot(vx,vy);if(m<.04||wsum<=0)return null;return {ax:vx/m,ay:vy/m,k:Math.min(.85,m*1.15),r:r/wsum,g:g/wsum,b:b/wsum}}
const SHADE_C=document.createElement('canvas'),SHADE_G=SHADE_C.getContext('2d');
function litDraw(spr,dx,dy,dw,dh,wx,wy,isP){lc.drawImage(spr,dx,dy,dw,dh);if(CHEAT.nolight||!spr||!spr.width)return;
  if(LIGHTS.t!==now)buildLights();const L=lightFor(wx,wy,isP);if(!L)return;
  const w=spr.width,h=spr.height;if(SHADE_C.width!==w||SHADE_C.height!==h){SHADE_C.width=w;SHADE_C.height=h}
  const g=SHADE_G,cx=w/2,cy=h*.45,ext=Math.max(w,h*.6)*.5,ay=L.ay*.7;
  g.globalCompositeOperation='source-over';g.clearRect(0,0,w,h);
  const gr=g.createLinearGradient(cx+L.ax*ext,cy+ay*ext,cx-L.ax*ext,cy-ay*ext);
  gr.addColorStop(0,`rgb(${L.r|0},${L.g|0},${L.b|0})`);gr.addColorStop(.42,'rgb(128,128,128)');gr.addColorStop(1,'rgb(26,24,30)');
  g.fillStyle=gr;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(spr,0,0);
  lc.save();lc.globalCompositeOperation='overlay';lc.globalAlpha=L.k;lc.drawImage(SHADE_C,dx,dy,dw,dh);lc.restore()}
