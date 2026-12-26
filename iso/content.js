// Map identifiers above eight are separate destinations. The first nine areas share the crypt.
const realmOf=i=>i>=9&&i<=11||i===19?i:0,realms=[0,9,10,11,19];
lands.push('Gloamwood','Blackvein Caverns','Stillbell Graveyard');
lands[1]='Broken Vault';lands[8]='Rootbound Chapel';
const realmNames={0:'Hollow Crypt',9:'Gloamwood',10:'Blackvein Caverns',11:'Stillbell Graveyard',19:'Coinhouse'};
const siteSets=[
 [['guard',3,0],['rest',0,4],['bonework',-3,1],['weave',1,-4]],
 [['warden',-2,-1],['cut',2,3],['guard',3,-2]],
 [['fish',-2,-1],['fish',3,2],['mire',3,-2]],
 [['board',-3,1],['bar',1,-3],['blade',3,1]],
 [['rest',-2,-1],['pot',2,-2],['food',2,3]],
 [['pack',0,-2],['guard',2,2],['cult',-3,1]],
 [['mire',-2,2],['fish',2,-2],['pack',2,3]],
 [['lord',0,-2],['guard',2,2]],
 [['incense',-2,1],['brew',2,-3],['pot',2,2],['pack',-2,-2]],
 [['wood',-4,0],['wood',2,-6],['herb',0,-4],['mushroom',4,1],['sap',-6,5],['rest',1,5],['fang',5,-4],['pack',-5,-5],['thorn',6,6],['fish',-2,8]],
 [['mine',-4,0],['mine',5,-5],['crystal',0,-5],['quarry',-6,5],['cut',1,6],['rest',-2,5],['golem',5,1],['mire',-6,-5],['drake',6,7]],
 [['rest',-4,1],['lily',3,-3],['incense',-6,5],['bonework',4,3],['wisp',-6,-5],['reaper',6,-6],['brew',1,7]]
];
lands.push('Rotunda','Silt Vault','Sable Hall','Old Mill','Bell Keep','Ash Library','Crown Hall');
siteSets.push(
 [['rest',0,3],['pack',-2,-2],['weave',3,0]],
 [['mire',2,1],['fish',-2,-2]], [['warden',0,2],['bonework',3,-2]],
 [['board',-2,1],['bar',2,-2],['guard',2,2]], [['cult',-2,0],['rest',2,2]],
 [['incense',-2,-2],['pot',2,1],['guard',-2,2]], [['lord',0,-2],['warden',3,2]]
);
// Keep realm IDs stable for tasks, travel orders and saves. The outer eight
// sites in each plan are districts linked by roads, numbered clockwise.
const districts={
 9:{step:30,edges:['01','03','05','07','12','23','34','56','67','78'],
    sites:['rest','wood herb','fang sap wood','mushroom fish','wood thorn herb','sap rest','mushroom pack wood','herb fish','fang thorn pack']},
 10:{step:29,edges:['01','03','07','12','23','34','45','56','67','78'],
    sites:['rest','mine crystal','quarry golem mine','cut mire','mine drake crystal','quarry rest','mire mine cut','crystal golem','drake quarry mine']},
 11:{step:28,edges:['01','05','12','18','23','34','45','56','67','78'],
    sites:['rest','incense wisp','lily reaper','brew bonework','lily wisp','incense rest','bonework reaper','wisp lily','brew lily']}
};
const compass=[[0,0],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1]];
for(const [zone,d] of Object.entries(districts)){
 d.centers=compass.map(([x,z])=>[x*d.step,z*d.step]);
 siteSets[zone]=d.sites.flatMap((list,index)=>{
  const [x,z]=d.centers[index],jobs=list.split(' ');
  const points=jobs.length===1?[[5,5]]:jobs.length===2?[[-5,4],[5,-4]]:[[-6,-3],[5,-5],[2,6]];
  return jobs.map((key,j)=>{
   const [a,b]=points[j];
   return [key,x+(index%2?-b:a),z+(index%2?a:b)]
  })
 })
}
for(const [i,row] of siteSets.entries())if(!districts[i]){
 const pads=[[7,-1],[-1,7],[-7,0],[1,-7]];
 siteSets[i]=row.map(([key],j)=>[key,...pads[(j+i)%4]])
}
lands[19]='Coinhouse';siteSets[19]=[];
const regionJobs=i=>[...new Set(siteSets[i].map(s=>s[0]))];
const homeOf=id=>{const key=nodeAt(id);return siteSets[jobs[key]?.land]?.some(s=>s[0]===key)?jobs[key].land:siteSets.findIndex(row=>row.some(s=>s[0]===key))}
jobs.wood.land=jobs.herb.land=9;jobs.mine.land=10;
const alts={bonework:'board',weave:'board',cut:'board',incense:'pot',brew:'pot',mushroom:'herb',sap:'wood',crystal:'mine',quarry:'mine',lily:'herb'};
const extras=[
 ['mushroom','Foraging','Gathering dusk caps',30,9,4,1,11,'cap','Dusk cap',5],
 ['sap','Tapping','Drawing black resin',31,9,6,2,17,'resin','Black resin',7],
 ['crystal','Prospecting','Excavating moonstones',32,10,8,3,25,'gem','Moonstone',10],
 ['quarry','Quarrying','Splitting slate',33,10,5,2,14,'slate','Slate',5],
 ['lily','Gravetending','Picking ghost lilies',34,11,5,1,12,'lily','Ghost lily',6],
 ['cut','Lapidary','Faceting moonstones',35,10,6,2,34,'lens','Moon lens',37,{gem:2,slate:1}],
 ['weave','Weaving','Weaving a shroud',29,0,7,2,30,'cloth','Silk shroud',52,{silk:1,resin:2}],
 ['incense','Rituals','Blending spirit incense',36,11,5,1,22,'incense','Spirit incense',24,{lily:2,resin:1},12],
 ['bonework','Carving','Carving a ward',28,0,6,2,23,'ward','Bone ward',17,{bone:3}],
 ['brew','Remedies','Brewing dusk elixir',37,11,6,2,24,'elixir','Dusk elixir',24,{cap:2,lily:1},18]
];
for(const [id,skill,title,img,land,sec,en,xp,out,label,value,needs={},heal] of extras){
 goods[out]=[label,img,value,heal];jobs[id]={id,skill,title,img,land,sec,en,xp,out,needs}
}
const bestiary={
 pack:[1,'Plague Rats',0xb95d44],guard:[3,'Bone Guard',0xd08143],mire:[5,'Mire Slimes',0x58d384],lord:[22,'Hollow King',0xffac37],
 fang:[4,'Briar Fangs',0x80d843],thorn:[11,'Thorncaller',0x71ef8b],warden:[9,'Iron Warden',0x91c6fd],cult:[14,'Veil Priest',0xce60ee],golem:[8,'Geode Husk',0x49dbf9],drake:[18,'Cinder Drake',0xff5626],wisp:[2,'Pale Wisp',0x9ae5ff],reaper:[26,'Bell Reaper',0x976bff]
};
for(const [id,label,base,room,out,seconds] of [
 ['fang','Briar Fangs','rat',9,'resin',8],['thorn','Thorncaller','skeleton',9,'cap',12],
 ['warden','Iron Warden','skeleton',1,'slate',11],['cult','Veil Priest','skeleton',5,'silk',14],
 ['golem','Geode Husk','slime',10,'gem',10],['drake','Cinder Drake','rat',10,'lens',16],
 ['wisp','Pale Wisp','slime',11,'lily',6],['reaper','Bell Reaper','boss',11,'incense',22]
]){
 const l=bestiary[id][0],type=id+'Foe';
 raids[id]={name:label,pack:[type,...(id==='fang'?['rat']:[])],pay:4+2*l,base};
 jobs[id]={id,skill:label,title:'Hunting '+label,img:({slime:19,skeleton:17,rat:18,boss:20})[base],land:room,sec:seconds,en:2+floor(l/4),xp:10+5*l,out,needs:{}};
 foeTitles[type]=label;
 lootRules[type]=({fang:[['meat',2],['silk',4],['bronze',64]],thorn:[['shards',4],['oak',24]],warden:[['bone',1],['steel',40]],cult:[['shards',3],['kingsilk',48]],golem:[['shards',5],['visor',40]],drake:[['shards',2],['ashboots',32],['relic',128]],wisp:[['bone',3],['herb',4]],reaper:[['shards',1,3],['relic',32],['crown',64]]})[id]
}
const levelGap=id=>bestiary[id][0]-trained();
const threat=id=>levelGap(id)>=2?'Deadly':levelGap(id)>0?'Dangerous':levelGap(id)===0?'Even':'Favourable';
const riskLine=id=>'Lv. '+bestiary[id][0]+' · '+threat(id)+' · '+duelOdds(id);
const healing={meat:4,food:12,pot:20,incense:8,elixir:28};
function lifeInit(v){
 v={...v};
 S.hp=Number.isFinite(v.hp)?clamp(round(v.hp),1,maxHealth()):maxHealth();
 S.deaths=Number.isSafeInteger(v.deaths)?max(0,v.deaths):0;
 S.zone=realms.includes(v.zone)?v.zone:0;
 S.rebirth=!!v.rebirth;
 const route=v.passage,legacy=v.zone==null;
 S.passage=null;
 if(!S.rebirth&&route&&!route.death&&realms.includes(route.zone)){
  S.zone=route.zone;S.pos=S.destination=S.target=null;S.mode='idle';
  if(jobs[route.key]?.roost){S.task=route.key;S.resumeRoute=homeOf(S.task);S.zone=realmOf(S.resumeRoute)}
  else if(castsAt[nodeAt(route.key)]){S.zone=9;S.task=route.key;S.resumeRoute=9}
  else if(Number.isInteger(route.i)&&realmOf(route.i)===S.zone&&siteSets[route.i]?.some(t=>t[0]===nodeAt(route.key))){
   S.task=route.key;S.resumeRoute=route.i
  }
 }
 if(legacy&&S.mode!=='idle'){
  const i=homeOf(S.task);S.zone=realmOf(i);S.pos=S.target=S.destination=null
 }
 if(S.rebirth){S.zone=11;S.mode='idle';S.pos=S.destination=null;S.target=null}
}
function healHP(n){S.hp=min(maxHealth(),S.hp+n);world?.health();lifeUI()}
function lifeUI(){
 const f=$('hpFill'),ratio=clamp(S.hp/maxHealth(),0,1);
 f.style.width=ratio*100+'%';f.style.background=ratio<.3?'#ff5244':'linear-gradient(90deg,#a42d3e,#f57965)';
 $('hpText').textContent=S.hp+' / '+maxHealth();$('combatRank').textContent=(S.look.classic?classes[S.look.primary]:'Trainer')+' · Combat '+trained()
}
function fall(when=Date.now()){
 S.queueOn=false;S.queueEnded=0;S.deaths++;S.hp=0;S.rebirth=true;S.mode='idle';S.progress=0;S.destination=null;S.target=null;S.battle=null;
 S.reason='Fallen to '+current().skill;record(S.reason,'Shield',0,when)
}
