// Physical weapons share the character rig, training, equipment power and hit rules.
const arrows=[];
function arrowForm(f){
 f.stick([0,0,-.73],[0,0,.18],.021,0xffd68a,5);
 f.stick([0,0,.15],[0,0,.36],.064,0xfff4c6,5,.02,4);
 for(let k of [-1,1])f.stick([0,0,-.54],[.068*k,0,-.75],.031,0xff9b4d,5,.5,4)
}
// A single mesh per finish. Broad facets use the same stepped inks as the bow.
// Reserve unshaded pixels for the glints, stone cores and engraved marks.
function weaponGrip(f,brass){
 f.stick([0,-.25,0],[0,.17,0],.047,0x462234,24);
 for(let j=0;j<7;j++)f.ring(0,-.219+.054*j,0,.048,.048,.012,0xae5933,24,8);
 for(let y of [-.238,.121])f.stick([0,y-.02,0],[0,y+.02,0],.063,brass,24)
}
function swordForm(f,w,metal,tier,plus){
 const brass=tier>=5?0xf5b453:0xc5894c,ink=0x2a1b32,gem=tier===10?0x6fe3ff:tier<0&&w===0?0xd9412e:metal;
 weaponGrip(f,brass);
 f.stick([0,-.255,0],[0,-.339,0],.083,brass,24,.47,6);
 for(const k of [-1,1])f.ball(.064*k,-.275,0,.023,.038,.037,gem,24);
 // Local Y follows the original attack trail. A recessed fuller separates
 // the dark and light flats, with a polished strip along each cutting edge.
 const broad=tier>=6?.019:0,hook=w===1,leaf=w===2||w===4;
 const profile=[[.18,.084,0],[.312,.108+broad,0],[.391,.083+broad,0],
  [.76,.076+broad,hook?.028:0],[1.047,(leaf?.107:hook?.109:.064)+broad,hook?.067:0],
  [1.172,w===3?.085:.058,hook?.097:0],[1.36,.001,hook?.179:0]];
 const strips=[[-1,0],[-.74,.036],[-.2,.052],[.2,.052],[.74,.036],[1,0]];
 const tones=[0xe3f5ff,tint(metal,1.08),tint(metal,.38),tint(metal,.73),tint(metal,1.4)];
 for(const k of [-1,1]){
  for(let j=1;j<profile.length;j++){
   const at=([y,r,z],i)=>new V(k*strips[i][1]*min(1,r/.067),y,z+r*strips[i][0]);
   for(let i=0;i<5;i++){
    const a=at(profile[j-1],i),b=at(profile[j-1],i+1),c=at(profile[j],i),d=at(profile[j],i+1);
    f.patch(1,1,(u,v)=>a.clone().lerp(b,u).lerp(c.clone().lerp(d,u),v),tones[i],24,k>0)
   }
  }
  const wing=tier>=5||w===4,span=wing?.314:.246;
  f.stick([0,.178,0],[0,.207,span*k],.066,ink,24,.56,8);
  f.stick([0,.203,0],[0,.241,span*k],.05,brass,24,.59,8);
  f.stick([0,.22,k*(span-.036)],[0,wing?.37:.291,k*(span+.024)],.047,brass,24,.09,6);
  if(wing)f.stick([0,.197,k*.104],[0,.389,k*.183],.05,metal,24,.08,5);
  if(tier>=8)f.stick([0,.202,k*.176],[0,.465,k*.272],.041,brass,24,.09,5);
  f.stick([0,.216,0],[.08*k,.216,0],.122,brass,24,.97,4);
  f.stick([.08*k,.216,0],[.094*k,.216,0],.088,ink,24,.97,4);
  f.ball(.099*k,.22,0,.028,.059,.051,gem,24);
  f.ball(.121*k,.239,-.008,.009,.016,.012,0xfff6c9,5);
  const runes=tier>=8?3:tier>=3||w>1?2:1;
  for(let j=0;j<runes;j++){
   const y=.377+j*.164,z=hook?j*.013:0,r=j?.028:.044;
   f.stick([k*.048,y,z],[k*.064,y,z],r,brass,24,.85,4);
   f.stick([k*.063,y-.059,z],[k*.063,y+.059,z],.011,j?tint(gem,1.42):0xffe391,5)
  }
  for(let j=0;j<plus;j++)f.ball(k*.052,.222,k*(.136+.044*j),.013,.019,.018,0xffe797,5)
 }
}
function staffForm(f,w,metal,tier,plus){
 const brass=tier>=5?0xf9bc59:0xd99951,ink=0x2e1b31,shaft=tier<3?0x87402a:0x48304a;
 const stone=tier===10?0x63dbff:tier<0&&!w?0xff602b:metal;
 const collar=(y,r,h,c)=>f.stick([0,y-h/2,0],[0,y+h/2,0],r,c,24,1,10);
 f.stick([0,-.882,0],[0,.487,0],.041,shaft,24,1.26);
 for(const k of [-1,1])f.stick([0,-.826,.036*k],[0,.42,.046*k],.013,tier<0?0xd88649:metal,24);
 weaponGrip(f,brass);
 for(const y of [-.801,-.45,.267,.42]){
  collar(y,.064,.088,ink);collar(y,.069,.039,brass)
 }
 for(let j=0;j<plus;j++)collar(-.529-j*.065,.057,.024,metal);
 f.stick([0,-.835,0],[0,-.976,0],.078,metal,24,.045,6);
 f.stick([0,.337,0],[0,.492,0],.071,ink,24,1.75,8);
 collar(.475,.137,.056,ink);collar(.506,.132,.024,brass);
 // A six-sided stone has a white edge on one facet and a deeper shade
 // below the widest point. The setting leaves open space around the cut.
 const r=tier>=6?.133:.105,mid=.721,peak=w===2?1.109:.94;
 f.stick([0,.513,0],[0,mid,0],.012,tint(stone,.67),24,r/.012,6);
 f.stick([0,mid,0],[0,peak,0],r,stone,24,.024,6);
 for(const k of [-1,1]){
  f.stick([0,.591,k*r*.415],[0,mid,k*r],.014,tint(stone,1.24),5,1.1);
  f.stick([0,mid,k*r],[0,peak-.027,k*.014],.019,0xfff4c4,5,.19);
  f.ball(-.026,mid+.012,k*r,.021,.037,.018,0xfffcdc,5)
 }
 if(w===1){
  // Curled crook with an open throat.
  const arc=Array.from({length:14},(_,i)=>{
   const a=-PI/2+i*.373,d=.299-i*.006;
   return [cos(a)*d,mid+sin(a)*d,0]
  });
  f.curve(arc,.045,brass,24,22,7);
  f.ball(...arc.at(-1),.061,.064,.055,metal,24)
 }
 for(const k of [-1,1]){
  if(w!==1){
   const wide=w===4||tier>=8,span=wide?.273:.212;
   const path=[[0,.448,0],[k*.132,.527,0],[k*span,.681,0],
    [k*(wide?.253:.18),w===2?.936:.824,0],[k*(w===4?.119:.147),w===4?1.02:w===2?1.017:.874,0]];
   for(let i=1;i<path.length;i++)f.stick(path[i-1],path[i],.066-i*.007,i===3?metal:brass,24,i===4?.06:.94,7);
   f.ball(k*span,.681,0,.059,.072,.056,ink,24);
   f.ball(k*span,.681,.039,.035,.046,.029,stone,5);
   if(w===3||tier>=8){
    f.stick([k*span,.68,0],[k*.38,.748,0],.051,metal,24,.035,5);
    f.stick([k*.122,.518,0],[k*.305,.453,0],.054,brass,24,.04,5)
   }
  }
  if(tier>=4)f.stick([0,.287,0],[k*.154,.424,0],.054,metal,24,.08,5);
  f.ball(0,.408,k*.111,.07,.08,.032,ink,24);
  f.ball(0,.412,k*.143,.039,.052,.024,stone,5)
 }
}
function armHero(l,attach,h=hero){
 const p=l.primary,w=l.weapon,tier=l.weaponTier??-1,plus=l.weaponPlus||0;
 const finish=w+(l.metal.weapon||'')+(p===2?'':':'+tier+':'+plus);
 const c=l.metal.weapon?parseInt(l.metal.weapon,16):[p===1?0x96b3cf:0xdbe3ee,0xff9e46,0xffeb9a,0x7deaff,0xb893ff][w];
 if(h.kind!==p){
  h.incant=null;h.strike=h.wantFire=h.wantBolt=h.wantSpirit=0;h.combo=0;h.swing=null;
  if(h.trail){h.trail.visible=false;h.pathTrail.length=0}
 }
 h.kind=p;h.finish=finish;
 if(h.isTrainer){
  h.launch=0;
  if(h.trail){h.trail.visible=false;h.pathTrail.length=0}
  updateHands(h);return
 }
 const hand=h.arms[0][2],left=h.arms[1][2];
 if(p===0){
  attach(h.brand,'staff'+finish,f=>staffForm(f,w,c,tier,plus))
 }else if(p===1){
  attach(hand,'edge'+finish,f=>swordForm(f,w,c,tier,plus));
  h.blade=h.options.get('edge'+finish);
  attach(left,'heroGuard',f=>buckler(f,false))
 }else if(p===2){
  // Laminated recurve. Each limb tapers toward a brass nock, with a
  // darker spine, a dyed belly and pale horn tips on the same pixel grid.
  attach(left,'bow'+finish,f=>{
   const timber=w?c:0xad6236;
   for(const k of [-1,1]){
    const path=[[.085,0,.052],[.24,.043,.057],[.37,.044,.047],[.53,-.011,.039],
     [.69,-.147,.034],[.81,-.247,.029],[.89,-.269,.025],[.947,-.231,.017]];
    for(let j=1;j<path.length;j++){
     const [a,z,r]=path[j-1],[b,v,q]=path[j];
     f.stick([0,k*a,z],[0,k*b,v],r,0x482536,24,q/r,8);
     f.stick([0,k*a,z+r*.43],[0,k*b,v+q*.43],r*.88,j===7?0xf3ce81:timber,24,q/r,8);
     if(j<6)for(const side of [-1,1])f.stick([side*r*.92,k*a,z],[side*q*.92,k*b,v],.009,0xeeb970,24);
     if(j===1||j===3||j===6){
      const t=.030/(b-a);
      f.stick([0,k*a,z],[0,k*(a+.030),lerp(z,v,t)],r*1.28,oldGold,1);
      f.ball(0,k*a,z+r,.028,.036,.025,0xffd585,24)
     }
    }
    f.stick([0,.016*k,0],[0,.122*k,0],.037,0x543037,24);
    for(let i=0;i<3;i++)f.ring(0,k*(.027+i*.034),0,.038,.038,.009,0xad794f,24,8);
    f.ball(0,k*.904,-.261,.035,.033,.033,oldGold,1)
   }
   f.ball(0,0,0,.045,.045,.047,0xc48e56,24)
  });
  // A leather sling spans the gap between the grip and the shoulder
  // fastenings when the cape lifts away from the body during a stride.
  attach(h.cape,'bowSling',f=>{
   for(let k of [-1,1]){
    f.stick([k*.17,-.06,-.136],[.054,-.557,-.416],.028,0x603222,24);
    f.stick([k*.17,-.065,-.164],[.054,-.557,-.44],.009,0xb98453,24)
   }
   f.ball(.064,-.56,-.433,.098,.092,.066,0x553026,24);
   f.ball(.065,-.56,-.495,.046,.05,.02,oldGold,1)
  });
  attach(h.body,'sheaf',f=>{
   f.stick([.04,-.09,-.22],[-.3,.54,-.24],.122,hide,3);
   for(let i=-1;i<=1;i++){
    f.stick([-.26,.49,-.23],[-.44+i*.1,.82+i*.047,-.23],.018,gold,1);
    const x=-.44+i*.1,y=.82+i*.047;
    for(let k of [-1,1])f.stick([x+k*.041,y+.052,-.23],[x+.021,y-.067,-.23],.022,k<0?0xffb856:0xb74e24,24,.2,5);
    f.ball(x,y+.038,-.23,.016,.032,.016,0xf6dda4,24)
   }
  });
  if(!h.string){
   h.string=[-1,1].map(k=>part(left,'bowCord',f=>f.stick([0,0,0],[0,1,0],.016,0xdac197,24)));
   h.nock=part(left,'flight',arrowForm);
   h.bodyMeshes.push(...h.string,h.nock)
  }
 }
 updateHands(h)
}
function bowInUse(){
 return !!(activeSite&&raids[S.task]&&focus&&!focus.dead&&S.mode==='running'&&!S.rebirth&&!voyage)
}
function updateHands(h=hero){
 if(h.isTrainer){
  h.brand.visible=h.armed=h.bowDrawn=false;
  if(h.string)for(const mesh of [...h.string,h.nock])mesh.visible=false;
  if(h.magic)h.handGlow.visible=h.magic.visible=false;
  return
 }
 const p=h.kind,busy=h.remote?h.working:!!activeSite&&!raids[S.task];
 h.brand.visible=!p&&!(busy&&['fish','food'].includes(siteKey(h.remote?h.job:S.task)));
 if(!h.remote)h.handGlow.visible=h.magic.visible=!p&&!busy;
 const active=p===1?'edge'+h.finish:p===2?'bow'+h.finish:'';
 for(const [tag,m] of h.options||[])if(/^(bow[0-9]|edge|heroGuard)/.test(tag))
  m.visible=(!busy||p===2)&&(tag===active||p===1&&tag==='heroGuard');
 const draw=h.bowDrawn=p===2&&(h.remote?h.fighting:bowInUse());
 if(p===2){
  const bow=h.options.get(active);
  h.options.get('bowSling').visible=!draw;
  if(draw){
   h.arms[1][2].add(bow);
   bow.position.set(0,0,0);bow.rotation.set(0,0,0)
  }else{
   // Follow the mantle's rigid swing, clear of the animated folds.
   h.cape.add(bow);
   bow.position.set(.066,-.56,-.438);bow.rotation.set(0,PI/2,-.79,'ZXY')
  }
  // The same two halves of the string move with the grip in either pose.
  for(let j=0;j<2;j++){
   const cord=h.string[j];
   bow.add(cord);cord.position.set(0,j?.904:-.904,-.261);
   cord.scale.y=.904;cord.rotation.set(0,0,j?PI:0)
  }
 }
 if(h.string){for(const m of h.string)m.visible=p===2;h.nock.visible=false}
 h.armed=p===2?draw:!!p&&!busy;
 if(!h.armed&&h.trail)h.trail.visible=false
}
function physicalPose(a,i,arm,shoulder,m,ph,u,swing,curl){
 const wrist=arm[2],k=i?1:-1;
 if(a.kind===1){
  const side=a.combo===2?-1:1,sweep=side*clamp((u-.44)*5.2,-1.46,1.46),low=a.aimAt?.rat||a.aimAt?.slime;
  const pos=i?new V(.38,.33+.05*sin(ph)*m,.42):new V(-.435,.19+.075*sin(ph)*m,.27);
  if(!i)pos.lerp(new V(-.21+.42*sin(sweep),.45+.29*cos(PI*u)-(low?.29:0),.48*cos(.78*sweep)),swing);
  jointPose(arm,shoulder,pos,new V(k*.52,-1,-.35),.344,.321);
  wrist.rotation.set(0,i?.31:0,0);
  if(!i){
   a.blade.rotation.order='YXZ';
   a.blade.rotation.set(lerp(.82,.99+u*1.11+(low?.55:0),swing),lerp(-.82,sweep,swing),-.14);
   if(!activeSite&&!a.strike)a.blade.rotation.set(.65,-1.48,0);
   a.body.rotation.y+=side*.33*swing*sin((u-.42)*4);
   
  }
 }else{
  const draw=u<.6?u/.6:max(0,1-(u-.6)*9),lift=min(1,u*5,(1-u)*4);
  const pos=i?new V(.47,.27+.07*m*sin(ph),.25):new V(-.41,.18+.06*m*cos(ph),.14);
  pos.lerp(i?new V(.11,.497,.628):new V(.08-.3*draw,.49+.088*draw,.366-.477*draw),lift);
  jointPose(arm,shoulder,pos,new V(k,-.43,-.4),.344,.321);
  wrist.rotation.set(0,0,i?-.36*(1-lift):0);
  if(i){
   const end=new V(-.25*draw,.057*draw,-.26-.41*draw);
   for(let j=0;j<2;j++){
    const cord=a.string[j];cord.position.set(0,j?.904:-.904,-.261);
    const dir=end.clone().sub(cord.position);cord.scale.y=dir.length();cord.quaternion.setFromUnitVectors(up,dir.normalize())
   }
   a.nock.visible=u>.065&&u<.61;a.nock.position.copy(end);a.nock.position.z+=.73;a.nock.rotation.y=.31*draw;
   a.body.rotation.y=-.22*lift;a.head.rotation.y=.21*lift
  }
 }
}
function fireArrow(e){
 const g=part(level,'flight',arrowForm);g.layers.set(3);
 const dir=angle(hero,e),x=hero.x,z=hero.z;
 g.position.set(x,1.48,z);g.rotation.y=dir;
 arrows.push({x,z,g,e,age:0,range:dist(hero,e),dir});
 hero.casts.arrows=(hero.casts.arrows||0)+1
}
function advanceArrows(dt){
 for(let i=arrows.length-1;i>=0;i--){
  const b=arrows[i],e=b.e,v=dt*13;
  b.age+=dt;b.x+=sin(b.dir)*v;b.z+=cos(b.dir)*v;
  const d=dist(b,e),q=clamp(d/max(.1,b.range),0,1),y=lerp(e.rat||e.slime?.5:1.18,1.49,q)+.37*sin(PI*q);
  b.g.position.set(b.x,y,b.z);b.g.rotation.set(.22*cos(PI*q),b.dir,0,'YXZ');
  if(d>e.r+.18&&b.age<.7&&!e.dead)continue;
  b.g.removeFromParent();arrows.splice(i,1)
 }
}
