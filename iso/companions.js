// Companion rigs share the dungeon's Form cache and pixel/depth pass.
// They live outside the encounter arrays and never award extra combat rolls.
const elements=[0xff6925,0x56caff,0x8bdb50,0xffdb32];
function buddyModel(parent,k){
 const mount=group(parent),body=group(mount),neck=group(body,0,k===1?.37:k===0?.476:k===3?.334:.415,k===3?.258:.164);
 const p={mount,body,neck,k,feet:[],ears:[],arms:[],phase:0};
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
 if(water)p.throat=limb(neck,'throat',f=>f.ball(0,0,0,.192,.125,.13,soft,24),0,-.22,.194);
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
  if(fire&&front){
   // Cindlet's forearms attach to the chest and never touch the ground.
   p.arms.push(limb(body,'arm'+j,f=>{
    f.stick([0,0,0],[s*.104,-.138,.008],.073,main,24,.8);
    f.stick([s*.104,-.138,.008],[s*.138,-.11,.147],.061,main,24,.79);
    f.ball(s*.138,-.11,.147,.069,.059,.075,main,24);
    for(let v=-1;v<=1;v++)f.stick([s*.138+v*.039,-.11,.178],[s*.14+v*.048,-.143,.246],.024,white,24,.11)
   },s*.164,.158,.071));
   continue
  }
  const upper=fire?.249:front?.192:.221,lower=fire?.218:.199;
  const thigh=limb(mount,'upper'+j,f=>{
   const width=fire?.12:front?.069:.092;
   f.ball(0,-upper*.42,0,width,upper*.74,width*1.08,main,24);
   f.ball(0,-upper,0,width*.74,.068,width*.77,main,24)
  });
  const shin=limb(mount,'lower'+j,f=>{
   f.stick([0,0,0],[0,-lower,0],fire?.078:.059,main,24,.78);
   if(!fire)f.stick([0,-lower*.72,0],[0,-lower,0],.057,paw,24,.9)
  });
  const foot=limb(mount,'paw'+j,f=>{
   f.ball(0,0,.038,fire?.094:.075,.062,fire?.119:.093,fire?main:paw,24);
   for(let v=-1;v<=1;v++)f.ball(v*.044,-.019,(fire?.137:.103)-abs(v)*.02,.032,.038,fire?.061:.043,fire?white:paw,24)
  });
  p.feet.push({parts:[thigh,shin,foot],s,front,upper,lower,
   hip:new V(),toe:new V(),pole:new V(s*.23,.05,front?-1:1)})
 }
 return p
}
function syncBuddy(a,l,d=buddyStage(l.buddy)){
 const old=a.buddy;
 if(old&&(l.classic||l.buddy!==old.k||d!==old.d)){
  dispose(a.buddy.mount);a.buddy=null
 }
 if(l.classic||a.buddy)return;
 const p=a.buddy=d?makeEvolution(level,l.buddy,d):buddyModel(level,l.buddy);
 p.mount.scale.setScalar(p.key===11?.735:[.81,.765,.714,.677][d]);
 p.shadow=contact(p.mount,0,0,1.39+d*.16,1.06+d*.13);
 Object.assign(p,{d,r:.204+d*.036,pace:0,face:.48,goal:{x:0,z:0},step:0});
 if(old&&old.k===p.k){
  Object.assign(p,{x:old.x,z:old.z,face:old.face,cast:old.cast,effect:old.effect});
  if(d>old.d)p.evolved=drawTime
 }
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
  const flight=(p.key===6?.242:p.key===9?.14:.173)+.096*sqrt(reach),lift=t+windup;
  h=p.hop={x:p.x,z:p.z,to,lift,flight,land:lift+flight,
   height:(.165+.205*reach)*(S.reduced?.64:1)*(p.key===9?1.23:p.key===6?.69:1)};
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
// The stride lengths below are in dungeon units. During contact the foot
// moves back by the distance the mount advances, then lifts for the return.
const strideLength=[1.47,0,1.19];
function plantPaw(p,leg,z,y,travel,lift,pitch){
 const {parts,s,front,hip,toe,pole,upper,lower}=leg;
 const biped=p.k===0;
 hip.set(s*(biped?.166:front?.14:.157),y,z);
 hip.applyQuaternion(p.body.quaternion).add(p.body.position);
 toe.set(s*(biped?.181:.153),.063+lift,z+travel);
 jointPose(parts,hip,toe,pole,upper,lower);
 parts[2].rotation.set(pitch,s*(biped?.14:.062),0)
}
function stridePaw(p,leg,offset,stance,pace,height,attack){
 const u=(p.phase+offset)%1,swing=max(0,(u-stance)/(1-stance));
 const reach=stance*strideLength[p.k]/(2*p.mount.scale.x);
 const travel=reach*pace*(swing?-cos(PI*swing):1-2*u/stance);
 const lift=sin(PI*swing)*pace;
 const fire=p.k===0,front=leg.front;
 const hitLift=fire?.085:front?.19:0;
 plantPaw(p,leg,fire?-.029:front?.211:-.203,fire?.018:.003,
  travel+(fire?.015:front?.049:-.012)+(front?.25:0)*attack,
  height*lift+hitLift*attack,.37*sin(tau*swing)*pace-.33*attack)
}
function cindletRun(p,t,pace,attack,breath){
 const stride=tau*p.phase,twist=cos(stride-.89)*pace;
 // Spring off alternating hind feet. The chest and tail counter-rotate.
 const flight=(.5-.5*cos(2*(stride-.89)))*pace;
 p.body.position.set(.024*twist,.37+.013*breath+.084*flight+.13*attack,.31*attack);
 p.body.rotation.set(.24*pace-.05*breath-.15*attack,.159*twist,.064*twist);
 p.neck.rotation.x-=.19*pace;
 p.neck.rotation.y-=.13*twist;
 p.tail.rotation.set(.10*sin(4*t)*(1-pace)-.14*pace+.31*attack,
  (.82+.35*sin(4*t))*(1-pace)-.51*twist,0);
 for(let j=0;j<2;j++){
  const side=j?1:-1;
  p.arms[j].rotation.x=-.16*pace-side*.94*twist-.82*attack;
  stridePaw(p,p.feet[j],j*.5,.292,pace,.205,attack)
 }
}
function fernwhiskWalk(p,t,pace,attack,breath){
 const stride=tau*p.phase,sway=sin(stride)*pace;
 // The hind paw follows the forepaw's print. At speed, the opposite
 // front and rear paws come into step for a low, even trot.
 const trot=clamp((pace-.36)/.64,0,1),stance=lerp(.56,.405,trot);
 const rise=.035*pace*sin(2*stride);
 p.body.position.set(.027*sway,.349+.013*breath+rise+.09*attack,.12*attack);
 p.body.rotation.set(.111*pace-.047*breath-.15*attack,-.14*sway,.049*sway);
 p.neck.position.set(.015*sway,.415-.097*pace-rise*.76,.164+.119*pace);
 p.neck.rotation.x-=.085*pace;p.neck.rotation.y+=.135*sway;
 p.tail.rotation.set(.22+.18*sin(t*2.9)+.17*pace,
  .72*sin(t*2.67+.6)-.34*sin(stride-.7)*pace,.17*sin(t*3.11));
 p.ears.forEach((ear,j)=>ear.rotation.x=.127*sin(t*3.4+j)+.105*sway+.48*attack);
 for(const leg of p.feet){
  const offset=(leg.s>0?.5:0)+(leg.front?lerp(.76,.515,trot):0);
  stridePaw(p,leg,offset,stance,pace,.115,attack)
 }
}
// Sparkimp braces, darts to a visible waypoint and brakes before the next
// burst. Keep the chosen segment fixed even if the trainer changes direction.
function sparkDash(a,p,q,t){
 let d=p.dash;
 if(d&&t>=d.end+d.rest){
  p.x=d.to.x;p.z=d.to.z;p.dash=d=null
 }
 if(!d&&dist(p,q)>.31&&t>=(p.retry||0)){
  const open=b=>free(b.x,b.z,p.r)&&clear(p,b,p.r);
  const limit=3.25;
  let goal=q;
  if(!a.remote&&!p.foe&&a.speed>1){
   const ahead={x:q.x+a.dx*.146,z:q.z+a.dz*.146};
   if(open(ahead)&&clear(q,ahead,p.r))goal=ahead
  }
  if(!open(goal)){
   goal=path(p,q).reverse().find(b=>dist(p,b)<=limit&&open(b));
   if(!goal){p.retry=t+.18;return 0}
  }
  const gap=dist(p,goal),run=min(gap,limit);
  if(run<.08)return 0;
  const to={x:lerp(p.x,goal.x,run/gap),z:lerp(p.z,goal.z,run/gap)};
  if(!open(to)){p.retry=t+.1;return 0}
  const start=t+.069,span=(S.reduced?.16:p.key===7?.144:.095)+run*.054;
  p.step=angle(p,to);
  p.bursts=(p.bursts||0)+1;
  d=p.dash={x:p.x,z:p.z,to,start,span,end:start+span,
   rest:gap>limit?.066:p.bursts%3===0?.203:.132}
 }
 if(!d)return 0;
 const u=clamp((t-d.start)/d.span,0,1);
 d.u=u;d.run=u*u*(3-2*u);
 p.x=lerp(d.x,d.to.x,d.run);p.z=lerp(d.z,d.to.z,d.run);
 d.coil=u===0?clamp(1+(t-d.start)/.069,0,1):u<1?max(0,1-u*6):sin(PI*(t-d.end)/d.rest);
 return sin(PI*u)
}
function sparkimpSprint(p,t,pace,attack,breath){
 const coil=p.dash?.coil||0,u=p.dash?.u||0;
 const kick=sin(tau*u)*pace;
 p.body.position.set(0,.341+.015*breath-.078*coil+.053*pace+.29*attack,.46*attack);
 p.body.rotation.set(.09*coil+.15*kick-.15*attack,0,0);
 p.neck.position.set(0,.334-.115*pace,.258+.093*pace);
 p.neck.rotation.x-=.085*kick;
 p.tail.rotation.set(.121*sin(5*t)-.61*pace+.39*coil,.78*(1-pace)+.25*sin(t*5),0);
 p.ears.forEach((ear,j)=>ear.rotation.x=.15*sin(t*4+j)-.97*pace+.48*attack);
 for(const leg of p.feet){
  const front=leg.front,lead=leg.s*.046*pace;
  const stretch=(front?1:-1)*(.25*pace+.088*kick);
  plantPaw(p,leg,front?.201:-.174,0,stretch+lead+(front?.33:.14)*attack,
   pace*(.13+(front?.075:-.075)*sin(tau*u))+(front?.31:.23)*attack,
   (front?-.34:.78)*pace-.29*attack)
 }
}
function gesture(u,start,end){
 const x=clamp((u-start)/(end-start),0,1);
 return x*x*(3-2*x)
}
function buddyTrick(p){
 const {trick,u,side}=p.play,b=p.body,n=p.neck;
 const amount=S.reduced?.42:1;
 const hold=amount*gesture(u,0,.25)*(1-gesture(u,.73,1));
 const wave=sin(tau*u),peek=side*hold;
 if(trick==='puff'||trick==='warm'){
  const puff=trick==='puff',inhale=sin(PI*clamp(u/.4,0,1))*amount;
  const rub=hold*sin(u*tau*4);
  n.rotation.x+=puff?-.52*inhale+.26*hold:.56*hold;
  n.rotation.y+=puff?.22*peek*wave:.13*rub;
  b.rotation.x+=puff?-.17*inhale+.11*hold:.12*hold;
  p.tail.rotation.y+=.51*wave*hold;
  p.arms.forEach((arm,i)=>{
   const s=i?1:-1;
   arm.rotation.x-=puff?.79*inhale:1.08*hold+s*.28*rub;
   arm.rotation.y=-s*(puff?.38:.86)*hold
  });
  if(!puff&&hold>.74)p.eyes.scale.y=.1
 }else if(trick==='bubbles'||trick==='fly'){
  const bubble=trick==='bubbles',snap=sin(PI*clamp((u-.49)/.22,0,1))*hold;
  n.rotation.x+=bubble?-.59*hold+.08*hold*sin(6*PI*u):-.38*hold+.28*snap;
  n.rotation.y+=peek*(bubble?.31*wave:.54*sin(PI*2*u));
  p.throat.scale.setScalar(1+hold*(bubble?.52+.26*sin(6*PI*u):.32));
  if(!bubble&&u>.58&&u<.67)p.eyes.scale.y=.09
 }else{
  const cat=p.k===2,stretch=trick==='stretch',wash=trick==='wash',leap=trick==='pounce';
  const shake=hold*sin(u*tau*7),lick=hold*sin(u*tau*3);
  const jump=leap?amount*sin(PI*clamp((u-.34)/.31,0,1)):0;
  if(stretch){
   b.rotation.x+=.61*hold;b.position.y-=.074*hold;
   n.rotation.x-=.32*hold;p.tail.rotation.x+=.53*hold
  }else if(wash){
   b.position.y-=.06*hold;
   n.rotation.x+=.45*hold+.23*lick;n.rotation.z=-.41*peek;
   n.rotation.y-=.26*peek
  }else if(leap){
   b.position.y+=.38*jump-.09*hold;b.position.z+=.18*jump;
   b.rotation.x+=.24*hold-.43*jump;
   n.rotation.x+=.46*hold-.52*jump;p.tail.rotation.x+=.42*hold
  }else{
   b.rotation.z=.23*shake;n.rotation.y+=.48*shake;
   p.tail.rotation.y+=.76*shake
  }
  if((cat&&hold>.74)||(!cat&&!leap&&u>.37&&u<.72))p.eyes.scale.y=.1;
  p.ears.forEach((ear,i)=>ear.rotation.x+=cat?.43*hold*sin(tau*u*3+i*1.7):.55*(leap?jump:shake));
  for(const leg of p.feet){
   const front=leg.front,paw=wash&&front&&leg.s===-side;
   const reach=front?(stretch?.31*hold:paw?.18*hold:leap?.16*hold:0):0;
   const lift=paw?.30*hold+.035*lick:.29*jump;
   plantPaw(p,leg,front?(cat?.211:.201):(cat?-.203:-.174),cat?.003:0,
    (cat?(front?.049:-.012):0)+reach+.17*jump,lift,paw?-1.13*hold:0)
  }
 }
}
function buddyPose(p,t,pace,attack){
 p.neck.rotation.z=0;
 if(p.throat)p.throat.scale.setScalar(1);
 for(const arm of p.arms)arm.rotation.y=0;
 const breath=sin(t*3.6+p.k);
 p.neck.rotation.x=-.27+.052*sin(t*2.9)+.31*attack;
 p.neck.rotation.y=.13*sin(t*2.1)*(1-pace);
 p.eyes.scale.y=t%4.31<.105?.09:1;
 if(p.k===0)return cindletRun(p,t,pace,attack,breath);
 if(p.k===1)return frogPose(p,breath,attack);
 if(p.k===2)return fernwhiskWalk(p,t,pace,attack,breath);
 sparkimpSprint(p,t,pace,attack,breath)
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
  const d=PI*.75+j*PI/6,dx=sin(d),dz=cos(d),radius=(foe?1.61:1.25)+p.d*.143;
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
// All play lives on the display rig. No activity ticks, loot rolls or
// network commands are consumed by a buddy choosing its next distraction.
const buddyTricks=[['puff','warm'],['bubbles','fly'],['stretch','wash'],['static','pounce']];
const trickTimes=[[2.45,2.85],[3.15,2.45],[2.93,3.12],[2.21,2.06]];
function playSpot(a,p,w,site){
 // A short, straight outing. Reject routes through the trainer, other
 // workers or the activity itself, including the space in front of tools.
 const start=angle(a,p);
 for(let i=0;i<24;i++){
  const side=i%2?-w.side:w.side;
  const yaw=start+side*(i<16?.68+.19*(i>>1)+.19*sin(w.turn*4):.14*(i-16));
  const r=1.45+.92*(.5+.5*cos(i*1.9+w.turn*2.4));
  const q={x:a.x+r*sin(yaw),z:a.z+r*cos(yaw)};
  const d=dist(p,q);
  if(d<.93||d>2.95||!free(q.x,q.z,.32)||!clear(p,q,.27)||!clear(a,q,p.r))continue;
  if(abs(q.x-a.x-q.z+a.z)<1.23)continue;
  const dx=(q.x-p.x)/d,dz=(q.z-p.z)/d;
  function crosses(b,radius){
   const u=clamp((b.x-p.x)*dx+(b.z-p.z)*dz,0,d);
   return hypot(p.x+dx*u-b.x,p.z+dz*u-b.z)<radius
  }
  if(crosses(a,.88)||crosses(site,site.size+.46)||a!==hero&&crosses(hero,.81))continue;
  let busy=false;
  for(const v of visitors.values()){
   if(v!==a&&(crosses(v,.8)||v.buddy?.x!=null&&crosses(v.buddy,.62))){busy=true;break}
  }
  if(!busy&&!(a.remote&&hero.buddy?.x!=null&&crosses(hero.buddy,.62)))return q
 }
 return null
}
function buddyBreak(a,p,home,site,t){
 let w=p.play;
 if(w&&w.work!==!!site)p.play=w=null;
 if(!w){
  const salt=abs(sin(a.x*.7-a.z*.27+p.k*2.3));
  p.play=w={work:!!site,turn:0,side:p.x-p.z>a.x-a.z?1:-1,salt,target:home,wait:t+.56+salt*.49}
 }
 if(w.walk){
  if(!p.dash&&!p.hop&&(dist(p,w.target)<.04||t>w.walk)){
   w.walk=0;w.wait=t+.36+w.salt*.3;
   w.look=PI*.25+(p.x-p.z>a.x-a.z?1:-1)*(w.turn%2?.79:-.82);
   w.target={x:p.x,z:p.z}
  }
 }else if(w.trick){
  w.u=clamp((t-w.start)/w.duration,0,1);
  if(w.u>=1){
   w.trick=null;w.turn++;
   w.wait=t+(site?.45:3.8)+abs(sin(w.turn*2.1+w.salt))*1.12;
   w.explore=!!site&&!S.reduced
  }
 }else if(t>=w.wait&&!p.hop&&!p.dash&&p.pace<.1){
  if(w.explore){
   w.explore=false;
   const next=playSpot(a,p,w,site);
   if(next){w.target=next;w.walk=t+2.8;return next}
  }
  const i=w.turn%2;
  w.side=p.x-p.z>a.x-a.z?1:-1;
  // Alternate a three-quarter glance back at the trainer and a look away.
  w.look=PI*.25+w.side*(i?.79:-.82);
  w.start=t;w.u=0;w.duration=trickTimes[p.k][i];w.trick=p.d?evoHabits[p.key][1+i]:buddyTricks[p.k][i]
 }
 return w.target
}
function paintBuddy(a,dt,site=null,visitor=null){
 if(!a.remote&&a.buddy&&a.buddy.d!==buddyStage(a.buddy.k))syncBuddy(a,S.look);
 const p=a.buddy;if(!p)return;
 p.mount.visible=a.g.visible&&(a.remote||!S.rebirth&&rising<.65);
 if(!p.mount.visible&&(S.rebirth||rising>0))return;
 const foe=a.remote?(a.fighting?site:null):visitor||(focus&&!focus.dead?focus:null);
 const home=buddyTarget(a,p,foe);
 if(p.x==null){p.x=home.x;p.z=home.z}
 const working=a.remote?a.working&&site&&!a.waiting:S.mode==='running'&&activeSite&&!raids[S.task];
 const still=a.remote?!a.fighting:!destination&&!voyage&&!S.trip&&!rising&&(working||S.mode==='idle');
 const canPlay=still&&!foe&&a.speed<.09&&(!p.cast||drawTime-p.cast.time>p.cast.length*1.7);
 if(!canPlay)p.play=null;
 const q=canPlay?buddyBreak(a,p,home,working?(a.remote?site:activeSite):null,drawTime):home;
 const maxSpeed=p.play?.walk?(p.k===2?1.74:2.62):7.9;
 const d=dist(p,q),step=min(d,min(dt,.1)*min(maxSpeed,d*6.5));
 let pace=0;
 if(p.d?p.key===5||p.key===6||p.key===9:p.k===1)pace=frogHop(a,p,q,drawTime);
 else if(p.d?p.key===7||p.key===14:p.k===3)pace=sparkDash(a,p,q,drawTime);
 else{
  let speed=0;
  if(d>.026){
   const dir=clear(p,q,p.r)?angle(p,q):head(p,q);
   const x=p.x+step*sin(dir),z=p.z+step*cos(dir);
   if(free(x,z,p.r)&&clear(p,{x,z},p.r)){
    p.x=x;p.z=z;p.step=dir;
    speed=step/max(.001,dt);
    p.phase=(p.phase+step/(p.d?evoHabits[p.key][3]:strideLength[p.k]))%1
   }
  }
  pace=p.pace=lerp(p.pace,min(1,speed/4.3),1-Math.exp(-dt*16))
 }
 const t=drawTime;
 let facing=p.hop||p.dash?p.step:foe?angle(p,foe):pace>.24?p.step:site?angle(p,site):a.face;
 if(!foe&&!p.dash&&pace<=.24&&!site)facing=PI*.25+(p.x-p.z>a.x-a.z?-.54:.54);
 if(p.play?.walk)facing=p.step;
 else if(p.play?.look!=null&&pace<.24)facing=p.play.look;
 p.face+=wrap(facing-p.face)*(1-Math.exp(-dt*(p.dash?36:p.play?.trick?7:13)));
 const attack=a.remote?(foe?sin(PI*a.strike):0):p.cast?sin(PI*clamp((t-p.cast.time)/p.cast.length,0,1)):0;
 p.mount.position.set(p.x,tiles.get(id(p.x,p.z))?.h||0,p.z);p.mount.rotation.y=p.face;
 if(p.d)evolutionPose(p,t,pace,attack);
 else{
  buddyPose(p,t,pace,attack);
  if(p.play?.trick)buddyTrick(p)
 }
 if(a.remote&&foe&&p.lastStrike<a.strike)castBuddy(a,foe,.64);
 p.lastStrike=a.strike
}
function castBuddy(a,e,length){
 const p=a.buddy;if(!p)return;
 p.cast={time:sim,length,x:e.x,z:e.z,y:e.rat||e.slime?.44:e.boss?1.29:.97};
 if(!a.remote){a.casts.buddy=(a.casts.buddy||0)+1;sfx(['flare','cast','leaf','bolt'][p.k],.55)}
}
// Draw tiny effects in the animated joint's local coordinates, in the
// same depth-tested pixel pass as the companion attacks.
const playPixel=new V();
function playParticles(p,point){
 const {trick,u}=p.play;
 p.mount.updateWorldMatrix(true,false);
 function pixel(part,x,y,z,r,g,b,size){
  const v=playPixel.set(x,y,z).applyMatrix4(part.matrixWorld);
  point(v.x,v.y,v.z,r,g,b,-size)
 }
 if(trick==='puff'||trick==='warm'){
  const puff=trick==='puff',part=puff?p.neck:p.body;
  part.updateWorldMatrix(true,false);
  for(let i=0;i<15;i++){
   const t=puff?(u-.347-i*.012)*2.38:(u-.18-i*.031)*3.5;
   if(t<0||t>=1)continue;
   const x=sin(i*7.1)*t*(puff?.34:.12);
   pixel(part,x,puff?-.136+.42*t*t:.18+.33*t,puff?.43+t*(.89+.29*sin(i)):.46,
    1,.92-.65*t,.12,t<.53?4:2)
  }
 }else if(trick==='bubbles'){
  for(let i=0;i<3;i++){
   const t=(u-.13-i*.15)*2.12;
   if(t<0||t>=1)continue;
   const r=(.092+.025*i)*min(1,t*7)*(1+2*max(0,t-.82));
   for(let j=0;j<16;j++){
    if(t>.84&&j%3)continue;
    const yaw=tau*j/16,x=r*cos(yaw);
    pixel(p.mount,.12*sin(t*8+i)+x*cos(p.face-PI*.25),.86+1.21*t+r*sin(yaw),.54+.52*t+x*sin(p.face-PI*.25),.58,.89,1,j===5?4:2)
   }
  }
 }else if(trick==='fly'&&u>.09&&u<.61){
  p.neck.updateWorldMatrix(true,false);
  const snap=gesture(u,.47,.55)*(1-gesture(u,.55,.61));
  const end=1-.65*gesture(u,.55,.61);
  for(let i=0;i<18*snap;i++)pixel(p.neck,0,-.14,.383+.72*i/18,1,.38,.61,3);
  const y=-.14+.145*sin(12*u)*(1-snap);
  const x=.13*sin(17*u)*(1-snap),z=.383+.72*end;
  pixel(p.neck,x,y,z,1,1,.36,5);
  if(u<.55)for(const s of [-1,1])pixel(p.neck,x+.064*s,y+.06+.036*sin(u*123),z,.76,1,.93,2)
 }else if(trick==='static'&&u>.18&&u<.84){
  for(const s of [-1,1])for(let j=0;j<14;j++){
   const x=.47+.36*sin(PI*j/14)+.092*sin(j*4+floor(u*24)*7);
   pixel(p.mount,s*x,.53+.055*j,.18,1,.96,.42,j%4?3:5)
  }
 }else if(trick==='pounce'&&u>.08&&u<.84){
  const t=clamp((u-.61)/.23,0,1);
  for(let j=0;j<8;j++)pixel(p.mount,.4*sin(j*2.4)*t,.09+.29*sin(PI*t),.57+.35*cos(j*2.4)*t,1,.94,.29,t?2:4)
 }
}
function teamParticles(point){
 for(const a of [hero,...visitors.values()]){
  const p=a.buddy;if(!p?.mount.visible||p.x==null)continue;
  const s=p.cast,t=drawTime;
  if(p.d){if(!S.reduced)evolutionDust(p,t,point)}
  else if(p.play?.trick&&!S.reduced)playParticles(p,point);
  if(!p.k&&!p.d){
   const f=p.tail.localToWorld(new V(.055,.51,-.63));
   for(let j=0;j<6;j++){
    const v=(t*2+j*.166)%1;
    point(f.x+.06*sin(j*3+t*6),f.y+.26*v,f.z+.05*cos(5*j),1,.83-v*.56,.04,1+floor((1-v)*3))
   }
  }
  if(p.dash&&!S.reduced){
   // A few yellow pixels peel off the trail and die out on braking.
   const d=p.dash;
   for(let j=1;j<=10;j++){
    const u=d.u-.041*j;
    if(u<0||t-d.end>.012*j)continue;
    const w=u*u*(3-2*u),f=.034*sin(j*7+t*45);
    point(lerp(d.x,d.to.x,w)+f,.29+.071*sin(j*4+t*19),lerp(d.z,d.to.z,w)-f,
     1,j%3?.84:1,j%3?.14:.8,j<4?-3:-2)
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
  if(p.d)evolutionSpell(p,t,u,progress,put);
  else if(u<1.02){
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
