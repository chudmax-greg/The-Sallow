// ---------- look: a final shader pass over the world, and light that shapes the people in it ----------
// The world is still drawn exactly as before onto the low-res canvas. If WebGL is missing, nothing changes.

// 32 shades the whole world is pulled into: soot, earth, bone, olive, slate, old blood and lamp-flame
const FX_PALETTE=["#0a0908", "#14110e", "#1f1a15", "#2b231b", "#3b3025", "#4e3f30", "#65523d", "#7e684d", "#978566", "#b0a07f", "#c8bb9a", "#ddd3b8", "#23241a", "#343423", "#47452f", "#5c583b", "#74694a", "#8c8058", "#655a2e", "#8a7a3a", "#ab984a", "#c8b86c", "#2a2a28", "#40413d", "#5a5b55", "#777770", "#96958a", "#b6b4a6", "#0d0f0f", "#181b1a", "#252826", "#373a36", "#4a2d18", "#784a22", "#a46c30", "#c99750", "#e6c588", "#2e1613", "#4f241b", "#783627", "#985038", "#2c242a", "#463942", "#64535c", "#87747a", "#36383a", "#4f5250", "#6b6d66"];
// DUST: the look of the whole game. tints: day/over(cast)/dusk/night; sat*: color strength; green: how far healthy greens slide to olive
const DUST={green:1.1,day:[1.06,.97,.84],over:[1.07,.988,.85],dusk:[1.26,1.05,.64],night:[.95,.98,.97],satD:.92,satO:.58,satK:.95,satN:.62,flame:.74,pal:.85};
const FX_CFG={grainDay:.028,grainNight:.05,dither:.05,palette:.7,satDay:.8,satNight:.58,liftDay:.035};
const FX={gl:null,cv:null,prog:null,tex:null,u:{},ok:false,tried:false};

