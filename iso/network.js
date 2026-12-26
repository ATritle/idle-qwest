const peers=new Map();
let realmStatus='Connecting',realmConflict=false,realmExit=false,lastStored=account?.saved,sequence=0;
const pageKey=account?.tab;
function packet(data){return JSON.stringify({id:account?.id,tab:pageKey,...data})}
async function requestRealm(path,body,keepalive=false){
 const resp=await fetch(path,{method:'POST',headers:{'Content-Type':'application/json'},body,keepalive,signal:AbortSignal.timeout(15000)});
 const result=await resp.json();
 if(!resp.ok)throw Object.assign(new Error(result.error),{status:resp.status});
 return result
}
// Only player decisions cross the wire. Progress, clock and queue ownership
// are read from the server. Serialize commands with polling to avoid rollback.
let link=Promise.resolve(),uiSnapshot='',statusAt=0,sceneSync=false,pending=0;
let occupancy=realmBoot?.spots||{},openLevel=realmBoot?.cutoff||50;
const orderIntent=({id,limit,place,drop,level})=>({id,limit,place,drop,level});
function userChoices(){
 return {plan:{rows:S.queue.map(orderIntent)},routes:{routes:S.routes.map(r=>({name:r.name,steps:r.steps.map(orderIntent)}))},prefs:{sound:S.sound,reduced:S.reduced},dismiss:{hidden:S.intro==='hidden'},read:{read:!S.journal.unread}}
}
function markRealm(){
 if(!account||realmExit||realmConflict||sceneSync||!uiSnapshot)return;
 const choices=userChoices();
 for(const [op,value] of Object.entries(choices)){
  if(JSON.stringify(value)===JSON.stringify(uiSnapshot[op]))continue;
  if(op==='read'||op==='dismiss'){if(Object.values(value)[0])order(op)}
  else order(op,'',value)
 }
 uiSnapshot=choices
}
function order(op,key='',args={}){
 if(!account||realmExit||realmConflict)return;
 const command={op,key,...args};pending++;
 link=link.then(async()=>{
  if(realmConflict||realmExit)return false;
  try{
   const data=await requestRealm('/action',packet({seq:++sequence,command}));
   applyRealm(data,true);return true
  }catch(e){
   if(e.status===422){toast(e.message);return false}
   if(e.status===429)sequence--;
   brokenRealm(e);return false
  }
 }).finally(()=>pending--);
 return link
}
async function storeRealm(){return order('checkpoint')}
function leaveRealm(){
 if(account&&!realmExit&&!realmConflict)navigator.sendBeacon('/leave',new Blob([packet({})],{type:'application/json'}))
}
function brokenRealm(e){
 if(e.status===503){realmConflict=true;location.reload();return}
 if(e.status===409||e.status===401){
  realmConflict=true;peers.clear();realmStatus='Reload';toast(e.message)
 }else realmStatus='Reconnecting';
 realmBadge()
}
function renderLine(){
 if(!account)return;
 const banner=$('explainer'),waiting=S.waiting;
 banner.classList.toggle('inLine',!!waiting);
 if(waiting){
  banner.hidden=false;
  banner.innerHTML=art(current().img)+'<div><b>'+current().skill+' · 3/3 working</b><small>Waiting #'+waiting.position+' · Starts automatically · No energy cost</small></div>'+action('Leave line','leaveLine')
 }else if(S.travelEnd&&!S.trip){
  banner.hidden=false;banner.innerHTML=icon('MapPin')+'Walking · '+current().skill+'<button id="abort">Cancel</button>'
 }
 for(const node of document.querySelectorAll('.node[data-site]')){
  const info=occupancy[node.dataset.site],level=Number(node.dataset.level||0);
  const text=info?.count?(level>=openLevel?info.count+' here':info.count+'/3'+(info.line?' +'+info.line:'')):'';
  if(node.dataset.load!==text)node.dataset.load=text;
  node.classList.toggle('atLimit',!!info&&info.count>=3&&level<openLevel)
 }
}
function applyRealm(data,command=false){
 const {view,players,spots,saved,cutoff,events}=data;
 if(!view)return;
 sceneSync=true;
 try{
  const prev=S,move=prev.zone!==view.zone||prev.station?.key!==view.station?.key||prev.travelEnd!==view.travelEnd||prev.task!==view.task;
  const changed=move||prev.mode!==view.mode||!!prev.trip!==!!view.trip||!!prev.rebirth!==!!view.rebirth||!!prev.waiting!==!!view.waiting;
  const outfit=JSON.stringify([prev.look,prev.worn,prev.overlay,prev.enchanted])!==JSON.stringify([view.look,view.worn,view.overlay,view.enchanted]);
  const delta=(view.tracking.tasks[view.task]?.cycles||0)-(prev.tracking.tasks[view.task]?.cycles||0);
  const bonus=(view.tracking.tasks[view.task]?.bonus||0)-(prev.tracking.tasks[view.task]?.bonus||0);
  const report=view.journal.reports[0];
  const newReport=report&&report.at!==prev.journal.reports[0]?.at;
  const ready=Object.keys(view.journal.awards).filter(k=>!prev.journal.awards[k]);
  const oldPlan=S.queue;
  S=view;
  if(!S.trip&&!prev.trip&&prev.zone===S.zone&&!S.rebirth)S.pos=prev.pos;
  if(!changed&&!S.trip)S.destination=prev.destination;
  // Preserve row references used by the pencil editor across background updates.
  if(editStep&&oldPlan.includes(editStep)){
   const other=S.queue[oldPlan.indexOf(editStep)];
   editStep=other?.id===editStep.id?other:null
  }
  tab=category(current());uiSnapshot=userChoices();occupancy=spots;openLevel=cutoff;
  peers.clear();for(const p of players)peers.set(p.id,p);
  // A catch may finish the final queued cycle or start a bank trip. Cue it
  // against the previous rod before replacing the scene.
  const landed=(view.tracking.tasks[prev.task]?.cycles||0)-(prev.tracking.tasks[prev.task]?.cycles||0);
  if(!newReport&&prev.mode==='running'&&siteKey(prev.task)==='fish'&&landed>0&&landed<10)world.caught();
  if(prev.rebirth&&!S.rebirth)world.revive();
  else if(changed)world.reconcile();
  if(outfit)world.dress();
  if(JSON.stringify(prev.tools)!==JSON.stringify(S.tools))world.refreshTool();
  world.health();
  if(!newReport)for(const [type,b,val] of events||[]){
   if(type==='smith'||(S.mode==='running'&&raids[S.task]&&b.id===S.task))world.cue(type,b,val)
  }
  if(delta>0&&!newReport&&delta<10)floating(current(),delta,bonus,(S.tracking.tasks[S.task]?.buddyItems||0)-(prev.tracking.tasks[S.task]?.buddyItems||0));
  const caught=!newReport&&wildKeys.find(k=>S.wild.book[k].caught&&!prev.wild.book[k].caught);
  if(caught)announceCatch(caught);
  if(data.message)toast(data.message);
  else if(ready.length&&!newReport)toast('Achievement · '+quests[ready[0]].title);
  lastStored=saved;realmStatus='Server synced';statusAt=performance.now();denServerNow=data.now||Date.now();
  if(command||changed||prev.sanctuary.some((w,i)=>w.done!==S.sanctuary[i]?.done)||delta||newReport||prev.hp!==S.hp||prev.waiting?.position!==S.waiting?.position||prev.trip?.deposited!==S.trip?.deposited||prev.wild.active!==S.wild.active||prev.xp!==S.xp||prev.slot!==S.slot||prev.bag[prev.slot]!==S.bag[S.slot])paint();
  else{updateTime();renderLine()}
  if(newReport&&!mod.open&&!S.rebirth){offlineMsg=report;openPage('offline');order('read')}
  realmBadge()
 }finally{sceneSync=false}
}
let pulseTimer;
function pulseRealm(){
 clearTimeout(pulseTimer);
 if(realmExit||realmConflict||document.hidden)return;
 link=link.then(async()=>{
  if(realmExit||realmConflict||pending)return;
  try{
   const {x,z,face}=world.presence();
   const reply=await requestRealm('/pulse',packet({x,z,face}));
   if(!realmExit&&!realmConflict)applyRealm(reply)
  }catch(e){peers.clear();brokenRealm(e);if(!e.status&&e.name!=='TypeError')console.error(e)}
 }).finally(()=>{
  clearTimeout(pulseTimer);
  pulseTimer=setTimeout(pulseRealm,realmStatus==='Reconnecting'?2500:S.battle||S.trip||S.travelEnd||world.presence().moving?340:S.waiting?700:1150)
 })
}
function onlineClick(op,k){
 if(op==='leaveLine'){order('stop');return true}
 if(op==='import'){toast('Online progress is controlled by the server.');return true}
 if(!['partner','bind','upgrade','tonic','drink','renew','slot','unslot','use','sell','all','wear','temper','remove','salvage','forge','r-up','r-pin','r-claim','r-socket','t-wear','j-claim'].includes(op))return false;
 if(op==='salvage'&&!confirm('Salvage this item for shards?'))return true;
 order(op,k);return true
}


