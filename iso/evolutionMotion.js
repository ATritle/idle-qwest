// The stride length is in world units. Only the navigation code in companions.js
// changes position. These are local joint angles and offsets around that path.
const evoHabits=[
 null,['sprint','fan embers','sniff smoke',1.66],['trudge','paw stone','vent magma',1.89],['wingbeat','spread wings','stoke furnace',2.42],
 null,['skip','call','bubble bath'],['bound','crest swell','salute'],['water dash','blade kata','meditate'],
 null,['spring','listen','nibble'],['stalk','groom','scent trail',1.95],['lope','mane shake','yawn',2.42],
 null,['glide','bank','charge tail',1.79],['bolt rush','spark chase','tail tune'],['soar','preen','thunderclap',2.75]
];
function evolutionPose(p,t,m,attack){
 const {key,rig:r,body:b}=p,h=r.head,spin=p.phase*tau;
 const w=p.play,u=w?.u||0,rest=w?.trick?sin(PI*u)**2*(S.reduced?.36:1):0;
 const one=w?.turn%2?0:rest,two=rest-one;
 const sway=sin(tau*u),shake=sin(6*PI*u),breath=sin(t*3.32+key);
 const f=p.hop?.u||0,arc=4*f*(1-f),fold=p.hop?.squat||0;
 const dash=p.dash?.u||0,coil=p.dash?.coil||0;
 const gait=m*cos(spin),beat=sin(2*spin)*m,wave=sin(t*4.1),a=attack;
 b.position.set(0,.011*breath,.18*a);b.rotation.set(-.028*breath,0,0);
 h.rotation.set(.043*breath,.12*sin(t*2.1)*(1-m),0);
 if(r.tail)r.tail.rotation.set(.088*breath,.31*sin(t*3.07),0);
 // Use the walking phase for each contact pair. Flex the lower leg
 // on the return stroke so the paws lift instead of skating backwards.
 function step(s,front,phase,size){
  const part=r[(front?'front':'rear')+s],lower=r[(front?'wrist':'heel')+s];
  const swing=m*sin(phase),lift=m*max(0,cos(phase));
  part.rotation.set(size*(swing-.46*lift),0,0);
  part.position.y=part.userData.pivot.y+lift*.086;
  if(lower)lower.rotation.x=lift*.68
 }
 const flap=sin(t*(key===15?5.6:7.7)+.31)* (S.reduced?.26:1);
 if(key===1){
  b.position.y+=.065*m*(1+beat)+.1*a;
  b.rotation.set(.21*m-.17*one+.19*a,.112*gait,.069*gait);
  h.rotation.x+=.32*two*shake-.26*one-.18*m;
  r.tail.rotation.y+=.67*gait+1.04*one*shake;
 }else if(key===2){
  b.rotation.set(.043*beat+.29*one-.2*a,.15*gait,.094*gait+.073*shake*two);
  h.rotation.x+=.38*one-.41*two-.32*a;h.rotation.y+=.24*shake*two;
  b.position.y+=.043*beat+.054*two;
 }else if(key===3||key===15||key===13){
  const bird=key===15,drake=key===3;
  const lift=bird?.18+flap*.111+m*.16:drake?m*(.43+.089*flap)+one*.123:m*(.26+.08*wave);
  b.position.y+=lift+(bird?.24:drake?.26:.13)*a;
  b.rotation.x+=m*(bird?.42:.26)+a*(bird?.42:drake?-.21:.3);
  b.rotation.z+=.12*m*wave+(bird?.24:.42)*one*sway;
  h.rotation.x+=-.23*m+(bird?.48:drake?-.4:.23)*two;
  if(bird){h.rotation.y+=.94*one;h.rotation.x+=.72*one}
  if(drake)h.rotation.x-=.41*a;
  if(key===13)r.tail.rotation.y+=two*.88*shake
 }else if(key===5||key===6||key===9){
  const hare=key===9,rook=key===6;
  b.position.y+=(p.hop?.height||0)*arc-.081*fold+.14*a+(hare?.135*one:rook?.074*two:.089*rest*shake);
  b.rotation.x+=-.36*sin(tau*f)*arc-.176*fold+(rook?-.18:.22)*a;
  h.rotation.x+=hare?.47*two+.127*two*shake:-.31*one-.24*two*wave;
  h.rotation.z=.134*rest*sway;
  if(hare){h.rotation.y+=.65*one*sway;r.tail.rotation.x+=.52*arc+.14*two*shake}
  if(rook)h.rotation.y+=.48*one*sway
 }else if(key===7){
  b.position.y+=.18*m+.27*two-.07*coil+.16*a;
  b.rotation.set(.147*m+.095*coil,.61*m*sin(tau*dash)+one*.66*sway-.71*a,-.142*m);
  h.rotation.y-=b.rotation.y*.75;h.rotation.x+=.37*two-.16*a;
  r.tail.rotation.z=-.54*m+.13*wave+.28*one*shake
 }else if(key===10||key===11){
  const lion=key===11;
  b.position.y+=lion?m*(.065+.093*sin(spin))+.063*a:.031*beat-.047*m;
  b.rotation.x+=lion?-.142*gait-.153*a:.128*m+.21*two-.21*a;
  b.rotation.y+=.098*gait;
  h.rotation.z=one*(lion?.317*shake:.48);
  h.rotation.x+=lion?-.53*two-.33*a:.44*one+.17*one*shake+.49*two;
  h.rotation.y+=lion?.53*one*shake:.25*two*shake;
  r.tail.rotation.y+=.42*gait+.35*rest*wave
 }else if(key===14){
  b.position.y+=.144*m-.085*coil+.19*a;
  b.rotation.x+=.19*m*sin(tau*dash)+.14*coil+.17*one-.11*a;
  h.rotation.y+=.63*one*sway;h.rotation.x+=.36*one-.25*two
 }
 for(const s of [-1,1]){
  const rear=r['rear'+s],front=r['front'+s],arm=r['arm'+s],wing=r['wing'+s];
  const phase=spin+(s>0?PI:0);
  if(key===1){
   step(s,false,phase,.59);arm.rotation.x=-s*gait*.81-.61*one-.89*a
  }else if(key===2||key===10||key===11){
   const lion=key===11,shift=lion?spin+s*.42:phase;
   step(s,false,shift,key===2?.33:.41);
   step(s,true,shift+(lion?2.42:key===2?2.27:PI),key===2?.38:.46);
   if(s<0&&key!==11){
    front.rotation.x-=one*(key===2?.41+.35*shake:1.09);
    r['wrist'+s].rotation.x+=one*(key===2?.57:-.43)
   }
   if(lion)front.rotation.x-=.32*a
  }else if(wing){
   if(key===3){
    wing.rotation.z=s*(flap*(.089+.73*m)+.61*one-.39*a-.29*two);
    wing.rotation.y=s*(.51*(1-m)-.54*one-.53*a);
    arm.rotation.x=.39*m-.97*a-.42*two;
    rear.rotation.x=.55*m;r['heel'+s].rotation.x=.22*m
   }else if(key===15){
    wing.rotation.z=s*(flap*(.47+.24*m)-.37*one+.47*two*shake+.45*a);
    wing.rotation.y=s*(.38*m+.54*one-.69*a);
    rear.rotation.x=.73*m-.62*a
   }else{
    wing.rotation.z=s*(-.65*(1-m)+.09*wave+.54*one-.23*two*shake+.85*a);
    rear.rotation.x=.61*m+.31*gait-.38*a
   }
  }else if(key===7){
   rear.rotation.x=.28*s*m;r['heel'+s].rotation.x=-.39*s*m;
   arm.rotation.x=s*.63*m-.52*two-(s<0?1.27:.74)*a+one*shake*.86;
   arm.rotation.y=s*(one*.66*sway-.39*m-.68*a);
   r['hand'+s].rotation.z=s*(.45*two+.71*one*shake+.34*a)
  }else if(key===14){
   front.rotation.x=-m*(.66+.46*s*sin(PI*dash))-.36*a;
   rear.rotation.x=m*(.59-.34*s)+.34*a;
   r['tail'+(s>0?1:0)].rotation.set(.21*wave-.56*m+.24*two*shake,s*(.17+.23*wave+.5*two+.38*a),0)
  }else{
   rear.rotation.x=arc*(key===9?.67:1.01)-.24*fold;
   front.rotation.x=-arc*.69-.46*a;
   if(key===9)r['ear'+s].rotation.x=.59*arc+.43*one*sin(tau*u*3+s)-.24*two;
   if(key===6){
    r['crest'+s].rotation.z=s*(.23*wave+.62*one+.47*a);
    if(s<0)front.rotation.x-=1.41*two
   }
  }
 }
 if(p.shadow){
  const scale=1-clamp(b.position.y,0,.83)*.57;
  p.shadow.scale.set((1.39+p.d*.16)*scale,(1.06+p.d*.13)*scale,1)
 }
}
// Ambient motes are attached to the actual moving bones. They use the same
// points buffer as combat, with no persistent emitters or extra lights.
const evoPoint=new V();
function evolutionDust(p,t,point){
 const {rig:r,key,play:w}=p;
 const hot=w?.trick?sin(PI*w.u):0,age=t-p.evolved;
 const tint=color(elements[p.k]);
 if(age>=0&&age<1.5){
  for(let i=0;i<48;i++){
   const angle=i*2.4+age*5,r=.72*(1-age/1.5);
   point(p.x+r*cos(angle),age*1.48+i%7*.086,p.z+r*sin(angle),...i%3?tint:[1,1,.94],-4)
  }
 }
 if(!hot&&p.k!==0&&key!==15)return;
 const emitter=p.k===0?r.tail:key===14?r.tail1:key===13?r.tail:r.head;
 emitter.updateWorldMatrix(true,false);
 for(let i=0;i<(hot?16:5);i++){
  const v=(t*(p.k===2?.62:1.42)+i*.311)%1,u=i*1.57+v*3;
  if(p.k===0)evoPoint.set(key===2?-.67:-.41-.24*p.d,key===2?.73:.56+.103*p.d,key===2?-1.1:-.74-.146*p.d);
  else evoPoint.copy(emitter.userData.pivot);
  evoPoint.sub(emitter.userData.pivot).applyMatrix4(emitter.matrixWorld);
  const rad=(p.k===0?.058:.23)+v*hot*.53;
  point(evoPoint.x+rad*sin(u),evoPoint.y+v*(hot+.52),evoPoint.z+rad*cos(u),...i%4?tint:[1,.98,.75],v>.71?-2:-3)
 }
}
// Each form has a projectile silhouette and timing. The shared combat
// simulation resolves the hit. Geometry here never rolls another attack.
function evolutionSpell(p,t,u,v,put){
 if(u>1.02)return;
 const white=[1,.987,.821],yellow=[1,.83,.14],red=[1,.27,.042],blue=[.17,.71,1],ice=[.66,1,1],
  pink=[1,.53,.74],lime=[.69,.98,.21],leaf=[.19,.74,.26];
 const key=p.key,arc=sin(v*PI);
 function streak(at,side,h,col,w){
  put(at,side,h+(.15+.22*p.d)*(1-at),col,w)
 }
 switch(key){
  case 1: // Closing jaws
   for(let j=0;j<16;j++)for(const s of [-1,1]){
    const x=j/15;
    streak(max(0,v-x*.21),.064*sin(j),.35*arc+s*x*(.39-.24*v),j%3?red:yellow,5);
    if(j%4===0)streak(v,.12*x,.35*arc+s*x*.18,white,3)
   }break;
  case 2: // A running crack throws alternating jets of lava.
   for(let j=0;j<=42*v;j++){
    const x=j/42,r=max(0,1-(v-x)*3.7);
    if(!r)continue;
    for(let i=0;i<7;i++)put(x,.083*sin(7*j),-.64+r*i*(.119+.08*sin(j*1.72)),i<4?red:yellow,i<3?6:3)
   }break;
  case 3: // Three braids of dragon fire
   for(let j=0;j<36;j++){
    const x=v-j*.014;if(x<0)break;
    for(let n=0;n<3;n++){
     const a=x*13+t*16+n*tau/3,r=.042+.21*sin(x*PI);
     streak(x,r*cos(a),.41*sin(PI*x)+r*sin(a),n===0?white:n===1?red:yellow,j<10?6:4)
    }
   }break;
  case 5:
   for(let i=-1;i<=1;i++)for(let j=0;j<16;j++){
    const a=j*tau/16;
    streak(v,.22*i*arc+.086*cos(a),(.46+.22*i)*arc+.1*sin(a),j%4?blue:ice,3)
   }break;
  case 6:
   for(let j=0;j<28;j++){
    const x=j/27;
    for(let i=0;i<4;i++)streak(max(0,v-.094*i),.84*(x-.5),sin(PI*x)*(.6+.22*arc)+.094*sin(15*x+t*9)-i*.18,i?blue:ice,5)
   }break;
  case 7:
   for(let s of [-1,1])for(let j=0;j<29;j++){
    const x=j/28-.5,b=sin(PI*(x+.5));
    streak(max(0,v+.19*(b-1)),s*(x*.77+.36*arc),s*x*.91+.12*arc,j%4?ice:blue,4)
   }break;
  case 9:
   for(let i=-2;i<=2;i++)for(let j=0;j<7;j++){
    const x=clamp(v-j*.018,0,1);
    streak(x,.13*i*sin(PI*x),(.49+.116*i)*sin(PI*x),j?leaf:yellow,j?3:6)
   }break;
  case 10:
   for(let j=0;j<36;j++){
    const x=max(0,v-j*.013),y=sin(PI*x)*.226;
    streak(x,0,y,j<4?lime:leaf,j<4?6:4);
    if(j%6===0)for(let i=-6;i<=6;i++)streak(x-.007*abs(i),i*.026,y+.014*abs(i),lime,3)
   }break;
  case 11:
   for(let j=0;j<78;j++){
    const a=j*tau/78,r=.19+.24*v+.126*sin(6*a+t*9);
    streak(v,r*cos(a),r*sin(a)+.26*arc,j%4?pink:lime,4);
    if(j%3===0)streak(v,.59*r*cos(a),.59*r*sin(a)+.26*arc,leaf,3)
   }break;
  case 13:
   for(let j=0;j<46;j++){
    const a=t*24+j*tau/46;
    streak(v,.31*cos(a),.34*arc+.21*sin(a)+.1*cos(a),j%5?yellow:white,4)
   }break;
  case 14:
   for(let j=0;j<50;j++)for(const s of [-1,1]){
    const x=j/49*min(1,v*1.87),f=.094*sin(floor(j/5)*12+t*49);
    streak(x,s*(.23*sin(x*PI)+f),.29*sin(x*PI)+s*f,j%3?yellow:ice,3)
   }break;
  case 15:
   for(let j=0;j<=60;j++){
    const x=j/60;
    if(v<.46)streak(x*v/.46,.055*cos(j),x*1.84+sin(t*48+j*.36)*.069,yellow,3);
    else if(x<=min(1,(v-.46)*3))for(let i=-1;i<=1;i++)
     put(1,i*.437*(1-x)+.093*sin(floor(j/5)*5+t*48),2.18*(1-x),i?yellow:white,i?3:6)
   }break
 }
}
