// ---------- fever: a bite brings one on, and it runs its own course whatever you do to the bite ----------
// It climbs, peaks and breaks. A bandage does nothing for it. Rest under a roof, food and water soften the peak and bring the end closer. Fever powder buys a few hours.
P.fev=null;const FEV={len:30,peak:.98};
function startFever(){const f=P.fev;if(!f)P.fev={h:0,peak:FEV.peak,ease:0,care:0,told:0};else{f.h=Math.min(f.h,FEV.len*.3);f.peak=Math.min(1.1,f.peak+.06)}}
const feverLv=()=>{const f=P.fev;return f?clamp(f.peak*Math.sin(Math.PI*clamp(f.h/FEV.len,0,1))-.17*f.care-f.ease,0,1.2):0};
// everything that makes you ill, whichever is worse
const sickLv=()=>Math.max(P.sick||0,feverLv());
const sickDrain=s=>s>=.85?.1+(s-.85)*1.4:0;
const feverRate=f=>1+.7*f.care-((P.hunger||0)>=1||(P.thirst||0)>=1?.35:0);
function feverHours(h,roof){const f=P.fev;if(!f)return;const want=(roof?.5:0)+((P.hunger||0)<.6&&(P.thirst||0)<.65?.5:0);f.care+=(want-f.care)*Math.min(1,h/3);f.h+=h*feverRate(f);f.ease=Math.max(0,f.ease-h*.06);
  if(!f.told&&f.h>2.5){f.told=1;msg('You are running hot. The bite has put a fever in you.')}else if(f.told===1&&f.h>FEV.len*.4){f.told=2;msg('The fever is at its worst. Get under a roof, eat, drink, and wait it out.')}
  if(f.h>=FEV.len){P.fev=null;msg('The fever breaks. You are soaked through, and you are still here.');jot('The fever broke. I did not die of it.')}}
// a night in bed, an hour at a time: a bad one can leave you worse than you lay down
function feverSleep(hrs){let cost=0;for(let i=0;i<hrs&&P.fev;i++){cost+=sickDrain(feverLv())*HOUR;feverHours(1,true)}return Math.min(45,cost*.5)}
function takePowder(){if(sickLv()<.12&&!P.fev){msg('You have no fever to bring down.');return false}const t=worldHr();if(P.doseT!=null&&t-P.doseT<4&&t>=P.doseT){msg('Too soon after the last one. It would only turn your stomach.');return false}P.doseT=t;if(P.fev)P.fev.ease=.38;P.sick=Math.max(0,(P.sick||0)-.3);msg('Bitter as sin. After a while the heat starts to go out of you.');sfx('cloth');return true}
const feverWord=l=>l>=.85?'Burning up':l>=.65?'High fever':l>=.35?'Fever':l>.08?'Slight fever':'';
// the edges go soft, the dark closes in with each beat, and you can hear yourself breathing
const fevEl=document.createElement('div');fevEl.id='feverFx';fevEl.setAttribute('aria-hidden','true');cv.parentNode.insertBefore(fevEl,cv);let fevBeat=0,fevBreath=0,fevShown=-1;
function feverFx(dt){const l=started&&!P.dead?sickLv():0,k=clamp((l-.3)/.6,0,1);if(k>0&&dt>0){fevBeat+=dt*(1.05+.75*k);if(fevBeat>=1){fevBeat-=1;sfx('heart',.35+.65*k)}fevBreath-=dt;if(fevBreath<=0){fevBreath=3.6-1.7*k;if(k>.25)sfx('breath',.3+.7*k)}}
  const pulse=Math.exp(-fevBeat*5)*.22,o=k?Math.round(clamp(k*(.72+pulse+.06*Math.sin(now*1.3)),0,1)*50)/50:0;if(o===fevShown)return;fevShown=o;fevEl.style.opacity=o;fevEl.style.display=o?'block':'none'}
