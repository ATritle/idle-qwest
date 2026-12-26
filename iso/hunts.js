// Each existing hunt keeps its encounter, reward and progression keys.
// The creature's anatomy is independent of its loot family.
const formsByHunt={
 wisp:'lantern',fang:'wolf',golem:'titan',thorn:'stag',cult:'seer',drake:'drake',
 hunt6:'scorpion',hunt7:'mimic',hunt10:'bat',hunt12:'moth',hunt13:'spider',
 hunt15:'cobra',hunt16:'cap',hunt17:'crab',hunt19:'cyclops',hunt20:'wasp',
 hunt21:'imp',hunt23:'hydra',hunt24:'raven',hunt36:'hydra',hunt67:'mimic',hunt70:'scorpion',hunt71:'drake',hunt72:'raven',hunt75:'mimic',hunt84:'seer',hunt99:'sovereign'
};
const beasts={
 lantern:['Lantern Soul',1.72],wolf:['Fanghound',1.22],titan:['Stonebreaker',2.15],stag:['Root Stag',2.22],seer:['Veil Seer',1.98],drake:['Drake',1.81],
 scorpion:['Barbtail',1.36],mimic:['False Coffer',1.4],bat:['Vault Bat',1.79],moth:['Shroud Moth',1.85],spider:['Weaver',1.06],cobra:['Hooded Adder',1.72],cap:['Sporeling',1.56],crab:['Silt Crab',1.16],cyclops:['One-Eye',2.12],wasp:['Vesper Wasp',1.77],imp:['Horned Imp',1.8],hydra:['Marsh Hydra',2.15],raven:['Carrion Crow',1.81],sovereign:['Sovereign',2.38]
};
const strains={
 pack:['spider','bat','scorpion','wasp'],guard:['cobra','cyclops','raven','mimic'],
 mire:['crab','hydra','cobra','spider'],warden:['mimic','titan','imp','cyclops'],
 wisp:['lantern','moth','raven','seer'],fang:['wolf','cap','spider','stag'],
 golem:['scorpion','titan','crab','bat'],thorn:['stag','wasp','cap','moth'],
 cult:['seer','imp','lantern','cobra'],drake:['drake','bat','wasp','scorpion'],
 lord:['hydra','cyclops','drake','titan'],reaper:['raven','moth','lantern','imp']
};
for(const id of huntLevels.slice(1)){
 const t=jobs[id],n=t.tier,grade=floor((n-1)/12);
 if(!t.node)continue;
 const shape=formsByHunt[id]??=strains[t.node][grade%4];
 if(n!==99){
  const title=crests[grade]+' '+beasts[shape][0];
  t.skill=raids[id].name=bestiary[id][1]=title;t.title='Hunting '+title
 }
}
// Give the early bestiary permanent homes on the maps as well as in Hunt.
for(const [n,zone,x,z] of [
 [6,10,-5,4],[7,1,7,-1],[10,10,6,4],[12,11,-5,-5],[13,5,7,-1],
 [15,13,7,-1],[16,9,5,-3],[17,2,-1,7],[19,14,-1,7],[20,9,-5,0],
 [21,16,-7,0],[23,7,-1,7],[24,11,5,-5]
]){
 const key=huntLevels[n];siteSets[zone].push([key,x,z]);jobs[key].land=zone;jobs[key].roost=true;delete jobs[key].node
}


