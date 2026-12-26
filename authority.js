// Node-only rules adapter, appended to the same rules used by standalone play.
const owns=(obj,k)=>typeof k==='string'&&Object.hasOwn(obj,k);
function requireAction(ok,reason='That action is unavailable.'){
 if(!ok)throw Object.assign(new Error(reason),{status:422})
}
const nothing=()=>{};
let player,serial=0;
const world={go:sendToStation,cancel:release,reset:nothing,health:nothing,dress:nothing,refreshTool:nothing,stats:()=>({})};
const mod={close:nothing},paint=nothing,tone=nothing,drawPanel=nothing,confirm=()=>true;
save=sync=updateVitals=nothing;toast=msg=>{if(player)player.message=msg};
rollBattle=rewardRoll=wildRoll=random;
const resolveAttack=exchange;
world.cue=(type,b,value)=>{
 if(Date.ms-player.seen<4500){
  const events=player.events??=[];events.push([type,{...b},value]);if(events.length>12)events.shift()
 }
};
exchange=(t,b,time)=>resolveAttack(t,b,time,false);
catching=true;
const roomsByZone=new Map(realms.map(zone=>[zone,zone?[{x:0,z:0,i:zone}]:layout.map(([x,z],n)=>({x,z,i:cryptIndex(n)}))]));
const stationList=[];
for(const [zone,rooms] of roomsByZone){
 let index=0;
 for(const room of rooms)for(const [job,x,z] of siteSets[room.i]){
  stationList.push({zone,index,key:zone+'/'+index,place:room.i,job,x:room.x+x,z:room.z+z});index++
 }
}
const positions=new Map(stationList.map(v=>[v.key,v]));
function stationFor(task,place,index){
 requireAction(owns(jobs,task),'Unknown activity.');
 const node=nodeAt(task);
 if(place==null)place=homeOf(task);
 requireAction(Number.isInteger(place));
 const site=stationList.find(v=>v.place===place&&v.job===node&&(index==null||index===v.index));
 requireAction(site,'Choose a valid activity spot.');return site
}
function focusPlayer(p,now){
 player=p;S=p.game;Date.ms=now;tripReport=p.away||null;offlineMsg=null
}
function spawn(name,now){
 Date.ms=now;
 S={...fresh(),name,created:now,stamp:now,zone:0,mapVersion:3,materialVersion:1,roostVersion:1,pondVersion:1,curve:2,balanceVersion:1,guild:{tier:1,items:{}},intro:'new'};
 restoreGear(S);loadProgress(S);loadTools(S);lifeInit(S);loadIdle(S);loadQueue(S);
 delete S.rng;delete S.rewardRng;
 record('Entered the Hollow Crypt','MapPin');checkJournal();return S
}
function release(){
 S.station=null;S.travelEnd=0;S.destination=null;S.waiting=null;S.ticket=null;S.target=null
}
function stopWork(reason=''){
 S.mode='idle';S.progress=0;S.battle=null;S.reason=reason;S.queueOn=false;S.queueEnded=0;release()
}
function sendToStation(task,place,index){
 const site=stationFor(task,place,index),changed=S.zone!==site.zone;
 const from=changed?roomsByZone.get(site.zone)[0]:S.pos||roomsByZone.get(S.zone)[0];
 const ms=1200*Number(changed)+max(600,Math.ceil(Math.hypot(from.x-site.x,from.z-site.z)*205));
 S.zone=site.zone;S.task=task;S.pos={x:from.x,z:from.z};S.target=site.index;
 S.destination={x:site.x,z:site.z};S.station=site;S.travelEnd=Date.now()+ms;
 S.mode='idle';S.stamp=Date.now();S.reason='';S.ticket=S.waiting=null
}
function lineUp(at){
 S.destination=null;S.travelEnd=0;S.mode='idle';S.stamp=at;
 S.ticket={at,seq:++serial};S.waiting={position:1};S.reason='Waiting for a spot'
}
function finite(s){return !(raids[s.task]&&bestiary[s.task][0]>=uncapped)}
function promote(all,now){
 const occupied=new Map(),waiting=[];
 for(const p of all){
  const s=p.game;
  if(!s.station||s.trip)continue;
  if(s.mode==='running')occupied.set(s.station.key,(occupied.get(s.station.key)||0)+1);
  else if(s.ticket)waiting.push(p)
 }
 waiting.sort((a,b)=>a.game.ticket.at-b.game.ticket.at||a.game.ticket.seq-b.game.ticket.seq);
 const lines=new Map();
 for(const p of waiting){
  focusPlayer(p,now);
  const key=S.station.key,n=occupied.get(key)||0;
  if(n>=3&&finite(S)){
   const rank=(lines.get(key)||0)+1;lines.set(key,rank);
   S.waiting={position:rank};S.stamp=now;continue
  }
  const why=unavailable(current());
  if(why){stopWork(why);continue}
  occupied.set(key,n+1);
  S.mode='running';S.waiting=S.ticket=null;S.stamp=now;S.reason='';
  if(raids[S.task])S.battle??=nextDuel(current());
  record(current().title,current().img,0,now)
 }
 return {occupied,lines}
}
function settle(now){
 if(S.rebirth){release();S.zone=11;S.pos={x:0,z:0};return}
 if(S.trip)return;
 if(S.queueOn&&S.queueEnded){
  Date.ms=S.queueEnded;moveQueue()
 }else if(!S.queueOn&&S.mode==='idle'&&!S.travelEnd&&!S.waiting)release()
}
function advancePerson(p,to){
 focusPlayer(p,to);const wasTrip=S.trip;
 if(!p.away&&to-p.seen>6000&&(S.mode==='running'||S.trip||S.queueOn||S.travelEnd)){
  p.before=Object.keys(S.journal.awards);tripReport=p.away=startReport(to-p.seen)
 }
 if(S.travelEnd&&S.travelEnd<=to){
  const site=S.station;
  S.pos={x:site.x,z:site.z};lineUp(S.travelEnd)
 }else if(S.trip){
  const old=S.trip;
  advance(min(to,S.stamp+tripLength-old.elapsed),true);
  if(!S.trip){
   if(old.queue){Date.ms=S.stamp;driveQueue(S.stamp)}
   else if(S.mode==='running'&&S.station)lineUp(S.stamp)
  }
 }else if(S.mode==='running'){
  const earned=S.tracking.earned,wins=S.wins;
  advanceWork(to,true);
  if(earned!==S.tracking.earned||wins!==S.wins||S.rebirth)checkJournal()
 }
 settle(to);if(wasTrip&&!S.trip)checkJournal()
}
function wake(p,now){
 focusPlayer(p,now);
 if(!p.away&&S.sanctuary.length&&now-p.seen>=30000){
  p.before=Object.keys(S.journal.awards);tripReport=p.away=startReport(now-p.seen)
 }
 settleDen(now);
 if(p.away){
  if(now-p.seen>=30000){
   p.away.at=now;p.away.away=now-p.seen;
   endReport(p.away,Object.keys(S.journal.awards).filter(k=>!p.before.includes(k)))
  }
  p.away=tripReport=null;delete p.before
 }
 p.seen=now
}
function view(p){
 const {ticket,...visible}=p.game;
 // Destination is a browser path, never a client-supplied proof of arrival.
 visible.destination=null;
 return visible
}
function publicPlayer(p,now){
 focusPlayer(p,now);
 const {x,z}=S.pos||roomsByZone.get(S.zone)[0];
 return {id:p.id,user:p.name,x,z,face:.785,zone:S.zone,level:lv(),look:{...appearance(),partner:activeWild()},moving:!!S.travelEnd,
  site:!S.travelEnd&&!S.trip?S.station?.index:null,job:S.mode==='running'?S.task:'',waiting:S.waiting?.position||0,
  tool:selectedTool(toolCode(current()))?.id,seconds:(duration(current())-S.progress)/1000}
}


