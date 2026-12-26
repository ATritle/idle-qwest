// The standalone file stays offline. Only the realm server supplies a bootstrap.
const realmBoot=/*REALM_BOOT*/null,account=realmBoot?.user;
const {floor,round,min,max,abs}=Math;
const $=id=>document.getElementById(id), clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const fmt=n=>n.toLocaleString('en-US'), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[n]+'</svg>';
const art=n=>'<i class="art a'+(n===21?[21,10,38][S.look?.primary||0]:n)+'" aria-hidden="true"></i>';
const goods={sigil:['Crypt Seal',16,15],log:['Deadwood',6,3],ore:['Iron Ore',7,5],fish:['Cavefin',5,4],herb:['Nightshade',4,3],board:['Timber',8,10],bar:['Iron Bar',9,18],blade:['Iron Sword',10,72],food:['Roast Cavefin',12,12,25],pot:['Blood Tonic',13,18,45]};
const lands=['Hollow Crypt','Blackvein Mine','Sunken Vault','Cinder Forge','Watchfire Camp','The Ossuary','Drowned Cells','Kingsfall Vault','Rootbound Chapel'];
// [skill, action, icon, environment, seconds, energy, xp, output, materials]
const raids={
 guard:{name:'Bone Guard',pack:['skeleton','skeleton','rat'],pay:9},
 pack:{name:'Plague Rats',pack:['rat','rat','rat','rat','rat'],pay:6},
 mire:{name:'Mire Slimes',pack:['slime','slime','skeleton'],pay:13},
 lord:{name:'Hollow King',pack:['boss','skeleton','skeleton'],pay:55}
};
const recipes={
 guard:['Bone Guard','Hunting Bone Guards',17,0,12,4,32,'ore',{}],
 pack:['Plague Rats','Culling Plague Rats',18,5,10,3,20,'herb',{}],
 mire:['Mire Slimes','Purging Mire Slimes',19,6,13,5,45,'sigil',{}],
 lord:['Hollow King','Battling the Hollow King',20,7,20,8,120,'sigil',{sigil:2}],

 wood:['Woodcutting','Chopping Deadwood',1,8,5,2,12,'log',{}],
 mine:['Mining','Mining Iron Ore',2,1,6,3,18,'ore',{}],
 fish:['Fishing','Fishing for Cavefin',3,2,5,2,14,'fish',{}],
 herb:['Herbalism','Picking Nightshade',4,8,4,1,9,'herb',{}],
 board:['Carpentry','Hewing Timber',8,3,5,2,22,'board',{log:2}],
 bar:['Smelting','Smelting Iron',9,3,6,2,25,'bar',{ore:2,log:1}],
 blade:['Smithing','Forging an Iron Sword',10,3,9,4,55,'blade',{board:1,bar:2}],
 food:['Cooking','Roasting Cavefin',12,4,4,1,15,'food',{fish:1,log:1}],
 pot:['Alchemy','Brewing Blood Tonic',13,4,5,2,20,'pot',{herb:3}],
 rest:['Rest at camp','Resting at Camp',11,4,3,-10,0,null,{}]
};
const jobs=Object.fromEntries(Object.entries(recipes).map(([id,[skill,title,img,land,sec,en,xp,out,needs]])=>[id,{id,skill,title,img,land,sec,en,xp,out,needs}]));
const storage='idlequest.crypt3d.v1',now=Date.now();
const fresh=()=>({version:1,name:'Rowan',created:now,stamp:now,task:'guard',wins:0,enchanted:false,mode:'idle',progress:0,energy:3600000,bankVersion:1,xp:0,gold:120,bag:{food:3},skills:{},log:[],reason:'',bought:[],sound:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches});
let S=fresh(),isNew=true,canSave=true;
function readAdventure(){
 try{
 const v=JSON.parse(account?realmBoot.save:localStorage.getItem(storage));
 if(account&&!v)S.name=account.name;
 if(v&&v.version===1&&Object.hasOwn(jobs,v.task)){S={...S,...v,bankVersion:v.bankVersion};isNew=false}
}catch{canSave=false}
 if(isNew)record('Entered the Hollow Crypt','MapPin');
 tab=category(current())
}
function migrateXP(v){
 if(v.bankVersion===1)return;
 const factor=2;
 S.xp*=factor;
 for(const k of Object.keys(S.skills))S.skills[k]*=factor
}
const lv=()=>rank(S.xp),maxEnergy=()=>day,skill=id=>fields[id]?fieldRank(jobs[id]):rank(S.skills[id]||0),current=()=>jobs[S.task];
function workDuration(seconds,level,trained){
 return round(seconds*1000*max(.6,1-(level-1)*.012-(trained?.15:0)))
}
function duration(t){
 if(t.id==='rest'||raids[t.id])return t.sec*1000;
 return workDuration(t.sec,skill(t.id),S.bought.includes(siteKey(t.id)))
}
function unavailable(t){
 if(t.id==='rest')return S.energy>=maxEnergy()&&S.hp>=maxHealth()?'Fully rested':'';
 if(t.tool&&(S.ownedTools?.includes(t.id)||inPack(t.id,'tool')))return 'Already crafted';
 if(fieldLocked(t))return fieldLocked(t);
 if(S.energy<=0&&!supplyReady())return 'Low energy';
 for(const [k,n] of Object.entries(t.needs))if((S.bag[k]||0)<n)return 'Need '+n+' '+goods[k][0]+(n>1&&['sigil','bar'].includes(k)?'s':'');
 return ''
}
const category=t=>raids[t.id]?'hunt':t.gather?'gather':Object.keys(t.needs).length?'craft':'gather';
let tab=category(current()),feed='log',page='play',toastTimer,fxTime=0,offlineMsg=null;
function save(){if(catching)return;
 if(S.journal){
  const added=checkJournal();
  if(added.length&&!document.hidden&&!S.rebirth)toast('Achievement · '+quests[added[0]].title+(added.length>1?' +'+(added.length-1):''))
 }
 if(typeof markRealm==='function'&&account){markRealm();return}
 try{localStorage.setItem(storage,JSON.stringify(S))}catch{if(canSave)toast('Browser storage unavailable');canSave=false}}
