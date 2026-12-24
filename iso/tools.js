// Gathering equipment lives outside the combat loadout. An equipped tool adds
// effective levels for Double Up, never trained XP or access to a higher node.
const tradeSlots={wood:'Axe',mine:'Pickaxe',fish:'Rod'};
const tradeBySkill={Woodcutting:'wood',Mining:'mine',Fishing:'fish'};
const toolCode=t=>tradeBySkill[fields[t.id]];
const instruments=Object.create(null);
const starterTools={wood:'loggingAxe',mine:'ironPick',fish:'anglingRod'};
const toolUsable=d=>!!d&&rank(S.fields[fields[d.slot]])>=d.level;
function selectedTool(slot){
 const d=instruments[S.tools?.[slot]];
 return d?.slot===slot&&toolUsable(d)?d:null
}
const toolPoints=t=>selectedTool(toolCode(t))?.points||0;
function loadTools(v){
 const legacy=!Array.isArray(v.ownedTools);
 const ids=legacy?S.bought.map(k=>starterTools[k]):v.ownedTools;
 const selected=v.tools;
 S.ownedTools=[...new Set(ids.filter(k=>typeof k==='string'&&instruments[k]))];
 S.tools={};
 for(const slot of Object.keys(tradeSlots)){
  const id=legacy?starterTools[slot]:selected?.[slot];
  S.tools[slot]=S.ownedTools.includes(id)&&instruments[id].slot===slot&&toolUsable(instruments[id])?id:null
 }
}
function gainTool(id,time,crafted){
 const d=instruments[id];
 if(S.ownedTools.includes(id)){
  if(tripReport)tripReport.salvage++;
  S.shards++;record('Duplicate '+d.name+' · +1 shard','Sparkles',0,time);return
 }
 S.ownedTools.push(id);
 const upgrade=toolUsable(d)&&d.points>(selectedTool(d.slot)?.points||0);
 if(upgrade)S.tools[d.slot]=id;
 record((crafted?'Crafted ':'Found ')+d.name+(upgrade?' · Equipped':''),d.img,crafted?jobs[id].xp:0,time)
}
function toolRecipe(id,name,slot,level,points,metal,craft,sec,xp,recipe){
 const img=130+Object.keys(instruments).length;
 const d=instruments[id]={id,name,slot,level,points,metal,img,craft,recipe};
 goods[id]=[name,img,0];
 if(!recipe)return;
 const node=slot==='fish'?'board':'blade';
 fields[id]=fields[node];
 jobs[id]={id,tool:true,node,land:jobs[node].land,skill:name,title:'Crafting '+name,img,required:craft,tier:craft,sec,xp,needs:recipe,out:id};
 tracks[node].push(id)
}
// Rod making uses the existing carpentry bench. Cord can be made without combat.
goods.cord=['Bow String',29,9];sources.cord='twistCord';fields.twistCord='Carpentry';
jobs.twistCord={id:'twistCord',node:'board',land:3,skill:'Bow String',title:'Twisting bow string',img:29,required:1,tier:1,sec:16,xp:8,needs:{log:2,resin:1},out:'cord'};
tracks.board.push('twistCord');
toolRecipe('fieldAxe','Woodland Axe','wood',1,1,0xbb8054,1,20,10,{board:1,bronzeBar:1});
toolRecipe('fieldPick','Bronze Pickaxe','mine',1,1,0xbb8054,1,24,12,{board:1,bronzeBar:1});
toolRecipe('fieldRod','Deadwood Rod','fish',1,1,0xbb8054,1,18,10,{log:1,cord:1});
// Level gates and equipment points use microscapewiki.com/skills/ tables.
toolRecipe('loggingAxe','Logging Axe','wood',1,3,0xc3d1d8,23,34,84,{bar:2});
toolRecipe('ironPick','Iron Pickaxe','mine',1,3,0xc3d1d8,27,46,126,{bar:3});
toolRecipe('anglingRod','Fishing Rod','fish',1,3,0xc3d1d8,10,28,22,{cord:1,bronzeBar:1,log:2});
toolRecipe('oldRod','Old Rod','fish',1,4,0x93b880);
gearPools.mire.push(['oldRod',128]);
toolRecipe('bluegoldAxe','Bluegold Axe','wood',30,6,0x6abcea,30,48,145,{steelBar:2,willowPlank:1});
toolRecipe('breakerPick','Ironbreaker Pickaxe','mine',30,6,0x6abcea,30,56,160,{steelBar:3,willowPlank:1,gem:2});
toolRecipe('goldRod','Golden Rod','fish',30,6,0xf7c664,40,28,80,{goldBar:2,willowLog:1,cord:1});
// Idle Qwest extensions use the late-game metals and timbers.
for(const [name,level,points,metal,bar,plank,n] of [
 ['Mithril',55,9,0x77e3ec,'mithrilBar','maplePlank',2],
 ['Adamant',70,12,0x7bd491,'adamantBar','yewPlank',3],
 ['Progrite',85,15,0xbf97fb,'progriteBar','magicPlank',4],
 ['Starfall',99,18,0xffdd8c,'starBar','sunPlank',5]
]){
 for(const [slot,label] of Object.entries(tradeSlots)){
  const needs={[bar]:slot==='fish'?1:slot==='mine'?n+1:n,[plank]:slot==='fish'?n:1};
  if(slot==='fish')needs.cord=2;
  needs.lens=n-1;
  toolRecipe(slot+'Tool'+level,name+' '+label,slot,level,points,metal,level,level+24,n*110,needs)
 }
}
for(const key of ['board','blade'])tracks[key].sort((a,b)=>jobs[a].required-jobs[b].required);
function toolInfo(d){
 return '+'+d.points+' '+fields[d.slot]+' · '+(d.level===1?'No equip requirement':'Equip at '+fields[d.slot]+' '+d.level)
}
function toolTint(d){return '#'+d.metal.toString(16).padStart(6,'0')}
let toolTab='wood';
function toolAction(op,k){
 if(op==='t-open'){openPage('kit');toolTab=k;equipmentTab='tools';drawPanel();return true}
 if(op==='t-type'){toolTab=k;drawPanel();return true}
 if(op!=='t-wear')return false;
 const d=instruments[k];if(!toolUsable(d)||!S.ownedTools.includes(k))return true;
 const remove=S.tools[d.slot]===k;
 S.tools[d.slot]=remove?null:k;
 record((remove?'Removed ':'Equipped ')+d.name,d.img);
 if(toolCode(current())===d.slot)world.refreshTool();
 save();paint();tone(510);return true
}
function toolsPanel(){
 const selected=selectedTool(toolTab),skill=fields[toolTab],level=rank(S.fields[skill]),points=(selected?.points||0)+bonusAt(skill);
 const tabs=Object.entries(tradeSlots).map(([slot,label])=>{
  const d=selectedTool(slot);
  return '<button data-op="t-type" data-key="'+slot+'" aria-pressed="'+(slot===toolTab)+'">'+art(d?.img||instruments[starterTools[slot]].img)+'<span>'+label+'<small>'+(d?'+'+d.points+' '+fields[slot]:'Basic')+'</small></span></button>'
 }).join('');
 const currentWork=toolCode(current())===toolTab&&S.mode!=='idle'?current():null;
 const ref=currentWork||jobs[tracks[toolTab].filter(id=>!fieldLocked(jobs[id])).at(-1)];
 let out='<div class="tradeTabs">'+tabs+'</div><div class="toolSummary"><b>'+skill+' '+level+' + '+points+' = '+(level+points)+' effective</b><span>'+ref.skill+' · '+repeatChance(ref)+'% Double Up</span></div>'+
 '<p class="smithTip">Each point above the resource level adds 1% chance to repeat a harvest, up to 100%. Repeats use bait. Unlocks use trained levels. Stronger usable tools equip automatically after deposit.</p>';
 for(const d of Object.values(instruments).filter(d=>d.slot===toolTab)){
  const owned=S.ownedTools.includes(d.id),worn=selected===d,usable=toolUsable(d),t=jobs[d.id];
  const queued=S.queue.some(row=>row.id===d.id);
  const active=S.task===d.id&&(S.mode!=='idle'||S.destination||S.passage);
  let desc=toolInfo(d),buttons='';
  if(inPack(d.id,'tool'))buttons=action('In bag','showPack');
  else if(owned){
   buttons=action(worn?'Remove':usable?'Equip':'Locked','t-wear',d.id,!usable)
  }else if(t){
   const costs=Object.entries(t.needs).map(([key,n])=>{
    const have=S.bag[key]||0;
    return '<span class="'+(have>=n?'green':'amber')+'">'+goods[key][0]+' '+fmt(have)+'/'+n+'</span>'
   });
   desc+='<br><span class="'+(fieldLocked(t)?'amber':'')+'">'+fields[t.id]+' '+t.required+'</span> · '+seconds(duration(t))+'s · '+t.xp+' XP<br>'+costs.join(' · ');
   buttons=action(queued?'Queued':'Materials',queued?'q-view':'q-supply',queued?'':d.id)+action(active?'Crafting':'Craft','choose',d.id,!!unavailable(t)||!!active||queued||!!S.passage)
  }else{
   desc+='<br>Mire Slimes · 1 in 128 per hunt';
   buttons=action('View hunt','q-pick','mire')
  }
  out+='<div class="tradeItem'+(worn?' wornTool':'')+'">'+entry(d.img,'<span style="color:'+toolTint(d)+'">'+d.name+'</span>'+(worn?' <small class="onTool">Equipped</small>':''),desc,buttons)+'</div>'
 }
 return out
}
