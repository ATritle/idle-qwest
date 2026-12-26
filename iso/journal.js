// Items are keyed by kind as well as code. In particular, the Bone ward
// material and the Tideguard mantle have the same internal code.
const catalogue=Object.create(null),itemKeys=[],quests=Object.create(null);
function indexFind(kind,key,source,odds=0){
 if(!key||key==='gold'||kind==='shards')return;
 const id=kind+'/'+key;
 if(!catalogue[id]){
  const section=kind==='gear'?relicBook[key]?'Relics':'Equipment':kind==='tool'?'Tools':
   trophies[key]?'Trophies':brews[key]?'Potions':healing[key]?'Food':materials[key]?.key==='fish'?'Catches':'Materials';
  catalogue[id]={key,kind,section,sources:[]};itemKeys.push(id)
 }
 const refs=catalogue[id].sources;
 if(!refs.some(x=>x.source===source&&x.odds===odds))refs.push({source,odds})
}
const findKind=k=>instruments[k]?'tool':relicsById[k]?'gear':k==='shards'?'shards':'goods';
for(const id of fieldIDs.flatMap(workChoices)){
 const t=jobs[id];indexFind(t.tool?'tool':'goods',t.out,id);indexFind('goods',t.side,id)
}
for(const k of [...Object.keys(craftBook),...Object.keys(trophyPlans)])indexFind('gear',k,'forge');
indexFind('gear','ashstaff','gift');
for(const id of huntLevels.slice(1)){
 indexFind('goods',jobs[id].out,id);
 for(const [,rows] of lootGroups(id))for(const [key,odds] of rows)indexFind(findKind(key),key,id,odds)
}
const bookSkills=[...new Set(Object.values(fields)),...disciplines];
const bookLevels=()=>Object.fromEntries([['Adventurer',lv()],['Combat',trained()],...bookSkills.map(k=>[k,rank(S.fields[k]??S.training[k])])]);
const addQuest=(id,group,title,hint,key,goal,gold,shards=0)=>quests[id]={id,group,title,hint,key,goal,gold,shards};
addQuest('trail','Adventure','First light','Gather your first resource','gather',1,5);
addQuest('fire','Adventure','Made by hand','Finish a crafting cycle','craft',1,5);
addQuest('win','Adventure','Into the crypt','Win your first wave','wins',1,5);
addQuest('bank','Adventure','Safe and sound','Deposit a bag at the Coinhouse','deposits',1,10);
addQuest('pair','Adventure','Twice the haul','Trigger Double Up','bonus',1,5);
addQuest('armed','Adventure','Equipped for the road','Equip a weapon or gathering tool','armed',1,10);
addQuest('rest','Adventure','The long watch','Complete Keep Watch','rest',1,10);
for(const [key,name,action,targets] of [
 ['kills','Gravekeeper','Defeat enemies',[100,1000,10000,100000]],
 ['hunts','Bestiary','Clear distinct hunts',[5,25,50,99]],
 ['gather','Forager','Complete gathering cycles',[100,1000,10000]],
 ['craft','Artisan','Complete crafting cycles',[50,500,5000]],
 ['bonus','Lucky streak','Trigger Double Up',[50,500,5000]],
 ['deposits','Coinhouse regular','Deposit bags',[10,100,1000]],
 ['items','Archivist','Discover distinct items',[10,50,150,300,itemKeys.length]],
 ['Relics','Relic hunter','Find different signature pieces',[1,10,50,100,198]],
 ['Trophies','Trail of trophies','Collect different monster trophies',[5,15,26]],
 ['Potions','Apothecary','Discover different skill potions',[5,14,28]],
 ['Catches','Angler','Catch different species',[5,11]],
 ['master','Keeper of echoes','Master relic powers',[1,5,25]]
]){
 targets.forEach((n,i)=>addQuest(key+n,['hunts','kills'].includes(key)?'Hunts':['items','Relics','Trophies','Potions','Catches','master'].includes(key)?'Collections':'Adventure',
 name+' '+['I','II','III','IV','V'][i],action,key,n,20*(i+1),i+1))
}
for(const k of bookSkills)for(const [i,n] of [10,30,60,99].entries())
 addQuest(k+n,'Skills',k+' '+['apprentice','adept','expert','master'][i],'Reach level '+n+' in '+k,k,n,[15,40,100,250][i],[0,1,3,8][i]);
