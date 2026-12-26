// Generate the shared skill curve, including the ten-XP rounding at each boundary.
// References: microscapewiki.com/game-mechanics/level/ and /guides/experience/
const thresholds=[0,0];
for(let n=1,sum=0;n<99;n++){
 sum+=floor(n+300*2**(n/7));thresholds.push(10*floor(sum/4))
}
const base=l=>thresholds[clamp(l,1,99)];
function rank(x){
 let a=1,b=99;
 while(a<b){const i=Math.ceil((a+b)/2);if(base(i)<=x)a=i;else b=i-1}
 return a
}
const nextXP=l=>base(l+1)-base(l);
function xpMeter(x){
 const l=rank(x);
 return l===99?{text:'Lv. 99 · Max',width:100}:{text:fmt(x-base(l))+' / '+fmt(nextXP(l))+' XP',width:100*(x-base(l))/nextXP(l)}
}
const disciplines=['Attack','Strength','Defense','Magic','Ranged'];
const combatRanks=()=>Object.fromEntries(disciplines.map(k=>[k,rank(S.training?.[k]||0)]));
function playerLevel(p){
 return floor((max((p.Attack+p.Strength)/2,p.Magic,p.Ranged)+p.Defense)/2)
}
function enemyLevel(p){return max(1,floor(((p.Attack+p.Strength)/2+p.Defense)/2))}
const trained=()=>playerLevel(combatRanks());
const siteKey=id=>jobs[id]?.node||id;
const foeStats={};
const huntLevels=[];
const families=['pack','wisp','guard','fang','mire','golem','warden','thorn','cult','drake','lord','reaper'];
const lineages=['Vermin','Shade','Sentinel','Wolf','Ooze','Colossus','Jailer','Briar Knight','Oracle','Wyrm','Usurper','Harvester'];
const crests=['Duskmire','Cinder','Gravebound','Hollow','Nightglass','Ironthorn','Ashen','Black Sun','Pale Crown'];
const aura=[0x90cdb2,0xd88155,0x88a5ee,0xab85e1,0x66d8f2,0xd4bf8a,0xff7759,0xd89199,0xe8bc46];
function installHunts(){
 for(const [key,[n]] of Object.entries(bestiary))huntLevels[n]=key;
 for(let n=1;n<=99;n++){
  const grade=floor((n-1)/12),family=(n-1)%12,origin=families[family];
  let id=huntLevels[n];
  if(!id){
   id=huntLevels[n]='hunt'+n;
   const name=n===99?'Veyr, the Last Sovereign':crests[grade]+' '+lineages[family];
   const node=n===99?'lord':origin;
   const parent=jobs[node],source=raids[node];
   raids[id]={name,base:source.base||source.pack[0],pack:[source.pack[0]],pay:4+3*n};
   jobs[id]={...parent,id,skill:name,title:'Hunting '+name,node,needs:{},img:parent.img};
   bestiary[id]=[n,name,aura[grade]]
  }
  const stat=foeStats[id]={Attack:n+1,Strength:n+1,Defense:n-1,hp:1+n+floor(n*n/190)};
  stat.level=enemyLevel(stat);
  bestiary[id][0]=stat.level;
  stat.maxHit=1+floor(stat.Strength/6);
  const t=jobs[id];t.tier=stat.level;
  // Enemy HP and damage per second already grow with progression.
  t.unitXP=1+floor(n/18);
  t.xp=stat.hp*t.unitXP*raids[id].pack.length;
  t.sec=raids[id].pack.length*(3+Math.ceil(5.5*stat.hp/(1+floor(n/6))))
 }
}
installHunts();
const fields={wood:'Woodcutting',sap:'Woodcutting',mine:'Mining',crystal:'Mining',quarry:'Mining',fish:'Fishing',herb:'Herbalism',lily:'Herbalism',mushroom:'Herbalism',board:'Carpentry',bar:'Smithing',blade:'Smithing',pot:'Alchemy',incense:'Alchemy',brew:'Alchemy',food:'Cooking',bonework:'Carving',weave:'Weaving',cut:'Lapidary'};
const workBands=[1,5,10,20,30,40,50,60,70,80,90,99];
const fieldRank=t=>rank(S.fields?.[fields[t.id]]||0);
function installWork(){
 for(const t of Object.values(jobs)){
  if(!fields[t.id])continue;
  t.required=1;
  // Final costs and XP are assigned after the production graph is complete.
  for(const req of workBands.slice(1)){
   const id=t.id+'_'+req;
   fields[id]=fields[t.id];
   jobs[id]={...t,id,node:t.id,skill:t.skill+' · '+req,title:t.title+' · Lv '+req,required:req,tier:req,
    sec:t.sec+floor(req/4)}
  }
 }
}
installWork();
const fieldIDs=Object.keys(fields).filter(id=>!jobs[id].node);
const activityLevel=t=>raids[t.id]?t.tier:t.required||1;
function fieldLocked(t){return t.required&&fieldRank(t)<t.required?'Requires '+fields[t.id]+' '+t.required:''}
function oldToNew(x){
 const n=min(99,1+floor((Math.sqrt(1+8*x/200)-1)/2));
 return base(n)+floor(nextXP(n)*clamp((x-100*n*(n-1))/(200*n),0,.999999))
}
function loadProgress(v){
 const old=v.curve!==2;
 const convert=old?oldToNew:x=>x;
 const bounded=x=>Number.isSafeInteger(x)&&x>=0?min(base(99),x):0;
 const oldCombat=trainingXP()+(v.bankVersion===1?v.legacyXP||0:trainingXP()*3);
 const starting=oldToNew(oldCombat);
 const startingStyle=S.look.primary;
 S.training=Object.fromEntries(disciplines.map((k,i)=>[k,old?
  (k==='Defense'||(startingStyle===1&&i<2)||(startingStyle===0&&i===3)||(startingStyle===2&&i===4)?starting:0):bounded(v.training?.[k])]));
 S.fields=Object.fromEntries([...new Set(Object.values(fields))].map(k=>[k,old?0:bounded(v.fields?.[k])]));
 if(old){
  for(const id of Object.keys(S.skills)){
   S.skills[id]=convert(S.skills[id]);
   if(fields[id])S.fields[fields[id]]=max(S.fields[fields[id]],S.skills[id])
  }
  S.xp=convert(S.xp);
  S.battle=null;S.progress=0
 }
 S.curve=2;S.legacyXP=0;
}
function learn(t,points,time){
 const before=trained(),level=lv();
 trainBuddy(points,time);
 if(activeWild())earnWild(activeWild(),points,time);
 // Count each award once, before applying independent level caps. Combat
 // disciplines train in parallel and never multiply the adventurer award.
 tally(t.id,'xp',points);S.tracking.earned+=points;
 S.xp=min(base(99),S.xp+points);S.skills[t.id]=min(base(99),(S.skills[t.id]||0)+points);
 if(raids[t.id]){
  const recent=S.log[0];
  if(recent?.hunt===t.id){recent.xp+=points;recent.stamp=time}
  else{record('Damage dealt · '+t.skill,t.img,points,time);S.log[0].hunt=t.id}
  const keys=[['Magic'],['Attack','Strength'],['Ranged']][S.look.primary];
  for(const k of [...keys,'Defense'])S.training[k]=min(base(99),S.training[k]+points);
  if(trained()>before){S.hp=min(maxHealth(),S.hp+max(0,maxHealth()-max(10,before)));record('Combat reached level '+trained(),'Shield',0,time)}
 }else{
  const k=fields[t.id],prior=fieldRank(t);
  S.fields[k]=min(base(99),S.fields[k]+points);
  if(fieldRank(t)>prior)record(k+' reached level '+fieldRank(t),'ChartNoAxesColumnIncreasing',0,time)
 }
 if(lv()>level)record('Adventurer level '+lv(),'Trophy',0,time)
}
function activeStats(time=Date.now()){
 const p=combatRanks(),n=S.look.primary;
 for(const stat of disciplines)p[stat]+=bonusAt(stat,time);
 const bonus=extraStat(['magic','accuracy','ranged'][n]);
 const power=Number(S.enchanted)+(canWear(S.worn[0])?weaponValue(S.worn[0],true):0);
 return {accuracy:[p.Magic,p.Attack,p.Ranged][n]+attack()+bonus,strength:[p.Magic,p.Strength,p.Ranged][n]+power+(n===1?extraStat('power'):bonus),defense:p.Defense+armour()+(supplyReady()?foodDefense(S.slot):0)}
}
function playerHit(time){return 1+floor(activeStats(time).strength/6)+Number(!!relicBook[S.worn[0]?.code]&&canWear(S.worn[0]))}
function combatOdds(id,time){
 const target=foeStats[id],p=activeStats(time),gap=target.level-trained();
 // Compress very large equipment advantages while retaining the level-gap penalty.
 const scale=1+target.level/36;
 const offense=(p.accuracy-target.Defense)/scale;
 const defense=(p.defense-target.Attack)/scale;
 return {
  hit:clamp(.82+passive('aim')/100+.024*offense-.03*max(0,gap),.06,.99),
  evade:clamp(.045+.005*(-offense),0,.22),
  enemy:clamp(.44-passive('guard')/100+.024*(-defense)+.055*max(0,gap),.1,.99),
  dodge:clamp(.14+passive('evade')/100+.012*defense,.01,.56)
 }
}