// Only intent is accepted. Even saved route copies start without client progress.
function rowsOf(rows){
 requireAction(Array.isArray(rows)&&rows.length<=100);
 return rows.map(r=>{
  requireAction(r&&Object.keys(r).every(k=>['id','place','limit','drop','level'].includes(k)));
  stationFor(r.id,r.place);
  requireAction(Number.isInteger(r.limit)&&r.limit>=0&&r.limit<=999999);
  const step=routeStep(r);
  requireAction(step.level===r.level&&step.drop===r.drop);
  return step
 })
}
const sameGoal=(a,b)=>a&&b&&['id','place','limit','level','drop'].every(k=>a[k]===b[k]);
function setPlan(rows){
 const pool=S.queue.slice(),next=rowsOf(rows);
 if(S.queueOn)requireAction(sameGoal(next[0],pool[0]),'The current step changed. Review the queue.');
 S.queue=next.map(r=>{
  const i=pool.findIndex(s=>sameGoal(r,s));return i<0?r:pool.splice(i,1)[0]
 })
}
function itemAction(op,k,now){
 const n=owns(goods,k)?S.bag[k]||0:0,old=duration(current());
 if(['wear','temper','remove','salvage','forge','t-wear','r-up','r-claim','r-pin','r-socket'].includes(op)){
  if(op==='forge')requireAction(owns(craftBook,k)||owns(trophyPlans,k));
  else if(op==='t-wear')requireAction(owns(instruments,k));
  else if(op.startsWith('r-'))requireAction(owns(relicBook,k));
  else requireAction(/^[0-9]{1,3}$/.test(k));
  kitAction(op,k);return
 }
 if(op==='j-claim')collectAwards();
 else if(op==='read')S.journal.unread=false;
 else if(op==='dismiss')S.intro='hidden';
 else if(op==='bind'){
  requireAction(S.bag.blade>0&&!S.enchanted);S.enchanted=true;S.bag.blade--;record('Bound an Iron Sword',10)
 }else if(op==='upgrade'){
  const prices={wood:80,mine:100,fish:85,herb:75};
  requireAction(owns(prices,k)&&S.gold>=prices[k]&&!S.bought.includes(k));
  S.gold-=prices[k];S.bought.push(k);record('Upgraded '+fields[k],jobs[k].img)
 }else if(op==='tonic'){
  requireAction(S.gold>=35);S.gold-=35;S.bag.pot=(S.bag.pot||0)+1;logFind('goods','pot',1);record('Bought a Blood Tonic',13)
 }else if(op==='drink'||op==='renew'){
  requireAction(owns(brews,k));
  if(op==='drink')drinkBrew(k,now);
  else{const stat=brews[k].stat;if(S.autoBrew[stat]===k)delete S.autoBrew[stat];else S.autoBrew[stat]=k}
 }else if(op==='slot'){requireAction(n>0&&owns(healing,k));S.slot=k}
 else if(op==='unslot')S.slot=null;
 else if(op==='use')requireAction(n>0&&useSupply(k,now),'No supply needed.');
 else if(op==='sell'||op==='all'){
  requireAction(n>0);const qty=op==='all'?n:1;
  S.gold+=qty*saleValue(k);S.bag[k]-=qty;record('Sold '+qty+' '+goods[k][0],goods[k][1])
 }else if(op==='donate'){
  requireAction(n>0&&owns(goals,k));
  const g=S.guild,q=min(n,goals[k]-(g.items[k]||0));S.bag[k]-=q;g.items[k]=(g.items[k]||0)+q;
  if(Object.keys(goals).every(id=>g.items[id]===goals[id])){g.tier++;g.items={}}
  record('Donated '+q+' '+goods[k][0],goods[k][1])
 }else requireAction(false,'Unknown command.');
 if(duration(current())!==old)S.progress=round(S.progress*duration(current())/old)
}
function command(p,c,now){
 focusPlayer(p,now);
 requireAction(c&&typeof c.op==='string'&&Object.keys(c).every(k=>['op','key','place','index','rows','routes','name','look','overlay','sound','reduced'].includes(k)));
 const {op,key:k=''}=c;requireAction(typeof k==='string'&&k.length<=80);
 if(op==='checkpoint')return;
 if(op==='prefs'){
  requireAction(typeof c.sound==='boolean'&&typeof c.reduced==='boolean');S.sound=c.sound;S.reduced=c.reduced;return
 }
 if(op==='respawn'){
  requireAction(S.rebirth);S.rebirth=false;S.hp=maxHealth();S.reason='';record('Rose from the grave at Stillbell','Sparkles');return
 }
 requireAction(!S.rebirth||op==='read','Respawn first.');
 if(['den-send','den-recall','den-collect'].includes(op))requireAction(sanctuaryAction(op,k,now),'Check your worker, unlocked jobs and inventory.');
 else if(op==='partner')requireAction(chooseWild(k),'Catch that Idlemon first.');
 else if(op==='plan')setPlan(c.rows);
 else if(op==='routes'){
  requireAction(Array.isArray(c.routes)&&c.routes.length<=12);
  S.routes=c.routes.map(r=>{
   requireAction(typeof r?.name==='string'&&r.name.trim().length&&r.name.length<=28);
   return {name:r.name.trim(),steps:rowsOf(r.steps)}
  })
 }else if(op==='look'){
  requireAction(typeof c.name==='string'&&c.name.trim().length&&c.name.length<=14&&c.look&&c.overlay);
  requireAction(!S.battle||c.look.primary===S.look.primary,'Finish combat before changing class.');
  S.name=c.name.trim();restoreGear({...S,look:c.look,overlay:c.overlay});S.hp=min(S.hp,maxHealth())
 }else if(op==='bank'){
  requireAction(!S.trip&&!S.travelEnd&&!S.waiting);
  beginDeposit(now,true)
 }else if(op==='stop'){requireAction(!S.trip);stopWork()}
 else if(op==='pause'||op==='run'&&S.mode==='paused'&&S.queueOn){
  requireAction(!S.trip&&S.station);
  if(S.mode==='paused')lineUp(now);
  else{requireAction(S.mode==='running');S.mode='paused';S.reason='Paused'}
 }else if(op==='start'){
  requireAction(!S.trip);const site=stationFor(k,c.place,c.index);
  const why=unavailable(jobs[k]);requireAction(!why,why);
  if(S.station?.key===site.key&&S.task===k&&S.mode!=='paused')return;
  stopWork();sendToStation(k,site.place,site.index)
 }else if(op==='area'){
  const zone=Number(k);requireAction(!S.trip&&realms.includes(zone)&&zone!==coinhouse);
  stopWork();S.zone=zone;const {x,z}=roomsByZone.get(zone)[0];S.pos={x,z}
 }else if(op==='run'||op==='lesson'||op==='skip'){
  requireAction(!S.trip);
  if(op==='lesson'){
   requireAction(!S.wins&&!S.queue.length&&S.mode==='idle'&&!S.station&&S.energy>=5*minute);
   S.queue=['netShrimp','cookshrimp','pack'].map(id=>routeStep({id,limit:3,intro:true},true));S.intro='started'
  }
  if(op==='skip'){requireAction(S.queueOn&&S.queue.length>1);S.queue.shift()}
  else requireAction(!S.queueOn&&S.queue.length);
  S.queueOn=true;S.queueSkips=0;driveQueue(now)
 }else{
  requireAction(!S.trip||op==='read');itemAction(op,k,now);
  if(S.mode==='running'&&unavailable(current()))stopFor(unavailable(current()),now)
 }
 settle(now);checkJournal()
}
function sessionState(p,now){
 focusPlayer(p,now);
 return {view:view(p),public:publicPlayer(p,now)}
}
// Read-only projection. Unlike a player refresh this never consumes offline reports.
function inspection(p,detail=false){
 const s=p.game;
 const status=s.rebirth?'Fallen':s.trip?'Depositing':s.travelEnd?'Travelling':s.waiting?'Waiting #'+s.waiting.position:s.mode==='running'?'Working':s.mode==='paused'?'Paused':'Idle';
 const summary={level:rank(s.xp),area:realmNames[s.zone],status,activity:s.station?jobs[s.task]?.title:'',seen:p.seen};
 if(!detail)return summary;
 const name=a=>relicsById[a.code]?.[0]||a.code||('Tier '+a.rank+' gear');
 return {...summary,hp:s.hp,gold:s.gold,energy:reserveText(s.energy),xp:s.xp,shards:s.shards,
  bank:Object.entries(s.bag).filter(([,n])=>n>0).map(([k,n])=>[goods[k]?.[0]||k,n]),
  bag:[...s.pack.slots,...(s.pack.pending||[])].map(a=>[a.kind==='gear'?name({code:a.key}):a.kind==='tool'?instruments[a.key]?.name:goods[a.key]?.[0]||a.key,a.n]),
  tools:s.ownedTools.map(id=>instruments[id]?.name||id),
  gear:[...s.worn.filter(Boolean),...s.finds].map(a=>name(a)+(a.plus?' +'+a.plus:'')+(s.worn.includes(a)?' · equipped':'')),
  queue:s.queue.map(step=>jobs[step.id]?.title||step.id)}
}
function migrateTeam(game){
 game.look={...initialLook,...game.look};
 delete game.look.buddy;delete game.idlemon;
 game.wild=readWild(game.wild,game.rng);
 game.sanctuary=readSanctuary(game.sanctuary,game.wild)
}
return {inspection,migrateTeam,tripLength,spawn,advancePerson,command,promote,wake,sessionState,stationFor,stationList,
 restoreSerial:n=>serial=max(serial,n),getSerial:()=>serial};