// The family is stable across regional hunt variants. Each entry lists the
// earliest hunt, a field activity (if any), a work specialty and a bonus drop.
const wildDex={
 lantern:['wisp','lily','Herbalism','lily'],
 wolf:['fang','wood','Woodcutting','meat'],
 scorpion:['hunt6','mine','Mining','slate'],
 titan:['golem','quarry','Mining','gem'],
 bat:['hunt10',null,'Mining','bone'],
 stag:['thorn','board','Carpentry','resin'],
 moth:['hunt12','pot','Alchemy','silk'],
 spider:['hunt13','weave','Weaving','silk'],
 cobra:['hunt15',null,'Alchemy','herb'],
 cap:['hunt16','herb','Herbalism','cap'],
 crab:['hunt17','fish','Fishing','fish'],
 drake:['drake','bar','Smithing','copperOre'],
 wasp:['hunt20','sap','Woodcutting','resin'],
 imp:['hunt21','food','Cooking','meat'],
 hydra:['hunt23',null,'Fishing','lily'],
 raven:['hunt24','bonework','Carving','bone']
};
const wildKeys=Object.keys(wildDex),wildName=k=>beasts[k][0];
const habitats={crystal:'scorpion',mushroom:'cap',blade:'drake',cut:'titan',incense:'moth',brew:'moth'};
for(const k of wildKeys)if(wildDex[k][1])habitats[wildDex[k][1]]=k;
function readWild(data,seed){
 const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
 const book={};
 for(const k of wildKeys){
  const v=data?.book?.[k],wins=count(v?.wins),caught=wins>0&&v.caught===true;
  book[k]={caught,wins,charge:min(4,count(v?.charge)),escaped:count(v?.escaped),xp:caught?min(buddyBase(99),count(v.xp)):0,drops:min(wins,count(v?.drops)),
   work:count(v?.work)%3,assist:count(v?.assist)%100}
 }
 return {book,active:wildKeys.includes(data?.active)&&book[data.active].caught?data.active:'',
  seed:Number.isInteger(data?.seed)?data.seed>>>0:(seed^0xf7b28b89)>>>0}
}
function wildRoll(){
 S.wild.seed=(Math.imul(S.wild.seed,1664525)+1013904223)>>>0;
 return S.wild.seed/4294967296
}
const wildCount=()=>wildKeys.filter(k=>S.wild.book[k].caught).length;
const wildRank=k=>rank(S.wild.book[k].xp*5);
const activeWild=()=>S.look.classic?'':S.wild.active;
const wildPower=k=>1+floor(wildRank(k)/25);
const wildRate=k=>(wildDex[k][1]?6:10)+floor(wildRank(k)/10);
function chooseWild(k){
 if(k!==''&&(!wildKeys.includes(k)||!S.wild.book[k].caught||S.look.classic||onDuty(k)))return false;
 S.wild.active=k;return true
}
function wildSpecies(t){
 if(S.look.classic||!S.look.chosen||t.tool||t.id==='rest')return '';
 const k=raids[t.id]?formsByHunt[t.id]:habitats[siteKey(t.id)];
 return wildKeys.includes(k)?k:''
}
function wildOdds(k,hunt){
 const v=S.wild.book[k];
 if(v.caught)return 0;
 if(!wildCount()||v.wins>=wildLimit(k)-1)return 100;
 return !wildDex[k][1]?8:hunt?30:15
}
const wildLimit=k=>wildDex[k][1]?10:25;
function earnWild(k,n,time){
 const v=S.wild.book[k],before=wildRank(k);
 v.xp=min(buddyBase(99),v.xp+n);
 if(wildRank(k)>before)record(wildName(k)+' reached level '+wildRank(k),'Sparkles',0,time)
}
function wildWork(t,time){
 const k=activeWild();
 if(!k||!t.out||fields[t.id]!==wildDex[k][2])return;
 const row=S.wild.book[k];
 row.assist+=wildRate(k);
 if(row.assist<100)return;
 row.assist-=100;packItem('goods',t.out,1,wildName(k));tally(t.id,'buddyItems');
 record(wildName(k)+' · +1 '+goods[t.out][0],goods[t.out][1],0,time)
}
// Resolve once per paid cycle, never again for a double-up or a render tick.
// Small wild visitors spar with the buddy. Full hunts use the normal duel.
function fieldDuel(t){
 if(raids[t.id])return;
 const k=wildSpecies(t);
 if(!k||S.wild.book[k].work)return;
 const row=S.wild.book[k],ally=activeWild();
 const phase=(row.wins+row.escaped+wildKeys.indexOf(k))%5;
 const fierce=phase===4&&wildCount()>0;
 const hp=fierce?19:14+min(phase,2);
 // The trainer can catch a first companion alone. A specialist can
 // subdue a fierce visitor even at level one.
 const aid=ally&&fields[t.id]===wildDex[ally][2]?3:0;
 const power=ally?wildPower(ally):1;
 const hits=[2+power,3+aid,3,5+2*power];
 const left=[hp];
 for(const hit of hits)left.push(max(0,left.at(-1)-hit));
 return {k,left,fierce}
}
function resolveWild(t,time,quiet,duel){
 const k=wildSpecies(t);if(!k)return;
 const row=S.wild.book[k],hunt=!!raids[t.id],loot=wildDex[k][3];
 if(!hunt){
  wildWork(t,time);
  row.work=(row.work+1)%3;if(row.work!==1)return;
  if(duel.left[4]){
   row.escaped++;
   const ally=activeWild();
   if(ally)earnWild(ally,2,time);
   record(wildName(k)+' escaped'+(ally?' · +2 buddy XP':''),jobs[wildDex[k][0]].img,0,time);
   return
  }
 }
 const odds=wildOdds(k,hunt),caught=odds>0&&wildRoll()*100<odds;
 row.wins++;
 const label=wildName(k);
 if(caught){
  const first=wildCount()===0;row.caught=true;
  if(first)chooseWild(k);
  if(!quiet)announceCatch(k)
 }
 const drop=wildRoll()<.25;
 if(drop){row.drops++;packItem('goods',loot,1,label)}
 // Small encounter XP is for companions only. Trainer XP still comes from
 // damage and the activity itself, and both are counted just once.
 const xp=hunt?8:duel.fierce?6:4;
 const recipient=activeWild()||(row.caught&&!onDuty(k)?k:'');
 if(recipient)earnWild(recipient,xp,time);
 record((caught?'Caught ':hunt?'Tracked ':'Outplayed ')+label+(recipient?' · +'+xp+' '+wildName(recipient)+' XP':'')+(drop?' · +1 '+goods[loot][0]:''),jobs[wildDex[k][0]].img,0,time)
}


