// The vial and herb beds are physical sites. The old Blood Tonic retains
// its original id, its supply slot and its own recipe.
const brews=Object.create(null),herbs=Object.create(null);
const potionLife=60*minute;
for(const [id,name,lv,land,x,z,color,form] of [
 ['waterVial','Vial of Water',1,4,1,-7,0x73dcff,'spring'],
 ['newt','Newt’s Eye',1,2,-7,0,0xffb346,'berry'],
 ['fellroot','Fellroot',2,9,-5,-5,0x8cc481,'root'],
 ['impweed','Impweed',4,6,1,-7,0xef6067,'spike'],
 ['elmwort','Elmwort',7,9,-6,6,0xd0e870,'fern'],
 ['dwellberry','Dwellberries',10,10,5,24,0x6ba7ff,'berry'],
 ['limpwurt','Limpwurt Root',13,11,4,-33,0xb4618c,'root'],
 ['cacao','Dusky Cacao',16,9,36,35,0xda8c4b,'berry'],
 ['marshcap','Marshcap',18,13,-7,0,0x9deacb,'cap'],
 ['seedfern','Feather Fern',24,9,6,-23,0xb6def6,'fern'],
 ['haven','Havenfrond',27,11,-33,22,0x8aebb2,'fern'],
 ['silverbud','Silver Bud',30,10,34,34,0xd4dcfc,'spike'],
 ['snailvine','Snailvine',32,9,-24,-5,0xe7b180,'berry'],
 ['gloomroot','Gloomroot',35,7,-7,0,0xa37cef,'root'],
 ['coalbloom','Coal Bloom',38,10,-5,-5,0xff7936,'spike'],
 ['frostcurl','Frostcurl',44,11,-33,-33,0x76d5ff,'fern'],
 ['snape','Snape Grass',46,9,-35,32,0xb4f280,'spike'],
 ['serpentleaf','Serpentleaf',49,11,33,-23,0x77b88e,'fern'],
 ['falcrest','Falcrest Fern',52,9,24,-25,0xf9cb7a,'fern'],
 ['wickedwort','Wickedwort',55,10,-33,-24,0xc172ff,'cap'],
 ['drakestem','Drakestem',58,10,24,34,0xff7147,'spike'],
 ['nervine','Nervine',60,11,-4,33,0x9dbbfc,'berry'],
 ['oracle','Oracle Sage',72,16,1,-7,0xe1e9db,'fern'],
 ['tongue','Dragontongue',80,18,-1,7,0xff5943,'spike']
]){
 const spring=form==='spring';
 const t=resourceJob('herb',id,lv,spring?0:12+lv*2,spring?10:24+floor(lv/3),id,name,spring?0:2+floor(lv/3),color,{},spring?'Filling':'Gathering');
 delete materials[id];t.land=land;t.siteName=spring?'Moonwell':name;herbs[id]={color,form};
 siteSets[land].push([id,x,z])
}
tracks.herb.sort((a,b)=>jobs[a].required-jobs[b].required);
tracks.pot=['pot'];familyLabels.pot='Alchemy';jobs.pot.skill='Blood Tonic';
const brewColors={Defense:0x649dda,Fishing:0x39c9c6,Attack:0xe86249,Woodcutting:0x91be5d,Mining:0x9dadcb,Strength:0xfc9537,Cooking:0xe1b26b,Alchemy:0xbc79ef,Carpentry:0xc48053,Herbalism:0x5ac692,Lapidary:0xe675ab,Ranged:0xc8d748,Magic:0x7e8cff,Smithing:0xff6337};
// Microscape Herblaw levels, XP and base timing, adapted to our skills and plants.
for(const [stat,lv,xp,plant,upper,sxp,extra] of [
 ['Defense',1,384,'newt',44,1920,'frostcurl'],
 ['Fishing',2,453,'fellroot',46,2004,'snape'],
 ['Attack',4,525,'impweed',49,2085,'serpentleaf'],
 ['Woodcutting',7,594,'elmwort',52,2169,'falcrest'],
 ['Mining',10,666,'dwellberry',55,2253,'wickedwort'],
 ['Strength',13,735,'limpwurt',58,2337,'drakestem'],
 ['Cooking',16,807,'cacao',60,2418,'nervine'],
 ['Alchemy',18,876,'marshcap',63,2502,'nervine'],
 ['Carpentry',24,1017,'seedfern',69,2670,'serpentleaf'],
 ['Herbalism',27,1089,'haven',72,2751,'oracle'],
 ['Lapidary',30,1158,'silverbud',74,2835,'wickedwort'],
 ['Ranged',32,1230,'snailvine',77,2919,'nervine'],
 ['Magic',35,1299,'gloomroot',80,3003,'tongue'],
 ['Smithing',38,1371,'coalbloom',83,3084,'tongue']
]){
 for(const strong of [false,true]){
  const id=(strong?'super':'draft')+stat,name=(strong?'Super ':'')+stat+' Potion';
  const needs={waterVial:1,[plant]:1};if(strong)needs[extra]=1;
  const t=jobs[id]={id,node:'pot',land:4,title:'Brewing '+name,skill:name,required:strong?upper:lv,tier:strong?upper:lv,sec:394,xp:strong?sxp:xp,img:13,out:id,needs};
  fields[id]='Alchemy';tracks.pot.push(id);goods[id]=[name,13,10+t.required];sources[id]=id;
  brews[id]={stat,strong,color:brewColors[stat]}
 }
}
tracks.pot.sort((a,b)=>jobs[a].required-jobs[b].required);
function loadBrews(v){
 const loaded=v.effects,auto=v.autoBrew;
 S.effects={};S.autoBrew={};
 for(const stat of Object.keys(brewColors)){
  const e=loaded?.[stat];
  if(e&&brews[e.id]?.stat===stat&&Number.isSafeInteger(e.until)&&e.until>S.stamp&&e.until<=S.stamp+potionLife+1000){
   S.effects[stat]={id:e.id,until:e.until}
  }
  if(brews[auto?.[stat]]?.stat===stat)S.autoBrew[stat]=auto[stat]
 }
}
function brewPoints(id){
 const {stat,strong}=brews[id];
 return strong?3+floor(rank(S.training[stat]??S.fields[stat])*15/100):5
}
function bonusAt(stat,time=Date.now()){
 const e=S.effects?.[stat];
 return e&&time<e.until&&time>=e.until-potionLife?brewPoints(e.id):0
}
function drinkBrew(id,time){
 const d=brews[id];
 if(!d||!S.bag[id]||S.rebirth||!S.hp||bonusAt(d.stat,time)>=brewPoints(id))return false;
 spendItem(id);
 S.effects[d.stat]={id,until:time+potionLife};
 record('Drank '+goods[id][0]+' · +'+brewPoints(id)+' for 1 hour',goods[id][1],0,time);
 return true
}
function sustainBrews(t,time){
 let next=Infinity;
 if(!S.autoBrew||t.tool||!t.xp)return next;
 const stats=raids[t.id]?[['Magic','Defense'],['Attack','Strength','Defense'],['Ranged','Defense']][S.look.primary]:[fields[t.id]];
 for(const stat of stats){
  const id=S.autoBrew[stat];
  if(id&&!bonusAt(stat,time))drinkBrew(id,time);
  if(id&&S.bag[id]&&bonusAt(stat,time))next=min(next,S.effects[stat].until-time)
 }
 return next
}
function brewDescription(id){
 const {stat,strong}=brews[id];
 const purpose=({Defense:'Evade attacks',Attack:'Sword accuracy',Strength:'Sword damage',Magic:'Spell accuracy and damage',Ranged:'Bow accuracy and damage'})[stat]||'Double Up chance';
 return '<span class="green">+'+brewPoints(id)+' '+stat+' · 60 min</span> · '+purpose+(strong?' · 15% of trained level + 3':'')
}


