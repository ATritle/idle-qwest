// Successful cycles include bonus batches. A zero count uses a skill or
// drop target when present, otherwise it runs until depleted.
let driving=false,catching=false;
function queueLocation(id,i){
 return Number.isInteger(i)&&siteSets[i]?.some(([key])=>nodeAt(id)===key)?i:homeOf(id)
}
function loadQueue(v){
 // Old orders may still point into the crypt. Resume fishing at its new bank.
 if(!S.rebirth&&S.pondVersion!==1){
  if(castsAt[nodeAt(S.task)]&&(S.mode!=='idle'||S.target!=null||S.resumeRoute!=null)){
   if(S.mode==='idle')S.resumeRoute=9;
   S.zone=9;S.pos=S.target=S.destination=null
  }else if(S.zone===9&&S.destination&&S.target!=null){
   S.resumeRoute=9;S.target=S.destination=null
  }
 }
 S.pondVersion=1;
 if(!S.rebirth&&v.roostVersion!==1&&current().roost&&(S.mode!=='idle'||S.target!=null||S.resumeRoute!=null)){
  const place=homeOf(S.task);S.zone=realmOf(place);S.pos=S.target=S.destination=null;
  if(S.mode==='idle')S.resumeRoute=place
 }
 S.roostVersion=1;
 const updated=id=>{
  const key=siteKey(id);
  if(v.materialVersion===1||!jobs[id])return id;
  // Preserve existing inventory and old iron orders when the skill is trained.
  if(key==='mine')return rank(S.fields.Mining)>=15?'ironVein':'mine';
  if(key==='bar')return rank(S.fields.Smithing)>=15?'smeltIron':'bar';
  if(tracks[key]&&key!=='blade')return key;
  return id
 };
 if(v.materialVersion!==1){
  S.task=updated(S.task);
  if(!S.rebirth&&(S.mode!=='idle'||S.target!=null||S.resumeRoute!=null)&&jobs[S.task].gather){
   const target=homeOf(S.task);
   S.zone=realmOf(target);if(S.resumeRoute!=null)S.resumeRoute=target
  }
  S.progress=min(S.progress,duration(current())-1)
 }

 S.queue=readSteps(v.queue,updated,true);
 S.routes=(Array.isArray(v.routes)?v.routes:[]).slice(0,12).filter(a=>typeof a?.name==='string').map(a=>({name:a.name.trim().slice(0,28),steps:readSteps(a.steps)})).filter(a=>a.name&&a.steps.length);
 S.intro=['hidden','started','finished'].includes(v.intro)?v.intro:!S.xp&&!S.wins&&!S.queue.length?'new':'hidden';
 S.queueSkips=Number.isSafeInteger(v.queueSkips)?max(0,v.queueSkips):0;
 S.materialVersion=1;
 S.queueOn=!!(S.queue.length&&v.queueOn&&!S.rebirth);
 if(S.queueOn&&S.mode!=='idle'&&S.queue[0].id!==S.task)S.queueOn=false;
 S.queueEnded=0
}
const lead=()=>S.queueOn?S.queue[0]:null;
function countCycle(t){
 const r=lead();
 if(!r||r.id!==t.id)return false;
 r.done++;
 return goalMet(r)
}
function addStep(id,limit=0,place,goal={}){
 if(!Object.hasOwn(jobs,id)||!Number.isInteger(limit)||limit<0||limit>999999)return false;
 if(jobs[id].tool&&(inPack(id,'tool')||S.ownedTools.includes(id)||S.queue.some(r=>r.id===id)))return false;
 if(S.queue.length>=100){toast('Queue holds 100 steps');return false}
 S.queue.push(routeStep({id,place,limit,...goal}));
 save();paint();return true
}
function queueEnd(time){
 if(S.queueOn){S.queueEnded=time;S.stamp=time}
}
function driveQueue(when=Date.now()){
 if(driving||S.trip||S.rebirth||!S.queueOn)return;
 driving=true;
 try{
  S.queueEnded=0;
  world.cancel();S.mode='idle';S.progress=0;S.battle=null;S.target=null;S.reason='';
  while(S.queue.length){
   const r=S.queue[0],t=jobs[r.id];
   if(r.drop&&r.before==null)r.before=dropCount(r);
   const met=goalMet(r),why=met?'':unavailable(t);
   if(r.intro&&r.id==='pack'&&!met&&!supplyReady()){
    S.queueOn=false;S.reason='Slot food in Inventory, then restart the queue';record(S.reason,'Backpack',0,when);break
   }
   if(why.startsWith('Need ')&&needsDeposit(t)){
    beginDeposit(when,false,true);world.reset();break
   }
   if(why==='Low energy'){
    if(S.queue[1]?.id==='rest'){S.queue.unshift(S.queue.splice(1,1)[0]);continue}
    S.queueOn=false;S.reason='Queue waiting · Keep Watch, then start again';
    record(S.reason,'Zap',0,when);break
   }
   if(why||met){
    if(why&&why!=='Fully rested')S.queueSkips++;
    if(why&&why!=='Fully rested'&&tripReport)tripReport.skips.push(t.skill+' · '+why);
    record(t.skill+' · '+(why?'Skipped · '+why:'Complete'),t.img,0,when);S.queue.shift();continue
   }
   S.task=t.id;tab=category(t);
   world.go(t.id,r.place);
   if(S.destination||S.passage||S.mode==='running')break;
   S.queueOn=false;S.reason='Queue paused · No route to '+t.skill;break
  }
  if(!S.queue.length){S.queueOn=false;S.reason=S.queueSkips?'Queue ended · '+S.queueSkips+' skipped · See log':'Queue complete';record(S.reason,'CircleCheck',0,when)}
  S.stamp=when;save();paint()
 }finally{driving=false}
}
function moveQueue(){
 if(!S.queueOn||!S.queueEnded||S.rebirth)return;
 const when=S.queueEnded;
 const currentRow=S.queue[0];
 // Open-ended orders end on exhaustion. A finite goal keeps its completed
 // cycles, even if the player needs to refill energy and restart later.
 if(S.reason==='Low energy'&&(currentRow.limit||currentRow.drop||currentRow.level)&&!goalMet(currentRow)){
  S.queueEnded=0;driveQueue(when);return
 }
 const r=S.queue.shift();
 if(r.intro)finishLesson(r,when);
 if(!goalMet(r)&&(r.limit||r.drop||r.level)&&r.id!=='rest'){
  S.queueSkips++;
  if(tripReport)tripReport.skips.push(jobs[r.id].skill+' · '+S.reason)
 }
 record(jobs[r.id].skill+' · '+r.done+' cycles · '+S.reason,jobs[r.id].img,0,when);
 driveQueue(when)
}
function startQueue(){
 if(account)return order('run');
 if(S.trip||S.passage||S.rebirth||world.stats().rising||!S.queue.length)return;
 if(S.queueOn&&S.mode==='paused'){pause();return}
 if(S.queueOn)return;
 sync();if(S.rebirth||S.trip)return;
 S.queueSkips=0;S.queueOn=true;driveQueue()
}
function suspendQueue(){
 if(S.trip||driving||catching)return;
 S.queueOn=false;S.queueEnded=0
}
function interruptQueue(){
 if(account)return order('stop');
 if(S.trip||S.rebirth||S.passage)return;
 sync();suspendQueue();stop()
}
function catchUp(){
 const end=Date.now(),gap=end-S.stamp;
 let n=0,changed=false;
 offlineMsg=null;
 tripReport=gap>=30000&&(S.sanctuary.length||!S.rebirth&&(S.trip||S.mode==='running'||S.queueOn||S.destination||S.passage))?startReport(gap):null;
 catching=true;
 try{
  // Each of 100 steps may need a separate trip for inputs and another for outputs.
  for(let i=0;i<303&&!S.rebirth;i++){
   if(S.queueOn&&S.queueEnded){moveQueue();changed=true}
   if(!S.trip&&S.queueOn&&S.mode==='idle'&&!S.destination&&!S.passage)driveQueue(S.stamp);
   const remaining=end-S.stamp;
   if(remaining<=0)break;
   if(S.destination||S.passage){
    world.travelTime(remaining);
    if(S.destination||S.passage)break
   }
   if(!S.trip&&S.mode!=='running'){S.stamp=end;break}
   const trip=S.trip;
   n+=advance(end,true);
   if(trip||S.trip){world.reset();if(S.trip)break;if(trip?.queue||S.destination)continue}
   if(S.rebirth||!S.queueOn||!S.queueEnded)break
  }
  if(!S.passage&&!S.destination&&(S.rebirth||n||changed||raids[S.task]&&gap>0&&S.mode==='running'||S.mode==='idle'&&S.reason))world.reset();
  updateVitals();
  settleDen(end);
  if(tripReport)endReport(tripReport,checkJournal())
 }finally{tripReport=null;catching=false}
 save()
}


