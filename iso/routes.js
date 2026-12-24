// The first expedition is a normal queue. The short lessons are optional.
const firstSteps=['netShrimp','cookshrimp','pack'];
const hints=[
 'Catches go into your bag. This route deposits them at the Coinhouse for cooking.',
 'Roast Shrimp heals you automatically when slotted. Change your supply in Inventory.',
 'Each wave trains combat. Check Equipment for gear and Journal for new discoveries.'
];
const presetRoutes=[
 {name:'Camp provisions',steps:[['netShrimp',10],['cookshrimp',10]]},
 {name:'Bronze weapon supplies',steps:[['mine',2],['tinVein',2],['bar',2],['wood',2],['board',1]]}
].map(a=>({...a,steps:a.steps.map(([id,limit])=>routeStep({id,limit}))}));
let stopMode='count',editStep=null,routeName='',searchJobs='',allRanks=false,routeLibrary=false;
function lessonHud(){
 const el=$('explainer'),idle=!el.hidden&&!S.destination&&!S.trip&&!S.passage&&!S.rebirth;
 const end=S.intro==='finished',offer=S.intro==='new'&&!S.xp&&!S.wins&&!S.reason;
 const show=idle&&!S.queue.length&&(offer||end);
 el.classList.toggle('invitation',show);
 if(show){
  const weapon=S.worn[0]?.code==='ashstaff'?gearName(S.worn[0])+' equipped':'Check Equipment for your loot';
  el.innerHTML=art(jobs[end?'pack':'netShrimp'].img)+'<div><b>'+(end?'First expedition complete':'Your first expedition')+'</b><small>'+(end?weapon+' · Review your rewards':'Catch shrimp, cook a meal and hunt your first rats.')+'</small></div>'+
   action(end?'Journal':'Show me',end?'q-rewards':'q-guide')+action(end?'Done':'Skip','q-dismiss')
 }
 const r=lead();
 if(r&&!r.intro&&S.mode==='running'){
  const next=S.queue[1];
  $('rewards').innerHTML+='<button class="nextStep" data-op="q-view">'+(next?'Next · '+planName(next.id):'Final step')+' ›</button>'
 }
 if(r?.intro&&S.mode==='running')$('rewards').innerHTML+='<span class="fieldTip">'+(firstSteps.indexOf(r.id)+1)+'/3 · '+hints[firstSteps.indexOf(r.id)]+'</span>'
}
function lessonPanel(){
 const busy=account&&S.wins||S.mode!=='idle'||S.trip||S.passage||S.destination||S.rebirth||S.queue.length||world.stats().rising;
 return '<div class="ribbon">FIELD GUIDE &nbsp; / &nbsp; BEGINNER</div><h3>From pond to crypt</h3><p>Set a route once. Your '+classes[S.look.primary].toLowerCase()+' walks between jobs, works while you’re away and stops after the last wave. Allow a few minutes.</p>'+
 firstSteps.map((id,i)=>'<div class="lesson">'+entry(jobs[id].img,(i+1)+' &nbsp; '+['Catch 3 shrimp','Cook 3 meals','Clear 3 waves of Plague Rats'][i],station(id)+' · '+hints[i])+'</div>').join('')+
 '<p class="planHelp">This route deposits each haul and slots food if needed. Your first victory earns an <b class="amber">Apprentice '+armsNames[S.look.primary]+'</b>. It equips if your weapon slot is free. Combat still costs HP. When energy runs low, Keep Watch at camp.</p>'+
 (busy?'<p class="amber">Finish or stop your current task and empty the queue first.</p>':S.energy<5*minute?'<p class="amber">Keep Watch for at least five minutes of energy before setting out.</p>':'')+
 '<div class="planFoot">'+action('Browse activities','q-browse')+action('Start expedition','q-begin','',!!busy||S.energy<5*minute)+'</div>'
}
function setDraft(id,place,row=null){
 planned=id;selectedArea=place;editStep=row;
 stopMode=row?.drop?row.drop:row?.level?'level':row&&!row.limit?'free':'count';
 amount=String(row?.level||row?.limit||(raids[id]?3:jobs[id].gather?10:1))
}
function stepGoal(r){
 if(r.id==='rest')return 'Until rested';
 const unit=raids[r.id]?'waves':'cycles';
 return r.level?fields[r.id]+' → Lv '+r.level:r.drop?'Until '+gearName(specItem(r.drop)):r.limit?fmt(r.done)+' / '+fmt(r.limit)+' '+(r.limit===1?unit.slice(0,-1):unit):fmt(r.done)+' '+unit+' · Until depleted'
}
function draftForm(t){
 const id=t.id,hunt=!!raids[id],one=t.tool||id==='rest',modes={count:hunt?'Wave count':'Cycle count',free:'Until depleted'};
 if(hunt)for(const [code,odds] of signature[id].slice(2,4))modes[code]=gearName(specItem(code))+' · 1 in '+fmt(odds);
 else if(fields[id]&&t.xp&&fieldRank(t)<99)modes.level='Skill level';
 if(!Object.hasOwn(modes,stopMode)){stopMode='count';amount='1'}
 const level=stopMode==='level',qty=level||stopMode==='count',minQty=level?fieldRank(t)+1:(editStep?.done||0)+1;
 const help=one?t.tool?'Craft once. Stronger tools equip after deposit if you qualify.':'Recover HP and bank up to 24 hours of energy in one hour.':level?'Stops when '+fields[id]+' reaches the target.':stopMode==='free'?'Runs until energy or materials run out. Place Keep Watch after long jobs.':!qty?'Stops on the next copy of this relic. Each wave is a fresh roll.':hunt?'One wave counts when every enemy falls.':'Double Up counts toward your target.';
 const disabled=editStep?editStep===lead()||!S.queue.includes(editStep):S.queue.length>=100||!!t.tool&&(inPack(id,'tool')||S.ownedTools.includes(id)||S.queue.some(r=>r.id===id));
 return sections(groupOf(id),'q-group',true)+'<div class="planForm routeForm"><button class="pickActivity" data-op="q-skills">'+art(t.img)+'<span><small>'+station(id,selectedArea)+'</small>'+planName(id)+'</span>'+icon('ChevronDown')+'</button>'+
 (one?'':'<label>Stop at<select id="stopGoal">'+optionsFor(Object.keys(modes),stopMode,k=>modes[k])+'</select></label>'+(qty?'<label class="qty">'+(level?'Level':hunt?'Waves':'Cycles')+'<input id="planQty" type="number" required min="'+minQty+'" max="'+(level?99:999999)+'" value="'+esc(amount)+'"></label>':''))+
 action(editStep?'Update':'+ Add','q-add','',disabled)+'</div><div class="routeHint">'+help+(editStep?action('Cancel edit','q-cancel'):'')+'</div>'+
 '<div class="routeFacts">'+(id==='rest'?'Camp · No energy cost':detail(id))+'</div>'
}
// Estimate guaranteed production in order. Stochastic loot, bonus food,
// changing speeds and time spent travelling are deliberately not promised.
function routeForecast(){
 const stock={...S.bag},flags=[],xp={...S.fields};
 for(const a of S.pack.slots)if(a.kind==='goods')stock[a.key]=(stock[a.key]||0)+a.n;
 let ms=0,energy=S.energy,variable=false;
 S.queue.forEach((r,i)=>{
  const t=jobs[r.id],field=fields[r.id],hunt=!!raids[r.id],warn=msg=>flags.push((i+1)+' · '+msg);
  if(r.id==='rest'){energy=day;variable=true;return}
  const n=r.level?max(0,Math.ceil((base(r.level)-(xp[field]||0))/t.xp)):r.limit?max(0,r.limit-r.done):1;
  if(!n)return;
  if(field&&rank(xp[field]||0)<t.required)warn('Requires '+field+' '+t.required);
  if(hunt&&levelGap(r.id)>0)warn(threat(r.id)+' · '+t.skill+' is above Combat '+trained());
  if(hunt&&!supplyReady()&&!r.intro)warn('Slot food in Inventory before hunting.');
  if(!r.level&&!r.limit&&!r.drop&&!Object.keys(t.needs).length&&S.queue[i+1]&&S.queue[i+1].id!=='rest')warn('May drain all energy. Add Keep Watch next.');
  let count=n;
  for(const [key,qty] of Object.entries(t.needs)){
   const have=stock[key]||0;
   if(have<n*qty){warn('Short '+fmt(n*qty-have)+' '+goods[key][0]);count=min(count,floor(have/qty))}
  }
  for(const [key,qty] of Object.entries(t.needs))stock[key]=(stock[key]||0)-count*qty;
  if(hunt||!r.level&&!r.limit)variable=true;
  if(hunt||!r.level&&!r.limit)return;
  if(t.out)stock[t.out]=(stock[t.out]||0)+count*(t.yield||1);
  if(t.side)stock[t.side]=(stock[t.side]||0)+count;
  if(field)xp[field]=(xp[field]||0)+count*t.xp;
  const spent=i===0&&lead()&&S.task===r.id&&S.mode!=='idle'?S.progress:0;
  const work=max(0,workAttempts(count,repeatChance(t)/100)*duration(t)-spent);
  ms+=work;if(energy>=0&&energy<work&&S.queue[i+1]?.id!=='rest')warn('Low energy · Add Keep Watch before this step.');energy-=work
 });
 const totals=Object.keys(xp).map(k=>[k,xp[k]-(S.fields[k]||0)]).filter(([,gain])=>gain>0);
 const gains=totals.map(([k,gain])=>k+' +'+fmt(min(gain,max(0,base(99)-(S.fields[k]||0))))).join(' · ');
 const estimate=ms?'~'+reserveText(round(ms))+' '+(variable?'estimated work on counted steps':'estimated work')+' · Excludes travel, deposits, hunts & camp':S.queue.every(r=>raids[r.id])?'Hunt duration varies with combat and loot rolls.':S.queue.every(r=>r.id==='rest')?'Camp refills HP and energy in up to one hour.':'Work time depends on available supplies.';
 return '<div class="estimate">'+estimate+(gains?'<div class="xp">'+gains+' XP</div>':'')+(flags.length?'<div class="amber">'+flags.slice(0,3).join('<br>')+(flags.length>3?'<br>+'+(flags.length-3)+' more checks':'')+'</div>':'')+'</div>'
}


