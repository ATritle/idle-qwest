// Numerical references and their Idle Qwest equivalents are listed in the field guide.
// Each row is a separate die per member of the starting pack. Splits aren't new rolls.
const relicsById={
 ashstaff:['Apprentice staff',0,1,1,1],
 oak:['Heartwood staff',0,2,5,5],steel:['Graveguard plate',2,3,6,20],
 bronze:['Copper watch helm',1,1,2,1],visor:['Froststeel visor',1,2,3,20],
 ward:['Tideguard mantle',3,3,8,30],
 ashboots:['Cinder treads',5,2,3,5],kingsilk:['Royal shroud',3,3,6,12],
 relic:['Ember sceptre',0,4,12,20],crown:['Crown of cinders',1,4,11,25]
};
const lootRules={
 skeleton:[['bone',1],['herb',16],['shards',128,10],['oak',256],['steel',128]],
 rat:[['bone',2],['meat',2],['herb',16],['bronze',128]],
 slime:[['bone',8],['fish',4],['herb',32],['silk',32],['visor',512],['ward',2048]],
 boss:[['shards',1,2],['gold',2,400],['ashboots',16],['kingsilk',16],['relic',128],['crown',2048]]
};
const foeTitles={skeleton:'Bone Guard',rat:'Plague Rat',slime:'Mire Slime',boss:'Hollow King'};
const trainingXP=()=>Object.keys(raids).reduce((n,k)=>n+(S.skills[k]||0),0);

