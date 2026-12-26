let craftSite,plannedGear,selectedArea,planned='wood',amount='10',book='gather',expanded='';
const groupOf=id=>id==='rest'?'camp':category(jobs[id]);
const groupLabel=id=>familyLabels[id]||jobs[id].skill;
const choices=group=>group==='camp'?['rest']:group==='hunt'?huntLevels.slice(1):fieldIDs.filter(id=>groupOf(id)===group);
const optionsFor=(ids,key,name)=>ids.map(id=>'<option value="'+id+'"'+(key===id?' selected':'')+'>'+esc(name(id))+'</option>').join('');
const station=(id,i)=>lands[queueLocation(id,i)]||'Camp';
const planName=id=>(raids[id]?'Lv '+activityLevel(jobs[id])+' · ':'')+jobs[id].skill;
const sections=(selected,op,camp)=>'<div class="planTabs">'+Object.entries({gather:'Gather',craft:'Craft',hunt:'Hunt',...camp?{camp:'Keep Watch'}:{}}).map(([k,n])=>'<button data-op="'+op+'" data-key="'+k+'" aria-pressed="'+(k===selected)+'">'+n+'</button>').join('')+'</div>';
function paintQueue(){
 const b=document.querySelector('[data-page="queue"]');
 b.dataset.size=S.queue.length||'';b.classList.toggle('underway',S.queueOn);
 b.title=S.queue.length+' steps remaining';
 const row=lead();
 if(row&&S.mode==='running'&&row.id!=='rest')$('tag').textContent='Queue · '+(row.level?'Lv '+row.level:row.drop?'Relic':fmt(row.done)+(row.limit?'/'+fmt(row.limit):''))
}
function detail(id){
 const t=jobs[id],f=foeStats[id],cost=Object.entries(t.needs).map(([k,n])=>n+' '+goods[k][0]).join(' + ');
 const head=f?raids[id].pack.length+' × '+f.hp+' HP · '+f.Attack+' ATK · '+f.Defense+' DEF · '+(f.maxHit+gapDamage(id))+' max hit · '+t.unitXP+' XP / damage':id==='rest'?'Recover HP and up to 24 hours of energy':(cost?cost+' → ':'')+(t.yield||1)+' '+goods[t.out][0]+' · '+seconds(duration(t))+'s';
 return head+(!f&&!t.tool&&t.xp&&bonusAt(fields[id])?'<br><span class="green">Potion +'+bonusAt(fields[id])+' '+fields[id]+'</span>':'')+(brews[id]?'<br>'+brewDescription(id):'')+(t.tool?'<br>'+toolInfo(instruments[id])+(S.ownedTools.includes(id)?' · Owned':''):toolCode(t)?'<br>'+(selectedTool(toolCode(t))?.name||'Basic '+tradeSlots[toolCode(t)])+' · '+repeatChance(t)+'% Double Up':'')+(t.side?' · Also yields 1 '+goods[t.side][0]:'')+(healing[t.out]&&siteKey(id)!=='food'?' · '+foodLabel(t.out):'')+(f?'<br><span class="'+(levelGap(id)>0?'red':'green')+'">'+threat(id)+' · '+duelOdds(id)+'</span>'+(cost?' · '+cost:''):'')+(t.xp?' · <span class="xp">+'+fmt(t.xp)+(f?' XP per wave':' XP')+'</span>':'')+(fieldLocked(t)?'<br><span class="amber">'+fieldLocked(t)+'</span>':'')
}
function mealDetails(t){
 const servings=min(...Object.entries(t.needs).map(([k,n])=>floor((S.bag[k]||0)/n)));
 return '<span class="mealStats">'+foodLabel(t.out)+'</span><br>'+detail(t.id)+'<br><span class="'+(servings?'green':'amber')+'">'+(servings?'Enough for '+fmt(servings)+' serving'+(servings===1?'':'s'):'Need '+Object.entries(t.needs).filter(([k,n])=>(S.bag[k]||0)<n).map(([k])=>goods[k][0]).join(' + '))+'</span> · '+fmt(S.bag[t.out]||0)+' cooked · '+repeatChance(t)+'% Double Up'
}
function activityEntry(id,atStation=false){
 const t=jobs[id],hunt=!!raids[id],meal=siteKey(id)==='food',why=unavailable(t);
 const name=(hunt?planName(id):gradeName(id))+(hunt&&wildSpecies(t)?S.wild.book[wildSpecies(t)].caught?' · Caught':' · Catchable':'')+(atStation?'':' · '+station(id));
 const more=t.recipe?'<br>'+castsAt[id].pond.name+' · Cooks at Lv '+jobs[t.recipe].required+' for +'+healing[jobs[t.recipe].out]+' HP':'';
 if(brews[id]){
  const stock=Object.entries(t.needs).map(([k,n])=>'<span class="'+(S.bag[k]>=n?'green':'amber')+'">'+goods[k][0]+' '+(S.bag[k]||0)+'/'+n+'</span>').join(' · ');
  return '<div class="elixirRecipe">'+entry(t.img,name,brewDescription(id)+'<br>'+stock+'<br>'+seconds(duration(t))+'s · +'+fmt(t.xp)+' XP · '+fmt(S.bag[id]||0)+' brewed'+(fieldLocked(t)?' · '+fieldLocked(t):''),action('Materials','q-supply',id)+action('+ Queue','q-pick',id)+action('Brew',atStation?'q-make':'choose',id,!!why))+'</div>'
 }
 const desc=meal?mealDetails(t):detail(id)+more+(atStation&&why&&!fieldLocked(t)?'<br><span class="amber">'+esc(why)+'</span>':'');
 return entry(t.img,name,desc,(hunt?action('Loot','loot',t.tier):'')+action('+ Queue','q-pick',id)+action(hunt?'Hunt':meal?'Cook':atStation?'Make':'Start',atStation?'q-make':'choose',id,!!why))
}
function skillsPanel(){
 const hunt=book==='hunt',nums=hunt?Array.from({length:10},(_,i)=>String(i*10+1)):choices(book);
 const meter=(name,x)=>{const m=xpMeter(x);return '<div><b>'+name+' <span>'+rank(x)+(bonusAt(name)?' <em class="green">+'+bonusAt(name)+'</em>':'')+'</span></b><div class="track"><i style="width:'+m.width+'%"></i></div><small>'+m.text+'</small></div>'};
 const training=hunt?'<details class="combatStats"><summary>Combat skills & XP</summary><div class="planMeters">'+disciplines.map(k=>meter(k,S.training[k])).join('')+'</div></details>':'';
 const buttons=nums.map(n=>{
  const t=jobs[hunt?huntLevels[+n]:n],level=fieldRank(t),active=expanded===n;
  const name=hunt?'Levels '+n+'–'+min(99,+n+9):groupLabel(n);
  const caption=hunt?+n>trained()?'Above level':trained()<+n+10?'Your level':'Lower level':(fields[n]===name?'Lv ':fields[n]+' ')+level;
  return '<button class="activityTile" data-op="q-expand" data-key="'+n+'" aria-expanded="'+active+'">'+art(t.img)+'<span><b>'+name+'</b><small>'+caption+'</small></span>'+icon('ChevronDown')+'</button>'
 }).join('');
 let content='';
 if(!searchJobs.trim()&&nums.includes(expanded)){
  const list=hunt?huntLevels.slice(+expanded,+expanded+10):workChoices(expanded);
  const name=hunt?'Hunt · Levels '+expanded+'–'+min(+expanded+9,99):groupLabel(expanded);
  const xp=hunt?'':xpMeter(S.fields[fields[expanded]]);
  content='<section class="activityContents"><div class="row planHead"><h3>'+name+'</h3>'+(xp?'<span class="xp">'+fields[expanded]+' '+fieldRank(jobs[expanded])+' · '+xp.text+'</span>':'')+'</div>'+
  (expanded==='pot'?brewHelp:'')+(xp?'<div class="track"><i style="width:'+xp.width+'%"></i></div>':'')+rankedList(list)+'</section>'
 }
 const intro=!S.wins&&!S.queue.length?action('First expedition','q-guide'):'';
 return '<div class="planTop"><b>Adventurer '+lv()+' · Combat '+trained()+'</b>'+intro+action('Queue · '+S.queue.length,'q-view')+'</div>'+sections(book,'q-book',false)+
 '<div class="jobFind"><input id="jobSearch" type="search" aria-label="Find an activity" placeholder="Search '+({gather:'resources or places',craft:'recipes or places',hunt:'enemies or places'})[book]+'…" value="'+esc(searchJobs)+'">'+(searchJobs?action('Clear','q-clear'):'')+'</div>'+
 (searchJobs.trim()?jobSearchResults():training+'<div class="activityGrid">'+buttons+'</div>'+content+(!content?'<p class="planHelp">Choose a group to see jobs. Start one now or add it to your queue for later.'+(hunt?' Combat level determines danger. Slot food in Inventory before hunting.':'')+'</p>':''))

}
function queueAction(op,k){
 const i=Number(k),row=lead();
 if(['q-guide','q-browse','q-rewards','q-dismiss','q-begin','q-add','q-cancel','q-edit','q-library','q-save','q-load','q-preset','q-delete','q-more','q-clear','q-fight','q-rats','q-skip'].includes(op))return routeCommand(op,k);
 if(op==='q-make'){
  if(!craftSite||realmOf(craftSite.i)!==S.zone)return mod.close();
  const destination={...craftSite,job:k};mod.close();return select(k,destination)
 }
 if(op==='q-supply'){plannedGear=k;return openPage('supplies')}
 if(op==='q-forge'){useTrophies=false;if(brews[plannedGear]){searchJobs='';allRanks=true;book='craft';expanded='pot';return openPage('skills')}if(instruments[plannedGear])return toolAction('t-open',instruments[plannedGear].slot);openPage('kit');forgeTier=craftBook[plannedGear].tier;equipmentTab='forge';drawPanel();return}
 if(op==='q-fill'){
  sync();const {steps,blocked}=supplySteps(plannedGear);
  if(!steps.length||blocked.length||S.queue.length+steps.length>100)return drawPanel();
  for(const [id,limit] of steps)S.queue.push({id,limit,done:0,place:homeOf(id)});
  save();paintQueue();return openPage('queue')
 }
 if(op==='q-book'){book=k;expanded='';allRanks=false}
 if(op==='q-expand'){expanded=expanded===k?'':k;allRanks=book==='hunt'&&Number(k)>trained()}
 if(op==='q-cook'){book='craft';expanded='food';searchJobs='';allRanks=true;setDraft(k);openPage('skills');panel.querySelector('[data-op="q-pick"][data-key="'+k+'"]')?.closest('.entry')?.scrollIntoView({block:'center'});return}
 if(op==='q-group'){
  searchJobs='';if(k==='camp')setDraft('rest');
  else{book=k;expanded='';return openPage('skills')}
 }
 if(op==='q-pick'){selectedArea=page==='map'?region:page==='recipes'?craftSite.i:undefined;setDraft(k,selectedArea);return openPage('queue')}
 if(op==='q-skills'){searchJobs='';allRanks=!!fieldLocked(jobs[planned])||!!raids[planned]&&levelGap(planned)>0;book=groupOf(planned)==='camp'?'gather':groupOf(planned);expanded=book==='hunt'?String(1+10*floor((activityLevel(jobs[planned])-1)/10)):planned==='rest'?'':siteKey(planned);return openPage('skills')}
 if(op==='q-view')return openPage('queue');
 if(op==='q-start'){mod.close();startQueue();return}
 if(op==='q-stop')interruptQueue();
 if(i>=(row?1:0)&&i<S.queue.length){
  if(op==='q-remove'){S.queue.splice(i,1);if(!S.queue.length&&S.intro==='started')S.intro='hidden'}
  const j=op==='q-up'?i-1:op==='q-down'?i+1:i;
  if(j!==i&&j>=(row?1:0)&&j<S.queue.length)[S.queue[i],S.queue[j]]=[S.queue[j],S.queue[i]]
 }
 save();paintQueue();drawPanel();
 if(op==='q-expand'&&expanded){const body=panel.querySelector('.activityContents');if(body&&body.getBoundingClientRect().top>mod.getBoundingClientRect().bottom-152)mod.scrollTop+=body.getBoundingClientRect().top-mod.getBoundingClientRect().top-115}

}
panel.addEventListener('input',e=>{if(e.target.id==='planQty')amount=e.target.value});
panel.addEventListener('keydown',e=>{if(e.target.id==='planQty'&&e.key==='Enter'){e.preventDefault();queueAction('q-add','')}});
panel.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(id==='relicKind'){relicKind=value;relicFocus=null}
 else if(id==='relicPick')relicFocus=value;
 else if(id==='forgeTier')forgeTier=Number(value);
 else if(id==='dropLevel')dropLevel=Number(value);
 else return;
 drawPanel()
});