function libraryPanel(){
 const row=(a,i,saved=false)=>'<div class="preset"><div class="grow"><b>'+esc(a.name)+'</b><small>'+a.steps.slice(0,4).map(r=>jobs[r.id].skill+(r.limit?' ×'+r.limit:r.level?' Lv '+r.level:r.drop?' ◆':' ∞')).join(' → ')+(a.steps.length>4?' +'+(a.steps.length-4):'')+'</small></div>'+action('Append',saved?'q-load':'q-preset',i,S.queue.length+a.steps.length>100)+(saved?action('Delete','q-delete',i):'')+'</div>';
 return '<div class="planTop"><h3>Route library</h3>'+action('Back to queue','q-library')+'</div><p class="planHelp">Append a fresh copy after your current steps. Saved routes remember targets, without progress or tutorial actions.</p>'+
 (S.queue.length?'<div class="routeSave"><input id="routeName" maxlength="28" value="'+esc(routeName)+'" aria-label="Route name" placeholder="Name this queue">'+action('Save route','q-save','',S.routes.length>=12)+'</div>':'')+
 '<div class="ribbon">YOUR ROUTES · '+S.routes.length+' / 12</div>'+(S.routes.map((a,i)=>row(a,i,true)).join('')||'<p>Add steps to your queue, then save it here to use again.</p>')+
 '<div class="ribbon">READY TO PLAN</div>'+presetRoutes.map((a,i)=>row(a,i)).join('')+
 '<p class="planHelp">Deposit your last haul from Bag to use food in Inventory or forge a weapon in Equipment.</p>'
}
function queuePanel(){
 if(routeLibrary)return libraryPanel();
 const row=lead(),busy=S.trip||S.passage||S.rebirth||world.stats().rising;
 if(editStep&&!S.queue.includes(editStep))setDraft(planned,selectedArea);
 const rows=S.queue.map((a,i)=>{
  const {id,place}=a,fixed=row&&i===0;
  const btn=(op,key,txt,disabled)=>'<button data-op="q-'+op+'" data-key="'+i+'" title="'+txt+'" aria-label="'+txt+'" '+(disabled?'disabled':'')+'>'+key+'</button>';
  return '<div class="planRow '+(fixed?'now':a===editStep?'editing':'')+'"><span>'+(i+1)+'</span>'+art(jobs[id].img)+'<div class="grow"><b>'+planName(id)+'</b><small>'+station(id,place)+' · '+stepGoal(a)+'</small></div>'+
  (id==='rest'||jobs[id].tool||a.intro?'':btn('edit','✎','Edit goal',fixed))+btn('up','↑','Move up',i<=(row?1:0))+btn('down','↓','Move down',fixed||i===S.queue.length-1)+btn('remove','×','Remove',fixed)+'</div>'
 }).join('');
 const state=S.waiting?'Waiting #'+S.waiting.position:row?S.mode==='paused'?'Paused':S.trip?'Banking':S.mode==='running'?'Running':'Traveling':S.queue.length?'Ready':'';
 return draftForm(jobs[planned])+
 '<div class="planHead"><h3>Queue · '+S.queue.length+' <small class="green">'+state+'</small></h3>'+action('Routes · '+S.routes.length,'q-library')+'</div><div class="planRows">'+(rows||'<div class="planEmpty">Choose an activity above or open Routes for a ready-made plan.</div>')+'</div>'+
 (rows?routeForecast():'')+
 (row&&S.queue.length>1?'<div class="skipLine">'+action('Skip current step','q-skip','',busy)+'</div>':'')+
 '<div class="planFoot">'+action('Browse activities','q-skills')+(row&&S.mode!=='paused'?action('Stop Queue','q-stop','',busy):action(row?'Resume Queue':'Start Queue','q-start','',busy||!S.queue.length))+'</div>'
}
function updateDraft(){
 const id=planned,t=jobs[id],one=id==='rest'||t.tool;
 if($('planQty')&&!$('planQty').reportValidity())return;
 const goal=one||stopMode==='free'||stopMode==='count'?{}:stopMode==='level'?{level:Number(amount)}:{drop:stopMode};
 const limit=one?1:stopMode==='count'?Number(amount):0;
 if(editStep){
  const i=S.queue.indexOf(editStep);
  if(i<0||editStep===lead())return;
  const a=routeStep({id,limit,place:selectedArea,...goal});
  a.done=editStep.done;
  if(a.drop&&a.drop===editStep.drop)a.before=editStep.before;
  S.queue[i]=a;setDraft(id,selectedArea)
 }else if(!addStep(id,limit,selectedArea,goal))return;
 save();paintQueue();drawPanel();
 const rows=panel.querySelector('.planRows');rows.scrollTop=rows.scrollHeight
}
function routeCommand(op,k){
 const i=Number(k),r=S.queue[i];
 if(op==='q-fight'||op==='q-rats'){
  mod.close();return op==='q-rats'?select('pack',homeOf('pack')):select(riskSite.id,riskSite.site,true)
 }
 if(op==='q-guide')return openPage('lesson');
 if(op==='q-browse'){book='gather';expanded='';searchJobs='';return openPage('skills')}
 if(op==='q-dismiss'||op==='q-rewards'){
  S.intro='hidden';save();paint();if(op==='q-rewards')openPage('journal');return
 }
 if(op==='q-begin'){
  if(account){mod.close();return order('lesson')}
  sync();
  if(S.mode!=='idle'||S.trip||S.passage||S.destination||S.rebirth||S.queue.length||S.energy<5*minute||world.stats().rising)return drawPanel();
  S.queue=firstSteps.map(id=>routeStep({id,limit:3,intro:true},true));
  S.intro='started';mod.close();startQueue();return
 }
 if(op==='q-add')return updateDraft();
 if(op==='q-skip'){
  if(account)return order('skip');
  const current=lead();sync();
  if(!current||lead()!==current||S.trip||S.rebirth||S.passage||S.queue.length<=1)return;
  record('Skipped · '+jobs[current.id].skill,'Scroll');S.queue.shift();driveQueue();return
 }
 if(op==='q-edit'&&r&&r!==lead()){setDraft(r.id,r.place,r);mod.scrollTop=0}
 if(op==='q-cancel')setDraft(planned,selectedArea);
 if(op==='q-library'){routeLibrary=!routeLibrary;mod.scrollTop=0}
 if(op==='q-save'&&S.routes.length<12&&S.queue.length){
  const name=routeName.trim();
  if(!name||S.routes.some(a=>a.name.toLowerCase()===name.toLowerCase())){
   const input=$('routeName');input.setCustomValidity(name?'Choose a different name':'Name your route');input.reportValidity();return
  }
  S.routes.push({name,steps:readSteps(S.queue)});routeName=''
 }
 if(op==='q-delete'&&S.routes[i]&&confirm('Delete “'+S.routes[i].name+'” from your routes?'))S.routes.splice(i,1);
 if(op==='q-load'||op==='q-preset'){
  const a=(op==='q-load'?S.routes:presetRoutes)[i];
  if(!a||S.queue.length+a.steps.length>100)return;
  const rows=readSteps(a.steps).filter(r=>!jobs[r.id].tool||!S.ownedTools.includes(r.id)&&!inPack(r.id,'tool')&&!S.queue.some(s=>s.id===r.id));
  if(!rows.length)return toast('Tools already owned or queued');
  S.queue.push(...rows);routeLibrary=false;editStep=null
 }
 if(op==='q-more')allRanks=!allRanks;
 if(op==='q-clear')searchJobs='';
 save();paintQueue();drawPanel()
}
panel.addEventListener('input',e=>{
 const el=e.target;
 if(el.id==='routeName'){routeName=el.value;el.setCustomValidity('')}
 if(el.id==='jobSearch'){
  searchJobs=el.value;
  const pos=el.selectionStart;
  drawPanel();$('jobSearch').focus({preventScroll:true});$('jobSearch').setSelectionRange(pos,pos)
 }
});
panel.addEventListener('change',e=>{
 if(e.target.id!=='stopGoal')return;
 stopMode=e.target.value;
 amount=String(stopMode==='level'?fieldRank(jobs[planned])+1:(editStep?.done||0)+(raids[planned]?3:10));drawPanel()
});
function jobSearchResults(){
 const query=searchJobs.trim().toLowerCase(),ids=choices(book).flatMap(id=>book==='hunt'?[id]:workChoices(id));
 const match=ids.filter(id=>{
  const t=jobs[id];
  return [id,t.skill,t.title,fields[id],station(id),goods[t.out]?.[0],t.siteName,groupLabel(siteKey(id))].join(' ').toLowerCase().includes(query)
 });
 return '<p class="planHelp">'+(match.length?match.length+' results in '+book+(match.length>30?' · Showing first 30':''):'No matches in '+book+'. Try a different tab.')+'</p>'+match.slice(0,30).map(id=>activityEntry(id)).join('')
}
function rankedList(ids){
 const visible=ids.filter(id=>raids[id]?levelGap(id)<=0:!fieldLocked(jobs[id]));
 const next=ids.find(id=>!visible.includes(id));
 const rows=allRanks?ids:visible;
 return rows.map(id=>activityEntry(id)).join('')+(next?'<div class="planFoot"><small class="amber">'+(allRanks?'All levels':raids[next]?'Higher risk · '+planName(next):'Next · '+gradeName(next))+'</small>'+action(allRanks?'My level':'Show all levels','q-more')+'</div>':'')
}

let riskSite;
function riskPanel(){
 const {id}=riskSite;
 return '<div class="ribbon">'+threat(id)+' · YOUR COMBAT LEVEL '+trained()+'</div>'+entry(jobs[id].img,planName(id),detail(id))+
 '<p>You have '+S.hp+' / '+maxHealth()+' HP. '+(supplyReady()?fmt(S.bag[S.slot])+' × '+goods[S.slot][0]+' slotted.':'Slot food in Inventory for automatic healing.')+' Defeat stops your work until you respawn in the graveyard.</p>'+
 '<div class="planFoot">'+action('Inventory','vault')+(trained()===1?action('Hunt Lv 1 rats','q-rats'):'')+action('Hunt anyway','q-fight')+'</div>'
}
