const buddyTypes=['Fire','Water','Grass','Electric'],buddyMoves=['Coal Bite','Bubble Ward','Briar Bind','Static Pounce'];
const teamHues=['Ember','Sapphire','Moss','Amber','Teal','Plum','Rose'];
function starterPanel(){
 const cards=(key,names)=>'<div class="lineup '+key+'">'+names.map((name,i)=>
  '<button type="button" data-pick="'+key+'" data-index="'+i+'" style="--hue:#'+coatColors[i]+'"><canvas></canvas><b>'+name+'</b>'+
  (key==='buddy'?'<small>'+buddyTypes[i]+'</small>':'')+'</button>').join('')+'</div>';
 return '<form id="renameform" class="teamForm"><div class="teamRow"><label for="newname">Name</label><input name="hero" id="newname" required maxlength="14" autocomplete="off" value="'+esc(S.name)+'"><button type="button" data-team-mode="1">Classic character</button></div>'+
  '<div class="teamRow"><strong>Trainer</strong><div class="dyes">'+teamHues.map((label,i)=>'<button type="button" title="'+label+'" aria-label="'+label+'" data-pick="coat" data-index="'+i+'" style="background:#'+coatColors[i]+'"></button>').join('')+'</div></div>'+
  cards('trainer',trainerNames)+'<div class="teamRow"><strong>Starter Idlemon</strong><span id="teamMove"></span></div>'+cards('buddy',buddyNames)+
  '<div class="teamRow skillPick">Training '+['Magic','Melee','Ranged'].map((name,i)=>'<label><input name="primary" type="radio" value="'+i+'" '+(draft.primary===i?'checked ':'')+(S.battle?'disabled':'')+'>'+name+'</label>').join('')+'</div>'+
  '<small>Gear still sets your stats. Your Idlemon attacks automatically on hunts.</small>'+
  '<button class="btn save">'+(S.look.chosen?'Save team':'Start together')+'</button></form>'
}
function drawTeamCanvas(c,k,i,coat){
 const art=world.teamSprite(k,i,coat);
 c.width=art.width;c.height=art.height;c.getContext('2d').drawImage(art,0,0)
}
function paintTeam(){
 if(!$('teamMove'))return;
 for(const button of panel.querySelectorAll('[data-pick]')){
  const k=button.dataset.pick,i=+button.dataset.index;
  button.setAttribute('aria-pressed',draft[k]===i);
  if(k!=='coat')drawTeamCanvas(button.querySelector('canvas'),k,i,k==='trainer'&&draft.trainer===i?draft.coat:i)
 }
 $('teamMove').textContent=buddyMoves[draft.buddy]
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
 if(teamSignature===signature)return;
 const c=$('face'),box=$('teamBadge'),i=l.buddy;
 c.classList.toggle('trainerFace',!l.classic);
 if(l.classic){
  avatar(c,l,true);box.innerHTML='<button data-page="rename">Choose a trainer &amp; buddy ›</button>'
 }else{
  const ctx=c.getContext('2d'),art=world.teamSprite('trainer',l.trainer,l.coat);
  ctx.clearRect(0,0,54,54);ctx.imageSmoothingEnabled=false;
  ctx.drawImage(art,7,4,54,54,0,0,54,54);
  box.innerHTML=l.chosen?'<button data-page="rename" title="Edit trainer and Idlemon"><canvas></canvas><b>'+buddyNames[i]+'</b><span style="color:#'+coatColors[i]+'">'+buddyTypes[i]+'</span> ›</button>':
   '<button data-page="rename" class="firstTeam">Choose your team ›<span><canvas></canvas><canvas></canvas><canvas></canvas><canvas></canvas></span></button>';
  box.querySelectorAll('canvas').forEach((canvas,j)=>drawTeamCanvas(canvas,'buddy',l.chosen?i:j))
 }
 teamSignature=signature
}
