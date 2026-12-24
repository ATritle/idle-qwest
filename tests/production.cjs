// node tests/production.cjs [--tables] from project root. No personal saves.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=id=>fs.readFileSync('iso/'+id+'.js','utf8');
const game='model rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment'.split(' ').map(read).join('\n');
const write=rows=>{
 if(!process.argv.includes('--tables'))return;
 fs.writeFileSync('outputs/Production.csv','\ufeff'+rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n')
};
new Function('assert','write','world','localStorage','matchMedia',game+'\n('+check.toString()+')()')(assert,write,{health(){}},{getItem:()=>null},()=>({matches:false}));
function check(){
 const start=1e8;
 function reset(id,values={}){
  S={...fresh(),stamp:start,materialVersion:1,roostVersion:1,pondVersion:1,task:id,mode:'running',energy:day,rng:193,rewardRng:7912,...values};
  restoreGear(S);loadProgress(S);loadTools(S);lifeInit(S);loadIdle(S);loadQueue(S)
 }
 const rows=[['Skill','Level','ID','Output','Cycles','Upstream seconds','Final seconds','Skill XP including intermediates','Skill XP/hour including prep','Total XP/hour all skills','Separate hunt or salvage inputs','Work steps in order']];
 const names=o=>Object.entries(o).map(([k,n])=>n+' '+(goods[k]?.[0]||k)).join(' + ');
 const rates={};
 function audit(code,recipe,n,t=null,shards=0){
  const qty=t&&!t.tool?100:1,field=t?fields[code]:'Smithing',at=()=>n;
  const cost=Object.fromEntries(Object.entries(recipe).map(([k,v])=>[k,v*qty]));
  const {steps,manual}=productionPlan(cost,at);
  const stock={...manual};
  function take(inputs,count){
   for(const [key,num] of Object.entries(inputs)){
    assert((stock[key]||0)>=num*count,code+' missing '+key);stock[key]-=num*count
   }
  }
  for(const [id,count] of steps){
   const j=jobs[id];assert(Number.isInteger(count)&&count>0);take(j.needs,count);
   stock[j.out]=(stock[j.out]||0)+count*(j.yield||1);
   if(j.side)stock[j.side]=(stock[j.side]||0)+count
  }
  take(cost,1);
  if(shards)manual.shards=shards;
  const pre=routeWork(steps,at);
  if(t)steps.push([code,qty]);
  const {xp,ms}=routeWork(steps,at),earned=xp[field]||0;
  const rate=round(earned*3600000/ms);
  assert(ms>0&&Number.isFinite(rate),code);
  if(t){
   assert(t.sec%2===0&&t.sec>=10);
   assert(t.xp>0||code==='waterVial');
   assert(t.xp*3600000/workDuration(t.sec,n,false)<=workRate(n)*2.31+100,code);
   rates[code]=rate
  }
  rows.push([field,n,code,t?goods[t.out][0]:relicsById[code][0],qty,round(pre.ms/1000),round((ms-pre.ms)/1000),earned,rate,
   round(Object.values(xp).reduce((s,x)=>s+x,0)*3600000/ms),names(manual),steps.map(([id,c])=>c+' '+id).join(' > ')])
 }
 const ids=fieldIDs.flatMap(workChoices);
 for(const id of ids)audit(id,jobs[id].needs,jobs[id].required,jobs[id]);
 for(const [code,plan] of Object.entries({...craftBook,...trophyPlans}))audit(code,plan.recipe,forgeLevel(plan.tier),null,plan.shards);
 for(const id of ['wood','mine','netShrimp','frogPool','mushroom','herb','bar','board','cookshrimp','draftDefense','crystal']){
  assert(rates[id]>1500&&rates[id]<2400,id+' '+rates[id]);
  if(!Object.keys(jobs[id].needs).length){
   reset(id);advance(start+3600000,true);assert.equal(fieldRank(current()),3,id)
  }
 }
 for(const n of [30,60,90]){
  const high=Object.entries(rates).filter(([id])=>fields[id]==='Alchemy'&&jobs[id].required<=n&&jobs[id].required>=n-10).map(([,x])=>x);
  assert(max(...high)/min(...high)<1.8,'Alchemy '+n)
 }
 assert.equal(workAttempts(3,1),2);assert.equal(workAttempts(2,.5),1.5);
 assert.deepEqual(productionPlan({starBar:1},()=>99).steps,[['starVein',2],['progriteVein',2],['coalSeam',8],['smeltProgrite',1],['smeltStar',1]]);
 assert.deepEqual(productionPlan({starBar:1},()=>99,{progriteBar:1,coalOre:2,starOre:1}).steps,[['starVein',1],['coalSeam',1],['smeltStar',1]]);
 assert.deepEqual(productionPlan({oil:1,food:1},()=>1).steps,[['fish',1],['food',1]]);
 assert.deepEqual(productionPlan({lens:2},()=>99).steps,[['crystal_99',1],['quarry_99',1],['cut_99',2]]);
 assert.equal(rates.waterVial,0);
 reset('bar',{curve:2,progress:9000,bag:{copperOre:1,tinOre:1}});
 assert.equal(S.progress,16000);
 reset('bar',structuredClone(S));assert.equal(S.progress,16000);
 advance(start+16000,true);assert.equal(inPack('bronzeBar'),1);assert.equal(S.xp,42);
 write(rows);console.log(ids.length+' activities, '+(rows.length-1-ids.length)+' gear recipes, first hour, supply planning and save migration passed')
}