// Team progress belongs to the save, never to a wardrobe payload. Each
// starter keeps its own charges, XP and per-resource progress while benched.
// The saved identity is always the starter index. Forms are derived from XP
// on both the server and the client, including offline progress and old saves.
const buddyForms=[
 ['Cindlet','Flarejaw','Magmatusk','Caldrake'],
 ['Rillbit','Brookip','Tiderook','Veilfin'],
 ['Fernwhisk','Budbun','Thornlynx','Briarmane'],
 ['Sparkimp','Zipglide','Voltrush','Tempestrel']
];
const evolutionMoves=[
 ['Coal Bite','Cinder Fang','Lava Fault','Dragonfire'],
 ['Bubble Ward','Foam Burst','Tidal Wall','Crescent Tide'],
 ['Briar Bind','Seed Volley','Thorn Lance','Bloom Roar'],
 ['Static Pounce','Arc Disc','Twin Bolt','Skyfall']
];
const buddyStage=i=>buddyPower(buddyLevel(i))-1;
const buddyName=i=>buddyForms[i][buddyStage(i)];
const buddyMove=i=>evolutionMoves[i][buddyStage(i)];
const buddyTrades=['Smelting','Fishing','Herbalism','Mining'];
const buddyBase=l=>base(l)/5;
const buddyLevel=i=>rank(S.idlemon[i].xp*5);
const buddyPower=l=>1+floor(l/25);
const buddyInterval=l=>l>=50?4:5;
const buddyRate=l=>10+floor(l/10);
function buddyMeter(i){
 const l=buddyLevel(i),x=S.idlemon[i].xp-buddyBase(l),d=buddyBase(l+1)-buddyBase(l);
 return {level:l,width:d?100*x/d:100,text:d?fmt(x)+' / '+fmt(d)+' XP':'Max level'}
}
function buddyWork(t,i=S.look.buddy){
 if(t.tool||!t.xp||!t.out||raids[t.id])return false;
 const k=siteKey(t.id);
 return i===0?k==='bar':i===1?k==='fish':i===2?fields[t.id]==='Herbalism'&&t.id!=='plumes':fields[t.id]==='Mining'
}
function readBuddies(data){
 return buddyNames.map((name,i)=>{
  const v=data?.[i],meter={};
  const bounded=(n,cap)=>Number.isSafeInteger(n)?clamp(n,0,cap):0;
  for(const [id,n] of Object.entries(v?.meter||{})){
   if(Object.hasOwn(jobs,id)&&buddyWork(jobs[id],i))meter[id]=bounded(n,99)
  }
  return {xp:bounded(v?.xp,buddyBase(99)),charge:bounded(v?.charge,4),ward:i===1&&v?.ward===true,meter}
 })
}
function trainBuddy(points,time){
 if(S.look.classic||!points)return;
 const i=S.look.buddy,p=S.idlemon[i],before=buddyLevel(i);
 p.xp=min(buddyBase(99),p.xp+points);
 if(buddyPower(before)<buddyPower(buddyLevel(i)))record(buddyForms[i][buddyPower(before)-1]+' evolved into '+buddyName(i),'Sparkles',0,time);
 if(buddyLevel(i)>before)record(buddyName(i)+' reached level '+buddyLevel(i),'Sparkles',0,time)
}
function buddyGather(t,time){
 if(S.look.classic||!buddyWork(t))return;
 const i=S.look.buddy,p=S.idlemon[i];
 // Deterministic, so bonuses don't shift loot rolls. Never turn a copper
 // cycle into a rare ore, consume a second recipe or advance a queue twice.
 const n=(p.meter[t.id]||0)+buddyRate(buddyLevel(i));
 p.meter[t.id]=n%100;
 if(n<100)return;
 packItem('goods',t.out,1,buddyName(i));tally(t.id,'buddyItems');
 record(buddyName(i)+' · +1 '+goods[t.out][0],goods[t.out][1],0,time)
}
function elementalStrike(t,b,hit,cue){
 if(S.look.classic)return {burn:0,delay:false};
 const i=S.look.buddy,p=S.idlemon[i],level=buddyLevel(i);
 let burn=0,delay=false;
 if(i===0&&b.burn){
  burn=min(b.hp-hit,buddyPower(level));
  if(!--b.burn)delete b.burn;
  if(burn){tally(t.id,'burn',burn);cue('element','Burn −'+burn)}
 }
 if(!hit)return {burn,delay};
 if(p.charge){p.charge--;return {burn,delay}}
 if(i===1&&p.ward)return {burn,delay};
 // Don't spend an offensive move on an enemy already defeated.
 if((i===0||i===3)&&b.hp<=hit+burn)return {burn,delay};
 p.charge=buddyInterval(level)-1;
 // Only a charged, landed move gets the evolution bonus. Overkill
 // must never count toward damage statistics or either XP pool.
 const support=activeWild();
 const extra=min(buddyPower(level)-1+(support?wildPower(support):0),b.hp-hit-burn);
 let label=buddyMove(i);
 if(i===0)b.burn=3;
 if(i===1)p.ward=true;
 if(i===2){
  const heal=min(maxHealth()-S.hp,buddyPower(level)+1);
  S.hp+=heal;
  if(heal){label+=' +'+heal+' HP';tally(t.id,'restored',heal)}
 }
 if(i===3)delay=true;
 tally(t.id,'specials');cue('element',label);
 return {burn,delay,extra}
}
