function logo(){
 const c=$('logo').getContext('2d');
 const b=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(x,y,w,h)};
 for(let i=0;i<25;i++){
  const w=i<6?14:i<13?13:Math.max(0,26-i);
  b(19-w,6+i,w*2,1,'#eab664');b(21-w,6+i,max(0,2*w-4),1,'#54212c');
  b(22-w,6+i,max(0,w-3),1,'#b2362c')
 }
 for(let i=0;i<6;i++)b(6+i*2,9-i,26-i*4,2,'#ffd08a');
 b(17,5,4,20,'#ddd6bc');b(19,5,2,20,'#9a866c');b(18,25,2,2,'#ffdf80');b(12,8,14,3,'#f9c366');b(18,1,2,7,'#d2a35b');b(17,1,4,2,'#ffe2a4');b(18,8,2,2,'#8d3020');
 const link=document.createElement('link');link.rel='icon';link.href=$('logo').toDataURL();document.head.append(link)
}
logo();
const tileStyle=document.createElement('style');
tileStyle.textContent='.art{background-image:url("'+IMAGES.tiles+'")}'+Array.from({length:16},(_,i)=>'.a'+i+'{background-position:'+(i%4*100/3)+'% '+(floor(i/4)*100/3)+'%}').join('');
document.head.append(tileStyle);
const titles={play:['Compass','Adventure'],bag:['Backpack','Inventory'],skills:['ChartNoAxesColumnIncreasing','Skills'],market:['Store','Market']};
$('nav').innerHTML=Object.entries(titles).map(([id,[im,n]])=>'<button data-page="'+id+'">'+icon(im)+n+'</button>').join('');
for(const [id,key,label=''] of [['settings','Settings'],['stop','Square'],['taskheading','ListChecks','Tasks'],['help','CircleHelp'],['history','ScrollText','Activity'],['realm','MessageSquare','Realm chat'],['board','Shield','Guild'],['enlabel','Zap','Energy'],['gather','Pickaxe','Gathering'],['craft','Hammer','Crafting'],['close','X'],['wide','Maximize2']])$(id).innerHTML=icon(key)+label;
function nav(){for(let b of $('nav').children)b.classList.toggle('on',b.dataset.page===page)}
function soundUI(){$('sound').innerHTML=icon(S.sound?'Volume2':'VolumeX');$('sound').title=S.sound?'Mute sound':'Enable sound'}
let ctx;
function tone(freq){
 if(!S.sound||document.hidden||!ctx)return;
 const o=ctx.createOscillator(),g=ctx.createGain();o.type='triangle';o.frequency.value=freq;
 g.gain.setValueAtTime(.075,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.25);
 o.connect(g).connect(ctx.destination);o.start();o.stop(ctx.currentTime+.28)
}
function unlock(){if(!S.sound||!window.AudioContext)return;ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}
addEventListener('pointerdown',unlock);
$('sound').onclick=()=>{S.sound=!S.sound;unlock();soundUI();save();tone(430)};
$('wide').onclick=()=>{let full=document.body.classList.toggle('full');$('wide').innerHTML=icon(full?'Minimize2':'Maximize2');$('wide').title=full?'Return to adventure':'Expand scene';sizeScene()};
function stats(t){
 const needs=Object.entries(t.needs);
 return '<span>'+icon('Clock3')+seconds(duration(t))+'s</span>'+(t.id==='rest'?'<span class="green">'+icon('Zap')+'+10 energy</span>':'<span class="power">'+icon('Zap')+t.en+'</span>')+
 (needs.length?needs.map(([id,n])=>'<span title="'+esc(goods[id][0])+'" class="'+((S.bag[id]||0)<n?'amber':'')+'">'+art(goods[id][1])+n+'</span>').join(''):t.xp?'<span class="xp">+'+t.xp+' XP</span>':'')
}
const seconds=n=>String(round(n/100)/10);
function card(t){
 const same=t.id===S.task&&S.mode!=='idle',active=same&&S.mode==='running';
 const tooltip=Object.entries(t.needs).map(([id,n])=>n+' '+goods[id][0]).join(' + ');
 return '<button class="card '+(same?'active':'')+'" data-task="'+t.id+'" title="'+(tooltip?'Requires '+tooltip:t.title)+'" aria-pressed="'+same+'">'+art(t.img)+'<div class="grow"><strong>'+t.skill+'</strong><div class="sub">'+stats(t)+'</div></div>'+(active?'<span class="eq"><i></i><i></i><i></i><i></i></span>':icon(same?'Play':'ChevronRight'))+'</button>'
}
function jobList(){
 $('gather').classList.toggle('on',tab==='gather');$('craft').classList.toggle('on',tab==='craft');
 const focused=document.activeElement?.dataset?.task;
 $('jobs').innerHTML=Object.values(jobs).filter(t=>t.id!=='rest'&&(tab==='craft')===!!Object.keys(t.needs).length).map(card).join('');
 $('rest').innerHTML=card(jobs.rest);
 if(focused)document.querySelector('[data-task="'+focused+'"]')?.focus({preventScroll:true})
}
function updateTime(){
 const t=current(),d=duration(t);
 $('progress').style.transform='scaleX('+clamp(S.progress/d,0,1)+')';
 $('time').textContent=(floor(10*S.progress/1000)/10).toFixed(1)+' / '+seconds(d)+'s';
 const gameHour=(8+floor((Date.now()-S.created)/60000))%24,mins=floor((Date.now()-S.created)/1000)%60;
 const sky=String(gameHour).padStart(2,'0')+':'+String(mins).padStart(2,'0');
 if($('sky').dataset.clock!==sky){$('sky').dataset.clock=sky;$('sky').innerHTML=icon(gameHour>18||gameHour<6?'Moon':'CloudMoon')+'Day '+(floor(((Date.now()-S.created)/60000+8)/24)+1)+' &nbsp;·&nbsp; '+sky}
}
function paint(){
 const level=lv(),t=current(),active=S.mode==='running';
 $('gold').textContent=fmt(S.gold);$('player').innerHTML='<span>'+esc(S.name)+'</span>'+icon('Pencil');$('level').textContent='Lv. '+level;
 $('xp').textContent=fmt(S.xp-base(level))+' / '+fmt(100*level)+' XP';$('xpbar').style.width=(S.xp-base(level))/level+'%';
 $('energy').textContent=S.energy+' / '+maxEnergy();$('enbar').style.width=100*S.energy/maxEnergy()+'%';
 $('place').innerHTML=icon('MapPin')+lands[t.land];
 $('tool').innerHTML=art(t.img);$('doing').textContent=t.title;$('tag').textContent=active?'Active':S.reason||S.mode;
 $('tag').className=active?'':'wait';
 $('rewards').innerHTML=t.out?'<span>'+art(goods[t.out][1])+'+1 '+goods[t.out][0]+'</span><span class="xp">'+icon('Sparkles')+'+'+t.xp+' XP</span><span class="power">'+icon('Zap')+'−'+t.en+'</span>':'<span class="green">'+icon('Zap')+'Recover 10 energy</span>';
 $('pause').innerHTML=icon(active?'Pause':'Play')+(active?'Pause':S.mode==='paused'?'Resume':'Start');$('pause').title=active?'Pause':'Continue task';
 $('stop').disabled=S.mode==='idle';updateTime();jobList();if(feed==='log')drawLog();if(feed==='board')communityUI();
 if($('modal').open&&['bag','skills','market'].includes(page))drawPanel()
}
function drawLog(){
 $('stream').innerHTML='<div class="rows">'+S.log.map(ev=>'<div class="event"><time>'+new Date(ev.stamp).toTimeString().slice(0,8)+'</time>'+(typeof ev.img==='number'?art(ev.img):icon(ev.img))+'<span>'+esc(ev.text).replace(/^(Gathered|Crafted) (.+)$/,'$1 <b>$2</b>')+'</span>'+(ev.xp?'<span class="xp">+'+ev.xp+' XP</span>':'')+'</div>').join('')+'</div>'
}
function feedTab(id){
 feed=id;for(let k of ['history','realm','board'])$(k).classList.toggle('on',k===(id==='log'?'history':id));
 if(id==='log')drawLog();else communityUI(true)
}
$('history').onclick=()=>feedTab('log');$('realm').onclick=()=>feedTab('realm');$('board').onclick=()=>feedTab('board');
$('gather').onclick=()=>{tab='gather';jobList()};$('craft').onclick=()=>{tab='craft';jobList()};$('pause').onclick=pause;$('stop').onclick=stop;
$('help').onclick=()=>openPage('guide');$('settings').onclick=()=>openPage('options');$('player').onclick=()=>openPage('rename');
const mod=$('modal'),panel=$('panel');
function openPage(id){
 sync();if(id==='play'){mod.close();return}
 page=id;nav();
 const [im,text]=titles[id]||({guide:['BookOpen','How to play'],options:['Settings','Settings'],rename:['Pencil','Name your adventurer'],offline:['Hourglass','Welcome back']})[id];
 $('modtitle').innerHTML=icon(im)+text;drawPanel();mod.showModal();mod.scrollTop=0
}
$('close').onclick=()=>mod.close();mod.onclose=()=>{page='play';nav()};
mod.onclick=e=>{if(e.target===mod){const r=mod.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)mod.close()}};
function action(label,cmd,key='',disabled=false){
 return '<button class="btn" data-op="'+cmd+'" data-key="'+key+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
}
function entry(i,title,desc,buttons=''){
 return '<div class="entry">'+(typeof i==='string'?icon(i):art(i))+'<div class="grow"><b>'+title+'</b><small>'+desc+'</small></div>'+buttons+'</div>'
}
function drawPanel(){
 let html='',focus=document.activeElement,previous=focus?.dataset?.op;
 if(page==='bag'||page==='market'){
  let market=page==='market';
  html='<div class="row"><h3 style="margin:0">'+(market?'The Quartermaster':'Your pack')+'</h3><span class="amber">'+art(15)+' '+fmt(S.gold)+'</span></div>';
  if(market){
   html+='<p class="space">Buy better tools for 15% faster gathering. Tools last for this adventure.</p>';
   for(const [id,label,price] of [['wood','Honed axe',80],['mine','Steel pick',100],['fish','Braided line',85],['herb','Herbalist’s pouch',75]]){
    const owned=S.bought.includes(id);
    html+=entry(jobs[id].img,label,jobs[id].skill,action(owned?'Owned':price+' gold','upgrade',id,owned||S.gold<price))
   }
   html+=entry(13,'Blood Tonic','Restores 45 energy',action('35 gold','tonic','',S.gold<35))+'<h3>Sell supplies</h3>'
  }else html+='<p class="space">Craft with gathered materials or sell them for gold. Use food and tonics to recover energy.</p>';
  let empty=true;
  for(const [id,[name,img,,heal]] of Object.entries(goods)){
   const price=saleValue(id);
   let n=S.bag[id]||0;if(!n)continue;empty=false;
   html+=entry(img,name+' × '+fmt(n),price+' gold each'+(heal?' · +'+heal+' energy':''),(heal&&!market?action('Use','use',id,S.energy>=maxEnergy()):'')+action('Sell 1','sell',id)+(n>1?action('Sell all','all',id):''))
  }
  if(empty)html+='<p class="space">No supplies yet. Finish a gathering cycle to collect your first item.</p>'
 }else if(page==='skills'){
  html='<p>Each skill level cuts that task’s time by 2.5%. Leveling your adventurer adds 5 maximum energy.</p>';
  for(const t of Object.values(jobs))if(t.out){
   const xp=S.skills[t.id]||0,l=skill(t.id);
   html+=entry(t.img,t.skill+' · Lv. '+l,fmt(xp-base(l))+' / '+(l*100)+' XP · '+seconds(duration(t))+'s per cycle<div class="track experience"><i style="width:'+((xp-base(l))/l)+'%"></i></div>',action('Select','choose',t.id))
  }
 }else if(page==='rename'){
  html='<p>Choose the name shown on your character sheet and in realm chat.</p><form class="inline" id="renameform"><input autocomplete="off" aria-label="Name" required maxlength="14" value="'+esc(S.name)+'"><button class="btn">Save</button></form>'
 }else if(page==='guide'){
  html='<p class="story">Beneath the fallen keep, a dead oak still feeds the last forge. You have a pack, a few tools, and a campfire in the dark.</p><h3>Choose a task</h3><p>Select a gathering or crafting task to start. Each cycle costs energy. Changing tasks discards the partial cycle. Pause to keep it.</p><h3>Survive the crypt</h3><p>Rest at camp for free, or use food or tonics in your inventory. At full energy, choose a new task. Your current job continues while you are away until energy or materials run out.</p><h3>Forge your first sword</h3><p>Gather 4 Deadwood and 4 Iron Ore. Craft 1 Timber and 2 Iron Bars, then select Smithing. The sword sells for 72 gold.</p><p>Spend gold on faster tools in the Market or contribute spare supplies in the Guild.</p>'
 }else if(page==='options'){
  html=entry('UserRound',esc(S.name),'Adventurer name',action('Edit','rename'))+entry('Volume2','Sound effects','Short task and reward tones',action(S.sound?'On':'Off','sound'))+entry('Wind','Reduced motion','Freeze the environment and character',action(S.reduced?'On':'Off','motion'))+entry('BookOpen','Field guide','Tasks, rest, skills and crafting',action('Read','guide'))+'<p class="space">'+(canSave?'Progress is saved in this browser on this device.':'Storage is disabled in this browser.')+' The clock advances one realm hour per minute.</p>'+action('Download save','export')
 }else if(page==='offline'){
  const o=offlineMsg;html=entry(o.t.img,o.t.title,o.n+' cycles completed')+'<p class="space">'+(o.t.out?'You collected '+o.n+' '+goods[o.t.out][0]+' and earned '+o.xp+' XP.':'You recovered '+o.energy+' energy.')+' '+(S.reason?esc(S.reason)+'.':'Your task is still running.')+'</p>'+action('Continue','close')
 }
 if(page==='options')html+='<div class="extra">'+action('Load save','import')+'<input type="file" id="restore" accept=".json,application/json"></div>';
 if(panel.innerHTML!==html)panel.innerHTML=html;
 if(previous)panel.querySelector('[data-op="'+previous+'"][data-key="'+focus.dataset.key+'"]')?.focus({preventScroll:true})
}
panel.onsubmit=e=>{e.preventDefault();const nm=e.target.querySelector('input').value.trim();if(nm){S.name=nm;save();paint();mod.close()}};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 const {page:p,task,op,key:k}=b.dataset;
 if(p)return openPage(p);if(task)return select(task);if(!op)return;
 sync();
 const n=S.bag[k]||0,item=goods[k];
 if(op==='close')return mod.close();
 if(op==='choose'){mod.close();tab=Object.keys(jobs[k].needs).length?'craft':'gather';jobList();select(k);return}
 if(op==='guide'||op==='rename')return openPage(op);
 if(op==='import'){$('restore').click();return}
 if(op==='export'){
  const a=document.createElement('a');a.download='idle-quest-save.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);return
 }
 if(op==='sound')$('sound').click();
 if(op==='motion')S.reduced=!S.reduced;
 if(op==='upgrade'){
  const price={wood:80,mine:100,fish:85,herb:75}[k];
  if(S.gold>=price&&!S.bought.includes(k)){
   const old=duration(current());S.gold-=price;S.bought.push(k);S.progress*=duration(current())/old;record('Upgraded '+jobs[k].skill.toLowerCase()+' tools',jobs[k].img)
  }
 }
 if(op==='tonic'&&S.gold>=35){S.gold-=35;S.bag.pot=(S.bag.pot||0)+1;record('Bought a Blood Tonic',13)}
 if(n&&op==='use'&&item[3]&&S.energy<maxEnergy()){
  const gain=min(item[3],maxEnergy()-S.energy);S.energy+=gain;S.bag[k]--;record('Restored '+gain+' energy',item[1])
 }
 if(n&&(op==='sell'||op==='all')){
  const qty=op==='sell'?1:n,total=qty*saleValue(k);S.bag[k]-=qty;S.gold+=total;record('Sold '+qty+' '+item[0]+' · +'+total+' gold',15)
 }
 if(S.mode==='running'&&unavailable(current()))stopFor(unavailable(current()),Date.now());
 if(S.mode==='idle'&&!unavailable(current()))S.reason='';
 save();tone(465);paint();if(page==='options')drawPanel()
});
panel.addEventListener('change',async e=>{
 if(e.target.id!=='restore'||!e.target.files[0])return;
 const f=e.target.files[0];e.target.value='';
 try{
  if(f.size>150000)throw Error();
  const v=JSON.parse(await f.text());
  const positive=n=>Number.isSafeInteger(n)&&n>=0&&n<=1e9;
  const dict=(o,ref)=>o&&Object.entries(o).every(([k,n])=>Object.hasOwn(ref,k)&&positive(n));
  if(v.version!==1||typeof v.name!=='string'||!v.name.trim()||v.name.length>14||!Object.hasOwn(jobs,v.task)||
     !['paused','idle','running'].includes(v.mode)||![v.xp,v.energy,v.gold,v.progress].every(positive)||v.energy>100+5*(rank(v.xp)-1)||
     !Number.isSafeInteger(v.stamp)||v.stamp<0||!Number.isSafeInteger(v.created)||v.created<0||v.created>v.stamp||
     !dict(v.bag,goods)||!dict(v.skills,jobs)||!Array.isArray(v.bought)||!v.bought.every(k=>['wood','mine','fish','herb'].includes(k))||
     !positive(v.guild?.tier)||v.guild.tier<1||!dict(v.guild.items,goals)||Object.keys(goals).some(k=>v.guild.items[k]>goals[k]))throw Error();
  if(!confirm('Replace the current adventure with the save for '+v.name+'?'))return;
  const clean=fresh();
  for(const k of ['name','task','mode','gold','energy','xp','bought','skills','bag','guild','created','stamp'])clean[k]=v[k];
  S={...clean,sound:S.sound,reduced:S.reduced};S.progress=min(duration(current())-1,v.progress);
  tab=Object.keys(current().needs).length?'craft':'gather';
  record('Save loaded','Download');catchUp();paint();mod.close();toast('Adventure restored')
 }catch{alert('This file is not a valid Idle Quest save. Your adventure is unchanged.')}
});