for(const k of ['fang_pack','hide_wisp','hide_guard','hide_golem','oldRod','fang_lord','maw','star','crown99','fang_hunt99','hide_hunt99']){
 const id=findKind(k)+'/'+k;
 addQuest('find_'+k,'Hunts',k==='oldRod'?instruments[k].name:relicsById[k][0],'Find the drop from '+raids[catalogue[id].sources[0].source].name,id,1,25,2)
}
let tripReport=null,bookTab='collection',bookFilter='',bookQuery='',bookSelected='',bookPage=0,reportIndex=0,bookMissing=false;
const bookCount=x=>Number.isSafeInteger(x)&&x>0?x:0;
function journalProgress(){
 const j=S.journal,v={...bookLevels(),wins:S.wins,deposits:S.pack.deposits,items:Object.keys(j.items).length,
  armed:Number(!!S.worn[0]||Object.values(S.tools).some(Boolean)),master:Object.values(S.relics.found).filter(r=>r.rank===2).length};
 for(const [id,n] of Object.entries(j.items)){
  const {section}=catalogue[id];v[section]=(v[section]||0)+1;v[id]=n
 }
 for(const [id,row] of Object.entries(S.tracking.tasks)){
  const group=id==='rest'?'rest':category(jobs[id]);
  v[group]=(v[group]||0)+(row.cycles||0);
  v.kills=(v.kills||0)+(row.kills||0);v.bonus=(v.bonus||0)+(row.bonus||0);
  if(raids[id]&&row.cycles)v.hunts=(v.hunts||0)+1
 }
 return v
}
function checkJournal(){
 const v=journalProgress(),awards=S.journal.awards,added=[];
 for(const q of Object.values(quests))if(!awards[q.id]&&v[q.key]>=q.goal){
  awards[q.id]=1;added.push(q.id)
 }
 return added
}
function logFind(kind,key,n){
 const id=kind+'/'+key;
 if(!catalogue[id])return;
 const j=S.journal;
 if(!j.items[id]){j.latest.unshift(id);j.latest.length=min(j.latest.length,20)}
 j.items[id]=(j.items[id]||0)+n
}
function cleanCounts(obj,test){
 const a={};
 if(obj&&typeof obj==='object')for(const [k,n] of Object.entries(obj))if(test(k)&&bookCount(n))a[k]=n;
 return a
}
function cleanReport(o){
 const r={};
 for(const k of ['at','away','work','watch','xp','waves','kills','bonus','gold','deposits','energy','cycles','salvage','energyBefore','recovered'])r[k]=bookCount(o[k]);
 r.status=typeof o.status==='string'?o.status.slice(0,200):'';
 r.catches=cleanCounts(o.catches,k=>wildKeys.includes(k));
 r.fieldXP=cleanCounts(o.fieldXP,k=>wildKeys.includes(k));
 r.encounters=bookCount(o.encounters);
 r.buddyXP=cleanCounts(o.buddyXP,k=>buddyNames.includes(k));
 r.buddyItems=bookCount(o.buddyItems);
 r.mastery=cleanCounts(o.mastery,k=>!!relicBook[k]);
 r.gains=cleanCounts(o.gains,k=>!!catalogue[k]);
 r.used=cleanCounts(o.used,k=>Object.hasOwn(goods,k));
 r.tasks=cleanCounts(o.tasks,k=>Object.hasOwn(jobs,k));
 r.skillXP=cleanCounts(o.skillXP,k=>bookSkills.includes(k));
 r.levels=cleanCounts(o.levels,k=>bookSkills.includes(k)||['Combat','Adventurer',...buddyNames].includes(k));
 r.before=cleanCounts(o.before,k=>Object.hasOwn(r.levels,k));
 r.first=Array.isArray(o.first)?o.first.filter(k=>typeof k==='string'&&r.gains[k]).slice(0,itemKeys.length):[];
 r.achieved=Array.isArray(o.achieved)?o.achieved.filter(k=>typeof k==='string'&&quests[k]).slice(0,Object.keys(quests).length):[];
 r.skips=Array.isArray(o.skips)?o.skips.filter(x=>typeof x==='string').slice(0,100).map(s=>s.slice(0,140)):[];
 r.shards=bookCount(o.shards);r.dead=!!o.dead;return r
}
function loadJournal(v){
 const old=v.journal;
 const j=S.journal={items:cleanCounts(old?.items,k=>!!catalogue[k]),awards:cleanCounts(old?.awards,k=>!!quests[k]&&[1,2].includes(old.awards[k])),
  latest:Array.isArray(old?.latest)?old.latest.filter(k=>typeof k==='string'&&catalogue[k]).slice(0,20):[],
  reports:Array.isArray(old?.reports)?old.reports.filter(o=>o&&typeof o==='object').slice(0,5).map(cleanReport):[],unread:!!old?.unread};
 if(!old){

  // Reconstruct provable discoveries only. Old cycles do not record historical yields.
  for(const [id,row] of Object.entries(S.tracking.tasks)){
   const t=jobs[id];
   if(row.cycles){logFind(t.tool?'tool':'goods',t.out,row.cycles);if(t.side)logFind('goods',t.side,row.cycles)}
   if(raids[id])for(const [group,rows] of lootGroups(id))for(const [key,,n=1] of rows){
    const hits=row.drops?.[group+'/'+key];if(hits)logFind(findKind(key),key,hits*n)
   }
  }
  const seen=(kind,k,n=1)=>{const id=kind+'/'+k;if(n&&catalogue[id])j.items[id]=max(n,j.items[id]||0)};
  for(const a of [...S.worn,...S.finds])if(a)seen('gear',a.code);
  for(const k of Object.keys(S.relics.found))seen('gear',k);
  for(const k of S.ownedTools)seen('tool',k);
  for(const [k,n] of Object.entries(S.bag))seen('goods',k,k==='food'?max(0,n-3):n);
  for(const a of [...S.pack.slots,...(S.pack.pending||[])])seen(a.kind,a.key,a.n);
  if(S.wins)seen('gear','ashstaff');
  j.latest=[]
 }
 checkJournal()
}
function unclaimed(){return Object.keys(S.journal.awards).filter(k=>S.journal.awards[k]===1)}
function rewardTotal(ids){
 return ids.reduce((v,id)=>({gold:v.gold+quests[id].gold,shards:v.shards+quests[id].shards}),{gold:0,shards:0})
}
function collectAwards(){
 const ids=unclaimed();if(!ids.length)return;
 const {gold,shards}=rewardTotal(ids);
 for(const id of ids)S.journal.awards[id]=2;
 S.gold+=gold;S.shards+=shards;
 record('Achievements · +'+gold+' gold · +'+shards+' shards','Trophy');
 return ids.length
}
function startReport(away){
 return {at:Date.now(),away,work:0,watch:0,used:{},salvage:0,shards:0,skips:[],prev:{
  wild:structuredClone(S.wild.book),buddies:S.idlemon.map(p=>p.xp),xp:S.tracking.earned,items:{...S.journal.items},deposits:S.pack.deposits,energy:S.energy,gold:S.gold,wins:S.wins,
  levels:bookLevels(),mastery:Object.fromEntries(Object.entries(S.relics.found).map(([key,e])=>[key,e.ms])),tasks:structuredClone(S.tracking.tasks)}}
}
function spendItem(key,n=1){
 S.bag[key]-=n;
 if(tripReport)tripReport.used[key]=(tripReport.used[key]||0)+n
}
function endReport(r,added){
 const p=r.prev;delete r.prev;
 Object.assign(r,{xp:S.tracking.earned-p.xp,gold:S.gold-p.gold,waves:S.wins-p.wins,energy:S.energy,energyBefore:p.energy,
  recovered:S.energy-p.energy+r.work,deposits:S.pack.deposits-p.deposits,dead:S.rebirth,achieved:added,
  gains:{},first:[],levels:{},before:{},tasks:{},skillXP:{},cycles:0,kills:0,bonus:0});
 for(const [id,n] of Object.entries(S.journal.items)){
  const diff=n-(p.items[id]||0);if(diff>0){r.gains[id]=diff;if(!p.items[id])r.first.push(id)}
 }
 r.catches={};r.fieldXP={};r.encounters=0;
 if(p.wild)for(const k of wildKeys){
  const b=S.wild.book[k],a=p.wild[k];
  if(b.caught&&!a.caught)r.catches[k]=1;
  if(b.xp>a.xp)r.fieldXP[k]=b.xp-a.xp;
  r.encounters+=b.wins-a.wins+b.escaped-(a.escaped||0)
 }
 r.buddyXP={};r.buddyItems=0;
 if(p.buddies)buddyNames.forEach((name,i)=>{
  const gain=S.idlemon[i].xp-p.buddies[i],was=rank(p.buddies[i]*5);
  if(gain)r.buddyXP[name]=gain;
  if(buddyLevel(i)>was){r.levels[name]=buddyLevel(i);r.before[name]=was}
 });
 for(const [k,n] of Object.entries(bookLevels()))if(n>p.levels[k]){r.levels[k]=n;r.before[k]=p.levels[k]}
 for(const [id,v] of Object.entries(S.tracking.tasks)){
  const diff=k=>(v[k]||0)-(p.tasks[id]?.[k]||0);
  r.buddyItems+=diff('buddyItems');r.kills+=diff('kills');r.bonus+=diff('bonus');r.cycles+=diff('cycles');
  if(diff('cycles'))r.tasks[id]=diff('cycles');
  const skills=raids[id]?['Defense',...([['Magic'],['Attack','Strength'],['Ranged']][S.look.primary])]:[fields[id]];
  if(diff('xp'))for(const k of skills)r.skillXP[k]=(r.skillXP[k]||0)+diff('xp')
 }
 r.mastery={};
 for(const [key,e] of Object.entries(S.relics.found)){
  const delta=e.ms-(p.mastery[key]||0);if(delta>0)r.mastery[key]=delta
 }
 if(!r.work&&!r.watch&&!r.deposits&&!r.dead&&!r.skips.length&&!r.cycles&&!r.xp)return;
 r.status=S.rebirth?'Fallen to '+current().skill:S.trip?'Depositing at the Coinhouse':S.destination||S.passage?'Traveling':S.mode==='running'?current().title+' · Active':S.reason||'Idle';
 S.journal.reports.unshift(r);S.journal.reports.length=min(5,S.journal.reports.length);S.journal.unread=true;
 offlineMsg=r
}

