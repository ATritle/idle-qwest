// Scripted rolls, live/offline parity, and an optional reference table.
const fs=require('fs'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync('iso/'+id+'.js','utf8');
const game='model rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment'.split(' ').map(read).join('\n');
const rows=new Function('assert','world','localStorage','matchMedia',game+'\nreturn ('+check.toString()+')()')(assert,{health(){}},{getItem:()=>null},()=>({matches:false}));
if(process.argv.includes('--tables'))fs.writeFileSync('outputs/Relics.csv','\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n');
function check(){
 const start=100000000;
 function load(s){
  S=structuredClone(s);restoreGear(S);loadProgress(S);loadTools(S);lifeInit(S);loadIdle(S);loadQueue(S)
 }
 function reset(task='pack',lv=99){
  load({...fresh(),curve:2,materialVersion:1,pondVersion:1,roostVersion:1,task,mode:'running',stamp:start,rng:41022,rewardRng:1933,energy:day,bag:{}});
  for(const k of disciplines)S.training[k]=base(lv);
  S.hp=maxHealth()
 }
 function wear(code){
  const a=specItem(code);S.worn[a.slot]=a;discoverRelic(code,1,start)
 }
 const table=[['Level','Enemy','Item (mage)','Code','Base bonus','Passive I','Passive II','Passive III','Upgrade trophy','One per N waves','Median waves','90% by wave']];
 assert.equal(Object.keys(relicBook).length,198);
 for(const r of Object.values(relicBook)){
  reset(r.id,r.n);
  const a=specItem(r.code),rank=()=>relicEntry(r.code).rank;
  assert.equal(r.odds,signature[r.id][a.slot?3:2][1]);
  const waves=p=>Math.ceil(Math.log1p(-p)/Math.log1p(-1/r.odds));
  table.push([r.n,raids[r.id].name,gearName(a),r.code,bonusLine(a),relicText(r.code,0),relicText(r.code,1),relicText(r.code,2),goods[r.mat][0],r.odds,waves(.5),waves(.9)]);
  if(!a.slot)for(const style of [0,1,2]){
   S.look.primary=style;S.worn[0]=specItem('smith'+(r.n===99?10:floor(r.n/10))+'x0');
   const before=playerHit();wear(r.code);assert(playerHit()>before,r.code+' style '+style)
  }
  wear(r.code);assert.equal(passive(r.key),r.base);
  S.bag[r.mat]=13;trainRelics(30*minute-1);assert(!upgradeRelic(r.code));trainRelics(1);
  assert(upgradeRelic(r.code));assert.equal(rank(),1);assert.equal(S.bag[r.mat],10);assert(!upgradeRelic(r.code));
  trainRelics(90*minute);S.bag[r.mat]=9;assert(!upgradeRelic(r.code));S.bag[r.mat]=10;
  assert(upgradeRelic(r.code));assert.equal(rank(),2);assert.equal(S.bag[r.mat],0);
  S.relics.socket=r.code;load(S);assert.equal(passive(r.key),r.base+2*r.step);
  S.worn[a.slot]=null;assert.equal(passive(r.key),r.base+2*r.step)
 }
 reset('mine');wear('hide_golem');assert.equal(repeatChance(current()),6);
 wear('hide_hunt99');assert.equal(repeatChance(current()),10);
 const before=structuredClone(S);advance(start+3600000,true);load(S);const after=structuredClone(S);
 assert.equal(relicEntry('hide_golem').ms,3600000-tripLength);
 load(before);for(let i=1000;i<=3600000;i+=1000)advance(start+i,true);
 load(S);assert.deepEqual(S,after);
 S.mode='paused';advance(S.stamp+60000,true);assert.equal(relicEntry('hide_golem').ms,3600000-tripLength);
 reset('rest');wear('fang_pack');S.energy=0;advance(start+20000,true);assert.equal(relicEntry('fang_pack').ms,0);
 reset('pack',1);wear('fang_hunt99');assert.equal(passive('power'),0);trainRelics(500);assert.equal(relicEntry('fang_hunt99').ms,0);
 reset();wear('fang_pack');wear('hide_pack');assert.equal(relicStrike(current(),{hp:2}),1);
 assert.equal(relicStrike(current(),{hp:1}),0);assert.equal(wavePay('pack'),7);
 reset('guard',3);const odds=combatOdds('guard');wear('fang_guard');wear('hide_guard');
 assert(combatOdds('guard').hit>odds.hit&&combatOdds('guard').enemy<odds.enemy);
 reset('pack');wear('hide_hunt15');S.bag.food=1;S.hp=1;useSupply('food',start);assert.equal(S.hp,5);
 reset('pack');S.wins=10;
 S.finds=Array.from({length:150},()=>specItem('bronze'));
 const saved=rewardRoll;rewardRoll=()=>0;rollLoot(current(),start,true);rewardRoll=saved;
 assert.equal(relicEntry('fang_pack').first,1);depositPack(start);load(S);
 assert(!claimRelic('fang_pack'));S.finds.pop();assert(claimRelic('fang_pack'));assert(!claimRelic('fang_pack'));
 delete S.relics;load(S);assert(relicEntry('fang_pack'));assert(relicEntry('hide_pack'));
 console.log('PASS 198 relics, 297 weapon comparisons, mastery, overflow, migration, passive effects and offline replay');
 return table
}