function recipePanel(){
 const key=craftSite.job;
 return '<div class="planTop"><b>'+({bar:'Smelter',blade:'Anvil',board:'Sawmill',food:'Cookfire',pot:'Apothecary'})[key]+' · '+fields[key]+' '+fieldRank(jobs[key])+'</b></div>'+(key==='pot'?brewHelp:'')+tracks[key].map(id=>activityEntry(id,true)).join('')
}
// Reserve shared ingredients once, then put each producer after its inputs.
// Hunts and rare drops remain explicit decisions for the player.
function supplySteps(code){
 const d=instruments[code]||(brews[code]?{recipe:jobs[code].needs}:null),{recipe,shards=0}=d||craftBook[code],stock={...S.bag},blocked=new Set(),manual=new Set();
 for(const item of S.pack.slots)if(item.kind==='goods')stock[item.key]=(stock[item.key]||0)+item.n;
 const plan=productionPlan(recipe,field=>rank(S.fields[field]),stock),steps=plan.steps;
 for(const [key,n] of Object.entries(plan.manual))manual.add(n+' '+goods[key][0]+' · '+huntMaterials[key]);
 for(const [id] of steps){
  const why=fieldLocked(jobs[id]);if(why)blocked.add(why)
 }
 if(S.shards<shards)manual.add((shards-S.shards)+' shards · Salvage spare gear');
 if(d){
  const why=fieldLocked(jobs[code]);if(why)blocked.add(why);
  if(instruments[code]&&(inPack(code,'tool')||S.ownedTools.includes(code)||S.queue.some(r=>r.id===code)))blocked.add('Tool already owned or queued');
  steps.push([code,1])
 }
 return {steps,blocked:[...blocked],manual:[...manual]}
}
function supplyEstimate(steps){
 const {ms,xp}=routeWork(steps);
 const awards=Object.entries(xp).filter(([,x])=>x).map(([field,x])=>field+' +'+fmt(x)).join(' · ');
 return '<p class="planHelp">Estimated work · '+reserveText(round(ms))+' including gathering and processing.'+
  (awards?'<br><span class="xp">'+awards+' XP</span>':'')+'<br>At current speed. Excludes travel, deposits and separate hunts.</p>'
}
function supplyPlan(){
 const {steps,blocked,manual}=supplySteps(plannedGear),brew=brews[plannedGear],d=instruments[plannedGear]||(brew?{name:goods[plannedGear][0]}:null),gear=d||specItem(plannedGear),total=steps.length+S.queue.length;
 return '<div class="row planTop"><b>'+(d?d.name:gearLabel(gear))+'</b>'+action(brew?'Alchemy':d?'Back to tools':'Back to forge','q-forge')+'</div><p>Missing supplies for one item, including inventory and carried supplies. Deposit before forging. Steps are added after existing orders. '+(brew?'The last step brews one potion.':d?'The last step crafts your tool. Collect any separate materials before starting.':'Forge the item when the materials are ready.')+'</p>'+
 (steps.length&&!blocked.length?supplyEstimate(steps):'')+
 (manual.length?'<p><span class="amber">Collect separately</span><br>'+manual.join('<br>')+'</p>':'')+
 (steps.length?steps.map(([id,n])=>entry(jobs[id].img,planName(id)+' × '+n,station(id)+' · '+detail(id))).join(''):'<p>No further gathering or processing needed.</p>')+
 (blocked.length?'<p class="amber">'+blocked.join(' · ')+'</p>':'')+
 (total>100?'<p>Make space in your queue first.</p>':'')+
 '<div class="planFoot">'+action('View queue','q-view')+action(brew?'Queue & brew':d?'Queue & craft':'Queue supplies','q-fill','',!steps.length||!!blocked.length||total>100)+'</div>'
}