// Templates have no progress or lesson side effects. Only a live order
// remembers the number of drops at the moment its hunt actually started.
const dropCount=r=>S.tracking.tasks[r.id]?.drops?.['signature/'+r.drop]||0;
function goalMet(r){
 if(r.level)return fieldRank(jobs[r.id])>=r.level;
 if(r.drop)return r.before!=null&&dropCount(r)>r.before;
 return r.limit>0&&r.done>=r.limit
}
function routeStep(r,live=false){
 const {id,place}=r,t=jobs[id];
 const a={id,place:queueLocation(id,place),limit:r.limit,done:live&&Number.isSafeInteger(r.done)?max(0,r.done):0};
 if(id==='rest'||t.tool)a.limit=1;
 else if(!a.limit){
  if(fields[id]&&t.xp&&Number.isInteger(r.level)&&r.level>=2&&r.level<=99)a.level=r.level;
  if(raids[id]&&signature[id]?.slice(2,4).some(([code])=>code===r.drop)){
   a.drop=r.drop;
   if(live&&Number.isSafeInteger(r.before))a.before=clamp(r.before,0,dropCount(a))
  }
 }
 if(live&&r.intro===true&&['netShrimp','cookshrimp','pack'].includes(id)&&a.limit===3)a.intro=true;
 return a
}
function readSteps(rows,update=id=>id,live=false){
 return (Array.isArray(rows)?rows:[]).slice(0,100).filter(r=>r&&typeof r.id==='string'&&Object.hasOwn(jobs,r.id)&&Number.isInteger(r.limit)&&r.limit>=0&&r.limit<=999999).map(r=>routeStep({...r,id:update(r.id)},live))
}
function finishLesson(r,time){
 if(!goalMet(r))return;
 if(r.id==='cookshrimp'&&!supplyReady()&&S.bag.mealshrimp){
  S.slot='mealshrimp';record('Slotted '+goods[S.slot][0]+' · Automatic healing',goods[S.slot][1],0,time)
 }
 if(r.id==='pack'){
  const index=S.finds.findIndex(a=>a.code==='ashstaff'&&canWear(a));
  if(!S.worn[0]&&index>=0){
   S.worn[0]=S.finds.splice(index,1)[0];record('Equipped '+gearName(S.worn[0]),21,0,time);
   world.dress()
  }
  S.intro='finished'
 }
}