// Journal views share the game's own item sprites and sources.
const bookName=id=>{const d=catalogue[id];return d.kind==='gear'?gearName(specItem(d.key)):goods[d.key][0]};
const bookArt=id=>{const d=catalogue[id];return d.kind==='gear'?itemIcon(specItem(d.key)):art(goods[d.key][1])};
const bookTime=ms=>{
 const n=floor(ms/1000),h=floor(n/3600),m=floor(n/60)%60;
 return h?h+'h'+(m?' '+m+'m':''):m?m+'m'+(n%60?' '+n%60+'s':''):n+'s'
};
const bookBar=(n,total)=>'<div class="track"><i style="width:'+min(100,100*n/total)+'%"></i></div>';
const bookMetric=(n,label)=>'<div><b>'+n+'</b><small>'+label+'</small></div>';
const bookHeading=(title,count)=>'<div class="jHeading"><h3>'+title+'</h3><span>'+count+'</span></div>';
function resetBookView(){bookFilter=bookQuery=bookSelected='';bookPage=reportIndex=0;bookMissing=false}
function updateJournalBadge(){
 const b=document.querySelector('nav [data-page=journal]'),n=unclaimed().length;
 b.classList.toggle('jNotify',!!n||S.journal.unread);
 b.title='Journal'+(n?' · '+n+' unclaimed achievements':'')+(S.journal.unread?' · New report':'');
 $('fallReport').hidden=!(S.rebirth&&S.journal.reports[0]?.dead)
}
function journalTabs(){
 return '<div class="switch jTabs">'+[['collection','Collection'],['hunts','Hunts'],['achievements','Achievements'],['reports','Reports']].map(([k,title])=>'<button data-op="j-tab" data-key="'+k+'" aria-pressed="'+(bookTab===k)+'" class="'+(bookTab===k?'on':'')+'">'+title+'</button>').join('')+'</div>'
}
function rewardButton(){
 const ids=unclaimed(),{gold,shards}=rewardTotal(ids);
 return ids.length?'<button class="btn jClaim" data-op="j-claim" data-key="">'+icon('Trophy')+'Collect '+fmt(gold)+' gold'+(shards?' + '+fmt(shards)+' shard'+(shards===1?'':'s'):'')+'</button>':''
}
function journalPanel(){
 let out=journalTabs();
 if(bookTab==='hunts')return out+huntJournal();
 if(bookTab==='reports'){
  const rows=S.journal.reports;
  if(!rows.length)return out+'<div class="jEmpty">'+icon('Clock3')+'<h3>No expeditions yet</h3>Start an activity and leave for at least 30 seconds. Your five most recent reports will appear here.</div>';
  return out+'<select id="jReport" aria-label="Report date">'+optionsFor(rows.map((_,i)=>i),reportIndex,i=>(i?'':'Latest · ')+new Date(rows[i].at).toLocaleString()+' · '+bookTime(rows[i].away)+' away')+'</select>'+returnPanel(rows[reportIndex],false)
 }
 const collect=bookTab==='collection',j=S.journal,all=collect?itemKeys:Object.keys(quests);
 const have=collect?j.items:j.awards;
 const group=id=>collect?catalogue[id].section:quests[id].group;
 const groups=[...new Set(all.map(group))],title=collect?'Discoveries':'Achievements';
 const done=Object.keys(have).length;
 const targets=all.filter(id=>!bookFilter||group(id)===bookFilter);
 const count=targets.filter(id=>have[id]).length;
 out+='<div class="jOverview">'+icon(collect?'BookOpen':'Trophy')+'<div><b>'+title+'</b> · '+fmt(done)+' / '+fmt(all.length)+bookBar(done,all.length)+'</div>'+(!collect?rewardButton():'')+'</div>';
 out+='<div class="jFilters"><select id="jFilter" aria-label="Category">'+optionsFor(['',...groups],bookFilter,k=>k||'All categories')+'</select><input type="search" id="jSearch" placeholder="'+(collect?'Item or source':'Search goals')+'" aria-label="Search journal" value="'+esc(bookQuery)+'"><button data-op="j-missing" data-key="" aria-pressed="'+bookMissing+'">'+(collect?'Missing':'Incomplete')+'</button></div>';
 const q=bookQuery.trim().toLowerCase();
 const matches=targets.filter(id=>{
  if(bookMissing&&have[id])return false;
  if(!q)return true;
  const text=collect?bookName(id)+' '+catalogue[id].sources.map(x=>jobs[x.source]?.skill||x.source).join(' '):questName(id)+' '+quests[id].hint;
  return text.toLowerCase().includes(q)
 });
 const progress=collect?null:journalProgress();
 if(!collect){
  const order=id=>have[id]===1?-2:have[id]?1:-min(1,(progress[quests[id].key]||0)/quests[id].goal);
  matches.sort((a,b)=>order(a)-order(b))
 }else if(!q&&!bookFilter&&!bookMissing){
  const recency=id=>j.latest.includes(id)?j.latest.indexOf(id):have[id]?30:31;
  matches.sort((a,b)=>recency(a)-recency(b))
 }
 const size=collect?18:7,pages=max(1,Math.ceil(matches.length/size));
 bookPage=min(bookPage,pages-1);
 const visible=matches.slice(bookPage*size,(bookPage+1)*size);
 out+='<div class="jPager"><span>'+count+' / '+targets.length+' '+(collect?'found':'earned')+' · '+matches.length+' results</span>'+action('‹','j-prev','',bookPage===0)+(bookPage+1)+' / '+pages+action('›','j-next','',bookPage===pages-1)+'</div>';
 if(!visible.length)return out+'<p class="jEmpty">No matches. Try another category or clear the filters.</p>';
 if(!collect)return out+visible.map(id=>questRow(id,progress)).join('');
 if(!visible.includes(bookSelected))bookSelected=visible[0];
 return out+collectionDetail(bookSelected)+'<div class="jTiles">'+visible.map(id=>{
  const n=have[id],name=bookName(id);
  return '<button data-op="j-item" data-key="'+id+'" class="'+(n?'':'unknown')+'" aria-label="'+esc(name)+'" title="'+esc(name)+'" aria-pressed="'+(id===bookSelected)+'">'+bookArt(id)+'<small>'+esc(name)+'</small><b>'+(n?'×'+fmt(n):'—')+'</b></button>'
 }).join('')+'</div><p class="jNote">Counts include spent and salvaged items. Older saves use recorded finds and surviving stock where available.</p>'
}
function collectionDetail(id){
 const {key,kind,sources:refs}=catalogue[id],n=S.journal.items[id],r=relicBook[key],ref=refs[0];
 const origin=x=>x.source==='forge'?'Equipment → Forge':x.source==='gift'?'First hunt victory':(raids[x.source]?'Lv '+foeStats[x.source].level+' · '+raids[x.source].name:jobs[x.source].title)+(x.odds?' · '+(x.odds===1?'Guaranteed':'1 in '+fmt(x.odds)+' per roll'):'');
 const button=r?action('Relic','r-view',key):ref.source==='forge'?action('Forge','j-forge',key):ref.source==='gift'?'':raids[ref.source]?action('Drops','loot',foeStats[ref.source].level):action('Queue','q-pick',ref.source);
 const extra=r?'<small class="relicPower">'+relicText(key)+'</small>':kind==='gear'?'<small>'+bonusLine(specItem(key))+'</small>':'';
 return '<div class="jItem">'+bookArt(id)+'<div><b>'+bookName(id)+'</b><small>'+(n?fmt(n)+' recorded':'Undiscovered')+' · '+origin(ref)+'</small>'+extra+'</div>'+button+'</div>'
}
const questName=id=>id.startsWith('find_')?bookName(quests[id].key):quests[id].title;
function questRow(id,progress){
 const q=quests[id],earned=S.journal.awards[id],n=earned?q.goal:min(q.goal,progress[q.key]||0);
 return '<div class="jQuest '+(earned?'jEarned':'')+'">'+(catalogue[q.key]?bookArt(q.key):icon(earned?'Trophy':'Star'))+'<div><b>'+questName(id)+'</b><small>'+q.hint+'</small>'+(!earned?bookBar(n,q.goal):'')+'</div><div><b>'+(earned?earned===1?'Ready':'Collected':fmt(n)+' / '+fmt(q.goal))+'</b><small>'+q.gold+' gold'+(q.shards?' · '+q.shards+' shard'+(q.shards===1?'':'s'):'')+'</small></div></div>'
}
function returnPanel(r,live){
 if(!r)return '';
 const drops=Object.keys(r.gains),fresh=r.first,levels=Object.keys(r.levels),ach=r.achieved;
 const score=k=>{const d=catalogue[k];return (fresh.includes(k)?20:0)+(relicBook[d.key]?100+relicBook[d.key].odds/2048:d.kind==='gear'?relicsById[d.key][2]*7:d.kind==='tool'?15:d.section==='Trophies'?8:0)};
 drops.sort((a,b)=>score(b)-score(a)||r.gains[b]-r.gains[a]);
 const top=drops[0],item=catalogue[top],relic=relicBook[item?.key];
 let out='<div class="jBanner"><div><small>'+bookTime(r.away)+' away</small><h3>'+esc(r.status)+'</h3></div>'+icon(r.dead?'Shield':'Clock3')+'</div>';
 if(top&&(relic||fresh.length||item.kind!=='goods')){
  out+='<div class="jItem jHighlight">'+bookArt(top)+'<div><small>'+(fresh.includes(top)?'NEW DISCOVERY':'EXPEDITION FIND')+(relic?' · 1 IN '+fmt(relic.odds):'')+'</small><b>'+bookName(top)+' × '+fmt(r.gains[top])+'</b><small>'+(relic?relicText(item.key):item.section+' · '+fresh.length+' new discoveries')+'</small></div>'+
  (relic?action('Relic','r-view',item.key):action('Inspect','j-inspect',top))+'</div>'
 }
 out+='<div class="jTotals">'+bookMetric('+'+fmt(r.xp),'XP earned')+(r.gold?bookMetric('+'+fmt(r.gold),'Gold'):bookMetric(fmt(Object.values(r.gains).reduce((a,n)=>a+n,0)),'Items earned'))+bookMetric(fmt(r.cycles),'Cycles')+(r.kills?bookMetric(fmt(r.kills),'Enemies slain'):bookMetric(fmt(r.bonus),'Double Ups'))+'</div>';
 if(r.encounters||Object.keys(r.fieldXP||{}).length){
  out+='<div class="jLevels"><b>Wild Idlemon · '+fmt(r.encounters)+' encounters</b>'+
   Object.keys(r.catches||{}).map(k=>'<span class="green">Caught '+wildName(k)+'</span>').join('')+
   Object.entries(r.fieldXP||{}).map(([k,n])=>'<span>'+wildName(k)+' +'+fmt(n)+' XP</span>').join('')+'</div>'
 }
 if(Object.keys(r.buddyXP||{}).length||r.buddyItems){
  out+='<div class="jLevels">'+Object.entries(r.buddyXP||{}).map(([name,gain])=>{
   const i=buddyNames.indexOf(name),l=r.levels[name];
   const evolved=l&&buddyPower(l)>buddyPower(r.before[name]);
   const label=i<0?name:evolved?buddyForms[i][buddyPower(r.before[name])-1]+' → '+buddyForms[i][buddyPower(l)-1]:buddyName(i);
   return '<span>'+esc(label)+' <b>+'+fmt(gain)+' XP</b></span>'
  }).join('')+(r.buddyItems?'<span>Idlemon finds <b>+'+fmt(r.buddyItems)+'</b></span>':'')+'</div>'
 }
 if(levels.length)out+=bookHeading('Level ups',levels.length+' advanced')+'<div class="jLevels">'+levels.map(k=>'<span>'+k+' <b>'+r.before[k]+' → '+r.levels[k]+'</b></span>').join('')+'</div>';
 out+=trainingHighlights(r);
 if(ach.length)out+='<div class="jAwards">'+icon('Trophy')+'<div><b>'+ach.length+' achievement'+(ach.length===1?'':'s')+' earned</b><small>'+ach.slice(0,6).map(questName).join(' · ')+(ach.length>6?' · +'+(ach.length-6)+' more':'')+'</small></div>'+action('View','j-tab','achievements')+'</div>';
 if(live&&ach.some(k=>S.journal.awards[k]===1))out+='<div class="jReady">'+rewardButton()+'</div>';
 const loot=(keys,counts)=>'<div class="jLoot">'+keys.map(k=>'<button data-op="j-inspect" data-key="'+k+'">'+bookArt(k)+'<span>'+bookName(k)+(fresh.includes(k)?' <em>NEW</em>':'')+'</span><b>×'+fmt(counts[k])+'</b></button>').join('')+'</div>';
 if(drops.length){
  out+=bookHeading('Loot and production',fresh.length+' new · '+drops.length+' types')+loot(drops.slice(0,6),r.gains);
  if(drops.length>6)out+='<details><summary>Show '+(drops.length-6)+' more</summary>'+loot(drops.slice(6),r.gains)+'</details>'
 }
 out+='<div class="jSub">'+[bookTime(r.work)+' active',r.waves?r.waves+' waves':'',r.kills?r.bonus+' Double Ups':'',r.deposits+' deposits',r.shards?'+'+r.shards+' shard drops':'',r.salvage?'+'+r.salvage+' salvage shards':''].filter(Boolean).join(' · ')+'</div>';
 const line=(a,b)=>'<div class="jPair"><span>'+a+'</span><b>'+b+'</b></div>';
 out+='<details class="jBreak"><summary>Activity, supplies and energy</summary>'+line('Active work',bookTime(r.work))+line('Keep Watch',bookTime(r.watch))+line('Energy',bookTime(r.energyBefore)+' → '+bookTime(r.energy))+
 Object.entries(r.tasks).map(([k,n])=>line(jobs[k].title,fmt(n)+' cycles')).join('')+
 r.skips.map(s=>line('Skipped',esc(s))).join('')+Object.entries(r.skillXP).map(([k,n])=>line(k,'+'+fmt(n)+' XP')).join('')+
 Object.entries(r.used).map(([k,n])=>line(goods[k][0],fmt(n)+' used')).join('')+
 '<p class="jNote">Loot shows everything earned before spending or salvage. XP is shown before level caps. Combat trains multiple skills with the same award.</p></details>';
 if(live)out+='<div class="jFoot">'+action('Journal','j-tab','reports')+action('Continue','close')+'</div>';
 return out
}
function journalAction(op,k){
 if(op==='j-tab'||op==='j-inspect'||op==='j-report'){
  if(page!=='journal')openPage('journal');
  resetBookView();bookTab=op==='j-inspect'?'collection':op==='j-report'?'reports':k;
  if(bookTab==='reports')S.journal.unread=false;
  if(op==='j-inspect'){bookSelected=k;bookQuery=bookName(k)}
 }else if(op==='j-claim'){
  const n=collectAwards();if(n)toast('Collected rewards for '+n+' achievement'+(n===1?'':'s'))
 }else if(op==='j-forge'){
  openPage('kit');equipmentTab='forge';useTrophies=!!trophyPlans[k];
  if(useTrophies)selectedTrophy=trophyPlans[k].mat;else forgeTier=craftBook[k].tier;
  drawPanel();return
 }else if(op==='j-missing'){bookMissing=!bookMissing;bookPage=0}
 else if(op==='j-prev')bookPage=max(0,bookPage-1);
 else if(op==='j-next')bookPage++;
 else if(op==='j-item')bookSelected=k;
 save();paint();drawPanel();if(op!=='j-item'&&op!=='j-claim')mod.scrollTop=0
}
function setupJournal(){
 panel.addEventListener('change',e=>{
  if(e.target.id==='jFilter'){bookFilter=e.target.value;bookPage=0}
  else if(e.target.id==='jReport')reportIndex=+e.target.value;
  else return;
  drawPanel()
 });
 panel.addEventListener('input',e=>{
  if(e.target.id!=='jSearch')return;
  const at=e.target.selectionStart;
  bookQuery=e.target.value;bookPage=0;drawPanel();$('jSearch').focus();$('jSearch').setSelectionRange(at,at)
 })
}


