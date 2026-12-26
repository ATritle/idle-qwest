let acc=0,transition=-3,last=0,sceneTask='',nextWave=0,waveHp=0,workTimer=0,tool=null;
const bars=$('bars');
const projection=new V();
function screen(a,y){
 const v=projection.set(a.x,y,a.z).project(cam);
 return [(1+v.x)*.5*W,(1-v.y)*.5*H]
}
function numberAt(a,n,heroHit){
 if(S.reduced)return;
 const [x,y]=screen(a,a.height?a.height*a.scale+.24:a.boss?3.4:a.rat||a.slime?1.2:2.38);
 const node=document.createElement('span');node.className='hit'+(heroHit?' harm':'');
 node.style.left=x+'px';node.style.top=y+'px';node.textContent=typeof n==='number'?'−'+n:n;$('floats').append(node);setTimeout(()=>node.remove(),750)
}
function labels(){
 places();
 const busy=raids[S.task]&&S.mode==='running';
 bars.hidden=!busy;if(!busy)return;
 const [x,y]=screen(hero,2.74);
 bars.style.transform='translate('+round(x-18)+'px,'+round(y)+'px)';
 bars.firstChild.style.width=S.hp/maxHealth()*100+'%'
}
bars.append(document.createElement('i'));
function showDuel(b){
 const site=activeSite;
 if(!site||!site.npc)return;
 const raid=raids[b.id],type=b.index===0&&raid.base?raid.base:raid.pack[b.index];
 const e=enemy(type,site.x,site.z,site.i,b.index===0?b.id:null);
 configureFoe(e,b.id,b.index===0);e.hp=b.hp;e.maxHp=foeHP(current(),b.index);
 e.face=angle(e,hero);hero.face=angle(hero,e);hero.aimAt=focus=e;
 hero.speed=hero.dx=hero.dz=hero.vx=hero.vz=0;
 e.g.position.set(e.x,0,e.z);
 circle(e,1,.51,.72)
}
function combatCue(type,b,value){
 if(type==='smith'){sfx('anvil');return}
 if(type==='element'){
  const p=hero.buddy;if(!p)return;
  const burn=value.startsWith('Burn'),at=burn&&focus?focus:hero;
  p.effect={time:sim,x:at.x,z:at.z,kind:value};
  if(!S.reduced){
   const [x,y]=screen(at,burn?2.82:2.53),n=document.createElement('span');
   n.className='buddyCall';n.style.left=round(x)+'px';n.style.top=round(y)+'px';
   n.style.borderColor='#'+coatColors[p.k];n.textContent=value;
   $('floats').append(n);setTimeout(()=>n.remove(),1050)
  }
  return
 }
 if(!activeSite||!activeSite.npc)return;
 if(!focus||focus.dead)showDuel(b);
 const e=focus,h=hero;if(!e)return;
 // Some bosses use a skeleton as a stats template but have their own body.
 const skeletal=e.type==='skeleton'&&!e.shape;
 const steel=skeletal||(!e.shape&&e.boss);
 if(type==='attack'){
  h.combo=h.combo%3+1;h.strike=h.duration=[.58,.67,.82][h.kind];
  h.spell=['fire','slash','draw'][h.kind];h.aimAt=e;
  if(h.isTrainer){
   h.strike=h.duration=[.51,.305,.69][h.kind];
   castBuddy(h,e,h.duration);return
  }
  if(h.kind===1){sfx('swish',1,.065);lastSword=ac?.currentTime??-10;h.casts.slashes=(h.casts.slashes||0)+1}
  else h.launch=h.kind===2?.49:.235
 }else if(type==='counter'){
  e.full=e.wind=.52;e.attack=0;if(skeletal)sfx('bone',.73)
 }else{
  const target=type==='strike'?e:h;
  if(target===h){e.strike=e.duration=.4;e.wind=0;if(steel)sfx('swish',.62)}
  else{
   e.hp=b.hp;
   if(h.isTrainer&&h.buddy){
    if(!h.buddy.cast||sim-h.buddy.cast.time>1)castBuddy(h,e,.28);
    h.buddy.cast.hit=typeof value==='number';
    if(h.buddy.cast.hit)burst(e,elements[h.buddy.k],9,h.buddy.cast.y)
   }
  }
  numberAt(target,value,target===h);
  if(typeof value==='number'){
   target.flash=.103;target.stun=.126;
   burst(target,target===h?0xff5244:0xffce74,8,target.rat||target.slime?.47:1);
   // Online events can arrive together. Preserve a short gap after a swing.
   const delay=target===h?.105:h.kind===1?max(0,lastSword+.225-(ac?.currentTime||0)):0;
   if(target===h){
    sfx('pain');if(steel)sfx('clang',.76,delay)
   }else{
    if(!h.isTrainer&&h.kind===1&&steel)sfx('clang',.95,delay);
    else if(!skeletal)sfx('hit');
    if(skeletal)sfx(e.hp?'bone':'collapse',1,delay+.035)
   }
   if(target===h)damage=.42
  }
  if(!e.hp){
   e.dead=true;burst(e,e.slime?0x589a75:bone,15,.52,true);
   dispose(e.g);foes=[];focus=null;actors=actors.filter(a=>a!==e)
  }
  if(!S.hp)sfx('death')
 }
}
function fight(dt){
 if(focus){
  const e=focus,h=hero;
  aim(h,angle(h,e),dt);aim(e,angle(e,h),dt);
  e.wind=max(0,e.wind-dt);
  if(h.launch>0&&(h.launch-=dt)<=0){
   if(h.kind===2){fireArrow(e);sfx('bow')}
   else if(!h.kind){releaseOrb(h,e,0,angle(h,e),0);sfx('flare');h.casts.fire++}
  }
 }
 advanceArrows(dt);magicStep(dt)
}
function simulate(dt){
 for(let a of actors)if(!a.dead)rememberPose(a);
 sim+=dt;damage=max(0,damage-dt*2.7);
 for(let a of actors)if(!a.dead)ticks(a,dt);
 
 if(S.trip)coinhouseStep(dt);
 else if(voyage||rising)passageStep(dt);
 else if(destination)proceed(dt);
 else if(S.mode==='running'&&activeSite){if(raids[S.task])fight(dt);else workStep(dt)}
 else{walking(hero,null,0,dt);if(activeSite){clearEncounter();paint()}}
 S.pos={x:hero.x,z:hero.z};
 if(!catching)effects(dt)
 for(let a of actors)if(!a.dead&&a.px!==undefined)finishPose(a);
 trackHero()
}
let drawn=-1,ui=0;
function frame(now){
 if(document.hidden){last=0;requestAnimationFrame(frame);return}
 const dt=last?min(.125,(now-last)/1000):fixedStep;last=now;
 
 if(now-ui>=65){sync();updateTime();ui=now}
 const live=S.mode!=='paused',renderNow=drawn<0||(live||visitors.size||peers.size)&&now-drawn>=(S.reduced?85:!destination&&S.mode==='idle'?32:0);
 if(live){
  acc+=dt;
  while(acc>=fixedStep){simulate(fixedStep);acc-=fixedStep}
 }
 if(ac&&now>=nextMix){updateMix();nextMix=now+150}
 if(renderNow){
  if(level.userData.needsSurround){surround();level.userData.needsSurround=false}
  animatePonds();render(dt);drawn=now
 }
 requestAnimationFrame(frame)
}
function audio(){
 if(S.sound&&ctx&&!ac)soundOn();
 updateMix()
}
window.addEventListener('pointerdown',audio);
window.addEventListener('keydown',audio);
$('sound').addEventListener('click',audio);
document.addEventListener('visibilitychange',()=>{audio()});

 paintBestiary();startWorld();
 return {frame,audio,teamSprite,reconcile:()=>{
  voyage=null;$('curtain').hidden=true;
  if(S.station&&!S.trip&&!S.rebirth&&!S.travelEnd){
   const same=rooms[0].i===S.zone;
   if(!same)loadRealm(S.zone);
   const site=sites[S.station.index];
   const approach=site&&standAt(site);
   if(approach){
    let at=approach;
    if(S.waiting){
     const dir=angle(site,approach);
     for(const off of [0,.7,-.7,1.4,-1.4,2,-2,3]){
      const q={x:site.x+3.75*sin(dir+off),z:site.z+3.75*cos(dir+off)};
      if(free(q.x,q.z,hero.r)){at=q;break}
     }
    }
    S.pos={x:at.x,z:at.z}
   }
  }
  restore();
  if(S.travelEnd&&S.station&&!S.trip){
   const spot=sites[S.station.index];if(spot)walkTo({...spot,job:S.task})
  }
 },revive:()=>{
  $('buried').hidden=true;document.querySelector('main').inert=document.querySelector('header').inert=false;
  resurrect()
 },presence:()=>({zone:S.zone,x:hero.x,z:hero.z,face:hero.face,moving:!!destination||!!S.trip}),
 locatePeer:p=>panTo(p.x,p.z),caught:()=>{sfx('catch');if(tool?.userData.flex){tool.userData.flex.caught=sim;tool.userData.castAt=sim+1.18;spellDust(anchor,2,.21,18,0)}},cue:combatCue,defeat:()=>passage(11,null,null,true),travel:zone=>{if(S.trip)return;if(zone===coinhouse)return visitCoinhouse();if(account)return order('area',String(zone));suspendQueue();passage(zone)},health:()=>{hero.hp=S.hp;hero.maxHp=maxHealth()},travelTime:gap=>{
 const started=S.stamp;
 let n=0;
 while((destination||voyage||rising)&&n<min(4500,floor(gap/1000/fixedStep))){n++;S.stamp=started+round(n*fixedStep*1000);simulate(fixedStep)}
 S.stamp=started+min(gap,round(n*fixedStep*1000));
 resetFollow()
 },refreshTool:()=>{
 if(!activeSite||!toolCode(current()))return;
 if(tool)dispose(tool);if(hookLine)dispose(hookLine);
 tool=hookLine=null;takeTool(activeSite);drawn=-1
 },reset:restore,cancel:()=>{clearEncounter();S.destination=null},dress,region:regionNow,jobs:regionJobs,atSite:(job,i)=>activeSite?.job===job&&activeSite.i===i&&S.mode==='running',
 go:travelOrder,move:p=>walkTo(null,p),size:()=>{resize();drawn=-1},
 stats:()=>({sparring:sparring?.shape||null,partner:hero.partner?.shape||null,buddy:hero.buddy?{name:buddyName(hero.buddy.k),stage:hero.buddy.d,move:buddyMove(hero.buddy.k),gait:hero.buddy.d?evoHabits[hero.buddy.key][0]:null,level:buddyLevel(hero.buddy.k),xp:S.idlemon[hero.buddy.k].xp,hop:hero.buddy.hop?.u??null,idle:hero.buddy.play?.trick||(hero.buddy.play?.walk?"wander":null),footHeights:hero.buddy.d?null:hero.buddy.feet.map(leg=>leg.parts[2].position.y),legAngles:hero.buddy.d?hero.buddy.feet.map(leg=>leg.rotation.x):null,casting:hero.buddy.cast&&drawTime-hero.buddy.cast.time<1.7*hero.buddy.cast.length?(drawTime-hero.buddy.cast.time)/hero.buddy.cast.length:null,x:hero.buddy.x,z:hero.buddy.z,attacks:hero.casts.buddy||0}:null,nearby:[...visitors.values()].map(a=>({user:a.label.textContent,partner:a.partner?.shape||null,buddy:a.buddy?buddyForms[a.buddy.k][a.buddy.d]:null,x:a.x,z:a.z,kind:a.kind,held:a.held?.userData.head||(a.held?.userData.flex?"rod":a.held?.userData.roasting?"skewer":null)})),bowDrawn:!!hero.bowDrawn,ember:hero.flame.world.toArray(),rodBend:tool?.userData.flex?.bend||0,heldTool:activeSite&&tool?selectedTool(toolCode(current()))?.id||null:null,hp:hero.hp,maxHP:maxHealth(),enemyForm:focus?.shape||focus?.type||null,rising,awaitingRespawn:S.rebirth&&!voyage,pan:!!browse,camera:[cameraAt.x,cameraAt.z],portals:gates.map(g=>[g.zone,g.x,g.z,...screen(g,1.26)]),travelling:voyage?.zone,look:appearance(),foes:foes.map(f=>[f.type,f.hp,f.x,f.z]),moving:!!destination||!!S.trip&&!S.trip.deposited,region:regionNow(),primary:armsNames[hero.kind],casts:hero.casts,sim,zoom,sites:sites.map(s=>[s.job,s.i,s.x,s.z,...screen(s,s.height/2)])})}

