// ---------- floor layer: painted once, blood and bodies stay on it ----------
// the ground is painted in 512px chunks, on demand; writes to a chunk that isn't painted yet wait until it is
const FCS=512,FCX=Math.ceil(MW*32/FCS),FCY=Math.ceil(MH*32/FCS),FCH=Array.from({length:FCX*FCY},()=>({c:null,g:null,pend:[],log:[],used:0}));let PAINTING=false,frameNo=0;const LIVE=[];
// a colour fills the box; a picture is laid down whole (a body)
const fput=(g,x,y,w,h,c)=>{if(typeof c==='string'){g.fillStyle=c;g.fillRect(x,y,w,h)}else g.drawImage(c,x,y)};
const fc={fillStyle:'#000',fillRect(x,y,w,h){const a0=Math.max(0,Math.floor(x/FCS)),a1=Math.min(FCX-1,Math.floor((x+w-1)/FCS)),b0=Math.max(0,Math.floor(y/FCS)),b1=Math.min(FCY-1,Math.floor((y+h-1)/FCS));
  for(let cy2=b0;cy2<=b1;cy2++)for(let cx2=a0;cx2<=a1;cx2++){const ch=FCH[cy2*FCX+cx2];if(ch.g){fput(ch.g,x-cx2*FCS,y-cy2*FCS,w,h,this.fillStyle);if(!PAINTING&&ch.log.length<4000)ch.log.push([x,y,w,h,this.fillStyle])}else if(ch.pend.length<4000)ch.pend.push([x,y,w,h,this.fillStyle])}}};
const fr=(x,y,w,h,c)=>{fc.fillStyle=c;fc.fillRect(x,y,w,h)};
const fpick=a=>a[Math.floor(Math.random()*a.length)];
const hex2=(h,a)=>{const n=parseInt(h.slice(1),16),c=v=>clamp(v+a,0,255);return `rgb(${c(n>>16)},${c(n>>8&255)},${c(n&255)})`};
