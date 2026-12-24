let voyage=null,rising=0,venom=0,venomTick=0;
const roomById=i=>rooms.find(r=>r.i===i);
function loadRealm(zone){
 for(const a of visitors.values())removeVisitor(a);
 S.zone=zone;hover=null;venom=venomTick=0;sites.length=0;$('points').replaceChildren();destination=activeSite=null;focus=null;nextWave=0;trail=[];lastRegion=-1;
 depth=1;seed=1714+zone;hearts=min(24,13+lv());torch=1;money=slain=pots=elapsed=focusPower=0;spiritLimit=1;
 arrows.length=0;buildFloor();level.userData.needsSurround=true;hero=makeHero();resetMagic();populate();dress();lastLightPose=-1;drawn=-1
}
function passage(zone,key=null,i=null,death=false){
 if(S.trip||voyage||rising||S.rebirth&&!death||!realms.includes(zone))return;
 followPlayer();
 if(!death){sync();if(S.trip||S.rebirth||voyage)return}
 clearEncounter();S.battle=null;S.destination=null;S.mode='idle';S.progress=0;S.reason='';venom=0;
 voyage={zone,key,i,death,t:0,len:death?1.72:1.16};
 S.passage={zone,key,i,death};phase='play';$('curtain').hidden=false;
 $('curtain').innerHTML='<b>'+ (death?'You have fallen':'Travelling')+'</b><span>'+realmNames[zone]+'</span>';
 $('curtain').style.opacity=0;
 if(mod.open)mod.close();save();paint()
}
function reach(){
 const {zone,key,i,death}=voyage;voyage=null;S.passage=null;
 S.pos=null;S.target=null;S.hp=death?0:S.hp;
 loadRealm(zone);hero.x=rooms[0].x;hero.z=rooms[0].z;hero.hp=S.hp;
 S.pos={x:hero.x,z:hero.z};resetFollow();transition=sim;
 $('curtain').hidden=true;
 record('Arrived at '+realmNames[zone],'MapPin',0,catching?S.stamp:Date.now());
 if(death){awaitRespawn();return}
 save();paint();
 if(key)walkTo(nearestSite(key,i))
}
function awaitRespawn(){
 if(mod.open)mod.close();
 $('curtain').hidden=true;voyage=null;S.passage=S.destination=S.target=null;
 hero.x=hero.z=0;hero.hp=S.hp=0;S.pos={x:0,z:0};S.mode='idle';rising=0;
 resetFollow();hero.g.visible=false;phase='play';drawn=-1;
 $('epitaph').textContent=S.name+' has fallen';
 $('fallInfo').textContent='Defeated by '+current().skill+' · Your gear is safe';
 $('buried').hidden=false;
 document.querySelector('main').inert=document.querySelector('header').inert=true;
 save();if(world)paint()
}
$('respawn').onclick=()=>{
 if(!S.rebirth||voyage)return;
 if(account)return order('respawn');
 $('buried').hidden=true;
 document.querySelector('main').inert=document.querySelector('header').inert=false;
 resurrect()
};
function resurrect(){
 S.rebirth=false;S.mode='idle';S.target=null;S.pos={x:0,z:0};S.reason='';hero.x=hero.z=0;
 hero.hp=S.hp=hero.maxHp=maxHealth();rising=2.35;resetFollow();phase='play';
 circle(hero,1,2.4,1.64);sfx('summon');record('Rose from the grave at Stillbell','Sparkles');
 save();if(world)paint()
}
function passageStep(dt){
 if(voyage){
  const k=clamp((voyage.t+=dt)/voyage.len,0,1);
  $('curtain').style.opacity=min(1,k*3.5);
  if(k>=1)reach()
 }else if(rising){
  rising=max(0,rising-dt);
  if(rising>0&&rnd()<.56)spellDust(hero,2,.13,4,1);
  if(!rising)toast('Returned to life · Health restored')
 }
}
function travelOrder(key,which){
 if(mapBusy())return;
 let s=typeof which==='object'&&which?which:nearestSite(key,which);
 if(s)return walkTo(s);
 const dest=which??homeOf(key);
 if(realmOf(dest)!==S.zone)return passage(realmOf(dest),key,dest);
 toast('Choose a location on the travel map')
}
function configureFoe(a,key,main){
 const d=bestiary[key],special=raids[key].base;
 a.rank=d[0];a.skillKey=main?key:null;
 a.hp=a.maxHp=foeStats[key].hp;
 if(a.shape||!main||!special)return;
 a.scale*=key==='drake'?1.92:key==='fang'?1.33:key==='wisp'?.79:1.18;
 a.root.scale.setScalar(a.scale);a.r=min(.66,a.r*1.24);
 const tint=d[2];
 if(a.rank>=30){a.scale*=1+a.rank*.0017;a.root.scale.setScalar(a.scale)}
 const trim=part(a.body,'regalia:'+key,f=>{
  if(a.rat){
   for(let k of [-1,1]){
    for(let j=0;j<5;j++)f.stick([.12*k,.45,-.09*j],[.34*k,.8-.074*j,-.14*j],.086,tint,5,.07,5);
    if(key==='drake')for(let j=0;j<6;j++)f.stick([k*.14,.46,.04],[k*(.86-.04*j),1.1-j*.08,-.144*j],.078,j===0?tint:0x892a32,j===0?5:3,.11,5)
   }
  }else if(a.slime){
   for(let j=0;j<8;j++){
    let u=j*tau/8;f.stick([.24*cos(u),.42,.24*sin(u)],[.43*cos(u),.96+.29*sin(j*4),.43*sin(u)],.102,tint,5,.02,5)
   }
  }else{
   for(let k of [-1,1]){
    f.ball(.29*k,.46,0,.18,.146,.185,iron,1);
    f.stick([.29*k,.51,0],[.45*k,.82,-.09],.084,tint,5,.06);
    if(key==='thorn'||key==='reaper')f.stick([.086*k,.66,-.04],[.31*k,1.22,-.061],.061,tint,5,.09)
   }
   f.ball(0,.37,.174,.074,.103,.039,tint,5)
  }
 });
 a.bodyMeshes.push(trim);
 if(key==='reaper'){
  a.blade.visible=false;
  const scythe=part(a.arms[0][2],'deathSickle',f=>{
   f.stick([0,-.52,0],[0,1.28,0],.039,0x381d24,7);
   for(let i=0;i<10;i++){
    const edge=t=>[.088*t,1.22-.0047*t*t,0];
    f.stick(edge(i),edge(i+1),.12-i*.011,steel,1,.84,6);
    f.stick([.088*i,1.11-.0037*i*i,.035],[.088*(i+1),1.11-.0037*(i+1)**2,.035],.018,tint,5)
   }
   f.ball(0,1.19,0,.099,.168,.105,tint,5)
  });
  a.bodyMeshes.push(scythe)
 }
}
