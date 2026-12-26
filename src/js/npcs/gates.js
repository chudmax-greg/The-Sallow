// ---------- Warwick's gates: barred from nine at night until six ----------
const GATE_SHUT=21,GATE_OPEN=6,gateT=(x,y)=>({x,y,i:idx(x,y)});
// out: which way is outside. The watch stands at the first two; the others have only a bar
const GATES=[{name:'north',posts:[0,1],out:[0,-1]},{name:'east',posts:[2,3],out:[1,0]},{name:'south',posts:[],out:[0,1]},{name:'platform',posts:[],out:[0,1]}].map(g=>({...g,tiles:NW.gates[g.name].map(t=>gateT(...t))}));
const GATE_AT=new Map();for(const g of GATES){g.pass=0;g.ask=0;g.x=g.tiles.reduce((s,t)=>s+t.x*TS+16,0)/g.tiles.length;g.y=g.tiles.reduce((s,t)=>s+t.y*TS+16,0)/g.tiles.length;for(const t of g.tiles)GATE_AT.set(t.i,g)}
let GSHUT=false,gateTold=0;
// townsfolk are waved through: the gate swings while one of them stands in it
function updGates(){const late=within(clock,GATE_SHUT,GATE_OPEN),was=GSHUT;GSHUT=late&&!BREACH.on&&!WATCH.horde;if(started&&GSHUT&&!was){const g=[...GATES].sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y))[0];gateShuts(g);for(const q of GATES)q.was=false}const near=Math.hypot(P.x/TS-TOWN.cx,P.y/TS-TOWN.cy)<420,inT=inOutpost(P);
  if(started&&within(clock,20,GATE_SHUT)){if(gateTold!==day){gateTold=day;if(near&&!inT&&Math.hypot(P.x/TS-TOWN.cx,P.y/TS-TOWN.cy)<170)msg('It is past eight. The Warwick gates shut at nine.')}}
  if(started&&GSHUT!==was&&late!==!GSHUT){if(GSHUT){if(Math.hypot(P.x/TS-TOWN.cx,P.y/TS-TOWN.cy)<150)msg(inT?'The bell rings nine. The gates are barred for the night.':'A bell rings nine in Warwick. The gates are shut until six.');if(Math.hypot(P.x/TS-TOWN.cx,P.y/TS-TOWN.cy)<110)sfx('bell',.8)}else if(!late&&Math.hypot(P.x/TS-TOWN.cx,P.y/TS-TOWN.cy)<60)msg('Six o\'clock. The Warwick gates are open.')}
  if(!GSHUT)return;for(const g of GATES){g.open=g.pass>now;if(g.tiles.some(t=>(P.x/TS|0)===t.x&&(P.y/TS|0)===t.y)&&g.open)g.pass=Math.max(g.pass,now+1);
    if(!g.open)for(const n of G)if(Math.abs(n.x-g.x)<70&&Math.abs(n.y-g.y)<70&&g.tiles.some(t=>Math.abs(n.x-t.x*TS-16)<20&&Math.abs(n.y-t.y*TS-16)<22)){g.open=true;break}if(g.was&&!g.open)gateShuts(g);g.was=g.open}}
const gateBlocks=i=>{if(!GSHUT&&!BITE_GATE)return false;const g=GATE_AT.get(i);return!!g&&(BITE_GATE===g||(GSHUT&&!g.open))};
const gateFee=()=>clock>=0&&clock<GATE_OPEN?8:5;
function knockGate(g){sfx('thunk',.8);const nm=`The ${g.name} gate`;if(BITE_GATE===g){const c=companionAtGate();if(c){const l=lostById(c.n.following);if(l)l.askT=0;gateStops(c);return}popup(nm,'"Not with that bite. Cover it up, or go and be sick somewhere else."');return}if(inOutpost(P)){g.pass=now+6;if(g.posts.length)bubble(G.find(n=>n.guard&&!n.dead&&g.posts.includes(n.postIdx)),'Your funeral. I can\'t leave this open.');msg(g.posts.length?'The guard lifts the bar for you.':'You lift the bar and slip out. It drops behind you.');return}
  makeNoise(P.x,P.y,120,false);const who=G.find(n=>n.guard&&!n.dead&&g.posts.includes(n.postIdx)&&n.onPost)||G.find(n=>n.guard&&!n.dead&&g.posts.includes(n.postIdx));
  if(!g.posts.length){popup(nm,'Nobody answers. The night watch stands at the north and east gates.');return}if(!who){popup(nm,'Nobody answers. There is nobody left to stand this gate.');return}
  if(Z.some(z=>z.state==='chase'&&z.tgt===P&&Math.hypot(z.x-P.x,z.y-P.y)<520)){bubble(who,'Not with that on your heels! Lose it first!');msg(`${who.first} will not open up with the dead behind you.`);return}
  const op=who.opinion||0,fee=gateFee();if(op<=-25){popup(who.name,'"Not you. Not tonight."');return}if(op>=22){g.pass=now+7;bubble(who,'It\'s you. Quick, get in.');msg(`${who.first} lifts the bar.`);return}
  popup(who.name,`"Gate's shut till six. $${fee} says I didn't see you."`,[[`Pay $${fee}`,()=>{if(P.cash<fee)return;P.cash-=fee;who.cash=(who.cash||0)+fee;g.pass=now+7;sfx('coins');bubble(who,'In. Hurry up.')},P.cash<fee],['Wait for morning']])}
function drawGate(x,y){const [px,py]=scr(x*TS,y*TS);rect(px,py-60,32,92,'#17100a');for(let k=0;k<32;k+=8){rect(px+k,py-58,7,88,'#4e3822');rect(px+k+1,py-58,2,88,'#6a4e30');rect(px+k+6,py-58,1,88,'#2a1c10')}
  for(const yy of [-44,-4]){rect(px,py+yy,32,7,'#0e0b09');rect(px,py+yy+1,32,4,'#4a4c4e');rect(px,py+yy+1,32,1,'#74767a');rect(px+6,py+yy+2,2,2,'#1a1a1a');rect(px+22,py+yy+2,2,2,'#1a1a1a')}rect(px,py-26,32,10,'#0e0b09');rect(px,py-25,32,8,'#6a4a2a');rect(px,py-25,32,2,'#8e6840')}
