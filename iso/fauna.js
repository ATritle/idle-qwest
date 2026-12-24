// Sculpt both the animated animals and their orthographic inventory portraits
// from the same meshes. All dimensions are local to the animal's pivot.
const lakeSizes={fish:.72,shrimp:.58,frog:.83,sardine:.74,trout:.84,salmon:.94,lobster:.86,swordfish:1.08,pyreshell:.94,shark:1.28,ray:1.17};
function lakeAnimal(parent,key){
 const g=group(parent),c=jobs[sources[key]].color,d=tint(c,.53),ivory=0xf3deac;
 const lobster=key==='lobster',shrimp=key==='shrimp',shark=key==='shark',sword=key==='swordfish';
 function shape(tag,build,x=0,y=0,z=0){
  const m=part(g,'lake/'+key+'/'+tag,build,x,y,z);
  m.layers.set(1);m.material=strongInk;m.castShadow=false;return m
 }
 shape('body',f=>{
  if(key==='frog'){
   f.ball(0,.14,-.065,.242,.161,.295,0x55953f,24);
   f.ball(0,.216,.151,.261,.169,.22,0x89ba49,24);
   f.ball(0,.143,.238,.224,.084,.133,0xffe49b,24);
   f.curve([[-.19,.212,.292],[0,.189,.365],[.19,.212,.292]],.01,0x422729,24);
   for(const k of [-1,1]){
    f.ball(.165*k,.319,.194,.095,.101,.094,0x95bb44,24);
    f.ball(.168*k,.347,.249,.072,.071,.068,0xffc446,24);
    f.ball(.174*k,.354,.291,.055,.049,.044,0x111128,24);
    f.ball(.18*k,.375,.324,.018,.018,.016,0xffffdd,5);
    f.ball(k*.249,.103,-.14,.129,.131,.216,0x609335,24,-.16,0,.29*k);
    f.stick([k*.28,.12,-.23],[k*.4,.029,-.033],.062,0x92ad3f,24,.55);
    f.stick([k*.16,.16,.075],[k*.248,.026,.266],.052,0x7bc658,24,.71);
    for(let j=-1;j<=1;j++)f.stick([k*.248,.03,.266],[k*(.27+.065*j),.021,.39-.036*j*j],.018,0xe2b84c,24,.82);
    for(let j=0;j<3;j++)f.ball(k*.106,.277-.022*j,-.046-j*.082,.04,.02,.028,0x376037,24)
   }
  }else if(shrimp||lobster){
   for(let j=0;j<7;j++)f.ball(0,(shrimp?.135:.036)*sin(j*.76),.13-.098*j,.15-.01*j,.143-.01*j,.162-.009*j,j%2?c:tint(c,.82),24);
   for(const k of [-1,1]){
    f.ball(.08*k,-.14*(+shrimp),-.545,.092,.042,.134,c,24,0,-.46*k);
    f.ball(k*.087,.096,.231,.045,.05,.05,0x180e21,24);
    f.curve([[k*.058,.046,.255],[.22*k,.17,.42],[.34*k,.098,.61]],.014,0xffb577,24);
    for(let j=0;j<4;j++)f.stick([0,-.031,.079-j*.088],[k*(.34-j*.031),-.119,-.068-j*.085],.029,c,24,.21);
    if(lobster){
     f.stick([k*.091,0,.065],[k*.302,0,.32],.046,d,24);
     f.ball(.34*k,.038,.397,.133,.089,.211,c,24,0,.3*k);
     f.stick([k*.433,.068,.394],[k*.47,.06,.672],.067,c,24,.12);
     f.stick([k*.262,.051,.438],[k*.321,.06,.635],.07,0xff6e37,24,.085)
    }
   }
  }else if(key==='pyreshell'){
   f.ball(0,.015,0,.38,.179,.32,0x9a2921,24);
   for(let j=-5;j<=5;j++){
    let a=j*.27;
    f.stick([0,.16,-.229],[.43*sin(a),.07,.48*cos(a)-.088],.054,j%2?0xec6223:0xffac3b,24,.51);
    f.ball(.43*sin(a),.07,.48*cos(a)-.088,.057,.056,.057,0xffbc56,5)
   }
   f.ball(0,.02,.29,.091,.088,.088,0xffecad,5)
  }else if(key==='ray'){
   f.ball(0,.01,.018,.327,.115,.39,c,24);
   for(let k of [-1,1]){
    f.stick([.081*k,0,.03],[k*.85,.108,-.183],.235,c,24,.015,4);
    f.stick([k*.124,.018,.22],[k*.215,.04,.485],.078,tint(c,1.23),24,.23);
    f.ball(k*.189,.095,.171,.036,.038,.041,0xffd26e,5)
   }
   f.curve([[0,.02,0],[0,.028,-.51],[.165,.03,-.97]],.023,d,24)
  }else{
   const rad=key==='sardine'?.119:shark?.19:.162,fin=key==='salmon'?0xb05344:d;
   f.ball(0,0,.026,rad,rad*1.13,.595,c,24);
   f.ball(0,-rad*.46,.07,rad*.856,rad*.713,.524,shark?0xd5e2ed:ivory,24);
   f.stick([0,.055,.13],[0,shark?.458:sword?.398:.293,-.166],rad*.82,fin,24,.041,4);
   f.stick([0,0,-.318],[0,0,-.696],rad*.86,c,24,.24);
   if(sword)f.stick([0,.013,.418],[0,.035,1.21],.049,0x99d5e6,24,.025);
   for(let k of [-1,1]){
    f.stick([k*.08,0,.176],[k*(shark?.482:sword?.324:.243),-.07,-.096],.098,fin,24,.048,4);
    f.ball(k*rad*.713,.043,.4,.042,.046,.052,0x111726,24);
    f.ball(k*rad*.836,.061,.426,.014,.015,.019,0xffebb0,5);
    if(shark||sword){
     for(let j=0;j<3;j++)f.stick([k*rad*.89,.065,.193+j*.041],[k*rad*.94,-.034,.183+j*.041],.012,0x2a3547,24);
     if(shark)f.stick([k*.137,-.054,.386],[k*.052,-.056,.565],.015,0x451c26,24)
    }else for(let j=0;j<6;j++)f.ball(k*(rad*.909-.001*j*j),.067,.236-.104*j,.018,.019,.026,key==='trout'?0xffb15a:fin,24);
    if(key==='salmon')f.stick([k*rad,.006,.268],[k*rad*.78,0,-.32],.035,0xf05041,24);
    if(key==='fish')f.ball(k*.089,.024,-.29,.053,.059,.049,0x87edff,5)
   }
  }
 });
 if(!['frog','ray','pyreshell','shrimp','lobster'].includes(key))g.userData.fin=shape('fluke',f=>{
  for(let k of [-1,1])f.stick([0,0,0],[0,k*(shark&&k>0?.341:.228),-.226],.083,d,24,.08,4)
 },0,0,-.615);
 return g
}
// A cooked shrimp curls back towards its head. Keep the shell plates, feet
// and forked tail large enough to read on the same grid as the hand tools.
function curledShrimp(f){
 const coral=0xf26b35,cream=0xffdda1;
 for(let i=0;i<8;i++){
  const a=.31+i*.53,r=.112-.0075*i;
  const y=.177*sin(a),z=.215*cos(a);
  f.ball(0,y,z,r,r*1.08,r*1.22,i%2?0xe95827:0xff8749,24,a);
  if(i>0&&i<7){
   const q=a-.225;
   f.stick([0,.177*sin(q),.215*cos(q)],[0,.177*sin(q+.128),.215*cos(q+.128)],r*1.12,cream,24,.97,9)
  }
 }
 f.ball(0,.004,.212,.114,.125,.139,coral,24);
 f.stick([0,.054,.258],[0,.034,.414],.052,0xff9959,24,.04,5);
 for(const k of [-1,1]){
  f.ball(.089*k,.037,.275,.039,.036,.037,0x281429,24);
  f.ball(.116*k,.05,.282,.013,.012,.012,0xfff6ce,5);
  f.curve([[k*.044,.051,.321],[k*.097,.126,.395],[k*.149,.2,.326]],.01,0xffb263,24,7);
  for(let i=0;i<3;i++)f.stick([k*.055,.01+.039*i,.207-.048*i],[k*.109,-.131+.043*i,.128-.045*i],.02,0xffac5b,24,.29);
  f.ball(k*.044,-.178,-.017,.063,.043,.114,coral,24,.16,k*.39);
  f.stick([.034*k,-.163,-.081],[.084*k,-.214,.072],.017,cream,24,.21)
 }
}
// The stick's axis is +Y. Roll each side into view during the existing
// half-turn, presenting flat shells and rays broadside rather than edge-on.
function skewerCatch(parent,key,length){
 const mount=group(parent,0,length,0);
 const flatCatch=key==='ray'||key==='lobster'||key==='pyreshell';
 mount.rotation.y=flatCatch?-.51:-2.05;
 const holder=group(mount);
 holder.rotation.x=-PI/2;
 if(key==='shrimp'){
  const shrimp=part(holder,'curledShrimp',curledShrimp);
  shrimp.layers.set(1);shrimp.material=strongInk;
  return
 }
 const animal=lakeAnimal(holder,key);
 const size={frog:.76,lobster:.66,pyreshell:.81,ray:.59,sardine:.54,fish:.59,trout:.62,salmon:.66,swordfish:.53,shark:.69}[key];
 animal.scale.set(size,size*(flatCatch?1.12:1.21),size);
 if(key==='frog'){
  animal.position.y=-.126;animal.rotation.y=-1.02
 }else if(flatCatch){
  animal.rotation.y=key==='ray'?-.42:key==='lobster'?-.28:0;
  if(key==='ray')animal.position.z=.093
  if(key==='pyreshell'){
   const ribs=part(animal,'roastFan',f=>{
    for(let j=-3;j<=3;j++){
     const a=j*.36;
     for(const k of [-1,1])f.curve([[0,.015+k*.145,-.17],[.21*sin(a),.015+k*.187,.23*cos(a)-.177],[.38*sin(a),.015+k*.104,.42*cos(a)-.095]],.017,j%2?0xf99027:0xffc152,24,7)
    }
   });
   ribs.layers.set(1);ribs.material=strongInk
  }
 }else{
  animal.position.z=key==='swordfish'?-.068:.063;
  animal.rotation.x=.17;
  // Sear marks stay on the lateral skin and turn with the fish.
  const sear=part(animal,'grill/'+key,f=>{
   const r=key==='sardine'?.119:key==='shark'?.19:.162;
   for(const k of [-1,1])for(const z of [-.198,-.06,.078]){
    const x=k*r*sqrt(1-((z-.026)/.595)**2);
    f.curve([[x*.8,r*.62,z-.05],[x,r*.18,z],[x*.962,-r*.25,z+.043]],.017,0x663022,24,5);
    f.ball(x*.99,-r*.18,z+.021,.014,.025,.016,0xffb85a,24)
   }
  });
  sear.layers.set(1);sear.material=strongInk
 }
 for(const mesh of animal.children)mesh.castShadow=true
}
function populateShoal(site,root){
 const key=jobs[site.job].out,school=group(root),frog=key==='frog';
 const b=new Batch(),count=['shark','swordfish','ray'].includes(key)?1:2;
 for(let i=0;i<count;i++){
  const u=i?.63:-.57,v=i?-.15:-.89,animal=lakeAnimal(school,key);
  animal.scale.setScalar(lakeSizes[key]*(i?.79:1));
  animal.position.set(u,frog?.16:.134,v);
  if(frog){
   const w=i?.468:.58;
   for(let j=0;j<19;j++){
    const a=j*tau/20,l=(j+1)*tau/20;
    b.paint(j%4?0x5c9540:0x8eba4b,4);
    b.tri([u,.132,v],[u+w*cos(l),.143,v+w*sin(l)],[u+w*cos(a),.143,v+w*sin(a)])
   }
   for(let j=0;j<5;j++)b.gem(u+.36+.077*sin(j*1.26),.182,v+.174+.077*cos(j*1.26),.143,.133,.113,0xffacba,5)
  }
 }
 if(frog)b.bake(root,false);
 site.school=school
}
function swim(s,phase){
 const key=jobs[s.job].out;
 for(const [i,g] of s.school.children.entries()){
  const a=phase*(i?.66:.52)+i*PI;
  if(key==='frog'){
   g.position.y=.158+max(0,sin(a*2)-.92)*4;
   g.rotation.y=.72-s.g.rotation.y+sin(a)*.55;
   g.scale.y=lakeSizes[key]*(i?.79:1)*(1+.06*sin(4*a));continue
  }
  if(key==='pyreshell'){g.rotation.y=a*.4;continue}
  g.position.set(.81*sin(a),.134+.015*sin(3*a),-.61+.53*cos(a));
  g.rotation.y=a+PI/2+.087*sin(10*a);
  g.rotation.z=key==='ray'?.22*sin(4*a):.071*sin(3*a);
  if(g.userData.fin)g.userData.fin.rotation.y=.44*sin(10*a)
 }
}

