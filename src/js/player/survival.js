// ---------- survival: hunger, thirst, dirty wounds, fever and night cold ----------
// hunger and thirst weigh on your wind more and more the longer they go: from about 10 hours dry or 16 hungry, worse every hour after
const needRamp=(v,a,b)=>{const u=clamp((v-a)/(b-a),0,1);return u*u*(3-2*u)};
function needStam(){return (1-.6*needRamp(P.thirst||0,.4,1.25))*(1-.5*needRamp(P.hunger||0,.45,1.25))}
const needCap=()=>.4+.6*needStam();   // how much of your stamina bar you can still fill
function survStam(){const s=sickLv(),c=P.cold||0;return needStam()*(s>.7?.75:1)*(c>.8?.8:1)*(P.wounds.some(w=>w.k==='ribs')?.75:1)}
// per town hour: parched after 16 hours, starving after 24; then health drains to nothing over another 18 (thirst) / 26 (hunger) hours.
// With the 30-minute day that is about 40 minutes of play without water and an hour without food.
const SURV={thirst:1/16,hunger:1/24,parch:100/(18*HOUR),starve:100/(26*HOUR)};
function tickSurvival(dt){if(!started||P.dead)return;P.hunger=Number.isFinite(P.hunger)?P.hunger:.12;P.thirst=Number.isFinite(P.thirst)?P.thirst:.15;P.cold=Number.isFinite(P.cold)?P.cold:0;P.sick=Number.isFinite(P.sick)?P.sick:0;P.dirty=clamp(Number.isFinite(P.dirty)?P.dirty:0,0,1);
  const h=gameH(dt);P.hunger=clamp(P.hunger+h*SURV.hunger,0,1.25);P.thirst=clamp(P.thirst+h*SURV.thirst,0,1.25);
  const inBld=bIdx[idx(clamp(Math.floor(P.x/TS),0,MW-1),clamp(Math.floor(P.y/TS),0,MH-1))]>=0;const sheltered=!!P.lvl||inOutpost(P)||inBld;tickWounds(dt,sheltered);if(P.dead)return;feverHours(h,sheltered);const ill=sickLv();const outsideNight=!sheltered&&(clock<5.5||clock>=21);P.cold=clamp(P.cold+(outsideNight?h*.16:-h*.3),0,1.25);
  P.sick=clamp(P.sick+(P.dirty>.45?h*.05*(P.dirty-.2):0)+(P.cold>.8?h*.035:0)-(sheltered&&P.dirty<.3?h*.03:0),0,1.2);if(P.dirty>.6&&P.sick<.05)P.sick=.05;
  if(P.hunger>=.75&&!P.warnH){P.warnH=1;msg('Your stomach aches. You should eat something.')}if(P.hunger<.55)P.warnH=0;
  if(P.hunger>=1&&!P.warnH2){P.warnH2=1;msg('You are starving. You will not heal, and your strength is going.')}if(P.hunger<.85)P.warnH2=0;
  if(P.thirst>=.75&&!P.warnT){P.warnT=1;msg('Your throat is dry. Find water.')}if(P.thirst<.55)P.warnT=0;
  if(P.thirst>=1&&!P.warnT2){P.warnT2=1;msg('You are parched. Your vision narrows.')}if(P.thirst<.85)P.warnT2=0;
  if(outsideNight&&P.cold>=.6&&!P.warnC){P.warnC=1;msg('The night wind bites through your coat. Get under a roof.')}if(P.cold<.4)P.warnC=0;
  if(P.sick>=.65&&!P.fev&&!P.warnS){P.warnS=1;msg('A fever is building. Clean your wounds, eat, and rest under a roof.')}if(P.sick<.4)P.warnS=0;
  if(P.dirty>=.75&&!P.warnD){P.warnD=1;msg('You are filthy with blood and road grime. A bandage will clean the worst of it.')}if(P.dirty<.45)P.warnD=0;
  // past the edge, hunger and thirst kill: about a day more without water (two in all), a day and a half more without food (three in all)
  let drain=0;if(P.hunger>=1)drain+=SURV.starve;if(P.thirst>=1)drain+=SURV.parch;drain+=sickDrain(ill);if(P.cold>=.9)drain+=.4;
  if(drain>0){P.hp=Math.max(0,P.hp-drain*dt);if(P.hp<=0&&!P.dead){msg('Your body gives out.');die()}}
  else if(P.hunger<.55&&P.thirst<.65&&ill<.35&&P.hp<hpCap()&&P.hp>0&&!P.wounds.some(bleeding)&&!CHEAT.god)P.hp=Math.min(hpCap(),P.hp+dt*.1)}
// what each kind of food does: hunger, thirst, health, and what it sounds like
const EATS={food:[.55,0,4,'can','You eat.'],pork:[.7,-.1,6,'cloth','You chew through a slab of salt pork. You could use a drink.'],bread:[.4,0,3,'cloth','You eat the bread down to the crust.'],veg:[.25,.1,2,'cloth','You eat what there is, raw and cold.']};
// a smoke: for a while your wind comes back faster and sprinting wears you down slower; it costs a little health (never below 10)
const SMOKE={cigs:{t:180,regen:.2,drain:.1,hp:3,line:'You light a cigarette. Your chest loosens.'},cigar:{t:420,regen:.35,drain:.2,hp:5,line:'You light the cigar and take your time with it.'}};
const smokeOn=()=>P.smokeT>now&&SMOKE[P.smokeK]?SMOKE[P.smokeK]:null;
// use one of something right now, wherever it came from. True if it was worth using
function useNow(k){if(P.dead)return false;
  if(EATS[k]){if((P.hunger||0)<.08){msg('You are not hungry.');return false}const [h,t,hp,snd,line]=EATS[k];P.hunger=Math.max(0,P.hunger-h);P.thirst=clamp((P.thirst||0)-t,0,1.25);P.hp=Math.max(P.hp,Math.min(hpCap(),P.hp+hp));msg(line);sfx(snd);return true}
  if(SMOKE[k]){const sm=SMOKE[k];if(P.smokeT>now&&P.smokeK===k&&P.smokeT-now>sm.t*.5){msg('You have barely put the last one out.');return false}P.smokeT=now+sm.t;P.smokeK=k;if(P.hp>10)P.hp=Math.max(10,P.hp-sm.hp);msg(sm.line);sfx('crackle',.5);return true}
  if(k==='water'){if((P.thirst||0)<.08){msg('You are not thirsty.');return false}P.thirst=Math.max(0,P.thirst-.55);msg('You drink.');sfx('glug');return true}
  if(k==='fever')return takePowder();
  if(k==='bandages'){if(!needBandage())return false;sfx('rip');applyBandage();return true}return false}
