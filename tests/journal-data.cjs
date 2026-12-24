// Inventory identity, old saves, report retention and repeat-safe claims.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync('iso/'+id+'.js','utf8');
const game='model rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment'.split(' ').map(read).join('\n');
new Function('assert','world','localStorage','matchMedia',game+'\n('+test.toString()+')()')(assert,{health(){}},{getItem:()=>null},()=>({matches:false}));
function test(){
 const start=1000000;
 function load(s){
  S=structuredClone(s);restoreGear(S);loadProgress(S);loadTools(S);lifeInit(S);loadIdle(S);loadQueue(S)
 }
 load({...fresh(),curve:2,materialVersion:1,pondVersion:1,roostVersion:1,task:'wood',mode:'running',stamp:start,rng:7912,rewardRng:171,energy:day});
 assert.equal(itemKeys.length,507);assert.equal(Object.keys(quests).length,123);
 assert.equal(Object.keys(S.journal.items).length,0);
 for(const key of itemKeys){assert(bookName(key));assert(catalogue[key].sources.length)}
 assert.equal(itemKeys.filter(k=>catalogue[k].section==='Catches').length,11);
 assert.equal(itemKeys.filter(k=>catalogue[k].section==='Relics').length,198);
 const first=structuredClone(S);
 packItem('goods','ward',2);packItem('gear','ward',1,'guard');
 assert.equal(S.journal.items['gear/ward'],1);assert.equal(S.journal.items['goods/ward'],2);
 load(S);depositPack(start);
 assert.equal(S.journal.items['gear/ward'],1);assert.equal(S.journal.items['goods/ward'],2);
 const old={...first,tracking:{earned:0,tasks:{mine:{cycles:13,xp:195},pack:{cycles:1,kills:5,drops:{'signature/fang_pack':1}}}},
  wins:1,bag:{copperOre:10},pack:{slots:[{key:'copperOre',kind:'goods',n:3}]}};
 delete old.journal;load(old);
 assert.equal(S.journal.items['goods/copperOre'],13);assert.equal(S.journal.items['gear/fang_pack'],1);
 const previous=structuredClone(S.journal);load(S);assert.deepEqual(S.journal,previous);
 assert(collectAwards()>0);const paid=[S.gold,S.shards];load(S);assert(!collectAwards());assert.deepEqual([S.gold,S.shards],paid);
 load(first);
 for(let i=1;i<=7;i++){
  tripReport=startReport(i*60000);
  advance(S.stamp+i*60000,true);endReport(tripReport,checkJournal());tripReport=null;
  const r=S.journal.reports[0];assert.equal(r.work,i*60000);assert.equal(r.xp,12*r.cycles);
  assert.equal(r.first.length,i===1?1:0);assert.equal(S.journal.reports.length,min(i,5));
  const j=structuredClone(S.journal);load(S);assert.deepEqual(S.journal,j)
 }
 assert.equal(S.journal.reports[4].away,180000);
 load({...first,task:'food',bag:{fish:4,draftCooking:1},autoBrew:{Cooking:'draftCooking'}});
 tripReport=startReport(180000);advance(start+180000,true);endReport(tripReport,checkJournal());tripReport=null;
 const r=S.journal.reports[0];assert.equal(r.used.draftCooking,1);assert.equal(r.used.fish,4);
 assert.equal(r.gains['goods/oil'],4);assert.equal(r.gains['goods/food'],4);assert.equal(r.cycles,4);
 load({...first,task:'rest',energy:0});
 tripReport=startReport(3600000);advance(start+3600000,true);endReport(tripReport,checkJournal());tripReport=null;
 assert.equal(S.journal.reports[0].watch,3600000);assert.equal(S.journal.reports[0].energy,day);
 console.log('PASS collection keys, 123 achievements, migration, no repeat payouts, rolling history, ingredient use, byproducts and camp')
}