function huntJournal(){
 const hunts=huntLevels.slice(1),q=bookQuery.trim().toLowerCase();
 const cleared=hunts.filter(k=>S.tracking.tasks[k]?.cycles).length;
 const list=[];
 for(const id of hunts){
  const r=S.tracking.tasks[id]||{},n=foeStats[id].level;
  if(bookFilter&&floor((n-1)/10)!==Number(bookFilter))continue;
  if(q&&!raids[id].name.toLowerCase().includes(q)&&String(n)!==q)continue;
  const rows=lootGroups(id).flatMap(([group,items])=>items.map(([key])=>group+'/'+key));
  const seen=rows.filter(k=>r.drops?.[k]).length;
  if(bookMissing&&seen===rows.length)continue;
  list.push({id,r,n,count:rows.length,seen})
 }
 const pages=max(1,Math.ceil(list.length/7));bookPage=min(bookPage,pages-1);
 const filters=['',...Array.from({length:10},(_,i)=>String(i))];
 const rows=list.slice(7*bookPage,7*bookPage+7).map(({id,r,n,count,seen})=>{
  const icons=signature[id].slice(2).map(([code])=>'<span title="'+gearName(specItem(code))+'" class="'+(relicEntry(code)?'':'jLocked')+'">'+itemIcon(specItem(code))+'</span>').join('');
  return '<div class="jHunt"><div><b>Lv '+n+' · '+raids[id].name+'</b><small>'+fmt(r.cycles||0)+' waves · '+fmt(r.kills||0)+' kills · '+seen+'/'+count+' drops</small>'+bookBar(seen,count)+'</div>'+icons+action('Drops','loot',n)+'</div>'
 }).join('');
 return '<div class="jOverview">'+icon('Shield')+'<div><b>Hunts cleared</b> · '+cleared+' / 99'+bookBar(cleared,99)+'</div></div>'+
 '<div class="jFilters"><select id="jFilter" aria-label="Hunt levels">'+optionsFor(filters,bookFilter,k=>k===''?'All levels':'Levels '+(k*10+1)+'–'+min(99,k*10+10))+'</select><input id="jSearch" type="search" placeholder="Enemy or level" aria-label="Find enemy" value="'+esc(bookQuery)+'"><button data-op="j-missing" data-key="" aria-pressed="'+bookMissing+'">Incomplete</button></div>'+
 '<div class="jPager"><span>'+list.length+' hunts</span>'+action('‹','j-prev','',bookPage===0)+(bookPage+1)+' / '+pages+action('›','j-next','',bookPage===pages-1)+'</div>'+
 (rows||'<p class="jEmpty">No matching hunts.</p>')+'<p class="jNote">Each drop table counts its own successful rows, including salvaged gear. Coloured icons mark signature relics you have discovered.</p>'
}
function trainingHighlights(r){
 const items=fieldIDs.flatMap(workChoices).filter(k=>{
  const field=fields[k],lv=jobs[k].required;
  return lv>r.before[field]&&lv<=r.levels[field]
 });
 const powers=Object.keys(r.mastery||{});
 if(!items.length&&!powers.length)return '';
 return '<details class="jBreak"><summary>'+[items.length?items.length+' new activit'+(items.length===1?'y':'ies'):'',powers.length?powers.length+' relic'+(powers.length===1?'':'s')+' trained':''].filter(Boolean).join(' · ')+'</summary>'+
 items.map(k=>'<div class="jPair"><span>'+jobs[k].title+'</span>'+action('Queue','q-pick',k)+'</div>').join('')+
 powers.map(k=>'<div class="jPair"><span>'+gearName(specItem(k))+' · +'+bookTime(r.mastery[k])+'</span>'+action('Relic','r-view',k)+'</div>').join('')+'</details>'
}

