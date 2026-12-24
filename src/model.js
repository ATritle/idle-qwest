const $=id=>document.getElementById(id), clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const fmt=n=>n.toLocaleString('en-US'), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icon=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICONS[n]+'</svg>';
const art=n=>'<i class="art a'+n+'" aria-hidden="true"></i>';
const goods={log:['Deadwood',6,3],ore:['Iron Ore',7,5],fish:['Cavefin',5,4],herb:['Nightshade',4,3],board:['Timber',8,10],bar:['Iron Bar',9,18],blade:['Iron Sword',10,72],food:['Roast Cavefin',12,12,25],pot:['Blood Tonic',13,18,45]};
const lands=['Hollow Crypt','Blackvein Mine','Sunken Vault','Cinder Forge','Watchfire Camp'];
// [skill, action, icon, environment, seconds, energy, xp, output, materials]
const recipes={
 wood:['Woodcutting','Chopping Deadwood',1,0,5,2,12,'log',{}],
 mine:['Mining','Mining Iron Ore',2,1,6,3,18,'ore',{}],
 fish:['Fishing','Fishing for Cavefin',3,2,5,2,14,'fish',{}],
 herb:['Herbalism','Picking Nightshade',4,0,4,1,9,'herb',{}],
 board:['Carpentry','Hewing Timber',8,3,5,2,22,'board',{log:2}],
 bar:['Smelting','Smelting Iron',9,3,6,2,25,'bar',{ore:2,log:1}],
 blade:['Smithing','Forging an Iron Sword',10,3,9,4,55,'blade',{board:1,bar:2}],
 food:['Cooking','Roasting Cavefin',12,4,4,1,15,'food',{fish:1,log:1}],
 pot:['Alchemy','Brewing Blood Tonic',13,4,5,2,20,'pot',{herb:3}],
 rest:['Rest at camp','Resting at Camp',11,4,3,-10,0,null,{}]
};
const jobs=Object.fromEntries(Object.entries(recipes).map(([id,[skill,title,img,land,sec,en,xp,out,needs]])=>[id,{id,skill,title,img,land,sec,en,xp,out,needs}]));
const storage='idlequest.hollow.v1',now=Date.now();
const fresh=()=>({version:1,name:'Rowan',created:now,stamp:now,task:'wood',mode:'running',progress:0,energy:100,xp:0,gold:120,bag:{},skills:{},log:[],reason:'',bought:[],sound:false,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches});
let S=fresh(),isNew=true,canSave=true;
try{
 const v=JSON.parse(localStorage.getItem(storage));
 if(v&&v.version===1&&jobs[v.task]){S={...S,...v};isNew=false}
}catch{canSave=false}
const rank=n=>1+Math.floor((Math.sqrt(1+8*n/100)-1)/2),base=lv=>50*lv*(lv-1);
const lv=()=>rank(S.xp),maxEnergy=()=>100+5*(lv()-1),skill=id=>rank(S.skills[id]||0),current=()=>jobs[S.task];
function duration(t){
 if(t.id==='rest')return 3000;
 return Math.round(t.sec*1000*Math.max(.6,1-(skill(t.id)-1)*.025-(S.bought.includes(t.id)?.15:0)))
}
function unavailable(t){
 if(t.id==='rest')return S.energy>=maxEnergy()?'Energy full':'';
 if(S.energy<t.en)return 'Low energy';
 for(const [k,n] of Object.entries(t.needs))if((S.bag[k]||0)<n)return 'Need '+n+' '+goods[k][0];
 return ''
}
let tab=Object.keys(current().needs).length?'craft':'gather',feed='log',page='play',toastTimer,fxTime=0,offlineMsg=null;
function save(){try{localStorage.setItem(storage,JSON.stringify(S))}catch{if(canSave)toast('Browser storage unavailable');canSave=false}}
function toast(text){$('toast').textContent=text;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').textContent='',3400)}
function record(text,img='Compass',xp=0,stamp=Date.now()){
 S.log.unshift({text,img,xp,stamp});S.log.length=Math.min(60,S.log.length)
}
function stopFor(reason,clock){
 S.mode='idle';S.reason=reason;S.progress=0;
 record(reason==='Energy full'?'Energy fully restored':current().skill+' stopped · '+reason,reason==='Energy full'?'CircleCheck':'Info',0,clock)
}
function advance(stamp,quiet=false){
 let delta=Math.max(0,stamp-S.stamp);S.stamp=stamp;
 if(S.mode!=='running')return 0;
 const t=current();let count=0;
 while(delta>0&&S.mode==='running'){
  const reason=unavailable(t);if(reason){stopFor(reason,stamp);break}
  const cost=duration(t)-S.progress;
  if(delta<cost){S.progress+=delta;break}
  S.progress=0;delta-=cost;
  const time=stamp-delta,level=lv(),prior=skill(t.id);
  for(const [k,n] of Object.entries(t.needs))S.bag[k]-=n;
  const gain=Math.min(maxEnergy()-S.energy,-t.en);
  S.energy=clamp(S.energy-t.en,0,maxEnergy());count++;
  if(t.out){
   S.bag[t.out]=(S.bag[t.out]||0)+1;
   S.xp+=t.xp;S.skills[t.id]=(S.skills[t.id]||0)+t.xp;
   record((Object.keys(t.needs).length?'Crafted':'Gathered')+' 1 '+goods[t.out][0],goods[t.out][1],t.xp,time);
   if(skill(t.id)>prior)record(t.skill+' reached level '+skill(t.id),'ChartNoAxesColumnIncreasing',0,time);
   if(lv()>level)record('Reached level '+lv()+' · +5 max energy','Trophy',0,time)
  }else record('Restored '+gain+' energy',11,0,time);
  const issue=unavailable(t);if(issue)stopFor(issue,time)
 }
 if(count&&!quiet){floating(t);tone(t.id==='rest'?420:670);if(S.reason)toast(S.reason==='Low energy'?'Low energy · Rest at camp or use supplies':S.reason)}
 return count
}
function sync(quiet=false){
 let state=S.mode,n=advance(Date.now(),quiet);
 if(n||state!==S.mode){save();paint()}
}
function select(id){
 sync();let t=jobs[id],reason=unavailable(t);
 if(reason){toast(reason==='Low energy'?'Rest at camp or use supplies to recover energy':reason);return}
 if(S.mode==='running'&&S.task===id)return;
 if(S.task!==id)S.progress=0;
 S.task=id;S.mode='running';S.reason='';record(id==='rest'?'Resting at camp':'Started '+t.skill.toLowerCase(),t.img);
 if(id!=='rest')tab=Object.keys(t.needs).length?'craft':'gather';
 save();paint();tone(320)
}
function pause(){
 sync();if(S.mode!=='running'){select(S.task);return}
 S.mode='paused';S.reason='';record(current().skill+' paused','Pause');save();paint()
}
function stop(){sync();S.mode='idle';S.progress=0;S.reason='';record('Stopped '+current().skill.toLowerCase(),'Square');save();paint()}
function catchUp(){
 const gap=Date.now()-S.stamp,prior=S.xp,t=current(),energy=S.energy;
 const n=advance(Date.now(),true);
 if(gap>=30000&&n)offlineMsg={n,t,xp:S.xp-prior,energy:S.energy-energy};
 save()
}
if(isNew){record('Entered the Hollow Crypt','MapPin');record('Started woodcutting',1)}
catchUp();