// Workers run on their own clock. A shift locks the recipe, stock and
// duration at dispatch. There is no per-second or browser-driven payout.
const denLimit=3,denFallback={bat:'mine',cobra:'pot',hydra:'fish',raven:'bonework'};
const denDefault=k=>wildDex[k][1]||denFallback[k];
const onDuty=k=>S.sanctuary.some(w=>w.k===k);
function denEligible(k,id){
 if(!wildKeys.includes(k)||!Object.hasOwn(jobs,id))return false;
 const t=jobs[id];
 return fields[id]===wildDex[k][2]&&!raids[id]&&!t.tool&&!!t.out&&!!goods[t.out]&&t.xp>0&&t.sec>0&&
  ['wood','sap','mine','crystal','quarry','herb','lily','mushroom','fish','board','bar','food','pot','weave','bonework','brew','incense'].includes(siteKey(id))
}
function readSanctuary(data,wild){
 const shifts=[];
 if(Array.isArray(data))for(const w of data.slice(0,denLimit)){
  if(!w||!denEligible(w.k,w.id)||!wild.book[w.k].caught||wild.active===w.k||shifts.some(b=>b.k===w.k))continue;
  const {k,id,start,ms,total,done,paid}=w;
  if([start,ms,total,done,paid].every(Number.isSafeInteger)&&start>=0&&ms>=jobs[id].sec*2000&&total>0&&total<=floor(day/ms)&&paid>=0&&paid<=done&&done<=total)
   shifts.push({k,id,start,ms,total,done,paid})
 }
 return shifts
}
const denTime=(k,t)=>round(t.sec*1000*(3-floor(wildRank(k)/10)*.1));
const denCap=(k,t)=>floor(day/denTime(k,t));
function denStock(k,t){
 let qty=denCap(k,t);
 for(const [id,n] of Object.entries(t.needs))qty=min(qty,floor((S.bag[id]||0)/n));
 return qty
}
const denXP=t=>max(1,floor(t.xp/3));
const denUnits=w=>(w.done-w.paid)*((jobs[w.id].yield||1)+(jobs[w.id].side?1:0));
const denReady=()=>S.sanctuary.reduce((n,w)=>n+denUnits(w),0);
function settleDen(time){
 let cycles=0;
 for(const w of S.sanctuary){
  const done=min(w.total,floor((time-w.start)/w.ms));
  const count=done-w.done;if(count<=0)continue;
  const t=jobs[w.id];w.done=done;cycles+=count;
  earnWild(w.k,count*denXP(t),time);
  if(done===w.total)record(wildName(w.k)+' · Sanctuary shift complete',t.img,0,time)
 }
 return cycles
}
function sanctuaryAction(op,key,time){
 settleDen(time);
 if(op==='den-send'){
  const [k,id,batch,...rest]=key.split('|');
  if(rest.length||!['1','10','max'].includes(batch)||!denEligible(k,id)||S.sanctuary.length>=denLimit||k===S.wild.active||!S.wild.book[k].caught||onDuty(k))return false;
  const t=jobs[id],available=denStock(k,t),total=batch==='max'?available:+batch;
  if(total<1||total>available||fieldLocked(t))return false;
  for(const [id,n] of Object.entries(t.needs))S.bag[id]-=total*n;
  S.sanctuary.push({k,id,start:time,ms:denTime(k,t),total,done:0,paid:0});
  record(wildName(k)+' · Sanctuary · '+t.skill+' ×'+total,t.img,0,time);
  return true
 }
 const cancel=op==='den-recall';
 if(!cancel&&op!=='den-collect')return false;
 const w=S.sanctuary.find(w=>w.k===key);
 if(!w||(!cancel&&w.paid===w.done))return false;
 const t=jobs[w.id],n=w.done-w.paid;
 function deposit(id,qty){
  if(qty){logFind('goods',id,qty);S.bag[id]=(S.bag[id]||0)+qty}
 }
 deposit(t.out,n*(t.yield||1));if(t.side)deposit(t.side,n);
 w.paid=w.done;
 if(cancel||w.done===w.total){
  for(const [id,qty] of Object.entries(t.needs))S.bag[id]=(S.bag[id]||0)+(w.total-w.done)*qty;
  S.sanctuary.splice(S.sanctuary.indexOf(w),1)
 }
 record(wildName(key)+(cancel?' recalled':' · Collected')+(n?' · +'+n*(t.yield||1)+' '+goods[t.out][0]:''),t.img,0,time);
 return true
}