// the settings of the look test, in one place
const LOOK2={grain:.45,glowNight:1,glowDay:.4,bodyMid:'rgb(158,152,144)',bodyFar:'rgb(62,56,58)',lampWarm:.5,flameWarm:.6,soft:5};
// glow: the bright, warm parts of the picture, shrunk to a quarter, blurred wide, and laid back on top
const BLOOM={w:0,h:0,tx:[],fb:[]};
function bloomInit(gl,sh,ap){const mk=src=>{const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 uv;uniform sampler2D t;uniform vec2 d;'+src));gl.bindAttribLocation(p,ap,'p');gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));return {p,t:gl.getUniformLocation(p,'t'),d:gl.getUniformLocation(p,'d')}};
  BLOOM.pick=mk(`void main(){vec3 s=vec3(0.);for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec3 c=texture2D(t,uv+(vec2(float(i),float(j))-1.5)*d).rgb;float l=dot(c,vec3(.299,.587,.114));s+=c*smoothstep(.05,.30,c.r-c.b)*smoothstep(.26,.62,l);}gl_FragColor=vec4(s/16.,1.);}`);
  BLOOM.blur=mk(`void main(){vec3 s=texture2D(t,uv).rgb*.16;for(int i=1;i<8;i++){float k=float(i),w=.12*exp(-k*k/18.);s+=(texture2D(t,uv+d*k).rgb+texture2D(t,uv-d*k).rgb)*w;}gl_FragColor=vec4(s,1.);}`);
  for(let k=0;k<2;k++){BLOOM.tx[k]=gl.createTexture();BLOOM.fb[k]=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,BLOOM.tx[k]);for(const [a,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,v)}}
function bloomRun(gl,W,H){const w=Math.max(1,W>>2),h=Math.max(1,H>>2);if(BLOOM.w!==w||BLOOM.h!==h){BLOOM.w=w;BLOOM.h=h;for(let k=0;k<2;k++){gl.bindTexture(gl.TEXTURE_2D,BLOOM.tx[k]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,BLOOM.fb[k]);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,BLOOM.tx[k],0)}}
  gl.viewport(0,0,w,h);const go=(pr,from,to,dx,dy)=>{gl.useProgram(pr.p);gl.bindFramebuffer(gl.FRAMEBUFFER,BLOOM.fb[to]);gl.bindTexture(gl.TEXTURE_2D,from);gl.uniform1i(pr.t,0);gl.uniform2f(pr.d,dx,dy);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
  go(BLOOM.pick,FX.tex,0,1/W,1/H);go(BLOOM.blur,BLOOM.tx[0],1,1/w,0);go(BLOOM.blur,BLOOM.tx[1],0,0,1/h);go(BLOOM.blur,BLOOM.tx[0],1,2/w,0);go(BLOOM.blur,BLOOM.tx[1],0,0,2/h)}

function fxInit(){FX.tried=true;try{
  const c=document.createElement('canvas');c.id='fx';c.style.cssText='position:fixed;left:0;top:0;pointer-events:none;background:#000';
  low.parentNode.insertBefore(c,cv);const gl=c.getContext('webgl',{alpha:false,antialias:false,depth:false,premultipliedAlpha:false,preserveDrawingBuffer:false});if(!gl){c.remove();return}
  const vs=`attribute vec2 p;varying vec2 uv;void main(){uv=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
  const pal=FX_PALETTE.map(h=>{const n=parseInt(h.slice(1),16);return `vec3(${((n>>16)&255)/255},${((n>>8)&255)/255},${(n&255)/255})`});
  const fs=`precision mediump float;varying vec2 uv;uniform sampler2D t,bl;uniform vec2 res,crop;uniform float glow,tm,dl,indoor,ill,grainA,dith,palA,satD,satN,lift,fear,ov,dk,toe,green,flm,satO,satK;uniform vec3 tD,tO,tK,tN;
  float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+tm*61.7)*43758.5453);}
  float bayer(vec2 p){vec2 q=mod(p,4.);float x=q.x,y=q.y;float b=0.;
    if(y<1.){b=x<1.?0.:x<2.?8.:x<3.?2.:10.;}else if(y<2.){b=x<1.?12.:x<2.?4.:x<3.?14.:6.;}
    else if(y<3.){b=x<1.?3.:x<2.?11.:x<3.?1.:9.;}else{b=x<1.?15.:x<2.?7.:x<3.?13.:5.;}return b/16.-.47;}
  vec3 nearest(vec3 c){vec3 best=vec3(0.);float bd=9.;${pal.map(v=>`{vec3 q=${v};vec3 d=c-q;float e=dot(d*d,vec3(.32,.5,.18));if(e<bd){bd=e;best=q;}}`).join('')}return best;}
  void main(){vec2 px=floor(gl_FragCoord.xy/2.);vec3 c=texture2D(t,uv).rgb;
    // edges smear when you're feverish or badly hurt
    if(ill>0.){vec2 o=(uv-.5)/crop;float e=smoothstep(.28,.62,length(o))*ill;vec2 s=o*.012*e+vec2(sin(tm*1.7),cos(tm*1.3))*.002*e;c=mix(c,(texture2D(t,uv+s).rgb+texture2D(t,uv-s).rgb)*.5,e);}
    if(fear>0.){vec2 o=(uv-.5)/crop;o.x*=res.x/res.y;float r=length(o);float tn=smoothstep(.78-.4*fear,1.05-.32*fear,r)*fear;
      vec2 s=(uv-.5)*.018*tn;vec3 b=(texture2D(t,uv+s).rgb+texture2D(t,uv-s).rgb+texture2D(t,uv+vec2(s.y,-s.x)).rgb+texture2D(t,uv-vec2(s.y,-s.x)).rgb)*.25;
      c=mix(c,b,min(1.,tn*1.2));float lg=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(lg),tn*.6);c*=1.-.82*tn;}
    vec3 gl0=texture2D(bl,uv).rgb*glow;c=1.-(1.-c)*(1.-clamp(gl0,0.,1.));   /* flame light spills past its own edges */
    float bx=max(0.,c.b-c.r)*ov*dl;c.b-=bx;c.r+=bx*.5;float gr=max(0.,c.g-max(c.r,c.b));c.r+=gr*green*1.25;c.g-=gr*green*.22;c.b-=gr*green*.12;float night=1.-dl,l=dot(c,vec3(.299,.587,.114));
    float warm=smoothstep(.06,.22,c.r-c.b)*smoothstep(.12,.3,l);
    float sat=mix(mix(mix(satD,satO,ov),satK,dk*.8),satN,night)*(1.-.12*indoor);sat=mix(sat,flm,warm*night);
    c=mix(vec3(l),c,sat);
    vec3 tint=mix(mix(tD,tO,ov),tK,dk);tint=mix(tint,tN,night*(1.-dk*.55));tint=mix(tint,vec3(1.03,.97,.84),warm*night*.8);c*=tint;c=mix(c,c*.86+.05,ov*dl*.8);c+=vec3(.05,.042,.012)*dk*(1.-indoor)*smoothstep(.02,.3,l)*dl;
    
    float cr=.026*night;c=max(c-cr,0.)/(1.-cr);c*=mix(1.,smoothstep(-.10,.30,l),toe);c=(c-.5)*1.06+.5;c+=lift*dl*(1.-l);
    c+=(hash(px)-.5)*grainA;
    vec3 q=nearest(clamp(c+bayer(px)*dith,0.,1.));
    gl_FragColor=vec4(mix(clamp(c,0.,1.),q,palA),1.);}`;
  const sh=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(s));return s};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(pr));
  gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
  const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.NEAREST],[gl.TEXTURE_MAG_FILTER,gl.NEAREST],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  for(const n of ['bl','glow','t','res','crop','tm','dl','indoor','ill','grainA','dith','palA','satD','satN','lift','fear','ov','dk','toe','green','flm','satO','satK','tD','tO','tK','tN'])FX.u[n]=gl.getUniformLocation(pr,n);
  // second step: the finished picture, cut to the view and laid over the whole window. Edges of the big pixels stay sharp at any size
  const p2=gl.createProgram();gl.attachShader(p2,sh(gl.VERTEX_SHADER,`attribute vec2 p;varying vec2 v;void main(){v=p*.5;gl_Position=vec4(p,0.,1.);}`));
  gl.attachShader(p2,sh(gl.FRAGMENT_SHADER,`#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  varying vec2 v;uniform sampler2D t;uniform vec2 res,crop;uniform float k;
  void main(){vec2 q=(v*crop+.5)*res,i=floor(q),f=q-i;f=clamp(f*k,0.,.5)+clamp((f-1.)*k+.5,0.,.5);gl_FragColor=vec4(texture2D(t,(i+f)/res).rgb,1.);}`));
  gl.bindAttribLocation(p2,ap,'p');gl.linkProgram(p2);if(!gl.getProgramParameter(p2,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p2));
  const t2=gl.createTexture(),fb=gl.createFramebuffer();gl.bindTexture(gl.TEXTURE_2D,t2);for(const [k,v] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  bloomInit(gl,sh,ap);
  Object.assign(FX,{gl,cv:c,prog:pr,tex:tx,ok:true,p2,t2,fb,fw:0,fh:0,u2:{t:gl.getUniformLocation(p2,'t'),res:gl.getUniformLocation(p2,'res'),crop:gl.getUniformLocation(p2,'crop'),k:gl.getUniformLocation(p2,'k')}});
}catch(e){console.warn('Shader pass off:',e);if(FX.cv)FX.cv.remove();FX.ok=false}}

function fxPresent(){if(!FX.tried)fxInit();const on=FX.ok&&!CHEAT.nofx&&started;
  if(!on){if(FX.cv)FX.cv.style.display='none';low.style.visibility='visible';return}
  const gl=FX.gl,c=FX.cv,dw=Math.max(1,Math.round(VW*DPR)),dh=Math.max(1,Math.round(VH*DPR)),W0=low.width,H0=low.height;if(c.width!==dw||c.height!==dh){c.width=dw;c.height=dh}
  if(FX.fw!==W0||FX.fh!==H0){FX.fw=W0;FX.fh=H0;gl.bindTexture(gl.TEXTURE_2D,FX.t2);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,W0,H0,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.bindFramebuffer(gl.FRAMEBUFFER,FX.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,FX.t2,0)}
  c.style.width=VW+'px';c.style.height=VH+'px';c.style.display='block';low.style.visibility='hidden';gl.bindTexture(gl.TEXTURE_2D,FX.tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,low);bloomRun(gl,W0,H0);gl.useProgram(FX.prog);gl.bindFramebuffer(gl.FRAMEBUFFER,FX.fb);gl.viewport(0,0,W0,H0);
  gl.bindTexture(gl.TEXTURE_2D,FX.tex);
  const DL=daylight(),u=FX.u,ill=clamp((P.fev?.55:0)+(P.hp<35?(35-P.hp)/35*.6:0)+(P.wounds.some(w=>w.k==='concussion')?.6:0),0,1);
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,BLOOM.tx[0]);gl.activeTexture(gl.TEXTURE0);gl.uniform1i(u.bl,1);gl.uniform1f(u.glow,LOOK2.glowNight+(LOOK2.glowDay-LOOK2.glowNight)*DL);
  gl.uniform1i(u.t,0);gl.uniform2f(u.res,W0,H0);gl.uniform2f(u.crop,ZW/LW,ZH/LH);gl.uniform1f(u.tm,now%100);gl.uniform1f(u.dl,DL+(1-DL)*.55*LTN.k());gl.uniform1f(u.indoor,(pBnow()>=0||P.lvl)?1:0);gl.uniform1f(u.ill,ill);
  const fine=fineLook();gl.uniform1f(u.grainA,(FX_CFG.grainDay+(FX_CFG.grainNight-FX_CFG.grainDay)*(1-DL))*(1-.55*fine)*LOOK2.grain);gl.uniform1f(u.dith,LOOK2.grain*FX_CFG.dither*(1-.75*fine));{const K=DUST,bell=(a,b,c,d)=>clamp((clock-a)/(b-a),0,1)*clamp((d-clock)/(d-c),0,1);gl.uniform1f(u.palA,K.pal*(1-.4*fine));gl.uniform1f(u.satD,K.satD);gl.uniform1f(u.satO,K.satO);gl.uniform1f(u.satK,K.satK);gl.uniform1f(u.satN,K.satN*(1-.7*LTN.k()));gl.uniform1f(u.ov,clamp((WX.dark||0)*1.8,0,1));gl.uniform1f(u.dk,Math.max(bell(17,18.4,19.3,20.6),.7*bell(5,5.8,6.6,8)));gl.uniform1f(u.toe,SHADE.toe);gl.uniform1f(u.green,K.green);gl.uniform1f(u.flm,K.flame);gl.uniform3f(u.tD,...K.day);gl.uniform3f(u.tO,...K.over);gl.uniform3f(u.tK,...K.dusk);gl.uniform3f(u.tN,...K.night)}gl.uniform1f(u.lift,FX_CFG.liftDay);gl.uniform1f(u.fear,fearLevel());
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,dw,dh);gl.useProgram(FX.p2);gl.bindTexture(gl.TEXTURE_2D,FX.t2);gl.uniform1i(FX.u2.t,0);gl.uniform2f(FX.u2.res,W0,H0);gl.uniform2f(FX.u2.crop,ZW/LW,ZH/LH);gl.uniform1f(FX.u2.k,Math.max(1,KS*DPR/RS));gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
function pBnow(){return bIdx[idx(P.x/TS|0,P.y/TS|0)]}

// ---------- light that shapes people: the side toward the flame is lit, the far side falls away ----------
const LIGHTS={list:[],dl:1,t:-1};
function buildLights(){const DL=daylight(),L=[];LIGHTS.dl=DL;LIGHTS.t=now;
  if(!P.dead&&P.lampOn)L.push({x:P.x,y:P.y-12,r:240,a:1,c:[255,186,112],lamp:true});
  L.push({x:FIRE.x,y:FIRE.y-10,gy:FIRE.y-4,r:175,a:1,c:[255,170,90]});
  for(const t of torches)if(Math.abs(t.x-P.x)<900&&Math.abs(t.y-P.y)<700)L.push(t.lamp?{x:t.x,y:t.y-62,gy:t.y-4,r:140,a:.9,c:[255,196,120]}:{x:t.x,y:t.y-30,gy:t.y-4,r:125,a:.92,c:[255,160,80]});
  LIGHTS.list=L}
function lightFor(wx,wy,isP){const DL=LIGHTS.dl,cy=wy-30;let vx=0,vy=0,r=0,g=0,b=0,wsum=0;
  for(const l of LIGHTS.list){if(l.lamp&&isP)continue;const dx=l.x-wx,dy=l.y-cy,d=Math.hypot(dx,dy);if(d>l.r||d<3)continue;
    if(!los(l.x,l.gy||l.y,wx,wy-12))continue;const w=Math.pow(1-d/l.r,.8)*l.a*(1-.82*DL);vx+=dx/d*w;vy+=dy/d*w;r+=l.c[0]*w;g+=l.c[1]*w;b+=l.c[2]*w;wsum+=w}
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
  gr.addColorStop(0,`rgb(${L.r|0},${L.g|0},${L.b|0})`);gr.addColorStop(.42,LOOK2.bodyMid);gr.addColorStop(1,LOOK2.bodyFar);
  g.fillStyle=gr;g.fillRect(0,0,w,h);g.globalCompositeOperation='destination-in';g.drawImage(spr,0,0);
  lc.save();lc.globalCompositeOperation='overlay';lc.globalAlpha=L.k;lc.drawImage(SHADE_C,dx,dy,dw,dh);lc.restore()}
