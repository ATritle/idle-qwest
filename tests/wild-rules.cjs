// Replay an identical expedition in chunks and in a single offline tick.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync('iso/'+k+'.js','utf8');
const game='model rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment'.split(' ').map(read).join('\n')+'\n'+read('community').split('function projectRow')[0];
new Function('assert','localStorage','matchMedia','world',game+'\n('+audit.toString()+')()')(assert,{getItem:()=>null},()=>({matches:false}),{cue(){},health(){}});
function audit(){
 const start=1100000000;
 function load(data){
  S=structuredClone(data);restoreGear(S);loadProgress(S);loadTools(S);lifeInit(S);loadIdle(S);loadQueue(S)
 }
 function reset(i,task='guard'){
  load({...fresh(),materialVersion:1,pondVersion:1,roostVersion:1,curve:2,balanceVersion:1,stamp:start,look:{buddy:i,chosen:1},task,mode:'running',rng:21,rewardRng:32,energy:day,bag:{},guild:{tier:1,items:{}}});
 }
 reset(3,'mine');
 assert.equal(wildKeys.length,16);
 for(const k of wildKeys){
  const [hunt,job,,loot]=wildDex[k];
  assert(goods[loot]);assert.equal(wildSpecies(jobs[hunt]),k);
  if(job)assert.equal(wildSpecies(jobs[job]),k);
  assert.equal(chooseWild(k),false)
 }
 const snapshot=structuredClone(S),end=start+3*3600000;
 const r=startReport(end-start);tripReport=r;
 advance(end,true);endReport(r,[]);tripReport=null;
 const away=structuredClone(S);
 assert(away.pack.deposits>0);assert(away.wild.book.scorpion.drops>0);
 assert.equal(r.catches.scorpion,1);assert.equal(r.encounters,S.wild.book.scorpion.wins+S.wild.book.scorpion.escaped);
 assert.equal(r.fieldXP.scorpion,S.wild.book.scorpion.xp);
 load(S);assert.deepEqual(S.journal.reports[0].catches,r.catches);
 load(snapshot);
 for(let t=start+7919;t<end;t+=7919){advance(t,true);if(t%13===0)load(S)}
 advance(end,true);
 for(const key of ['wild','pack','bag','xp','energy','tracking'])assert.deepEqual(S[key],away[key],key);
 console.log('PASS three hours through deposits, reconnects and report',r.encounters,'encounters');
 reset(0,'mine');
 let rolls=0;wildRoll=()=>{rolls++;return .999};
  S.fields.Mining=base(10);const savedRoll=rewardRoll;rewardRoll=()=>0;
 advance(start+duration(current()),true);
 assert.equal(S.tracking.tasks.mine.cycles,2);assert.equal(S.wild.book.scorpion.work,1);
 assert.equal(S.wild.book.scorpion.wins,1);assert.equal(rolls,2);
 assert.equal(activeWild(),'scorpion');
 assert.equal(elementalStrike(jobs.guard,{hp:10},1,()=>{}).extra,1);
 S.wild.book.scorpion.charge=0;
 assert.equal(elementalStrike(jobs.guard,{hp:1},1,()=>{}).extra,undefined);
 assert.equal(chooseWild('hydra'),false);
 for(const k of wildKeys){
  if(k==='scorpion')continue;
  const hunt=jobs[wildDex[k][0]];
  for(let i=1;i<=wildLimit(k);i++){
   resolveWild(hunt,start,true);
   assert.equal(S.wild.book[k].caught,i===wildLimit(k));
  }
  assert(chooseWild(k));assert.equal(activeWild(),k);
  assert.equal(S.wild.book[k].drops,0)
 }
 S.wild.book.scorpion.wins=2;S.wild.book.scorpion.work=0;
 assert.equal(fieldDuel(current()).left[4],3);
 chooseWild('scorpion');assert.equal(fieldDuel(current()).left[4],0);
 chooseWild('lantern');S.wild.book.lantern.xp=buddyBase(75);assert.equal(fieldDuel(current()).left[4],0);
 S.look.classic=1;assert.equal(activeWild(),'');assert.equal(fieldDuel(current()),undefined);
 console.log('PASS all families, catch limits, single award on doubles, partner damage and fierce encounters');
 rewardRoll=savedRoll;reset(0,'wisp');S.battle=nextDuel(current());S.battle.stage=1;S.battle.hp=1;
 rollBattle=()=>.5;
 strikeResult=()=>null;
 advance(start+S.battle.wait,true);
 assert.equal(S.wins,1);assert.equal(activeWild(),'lantern');
 console.log('PASS capture from a real hunt victory');
 const act=(op,k,t=start)=>sanctuaryAction('den-'+op,k,t);
 for(const k of ['imp','wolf','crab','stag'])Object.assign(S.wild.book[k],{caught:true,wins:1});
 S.bag.fish=14;S.mode='idle';
 assert(!act('send','lantern|herb|max'));assert(!act('send','imp|mine|max'));
 assert(!act('send','imp|food|999'));assert(!act('send','crab|fish_70|max'));
 assert(act('send','imp|food|10'));assert.equal(S.bag.fish,4);
 assert(!act('send','imp|food|1'));assert(!chooseWild('imp'));
 assert(act('send','wolf|wood|max'));assert(act('send','crab|fish|max'));
 assert(!act('send','stag|board|max'));
 const stock=structuredClone(S),now=start+2*78000,energy=S.energy;
 settleDen(now);load(S);settleDen(now);
 assert.equal(S.sanctuary[0].done,2);assert.equal(S.energy,energy);
 assert(act('collect','imp',now));assert(!act('collect','imp',now));assert.equal(S.bag.food,2);
 assert(act('recall','imp',now));assert.equal(S.bag.fish,12);assert.equal(S.bag.food,2);
 assert(chooseWild('imp'));
 load(stock);const report=startReport(2*day);settleDen(start+2*day);endReport(report,[]);
 assert(report.den>0);assert.equal(report.den,denReady());
 assert(S.sanctuary.every(w=>w.done===w.total&&w.ms*w.total<=day));
 assert(act('collect','wolf',start+2*day));assert(!act('collect','wolf',start+2*day));
 assert.equal(S.bag.log,floor(day/66000));
 console.log('PASS sanctuary recipes, recalls, collection, XP, offline cap and reports')
}
