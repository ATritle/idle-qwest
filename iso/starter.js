const buddyTypes=['Fire','Water','Grass','Electric'];
const teamHues=['Ember','Sapphire','Moss','Amber','Teal','Plum','Rose'];
function starterPanel(){
 const cards=(key,names)=>'<div class="lineup '+key+'">'+names.map((name,i)=>
  '<button type="button" data-pick="'+key+'" data-index="'+i+'" style="--hue:#'+coatColors[i]+'"><canvas></canvas><b>'+name+'</b>'+
  (key==='buddy'?'<small>'+buddyTypes[i]+' · Lv '+buddyLevel(i)+'</small>':'')+'</button>').join('')+'</div>';
 return '<form id="renameform" class="teamForm"><div class="teamRow"><label for="newname">Name</label><input name="hero" id="newname" required maxlength="14" autocomplete="off" value="'+esc(S.name)+'"><button type="button" data-team-mode="1">Classic character</button></div>'+
  '<div class="teamRow"><strong>Trainer</strong><div class="dyes">'+teamHues.map((label,i)=>'<button type="button" title="'+label+'" aria-label="'+label+'" data-pick="coat" data-index="'+i+'" style="background:#'+coatColors[i]+'"></button>').join('')+'</div></div>'+
  cards('trainer',trainerNames)+'<div class="teamRow"><strong>Idlemon</strong><span id="teamMove"></span></div>'+cards('buddy',buddyNames.map((_,i)=>buddyName(i)))+
  '<div id="bondInfo"></div><div class="teamRow skillPick">Training '+['Magic','Melee','Ranged'].map((name,i)=>'<label><input name="primary" type="radio" value="'+i+'" '+(draft.primary===i?'checked ':'')+(S.battle?'disabled':'')+'>'+name+'</label>').join('')+'</div>'+
  '<small>Only your active Idlemon earns XP. Each buddy keeps its level when you switch.</small>'+
  '<button class="btn save">'+(S.look.chosen?'Save team':'Start together')+'</button></form>'
}
function drawTeamCanvas(c,k,i,coat,d){
 const art=world.teamSprite(k,i,coat,d);
 c.width=art.width;c.height=art.height;c.getContext('2d').drawImage(art,0,0)
}
function paintTeam(){
 if(!$('teamMove'))return;
 for(const button of panel.querySelectorAll('[data-pick]')){
  const k=button.dataset.pick,i=+button.dataset.index;
  button.setAttribute('aria-pressed',draft[k]===i);
  if(k==='buddy'){
   button.querySelector('b').textContent=buddyName(i);
   button.querySelector('small').textContent=buddyTypes[i]+' · Lv '+buddyLevel(i)
  }
  if(k!=='coat')drawTeamCanvas(button.querySelector('canvas'),k,i,k==='trainer'&&draft.trainer===i?draft.coat:i)
 }
 const i=draft.buddy,m=buddyMeter(i),l=m.level;
 const move=['Burns for '+buddyPower(l)+' damage on each of your next three turns.','Shields the team from the next hit.','Binds the foe with vines and restores up to '+(buddyPower(l)+1)+' HP.','Delays the counter so you can strike again.'][i];
 $('teamMove').textContent=buddyName(i)+' · '+m.text;
 $('bondInfo').innerHTML='<div class="track"><i style="width:'+m.width+'%;background:#'+coatColors[i]+'"></i></div>'+
  '<div><b>'+buddyMove(i)+'</b> '+(buddyStage(i)?'+'+buddyStage(i)+' elemental damage. ':'')+move+' Recharges in '+buddyInterval(l)+' successful hits.</div>'+
  '<details class="evoPath"><summary>Preview evolutions · '+(l>=75?'Final form':buddyForms[i][buddyStage(i)+1]+' at Lv '+(buddyPower(l)*25))+'</summary><div></div></details>'+
  '<div><b>'+buddyTrades[i]+'</b> +'+buddyRate(l)+'% per cycle toward a bonus '+['bar','catch','herb','mining drop'][i]+'. Each resource has its own meter.</div>'
 const list=$('bondInfo').querySelector('.evoPath');
 list.ontoggle=()=>{
  if(!list.open||list.querySelector('canvas'))return;
  const strip=list.querySelector('div');
  strip.innerHTML=buddyForms[i].map((name,d)=>'<section'+(d===buddyStage(i)?' class="current"':'')+'><small>Lv '+(d?25*d:1)+'</small><canvas></canvas><strong>'+name+'</strong><small>'+evolutionMoves[i][d]+'</small></section>').join('');
  strip.querySelectorAll('canvas').forEach((c,d)=>drawTeamCanvas(c,'buddy',i,0,d));
  list.scrollIntoView({block:'center'})
 }
}
panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-team-mode],[data-pick]');if(!b)return;
 if(b.dataset.teamMode!=null){
  const name=$('newname').value;draft.classic=+b.dataset.teamMode;
  drawPanel();$('newname').value=name;mod.scrollTop=0;return
 }
 const k=b.dataset.pick,i=+b.dataset.index;
 if(k==='trainer'&&draft.trainer!==i)draft.coat=i;
 draft[k]=i;paintTeam()
});
let teamSignature;
function teamHud(){
 if(!world)return;
 const l=appearance(),signature=JSON.stringify(l);
 if(teamSignature===signature)return bondHud();
 const c=$('face'),box=$('teamBadge'),i=l.buddy;
 c.classList.toggle('trainerFace',!l.classic);
 if(l.classic){
  avatar(c,l,true);box.innerHTML='<button data-page="rename">Choose a trainer &amp; buddy ›</button>'
 }else{
  const ctx=c.getContext('2d'),art=world.teamSprite('trainer',l.trainer,l.coat);
  ctx.clearRect(0,0,54,54);ctx.imageSmoothingEnabled=false;
  ctx.drawImage(art,7,4,54,54,0,0,54,54);
  box.innerHTML='<button data-page="rename" title="Edit trainer and Idlemon"><canvas></canvas><div class="bondCard"><b><span id="buddyTitle">'+buddyName(i)+'</span> <em id="bondLevel"></em></b><div class="track"><i id="bondBar" style="background:#'+coatColors[i]+'"></i></div><small id="bondText"></small></div>›</button>';
  drawTeamCanvas(box.querySelector('canvas'),'buddy',i)
 }
 teamSignature=signature;bondHud()
}
function bondHud(){
 if(S.look.classic||!$('bondLevel'))return;
 const i=S.look.buddy,p=S.idlemon[i],m=buddyMeter(i),t=current();
 const title=$('buddyTitle'),name=buddyName(i),evolved=title.textContent!==name;
 if(evolved){
  title.textContent=name;
  drawTeamCanvas($('teamBadge').querySelector('canvas'),'buddy',i);
  if($('teamMove'))paintTeam()
 }
 const hunting=S.mode==='running'&&raids[t.id],work=S.mode==='running'&&buddyWork(t);
 const hint=hunting?(p.ward?'Shield active':buddyMove(i)+(p.charge?' · '+(p.charge+1)+' hits':' · Ready')):
  work?buddyTrades[i]+' bonus · '+(p.meter[t.id]||0)+'%':S.look.chosen?m.text:'Choose your team ›';
 const key=i+'-'+p.xp+'-'+hint;
 if($('bondText').dataset.key===key)return;
 $('bondText').dataset.key=key;
 const badge=$('bondLevel');
 if(badge.dataset.level&&+badge.dataset.level<m.level&&!S.reduced){
  badge.animate([{color:'#fff',transform:'scale(1.4)'},{color:'#f5e4bf',transform:'scale(1)'}],{duration:1000});
  const n=document.createElement('span');n.className='loot';n.style.left='48%';n.style.top='24%';
  n.textContent=(evolved?'Evolved · ':'')+name+' · Level '+m.level;$('floats').append(n);setTimeout(()=>n.remove(),1700)
 }
 badge.dataset.level=m.level;badge.textContent='Lv '+m.level;
 $('bondBar').style.width=m.width+'%';$('bondText').textContent=hint;
 $('teamBadge').querySelector('button').title=buddyTypes[i]+' · '+m.text+' · Edit team'
}
