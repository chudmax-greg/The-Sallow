// ---------- weather: clear most of the time; overcast, fog, rain, wind and short storms come and go ----------
// Every kind cuts both ways: fog blinds you and the dead alike, rain and wind swallow noise both ways. People warn you before it turns.
// Intensities (fog, rain, wind, dark) ease toward their target so nothing snaps on. No rng() here: the map's random sequence stays untouched.
const WX_KINDS={
  clear:   {fog:0,  rain:0, wind:0,  dark:0,   hrs:[3,8]},
  overcast:{fog:.1, rain:0, wind:.15,dark:.3,  hrs:[1,3]},
  fog:     {fog:1,  rain:0, wind:0,  dark:.25, hrs:[1,3]},
  rain:    {fog:.25,rain:1, wind:.25,dark:.4,  hrs:[2,4]},
  wind:    {fog:0,  rain:0, wind:1,  dark:.1,  hrs:[1,3]},
  storm:   {fog:.35,rain:1, wind:1,  dark:.6,  hrs:[.5,1]}};
// how sight and sound change at full strength (multipliers: 1 = no change)
const WX_CFG={soak:45,dry:450,fogSight:.5,rainSight:.82,rainNoise:.7,gustNoise:.6,fogAlpha:.5,lightDark:.45,warnHrs:[1,2]};
const WX={kind:'clear',until:0,next:null,fog:0,rain:0,wind:0,dark:0,gust:0,gustT:0,warned:false,drops:[],wet:0};
const wxHrs=([a,b])=>(a+Math.random()*(b-a))*HOUR;
// what comes after clear weather: fog mostly at dawn and at night, rain and wind by day, storms rarely
function wxPickNext(){const h=clock,night=h<7||h>=20,r=Math.random();
  if(night)return r<.45?'fog':r<.6?'rain':r<.7?'wind':r<.74?'storm':'clear';
  return r<.12?'fog':r<.42?'rain':r<.6?'wind':r<.68?'storm':'clear'}
function wxSet(kind,secs){WX.kind=kind;WX.until=now+(secs||wxHrs(WX_KINDS[kind].hrs));WX.warned=false;
  if(kind==='rain'||kind==='storm'){const n=wxTalker();if(n)bubble(n,kind==='storm'?'Here it comes. Get under a roof.':'There\'s the rain.')}}
// a townsperson near you who can say what the sky is doing
function wxTalker(){return G.find(n=>!n.dead&&!n.guard&&nearYou(n.x,n.y,420))}
const WX_WARN={rain:["My knee's aching. Rain by evening.","Smell that? Rain's coming.","Sky's gone the colour of a bruise. It'll rain."],
  storm:["Wind's turning. There's a storm in it.","Birds have gone quiet. Storm coming.","Tie down what you care about. Storm tonight."],
  fog:["Mist's lying low on the fields. Fog later.","Going to be a thick one tonight. You won't see your hand.","Fog's coming off the creek."],
  wind:["Wind's picking up from the west.","Hold onto your hat today."]};
function wxTick(dt){if(storyOn())WX.until=Math.max(WX.until,now+200);if(!started)return;lightningTick(dt);
  if(now>=WX.until){if(WX.kind==='clear'||WX.kind==='overcast'){const nx=WX.next||wxPickNext();WX.next=null;
      if(nx==='clear')wxSet('clear');else if((nx==='rain'||nx==='storm')&&WX.kind!=='overcast'){WX.next=nx;wxSet('overcast',wxHrs(WX_CFG.warnHrs))}   // grey skies first
      else wxSet(nx)}
    else wxSet('clear')}
  // warning: before the clear spell ends, someone nearby says what's coming
  if(WX.kind==='clear'&&!WX.warned&&WX.until-now<HOUR*1.2){WX.warned=true;const nx=wxPickNext();WX.next=nx;if(WX_WARN[nx]){const n=wxTalker();if(n)bubble(n,pick(WX_WARN[nx]))}}
  if(WX.kind==='overcast'&&!WX.warned&&WX.next){WX.warned=true;const n=wxTalker();if(n&&WX_WARN[WX.next])bubble(n,pick(WX_WARN[WX.next]))}
  const tg=WX_KINDS[WX.kind],k=Math.min(1,dt/25);for(const f of ['fog','rain','wind','dark'])WX[f]+=(tg[f]-WX[f])*k;   // ~25 s to settle
  WX.wet=clamp(WX.wet+(WX.rain>.3?dt*WX.rain/WX_CFG.soak:-dt/WX_CFG.dry),0,1);   // the ground fills in the rain and dries slowly after
  WX.gustT-=dt;if(WX.gustT<=0){WX.gustT=2+Math.random()*6;WX.gustTo=Math.random()<.4?1:0}WX.gust+=((WX.gustTo||0)*WX.wind-WX.gust)*Math.min(1,dt*1.5)}
// hooks used by sight, noise and light
const wxSight=()=>(1-(1-WX_CFG.fogSight)*WX.fog)*(1-(1-WX_CFG.rainSight)*WX.rain);
const wxNoise=()=>(1-(1-WX_CFG.rainNoise)*WX.rain)*(1-(1-WX_CFG.gustNoise)*WX.gust);
const wxLight=()=>1-WX_CFG.lightDark*WX.dark;
const wxWet=()=>WX.rain>.5;
// rain streaks over the scene (screen space, on the fog layer)
function drawRain(g,w,h){if(WX.rain<.05)return;const n=Math.round(160*WX.rain),sl=6+WX.wind*5;g.strokeStyle=`rgba(170,180,190,${.18+.22*WX.rain})`;g.lineWidth=1;g.beginPath();
  for(let i=0;i<n;i++){const s=(i*7919+((now*60)|0)*131)%100000,x=(s*13)%w,y=((s*29)%h+now*620*(1+(i%3)*.2))%h;g.moveTo(x,y);g.lineTo(x-sl*.6,y+sl*2)}g.stroke()}
// saving: the kind and how long it has left
const saveWeather=()=>({k:WX.kind,left:Math.max(0,Math.round(WX.until-now)),nx:WX.next,wet:+WX.wet.toFixed(2)});
function loadWeather(d){if(!d){wxSet('clear');return}WX.kind=WX_KINDS[d.k]?d.k:'clear';WX.until=now+(d.left||HOUR);WX.next=d.nx||null;const t=WX_KINDS[WX.kind];WX.fog=t.fog;WX.rain=t.rain;WX.wind=t.wind;WX.dark=t.dark;WX.wet=d.wet||0}
// fog you can see by day: a grey wash plus drifting banks (the night mist in render.js only shows where light reaches)
function drawFogWash(g,w,h){if(WX.fog<.05)return;const dl=daylight();g.save();g.globalAlpha=WX.fog*(.18+.22*dl);g.fillStyle=dl>.3?'#aca69b':'#3a3e40';g.fillRect(0,0,w,h);
  if(typeof fogPat2!=='undefined'&&fogPat2){g.globalAlpha=WX.fog*(.2+.15*dl);g.fillStyle=fogPat2;g.translate(-((cx*.9+now*7)%256),-((cy*.9+now*3)%256));g.fillRect(0,0,w+512,h+512)}g.restore()}
