// Active play time is stored in milliseconds. Travel, pausing, idle time and camp are free.
const minute=60000,day=1440*minute;
function reserveText(ms){
 const sec=Math.ceil(ms/1000);
 return [floor(sec/3600),floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':')
}
const workRank={wood:1,mine:1,herb:1,fish:1,mushroom:1,board:2,bar:2,food:2,lily:2,quarry:2,sap:2,blade:3,pot:3,crystal:3,bonework:3,weave:4,incense:4,cut:5,brew:5};
for(const t of Object.values(jobs)){
 if(t.id==='rest'){Object.assign(t,{skill:'Keep Watch',title:'Keeping watch at camp',sec:3600});continue}
 const foe=bestiary[t.id];
 t.tier=foe?foe[0]:workRank[t.id]||1;
 t.xp=foe?Math.ceil(t.tier/2):[0,1,2,4,6,9][t.tier];
 t.sec=foe?Math.ceil(foe[0]*1.4+raids[t.id].pack.length*5+4):Math.max(30,t.sec*6)+3*(t.tier-1)
}
function loadIdle(v){
 S.idlemon=readBuddies(v.idlemon);
 loadBrews(v);
 const legacy=v.bankVersion!==1;
 S.energy=clamp(round(legacy?(v.energy||0)/(100+5*floor((Math.sqrt(1+8*(v.xp||0)/200)-1)/2))*day:v.energy),0,day);
 S.bankVersion=1;
 S.slot=Object.hasOwn(healing,v.slot)?v.slot:null;
 S.legacyXP=legacy?3*trainingXP():Number.isSafeInteger(v.legacyXP)?max(0,v.legacyXP):0;
 S.rng=Number.isInteger(v.rng)?v.rng>>>0:Math.floor(Math.random()*4294967296);
 S.rewardRng=Number.isInteger(v.rewardRng)?v.rewardRng>>>0:(S.rng^0xa31fe2d7)>>>0;
 S.wild=readWild(v.wild,S.rng);
 loadTracking(v);loadPack(v);loadRelics(v);loadJournal(v);
 const b=v.battle,t=current();
 S.battle=null;
 if(!legacy&&v.curve===2&&raids[t.id]&&b&&b.id===t.id&&Number.isInteger(b.index)&&b.index>=0&&b.index<raids[t.id].pack.length&&Number.isInteger(b.stage)&&b.stage>=0&&b.stage<=3&&Number.isInteger(b.wait)&&b.wait>=0&&b.wait<=5000&&Number.isInteger(b.hp)&&b.hp>0&&b.hp<=foeHP(t,b.index)){
  S.battle={id:t.id,index:b.index,hp:b.hp,stage:b.stage,wait:b.wait};
  if(Number.isInteger(b.burn)&&b.burn>0&&b.burn<=3)S.battle.burn=b.burn
 }
 if(legacy)S.progress=0;
 if(v.balanceVersion!==1&&t.previousSeconds&&t.previousSeconds!==t.sec){
  const old=workDuration(t.previousSeconds,skill(t.id),S.bought.includes(siteKey(t.id)));
  S.progress=round(S.progress*duration(t)/old)
 }
 S.balanceVersion=1;
 // A high-level character can need more than an hour to heal at camp.
 S.progress=clamp(round(S.progress||0),0,t.id==='rest'?99*minute:duration(t)-1)
}
function supplyReady(){return S.slot&&S.bag[S.slot]>0}
function useSupply(id,time,auto=false){
 if(!Object.hasOwn(healing,id)||!(S.bag[id]>0)||S.hp<=0||S.rebirth)return false;
 const hp=min(healing[id]+passive('meal'),maxHealth()-S.hp),en=min(goods[id][3]*minute,day-S.energy);
 if(hp<=0&&en<=0)return false;
 spendItem(id);S.hp+=hp;S.energy+=en;
 record((auto?'Auto-used ':'Used ')+goods[id][0]+' · +'+hp+' HP · +'+reserveText(en),goods[id][1],0,time);
 return true
}
function autoUse(time){
 if(!supplyReady()||S.rebirth||S.hp<=0)return false;
 // Resolve the threshold at the event time. A single small serving may
 // leave HP low, and offline simulation has no intervening render frames.
 const threshold=maxHealth()*eatThreshold()/100;
 let used=false;
 while(supplyReady()&&(S.hp<=threshold||S.energy<=5*minute)){
  if(!useSupply(S.slot,time,true))break;
  used=true
 }
 return used
}
function energyUI(){
 $('watch').disabled=S.task==='rest'&&S.mode==='running'||S.energy>=day&&S.hp>=maxHealth();
 const text=reserveText(S.energy);
 if($('energy').textContent!==text){
  $('energy').textContent=text;$('enbar').style.width=100*S.energy/day+'%';
  $('energy').classList.toggle('red',S.energy<=minute*5)
 }
 const btn=$('quickUse'),id=S.slot,qty=S.bag[id]||0,tag=id+'|'+qty+'|'+eatThreshold();
 if(tag!==btn.dataset.tag){
  btn.dataset.tag=tag;
  btn.innerHTML=(id?art(goods[id][1]):'<span>+</span>')+(id?'<b>'+fmt(qty)+'</b>':'');
  btn.classList.toggle('empty',!qty);
  btn.title=id&&qty?'Use '+goods[id][0]+' · '+foodLabel(id)+'. Auto-use at '+eatThreshold()+'% HP or 5 minutes remaining.':'Slot a supply from Inventory';
  btn.setAttribute('aria-label',btn.title)
 }
}
function updateVitals(){
 world?.health();lifeUI();energyUI()
}
function rollBattle(){
 S.rng=(Math.imul(S.rng,1664525)+1013904223)>>>0;
 return S.rng/4294967296
}
function foeHP(t){return foeStats[t.id].hp}
function nextDuel(t,index=0,wait=320){
 return {id:t.id,index,hp:foeHP(t,index),stage:0,wait}
}
function duelOdds(id){
 const p=combatOdds(id);
 return round(100*p.hit*(1-p.evade))+'% hit · '+round(100*p.enemy*(1-p.dodge))+'% foe hit'
}
function strikeResult(accuracy,dodge){
 return rollBattle()>=accuracy?'Miss':rollBattle()<dodge?'Dodge':''
}
const gapDamage=id=>floor(max(0,levelGap(id))*.65);
// One clock drives both live animation cues and saved encounters.
function exchange(t,b,when,quiet){
 const cue=(type,amount)=>{if(!quiet)world.cue(type,b,amount)};
 const p=combatOdds(t.id,when);
 if(b.stage===0){cue('attack');b.stage=1;b.wait=[510,305,690][S.look.primary];return}
 if(b.stage===1){
  const result=strikeResult(p.hit,p.evade);
  tally(t.id,'attempts');
  if(result==='Dodge')tally(t.id,'evaded');
  const hit=result?0:min(b.hp,1+floor(rollBattle()*playerHit(when))+relicStrike(t,b));
  if(b.burn&&(S.look.classic||S.look.buddy!==0))delete b.burn;
  const {burn,delay,extra=0}=elementalStrike(t,b,hit,cue),dealt=hit+burn+extra;
  if(hit)tally(t.id,'hits');
  if(dealt){
   tally(t.id,'damage',dealt);
   learn(t,dealt*t.unitXP,when)
  }
  b.hp-=dealt;cue('strike',result||hit+extra);
  if(!b.hp){
   tally(t.id,'kills');
   if(b.index+1===raids[t.id].pack.length)return true;
   delete b.burn;Object.assign(b,nextDuel(t,b.index+1,1060))
  }else if(delay){
   // Take one extra turn before the delayed counter.
   b.stage=0;b.wait=570
  }else{b.stage=2;b.wait=450}
  return
 }
 if(b.stage===2){cue('counter');b.stage=3;b.wait=530;return}
 const result=strikeResult(p.enemy,p.dodge);
 tally(t.id,'incoming');
 if(result==='Dodge')tally(t.id,'dodges');
 const f=foeStats[t.id],raw=1+floor(rollBattle()*f.maxHit);
 const guard=!S.look.classic&&S.look.buddy===1&&S.idlemon[1].ward&&!result;
 if(guard){S.idlemon[1].ward=false;tally(t.id,'absorbed');cue('element','Absorbed')}
 const damage=result||guard?0:raw+gapDamage(t.id);
 if(damage){tally(t.id,'wounds');tally(t.id,'lostHP',min(S.hp,damage))}
 S.hp=max(0,S.hp-damage);
 if(!guard)cue('wound',result||damage);
 if(!S.hp){tally(t.id,'deaths');fall(when);return}
 autoUse(when);
 b.stage=0;b.wait=1020-2*(f.level-1)-[510,305,690][S.look.primary]
}
function finishTask(t,time,quiet){
 const raid=raids[t.id];
 tally(t.id,'cycles');
 for(const [k,n] of Object.entries(t.needs))spendItem(k,n);
 if(t.id==='rest'){
  S.energy=day;S.hp=maxHealth();S.mode='idle';S.reason='Watch complete · 24 hours banked';countCycle(t);queueEnd(time);
  record(S.reason,t.img,0,time);return
 }
 if(!quiet&&siteKey(t.id)==='fish')world?.caught?.();
 if(t.tool){learn(t,t.xp,time);packItem('tool',t.id,1,'forge');record('Crafted '+t.skill+' · Bag',t.img,t.xp,time);return}
 if(['blade','board','pot'].includes(siteKey(t.id)))craftedLook(siteKey(t.id),time);
 if(t.side)packItem('goods',t.side);
 packItem('goods',t.out,t.yield||1);if(!raid){buddyGather(t,time);learn(t,t.xp,time)}
 if(raid){
  S.hp=min(maxHealth(),S.hp+4+passive('heal'));S.gold+=wavePay(t.id);S.wins++;rollLoot(t,time,quiet);
  record('Defeated '+raid.name+' · +'+wavePay(t.id)+' gold · +1 '+goods[t.out][0],t.img,0,time)
 }else record((siteKey(t.id)==='food'?'Cooked':category(t)==='craft'?'Crafted':'Gathered')+' '+(t.yield||1)+' '+goods[t.out][0]+(t.side?' + '+goods[t.side][0]:''),goods[t.out][1],t.xp,time);

}
function watchLeft(){
 return max(Math.ceil((day-S.energy)/24),max(0,(maxHealth()-S.hp)*minute-S.progress%minute))
}
function advanceWork(stamp,quiet=false){
 let delta=max(0,stamp-S.stamp);S.stamp=stamp;
 if(S.mode!=='running'||S.rebirth)return 0;
 const t=current(),raid=raids[t.id],camp=t.id==='rest';let count=0,doubles=0;
 const finds=S.tracking.tasks[t.id]?.buddyItems||0;
 if(camp){
  const elapsed=min(delta,watchLeft()),old=floor(S.progress/minute),hp=S.hp;
  if(tripReport)tripReport.watch+=elapsed;
  S.progress+=elapsed;S.energy=min(day,S.energy+elapsed*24);
  S.hp=min(maxHealth(),S.hp+floor(S.progress/minute)-old);
  if(!quiet&&hp!==S.hp)updateVitals();
  if(S.energy===day&&S.hp===maxHealth()){
   S.progress=0;finishTask(t,stamp-delta+elapsed,quiet);return 1
  }
  return 0
 }
 const oldHP=S.hp,slotCount=S.bag[S.slot];
 while(delta>0&&S.mode==='running'){
  let issue=unavailable(t);if(issue){stopFor(issue,stamp-delta);break}
  autoUse(stamp-delta);
  const renewal=sustainBrews(t,stamp-delta);
  const d=duration(t);
  const b=raid?(S.battle??=nextDuel(t)):null;
  const need=b?b.wait:d-S.progress;
  const untilSupply=supplyReady()&&S.energy>5*minute?S.energy-5*minute:Infinity;
  const elapsed=min(delta,need,S.energy,untilSupply,renewal);
  delta-=elapsed;
  if(tripReport)tripReport.work+=elapsed;
  S.energy-=elapsed;trainRelics(elapsed);
  const time=stamp-delta;
  if(b)b.wait-=elapsed;else S.progress+=elapsed;
  if(elapsed===need){
   sustainBrews(t,time);
   const done=!b||exchange(t,b,time,quiet);
   if(S.rebirth)break;
   if(done){
    const repeat=repeatChance(t,time),duel=fieldDuel(t);
    S.progress=0;S.battle=null;finishTask(t,time,quiet);resolveWild(t,time,quiet,duel);count++;
    let reached=countCycle(t);
    if(!reached&&repeat>0&&!unavailable(t)&&rewardRoll()*100<repeat){
     doubles++;tally(t.id,'bonus');
     finishTask(t,time,quiet);count++;record('Double-up · '+t.skill,'Sparkles',0,time);
     reached=countCycle(t)
    }
    if(reached)stopFor('Target reached',time);
    else if(t.tool)stopFor('Crafted '+t.skill+' · In bag',time);
    else if(raid)S.battle=nextDuel(t,0,1350);
    const lessonDeposit=reached&&lead()?.intro&&packCount();
    if(lessonDeposit||packFull(t)||S.mode==='running'&&needsDeposit(t)){
     beginDeposit(time);break
    }
   }else S.progress=round(d*(b.index+1-b.hp/foeHP(t,b.index))/raid.pack.length)
  }
  if(S.mode!=='running')break;
  if(S.energy<=5*minute)autoUse(time);
  issue=unavailable(t);if(issue){stopFor(issue,time);break}
 }
 if(!quiet){
  if(oldHP!==S.hp||slotCount!==S.bag[S.slot]||count)updateVitals();
  if(count){floating(t,count,doubles,(S.tracking.tasks[t.id]?.buddyItems||0)-finds);if(camp||category(t)==='craft')tone(camp?420:670)}
  if(S.reason&&!S.rebirth&&!S.queueOn)toast(S.reason)
 }
 return count
}
