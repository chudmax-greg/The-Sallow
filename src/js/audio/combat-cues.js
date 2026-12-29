// ---------- what a fight sounds like. One sound, one meaning ----------
//   boot down and a breath in through the teeth   a blow is coming: step off, or shove
//   the same, slower and deeper                   a heavy one
//   a rattle in the throat, climbing              it is going to grab you
//   running boots                                 one has stopped waiting and is coming in
//   a dragged foot                                one is going round you
// All of it is made by tools/sound/combat_cues.py out of noise and filters. Nothing is sampled or downloaded.
const CUE_CFG={swing:.85,heavy:.95,grab:1.1,blow:.6,rush:.62,drag:.95,range:520};
const CUE_N={swing:3,grab:3,blow:3,rush:3,heavy:2},CUE_LAST={};let cueReady=-99;
// have them loaded before the first one is needed: a warning that turns up late is no warning
function cueLoad(){if(!AC||now-cueReady<20&&now>=cueReady)return;cueReady=now;for(const k in CUE_N)for(let i=0;i<CUE_N[k];i++)sndBuf('cue_'+k+'_'+'abc'[i]);sndBuf('drag')}
// each of them has its own voice, and keeps it
const cuePitch=z=>.9+((z.id*7919)%100)/100*.24;
function cue(k,z,o={}){let i=Math.random()*CUE_N[k]|0;if(i===CUE_LAST[k])i=(i+1)%CUE_N[k];CUE_LAST[k]=i;return shot('cue_'+k+'_'+'abc'[i],{x:z.x,y:z.y,v:CUE_CFG[k]*(o.v||1),rate:cuePitch(z)*(o.rate||1),range:CUE_CFG.range,near:1})}
function cueWindup(z,kind){z.heardT=now;const quick=z.atk0&&z.atk0<.45?1.35:1;if(kind==='grab')cue('grab',z,{rate:quick});else if(kind==='heavy')cue('heavy',z);else cue('swing',z,{rate:quick})}
// its feet, once every stride. true: that was its footstep, no other is needed
function cueStep(z){if(z.state!=='chase'||z.crawler)return false;const w=z._sw;
  if((z.pkGo||0)>now||(z.pkBurst||0)>now||z.kind==='runner'&&(z.moving||w>0)){if(w<34)return true;z._sw=0;cue('rush',z);return true}
  if(z.pkRole==='wide'||z.pkRole==='cut'){if(now-(z._dragT||-9)>1.1&&w>24&&SHOTS.filter(s=>s.k==='drag').length<3){z._dragT=now;z._sw=0;shot('drag',{at:DRAGS[z.id%DRAGS.length],len:1.72,rate:1.5*(.94+.12*Math.random()),v:CUE_CFG.drag,x:z.x,y:z.y,range:CUE_CFG.range,near:1})}return true}
  return false}
