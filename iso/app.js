$('bagIcon').innerHTML=satchelArt();
const tileStyle=document.createElement('style');
tileStyle.textContent='.art{background-image:url("'+IMAGES.tiles+'")}'+Array.from({length:16},(_,i)=>'.a'+i+'{background-position:'+(i%4*100/3)+'% '+(floor(i/4)*100/3)+'%}').join('');
document.head.append(tileStyle);
const titles={play:['Compass','Adventure'],bag:['Backpack','Inventory'],skills:['ListChecks','Activity'],queue:['Scroll','Queue'],market:['Store','Market'],journal:['BookOpen','Journal']};
$('nav').innerHTML=Object.entries(titles).map(([id,[im,n]])=>'<button aria-label="'+n+'" data-page="'+id+'">'+icon(im)+n+'</button>').join('');
for(const [id,key,label=''] of [['settings','Settings'],['stop','Square'],['taskheading','ListChecks','Tasks'],['help','CircleHelp'],['history','ScrollText','Log'],['realm','Compass','Travel map'],['board','Shield','Guild'],['enlabel','Zap','Energy'],['hunt','Shield','Hunt'],['gather','Pickaxe','Gather'],['craft','Hammer','Craft'],['close','X'],['wide','Maximize2']])$(id).innerHTML=icon(key)+label;
function nav(){for(let b of $('nav').children)b.classList.toggle('on',b.dataset.page===page)}
function soundUI(){$('sound').setAttribute('aria-pressed',String(S.sound));$('sound').innerHTML=icon(S.sound?'Volume2':'VolumeX');$('sound').title=S.sound?'Mute sound':'Enable sound'}
let ctx,effectsOutput;
const mixKey='idleqwest.mix.v1',levels={ambient:30,sfx:80};
try{
 const saved=JSON.parse(localStorage.getItem(mixKey));
 for(const ch of Object.keys(levels))if(Number.isInteger(saved?.[ch])&&saved[ch]>=0&&saved[ch]<=100)levels[ch]=saved[ch]
}catch{}
function soundOptions(){
 const range=(ch,label)=>`<div class="mixRow"><label for="mix-${ch}">${label}</label><input id="mix-${ch}" data-mix="${ch}" type="range" min="0" max="100" value="${levels[ch]}" aria-valuetext="${levels[ch]}%"><output for="mix-${ch}">${levels[ch]}%</output></div>`;
 return '<section class="mixer">'+entry(S.sound?'Volume2':'VolumeX','Game sound',S.sound?'Volume on this device':'Both channels muted',action(S.sound?'On':'Off','sound'))+range('ambient','Ambient')+range('sfx','SFX')+'</section>'
}
function tone(freq){
 if(!S.sound||!levels.sfx||document.hidden||!effectsOutput)return;
 const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=freq;
 g.gain.setValueAtTime(.082,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);
 o.connect(g).connect(effectsOutput);o.start();o.stop(ctx.currentTime+.28)
}
function unlock(){if(!S.sound||!window.AudioContext)return;ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}
addEventListener('pointerdown',unlock);
addEventListener('keydown',unlock);
$('sound').onclick=()=>{S.sound=!S.sound;unlock();soundUI();save();tone(430)};
$('wide').onclick=()=>{let full=document.body.classList.toggle('full');$('wide').innerHTML=icon(full?'Minimize2':'Maximize2');$('wide').title=full?'Return to adventure':'Expand scene';sizeScene()};
function stats(t){
 if(raids[t.id])return '<span class="amber">'+art(15)+wavePay(t.id)+'</span><span class="xp">'+t.xp+' XP / wave</span>'+(t.id==='lord'?'<span title="Two Crypt Seals">'+art(16)+'2</span>':'');
 if(t.id==='rest')return '<span class="green">'+icon('Zap')+'1 hour fills 24 hours · Free</span>';
 const needs=Object.entries(t.needs);
 return '<span>'+icon('Clock3')+seconds(duration(t))+'s</span><span class="xp">+'+t.xp+' XP</span>'+needs.map(([id,n])=>'<span title="'+esc(goods[id][0])+'" class="'+((S.bag[id]||0)<n?'amber':'')+'">'+art(goods[id][1])+n+'</span>').join('')
}
const seconds=n=>String(round(n/100)/10);
function card(t){
 const same=t.id===S.task&&S.mode!=='idle',active=same&&S.mode==='running';
 const tooltip=Object.entries(t.needs).map(([id,n])=>n+' '+goods[id][0]).join(' + ');
 return '<button class="card '+(same?'active':'')+'" data-task="'+t.id+'" title="'+(tooltip?'Requires '+tooltip:t.title)+'" aria-pressed="'+same+'">'+art(t.img)+'<div class="grow"><strong>'+t.skill+'</strong><div class="sub">'+stats(t)+'</div></div>'+(active?'<span class="eq"><i></i><i></i><i></i><i></i></span>':icon(same?'Play':'ChevronRight'))+'</button>'
}
function jobList(){
 $('hunt').classList.toggle('on',tab==='hunt');$('gather').classList.toggle('on',tab==='gather');$('craft').classList.toggle('on',tab==='craft');
 const focused=document.activeElement?.dataset?.task;
 $('jobs').innerHTML=Object.values(jobs).filter(t=>!t.node&&t.id!=='rest'&&category(t)===tab).map(card).join('');
 $('rest').innerHTML=card(jobs.rest);
 if(focused)document.querySelector('[data-task="'+focused+'"]')?.focus({preventScroll:true})
}
function updateTime(){
 brewClock();wildBadge();sanctuaryHud();
 const t=current(),d=duration(t),shown=account&&S.mode==='running'&&!raids[t.id]&&statusAt?min(d,S.progress+min(1400,performance.now()-statusAt)):S.progress;
 energyUI();
 const camp=t.id==='rest';
 $('progress').style.transform='scaleX('+clamp(camp?S.energy/day:shown/d,0,1)+')';
 $('time').textContent=camp?reserveText(watchLeft())+' left':raids[t.id]?'Foe '+((S.battle?.index||0)+1)+' / '+raids[t.id].pack.length+' · '+round(S.progress*100/d)+'%':(floor(10*shown/1000)/10).toFixed(1)+' / '+seconds(d)+'s';
 const gameHour=(8+floor((Date.now()-S.created)/60000))%24,mins=floor((Date.now()-S.created)/1000)%60;
 const sky=String(gameHour).padStart(2,'0')+':'+String(mins).padStart(2,'0');
 if($('sky').dataset.clock!==sky){$('sky').dataset.clock=sky;$('sky').innerHTML=icon(gameHour>18||gameHour<6?'Moon':'CloudMoon')+'Day '+(floor(((Date.now()-S.created)/60000+8)/24)+1)+' &nbsp;·&nbsp; '+sky}
}
function paint(){
 if(catching)return;
 const level=lv(),t=current(),active=S.mode==='running';
 $('gold').textContent=fmt(S.gold);$('player').innerHTML='<span>'+esc(S.name)+'</span>'+icon('Pencil');$('level').textContent='Lv. '+level;
 $('xp').textContent=xpMeter(S.xp).text;$('xpbar').style.width=xpMeter(S.xp).width+'%';
 energyUI();
 $('watch').innerHTML=icon('Flame')+(t.id==='rest'&&active?'Keeping watch':'Keep Watch')+'<small>1h → 24h</small>';
 
 $('place').innerHTML=travelLabel(world.region());
 $('kit').innerHTML=icon('Shield')+'<span>Equipment</span>'+(S.finds.length?'<b>'+S.finds.length+'</b>':'');
 teamHud();lifeUI();
 $('explainer').hidden=S.mode!=='idle';document.querySelector('.job').hidden=S.mode==='idle';
 $('explainer').innerHTML=S.destination?icon('MapPin')+'Walking'+(S.destination.portal!=null?' · '+realmNames[S.destination.portal]:S.target==null?'':' · '+t.skill)+'<button id="abort">Cancel</button>':S.reason?icon('Info')+esc(S.reason):icon('Compass')+'Click to travel <em>◆</em> Drag to pan';
 $('tool').innerHTML=art(t.img);$('doing').textContent=t.title;$('tag').textContent=active?(S.queueOn?'Queued':'Active'):S.reason||S.mode;
 $('tag').className=active?'':'wait';
 $('bars').hidden=!active||!raids[t.id];
 $('rewards').innerHTML=t.out?(raids[t.id]?'<span class="amber">'+art(15)+'+'+wavePay(t.id)+'</span>':'')+'<span>'+art(goods[t.out][1])+'+'+(t.yield||1)+' '+goods[t.out][0]+'</span><span class="xp">'+icon('Sparkles')+(raids[t.id]?t.unitXP+' XP / damage':'+'+t.xp+' XP')+'</span>':'<span class="green">'+icon('Zap')+'+24 min energy and 1 HP per minute</span>';
 if(siteKey(t.id)==='food')$('rewards').innerHTML+='<span class="green">+'+(healing[t.out]+passive('meal'))+' HP</span>';
 if(t.side)$('rewards').innerHTML+='<span>'+art(goods[t.side][1])+'+1 '+goods[t.side][0]+'</span>';
 if(raids[t.id])$('rewards').innerHTML+='<span class="risk '+(levelGap(t.id)>0?'red':'green')+'">'+riskLine(t.id)+'</span>';
 if(toolCode(t))$('rewards').innerHTML+='<button class="heldTool" data-op="t-open" data-key="'+toolCode(t)+'">'+(selectedTool(toolCode(t))?.name||'Basic '+tradeSlots[toolCode(t)])+' · '+repeatChance(t)+'% ×2</button>';
 else if(!raids[t.id]&&t.xp&&repeatChance(t))$('rewards').innerHTML+='<span class="green">'+repeatChance(t)+'% ×2</span>';
 const pin=S.relics.pin,track=$('relicTrack');
 track.hidden=relicBook[pin]?.id!==t.id;
 if(!track.hidden){
  track.dataset.key=pin;
  const rolls=S.tracking.tasks[t.id]?.tries?.['signature/'+pin]||0;
  track.innerHTML=itemIcon(specItem(pin))+' '+gearName(specItem(pin))+' · '+(relicEntry(pin)?'Found':fmt(rolls)+' rolls · 1 in '+fmt(relicBook[pin].odds))
 }
 $('pause').innerHTML=icon(active?'Pause':'Play')+(active?'Pause':S.mode==='paused'?'Resume':'Start');$('pause').title=active?'Pause':'Continue task';
 updateJournalBadge();updatePack();paintQueue();lessonHud();if(account)renderLine();$('stop').disabled=S.mode==='idle';updateTime();jobList();if(feed==='log')drawLog();communityUI();
 if($('modal').open&&!['planQty','stopGoal','routeName','jobSearch','forgeTier','dropLevel','relicPick','relicKind','jFilter','jSearch','jReport'].includes(document.activeElement?.id)&&['bag','pack','skills','market','map','kit','queue','recipes','supplies','journal','wild','den'].includes(page))drawPanel()
}
function drawLog(){
 $('stream').innerHTML='<div class="rows">'+S.log.map(ev=>'<div class="event"><time>'+new Date(ev.stamp).toTimeString().slice(0,8)+'</time>'+(typeof ev.img==='number'?art(ev.img):icon(ev.img))+'<span>'+esc(ev.text).replace(/^(Gathered|Crafted) (.+)$/,'$1 <b>$2</b>')+'</span>'+(ev.xp?'<span class="xp">+'+ev.xp+' XP</span>':'')+'</div>').join('')+'</div>'
}
function feedTab(id){
 feed=id;for(let k of ['history','realm','board'])$(k).classList.toggle('on',k===(id==='log'?'history':id));
 if(id==='log')drawLog();else communityUI(true)
}
$('history').onclick=()=>feedTab('log');$('realm').onclick=()=>openPage('map');$('board').onclick=()=>feedTab('board');
$('hunt').onclick=()=>{tab='hunt';jobList()};$('gather').onclick=()=>{tab='gather';jobList()};$('craft').onclick=()=>{tab='craft';jobList()};$('pause').onclick=pause;$('stop').onclick=stop;
$('help').onclick=()=>openPage('guide');$('settings').onclick=()=>openPage('options');$('player').onclick=()=>openPage('rename');
const mod=$('modal'),panel=$('panel');
panel.addEventListener('input',({target})=>{
 const ch=target.dataset.mix;
 if(!Object.hasOwn(levels,ch))return;
 levels[ch]=target.valueAsNumber;
 target.nextElementSibling.value=target.value+'%';
 target.setAttribute('aria-valuetext',target.value+'%');
 world?.audio();
 try{localStorage.setItem(mixKey,JSON.stringify(levels))}catch{}
});
function inspectPack(e){
 const b=e.target.closest('[data-pocket]');if(!b)return;
 const a=S.pack.slots[+b.dataset.pocket];if(!a)return;
 $('packDetail').textContent=packName(a)+' · '+a.n+' / 10'+(a.kind==='gear'?' · '+bonusLine(specItem(a.key)):'')
}
for(const event of ['click','focusin','pointerover'])panel.addEventListener(event,inspectPack);
function openPage(id){
 sync();if(id==='queue')routeLibrary=false;if(id==='play'){mod.close();return}
 mod.classList.toggle('ledger',id==='journal'||id==='offline');
 if(id==='wild')wildFilter='all';
 mod.classList.toggle('wildBook',id==='wild'||id==='den');
 if(id==='den')denPicker='';
 if(id==='journal'){bookTab=S.journal.unread?'reports':unclaimed().length?'achievements':'collection';resetBookView()}
 if(id==='offline'||id==='journal'&&bookTab==='reports'){if(account&&id==='journal'&&S.journal.unread)order('read');S.journal.unread=false;reportIndex=0;updateJournalBadge()}
 mod.classList.toggle('armory',id==='kit');mod.classList.toggle('planner',id==='lesson'||id==='risk'||id==='queue'||id==='skills'||id==='recipes'||id==='supplies');if(id==='kit'){equipmentTab=S.finds.length?'bag':'worn';dropLevel=foeStats[S.task]?.level||trained();forgeTier=patterns.findLastIndex((r,i)=>rank(S.fields.Smithing)>=forgeLevel(i))}if(id==='rename'){draft={...S.look};over={...S.overlay}}mod.classList.toggle('creator',id==='rename');page=id;if(id==='map'){region=world.region();mapRanks={}}mod.classList.toggle('chart',id==='map');nav();
 const [im,text]=titles[id]||({lesson:['Compass','First expedition'],risk:['Shield','Hunt preview'],pack:['Backpack','Bag'],recipes:['Hammer','Crafting'],supplies:['ListChecks','Supply plan'],map:['Compass','Travel map'],guide:['BookOpen','How to play'],options:['Settings','Settings'],kit:['Shield','Equipment'],wild:['BookOpen','Wild Idlemon'],den:['Flame','Sanctuary'],rename:['Pencil','Trainer'],offline:['Hourglass','Welcome back']})[id];
 $('modtitle').innerHTML=icon(im)+text;drawPanel();mod.showModal();mod.scrollTop=0
}
$('close').onclick=()=>mod.close();mod.onclose=()=>{if(mod.open)return;page='play';nav()};
mod.onclick=e=>{if(e.target===mod){const r=mod.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)mod.close()}};
function action(label,cmd,key='',disabled=false){
 return '<button class="btn" data-op="'+cmd+'" data-key="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
}
function entry(i,title,desc,buttons=''){
 return '<div class="entry">'+(typeof i==='string'?icon(i):typeof i==='object'&&i?itemIcon(i):art(i))+'<div class="grow"><b>'+title+'</b><small>'+desc+'</small></div>'+buttons+'</div>'
}
function drawPanel(){
 let html='',focus=document.activeElement,previous=focus?.dataset?.op;
 if(page==='den')html=sanctuaryPanel();else if(page==='wild')html=wildPanel();else if(page==='lesson')html=lessonPanel();else if(page==='risk')html=riskPanel();else if(page==='pack')html=packPanel();else if(page==='recipes')html=recipePanel();else if(page==='supplies')html=supplyPlan();else if(page==='queue')html=queuePanel();else if(page==='kit')html=kitPanel();else if(page==='map')html=mapPanel();else if(page==='bag'||page==='market'){
  let market=page==='market';
  html='<div class="row"><h3 style="margin:0">'+(market?'The Quartermaster':'Coinhouse inventory')+'</h3><span class="amber">'+art(15)+' '+fmt(S.gold)+'</span></div>';
  if(market){
   html+='<p class="space">Permanent training reduces gathering time by 15% of base time, up to the 40% total speed cap. Craft and equip tools in Equipment → Tools.</p>';
   for(const [id,label,price] of [['wood','Woodcutting training',80],['mine','Mining training',100],['fish','Fishing training',85],['herb','Herbalist’s pouch',75]]){
    const owned=S.bought.includes(id);
    html+=entry(jobs[id].img,label,fields[id],action(owned?'Owned':price+' gold','upgrade',id,owned||S.gold<price))
   }
   html+=entry(13,'Blood Tonic','Restores 45 minutes of energy and 20 HP',action('35 gold','tonic','',S.gold<35))+'<h3>Sell supplies</h3>'
  }else html+='<p class="space">Deposit your bag to use or sell new items. Equipment holds your stored gear and tools.</p><div class="packFoot">'+action('View bag · '+S.pack.slots.length+'/15','showPack')+action('Equipment · '+S.finds.length+' gear, '+S.ownedTools.length+' tools','showGear')+'</div>';
  if(!market){
   html+=entry(S.slot?goods[S.slot][1]:'Backpack',S.slot?goods[S.slot][0]+' × '+fmt(S.bag[S.slot]||0):'Supply slot','Auto-use at '+eatThreshold()+'% HP or 5 minutes of energy. Click the slot by your bars to use one now.',S.slot?action('Unslot','unslot'):'');
   html+=entry(10,S.enchanted?'Runebound '+armsNames[S.look.primary]:'Ember '+armsNames[S.look.primary],(S.enchanted?'':'Bind an Iron Sword for ')+'+1 accuracy and +1 strength',S.enchanted?'':action('Bind','bind','blade',!S.bag.blade));
  }
  if(!market)html+=brewInventory();
  let empty=true;
  for(const [id,[name,img,,heal]] of Object.entries(goods)){
   const price=saleValue(id);
   let n=S.bag[id]||0;if(!n||!market&&brews[id])continue;empty=false;
   html+='<div class="supplyRow">'+entry(img,name+' × '+fmt(n),price+' gold each'+(heal?' · '+foodLabel(id):''),(!market&&trophies[id]?action('Forge','trophy',id):'')+(!market&&jobs[sources[id]]?.recipe?action('Cook','q-cook',jobs[sources[id]].recipe):'')+(heal&&!market?action(S.slot===id?'Slotted':'Slot','slot',id,S.slot===id)+action('Use','use',id,S.energy>=day&&S.hp>=maxHealth()):'')+action('Sell 1','sell',id)+(n>1?action('Sell all','all',id):''))+'</div>'
  }
  if(empty&&!Object.keys(brews).some(k=>S.bag[k]))html+='<p class="space">No supplies yet. Finish a gathering cycle to collect your first item.</p>'
 }else if(page==='skills'){
  html=skillsPanel()
 }else if(page==='rename'){
  html=editorPanel();
 }else if(page==='guide'){
  html=action('First expedition','q-guide')+'<h3>Bag and Coinhouse</h3><p>Your equipped bag holds 15 stacks of up to 10 items. Open Bag below your vitals to inspect loot or deposit early. After a deposit your supplies are in Inventory, and gear and tools are in Equipment. Automatic trips preserve your task and queue. Travel costs no energy.</p><h3>Activity queue</h3><p>Choose a count, a skill level, a hunt relic or Until depleted. Use Routes to save a plan before starting. Start Queue travels between steps and keeps working offline. Blocked recipes are skipped. Choosing a different task keeps the remaining orders.</p><p>When energy runs out, a finite order waits for a refill. Put Keep Watch immediately after it to refill and resume automatically. An open-ended job ends when energy or ingredients run out.</p><h3>Alchemy</h3><p>Fill water vials at the Watchfire Camp moonwell and gather herbs. Activity → Craft → Alchemy lists recipes. Materials can queue all supplies and brewing. In Inventory, Drink starts an hour of real time. Auto uses and replaces that potion only during matching work. Effects on different skills coexist. A stronger dose can replace a weaker one. Boosts do not unlock levels.</p><h3>Gathering tools</h3><p>Open Equipment → Tools. Craft at the anvil or sawmill. Materials can plan an entire tool order. Make each tool once and switch freely. An axe, pickaxe and rod can stay equipped together. Each only affects its own gathering skill. A repeat harvest awards normal XP and consumes normal supplies. You can gather with basic implements at any level.</p><h3>Harvest and process</h3><p>Explore Blackvein for ore, Gloamwood for trees, bait and fishing ponds. Expand a group in Activity to see unlocks. Open Craft → Cooking or click Cook beside a raw catch in Inventory. Meals heal per serving. Braised Pyreshell also adds 2 Defense while stocked in your supply slot. The smelter makes bars, the sawmill cuts planks, and the cookfire prepares meals. Cooking can also yield oil, shell plates and hides for armour.</p><h3>Choose a task</h3><p>Click a resource, monster or station once. Work repeats until you stop, run out of materials or energy, or fall in combat. Pause preserves your progress. Click the ground to move or idle. Use portals for travel, drag to pan and click Centre to return.</p><h3>Keep Watch</h3><p>Only active tasks spend energy, one second per second online or offline. Keep Watch at any campfire for free. Every minute restores 24 minutes of energy and 1 HP. Your reserve holds 24 hours. Leave early to keep the time already earned.</p><h3>Supplies</h3><p>In Inventory, slot one food or tonic. It is used automatically while working at '+eatThreshold()+'% HP or lower, or at five minutes of energy or less. Click its icon beside your bars for manual use. An empty slot opens Inventory.</p><h3>Hunts</h3><p>Choose staff, sword or bow from your portrait. Try the level 1 Plague Rats in Gloamwood first. Foes fight you one at a time. Hit rates include the opponent’s chance to dodge after accuracy succeeds. Equipment → Drops shows recorded hits and successful rolls per hunt. Your weapon increases hit chance and damage. Armour improves your chance to evade hits. Activity → Hunt lists every hunt from level 1 to 99. Every point of damage earns XP immediately, even if you fall. The same award trains Defense and your weapon skills in parallel. Wave XP is the total for dealing all of the damage. Recorded XP shows awards before the level 99 cap. Combat level uses your strongest style and Defense. The level gap can make attacks deadly. Winning a wave heals 4 HP. On death, click Respawn in Stillbell Graveyard. You keep your gear.</p><h3>Forging</h3><p>Mine copper and tin to make bronze. Cut two Deadwood for each Timber. Use Equipment → Forge → Materials to plan a supply run. Iron unlocks at Mining and Smithing 15. Bind the sword from Inventory for +1 accuracy and +1 strength or sell it. Mire Slimes drop the seals for the Hollow King. Equipment → Forge offers seven pieces per Smithing tier. Equipment → Drops lists each encounter’s odds. Weapons adapt to your class and require its trained skill. Switching to a less trained style can leave the weapon inactive.</p>'
 }else if(page==='options'){
  html=entry('UserRound',esc(S.name),'Trainer & training style',action('Edit','rename'))+soundOptions()+entry('Wind','Reduced motion','Limit animation and hide damage numbers',action(S.reduced?'On':'Off','motion'))+entry('BookOpen','Field guide','Tasks, rest, skills and crafting',action('Read','guide'))+'<p class="space">'+(canSave?'Progress is saved in this browser on this device.':'Storage is disabled in this browser.')+' The clock advances one realm hour per minute.</p>'+action('Download save','export')
  }else if(page==='offline')html=returnPanel(offlineMsg,true);
 else if(page==='journal')html=journalPanel();
 if(page==='options'&&!account)html+='<div class="extra">'+action('Load save','import')+'<input type="file" id="restore" accept=".json,application/json"></div>';
 if(panel.innerHTML!==html)panel.innerHTML=html;
 if(page==='den')denTimers();
 if(page==='rename')previewLook();
 if(previous&&page!=='journal'&&page!=='offline')panel.querySelector('[data-op="'+previous+'"][data-key="'+focus.dataset.key+'"]')?.focus({preventScroll:true})
}
panel.onsubmit=e=>{e.preventDefault();const nm=e.target.querySelector('input').value.trim();if(nm){draft.chosen=1;if(account){order('look','',{name:nm,look:{...draft},overlay:over}).then(ok=>{if(ok&&page==='rename')mod.close()});return}S.name=nm;S.look={...draft};S.overlay={...over};world.dress();save();paint();mod.close()}};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {page:p,task,op,key:k}=b.dataset;
 if(p)return openPage(p);if(task)return select(task);if(b.id==='abort')return stop();if(op==='travel'){mod.close();return select(k,region)}if(op==='depart'){mod.close();world.travel(Number(k));return}if(!op)return;
 if(op.startsWith('den-'))return denClick(op,k);
 if(account&&onlineClick(op,k))return;
 if(op==='wild-filter'){wildFilter=k;drawPanel();return}
 if(op==='partner'){sync();if(chooseWild(k)){save();paint();tone(540)}return}
 if(op?.startsWith('q-'))return queueAction(op,k);
 if(op==='tab')return kitAction(op,k);
 sync();
 if(op.startsWith('j-'))return journalAction(op,k);
 if(op==='bank')return visitCoinhouse();
 if(op==='vault')return openPage('bag');
 if(op==='showPack')return openPage('pack');
 if(op==='showGear')return openPage('kit');
 if(S.trip&&['forge','choose','travel','depart'].includes(op))return toast('Finish your Coinhouse trip first');
 const n=S.bag[k]||0,item=goods[k];
 if(kitAction(op,k))return;
 if(op==='close')return mod.close();
 if(op==='choose'){mod.close();tab=category(jobs[k]);jobList();select(k,homeOf(k));return}
 if(op==='guide'||op==='rename')return openPage(op);
 if(op==='import'){$('restore').click();return}
 if(op==='export'){
  const a=document.createElement('a');a.download='idle-qwest-save.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
 }
 if(op==='sound'){$('sound').click();drawPanel();return}
 if(op==='motion')S.reduced=!S.reduced;
 if(op==='bind'&&n&&!S.enchanted){const before=duration(current());S.enchanted=true;S.progress=round(S.progress*duration(current())/before);S.bag.blade--;record('Bound an Iron Sword to your weapon',10);world.dress()}
 if(op==='upgrade'){
  const price={wood:80,mine:100,fish:85,herb:75}[k];
  if(S.gold>=price&&!S.bought.includes(k)){
   const old=duration(current());S.gold-=price;S.bought.push(k);S.progress=round(S.progress*duration(current())/old);record('Upgraded '+fields[k].toLowerCase()+' training',jobs[k].img)
  }
 }
 if(op==='tonic'&&S.gold>=35){S.gold-=35;S.bag.pot=(S.bag.pot||0)+1;logFind('goods','pot',1);record('Bought a Blood Tonic',13)}
 if(op==='drink'&&brews[k])drinkBrew(k,Date.now());
 if(op==='renew'&&brews[k]){const stat=brews[k].stat;if(S.autoBrew[stat]===k)delete S.autoBrew[stat];else S.autoBrew[stat]=k}
 if(op==='alchemy'){searchJobs='';allRanks=true;book='craft';expanded='pot';return openPage('skills')}
 if(op==='slot'&&n&&Object.hasOwn(healing,k)){S.slot=k;record('Slotted '+item[0],item[1])}
 if(op==='unslot'){S.slot=null}
 if(n&&op==='use')useSupply(k,Date.now());
 updateVitals();
 if(n&&(op==='sell'||op==='all')){
  const qty=op==='sell'?1:n,total=qty*saleValue(k);S.bag[k]-=qty;S.gold+=total;record('Sold '+qty+' '+item[0]+' · +'+total+' gold',15)
 }
 if(S.mode==='running'&&current().id!=='rest'&&unavailable(current()))stopFor(unavailable(current()),Date.now());
 if(S.mode==='idle'&&!unavailable(current())&&!S.reason.startsWith('Defeated'))S.reason='';
 save();tone(465);paint();if(page==='options')drawPanel()
});
panel.addEventListener('change',async e=>{
 if(account||e.target.id!=='restore'||!e.target.files[0])return;
 const f=e.target.files[0];e.target.value='';
 try{
  if(f.size>500000)throw Error();
  const v=JSON.parse(await f.text());
  const positive=n=>Number.isSafeInteger(n)&&n>=0;
  const dict=(o,ref)=>o&&Object.entries(o).every(([k,n])=>Object.hasOwn(ref,k)&&positive(n));
  if(v.version!==1||typeof v.name!=='string'||!v.name.trim()||v.name.length>14||!Object.hasOwn(jobs,v.task)||
     !['paused','idle','running'].includes(v.mode)||![v.xp,v.energy,v.gold].every(positive)||!Number.isFinite(v.progress)||v.progress<0||v.energy>(v.bankVersion===1?day:100+5*floor((Math.sqrt(1+8*v.xp/100)-1)/2))||
     !Number.isSafeInteger(v.stamp)||v.stamp<0||!Number.isSafeInteger(v.created)||v.created<0||v.created>v.stamp||
     !dict(v.bag,goods)||!dict(v.skills,jobs)||!Array.isArray(v.bought)||!v.bought.every(k=>['wood','mine','fish','herb'].includes(k))||
     !positive(v.guild?.tier)||v.guild.tier<1||!dict(v.guild.items,goals)||Object.keys(goals).some(k=>v.guild.items[k]>goals[k]))throw Error();
  if(!confirm('Replace the current adventure with the save for '+v.name+'?'))return;
  const clean=fresh();
  clean.reason=typeof v.reason==='string'?v.reason.slice(0,200):'';
  if(Array.isArray(v.log))clean.log=v.log.slice(0,60).filter(e=>e&&typeof e.text==='string'&&positive(e.stamp)).map(e=>({
   text:e.text.slice(0,300),stamp:e.stamp,xp:positive(e.xp)?e.xp:0,
   ...(typeof e.hunt==='string'&&Object.hasOwn(raids,e.hunt)?{hunt:e.hunt}:{}),
   img:positive(e.img)||typeof e.img==='string'&&Object.hasOwn(ICONS,e.img)?e.img:'Compass'
  }));
  for(const k of ['name','task','mode','gold','energy','xp','bought','skills','bag','guild','created','stamp'])clean[k]=v[k];
  S={...clean,wins:positive(v.wins)?v.wins:0,enchanted:v.enchanted===true,sound:S.sound,reduced:S.reduced};
  S.mapVersion=v.mapVersion;S.pondVersion=v.pondVersion;S.roostVersion=v.roostVersion;
  S.pos=v.pos;S.target=Number.isInteger(v.target)?v.target:null;
  S.destination=v.destination&&[v.destination.x,v.destination.z].every(n=>Number.isFinite(n)&&n>=-90&&n<=45)?v.destination:null;
  S.progress=v.curve===2?v.progress:0;
  migrateXP(v);restoreGear(v);loadProgress(v);loadTools(v);lifeInit(v);loadIdle(v);loadQueue(v);
  tab=category(current());
  world.reset();world.dress();catchUp();record('Save loaded','Download');save();paint();mod.close();toast('Adventure restored')
 }catch{alert('This file is not a valid Idle Qwest save. Your adventure is unchanged.')}
});





$('watch').onclick=()=>select('rest');
$('quickUse').onclick=()=>{
 sync();
 if(S.rebirth||S.passage)return;
 if(!supplyReady())return openPage('bag');
 if(account)return order('use',S.slot);
 const item=S.slot;
 if(!useSupply(item,Date.now()))return toast('HP and energy are full');
 updateVitals();tone(520);paint();save();toast('Used '+goods[item][0])
};

setupJournal();
