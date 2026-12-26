// Run the same rules used by offline and realm characters. Use fixed rolls to
// distinguish a successful hit, a dodge and a miss without relying on timing.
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
  load({...fresh(),materialVersion:1,pondVersion:1,roostVersion:1,curve:2,balanceVersion:1,stamp:start,look:{buddy:i},task,mode:'running',rng:21,rewardRng:32,energy:day,bag:{},guild:{tier:1,items:{}}});
 }
 function phase(stage,miss=false){
  const rolls=[miss?1:0,.999,.01];rollBattle=()=>rolls.shift();
  S.battle??=nextDuel(current());S.battle.stage=stage;
  return exchange(current(),S.battle,start,true)
 }
 reset(0,huntLevels[25]);phase(1);assert.equal(S.battle.burn,3);load(S);
 const hp=S.battle.hp;
 for(let i=0;i<3;i++)phase(1,true);
 assert.equal(S.battle.hp,hp-3);assert.equal(S.tracking.tasks[S.task].burn,3);
 assert.equal(S.tracking.tasks[S.task].hits,1);assert.equal(S.idlemon[0].xp,4*current().unitXP);
 phase(1,true);assert.equal(S.battle.hp,hp-3);
 reset(1);phase(1);phase(3,true);load(S);assert(S.idlemon[1].ward);phase(3);
 assert(!S.idlemon[1].ward);assert.equal(S.hp,10);phase(3);assert(S.hp<10);
 reset(2);S.hp=4;phase(1);assert.equal(S.hp,6);phase(1);assert.equal(S.hp,6);
 reset(2);S.hp=9;S.idlemon[2].xp=buddyBase(50);phase(1);assert.equal(S.hp,10);
 reset(3);phase(1);assert.equal(S.battle.stage,0);phase(0);phase(1);assert.equal(S.battle.stage,2);
 reset(0);S.look.classic=1;phase(1);assert(!S.battle.burn);assert.equal(S.idlemon[0].xp,0);
 console.log('PASS burn, absorb, healing, delayed counter, cooldown, classic');
 for(const [i,task] of ['bar','netShrimp','herb','mine'].entries()){
  reset(i,task);const t=current();assert(buddyWork(t));assert(!buddyWork(jobs.wood));
  for(const [key,n] of Object.entries(t.needs))S.bag[key]=10*n;
  const report=startReport(360000);
  for(let n=0;n<9;n++)finishTask(t,start,true);
  load(S);assert.equal(inPack(t.out),9);assert.equal(S.idlemon[i].meter[task],90);
  finishTask(t,start,true);assert.equal(inPack(t.out),11);assert.equal(S.tracking.tasks[task].cycles,10);
  for(const key of Object.keys(t.needs))assert.equal(S.bag[key],0);
  assert.equal(S.xp,10*t.xp);assert.equal(S.idlemon[i].xp,S.xp);
  const before=S.xp;S.look.buddy=(i+1)%4;trainBuddy(166,start);
  assert.equal(buddyLevel(S.look.buddy),2);assert.equal(S.xp,before);assert.equal(S.idlemon[i].xp,before);
  endReport(report,[]);load(S);
  const r=S.journal.reports[0];assert.equal(r.buddyXP[buddyNames[i]],before);assert.equal(r.buddyItems,1);
  assert.equal(r.levels[buddyNames[S.look.buddy]],2);
  trainBuddy(base(99),start);assert.equal(buddyLevel(S.look.buddy),99)
 }
 // Every family evolves at its own XP boundary. Special damage is included
 // once and cannot inflate XP when the foe has only one HP left.
 const moves=new Set();
 for(let i=0;i<4;i++)for(const d of [1,2,3]){
  reset(i,huntLevels[25]);
  const xp=buddyBase(25*d);S.idlemon[i].xp=xp-1;
  assert.equal(buddyStage(i),d-1);
  trainBuddy(1,start);load(S);
  assert.equal(buddyStage(i),d);assert.equal(buddyName(i),buddyForms[i][d]);
  moves.add(buddyMove(i));
  const foe=nextDuel(current());S.battle=foe;
  const health=foe.hp;phase(1);
  assert.equal(health-foe.hp,1+d);
  assert.equal(S.idlemon[i].xp,xp+(1+d)*current().unitXP);
  assert.equal(S.tracking.tasks[S.task].damage,1+d);
  assert.equal(S.idlemon[i].charge,buddyInterval(d*25)-1);
  const before=S.xp;
  S.battle.hp=1;S.idlemon[i].charge=0;phase(1);
  assert.equal(S.xp-before,current().unitXP);
  reset(i,'mine');S.idlemon[i].xp=xp-1;const snapshot=structuredClone(S);
  const then=start+180000;advance(then,true);const saved=structuredClone(S);
  assert.equal(buddyStage(i),d);
  load(snapshot);for(let n=1;n<=6;n++)advance(start+30000*n,true);
  assert.deepEqual(S.idlemon,saved.idlemon)
 }
 assert.equal(moves.size,12);
 console.log('PASS 12 evolution thresholds, charged attacks, overkill limits, offline and live XP');
 reset(3,'mine');const initial=structuredClone(S);
 const end=start+3700000;
 advance(end,true);const offline=structuredClone(S);assert(offline.tracking.tasks.mine.buddyItems>0);
 load(initial);
 for(let now=start+2003;now<end;now+=2003){advance(now,true);if(now%13===0)load(S)}
 advance(end,true);
 for(const key of ['idlemon','pack','bag','xp','energy','tracking'])assert.deepEqual(S[key],offline[key],key);
 console.log('PASS four gathering perks, supplies, per-buddy leveling, offline reports and replay through deposits')
}