const USABLE=k=>!!EATS[k]||k==='water'||k==='fever'||k==='bandages';
function usePack(k){if(P.action)return;if(P[k]<=0){msg(k==='water'?'No water.':k==='fever'?'No fever powder.':'No food.');return}if(useNow(k)){invRemove(k,1);invDirty=1;renderInv()}}
function eatFood(k){if(!EATS[k])k=['veg','bread','food','pork'].find(k=>P[k]>0)||'food';usePack(k)}
function drinkWater(){usePack('water')}
// a well lets you drink your fill, and gives up four canteens a day
const WELL_DAY=4;
function fillWater(o){const k=o?`${o.x|0},${o.y|0}`:'?',w=P.wells=P.wells||{},u=w[k]&&w[k][0]===day?w[k][1]:0,drank=(P.thirst||0)>.08;P.thirst=0;const want=Math.max(0,4-P.water),got=Math.min(want,WELL_DAY-u);
  if(got>0){const before=P.water;invAdd('water',got);const n=P.water-before;if(n>0)w[k]=[day,u+n];msg(n>0?`${drank?'You drink your fill and draw':'You draw'} ${n} canteen${n>1?'s':''} of clean water.`:'You drink your fill. There is no room in your pack for more.')}
  else msg(want?'You drink your fill. The well is drawn down for today.':drank?'You drink your fill.':'Your canteens are full.');sfx('glug');invDirty=1;renderInv()}
// lying down: how long for is up to you
function askSleep(fee,label,place){if(Z.some(z=>z.state==='chase')){msg('Can\'t sleep while something is hunting you.');return}
  const m=clock>=6?30-clock:6-clock,h=x=>`${Math.max(1,Math.round(x))} hour${Math.round(x)>1?'s':''}`,no=P.cash+BANK_BAL<fee,B=[];
  if(m>3)B.push(['Rest for two hours',()=>restHours(2,fee,place),no]);if(clock>=6&&clock<16)B.push([`Sleep until evening, ${h(19-clock)}`,()=>restHours(19-clock,fee,place),no]);
  B.push([`Sleep until six in the morning, ${h(m)}`,()=>sleepUntilMorning(fee,label,place),no],['Not now']);
  popup(place||'Your bed',`It is ${fmtClock(clock)}.${fee?` The bed is $${fee}. You have $${P.cash}${BANK_BAL?` and $${Math.round(BANK_BAL)} in the bank`:''}.`:''}`,B)}
function restHours(hrs,fee,place){if(fee>0&&!payFee(fee)){msg(`You need $${fee} for a bed.`);return}
  clock+=hrs;if(clock>=24){clock-=24;day++;advanceBanditDays();checkTax();updPropertyDay()}npcSnap();updDuties(999);P.cold=0;const burn=feverSleep(hrs);sleepWounds(hrs);if(burn)P.hp=Math.max(12,P.hp-burn);P.lampOn=false;
  P.hunger=Math.max(P.hunger||0,Math.min(.95,(P.hunger||0)+hrs*SURV.hunger*.7));P.thirst=Math.max(P.thirst||0,Math.min(.95,(P.thirst||0)+hrs*SURV.thirst*.7));dayFade=2;countySleep(Math.max(1,Math.round(hrs)));jot(place?`Rested at ${place}.`:'Rested a while.');saveGame()}
function sleepUntilMorning(fee,label,place){if(Z.some(z=>z.state==='chase')){msg('Can\'t sleep while something is hunting you.');return}
  if(fee>0&&!payFee(fee)){msg(`You need $${fee} for a bed.`);return}
  let hrs=0;if(clock>=6){hrs=24-clock+6;day++;advanceBanditDays();checkTax();updPropertyDay()}else hrs=6-clock;
  clock=6;npcSnap();updDuties(999);P.grime=.08;P.band=0;P.vinj=0;P.dirty=.05;P.cold=0;P.sick=Math.max(0,(P.sick||0)-.3);const burn=feverSleep(hrs);sleepWounds(hrs);if(burn)P.hp=Math.max(12,P.hp-burn);P.lampOn=false;clearPlayerSprites();
  P.hunger=Math.max(P.hunger||0,Math.min(.95,(P.hunger||0)+hrs*SURV.hunger*.7));P.thirst=Math.max(P.thirst||0,Math.min(.95,(P.thirst||0)+hrs*SURV.thirst*.7));P.warnH=0;P.warnT=0;P.warnC=0;P.warnS=0;
  dayFade=2;
  jot(place?`Slept at ${place}.`:'Slept in Warwick.');P.slept=place&&{x:P.x,y:P.y,name:place};countySleep(hrs);if(fee>0)msg(`You paid $${fee} for the bed.`);saveGame()}

