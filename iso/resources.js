// Resource tracks adapted from
// microscapewiki.com/skills/{mining,woodcutting,smithing,fishing,cooking}/.
// Reference timing and XP are finalized by balance.js. Original seconds are used for save migration.
// Old inventory keys for iron, deadwood and cavefin stay intact.
const tracks={mine:[],wood:[],fish:[],bar:[],board:[],food:[],herb:[]};
const familyLabels={mine:'Mining',wood:'Woodcutting',fish:'Fishing',bar:'Smelting',board:'Carpentry',food:'Cooking',herb:'Herbalism'};
const sources={},materials={};
const nodeAt=id=>jobs[id]?.gather?(jobs[id].alias||id):siteKey(id);
const workChoices=key=>tracks[key]||workBands.map(n=>n===1?key:key+'_'+n);
const resourceJob=(key,id,level,xp,sec,out,label,price,color,needs={},verb='',side=null)=>{
 const baseJob=jobs[key],gather=['mine','wood','fish','herb'].includes(key);
 const img=({mine:7,wood:6,fish:5,bar:9,board:8,food:12,herb:4})[key];
 const name=label.replace(/^Raw /,'');
 const t=jobs[id]={...baseJob,id,skill:name,title:verb+' '+name,node:id===key?undefined:key,required:level,tier:level,sec,xp,out,yield:1,needs:{...needs},gather,side,color,img:baseJob.img};
 fields[id]=fields[key];tracks[key].push(id);sources[out]=id;
 goods[out]=[label,img,price];materials[out]={color,key};
 if(side)sources[side]??=id;
 return t
};
const ores=[
 ['mine',1,15,26,'copperOre','Copper Ore',3,0xcf7844],
 ['tinVein',1,15,26,'tinOre','Tin Ore',3,0xa8c4c7],
 ['ironVein',15,35,30,'ore','Iron Ore',5,0xaaa6a7],
 ['silverVein',20,40,34,'silverOre','Silver Ore',7,0xdfedff],
 ['coalSeam',30,56,38,'coalOre','Coal',8,0x514c6f],
 ['goldVein',40,66,40,'goldOre','Gold Ore',14,0xf6bd49],
 ['mithrilVein',55,91,46,'mithrilOre','Mithril Ore',23,0x65c6fa],
 ['adamantVein',70,95,60,'adamantOre','Adamantite Ore',38,0x68d299],
 ['progriteVein',85,125,90,'progriteOre','Progrite Ore',70,0xb593fc],
 ['starVein',95,230,108,'starOre','Star Ore',98,0xffdd91]
];
for(const row of ores)resourceJob('mine',...row,{},'Mining');
for(const [id,lv,xp,sec,key,name,price,color,needs] of [
 ['bar',1,6,18,'bronzeBar','Bronze Bar',10,0xc67b4c,{copperOre:1,tinOre:1}],
 ['smeltIron',15,12,26,'bar','Iron Bar',18,0xada9af,{ore:2}],
 ['smeltSilver',20,13,26,'silverBar','Silver Bar',19,0xe1f0f9,{silverOre:1}],
 ['smeltSteel',30,20,34,'steelBar','Steel Bar',32,0x90a5bc,{ore:1,coalOre:1}],
 ['smeltGold',40,22,30,'goldBar','Gold Bar',36,0xecba51,{goldOre:1}],
 ['smeltMithril',50,35,46,'mithrilBar','Mithril Bar',75,0x73cdf2,{mithrilOre:1,coalOre:2}],
 ['smeltAdamant',70,96,108,'adamantBar','Adamant Bar',210,0x65c887,{adamantOre:2,coalOre:3}],
 ['smeltProgrite',85,186,198,'progriteBar','Progrite Bar',495,0xbb92fb,{progriteOre:2,coalOre:5}],
 ['smeltStar',95,460,240,'starBar','Starfall Bar',920,0xffdd91,{starOre:2,progriteBar:1,coalOre:3}]
])resourceJob('bar',id,lv,xp,sec,key,name,price,color,needs,'Smelting');
for(const [id,lv,xp,sec,key,name,color] of [
 ['wood',1,12,22,'log','Deadwood',0x9a623b],
 ['oakTree',15,30,22,'oakLog','Oak',0x709e46],
 ['willowTree',30,50,22,'willowLog','Willow',0x70b584],
 ['mapleTree',45,100,26,'mapleLog','Maple',0xd45b2b],
 ['yewTree',60,175,28,'yewLog','Yew',0x398867],
 ['magicTree',75,250,30,'magicLog','Magic',0x7786dc],
 ['nightTree',90,330,40,'nightLog','Nightthorn',0xbb669c],
 ['sunTree',99,440,48,'sunLog','Sunheart',0xf3b651]
]){
 const plank=lv===1?'board':key.replace('Log','Plank');
 const t=resourceJob('wood',id,lv,xp,sec,key,lv===1?name:name+' Logs',3+floor(lv/3),color,{},'Cutting');
 t.siteName=name+(lv===1?'':' tree');
 resourceJob('board',lv===1?'board':'saw'+id,lv,10+floor(xp*1.25),24+floor(lv/5),plank,lv===1?'Timber':name+' Plank',10+lv,color,{[key]:2},'Sawing')
}
resourceJob('herb','herb',1,6,24,'herb','Nightshade',3,0xad77c6,{},'Gathering');
resourceJob('herb','plumes',1,8,16,'feather','Feather',2,0xe2cfa4,{},'Gathering');
resourceJob('herb','gingerRoot',10,19,24,'ginger','Ginger',6,0xdba03b,{},'Gathering');
for(const [key,name,price] of [['oil','Fish Oil',6],['shell','Shell Plates',16],['sharkHide','Sharkskin',23],['rayHide','Ray Leather',34]]){
 goods[key]=[name,key==='oil'?13:29,price]
}
for(const [id,lv,xp,sec,key,name,color,bait,cook,cxp,hp,minutes,side] of [
 ['fish',1,15,30,'fish','Cavefin',0x67b5ca,{},1,12,3,25,'oil'],
 ['netShrimp',1,40,30,'shrimp','Shrimp',0xef9973,{},1,10,3,20,null],
 ['frogPool',1,8,18,'frog','Frog',0x91bb63,{},1,10,3,20,null],
 ['sardinePool',10,50,30,'sardine','Sardine',0xa9c9de,{shrimp:1},5,20,4,28,'oil'],
 ['troutPool',20,55,30,'trout','Trout',0xbd925d,{feather:1},15,42,7,35,'oil'],
 ['salmonPool',30,70,30,'salmon','Salmon',0xef806b,{feather:1},25,54,9,44,'oil'],
 ['lobsterPool',40,83,30,'lobster','Lobster',0xde553d,{},40,72,12,55,'shell'],
 ['swordPool',50,89,30,'swordfish','Swordfish',0x5293d5,{},45,84,14,70,'oil'],
 ['pyrePool',60,100,30,'pyreshell','Pyreshell',0xed7934,{frog:1},60,100,14,85,'shell'],
 ['sharkPool',76,110,30,'shark','Shark',0x7998b6,{},80,126,20,110,'sharkHide'],
 ['rayPool',81,115,30,'ray','Manta Ray',0xa680cd,{},91,130,22,140,'rayHide']
]){
 const t=resourceJob('fish',id,lv,xp,sec,key,'Raw '+name,4+floor(lv/4),color,bait,'Catching');
 t.siteName=name+' pool';
 const food=key==='fish'?'food':'meal'+key;
 const meal=resourceJob('food',key==='fish'?'food':'cook'+key,cook,cxp,26,food,key==='frog'?'Frog on a Stick':(key==='pyreshell'?'Braised ':'Roast ')+name,12+floor(lv*.8),color,key==='pyreshell'?{pyreshell:1,ginger:1}:key==='frog'?{frog:1,log:1}:{[key]:1},'Cooking',side);
 meal.catchKey=key;
 healing[food]=hp;goods[food][3]=minutes;
 t.recipe=sources[food]
}
const foodDefense=id=>id==='mealpyreshell'?2:0;
const foodLabel=id=>'+'+(healing[id]+passive('meal'))+' HP · +'+goods[id][3]+' min'+(foodDefense(id)?' · +2 Defense while slotted and stocked':'');
// Assign individual harvests to fixed locations, keeping open approaches.
function distribute(zone,base,names){
 let n=0;for(const spot of siteSets[zone])if(spot[0]===base)spot[0]=names[n++]
}
distribute(10,'mine',['mine','ironVein','goldVein','mithrilVein','progriteVein']);
distribute(9,'wood',['wood','oakTree','mapleTree','magicTree']);
siteSets[10].push(['tinVein',5,-34],['silverVein',34,-5],['coalSeam',-24,-5],['adamantVein',-5,34],['starVein',-35,35]);
siteSets[9].push(['willowTree',35,-5],['yewTree',-35,5],['nightTree',-36,-25],['sunTree',-36,36],['plumes',5,-35],['gingerRoot',-5,35],['frogPool',5,25]);
// The same shoreline drives the art, collision grid, map and casting points.
for(const i of [2,6,9,13])siteSets[i]=siteSets[i].filter(([k])=>siteKey(k)!=='fish');
const ponds=[],castsAt={};
function addPond(name,x,z,w,h,deep,shallows,spots){
 const seed=ponds.length*2.3;
 function edge(a){return 1+.085*Math.sin(3*a+seed)+.057*Math.cos(5*a-seed)+.043*Math.sin(9*a+.7)}
 function point(a,r=1){return {x:x+w*Math.cos(a)*r*edge(a),z:z+h*Math.sin(a)*r*edge(a)}}
 function radius(u,v){
  const dx=(u-x)/w,dz=(v-z)/h;
  return Math.hypot(dx,dz)/edge(Math.atan2(dz,dx))
 }
 const pond={name,x,z,w,h,deep,shallows,point,radius,spots:[]};ponds.push(pond);
 for(const [job,degrees] of spots){
  const a=degrees*Math.PI/180,bank=point(a),d=Math.hypot(bank.x-x,bank.z-z),dx=(bank.x-x)/d,dz=(bank.z-z)/d;
  const spot={job,x:bank.x-dx*1.62,z:bank.z-dz*1.62,stand:{x:bank.x+dx*1.56,z:bank.z+dz*1.56},bank,dx,dz,pond};
  pond.spots.push(spot);castsAt[job]=spot;siteSets[9].push([job,spot.x,spot.z])
 }
}
addPond('Willowmere',0,-30,5.6,3.9,0x0c394d,0x399d91,[['netShrimp',111],['fish',4]]);
addPond('Reedwater',1,26,5.3,3.55,0x0b403e,0x55a578,[['frogPool',-142],['sardinePool',25]]);
addPond('Moonbrook',32,5,5.9,3.8,0x103961,0x50aebe,[['troutPool',161],['salmonPool',-35]]);
addPond('Ember Fen',-28,5,4.9,3.75,0x1d334f,0x608ca3,[['lobsterPool',-145],['pyrePool',16]]);
addPond('Stillwater',29,-30,4.55,3.45,0x0a3455,0x428eae,[['swordPool',84]]);
addPond('The Drowned Mere',31,30,5.15,3.8,0x152d57,0x466ca3,[['sharkPool',190],['rayPool',12]]);
// Leave the western bank of Reedwater clear for the tapping tree.
for(const spot of siteSets[9])if(spot[0]==='sap'&&spot[2]===25)spot[1]=-7;
siteSets[9].push(['food',-6,-26]);
for(const id of tracks.food)jobs[id].land=9;
for(const key of ['mine','fish','wood','herb'])for(const id of tracks[key]){
 jobs[id].land=siteSets.findIndex(row=>row.some(s=>s[0]===id))
}
// Keep the old level-only task keys readable for imported saves.
for(const [key,ids] of Object.entries(tracks))for(const n of workBands.slice(1)){
 const id=key+'_'+n;
 if(!jobs[id])continue;
 const replacement=ids.filter(k=>jobs[k].required<=n).at(-1);
 jobs[id]={...jobs[replacement],id,node:key,alias:replacement}
}
jobs.blade.required=15;
for(const n of workBands.slice(1))jobs['blade_'+n].required=max(n,15);
tracks.blade=['blade',...workBands.filter(n=>n>=20).map(n=>'blade_'+n)];
familyLabels.blade='Smithing';
const resourceName=id=>jobs[id].siteName||jobs[id].skill;
const gradeName=id=>'Lv '+activityLevel(jobs[id])+' · '+jobs[id].skill;
const forgeLevel=i=>i===1?15:patterns[i][1];
const materialsForTier=[
 ['bronzeBar','board'],['bar','board'],['bar','oakPlank'],['steelBar','willowPlank'],
 ['steelBar','willowPlank'],['goldBar','maplePlank'],['mithrilBar','yewPlank'],['adamantBar','yewPlank'],
 ['adamantBar','magicPlank'],['progriteBar','nightPlank'],['starBar','sunPlank']
];
function gearMaterials(tier,slot){
 const [metal,plank]=materialsForTier[tier],cost={[metal]:[2,2,4,2,3,1,1][slot]+(tier===1?1:0),[plank]:slot===0?2:1};
 if(!tier)cost[plank]=1;
 if(tier===2||tier===4)cost.silverBar=tier===2?1:2;
 if(tier===5)cost.steelBar=2;
 if(tier===8)cost.mithrilBar=2;
 if(tier>=2)cost[slot===3||slot===4?'cloth':slot===5||slot===6?'resin':'gem']=tier-1;
 if(tier>=4)cost[slot===0||slot===1?'lens':'slate']=tier-3;
 if(tier>=6)cost.sigil=tier-5;
 if(tier>=8)cost.ward=tier-7;
 if(tier>=2&&slot!==0)cost[tier>=10?'rayHide':tier>=8?'sharkHide':tier>=4?'shell':'oil']=slot===2?2:1;
 return cost
}