const gearSpec=a=>a&&Object.hasOwn(relicsById,a.code)&&relicsById[a.code][1]===a.slot?relicsById[a.code]:null;
const requirement=a=>gearSpec(a)?.[4]||1;
const skillSlot={herb:4,board:5,bar:2,blade:6,pot:3,food:4};
const skillBoost=t=>toolCode(t)?toolPoints(t):(S.bought.includes(siteKey(t.id))?3:0)+rating(S.worn[skillSlot[siteKey(t.id)]]);
const repeatChance=(t,time)=>t.tool||!t.xp||raids[t.id]?0:clamp(fieldRank(t)+skillBoost(t)+passive(fields[t.id])+passive('all')+bonusAt(fields[t.id],time)-t.required,0,100);
function awardDrop(key,from,time,quiet){
 const [,slot,rank]=relicsById[key],a={slot,rank,plus:0,from,code:key};
 if(slot)unlockStyle(parts[slot-1],time);
 const duplicate=S.finds.some(b=>b.code===key)||S.worn[slot]?.code===key;
 if(relicBook[key]&&S.finds.length>=gearLimit&&!duplicate&&!S.relics.reserve.includes(key)){
  S.relics.reserve.push(key);record('Relic held · '+gearName(a)+' · Claim in Relics',21+slot,0,time);return
 }
 if(S.finds.length>=gearLimit||duplicate&&S.finds.length>=30){
  if(tripReport)tripReport.salvage+=rank;
  S.shards+=rank;record('Salvaged '+gearName(a)+' · +'+rank+' shards','Sparkles',0,time)
 }else{S.finds.push(a);if(!quiet)findNotice(a);record('Found '+gearName(a),21+slot,0,time)}
}
const secondaryLoot=id=>formsByHunt[id]&&id.startsWith('hunt')?[]:raids[id].pack;
// One group per source. A pack with two guards rolls the guard table twice.
function lootGroups(id){
 const members=secondaryLoot(id);
 return [['signature',signature[id],1],...[...new Set(members)].map(type=>[type,lootRules[type],members.filter(v=>v===type).length]),['gear',gearPools[id],1]]
}
// Bounded by the activity list and drop tables. A migrated save starts with
// empty counters because XP and remaining inventory can't reconstruct rolls.
function loadTracking(v){
 const tasks={},valid=n=>Number.isSafeInteger(n)&&n>=0;
 let earned=0;
 for(const [id,old] of Object.entries(v.tracking?.tasks||{})){
  if(!Object.hasOwn(jobs,id)||!old)continue;
  const row=tasks[id]={};
  for(const key of ['cycles','xp','bonus','attempts','hits','evaded','incoming','wounds','dodges','deaths','damage','lostHP','kills','burn','specials','absorbed','restored','buddyItems']){
   if(valid(old[key]))row[key]=old[key]
  }
  earned+=row.xp||0;
  if(raids[id]&&old.drops){
   row.drops={};row.tries={};
   for(const [group,rows] of lootGroups(id))for(const [key] of rows){
    const tag=group+'/'+key;
    if(valid(old.tries?.[tag]))row.tries[tag]=old.tries[tag];
    if(valid(old.drops[tag]))row.drops[tag]=old.drops[tag]
   }
  }
 }
 S.tracking={tasks,earned}
}
function tally(id,key,n=1){
 const row=S.tracking.tasks[id]??={};
 row[key]=(row[key]||0)+n;
 return row
}
// Keep reward draws independent of combat and of visual effects. The next
// draw resumes from the saved state even if an offline interval is replayed.
function rewardRoll(){
 let x=S.rewardRng=(S.rewardRng+0x6d2b79f5)>>>0;
 x=Math.imul(x^(x>>>15),x|1);
 x^=x+Math.imul(x^(x>>>7),x|61);
 return ((x^(x>>>14))>>>0)/4294967296
}
function rollLoot(t,time,quiet){
 if(S.wins===1)packItem('gear','ashstaff',1,'gift');
 const stats=S.tracking.tasks[t.id]??={},drops=stats.drops??={},tries=stats.tries??={};
 for(const [group,rows,count] of lootGroups(t.id)){
  const member=group!=='gear'&&group!=='signature',source=member?group:t.id,label=member?foeTitles[group]:raids[t.id].name;
  for(let i=0;i<count;i++)for(const [key,odds,n=1] of rows){
   const tag=group+'/'+key;
   tries[tag]=(tries[tag]||0)+1;
   if(odds>1&&rewardRoll()*odds>=1)continue;
   drops[tag]=(drops[tag]||0)+1;
   if(instruments[key]){packItem('tool',key,n,source);record('Bag · '+instruments[key].name,instruments[key].img,0,time);continue}
   if(Object.hasOwn(relicsById,key)){discoverRelic(key,tries[tag],time);packItem('gear',key,n,source);const item=specItem(key,source);record('Bag · '+gearName(item),21+item.slot,0,time);if(!quiet)findNotice(item);continue}
   if(key==='gold')S.gold+=n;
   else packItem(key==='shards'?'shards':'goods',key,n,source);
   record(label+' · +'+n+' '+(goods[key]?.[0]||key),goods[key]?.[1]??(key==='gold'?15:'Sparkles'),0,time)
  }
 }
}
function dropGuide(){
 const id=huntLevels[dropLevel],raid=raids[id];
 let out='<div class="smithPick"><b>Drop tables</b><select id="dropLevel" aria-label="Enemy level">'+optionsFor(Array.from({length:99},(_,i)=>i+1),dropLevel,n=>planName(huntLevels[n]))+'</select></div>';
 out+='<p class="smithTip">Each victory gives '+wavePay(id)+' gold and 1 '+goods[jobs[id].out][0]+'. Each row rolls independently. Your first victory also grants an apprentice weapon.</p>';
 const stats=S.tracking.tasks[id]||{},wins=stats.cycles||0;
 const rate=(hits,total)=>fmt(hits||0)+' / '+fmt(total||0)+(total?' ('+round(1000*(hits||0)/total)/10+'%)':'');
 out+='<p class="smithTip"><b>Since tracking began</b> · '+fmt(wins)+' victories · '+fmt(stats.deaths||0)+' deaths · '+fmt(stats.xp||0)+' XP<br>Your hits '+rate(stats.hits,stats.attempts)+' · Enemy hits '+rate(stats.wounds,stats.incoming)+'<br>Drop counts include auto-salvaged items. Each count shows successful rolls / attempts.</p>';
 for(const [group,rows,count] of lootGroups(id)){
  const title=group==='signature'?'Signature drops · '+raid.name:group==='gear'?'Other rewards':foeTitles[group]+' · '+count+' per hunt';
  if(!rows.length)continue;
  out+='<h3>'+title+'</h3>';
  for(const [key,odds,n=1] of rows){
   const a=relicsById[key]?specItem(key):null,item=goods[key];
   const tag=group+'/'+key,observed=fmt(stats.drops?.[tag]||0)+' / '+fmt(stats.tries?.[tag]||0);
   out+='<div class="odds">'+(a?itemIcon(a):item?art(item[1]):key==='gold'?art(15):icon('Sparkles'))+'<span class="grow">'+(a?gearLabel(a):item?.[0]||key)+(n>1?' × '+n:'')+(a?'<small>'+bonusLine(a)+' · '+equipText(a)+relicStatus(a)+'</small>'+(relicBook[key]?action(relicEntry(key)?'View relic':'Inspect relic','r-view',key):''):instruments[key]?'<small>'+toolInfo(instruments[key])+'</small>':'')+'</span><b>'+(odds===1?'Guaranteed':'1 in '+fmt(odds))+'<small>'+observed+'</small></b></div>'
  }
  if(group==='signature')out+=action('Trophy recipes','trophy',signature[id][1][0])
 }
 return out+action('Queue this hunt','q-pick',id)
}
function processBonus(){
 const o={bone:['Bone',28,1],meat:['Rat steak',12,4,5],silk:['Cave silk',29,12]};
 Object.assign(goods,o)
}
processBonus();

