// Run from the project root with node tests/formulas.cjs. No browser or player save needed.
const fs=require('node:fs'),assert=require('node:assert/strict');
const read=k=>fs.readFileSync('iso/'+k+'.js','utf8');
const game='model rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment'.split(' ').map(read).join('\n')+'\n'+read('community').split('function projectRow')[0];
const browser={getItem:()=>null};
const csv=process.argv.includes('--tables')?(name,rows)=>{
 const data=rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n');
 fs.writeFileSync('outputs/'+name+'.csv','\ufeff'+data+'\r\n');
 console.log(name,rows.length-1,'rows')
}:null;
new Function('assert','localStorage','matchMedia','world','csv',game+'\n('+audit.toString()+')()')(assert,browser,()=>({matches:false}),{cue(){},health(){}},csv);
function audit(){
 const start=100000000;
 function load(data){
  S=structuredClone(data);restoreGear(S);loadProgress(S);loadTools(S);lifeInit(S);loadIdle(S);loadQueue(S)
 }
 function reset(task='guard',level=1){
  load({...fresh(),materialVersion:1,pondVersion:1,roostVersion:1,stamp:start,task,mode:'running',rng:18173,rewardRng:7912,energy:day,bag:{},guild:{tier:1,items:{}}});
  for(const k of disciplines)S.training[k]=base(level);
  S.hp=maxHealth()
 }
 const wiki=[0,830,1740,2760,3880,5120,6500,8010,9690,11540,13580,15840,18330,21070,24110,27460,31150,35230,39730,44700,50180,56240,62910,70280,78420,87400,97300,108240,120310,133630,148330,164560,182470,202240,224060,248150,274730,304080,336480,372240,411710,455290,503390,556490,615120,679830,751270,830140,917210,1013330,1119450,1236600,1365940,1508720,1666360,1840400,2032540,2244660,2478860,2737420,3022880,3338040,3685990,4070150,4494280,4962540,5479530,6050320,6680510,7376270,8144450,8992570,9928950,10962780,12104210,13364430,14755810,16292000,17988080,19860680,21928180,24210870,26731140,29513730,32585940,35977920,39722940,43857760,48422950,53463320,59028310,65172530,71956290,79446140,87715580,96845770,106926290,118056060,130344310]; // https://microscapewiki.com/guides/experience/
 for(let n=1;n<=99;n++){
  assert.equal(base(n),wiki[n-1]);assert.equal(rank(base(n)),n);
  if(n>1)assert.equal(rank(base(n)-1),n-1)
 }
 assert.equal(rank(base(99)+1),99);
 for(const [Attack,Strength,Defense,Magic,Ranged,expected] of [[20,18,20,15,16,19],[20,10,20,15,16,18],[10,10,18,16,15,17]])
  assert.equal(playerLevel({Attack,Strength,Defense,Magic,Ranged}),expected);
 console.log('99 XP boundaries and combat examples passed');
 const rng=rewardRoll;
 let noncombat=0;
 for(const t of Object.values(jobs)){
  assert(homeOf(t.id)>=0,t.id);assert(Number.isInteger(t.xp)&&t.xp>=0);
  if(raids[t.id]||t.id==='rest')continue;
  reset(t.id);noncombat++;
  const field=fields[t.id],req=t.required;
  assert(field&&goods[t.out],t.id);
  if(req>1){S.fields[field]=base(req-1);assert(fieldLocked(t))}
  S.fields[field]=base(req);S.bag={...t.needs};
  assert(!unavailable(t),t.id);assert.equal(repeatChance(t),0);
  const d=duration(t);assert(d>0);
  assert.equal(advance(start+d-1,true),0);assert.equal(advance(start+d,true),1,t.id);
  assert.equal(S.energy,day-d);assert.equal(S.xp,t.xp);assert.equal(S.skills[t.id],t.xp,t.id);
  assert.equal(S.fields[field],min(base(99),base(req)+t.xp));assert.equal(S.tracking.earned,t.xp);
  assert.equal(S.log.reduce((s,e)=>s+e.xp,0),t.xp);
  assert.equal(inPack(t.out,t.tool?'tool':'goods'),t.yield||1);
  assert(!S.bag[t.out]);depositPack(S.stamp);
  if(t.tool)assert(S.ownedTools.includes(t.id));else assert.equal(S.bag[t.out],t.yield||1,t.id);
  if(t.side)assert.equal(S.bag[t.side],1);
  for(const k in t.needs)assert.equal(S.bag[k],0,t.id+'/'+k)
 }
 console.log(noncombat+' noncombat activities and legacy aliases passed');
 reset('mine');S.fields.Mining=base(30);S.ownedTools=['ironPick'];S.tools.mine='ironPick';
 assert.equal(repeatChance(jobs.ironVein),18);
 S.fields.Mining=base(99);assert.equal(repeatChance(current()),100);
 S.queue=[{id:'mine',limit:3,done:0}];S.queueOn=true;
 advance(start+3*duration(current()),true);assert.equal(S.queue[0].done,3);assert.equal(S.tracking.tasks.mine.bonus,1);assert.equal(inPack('copperOre'),3);assert.equal(S.xp,45);
 reset('sardinePool');S.fields.Fishing=base(99);S.bag.shrimp=1;rewardRoll=()=>0;
 advance(start+duration(current()),true);assert.equal(S.bag.shrimp,0);assert.equal(inPack('sardine'),1);
 reset('rest',99);S.hp=1;S.energy=0;
 advance(start+65*minute+4000,true);load(S);advance(start+66*minute,true);assert.equal(S.hp,67);assert.equal(S.energy,day);
 advance(start+98*minute,true);assert.equal(S.hp,99);assert.equal(S.mode,'idle');
 reset();S.guild.tier=50;
 for(const id of ['sigil','remains_guard','lily','cap','log','fish','ore','bone'])assert.equal(saleValue(id),goods[id][2]);
 for(const id of ['board','bar','mealshrimp','food','oil','pot','draftMagic','ward','blade'])assert.equal(saleValue(id),goods[id][2]+10);
 console.log('Tool bonus, queued bonus cap, limited bait, long rest and sale prices passed');
 let trials=0,rolls=0;
 for(let n=1;n<=99;n++){
  const id=huntLevels[n],f=foeStats[id],raid=raids[id],t=jobs[id];
  assert.equal(f.level,n);assert.equal(t.xp,(1+n+floor(n*n/190))*(1+floor(n/18))*raid.pack.length);
  for(let style=0;style<3;style++){
   const l=clamp(n+[0,4,-3][style],1,99);reset(id,l);S.look.primary=style;
   const p=combatOdds(id),diff=(l-n+1)/(1+n/36),def=(l-n-1)/(1+n/36);
   const player=clamp(.82+.024*diff-.03*max(0,n-l),.06,.99)*(1-clamp(.045-.005*diff,0,.22));
   const foe=clamp(.44-.024*def+.055*max(0,n-l),.10,.99)*(1-clamp(.14+.012*def,.01,.56));
   assert.equal(duelOdds(id),round(100*player)+'% hit · '+round(100*foe)+'% foe hit');
   S.rng=(n*350917+style*73919)>>>0;
   for(const [acc,dodge,target] of [[p.hit,p.evade,player],[p.enemy,p.dodge,foe]]){
    let actual=0;const N=20000;
    for(let i=0;i<N;i++)if(!strikeResult(acc,dodge))actual++;
    trials+=N;assert(abs(actual-N*target)<6*Math.sqrt(N*target*(1-target))+1,id)
   }
  }
  const tables=[['signature',signature[id]],...secondaryLoot(id).map(k=>[k,lootRules[k]]),['gear',gearPools[id]]];
  const flat=tables.flatMap(([group,rows])=>rows.map(([key,d,qty=1])=>({key,d,qty,tag:group+'/'+key})));
  rolls+=flat.length;
  for(const row of flat){
   assert(Number.isInteger(row.d)&&row.d>=1&&row.qty>=1);
   for(const pass of row.d===1?[true]:[true,false]){
    reset(id);S.wins=2;let i=0;
    const random=flat.filter(r=>r.d>1);
    rewardRoll=()=>random[i++]===row?1/row.d-(pass?1e-10:0):.999999;
    rollLoot(t,start,true);depositPack(start);
    assert.equal(i,random.length);
    const expected=flat.filter(r=>r.d===1||pass&&r===row);
    const stats=S.tracking.tasks[id].drops;
    assert.equal(S.tracking.tasks[id].tries[row.tag],flat.filter(r=>r.tag===row.tag).length);
    assert.equal(stats[row.tag]||0,expected.filter(r=>r.tag===row.tag).length,id+'/'+row.tag);
    const key=row.key,have=instruments[key]?Number(S.ownedTools.includes(key)):relicsById[key]?S.finds.filter(a=>a.code===key).length:key==='gold'?S.gold-120:key==='shards'?S.shards:S.bag[key]||0;
    assert.equal(have,expected.filter(r=>r.key===key).reduce((s,r)=>s+r.qty,0),id+'/'+row.tag)
   }
  }
  reset(id,99);rewardRoll=()=>.99999;S.bag={...t.needs};S.queueOn=true;S.queue=[{id,limit:1,done:0}];
  S.slot='pot';S.bag.pot=500;
  advance(start+600000,true);assert.equal(S.wins,1,id);assert.equal(S.gold,120+raid.pay);
  const row=S.tracking.tasks[id];
  assert.equal(row.cycles,1);assert.equal(row.kills,raid.pack.length);
  assert.equal(row.damage,raid.pack.length*f.hp);assert.equal(row.xp,t.xp);assert.equal(S.xp,t.xp);
  assert.equal(inPack('ashstaff','gear'),1);depositPack(S.stamp);assert.equal(S.bag[t.out],1);assert.equal(S.finds.filter(a=>a.code==='ashstaff').length,1);
  assert.equal(S.log.reduce((s,e)=>s+e.xp,0),t.xp)
 }
 console.log(trials+' seeded attacks, '+rolls+' drop checks per full bestiary and 99 victories passed');
 rewardRoll=rng;
 function replay(task,level,ms,extra={}){
  reset(task,level);Object.assign(S,extra);
  const initial=structuredClone(S);
  advance(start+ms,true);load(S);const offline=structuredClone(S);
  load(initial);
  for(let dt=121;dt<ms;dt+=121){
   advance(start+dt,true);
   if(dt%121000===121)load(S)
  }
  advance(start+ms,true);load(S);assert.deepEqual(S,offline,task+' differs when split into frames')
 }
 replay('wood',99,4000,{hp:2,slot:'food',bag:{food:22}});
 replay('guard',24,600000,{slot:'food',bag:{food:250}});
 replay('hunt99',1,40000);
 replay('mine',1,7300000,{bag:{draftMining:2},autoBrew:{Mining:'draftMining'}});
 replay('cookshrimp',1,500000,{bag:{shrimp:70}});
 for(let style=0;style<3;style++){
  reset('pack');S.look.primary=style;S.rng=1;advance(start+1030,true);
  assert.equal(S.wins,0);assert.equal(S.xp,1);assert.equal(S.tracking.earned,1);
  for(const [j,k] of disciplines.entries())assert.equal(S.training[k],Number(j===2||[1,1,-1,0,2][j]===style));
  const hp=S.battle.hp;load(S);assert.equal(S.battle.hp,hp);
  S.mode='paused';advance(start+5000,true);assert.equal(S.xp,1);assert.equal(S.energy,day-1030)
 }
 reset('mine');S.xp=base(99)-1;advance(start+26000,true);
 assert.equal(S.xp,base(99));assert.equal(S.fields.Mining,15);assert.equal(S.tracking.earned,15);
 console.log('Partial fights, XP caps, interrupted saves, potions and offline replay passed')
 let equipmentTab;
 const plans={...craftBook,...trophyPlans};
 for(const [code,{recipe,shards,tier}] of Object.entries(plans)){
  reset();S.bag={...recipe};S.shards=shards;
  const req=forgeLevel(tier);
  if(req>1){S.fields.Smithing=base(req)-1;assert(!mayForge(code))}
  S.fields.Smithing=base(req);assert(mayForge(code));craftEquipment(code);assert.equal(inPack(code,'gear'),1);depositPack(S.stamp);
  assert.equal(S.finds[0].code,code);assert.equal(S.shards,0);
  assert(Object.values(S.bag).every(n=>n===0))
 }
 for(const [id,d] of Object.entries(brews)){
  reset(id,75);S.bag[id]=1;S.fields[d.stat]??=0;
  if(!disciplines.includes(d.stat))S.fields[d.stat]=base(75);
  assert(drinkBrew(id,start));
  assert.equal(bonusAt(d.stat,start+3599999),d.strong?14:5);
  assert.equal(bonusAt(d.stat,start+3600000),0)
 }
 for(const [i,key] of tracks.food.entries()){
  reset(key,99);S.hp=2;S.energy=minute;
  const item=jobs[key].out;S.bag[item]=1;S.slot=item;
  assert(useSupply(item,start));assert.equal(S.hp,2+[3,3,3,4,7,9,12,14,14,20,22][i]);
  assert.equal(S.energy,minute*(1+goods[item][3]));assert.equal(S.bag[item],0)
 }
 reset('pack');S.wins=2;S.finds=Array.from({length:30},()=>specItem('fang_pack'));
 rewardRoll=()=>0;rollLoot(current(),start,true);depositPack(start);
 assert.equal(S.tracking.tasks.pack.drops['signature/fang_pack'],1);
 assert.equal(S.tracking.tasks.pack.tries['rat/meat'],5);
 assert.equal(S.shards,3+4); // signature weapon plus four duplicates of the helm
 S.finds=Array.from({length:150},()=>specItem('bronze'));
 awardDrop('last','hunt99',start,true);assert.equal(S.finds.length,150);assert.equal(S.shards,11);
 console.log(Object.keys(plans).length+' forge plans, 28 potion expiries, 11 meals and auto salvage passed')
 reset('mine');packItem('goods','copperOre',149);
 assert.equal(S.pack.slots.length,15);assert.equal(S.pack.slots[14].n,9);
 const d=duration(current());advance(start+d,true);assert(S.trip);assert.equal(S.zone,coinhouse);assert.equal(packCount(),150);assert(!S.bag.copperOre);
 load(S);advance(start+d+depositAt,true);assert.equal(S.bag.copperOre,150);assert.equal(packCount(),0);
 load(S);advance(start+d+tripLength+200,true);assert.equal(S.zone,10);assert.equal(S.progress,200);assert.equal(S.energy,day-d-200);assert.equal(S.bag.copperOre,150);
 reset('guard',12);advance(start+1030,true);const battle=structuredClone(S.battle);
 packItem('goods','log',148);packItem('gear','oak',2,'guard');packItem('goods','ore',8);
 assert.equal(S.pack.slots.length,15);assert(packFull(current()));beginDeposit(S.stamp,true);
 load(S);advance(S.stamp+tripLength,true);assert.deepEqual(S.battle,battle);assert.equal(S.bag.log,148);assert.equal(S.bag.ore,8);assert.equal(S.finds.length,2);
 reset('wood');S.mode='paused';S.progress=5900;packItem('goods','log',1);beginDeposit(start,true);load(S);
 advance(start+tripLength+1200,true);assert.equal(S.mode,'paused');assert.equal(S.progress,5900);assert.equal(S.bag.log,1);
 reset('wood');S.fields.Woodcutting=base(99);S.ownedTools=['woodTool99'];S.tools.wood='woodTool99';
 advance(start+300*duration(current())+4*tripLength,true);
 assert.equal(S.bag.log,600);assert.equal(S.pack.deposits,4);assert.equal(S.xp,7200);
 console.log('Stack limits, repeated offline trips, overflow, mid-trip reload, paused task and battle restoration passed');
 if(!csv)return;
 const hunts=[['Level','Hunt','ID','Foes','HP each','ATK','STR','DEF','Base max hit','XP per damage','XP per clear','Gold','Guaranteed item','Cost','Player hit % at level 1','Foe hit % vs level 1','Foe max hit vs level 1','Player hit % at equal level','Foe hit % at equal level']];
 const drops=[['Level','Hunt','Group','Item','Key','Quantity per success','Rolls per clear','Odds denominator','Chance per roll %','Chance of at least one in this group per clear %','Mean units per clear']];
 const work=[['Skill','Required level','Activity','ID','Base seconds','Seconds at unlock','XP per cycle','XP per hour at unlock without bonuses','Costs','Item','Quantity','Byproduct','Base sale price','HP','Energy minutes']];
 const costs=recipe=>Object.entries(recipe).map(([k,n])=>n+' '+goods[k][0]).join(' + ');
 for(const id of huntLevels.slice(1)){
  const f=foeStats[id],n=f.level,t=jobs[id],r=raids[id];
  function odds(level){
   reset(id,level);const p=combatOdds(id);
   return [(100*p.hit*(1-p.evade)).toFixed(3),(100*p.enemy*(1-p.dodge)).toFixed(3)]
  }
  hunts.push([n,r.name,id,r.pack.length,f.hp,f.Attack,f.Strength,f.Defense,f.maxHit,t.unitXP,t.xp,r.pay,goods[t.out][0],costs(t.needs),...odds(1),f.maxHit+gapDamage(id),...odds(n)]);
  for(const [group,rows,count] of lootGroups(id))for(const [key,d,q=1] of rows)
   drops.push([n,r.name,group,relicsById[key]?.[0]||goods[key]?.[0]||key,key,q,count, d,100/d,+(100*(1-(1-1/d)**count)).toFixed(8),count*q/d])
 }
 for(const key of fieldIDs)for(const id of workChoices(key)){
  const t=jobs[id],out=t.out;reset(id);S.fields[fields[id]]=base(t.required);
  work.push([fields[id],t.required,t.title,id,t.sec,duration(t)/1000,t.xp,round(3600000*t.xp/duration(t)),costs(t.needs),goods[out][0],t.yield||1,goods[t.side]?.[0]||'',goods[out][2],healing[out]||'',goods[out][3]||''])
 }
 csv('Hunts',hunts);csv('Drops',drops);csv('Activities',work);
}



