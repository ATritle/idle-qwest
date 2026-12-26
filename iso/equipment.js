const parts=['head','armour','torso','pants','boots','gloves'];
const classes=['Mage','Warrior','Archer'],armsNames=['Staff','Sword','Bow'];
const weaponLooks=[['Firebrand','Crook','Sun spear','Star scepter','Moon crescent'],['Longsword','Brass falchion','Sunblade','Icebrand','Moonsteel'],['Yew bow','Horn bow','Sun bow','Glacier bow','Night bow']];
const armName=(name,p=S.look.primary)=>p?name.replace(/staff|sceptre/i,armsNames[p]):name;
const wardrobes={
 primary:classes,
 face:['Male','Female'],body:['Male','Female'],skin:['Honey','Umber','Ivory','Chestnut'],hair:['Copper','Raven','Ash','Wheat','Auburn','Silver'],style:['Bald','Cropped','Long','High knot','Swept','Braids'],beard:['Clean shaven','Stubble','Moustache','Goatee','Full beard','Braided beard'],weapon:['Firebrand','Crook','Sun spear','Star scepter','Moon crescent'],
 head:['No cowl','Crimson hood','Ash cowl','Sun crown','Winged helm','Iron visor','Ranger band'],armour:['None','Hide pads','Steel mantle','Royal plate','Spiked mail','Single spaulder','Scale coat','Thorn guard'],torso:['Red tunic','Fir vest','Dusk robe','Ember silk'],pants:['Charcoal','Tan','Indigo','Runewoven'],boots:['Leather','Black hide','Iron greaves','Gilt sabatons'],gloves:['Linen','Hide','Iron cuffs','King’s grasp']
};
// All team choices are appearance data. The realm validates these indices
// through the same whitelist as equipment when joining or saving a look.
const trainerNames=['Rook','Mira','Briar','Pax'],buddyNames=['Cindlet','Rillbit','Fernwhisk','Sparkimp'];
const coatColors=['ce3733','3679da','74a63b','f9b626','20b9ac','a367d5','ec6590'];
Object.assign(wardrobes,{trainer:trainerNames,buddy:buddyNames,coat:coatColors,chosen:['Start','Saved'],classic:['Trainer','Classic']});
const initialLook={trainer:0,buddy:0,coat:0,chosen:0,classic:0,primary:0,face:0,body:0,skin:0,hair:0,head:0,style:4,beard:4,weapon:0,armour:2,torso:0,pants:0,boots:0,gloves:1};
const tiers=['Worn','Tempered','Runic','Mythic'],slotNames=['Weapon','Head','Armour','Torso','Pants','Boots','Gloves'];
const pieces=['Staff','Helm','Cuirass','Tunic','Leggings','Boots','Gauntlets'],emblems=['Zap','Star','Shield','UserRound','ArrowUpRight','Wind','Flame'];
function restoreGear(v){
 const valid=a=>a&&Number.isInteger(a.slot)&&a.slot>=0&&a.slot<7&&Number.isInteger(a.rank)&&a.rank>0&&a.rank<=4&&Number.isInteger(a.plus)&&a.plus>=0&&a.plus<=3;
 S.finds=Array.isArray(v.finds)?v.finds.filter(valid).slice(0,gearLimit):[];
 S.worn=Array.from({length:7},(_,i)=>valid(v.worn?.[i])&&v.worn[i].slot===i?v.worn[i]:null);
 S.shards=Number.isSafeInteger(v.shards)&&v.shards>=0?v.shards:0;
 S.unlocks=parts.filter(k=>Array.isArray(v.unlocks)&&v.unlocks.includes(k));
 // Preserve choices from the expanded wardrobe when loading an existing
 // character. Only original options participate in the classic editor.
 const extended=v.look?.build!=null?v.look:v.archivedLook;
 if(extended&&typeof extended==='object')S.archivedLook=Object.fromEntries(
  Object.entries(extended).filter(([key,n])=>/^[a-zA-Z]{1,20}$/.test(key)&&Number.isInteger(n)&&n>=0&&n<100)
 );
 const base={...initialLook};
 for(const [k,a] of Object.entries(wardrobes)){
  const n=v.look?.[k];if(Number.isInteger(n)&&n>=0&&n<a.length&&(!parts.includes(k)||n!==3||S.unlocks.includes(k)))base[k]=n
 }
 if(v.look?.face>=wardrobes.face.length)base.face=base.body;
 if((v.look?.beard==null||v.look.beard>=wardrobes.beard.length)&&base.face)base.beard=0;
 S.look=base;
 S.overlay=Object.fromEntries(['weapon',...parts].map(k=>[k,v.overlay?.[k]===true]));
 if(S.pos&&![S.pos.x,S.pos.z].every(Number.isFinite))S.pos=null
}
const rating=a=>a?(gearSpec(a)?.[3]||a.rank)+a.plus:0;
const attack=()=>Number(S.enchanted)+(canWear(S.worn[0])?weaponValue(S.worn[0]):0);
const armour=()=>S.worn.slice(1).reduce((v,a)=>v+(canWear(a)?rating(a):0),0);
const defence=()=>floor(armour()/6);
const maxHealth=()=>max(10,trained());
const gearName=a=>armName(gearSpec(a)?.[0]||tiers[a.rank-1]+' '+pieces[a.slot])+(a.plus?' +'+a.plus:'');
function unlockStyle(key,time){
 if(S.unlocks.includes(key))return;
 S.unlocks.push(key);record('New look · '+wardrobes[key][3],emblems[parts.indexOf(key)+1],0,time)
}
function craftedLook(id,time){unlockStyle(({blade:'gloves',pot:'torso',board:'pants'})[id],time)}
function kitPanel(){
 let html='<div class="loadout">'+[['Max hit',playerHit()],['Defence',activeStats().defense],['Combat',trained()],['Shards',S.shards]].map(([k,v])=>'<div><strong>'+v+'</strong>'+k+'</div>').join('')+'</div><p>Accuracy '+activeStats().accuracy+' · '+maxHealth()+' HP. Auto-eat at '+eatThreshold()+'% HP. Stats use your current weapon style.</p>';
 html+='<div class="switch equipTabs">'+[['bag','Stored gear ('+S.finds.length+')'],['worn','Equipped'],['tools','Tools'],['forge','Forge'],['odds','Drops'],['relics','Relics']].map(([k,v])=>'<button data-op="tab" data-key="'+k+'" class="'+(equipmentTab===k?'on':'')+'">'+v+'</button>').join('')+'</div>';
 if(equipmentTab==='relics')return html+relicPanel();
 if(equipmentTab==='tools')return html+toolsPanel();
 if(equipmentTab==='odds')return html+dropGuide();
 if(equipmentTab==='worn'){
  const slot=S.relics.socket;
  if(slot)html+='<div class="rMemory">Memory · '+relicText(slot)+' '+action('View','r-view',slot)+'</div>';
 html+='<div class="row"><h3>Equipped</h3>'+action('Change look','rename')+'</div>';
 for(const [i,a] of S.worn.entries()){
  const cost=a?(a.plus+1)*15:0;
  html+=entry(a||21+i,a?gearLabel(a):i===0?(S.enchanted?'Runebound '+armsNames[S.look.primary]:'Ember '+armsNames[S.look.primary]):slotNames[i],a?(bonusLine(a)+' · '+(canWear(a)?slotNames[i]:'Inactive · Requires '+equipText(a))+(S.overlay[['weapon',...parts][i]]?' · Cosmetic':'')+relicStatus(a)):i?'Empty':'Base weapon',
   a?(a.plus<3?action('↑ '+cost+'g + 1 shard','temper',i,!S.shards||S.gold<cost):'<small>Max</small>')+action('Remove','remove',i,S.finds.length>=gearLimit):'')
 }
 }else if(equipmentTab==='bag'){
 html+='<h3>Stored gear · '+S.finds.length+' / '+gearLimit+'</h3><p>Salvage spares for shards. From 30 items, duplicate drops become shards automatically. At capacity, unique signature finds wait in Relics. Other drops become shards.</p>';
 for(let [i,a] of S.finds.entries()){
  const old=S.worn[a.slot],value=b=>a.slot?rating(b):weaponValue(b);
  let delta=value(a)-(canWear(old)?value(old):0);
  html+=entry(a,gearLabel(a),(Object.hasOwn(foeTitles,a.from)?foeTitles[a.from]:a.from==='gift'?'First hunt':Object.hasOwn(raids,a.from)?raids[a.from].name:'Forged')+' · '+bonusLine(a)+' · '+equipText(a)+'<br>'+(delta>0?'+':'')+delta+(a.slot?' Defense':' accuracy')+' vs equipped'+relicStatus(a),action(!canWear(a)?'Locked':'Equip','wear',i,!canWear(a))+action('Salvage +'+a.rank,'salvage',i))
 }
 if(!S.finds.length)html+='<div class="emptyLoot">'+art(14)+'Deposit gear at the Coinhouse to equip it.</div>';
 }else{
 html+=forgeView();
 }
 return html
}
function kitAction(op,k){
 if(op.startsWith('r-'))return relicAction(op,k);
 if(op==='smithType'){useTrophies=k==='1';drawPanel();return true}
 if(op==='trophy'){openPage('kit');equipmentTab='forge';useTrophies=true;selectedTrophy=k;drawPanel();return true}
 if(op==='loot'){openPage('kit');equipmentTab='odds';dropLevel=+k;drawPanel();return true}
 if(op==='tab'){if(k==='relics'){relicKind='';relicFocus=S.relics.pin||null}if(k==='tools')toolTab=toolCode(current())||toolTab;equipmentTab=k;drawPanel();return true}
 if(op.startsWith('t-'))return toolAction(op,k);
 if(!['temper','remove','wear','salvage','forge'].includes(op))return false;
 const i=Number(k),a=S.worn[i],b=S.finds[i],old=duration(current());
 if(op==='temper'&&a&&a.plus<3&&S.shards&&S.gold>=(a.plus+1)*15){S.gold-=(a.plus+1)*15;S.shards--;a.plus++;world.cue('smith',{});record('Improved '+gearName(a),'Hammer')}
 if(op==='wear'&&b&&canWear(b)){S.finds.splice(i,1);if(S.worn[b.slot])S.finds.push(S.worn[b.slot]);S.worn[b.slot]=b;equipmentTab='worn';record('Equipped '+gearName(b),21+b.slot)}
 if(op==='remove'&&a&&S.finds.length<gearLimit){S.worn[i]=null;S.finds.push(a)}
 if(op==='salvage'&&b){
  if(relicBook[b.code]&&!S.worn.some(a=>a?.code===b.code)&&!S.finds.some(a=>a!==b&&a.code===b.code)&&!confirm('Salvage your last '+gearName(b)+'? You will need to find another copy to continue training.'))return true;
  S.finds.splice(i,1);S.shards+=b.rank;record('Salvaged '+gearName(b),'Sparkles')}
 if(op==='forge'){
  const item=craftEquipment(k);
  if(item)world.cue('smith',{});
  if(item&&packFull()){beginDeposit(Date.now());world.reset();mod.close()}
  else if(item)toast('Forged '+gearName(item)+' · In bag')
 }
 S.progress=round(S.progress*duration(current())/old);
 if(S.mode==='running'&&unavailable(current()))stopFor(unavailable(current()),Date.now());
 world.dress();save();paint();if(op!=='forge'&&op!=='temper')tone(510);return true
}
readAdventure();migrateXP(S);restoreGear(S);loadProgress(S);loadTools(S);lifeInit(S);loadIdle(S);loadQueue(S);