const brewHelp='<p class="planHelp">Fill vials at the Watchfire Camp moonwell. Materials queues a full recipe. Drink from Inventory or enable Auto for matching work. Super doses scale with the trained level.</p>';
function brewInventory(){
 const rows=Object.keys(brews).filter(k=>S.bag[k]||S.autoBrew[brews[k].stat]===k||S.effects[brews[k].stat]?.id===k&&bonusAt(brews[k].stat));
 const head='<div class="row brewHead"><h3>Potions</h3>'+action('Alchemy','alchemy')+'</div>';
 return head+(rows.length?'<p class="planHelp">Auto drinks a dose during matching activities and renews it when it expires. One boost per stat. Time continues offline.</p>'+rows.map(k=>{
  const stat=brews[k].stat,auto=S.autoBrew[stat]===k,active=S.effects[stat]?.id===k&&bonusAt(stat);
  return '<div class="supplyRow">'+entry(goods[k][1],goods[k][0]+' × '+fmt(S.bag[k]||0),brewDescription(k)+(active?'<br><span class="amber" data-until="'+S.effects[stat].until+'">'+reserveText(S.effects[stat].until-Date.now())+'</span> left':''),action(active?'Active':'Drink','drink',k,!S.bag[k]||bonusAt(stat)>=brewPoints(k))+'<button class="btn" data-op="renew" data-key="'+k+'" aria-pressed="'+auto+'">'+(auto?'Auto on':'Auto off')+'</button>')+'</div>'
 }).join(''):'<p class="planHelp">Brew skill and combat potions at the apothecary.</p>')+'<h3>Supplies</h3>'
}
let brewLast='',brewSecond=-1;
function brewClock(){
 const t=Date.now(),sec=floor(t/1000);
 if(!catching)for(const [stat,e] of Object.entries(S.effects))if(e.until<=t)delete S.effects[stat];
 const live=Object.keys(S.effects).filter(k=>bonusAt(k,t)).sort((a,b)=>S.effects[a].until-S.effects[b].until);
 const key=live.map(k=>S.effects[k].until+k).join();
 if(sec===brewSecond&&key===brewLast)return;
 brewSecond=sec;
 const node=$('boosts');
 node.hidden=!live.length;
 if(live.length){
  const stat=live[0],e=S.effects[stat];
  node.innerHTML=art(goods[e.id][1])+'<span>+'+brewPoints(e.id)+' '+stat+(live.length>1?' +'+(live.length-1):'')+'</span><small>'+reserveText(e.until-t)+'</small>';
  node.title=live.map(k=>'+'+bonusAt(k,t)+' '+k+' · '+reserveText(S.effects[k].until-t)).join('\n')
 }
 if(mod.open)for(const el of panel.querySelectorAll('[data-until]'))el.textContent=reserveText(max(0,Number(el.dataset.until)-t));
 if(key!==brewLast){
  brewLast=key;
  if(!catching&&world){save();paint()}
 }
}

