// ---------- drifters' marks ----------
// People on the road leave these for whoever comes next, chalked or painted on a wall by the door, or on the fence. Only a handful of houses have one.
// A mark says what is truly in that building in this playthrough (see trueMark). Fresh ones are nearly always right. Faded ones are about a coin flip: things have changed since.
// Looking at one only tells you what is drawn. The tally book in the gas station gives the meanings, except the ones on its missing page (no: 1).
const HOBO={
  out:{see:'a circle with two arrows coming off it',mean:'Get out fast'},
  unsafe:{see:'three slanting lines',mean:'Not a safe place'},
  camp:{see:'a square with no top',mean:'Safe to sleep here'},
  water:{see:'a wavy line over a cross',mean:'Good water, and a place to stop'},
  money:{see:'a top hat and a triangle',mean:'There is money here'},
  gun:{see:'a triangle with its hands up',mean:'Somebody here has a gun'},
  cat:{see:'a cat',mean:'A kind woman lives here'},
  held:{see:'two circles, linked',mean:'',no:1}};
const MARK_NOTE=NOTES.push(['A drifter\'s tally book','For whoever finds this. I am too old to walk it now. Circle with two arrows: get out, and I mean run. Three slanting lines: not safe, maybe quiet. A square with no top: I slept there and woke up. Wavy line over a cross: good water. Top hat: money, or what passes for it. Triangle with hands: somebody in there has a gun. The cat is a kind woman, there are not many cats. If it is fresh, trust it. If the weather has been at it, that fellow may have been dead ten years and the house has had other company since. The one with two circles is the one you must never\n\n(The next page has been torn out.)'])-1;
const MARK_AT=[];   // every building one could be on: {H, x, y} on its south wall, with fence:1 if it goes on the back fence instead. The others are always there: {only:kind}
{for(const H of HOUSES)if(H.town){const b=H.b,F=[];if(b.face!==3)continue;if(b.back)for(let y=b.y+b.h;y<b.y+b.h+12;y++)for(let x=b.x;x<b.x+b.w;x++)if([0,1,-1].every(k=>map[idx(x+k,y)]===T.FENCE))F.push([x,y]);
    if(F.length>2){const [x,y]=F[F.length>>1];MARK_AT.push({H,x:x*TS+16,y:y*TS+26,fence:1})}else MARK_AT.push({H,x:((b.fdoor||b).x+.5)*TS,y:(b.y+b.h)*TS+1})}
  const w=stations.find(s=>/town well/.test(s.label||''));if(w)MARK_AT.push({only:'water',x:w.x,y:w.y+1,well:1});
  for(const [x,y,k] of [[370,1494,'cat'],[63,1386,'gun']])if(map[idx(x,y)]===T.FENCE)MARK_AT.push({only:k,x:x*TS+16,y:y*TS+26,fence:1})}   // Haskell Farm and Sorrel Farm: people still live there
const markPost=H=>[...TOWN_DEAD.values()].filter(p=>p.H===H).map(postWho0).join('');
function postWho0(p){let r=hh(p.n+3,57,P.lootSeed);for(const [c,w] of p.mix){if((r-=c)<0)return w}return''}   // who was there when the game began
function trueMark(H){const who=markPost(H),held=[...KEEP.values()].some(K=>K.H===H&&keepWho(K));return held?'held':who.includes('a')?'out':who||fallenIn(H)?'unsafe':H.sure?'money':'camp'}
let markSeed=null,markList=[];
function marks(){if(markSeed===P.lootSeed)return markList;markSeed=P.lootSeed;const h=(i,k)=>hh(i+5,k,P.lootSeed),out=[],B=MARK_AT.map((m,i)=>({...m,i}));
  for(const m of B.filter(m=>m.only))out.push({...m,k:m.only,old:0,ok:1});
  // five buildings in Hollow Creek and two on the lost side of Warwick, well apart, taken in a shuffled order
  const kinds={};for(const m of B.filter(m=>m.H).sort((a,b)=>h(a.i,81)-h(b.i,81))){if(out.filter(o=>o.H&&o.H.town===m.H.town).length>=(m.H.town===2?2:5))continue;if(out.some(o=>o.H&&Math.hypot(o.x-m.x,o.y-m.y)<700))continue;const t=trueMark(m.H);const kt=m.H.town+t;if((kinds[kt]||0)>=2)continue;kinds[kt]=(kinds[kt]||0)+1;
    const old=h(m.i,82)<.4?1:0,ok=h(m.i,83)<(old?.5:.94),alt=['out','unsafe','camp','money','cat'].filter(k=>k!==t);out.push({...m,k:ok?t:alt[h(m.i,84)*alt.length|0],old,ok:ok?1:0})}
  return markList=out}
function lookMark(m){const M=HOBO[m.k],know=P.notes.includes(MARK_NOTE),how=m.fence?'on a slat of the fence':m.well?'on the stone':m.H.b.spec.wall==='brick'?'by the window':'on the wall',a=m.old?`The weather has nearly had it, but there is a mark ${how}`:`Somebody has put a mark ${how}, not long ago`;sfx('cloth',.4);
  msg(`${a}: ${M.see}.${know?M.no?' That one was on the missing page.':` ${M.mean}.`:P.toldMark?'':' Somebody left it for somebody.'}`);P.toldMark=1}
// the tally book, on the floor of the gas station
{const E=HC.made.find(E=>E.look==='gas101'),[ox,oy]=E.at.ground,L=[];E.plan.ground.forEach((r,j)=>[...r].forEach((c,i)=>{const k=idx(ox+i,oy+j);if(map[k]===T.FLOOR&&!(FURNT[k]&2)&&!CTILE.has((oy+j)*MW+ox+i)&&!E.doors.some(([x,y])=>Math.hypot(x-ox-i,y-oy-j)<2))L.push([ox+i,oy+j])}));const t=L[L.length>>1];if(t)PAPERS.push({n:MARK_NOTE,x:t[0]*TS+16,y:t[1]*TS+18,label:'Pick up the tally book'})}
