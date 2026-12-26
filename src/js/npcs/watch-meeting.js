// ---------- the weekly watch meeting: the Mayor reads the roster in the square and sets the week's duties ----------
const DUTY_SLOTS=[{name:'patrol'},{name:'north gate',post:0},{name:'east gate',post:2},{name:'north gate, night',post:1},{name:'east gate, night',post:3},{name:'patrol'}];
const WEEK={n:-1,phase:0,at:0,roster:[]};
function startMeeting(){const guards=G.filter(n=>n.guard&&!n.dead);if(!guards.length)return;
  WEEK.phase=1;WEEK.n=day;WEEK.at=now+38;
  const m=G.find(n=>n.role==='mayor');if(m){m.meeting=now+45;m.goal=spotOf(m,'square');m.act='square';m.needPath=true}
  for(const g of guards){g.meeting=now+40;g.goal=spotOf(g,'square');g.act='square';g.needPath=true}
  bubble(m,'That\'s the week. Watch, to the square.')}
function assignWeek(){const m=G.find(n=>n.role==='mayor'),guards=G.filter(n=>n.guard&&!n.dead),lines=[];PATROL=null;
  guards.forEach((g,i)=>{const slot=DUTY_SLOTS[i%DUTY_SLOTS.length];
    if(slot.post!=null){g.post=NP_POSTS[slot.post];g.postIdx=slot.post;g.dutyName=slot.name;g.patrolWeek=0;g.meeting=0;g.goal=spotOf(g,'post');g.act='post';g.needPath=true}
    else{g.dutyName='patrol';g.patrolWeek=1;g.meeting=0;if(!PATROL)PATROL=g}
    lines.push(`${g.first}: ${slot.name}`)});
  WEEK.phase=0;
  if(m){bubble(m,`${lines.slice(0,3).join(', ')}.`);if(lines.length>3)bubble(m,`${lines.slice(3,6).join(', ')}. That\'s the week.`,4.5)}}
function updDuties(dt){if(WEEK.phase===1){if(now>=WEEK.at)assignWeek();return}
  if((WEEK.n<0||day>=WEEK.n+7)&&clock>=7&&clock<9&&G.some(n=>n.guard))startMeeting();
  if(!PATROL){const g=G.find(n=>n.guard&&!n.dead);if(g){PATROL=g;PATROL.patrolWeek=1}}}
function drawBurn(b){const [x,y]=scr(b.x,b.y);rect(x-13,y-2,26,4,'#15100c');
  for(let k=0;k<5;k++){const h=8+Math.sin(now*7+k*1.9)*4;rect(x-8+k*4,y-4-h,3,h+4,k%2?'#e07a2a':'#f0b040');rect(x-8+k*4,y-6-h,2,3,'#ffe0a0')}
  if(Math.random()<.4)parts.push({x:b.x+R(-6,6),y:b.y-22,vx:R(-4,4),vy:-R(8,16),l:.5,c:'#6a5a50',glow:0})}
