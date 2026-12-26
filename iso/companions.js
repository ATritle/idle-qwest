// Companion rigs share the dungeon's Form cache and pixel/depth pass.
// They live outside the encounter arrays and never award extra combat rolls.
const elements=[0xff6925,0x56caff,0x8bdb50,0xffdb32];
function buddyModel(parent,k){
 const mount=group(parent),body=group(mount),neck=group(body,0,k===1?.37:k===0?.476:k===3?.334:.415,k===3?.258:.164);
 const p={mount,body,neck,k,feet:[],ears:[]};
 const fire=k===0,water=k===1,grass=k===2,volt=k===3;
 const main=[0xef6a1c,0x209fea,0x95da63,0xffb718][k];
 const soft=[0xffdda0,0xaee9ff,0xe3faaf,0xffe064][k];
 const dark=[0x773119,0x1756ae,0x307032,0x472536][k];
 const ink=0x201623,white=0xfff6d1;
 function limb(at,name,fn,x=0,y=0,z=0){
  const m=part(at,'buddy'+k+name,fn,x,y,z);
  m.material=strongInk;m.layers.set(1);return m
 }
 limb(body,'belly',f=>{
  f.ball(0,0,0,fire?.229:.256,fire?.325:.262,fire?.255:.35,main,24);
  if(fire)for(let j=0;j<4;j++){
   f.stick([0,.24-j*.075,-.15],[0,.29-j*.075,-.31],.082,0x442533,24,.04)
  }
  f.ball(0,-.056,.123,fire?.176:.205,fire?.268:.211,fire?.155:.258,soft,24);
  if(water){
   f.ball(0,.278,-.236,.321,.354,.344,0x1758ae,24);
   f.ball(0,.317,-.241,.317,.335,.345,0x49bbff,24);
   f.ball(-.125,.603,-.271,.1,.046,.097,0xc2f6ff,5);
   f.ball(.071,.641,-.271,.044,.042,.04,white,5)
  }
  if(grass||water){
   for(let j=0;j<9;j++){
    const a=tau*j/9;
    f.ball(.255*sin(a),.178,.1+.21*cos(a),.103,.106,.157,water?0xcff9ff:j%2?0x429036:0x63b72f,24,.43,a,0)
   }
   if(grass){
    for(let j=0;j<5;j++)f.ball(.072*cos(j*tau/5),.120+.072*sin(j*tau/5),.458,.055,.059,.043,0xffb69d,24);
    f.ball(0,.120,.504,.046,.048,.028,0xffcc43,5)
   }
  }
  if(volt)for(let d of [-1,1]){
   f.stick([d*.20,.127,.22],[0,-.098,.365],.076,white,24,.15);
   f.stick([d*.24,.061,-.125],[d*.275,-.048,.05],.06,dark,24,.04)
  }
 });
 const eyes=group(neck);
 p.eyes=eyes;
 limb(neck,'head',f=>{
  f.ball(0,0,0,.366,water?.21:.3,.308,main,24);
  f.ball(0,-.097,.112,.327,.168,.264,fire?0xffac49:soft,24);
  if(water||grass)for(const s of [-1,1]){
   for(let j=0;j<3;j++)f.stick([s*.242,-.105,.091],[s*(.51-.042*j),.05-.115*j,.02],.097,water?0xd1f7f9:soft,24,.025)
  }
  for(const s of [-1,1]){
   if(water)f.ball(.196*s,.142,.07,.18,.204,.18,main,24);
   if(grass)f.stick([.18*s,-.11,0],[.438*s,-.056,-.019],.137,soft,24,.03);
   if(fire)f.stick([.18*s,.09,-.133],[.243*s,.22,-.316],.093,0x512637,24,.03);
   f.ball(.214*s,-.091,.303,.05,.019,.038,fire?0xff963e:water?0x4daced:grass?0x74bf53:0xff8b14,24)
  }
  if(volt||grass)f.ball(0,-.08,.371,.039,.024,.015,ink,24);
  if(!volt){
   const w=grass?.068:water?.191:.183;
   f.ball(0,-.147,.371,w,.064,.018,0x3c162b,24);
   f.ball(.012,-.169,.39,w*.62,.031,.011,0xfc6962,24);
   if(!grass)for(const s of [-1,1]){
    f.stick([.12*s,-.123,.382],[.235*s,-.071,.322],.025,ink,24,.36);
    if(fire)f.stick([.138*s,-.092,.391],[.131*s,-.141,.39],.019,white,5,.04)
   }
  }else f.curve([[-.08,-.128,.367],[0,-.15,.365],[.08,-.117,.367]],.014,ink,24);
  if(fire){
   for(let j=0;j<4;j++){
    f.ball(0,.23-j*.03,.088-j*.113,.123,.105,.117,0x472b31,24);
    f.stick([0,.257-j*.026,.111-j*.11],[0,.421-j*.035,-.078-j*.122],.091,ink,24,.03)
   }
  }
  if(volt||grass){
   const c=volt?white:0x367d32;
   if(volt){
    f.stick([-.07,.24,.136],[.146,.568,.027],.078,dark,24,.014);
    f.stick([-.07,.24,.164],[.127,.536,.064],.055,0xffe546,5,.018)
   }
   f.stick([-.035,.269,.108],[.074,.187,.254],.069,c,24,.8);
   f.stick([.074,.195,.253],[-.029,.063,.318],.068,c,24,.08)
  }
 });
 limb(eyes,'eyes',f=>{
  for(const s of [-1,1]){
   const y=water?.17:.031,x=s*(water?.194:.163),z=water?.205:.277,w=water?.158:grass?.11:.094;
   const slope=volt?.44*s:0;
   const h=water?.19:volt?.076:.13;
   const iris=water?0xfbc335:grass?0xa13846:volt?0xf5731d:0xbd4518;
   f.ball(x,y,z,w,h,.058,ink,24,0,0,slope);
   f.ball(x,y,z+.025,w*.86,h*.86,.049,water?0xffe376:white,5,0,0,slope);
   f.ball(x-.012*s,y,z+.052,w*.59,h*.775,.036,iris,24);
   f.ball(x-.014*s,y+.008,z+.078,w*.42,h*.646,.023,ink,24);
   f.ball(x-.031,y+h*.32,z+.098,.03,.03,.016,0xffffff,5);
   if(volt)f.stick([.045*s,.041,.36],[.29*s,.137,.30],.033,ink,24,.58)
  }
 });
 if(grass||volt)for(const s of [-1,1]){
  const ear=limb(neck,'ear'+s,f=>{
   f.loft([[-.06,.153,.12],[.11,.141,.091],[.247,.093,.064],[.427,.012,.009]],volt?dark:0x226b35,24,10);
   f.loft([[-.02,.142,.056,0,.063],[.123,.105,.041,0,.05],[.341,.018,.014,0,.039]],main,24,9);
   f.ball(0,.103,.094,.061,.128,.018,volt?0x683729:0xffd28a,24);
  },s*.236,.121,-.044);ear.rotation.z=-s*(volt?.83:.42);p.ears.push(ear)
 }
 const tail=group(body,0,-.051,-.209);p.tail=tail;
 if(!water)limb(tail,'tail',f=>{
  if(fire){
   f.curve([[0,0,0],[0,-.084,-.273],[.044,.028,-.522],[.052,.344,-.63]],.082,main,24);
   for(let j=1;j<5;j++)f.stick([.038,-.06,-j*.113],[.038,.07,-j*.113-.076],.056,0x362138,24,.04);
   f.ball(.055,.405,-.63,.111,.15,.113,0xf55110,5);
   f.stick([.048,.414,-.61],[.103,.793,-.69],.097,0xffb81f,5,.01);
   f.ball(.062,.426,-.582,.072,.11,.085,0xffe55c,5)
  }else if(grass){
   f.curve([[0,0,0],[0,.05,-.28],[.025,.369,-.551],[.046,.557,-.439],[.035,.411,-.337]],.086,0x529638,24);
   f.ball(.04,.407,-.331,.065,.088,.042,0xacf855,24);
   for(const s of [-1,1])f.ball(s*.092,.206,-.479,.071,.191,.063,main,24,-.63,0,-s*.74)
  }else{
   const v=[[0,0,0],[0,.06,-.379],[0,.236,-.28],[0,.343,-.617],[0,.486,-.446],[0,.70,-.752]];
   for(let j=1;j<v.length;j++){
    f.stick(v[j-1],v[j],.074,dark,24,j===5?.07:1,5);
    for(const s of [-1,1])f.stick([s*.045,...v[j-1].slice(1)],[s*.045,...v[j].slice(1)],.052,0xffd032,5,j===5?.03:1,4)
   }
  }
 });
 for(let j=0;j<4;j++){
  const s=j%2?1:-1,front=j<2,paw=volt?ink:soft;
  if(water){
   // Anchor webbed feet to the floor. The hip can then sink between
   // the knees while both hind legs are folded, ready to push off.
   const upper=front?.17:.31,lower=front?.19:.295;
   const thigh=limb(mount,'thigh'+j,f=>{
    f.ball(0,-upper*.5,0,front?.066:.123,upper*.68,front?.065:.127,front?main:0x2979db,24);
    f.ball(0,-upper,0,front?.059:.083,.071,front?.063:.09,main,24)
   });
   const shin=limb(mount,'shin'+j,f=>{
    f.stick([0,0,0],[0,-lower,0],front?.057:.072,front?soft:main,24,.69)
   });
   const foot=limb(mount,'web'+j,f=>{
    f.ball(0,0,.057,.086,.046,.103,soft,24);
    for(let v=-1;v<=1;v++){
     const z=(front?.193:.238)-abs(v)*.037;
     f.stick([v*.035,0,.049],[v*.089,0,z],.033,soft,24,.52);
     f.ball(v*.089,0,z,.031,.028,.036,0xd4fbff,24)
    }
   });
   p.feet.push({parts:[thigh,shin,foot],s,front,upper,lower,
    hip:new V(),toe:new V(),pole:new V(s*(front?.55:1),.31,front?-1:1)});
   continue
  }
  const leg=limb(body,'limb'+j,f=>{
   if(fire&&front){
    f.stick([0,0,0],[s*.16,-.106,.119],.069,main,24,.72);
    f.ball(s*.16,-.11,.125,.069,.059,.075,main,24);
    for(let j=-1;j<=1;j++)f.stick([s*.16+j*.039,-.11,.153],[s*.17+j*.048,-.145,.227],.024,white,24,.11);
    return
   }
   if(fire)f.ball(0,-.101,.033,.134,.16,.151,main,24);
   f.stick([0,0,0],[s*.041,-.261,.041],.088,main,24,.76);
   f.ball(.043*s,-.271,.076,.089,.068,.127,paw,24);
   for(let v=-1;v<=1;v++)f.ball(.042*s+v*.05,-.284,.16-abs(v)*.023,.032,.041,.047,paw,24)
  },s*(front?.164:.18),fire&&front?.158:-.005,fire?(front?.071:-.025):front?.191:-.176);
  p.feet.push(leg)
 }
 return p
}
function syncBuddy(a,l){
 if(a.buddy&&(l.classic||l.buddy!==a.buddy.k)){
  dispose(a.buddy.mount);a.buddy=null
 }
 if(l.classic||a.buddy)return;
 const p=a.buddy=buddyModel(level,l.buddy);
 p.mount.scale.setScalar(.81);
 p.shadow=contact(p.mount,0,0,1.39,1.06);
 Object.assign(p,{r:.204,phase:0,face:.48,goal:{x:0,z:0},step:0})
}
// Choose a fixed landing before pushing off. Only flight advances x/z.
function frogHop(a,p,q,t){
 const windup=.095,settle=.125;
 let h=p.hop;
 if(h&&t>=h.land+settle){
  p.x=h.to.x;p.z=h.to.z;p.hop=h=null
 }
 if(!h&&dist(p,q)>.32&&t>=(p.retry||0)){
  const open=b=>free(b.x,b.z,p.r)&&clear(p,b,p.r);
  // Lead a walking trainer a little on straight runs. Stop leading at
  // corners and use the same walkable tiles as the rest of the team.
  let goal=q;
  if(!a.remote&&!p.foe&&a.speed>1){
   const ahead={x:q.x+a.dx*.24,z:q.z+a.dz*.24};
   if(open(ahead)&&clear(q,ahead,p.r))goal=ahead
  }
  if(!open(goal)){
   const route=path(p,q);
   goal=route.reverse().find(b=>dist(p,b)<=3.15&&open(b));
   if(!goal){p.retry=t+.2;return 0}
  }
  const d=dist(p,goal),reach=min(3.15,d);
  if(d<.08)return 0;
  const to={x:lerp(p.x,goal.x,reach/d),z:lerp(p.z,goal.z,reach/d)};
  if(!open(to)){p.retry=t+.1;return 0}
  const flight=.173+.096*sqrt(reach),lift=t+windup;
  h=p.hop={x:p.x,z:p.z,to,lift,flight,land:lift+flight,
   height:(.165+.205*reach)*(S.reduced?.64:1)};
  p.step=angle(p,to)
 }
 if(!h)return 0;
 const u=clamp((t-h.lift)/h.flight,0,1);
 p.x=lerp(h.x,h.to.x,u);p.z=lerp(h.z,h.to.z,u);
 h.u=u;
 h.squat=t<h.lift?sin(PI*.5*(1+(t-h.lift)/windup)):
  t>h.land?sin(PI*(t-h.land)/settle):max(0,1-u*9);
 return 1
}
function frogPose(p,breath,attack){
 const h=p.hop,u=h?.u||0,arc=4*u*(1-u),fold=h?.squat||0;
 const rise=(h?.height||0)*arc;
 const stretch=sin(PI*min(1,u*1.28)),reach=sin(PI*u*u);
 const tilt=-.29*sin(tau*u)*arc;
 const body=p.body;
 body.position.set(0,.344+.013*breath-.094*fold+rise+.20*attack,.08*attack-.036*fold);
 body.rotation.set(tilt-.075*fold-.15*attack,0,0);
 p.neck.rotation.x-=tilt*.57;
 if(p.shadow)p.shadow.scale.set(1.39-.42*arc,1.06-.31*arc,1);
 for(const {parts,s,front,upper,lower,hip,toe,pole} of p.feet){
  hip.set(s*(front?.153:.17),front?.023:0,front?.18:-.168);
  hip.applyQuaternion(body.quaternion).add(body.position);
  if(front){
   toe.set(s*(.202+.053*arc),.05+rise+.192*stretch+.31*attack,.285+.207*reach+.217*attack)
  }else{
   toe.set(s*(.244+.055*stretch),.05+max(0,rise-.15*stretch)+.087*attack,-.245-.435*stretch)
  }
  jointPose(parts,hip,toe,pole,upper,lower);
  parts[2].rotation.set(front?-.22*reach-.5*attack:0,s*(front?.26:.26+2.32*stretch),0)
 }
}
function buddyPose(p,t,pace,attack){
 const hop=abs(sin(p.phase)),cycle=sin(p.phase);
 const breath=sin(t*3.6+p.k);
 p.neck.rotation.x=-.27+.052*sin(t*2.9)+.31*attack;
 p.neck.rotation.y=.13*sin(t*2.1)*(1-pace);
 p.eyes.scale.y=t%4.31<.105?.09:1;
 if(p.k===1)return frogPose(p,breath,attack);
 const leap=[.13,.20,.09,.29][p.k],lunge=[.31,.08,.12,.46][p.k];
 p.body.position.set(0,.344+.017*breath+pace*hop*.122+attack*leap,attack*lunge);
 p.body.rotation.set(.08*pace-.09*breath-.15*attack,0,cycle*.076*pace);
 p.tail.rotation.y=.84+.37*sin(t*4.5+p.phase*.21);
 p.tail.rotation.x=.18*sin(t*4.3)+attack*.4;
 p.ears.forEach((ear,j)=>ear.rotation.x=.2*sin(t*3.4+j)+.48*attack);
 p.feet.forEach((leg,j)=>leg.rotation.x=cycle*(j===0||j===3?1:-1)*.82*pace+(j<2?-1:1)*attack*.97)
}
function buddyTarget(a,p,foe){
 const goal=p.goal;
 // Prefer a clear spot beside the trainer, then try the opposite side
 // and the space behind. Only recompute on movement or a new encounter.
 if(p.origin&&dist(p.origin,a)<.48&&p.foe===foe)return goal;
 p.foe=foe;p.origin={x:a.x,z:a.z};
 const forward=foe?angle(a,foe):a.face;
 const side=sin(forward-PI/4)>0?-1:1;
 let best=-Infinity;
 for(let j=0;j<12;j++){
  const d=PI*.75+j*PI/6,dx=sin(d),dz=cos(d),radius=foe?1.61:1.25;
  const q={x:a.x+radius*dx,z:a.z+radius*dz};
  if(!free(q.x,q.z,p.r)||!clear(a,q,p.r)||foe&&dist(foe,q)<1.16)continue;
  if(a.remote&&dist(q,hero)<1.03)continue;
  const lateral=(dx-dz)*.707;
  const score=abs(lateral)*1.8+side*lateral*.35+(foe?1.6:-.39)*cos(d-forward)
   -(foe&&abs((q.x-foe.x)-(q.z-foe.z))<1.15?3:0)
   -(p.x==null?0:min(1,dist(p,q))*.23);
  if(score>best){best=score;Object.assign(goal,q)}
 }
 if(best===-Infinity){goal.x=a.x;goal.z=a.z}
 return goal
}
function paintBuddy(a,dt,site=null){
 const p=a.buddy;if(!p)return;
 p.mount.visible=a.g.visible&&(a.remote||!S.rebirth&&rising<.65);
 if(!p.mount.visible&&(S.rebirth||rising>0))return;
 const foe=a.remote?(a.fighting?site:null):focus&&!focus.dead?focus:null;
 const q=buddyTarget(a,p,foe);
 if(p.x==null){p.x=q.x;p.z=q.z}
 const d=dist(p,q),step=min(d,min(dt,.1)*min(7.9,d*6.5));
 let pace=0;
 if(p.k===1)pace=frogHop(a,p,q,drawTime);
 else if(d>.026){
  const dir=clear(p,q,p.r)?angle(p,q):head(p,q);
  const x=p.x+step*sin(dir),z=p.z+step*cos(dir);
  if(free(x,z,p.r)&&clear(p,{x,z},p.r)){
   p.x=x;p.z=z;pace=min(1,d*2.9);p.phase+=step*4.1;p.step=dir
  }
 }
 const t=drawTime;
 let facing=p.hop?p.step:foe?angle(p,foe):pace>.24?p.step:site?angle(p,site):a.face;
 if(!foe&&pace<=.24&&!site)facing=PI*.25+(p.x-p.z>a.x-a.z?-.54:.54);
 p.face+=wrap(facing-p.face)*(1-Math.exp(-dt*13));
 const attack=a.remote?(foe?sin(PI*a.strike):0):p.cast?sin(PI*clamp((t-p.cast.time)/p.cast.length,0,1)):0;
 p.mount.position.set(p.x,tiles.get(id(p.x,p.z))?.h||0,p.z);p.mount.rotation.y=p.face;
 buddyPose(p,t,pace,attack);
 if(a.remote&&foe&&p.lastStrike<a.strike)castBuddy(a,foe,.64);
 p.lastStrike=a.strike
}
function castBuddy(a,e,length){
 const p=a.buddy;if(!p)return;
 p.cast={time:sim,length,x:e.x,z:e.z,y:e.rat||e.slime?.44:e.boss?1.29:.97};
 if(!a.remote){a.casts.buddy=(a.casts.buddy||0)+1;sfx(['flare','cast','leaf','bolt'][p.k],.55)}
}
function teamParticles(point){
 for(const a of [hero,...visitors.values()]){
  const p=a.buddy;if(!p?.mount.visible||p.x==null)continue;
  const s=p.cast,t=drawTime;
  if(!p.k){
   const f=p.tail.localToWorld(new V(.055,.51,-.63));
   for(let j=0;j<6;j++){
    const v=(t*2+j*.166)%1;
    point(f.x+.06*sin(j*3+t*6),f.y+.26*v,f.z+.05*cos(5*j),1,.83-v*.56,.04,1+floor((1-v)*3))
   }
  }
  if(!a.remote&&!S.reduced){
   if(p.k===1&&focus&&S.idlemon[1].ward){
    for(const unit of [a,p])for(let j=0;j<46;j++){
     const yaw=t*.54+tau*j/46,r=unit===a?1.23:.64;
     point(unit.x+.707*r*cos(yaw),r*(1+sin(yaw)),unit.z-.707*r*cos(yaw),.39,.81,1,j%9?-1:-3)
    }
   }
   if(p.effect){
    const e=p.effect,v=(t-e.time)/.74,tint=color(elements[p.k]);
    if(v>=0&&v<1)for(let j=0;j<18;j++){
     const angle=j*tau/18+v*2,r=.28+v*.57;
     const x=e.x+cos(angle)*r,y=.39+v*1.55+.19*sin(6*j),z=e.z+sin(angle)*r;
     point(x,y,z,...tint,v<.5?-4:-2);
     if(p.k===2&&j%4===0){
      point(x-.043,y,z+.043,.82,1,.6,-2);point(x+.043,y,z-.043,.82,1,.6,-2);
      point(x,y+.083,z,.82,1,.6,-2);point(x,y-.083,z,.82,1,.6,-2)
     }
    }
   }
  }
  if(!s)continue;
  const u=(t-s.time)/s.length;if(u<0||u>1.7)continue;
  const x=p.x+.26*sin(p.face),z=p.z+.26*cos(p.face),dx=s.x-x,dz=s.z-z;
  const base=color(elements[p.k]),progress=clamp((u-.16)/.84,0,1);
  const put=(v,offset,h,c,w)=>point(x+v*dx+offset,lerp(.67,s.y,v)+h,z+v*dz-offset,...c,-w);
  if(u<.83&&!S.reduced){
   // A short elemental command sigil on the actual wrist joint.
   const hand=a.arms[0][2].getWorldPosition(axisV);
   const r=.07+.106*sin(PI*u);
   for(let j=0;j<12;j++){
    const yaw=j*tau/12+t*6;
    point(hand.x+r*cos(yaw),hand.y+.1+r*sin(yaw),hand.z-r*cos(yaw),...base,j%3?-2:-4)
   }
  }
  if(u<.13)continue;
  if(S.reduced){
   if(u<1.02)put(progress,0,.33*sin(PI*progress),base,7);
   continue
  }
  if(u<1.02){
   if(p.k===3){
    let old=0;
    for(let j=1;j<=9;j++){
     const wobble=j===9?0:.167*sin(j*5+floor(t*26)*7);
     const n=min(1,progress*2.2);
     for(let r=0;r<6;r++){
      const v=r/6;
      put((j-1+v)*n/9,lerp(old,wobble,v),.52*sin((j-1+v)*n*PI/9)+.067*sin(j*2),r%3?[1,.91,.13]:[1,1,.88],r%3?3:5)
     }
     old=wobble
    }
   }else for(let j=0;j<24;j++){
    const v=progress-j*.019;if(v<0)break;
    const h=.69*sin(v*PI),w=sin(v*15+t*15)*.1;
    if(p.k===0){
     put(v,.05*sin(7*j+t),h+.07*sin(t*54+j),[1,.27+.49*(1-j/24),.05],j<4?8:4);
     if(j<7)put(v,0,h,[1,1,.71],4)
    }else if(p.k===1){
     const r=j*.86;
     put(v,.057*sin(r),h+.09*cos(r),j%4?base:[.83,1,1],j<4?6:3)
    }else{
     put(v,w,h+.12*cos(v*15+t*15),j%2?base:[.86,1,.48],j%5?3:6);
     put(v,-w,h-.12*cos(v*15+t*15),[.22,.76,.23],3)
    }
   }
  }
  if(p.k===1&&u<1.25){
   for(let j=0;j<28;j++){
    const a=j*tau/28,r=.21+.3*sin(PI*min(1,u));
    put(0,cos(a)*r*.7,sin(a)*r,j%6?base:[.91,1,1],j%7?2:4)
   }
  }
  if(u>=1&&s.hit!==false){
   const r=(u-1)*.92;
   if(p.k===2)for(let j=0;j<24;j++){
    const angle=j*.53+t*9;
    put(1,cos(angle)*.257,j*.054-.72+sin(angle)*.1,j%3?base:[.31,.73,.19],j%4?3:5)
   }
   for(let j=0;j<19;j++){
    const q=tau*j/19;
    put(1,cos(q)*r*.74,sin(q)*r,j%4?base:[1,1,.84],r<.3?4:2)
   }
  }
 }
}
