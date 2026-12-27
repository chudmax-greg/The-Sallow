// ---------- player actions ----------
function toggleLamp(){if(P.dead||P.action)return;
  if(P.lampOn){P.lampOn=false;sfx('lamp_off');clearPlayerSprites();return}
  if(P.fuel<=0){if(P.oil>0)fillLamp();else msg('The lantern is dry. Find lamp oil.');return}
  P.lampOn=true;sfx('lamp_on');clearPlayerSprites()}
function fillLamp(){if(P.oil<=0){msg('No lamp oil.');return}if(P.fuel>=99){msg('The lantern is full.');return}if(P.atk||P.dodge||P.blocking||P.grabs.length||P.action)return;
  sfx('glug');startAction('fill',1.4,'Filling the lantern',()=>{P.oil--;P.fuel=Math.min(100,P.fuel+40);P.lampOn=true;clearPlayerSprites();sfx('loot');msg(`Lantern filled. ${Math.round(P.fuel)}%.`)})}
// crouch: half speed, no footsteps, a quieter swing, and the dead have to be close to pick you out (unless the lantern gives you away)
function toggleCrouch(){if(P.dead)return;P.crouch=!P.crouch;if(P.crouch&&P.lampOn&&daylight()<.5&&now-(P.crouchMsgT||-99)>60){P.crouchMsgT=now;msg('Crouching does little with the lantern lit.')}}
// Space: a quick hop (backward, or the way you're moving) that zombies can't hit for a moment
function tryDodge(){if(P.downT>now){if(P.st>=KD_CFG.getUpCost){P.st-=KD_CFG.getUpCost;P.downT=now;P.iframe=.35;P.kdImm=now+KD_CFG.immune;sfx('cloth',.6)}return}if(P.grabs.length){if(now-(P.grabMsgT||-9)>1.5){P.grabMsgT=now;floatAt(P.x,P.y-84,`SHOVE FREE (${kn('shove')})`,'#e0442c')}return}if(P.dead||P.dodge||P.action||P.atk||(P.shoveT>0)||P.tired||P.st<STAM_CFG.dodgeMin||(DICE&&DICE.phase!=='show')||(P.dodgeCd||0)>now||P.stumble>now||P.stag>now)return;P.blocking=false;cancelCharge();fatigue(2);
  const mx=(K.KeyD?1:0)-(K.KeyA?1:0),my=(K.KeyS?1:0)-(K.KeyW?1:0),a=mx||my?Math.atan2(my,mx):P.aim+Math.PI;
  P.crouch=false;P.st=Math.max(0,P.st-STAM_CFG.dodgeCost);P.stDelay=STAM_CFG.dodgeRecoverDelay;P.dodge={t:0,dur:.2,vx:Math.cos(a)*330,vy:Math.sin(a)*330};P.iframe=.24;P.dodgeCd=now+.45;if(NF.on){const S=NF_CFG.step;P.st=Math.min(P.stMax,P.st+STAM_CFG.dodgeCost-S.cost);P.dodge={t:0,dur:S.dur,vx:Math.cos(a)*S.speed,vy:Math.sin(a)*S.speed};P.iframe=S.iframe;P.dodgeCd=now+S.cd;NF.settle=now+S.dur+S.settle}   /* one step, then your weight has to come down */sfx('whoosh');sfx(surfOf(P.x,P.y),.5);
  for(let i=0;i<6;i++)parts.push({x:P.x+R(-6,6),y:P.y,vx:-Math.cos(a)*R(20,60)+R(-20,20),vy:-Math.sin(a)*R(20,60)+R(-20,20),l:.3,c:'#6a5e4c'});refreshCombatState()}
// F: shove everything in front of you back a step; it breaks a zombie's swing
function tryShove(){if(P.dead||P.dodge||P.action||P.atk||(P.st<STAM_CFG.shoveMin&&!P.grabs.length)||(P.shoveCd||0)>now||(DICE&&DICE.phase!=='show')||(P.stumble>now&&!P.grabs.length)||(P.stag>now&&!P.grabs.length))return;P.blocking=false;cancelCharge();fatigue(2);P.shoveT=COMBAT_CFG.shoveTime;
  if(P.grabs.length&&P.st<STAM_CFG.shoveMin){P.st=0;P.stDelay=STAM_CFG.struggleRecoverDelay;P.shoveCd=now+STAM_CFG.struggleCooldown;if(Math.random()>STAM_CFG.struggleChance){floatAt(P.x,P.y-84,'STRUGGLE','#d8b85a');sfx('swing',.5);refreshCombatState();return}}
  else if(P.grabs.length&&Math.random()>clamp(.4+P.st/250-.22*(P.grabs.length-1),.15,.85)){P.st=Math.max(0,P.st-STAM_CFG.shoveCost);P.stDelay=STAM_CFG.shoveRecoverDelay;P.shoveCd=now+STAM_CFG.struggleCooldown;floatAt(P.x,P.y-84,'STRUGGLE','#d8b85a');sfx('swing',.5);refreshCombatState();return}
  for(const z of P.grabs.slice(0,1)){releaseGrab(z);const a=Math.atan2(z.y-P.y,z.x-P.x);z.kx=Math.cos(a)*200;z.ky=Math.sin(a)*200;z.stun=.7;fl2(z,'BROKE FREE','#e6c870')}
  P.st=Math.max(0,P.st-STAM_CFG.shoveCost);P.stDelay=STAM_CFG.shoveRecoverDelay;P.shoveCd=now+STAM_CFG.shoveCooldown;P.swing=.16;P.cd=Math.max(P.cd,.25);sfx('shove');let n=0;
  for(const z of Z){const d=dist(P,z);if(d>50+z.r)continue;const a=Math.atan2(z.y-P.y,z.x-P.x);if(Math.abs(angDiff(a,P.aim))>.9)continue;if(!los(P.x,P.y,z.x,z.y))continue;if(nfShove(z,a)){n++;continue}
    const k=z.crawler?.4:1;z.kx=Math.cos(a)*230*k;z.ky=Math.sin(a)*230*k;const broke=z.atk>0||!!z.lunge;z.atk=0;z.lunge=null;z.atkK=null;z.atkD=null;z.atkTarget=null;z.recT=0;z.atkCd=Math.max(z.atkCd||0,.5);z.stun=Math.max(z.stun||0,.6);z.flashT=now+.06;n++;
    fl2(z,broke?'INTERRUPTED':'SHOVED',broke?'#e6c870':'#d8cfbd');if(W[0].punch&&Z.includes(z)){hitZ(z,14,a,0);if(!Z.includes(z))continue}if(z.state!=='chase'){z.state='chase';z.lastSeen=now;z.lk={x:P.x,y:P.y}}}
  if(n){hitStop=Math.max(hitStop,.035);shake=Math.max(shake,2);sfx('thud',.6)}refreshCombatState()}
function startAction(kind,dur,label,done){if(P.atk||P.dodge||(P.grabs&&P.grabs.length))return false;P.action={kind,t:0,dur,label,done};return true}
const SWING_COST={fists:6,knife:7,bone:7,brick:10,board:12,hatchet:13,hammer:15,machete:12,bat:16,pipe:16,rebar:19,crowbar:14,knuckles:4,razor:6,sledge:28,posthole:22,scythe:22,maul:24,mattock:22,broadaxe:22,chain:18,snare:10,saber:12};