function realmBadge(){
 const button=$('realmButton');if(!button)return;
 const bad=realmConflict||realmStatus==='Reconnecting';
 button.classList.toggle('warning',bad);
 button.textContent=account?(bad?realmStatus:(peers.size+1)+' online'):'Sign in';
 button.title=account?'@'+account.name+' · '+realmStatus:'Play online or create an account';
 if($('realmDialog').open&&account&&$('syncInfo'))drawRoster()
}
function realmForm(join){
 const pane=$('realmPane');
 pane.innerHTML='<div class="ribbon">Hollow Crypt · Shared world</div><h3>'+(join?'Create an account':'Return to your adventure')+'</h3>'+
 '<p>Keep one character on this server. Other players see your handle, level, outfit, location and current activity.</p>'+
 '<form id="realmForm"><label>Public handle<input name="handle" required minlength="3" maxlength="14" autocomplete="username" pattern="[A-Za-z][A-Za-z0-9_]{2,13}" placeholder="Letters, numbers and _"></label>'+
 '<label>Password<input type="password" name="pass" required minlength="12" maxlength="128" autocomplete="'+(join?'new':'current')+'-password" placeholder="At least 12 characters"></label>'+
 (join?(realmBoot.inviteOnly?'<label>Invitation code<input name="invite" required maxlength="24" autocomplete="off"></label>':'')+'<p>Everyone starts fresh. The server tracks rewards, time and waiting lines.</p>':'')+
 '<div id="realmError" role="alert"></div><div class="realmButtons"><button class="btn" type="button" id="realmSwitch">'+(join?'I have an account':'Create account')+'</button><button type="submit" class="btn realmGold">'+(join?'Create & play':'Sign in')+'</button></div></form>';
 $('realmSwitch').onclick=()=>realmForm(!join);
 $('realmForm').onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,button=form.querySelector('[type="submit"]');
  if(button.disabled)return;
  const input=new FormData(form);button.disabled=true;$('realmSwitch').disabled=true;
  $('realmError').textContent='Connecting…';
  try{
   sync();save();
   await requestRealm(join?'/register':'/login',JSON.stringify({name:input.get('handle'),pass:input.get('pass'),invite:input.get('invite')?.trim()}));
   location.reload()
  }catch(err){if(form.isConnected){$('realmError').textContent=err.status?err.message:'Could not reach this realm.';button.disabled=false;$('realmSwitch').disabled=false}}
 }
}
function drawRoster(){
 const saved=lastStored?new Date(lastStored).toLocaleTimeString():'Waiting for first save';
 $('syncInfo').textContent=realmStatus+' · '+saved;
 $('realmError').textContent=realmConflict?'This session has ended. Reload to continue from the server.':realmStatus==='Reconnecting'?'Waiting for the server. Progress will refresh when connected.':'';
 $('realmCommit').textContent=realmConflict?'Reload':'Save now';
 $('realmTitle').textContent='Hollow Crypt · '+(peers.size+1)+' online';
 const list=[...peers.values()].sort((a,b)=>Number(b.zone===S.zone)-Number(a.zone===S.zone));
 const html=list.map(p=>{
  const nearby=p.zone===S.zone,task=p.waiting?'Waiting #'+p.waiting:Object.hasOwn(jobs,p.job)?jobs[p.job].skill:p.moving?'Walking':'Idle';
  return '<div class="rosterRow">'+art([21,10,38][p.look.primary])+'<div class="grow"><b>@'+esc(p.user)+' · Lv '+p.level+'</b><small>'+realmNames[p.zone]+' · '+task+'</small></div>'+(nearby?'<button class="btn" data-locate="'+p.id+'">Locate</button>':'')+'</div>'
 }).join('')||'<p>You’re the first adventurer here. Friends on this server appear in this list when they sign in.</p>';
 if($('roster').innerHTML!==html)$('roster').innerHTML=html
}
function showReport(){
 const pane=$('realmPane');
 pane.innerHTML='<form id="bugForm"><h3>Report a bug</h3><p>What happened, and what did you expect? Your handle, area, activity and beta build are attached. Please leave out passwords and personal details.</p><textarea required minlength="8" maxlength="1200" rows="6" aria-label="Bug description" placeholder="I was gathering at…"></textarea><div id="bugResult" role="status"></div><div class="realmButtons"><button type="button" class="btn" id="backRoster">Back</button><button class="btn realmGold" type="submit">Send report</button></div></form>';
 $('backRoster').onclick=showAccount;
 const form=$('bugForm'),button=form.querySelector('[type=submit]'),message=$('bugResult'),input=form.querySelector('textarea');
 input.focus();
 form.onsubmit=async e=>{
  e.preventDefault();if(button.disabled)return;
  button.disabled=true;message.textContent='Sending…';
  try{
   const {number}=await requestRealm('/report',packet({body:input.value}));
   message.textContent='Report #'+number+' received. Thank you!';input.readOnly=true;button.hidden=true
  }catch(e){message.textContent=e.status?e.message:'Connection lost. Try again.';button.disabled=false}
 }
}
function showAccount(){
 const d=$('realmDialog');
 if(!account)realmForm(false);
 else{
  $('realmPane').innerHTML='<div class="ribbon" id="realmTitle"></div><div class="rosterRow self">'+art(21)+'<div class="grow"><b>@'+esc(account.name)+' · Lv '+lv()+'</b><small id="syncInfo"></small></div><button class="btn" id="realmCommit"></button></div>'+
   '<div id="realmError" role="alert"></div><div id="roster"></div><small>Each spot holds 3 adventurers. Full spots use a waiting line. Hunts at level '+openLevel+' and above have no limit. Tasks continue while you’re away.</small>'+(account.legacy?'<a href="/legacy" download>Download Phase 5 offline character</a>':'')+'<small>Use Locate to pan to other adventurers.</small><div class="realmButtons"><button class="btn" id="reportBug">Report a bug</button><button class="btn" id="realmOut">Sign out</button></div>';
  drawRoster();
  $('roster').onclick=e=>{
   const p=peers.get(Number(e.target.dataset.locate));if(p&&p.zone===S.zone){world.locatePeer(p);d.close()}
  };
  $('reportBug').onclick=showReport;
  $('realmCommit').onclick=async()=>{
   if(realmConflict)return location.reload();
   sync();save();if(await storeRealm())toast('Progress saved to the realm')
  };
  $('realmOut').onclick=async e=>{
   const button=e.currentTarget;button.disabled=true;
   sync();save();
   if(!realmConflict&&!await storeRealm()){button.disabled=false;return}
   try{realmExit=true;await requestRealm('/logout',packet({}));location.reload()}
   catch(err){realmExit=false;button.disabled=false;brokenRealm(err);if(!realmConflict)pulseRealm()}
  }
 }
 if(!d.open)d.showModal()
}
function connectRealm(){
 if(!realmBoot)return;
 $('satchel').insertAdjacentHTML('afterend','<button type="button" id="realmButton"></button>');
 document.body.insertAdjacentHTML('beforeend','<dialog id="realmDialog"><div class="modhead"><h2>'+icon('Compass')+' Realm</h2><button class="ico" id="realmClose" aria-label="Close realm">'+icon('X')+'</button></div><div id="realmPane"></div></dialog>');
 const version=document.createElement('small');version.id='betaVersion';version.textContent='Beta '+realmBoot.version;
 $('realmDialog').querySelector('h2').append(version);
 $('realmButton').dataset.build=version.textContent;
 $('realmButton').onclick=showAccount;$('realmClose').onclick=()=>$('realmDialog').close();
 $('realmDialog').onclose=()=>{$('realmPane').replaceChildren()};
 realmBadge();
 if(!account)return;
 if(offlineMsg&&page==='offline')order('read');
 addEventListener('pagehide',leaveRealm);
 addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
 uiSnapshot=userChoices();document.addEventListener('visibilitychange',()=>{if(document.hidden)leaveRealm();else pulseRealm()});
 pulseRealm()
}