function toast(text){$('toast').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3400)}
function record(text,img='Compass',xp=0,stamp=Date.now()){
 S.log.unshift({text,img,xp,stamp});S.log.length=Math.min(60,S.log.length)
}
function stopFor(reason,clock){
 queueEnd(clock);
 S.mode='idle';S.battle=null;S.reason=reason;S.progress=0;
 record(reason==='Fully rested'?'HP and energy fully restored':current().skill+' stopped · '+reason,reason==='Fully rested'?'CircleCheck':'Info',0,clock)
}
function sync(quiet=false){
 if(account)return;
 if(driving||catching)return;
 const denChange=settleDen(Date.now());
 const trip=S.trip,done=trip?.deposited,state=S.mode,qty=S.bag[S.slot],earned=S.tracking.earned,n=advance(Date.now(),quiet);
 if(S.rebirth&&!S.passage&&!quiet&&state==='running')world.defeat();
 if(trip!==S.trip)world.reset();
 if(!S.trip&&S.queueOn){
  if(S.queueEnded)moveQueue();
  else if(trip?.queue)driveQueue(S.stamp)
 }
 if(denChange||trip!==S.trip||done!==S.trip?.deposited||n||state!==S.mode||qty!==S.bag[S.slot]||earned!==S.tracking.earned){save();paint()}
}
function select(id,site,confirmed=false){
 if(S.trip||S.passage||S.rebirth)return;
 sync();if(S.trip||S.rebirth)return;const t=jobs[id],problem=unavailable(t);
 if(problem){toast(id==='lord'&&problem.includes('Seal')?'Hunt Mire Slimes to earn 2 Crypt Seals':problem==='Low energy'?'Keep Watch at camp or use a supply':problem);return}
 if(!confirmed&&raids[id]&&levelGap(id)>0){riskSite={id,site};return openPage('risk')}
 if(account)return order('start',id,{place:typeof site==='number'?site:site?.i,index:site?.index});
 suspendQueue();world.go(id,site)
}
function pause(){
 if(account)return order('pause');
 sync();if(S.trip||S.rebirth||S.passage)return;if(S.mode==='paused'){if(unavailable(current()))return toast(unavailable(current()));S.mode='running';S.stamp=Date.now()}
 else if(S.mode==='running')S.mode='paused';else return select(S.task);
 save();paint()
}
function stop(){if(account)return order('stop');sync();if(S.rebirth||S.trip)return;suspendQueue();S.battle=null;world.cancel();S.mode='idle';S.progress=0;S.reason='';save();paint()}
