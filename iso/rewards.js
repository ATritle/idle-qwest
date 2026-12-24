// One trophy family for each silhouette. Every encounter also owns its own
// pair of exclusive, level-scaled items. The guide and the rolls share data.
const trophies={},signature={},trophyPlans={},trophyTypes={
 pack:['Rat','Sinew','Gnawer','Scufflers',5,'meat','b98965'],
 guard:['Boneguard','Knuckle','Marrow','Vambraces',6,'bone','d8cbaa'],
 mire:['Mire','Jelly','Quagmire','Slickers',5,'fish','72d675'],
 warden:['Warden','Key','Lockjaw','Faceguard',1,'slate','8aa7cf'],
 lord:['King','Signet','Regicide','Hauberk',2,'sigil','ffb742'],
 reaper:['Reaper','Clapper','Knell','Vestments',3,'lily','bb90fa'],
 lantern:['Lantern','Wick','Ghostlight','Veil',1,'lily','79d9ef'],
 wolf:['Fanghound','Pelt','Howl','Legwraps',4,'resin','aaaccf'],
 titan:['Titan','Geode','Quake','Plate',2,'gem','73ceee'],
 stag:['Root Stag','Antler','Hartwood','Crown',1,'log','92cf69'],
 seer:['Veil Seer','Iris','Dreaming','Robes',3,'silk','b479fd'],
 drake:['Drake','Scale','Cinderheart','Greaves',4,'lens','f97a4e'],
 scorpion:['Barbtail','Venom','Sting','Claws',6,'copperOre','a48be6'],
 mimic:['Mimic','Latch','Avarice','Cuirass',2,'bar','ffbd63'],
 bat:['Vault Bat','Membrane','Echo','Treads',5,'bone','bb73b3'],
 moth:['Shroud Moth','Dust','Lunaris','Silks',3,'silk','81dfcf'],
 spider:['Weaver','Spinneret','Widow','Gloves',6,'silk','cf6891'],
 cobra:['Adder','Fang','Viper','Coils',4,'herb','80c784'],
 cap:['Sporeling','Spores','Mycelium','Cap',1,'cap','f78a6d'],
 crab:['Silt Crab','Pincer','Riptide','Shell',2,'shell','f09872'],
 cyclops:['One-Eye','Tooth','Sunder','Stompers',5,'slate','dcd586'],
 wasp:['Vesper Wasp','Comb','Swarm','Visor',1,'resin','eab84d'],
 imp:['Imp','Horn','Hellion','Grips',6,'impweed','f86456'],
 hydra:['Hydra','Heart','Threefold','Scales',2,'sigil','6bbfdb'],
 raven:['Carrion Crow','Pinion','Blackwing','Striders',5,'feather','9794df'],
 sovereign:['Veyr','Ember','Eternal','Regalia',3,'sigil','ffeabb']
};
const creatureOf=id=>formsByHunt[id]||id;
for(const [kind,[noun,partName,title,sub,slot,common,color]] of Object.entries(trophyTypes)){
 const mat='remains_'+kind,levels=huntLevels.slice(1).filter(id=>creatureOf(id)===kind);
 const first=foeStats[levels[0]].level;
 const tier=min(10,1+floor(first/10)),style=patterns[tier];
 goods[mat]=[noun+' '+partName,270+Object.keys(trophies).length,7+tier*6];
 trophies[mat]={kind,color,first:levels[0]};
 const code='trophy_'+kind,metal=materialsForTier[tier][0];
 newGear(code,sub+' of '+noun,slot,style[1],color,style[3+slot]+1,tier<4?2:tier<7?3:4);
 affixes[code][['magic','accuracy','power','ranged'][slot%4]]=1+floor(tier/2);
 trophyPlans[code]={mat,tier,recipe:{[mat]:3,[metal]:2},shards:0};
 for(const id of levels){
  const n=foeStats[id].level,grade=n===99?10:floor(n/10),base=patterns[grade];
  const prefix=id.startsWith('hunt')&&n!==99?crests[floor((n-1)/12)]+' ':n===99?'Veyr’s ':'';
  const arm='hide_'+id,weapon='fang_'+id;
  newGear(weapon,prefix+title+' Staff',0,n,color,base[3].map((p,i)=>p+1+floor(n/18)+(i===slot%4?1:0)),n<60?3:4);
  newGear(arm,prefix+title+' '+sub,slot,n,color,base[3+slot]+1+floor(n/42),n<60?3:4);
  affixes[arm][['magic','accuracy','power','ranged'][slot%4]]=1+floor(n/16);
  const boss=['hydra','lord','sovereign','reaper'].includes(kind);
  // A single fast Wisp used to give three times the rolls of the rat pack.
  const odds=n===99?1024:boss?768:id==='wisp'?512:n<10?128:n<30?256:n<60?384:512;
  signature[id]=[[common,4,1+floor(n/35)],[mat,boss?16:8],[weapon,odds],[arm,2*odds]];
  // Retain the original first encounters' secondary loot and the level-wide
  // gear rolls. New shapes don't inherit an unrelated rat or slime roll.
 }
}
function trophyView(){
 const lv=rank(S.fields.Smithing);
 const sorted=Object.entries(trophyPlans).sort((a,b)=>Number(b[1].mat===selectedTrophy)-Number(a[1].mat===selectedTrophy)||Number(!!S.bag[b[1].mat])-Number(!!S.bag[a[1].mat])||a[1].tier-b[1].tier);
 return '<p class="smithTip">Combine three matching trophies with two bars. Each recipe lists the first hunt that supplies it. Signature drops are exclusive to hunts.</p>'+sorted.map(([code,d])=>{
  const a=specItem(code),id=trophies[d.mat].first;
  const costs=Object.entries(d.recipe).map(([key,n])=>'<span class="'+(S.bag[key]>=n?'green':'amber')+'">'+goods[key][0]+' '+(S.bag[key]||0)+'/'+n+'</span>').join(' · ');
  return entry(a,gearLabel(a),bonusLine(a)+' · '+equipText(a)+'<br>Smithing '+forgeLevel(d.tier)+' · '+planName(id)+'<br>'+costs,action('Hunt','q-pick',id)+action(lv<forgeLevel(d.tier)?'Locked':'Forge','forge',code,!mayForge(code)||S.finds.length>=gearLimit))
 }).join('')
}

