// Idle Quest equipment tracks. Accuracy and damage are separate on blades.
// Reference points: microscapewiki.com/skills/attack/, /strength/, /defense/,
// /ranged/, /evil-magic/ and /foes/king-onyx-dragon/.
// Name, equip level, hue, [magic, melee accuracy, ranged, melee strength],
// then Defense by slot. The high-level extensions belong to Idle Quest.
const patterns=[
 ['Tempered',1,'cfa67a',[2,2,1,2],2,2,2,2,2,2],
 ['Black Iron',10,'94b6bc',[4,4,2,4],3,4,2,2,2,2],
 ['Ashsteel',20,'90acce',[5,5,4,5],4,6,3,2,2,2],
 ['Moonsteel',30,'60cbce',[6,7,6,7],4,8,3,3,3,2],
 ['Thornsilver',40,'78c88c',[7,10,8,8],5,10,4,3,3,3],
 ['Kingsgold',50,'f3c16d',[9,12,10,10],8,12,4,4,3,3],
 ['Drakefire',60,'e47952',[12,16,13,16],9,14,5,5,4,4],
 ['Duskstone',70,'bc8fed',[16,20,16,20],10,16,6,6,4,4],
 ['Frostbound',80,'79d7ff',[20,24,20,25],11,18,7,7,5,5],
 ['Eclipse',90,'ef8caa',[24,28,23,30],12,20,8,8,5,5],
 ['Starfall',99,'fbe2a2',[29,33,28,35],14,23,9,9,6,6]
];
const craftBook={},affixes={},gearPools={};
function newGear(code,name,slot,lv,color,values,rank){
 const boosts=slot?{}:{weapon:values};
 relicsById[code]=[name,slot,rank,slot?values:values[1],lv];
 affixes[code]={color,...boosts}
}
for(const [tier,[title,lv,color,weapon,...def]] of patterns.entries()){
 for(const [slot,noun] of ['Staff','Helm','Cuirass','Tunic','Greaves','Boots','Gauntlets'].entries()){
  const code='smith'+tier+'x'+slot;
  newGear(code,title+' '+noun,slot,lv,color,slot?def[slot-1]:weapon,tier<2?2:tier<6?3:4);
  const recipe=gearMaterials(tier,slot);
  const shards=tier>=3?(tier-2)*2:0;
  craftBook[code]={recipe,shards,tier};
  if(slot===3&&tier)affixes[code].magic=Math.ceil(tier*.8);
  if(slot===6&&tier)affixes[code].ranged=Math.ceil(tier*.75);
  if(slot===5&&tier)affixes[code].accuracy=Math.ceil(tier*.55);
  if(slot===4&&tier)affixes[code].power=Math.ceil(tier*.55)
 }
}
for(const [code,name,slot,lv,color,points,extra] of [
 ['mourner','Mourner’s Staff',0,25,'b798d6',[7,9,6,9]],
 ['stride','Bloodstep Boots',5,28,'d04e51',3,{accuracy:4}],
 ['cowl','Nightwatch Visor',1,36,'7eade6',5,{magic:5}],
 ['carapace','Ossuary Plate',2,45,'d6c8a5',11,{power:3}],
 ['edge','Oathbreaker Staff',0,50,'ffb459',[14,18,12,22]],
 ['shroud','Gravesilk Robes',3,51,'a787d9',4,{magic:8}],
 ['maw','Wyrmfang Staff',0,60,'ff794c',[18,21,16,28]],
 ['wyrmhelm','Wyrmcrest Helm',1,60,'ec7841',11,{eat:10}],
 ['ghoul','Wraith Grips',6,65,'87a7ec',5,{ranged:9}],
 ['thornheart','Thornheart Staff',0,71,'99e68d',[26,24,22,29]],
 ['shins','Sunken Greaves',4,75,'81c0d7',8,{power:8}],
 ['aegis','Black Sun Plate',2,82,'eb8f75',21,{accuracy:7}],
 ['star','Northstar Staff',0,87,'8cdeff',[30,31,27,38]],
 ['crown99','Diadem of Veyr',1,95,'ffe797',16,{eat:10,magic:10}],
 ['last','Sovereign Staff',0,99,'ffdd72',[36,40,34,48]]
]){
 newGear(code,name,slot,lv,color,points,lv<50?3:4);Object.assign(affixes[code],extra)
}
// One additional independent set of rolls per completed encounter.
// The same generated rows power the loot guide and the offline simulation.
for(let n=1;n<=99;n++){
 const id=huntLevels[n],pool=gearPools[id]=[];
 if(n<10)continue;
 const band=floor(n/10);
 pool.push(['smith'+band+'x'+(1+(n-10)%6),32],['smith'+band+'x0',128]);
 if(n>=20)pool.push(['shards',4,1+floor(n/20)]);
 if(n>=25&&n<40)pool.push([n%2?'mourner':'stride',64]);
 if(n>=36&&n<60)pool.push([n%2?'cowl':'shroud',n%2?32:128]);
 if(n>=45&&n<60)pool.push([n%2?'carapace':'edge',128]);
 if(n>=60){
  const boss=n%12===0||n%12===11||n%12===10||n===99;
  if(boss)pool.push(['smith4x2',32],['shroud',128],['edge',128],['wyrmhelm',256],['maw',256]);
  if(n>=65&&n%2)pool.push(['ghoul',128]);
  if(n>=71&&n%3===2)pool.push(['thornheart',64]);
  if(n>=75&&n%3===0)pool.push(['shins',128]);
  if(n>=82&&n%3===1)pool.push(['aegis',256]);
  if(n>=87&&boss)pool.push(['star',256]);
  if(n>=95)pool.push(['crown99',256]);
  if(n===99)pool.push(['last',512])
 }
}
function specItem(code,from='forge'){
 const [,slot,rank]=relicsById[code];return {code,slot,rank,plus:0,from}
}
function modFor(a){return gearSpec(a)&&Object.hasOwn(affixes,a.code)?affixes[a.code]:null}
const styleSkill=()=>['Magic','Attack','Ranged'][S.look.primary];
const neededSkill=a=>modFor(a)?a.slot?'Defense':styleSkill():'Combat';
const canWear=a=>!a||requirement(a)<=(modFor(a)?rank(S.training[neededSkill(a)]):trained());
const equipText=a=>neededSkill(a)+' '+requirement(a);
const extraStat=k=>S.worn.reduce((n,a)=>n+(canWear(a)?modFor(a)?.[k]||0:0),0);
function weaponValue(a,damage=false){
 if(!a)return 0;
 const points=modFor(a)?.weapon;
 return points?points[damage&&S.look.primary===1?3:S.look.primary]+a.plus:rating(a)
}
const eatThreshold=()=>45+extraStat('eat');
function bonusLine(a){
 const f=modFor(a);
 if(!a.slot)return (relicBook[a.code]?'+1 max hit · ':'')+(S.look.primary===1?'+'+weaponValue(a)+' Attack · +'+weaponValue(a,true)+' Strength':'+'+weaponValue(a)+' '+styleSkill());
 let text='+'+rating(a)+' Defense';
 for(const [k,name] of Object.entries({accuracy:'Attack',power:'Strength',magic:'Magic',ranged:'Ranged',eat:'% auto-eat'}))if(f?.[k])text+=' · +'+f[k]+(k==='eat'?'':' ')+name;
 return text
}
function mayForge(code){
 const cost=craftBook[code]||trophyPlans[code];return cost&&rank(S.fields.Smithing)>=forgeLevel(cost.tier)&&S.shards>=cost.shards&&Object.entries(cost.recipe).every(([k,n])=>S.bag[k]>=n)
}
function craftEquipment(code){
 if(!mayForge(code)||S.finds.length>=gearLimit)return;
 const {recipe,shards}=craftBook[code]||trophyPlans[code],a=specItem(code);
 for(const [k,n] of Object.entries(recipe))S.bag[k]-=n;
 S.shards-=shards;packItem('gear',code,1,'forge');
 if(a.slot)unlockStyle(parts[a.slot-1]);
 record('Forged '+gearName(a)+' · In bag',21+a.slot);return a
}
const gearLimit=150;
let selectedTrophy=null,useTrophies=false,forgeTier=0,dropLevel=1;
function gearLabel(a){
 const hue=modFor(a)?.color;
 return '<span class="rarity'+a.rank+'"'+(hue?' style="color:#'+hue+'"':'')+'>'+gearName(a)+'</span>'
}
function forgeView(){
 const level=rank(S.fields.Smithing),lv=forgeLevel(forgeTier);
 const tabs='<div class="planTabs">'+['Standard sets','Monster trophies'].map((label,i)=>'<button data-op="smithType" data-key="'+i+'" aria-pressed="'+(+useTrophies===i)+'">'+label+'</button>').join('')+'</div>';
 if(useTrophies)return tabs+trophyView();
 let html=tabs+'<div class="smithPick"><b>Smithing '+level+'</b><select id="forgeTier" aria-label="Forge tier">'+optionsFor(patterns.map((_,i)=>i),forgeTier,n=>patterns[n][0]+' · Smithing '+forgeLevel(n))+'</select></div>'+
 '<p class="smithTip">'+(level<lv?'Train Smithing by smelting bars or making swords. This set unlocks at '+lv+'.':'Forge with supplies from your inventory. Weapons adapt to your current class. Equip requirements use trained levels.')+'</p>';
 for(let i=0;i<7;i++){
  const code='smith'+forgeTier+'x'+i,a=specItem(code),{recipe,shards}=craftBook[code];
  const resource=(label,have,n)=>'<span class="'+(have>=n?'green':'amber')+'">'+label+' '+fmt(have)+'/'+n+'</span>';
  const costs=Object.entries(recipe).map(([k,n])=>resource(goods[k][0],S.bag[k]||0,n));
  if(shards)costs.push(resource('Shards',S.shards,shards));
  html+=entry(a,gearLabel(a),bonusLine(a)+' · '+equipText(a)+'<br>'+costs.join(' · '),action('Materials','q-supply',code)+action(level<lv?'Locked':'Forge','forge',code,!mayForge(code)||S.finds.length>=gearLimit))
 }
 return html
}

