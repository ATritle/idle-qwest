const sites=[],ringMark=new T.Mesh(new T.RingGeometry(.35,.413,24),new T.MeshBasicMaterial({color:0xffde8f,transparent:true,opacity:.94,depthWrite:false}));
ringMark.rotation.x=-PI/2;ringMark.visible=false;scene.add(ringMark);
let destination=null,activeSite=null,trail=[],walkAge=0,standing=0,lastRegion=-1,hover=null,pointer=null;
const kindNames={wood:'Deadwood',mine:'Iron vein',herb:'Nightshade',fish:'Cavefin pool',rest:'Campfire',board:'Sawmill',blade:'Anvil',bar:'Smelter',pot:'Apothecary',food:'Cookfire'};
const siteName=s=>jobs[s.job].gather?resourceName(s.job):kindNames[s.job]||jobs[s.job].skill;
const resourceIcons={wood:'Axe',mine:'Pickaxe',herb:'Leaf',fish:'Sparkles',rest:'Flame',bar:'Flame',food:'Flame',pot:'Sparkles',board:'Logs',blade:'Hammer'};
function populate(){
 const sets=siteSets;
 for(let R of rooms)for(const [job,u,v] of sets[R.i]){
  let x=R.x+u,z=R.z+v;
  const kind=siteKey(job),battle=raids[job],size=battle?(job==='lord'?.75:.45):kind==='fish'?1.29:job==='bar'||job==='blade'?1.13:job==='rest'?.66:.83;
  const site={i:R.i,index:sites.length,job,x,z,size,scale:kind==='fish'?1:kind==='wood'?.9:.86};
  sites.push(site);
  if(battle){
   let a=enemy(battle.base||battle.pack[0],x,z,R.i,job);configureFoe(a,job,true);foes.pop();a.face=angle(a,R);a.local=true;site.npc=a;
   a.g.position.set(x,0,z)
  }else station(site);
  if(kind!=='fish')block(x,z,min(.98,size));
  if(kind!=='fish'&&size>1)for(const [u,v] of dirs.slice(0,4))block(x+u,z+v,size-1);
  site.height=({wood:3.65,fish:.64,herb:1.6,rest:1.61,lord:3.5,guard:2.37,mire:1,pack:.96,bar:2.18,blade:2.17})[kind]||1.94;
  if(battle)site.height=(site.npc.height|| (site.npc.boss?2.16:site.npc.rat?.97:site.npc.slime?1.32:2.34))*site.npc.scale;
  let button=document.createElement('button');button.className='node'+(battle?' hostile':'');button.dataset.site=site.index;button.dataset.level=battle?bestiary[job][0]:0;
  button.innerHTML=icon(resourceIcons[alts[kind]||kind]||'Shield')+'<span>'+siteName(site)+(battle?' · Lv '+bestiary[job][0]:jobs[job].gather?' · '+jobs[job].required:'')+'</span>';
  button.title=battle?riskLine(job):castsAt[job]?castsAt[job].pond.name+' · '+jobs[job].title:jobs[job].title;button.onclick=()=>useStation(site);
  $('points').append(button);site.button=button
 }
 portalModels();reliefMap()
}
const regionNow=()=>rooms.reduce((a,b)=>dist(a,hero)<dist(b,hero)?a:b).i;
function places(){
 gateLabels();
 const here=regionNow();
 if(here!==lastRegion){lastRegion=here;$('place').innerHTML=travelLabel(here)}
 for(const s of sites){
  const [x,y]=screen(s,s.height);
  const show=x>12&&x<W-12&&y>22&&y<H-22&&dist(cameraAt,s)<zoom*1.52&&!(activeSite?.index===s.index&&(raids[s.job]||siteKey(s.job)==='fish'||s.rack))&&!(activeSite&&raids[activeSite.job]&&!browse&&(s.i!==here||dist(hero,s)<4.6));
  const b=s.button;b.hidden=!show||!!voyage||S.rebirth||rising>0;b.classList.toggle("danger",!!raids[s.job]&&levelGap(s.job)>=2);
  if(show){
   const crowded=abs(x-W*.5)<78&&abs(y-H*.5+H/zoom*1.2)<H/zoom*1.4;
   b.style.transform='translate('+round(x)+'px,'+round(y-6-(crowded?H/zoom*1.45:0))+'px) translate(-50%,-100%)';
   b.classList.toggle('far',crowded||dist(cameraAt,s)>7.9||W<560&&s!==hover);b.classList.toggle('lit',s===hover||s===activeSite||s===destination?.site)
  }
 }
 $('graveName').hidden=S.zone!==11||dist(hero,{x:0,z:0})>6;
 if(!$('graveName').hidden){let [x,y]=screen({x:0,z:-1},2.1);$('graveName').textContent=S.name+' · '+S.deaths+' fall'+(S.deaths===1?'':'s');$('graveName').style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-100%)'}
 if(destination)ringMark.scale.setScalar(1+.16*sin(sim*7))
}
function atCursor(x,y){
 let hit=null,score=1e4,k=H/zoom;
 const test=(p,height,w,s)=>{
  let [u,v]=screen(p,0),top=screen(p,height)[1];
  let d=Math.hypot((x-u)/max(12,w*k),max(0,y-v,top-y)/max(9,k*.25));
  if(d<1&&d<score){hit=s;score=d}
 };
 for(const g of gates)test(g,2.73,.94,g);
 for(const s of sites)if(!s.npc?.dead)test(s,s.height,s.size+.24,s);
 if(!hit&&S.zone===9){
  const p=floorPoint(x,y),pool=ponds.find(q=>q.radius(p.x,p.z)<1);
  if(pool)hit=nearestSite(pool.spots.reduce((a,b)=>dist(p,a)<dist(p,b)?a:b).job)
 }
 for(const f of foes)if(!f.dead)test(f,f.boss?3.4:f.slime||f.rat?.92:2.1,f.r+.2,f);
 return hit
}
function locate(e){const b=surface.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top]}
surface.onpointermove=e=>{
 if(dragMove(e))return;
 const [x,y]=locate(e);hover=atCursor(x,y);surface.style.cursor=hover?'pointer':'crosshair'
};
surface.onpointerleave=()=>hover=null;
function sceneClick(e){
 const [x,y]=locate(e),s=atCursor(x,y);
 if(s?.zone!=null)return chooseGate(s);
 if(s?.job)return useStation(s);
 if(s){followPlayer();return}
 showGround(x,y)
};
function useStation(s){
 if(['bar','blade','board','food','pot'].includes(s.job)){craftSite=s;return openPage('recipes')}
 return select(s.job,s)
}
function nearestSite(job,i){
 const s=sites.filter(s=>s.job===nodeAt(job)&&(i==null||s.i===i)).sort((a,b)=>dist(a,hero)-dist(b,hero))[0];
 return s&&s.job!==job?{...s,job}:s
}
function freePoint(p,r=.364){
 if(free(p.x,p.z,r))return {x:p.x,z:p.z};
 const a=Array.from(tiles.values()).filter(t=>dist(p,t)<3.5&&free(t.x,t.z,r));
 return a.sort((a,b)=>dist(a,p)-dist(b,p)||dist(a,hero)-dist(b,hero))[0]
}
function standAt(s){
 const cast=castsAt[nodeAt(s.job)];
 if(cast)return freePoint(cast.stand,.4);
 const options=[];
 for(let j=0;j<24;j++){
  let a=tau*j/24,d=raids[s.job]?(S.look.primary===1?1.56:2.64):s.rack?1.9:s.size+.57;
  let p={x:s.x+sin(a)*d,z:s.z+cos(a)*d};
  if(free(p.x,p.z,.4)&&(!raids[s.job]||clear(p,{x:s.x+sin(a)*1.04,z:s.z+cos(a)*1.04},.07)))options.push(p)
 }
 // Prefer a clear side view of the cookfire and keep both approaches usable.
 const score=p=>dist(p,hero)+(s.rack?abs(p.x-s.x+p.z-s.z)*1.7:0);
 return options.sort((a,b)=>score(a)-score(b))[0]||freePoint(s)
}
function clearEncounter(){
 if(activeSite?.npc){
  const s=activeSite;
  if(abs(s.x-hero.x)<s.size+.42&&abs(s.z-hero.z)<s.size+.42){
   const home=roomById(s.i),spot=Array.from(tiles.values()).filter(t=>t.i===s.i&&dist(t,home)<5&&dist(t,hero)>1.75&&free(t.x,t.z,s.size+.1)).sort((a,b)=>dist(s,a)-dist(s,b))[0];
   if(spot){s.npc.x=s.x=spot.x;s.npc.z=s.z=spot.z}
  }
  s.npc.dead=false;s.npc.g.visible=true;block(s.x,s.z,s.size)
 }
 for(let a of [...foes,...spirits,...departing])if(a.g.parent)dispose(a.g);
 for(let a of [...glyphs,...missiles])a.g.removeFromParent();
 actors=actors.filter(a=>a===hero||a.local);foes=[];focus=null;
 spirits.length=departing.length=missiles.length=glyphs.length=stormLinks.length=shocked.length=0;
 if(tool?.userData.roasting)tool.userData.roasting.rack.visible=true;
 if(tool)dispose(tool);if(hookLine)dispose(hookLine);tool=hookLine=waterBob=null;
 for(const b of arrows)b.g.removeFromParent();arrows.length=0;hero.swing=null;hero.launch=0;hero.dx=hero.dz=hero.vx=hero.vz=hero.stun=hero.roll=hero.strike=hero.cool=hero.wantBolt=hero.wantSpirit=hero.wantFire=0;hero.incant=null;hero.speed=0;hero.hp=S.hp;hero.route=null;
 if(hero.buddy)hero.buddy.cast=hero.buddy.effect=null;
 phase='play';nextWave=venom=0;activeSite=null;destination=null;trail=[];ringMark.visible=false;S.target=null;updateHands();
}
function walkTo(site,point){
 if(mapBusy())return;
 if(account&&!site&&S.station)return order('stop').then(ok=>{if(ok)walkTo(null,point)});
 if(!site)suspendQueue();followPlayer();
 if(site===activeSite&&site&&S.mode!=='idle'){if(S.mode==='paused')pause();return}
 sync();if(S.trip||S.rebirth)return;clearEncounter();S.battle=null;S.mode='idle';S.progress=0;S.reason='';
 let p=site?standAt(site):freePoint(point);
 if(!p){S.destination=null;paint();toast('No clear approach');return}
 destination={...p,site};walkAge=standing=0;trail=path(hero,p);
 if(site){S.task=site.job;tab=category(current());S.target=site.index}
 S.destination={x:p.x,z:p.z};ringMark.position.set(p.x,.095,p.z);ringMark.visible=true;
 save();paint()
}
function arrive(){
 const portal=destination.portal;
 hero.dx=hero.dz=hero.speed=0;activeSite=destination.site;destination=null;ringMark.visible=false;S.destination=null;
 if(portal!=null&&gates.some(g=>g.zone===portal&&dist(g,hero)<.6)){passage(portal);return}
 if(account&&activeSite){activeSite=null;paint();return}
 if(activeSite){
  const when=catching?S.stamp:Date.now(),reason=unavailable(current());
  if(reason){S.reason=reason;queueEnd(when);activeSite=null;S.target=null;toast(reason)}
  else{S.mode='running';S.stamp=when;record(current().title,current().img,0,when);beginActivity()}
 }
 save();paint()
}
function proceed(dt){
 let p=destination;
 if(dist(hero,p)<.135)return arrive();
 if(clear(hero,p,hero.r))trail=[];
 while(trail.length&&(dist(hero,trail[0])<.16||trail.length>1&&clear(hero,trail[1],hero.r)))trail.shift();
 const step=trail[0]||p,dir=angle(hero,step);
 aim(hero,dir,dt,15);walking(hero,dir,min(5.15,dist(hero,step)*13),dt);
 standing=hero.speed<.32?standing+dt:0;walkAge+=dt;
 if(standing>.34){trail=path(hero,p);standing=0}
 if(walkAge>65){stop();toast('Path blocked. Try a nearby tile.')}
}
function beginActivity(){
 if(!activeSite)return;
 updateHands();
 if(!raids[S.task])return takeTool(activeSite);
 activeSite.npc.dead=true;activeSite.npc.g.visible=false;solid.delete(id(activeSite.x,activeSite.z));
 S.battle??=nextDuel(current());
 showDuel(S.battle)
}
function restore(){
 if(S.mapVersion!==3){
  // A pre-expansion position may now lie in a wall or in another district.
  if(S.destination&&S.target!=null&&S.resumeRoute==null)S.resumeRoute=lead()?.place??nearestSite(S.task)?.i;
  S.pos=S.target=S.destination=null;S.mapVersion=3
 }
 if(S.rebirth){
  S.zone=11;if(rooms[0].i!==11||activeSite)loadRealm(11);S.destination=null;awaitRespawn();return
 }
 if(rooms[0].i!==S.zone)loadRealm(S.zone);
 const assigned=S.target;
 clearEncounter();
 S.target=assigned;let site=sites[S.target];if(site?.job!==S.task)site=site?.job===nodeAt(S.task)?{...site,job:S.task}:nearestSite(S.task);
 if(!site&&S.mode!=="idle"){S.mode="idle";S.progress=0;S.destination=null}
 const p=S.pos&&free(S.pos.x,S.pos.z,hero.r)?S.pos:S.mode!=='idle'?standAt(site):rooms[0];
 hero.x=p.x;hero.z=p.z;hero.face=S.zone===coinhouse?-PI*.75:.785;hero.maxHp=maxHealth();hero.hp=S.hp;S.pos={x:p.x,z:p.z};
 if(S.resumeRoute!=null&&nearestSite(S.task,S.resumeRoute)){
  const next=nearestSite(S.task,S.resumeRoute),goal=standAt(next);S.target=next.index;site=next;S.destination=goal
 }
 delete S.resumeRoute;
 if(S.destination){destination={...S.destination,site:S.target==null?null:site};trail=path(hero,destination);ringMark.position.set(destination.x,.095,destination.z);ringMark.visible=true;walkAge=standing=0}
 else if(S.mode!=='idle'&&site){activeSite=site;S.target=site.index;beginActivity()}
 resetFollow();lastRegion=-1
}
function changeZoom(k){closeGround();span=clamp(span+k,6,37);resize();drawn=-1}
surface.addEventListener('wheel',e=>{e.preventDefault();changeZoom(Math.sign(e.deltaY)*1.4)},{passive:false});
$('zoomin').onclick=()=>changeZoom(-2);$('zoomout').onclick=()=>changeZoom(2);
function startWorld(){
 loadRealm(S.zone);restore()
}

