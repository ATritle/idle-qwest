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

