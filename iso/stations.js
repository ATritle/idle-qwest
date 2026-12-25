// Animated workstations in local coordinates, facing the adventurer.
let anchor,waterBob,hookLine;
function station(site){
 const {x,z}=site,baseKey=siteKey(site.job),job=alts[baseKey]||baseKey,material=jobs[site.job].color,root=group(level,x,0,z),b=new Batch();
 site.g=root;root.rotation.y=-PI/4;anchor=site;waterBob=null;
 const mining=job==='mine',cutting=job==='wood',forge=job==='blade'||job==='bar',camp=job==='rest'||job==='food';
 const light=(c,p=4,r=3,y=.92)=>lights.push({x:anchor.x,y,z:anchor.z,c,p,r});
 const rock=(x,z,d,c)=>b.gem(x,.24*d,z,d,range(.55,1.1)*d,d*.88,c,0,rnd(),rnd());
 const timber=0x71412b,bright=0xb76c36;
 if(['mushroom','quarry'].includes(site.job))buildGathering(site.job,b,root);else if(cutting){
  function limb(p,q,r,sides){
   b.rod(p,q,r,tint(0x71422a,range(.67,1.17)),0,9,.64);
   for(let i=0;i<5;i++){
    let a=i*tau/5;
    const off=(v,k)=>[v[0]+r*k*sin(a),v[1],v[2]+r*k*cos(a)];
    b.rod(off(p,.93),off(q,.66),r*.13,i%2?0x412420:0x965132,0,5,.5)
   }
   if(sides)for(let i of [-1,1])limb(q,[q[0]+range(.43,1.08)*i,q[1]+range(.29,1.18),q[2]+range(-.85,.92)*i],r*.54,sides-1)
  }
  light(0xf27931,4.1,4,2.06);
  limb([0,0,0],[.05,1.63,0],.59,3);
  limb([0,1.28,0],[-.04,3,-.41],.32,2);
  for(let i=0;i<9;i++)limb([.05,.46,0],[sin(i*.7)*1.03,.043,cos(i*.7)],.235,0);
  if(material&&site.job!=='wood'){
   const willow=site.job==='willowTree',yew=site.job==='yewTree';
   for(let j=0;j<13;j++){
    const a=tau*j/13,r=j<9?1.13:.52,u=r*cos(a),v=r*sin(a),h=(j<9?3.26:4.12)+.54*sin(7*a);
    if(yew)b.cyl(0,2.86+j*.157,0,2.16-j*.12,1.56,tint(material,.69+.024*j),4,8,.055);
    else b.gem(u,h,v,1.93,willow?2.19:1.64,1.97,tint(material,.74+.23*cos(3*a)),4,0,a);
    if(willow)for(let k=0;k<4;k++)b.rod([1.45*u,h,1.45*v],[1.66*u+.14*k,h-1.87-.35*sin(k),1.66*v],.114,material,4,4,.53);
    if(jobs[site.job].required>=75)b.gem(1.41*u,h-.56,1.43*v,.13,.24,.14,material,5)
   }
  }
  for(let i=0;i<6;i++)b.gem(.38*sin(i),1+.044*cos(i),.37*cos(i),.3,.061,.163,bright);
  for(let j=0;j<5;j++){
   let x=1.2+(j%3)*.39,z=-.51+.18*sin(j),h=j>2?.49:.189;
   b.rod([x,h,z],[x,h,z+1.58],.195,timber,0,9);
   b.rod([x,h,z+1.58],[x,h,z+1.6],.157,bright,0,10)
  }
 }else if(mining){
  for(let j=0;j<28;j++)rock(range(-1.25,1.25),range(-.8,.59),range(.45,1.3),tint(0x4c4450,range(.69,1.44)));
  for(let j=0;j<17;j++){
   let x=range(-1.1,1.1),z=range(-.75,.49),h=range(.69,2.06);
   b.rod([x,.25,z],[x*1.35,h,z*1.46],.183,site.job==='crystal'?0x277aca:material?tint(material,j%2?.63:.94):0xada7a1,1,5,.68);
   b.gem(x*1.35,h,z*1.46,.245,.263,.253,site.job==='crystal'?0x6cdaff:material?tint(material,1.31):0xe37333,1)
  }
  light(material||0x759cfc,6,3.3,1.64)
 }else if(job==='fish'){
  waterBob=fishingSpot(site,root,b,material)
 }else if(herbs[site.job]){
  const {color:c,form}=herbs[site.job];
  if(form==='spring'){
   for(let k=0;k<14;k++){
    const a=tau*k/14;b.box(.88*cos(a),.32,.88*sin(a),.34,.66,.393,0x697988,0,0,-a);
    b.box(.88*cos(a),.7,.88*sin(a),.42,.15,.41,0x8797ac,0,0,-a)
   }
   b.cyl(0,.62,0,.76,.06,0x286987,13,18);
   b.cyl(0,.92,0,.17,.69,0x338299,1,8);
   for(let i=0;i<6;i++){
    const a=i*tau/6;for(let j=0;j<9;j++){
     const r=j*.068;b.gem(r*cos(a),1.29+.25*sin(j*.48)-.048*j,r*sin(a),.077,.13,.07,c,5)
    }
   }
  }else for(let i=0;i<13;i++){
   const x=range(-.74,.74),z=range(-.64,.64),h=range(.42,1.16);
   b.rod([x,0,z],[x+.1,h,z],.032,0x637139,4);
   for(let k=0;k<6;k++){
    let u=k%2?1:-1;
    b.gem(x+u*.13,h*(.25+.11*k),z,.11,.37,.099,form==='fern'?c:0x619943,4,0,0,-u*.96)
   }
   if(form==='cap')b.cyl(x+.1,h,z,.269,.27,c,4,8,.29);
   if(form==='spike')b.cyl(x+.1,h,z,.124,.56,c,4,7,.09);
   if(form==='root')b.gem(x,.24,z,.31,.54,.326,c,4);
   for(let k=0;k<4;k++)b.gem(x+.1+.099*sin(k*2),h+.035*k,z+.099*cos(k*2),.108,.119,.11,c,5)
  }
  light(c,form==='spring'?8:3,4);
 }else if(job==='herb'){
  for(let j=0;j<28;j++){
   let x=range(-1.4,1.4),z=range(-.8,.7),h=range(.36,1.34);
   rock(x,z,.49,0x384932);
   b.rod([x,.02,z],[x+.09,h,z],.021,0x4b7537);
   for(let k=0;k<5;k++)b.gem(x+.14*cos(3*k),h*.2+.13*k,z+.14*sin(k),.184,.41,.073,0x598643,0,.21*k,k,cos(3*k));
   for(let k=0;k<6;k++)b.gem(x+.09+.079*cos(k),h+.11*sin(k),z+.08*cos(k),.103,.13,.11,site.job==='lily'?0xcfefff:material||0xbc5ff2,5)
  }
  light(0xbe5be7,3.6)
 }else if(camp){
  for(let i=0;i<16;i++)rock(sin(i*PI/8)*.83,cos(i*PI/8)*.83,.43,0x60555a);
  for(let i=0;i<6;i++)b.rod([.64*sin(i),.23,.64*cos(i)],[0,.58,0],.111,wood);
  fire(root,0,.36,0,1.55);
  if(job==='food'){
   const rack=new Batch();
   for(let x of [-1,1])rack.rod([x,0,0],[x,1.49,0],.053,iron,1);
   rack.rod([-1.2,1.39,0],[1.2,1.39,0],.04,iron,1);
   for(let x of [-.52,0,.49])rack.gem(x,1.39,0,.35,.571,.338,0xdf8143);
   site.rack=rack.bake(root)
  }
 }else if(forge){
  for(let i=0;i<4;i++)b.stone(0,.249+i*.48,-1.52,2.54,.467,1.13,0x584f54);
  b.box(0,1.09,-.945,1.48,1.195,.12,coal);
  for(let x of [-.43,0,.43])fire(root,x,.52,-.72,.9);
  b.cyl(0,.372,.28,.535,.75,timber);
  b.box(0,.887,.28,.65,.51,.44,iron,1);
  b.box(0,1.157,.28,1.33,.21,.52,steel,1);
  b.box(0,1.29,.28,.83,.079,.15,0xff8021,5)
 }else if(job==='pot'){
  for(let i of [-1,1])b.rod([i*.58,0,0],[i*.33,.56,0],.08,iron);
  b.gem(0,.729,0,1.51,1.32,1.51,iron,1);
  b.cyl(0,1.122,0,.63,.12,copper,1,16);
  b.cyl(0,1.199,0,.588,.052,0xa349cd,5,16);light(0xb12aff,5,3.6,1.46)
 }else{
  for(let x of [-1.09,1.09])for(let z of [-.45,.45])b.box(x,.5,z,.18,1,.17,wood);
  for(let i=0;i<6;i++)b.box(0,1,(i-2.5)*.245,3.3,.16,.236,tint(wood,range(.68,1.28)));
  b.rod([-1.13,1.28,0],[1.07,1.28,0],.24,timber,0,11);
  for(let j=0;j<6;j++)b.box(.4,1.54+.094*j,-.51,1.5,.088,.33,bright)
 }
 if(job==='wood')root.rotation.y+=.87;
 if(forge||job==='board'||job==='food')root.rotation.y+=.62;
 b.bake(root);
 site.bob=waterBob;root.scale.setScalar(site.scale);
}
// Cross sections from poll to blade. Each ring has a raised cheek, a narrow
// upper bevel and a dark underside. A forward offset bows the cutting edge.
function forgedHead(f,sections){
 const face=(a,b,c,d,ink)=>{
  const start=f.p.length/3,n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();
  for(const p of [a,b,c,d])f.vertex(p,n,ink,24);
  f.ix.push(start,start+1,start+2,start,start+2,start+3)
 };
 let prev;
 for(const [z,b,t,w,metal,arc=0] of sections){
  const y=(b+t)*.5,e=min(.04,(t-b)*.2),r=w*.62;
  const ring=[[w*.86,b+e],[w,y],[w*.86,t-e],[r,t],[-r,t],[-w*.86,t-e],
   [-w,y],[-w*.86,b+e],[-r,b],[r,b]].map(([x,h])=>new V(x,h,z+arc*(1-((h-y)/(t-y))**2)));
  if(prev){
   const values=[.68,.96,1.28,1.04,1.28,.96,.68,.49,.36,.49];
   for(let i=0;i<10;i++){
    const j=(i+1)%10;
    face(prev[i],prev[j],ring[j],ring[i],tint(metal,values[i]))
   }
  }else cap(ring,metal,true);
  prev=ring
 }
 cap(prev,sections.at(-1)[4],false);
 function cap(r,c,back){
  for(let i=0;i<4;i++){
   const q=[r[(i+9)%10],r[i],r[7-i],r[8-i]];
   if(back)q.reverse();
   face(...q,c)
  }
 }
}
function handTool(f,kind,gear){
 const steelBlue=gear?.metal||0x95b3d1,shade=tint(steelBlue,.55),edge=tint(steelBlue,1.42);
 const brass=gear?.points>=6?0xf4ba57:0xcf8748,leather=0x512639,ink=0x322037;
 // Wrapped grip, exposed timber and a brass ferrule under the socket.
 const grip=(y,h,r,c)=>f.stick([0,y-h/2,0],[0,y+h/2,0],r,c,24,1,8);
 grip(.249,1.058,.052,0x99532b);
 grip(-.071,.38,.062,leather);
 for(let i=0;i<6;i++)f.ring(0,-.218+i*.062,0,.06,.06,.014,0xa15433,24,8);
 for(let y of [-.26,.134,.443]){
  grip(y,.074,.069,ink);grip(y,.038,.075,brass)
 }
 grip(.524,.113,.067,shade);grip(.565,.055,.083,brass);
 f.ball(0,-.298,0,.07,.044,.07,shade,24);
 if(kind==='wood'){
  // A bearded blade with a scooped heel and a bright crescent grind.
  forgedHead(f,[
   [-.209,.614,.804,.077,steelBlue],[-.175,.596,.82,.096,edge],
   [-.13,.62,.807,.087,shade],[.08,.638,.821,.084,steelBlue],
   [.157,.618,.844,.076,shade],[.205,.554,.863,.07,steelBlue,.012],
   [.214,.376,.889,.054,shade,.092],[.257,.389,.898,.05,steelBlue,.105],
   [.284,.357,.905,.046,shade,.111],[.365,.37,.938,.014,edge,.115]
  ]);
  for(const k of [-1,1]){
   f.stick([k*.073,.793,.144],[k*.066,.78,.255],.016,brass,24);
   f.ball(k*.071,.702,.232,.016,.033,.032,brass,24)
  }
 }else if(kind==='mine'){
  // Two tapered horns with a high spine and polished points.
  const horn=[[.093,.623,.821,.09],[.18,.616,.812,.086],
   [.21,.612,.806,.085],[.342,.567,.753,.069],[.379,.554,.729,.062],
   [.49,.49,.62,.045],[.605,.393,.414,.009]];
  const colors=[shade,brass,steelBlue,shade,steelBlue,edge];
  const rings=horn.map((r,i)=>[...r,colors[max(0,i-1)]]);
  const left=horn.map(([z,b,t,w],i)=>[-z,b,t,w,colors[min(i,5)]]).reverse();
  forgedHead(f,[...left,...rings])
 }else{
  // Flared striking faces, separated from the dark core by copper hoops.
  forgedHead(f,[
   [-.324,.617,.823,.103,edge],[-.292,.575,.865,.139,steelBlue],
   [-.232,.575,.865,.139,shade],[-.209,.59,.85,.125,ink],
   [-.167,.59,.85,.126,brass],[-.145,.61,.83,.107,ink],
   [.145,.61,.83,.107,shade],[.167,.59,.85,.126,ink],
   [.209,.59,.85,.125,brass],[.232,.575,.865,.139,ink],
   [.292,.575,.865,.139,shade],[.324,.617,.823,.103,steelBlue]
  ])
 }
 forgedHead(f,[[-.112,.582,.859,.119,brass],[-.079,.576,.872,.128,brass],
  [.079,.576,.872,.128,0x443148],[.112,.582,.859,.119,brass]]);
 const jewel=gear?.points>=9;
 for(const k of [-1,1]){
  f.stick([k*.115,.72,0],[k*.143,.72,0],.078,brass,24,1,4);
  f.stick([k*.143,.72,0],[k*.166,.72,0],.05,jewel?steelBlue:shade,24,.72,4);
  f.ball(k*.166,.736,0,.012,.015,.014,jewel?edge:0xffe5a8,5)
 }
 grip(.885,.043,.069,brass)
}
// Distance up the shaft and offset to the centre of each line guide.
const rodEyes=[[.57,.142],[1.13,.12],[1.69,.101],[2.11,.084],[2.53,.061]];
function fishingRod(parent,gear,visitor=null){
 const f=new Form(),ink=0x302138,brass=0xe7a451,trim=0xffdc8a,wrap=0x85332a;
 const metal=gear?.metal||0x91acc8,wood=gear?0x74382c:0xa65b31;
 const band=(y,h,r,c)=>f.stick([0,y-h/2,0],[0,y+h/2,0],r,c,24,1,10);
 // The two leather grips straddle the reel foot, centred on the wrist targets.
 band(.005,.64,.051,ink);
 for(const k of [-1,1]){
  band(.156*k,.17,.062,0x713b32);
  for(let j=0;j<4;j++)f.ring(0,k*(.09+.044*j),0,.061,.061,.011,0xbc7346,24,8);
  for(const y of [.057,.253])band(k*y,.03,.071,brass)
 }
 band(-.303,.055,.063,metal);band(-.336,.024,.057,brass);
 band(.301,.06,.067,metal);band(.337,.02,.072,trim);
 // Underslung reel, cut-out side plates, axle and offset winding knob.
 f.stick([0,0,0],[0,0,.177],.042,brass,24);
 f.stick([-.081,0,.191],[.081,0,.191],.094,0x614234,24,1,12);
 for(const k of [-1,1]){
  const disk=(x,r,d,c)=>f.stick([k*x,0,.191],[k*(x+d),0,.191],r,c,24,1,12);
  disk(.059,.124,.035,ink);disk(.094,.115,.018,brass);disk(.112,.091,.012,metal);
  disk(.124,.051,.022,ink);disk(.146,.033,.014,trim);
  for(let j=0;j<5;j++){
   const a=j*tau/5;
   f.ball(k*.125,.068*sin(a),.191+.068*cos(a),.009,.018,.018,ink,24)
  }
 }
 f.stick([-.151,0,.191],[-.151,.087,.254],.016,brass,24);
 f.stick([-.143,.087,.254],[-.211,.087,.254],.026,wrap,24);
 f.ball(-.212,.087,.254,.017,.024,.024,trim,24);
 const fixed=f.p.length/3;
 // A faceted taper with a narrow ridge of lighter cane and bound ferrules.
 const radius=y=>.047-.027*(y-.29)/2.24;
 for(let j=0;j<16;j++){
  const y=.29+j*.14,r=radius(y),end=radius(y+.14);
  f.stick([0,y,0],[0,y+.14,0],r,gear&&j>=2?metal:wood,24,end/r,8);
  f.stick([0,y,-r*.9],[0,y+.14,-end*.9],.011,gear?0xffe9b0:0xfbc074,24,.98,5)
 }
 for(const [y,z] of rodEyes){
  const r=radius(y),eye=.019+r*.55;
  band(y-.031,.104,r+.01,ink);band(y-.035,.051,r+.014,wrap);
  band(y-.078,.019,r+.015,brass);band(y+.013,.024,r+.016,trim);
  f.stick([0,y-.063,r],[0,y,z-eye],.015,brass,24);
  f.ring(0,y,z,eye,eye,.014,metal,24,8)
 }
 if(gear?.points>=9){
  band(.404,.081,.057,ink);
  for(const k of [-1,1])f.ball(.056*k,.404,0,.022,.044,.035,metal,5)
 }
 const geo=f.build(),mesh=new T.Mesh(geo,strongInk);
 mesh.layers.set(1);mesh.castShadow=true;mesh.frustumCulled=false;parent.add(mesh);
 const {position,normal}=geo.attributes,rest=position.array.slice();
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 // Group the flexible vertices once. The rigid reel never enters the bend loop.
 const segments=Array.from({length:16},()=>[]);
 for(let j=fixed;j<position.count;j++){
  segments[clamp(floor((rest[3*j+1]-.29)/.14),0,15)].push(j)
 }
 parent.userData.flex={mesh,rest,normals:normal.array.slice(),segments,bend:0};
 const line=new T.Line(new T.BufferGeometry().setFromPoints(
  Array.from({length:rodEyes.length+2},()=>new V())),lineInk);
 line.frustumCulled=false;level.add(line);
 if(visitor)visitor.line=line;else hookLine=line
}
function roastingStick(site){
 // Keep the skewer in unscaled character space so body type doesn't change
 // its length or distort the catch as the wrist rolls.
 tool=skewer(hero,site,current().catchKey);site.rack.visible=false
}
function skewer(actor,site,catchKey){
 const tool=group(actor.g);
 const length=clamp(dist(actor,site)-.54,.81,1.46);
 const handle=part(tool,'roastingStick',f=>{
  f.stick([0,-.22,0],[0,1.22,0],.036,0x78371f,24,.65,8);
  f.stick([0,.09,-.024],[0,.82,-.019],.012,0xf2af5d,24,.72);
  f.stick([0,-.188,0],[0,.121,0],.05,0x48202a,24,.9);
  for(let i=0;i<6;i++)f.ring(0,-.164+i*.05,0,.046,.046,.01,0xb66739,24,8);
  for(const y of [-.19,.125])f.stick([0,y,0],[0,y+.032,0],.055,0xe9a455,24);
  f.stick([0,1.205,0],[0,1.295,0],.025,0x512327,24,.05)
 });
 handle.scale.y=length/1.22;
 handle.layers.set(1);handle.material=strongInk;
 skewerCatch(tool,catchKey,length);
 tool.userData.roasting={start:drawTime,rack:site.rack};return tool
}
function roastPose(a){positionSkewer(a,tool,anchor)}
function positionSkewer(a,tool,anchor){
 const t=drawTime-tool.userData.roasting.start,phase=t*tau/4.8;
 // Lift, roll a half turn, then hold the other side over the coals.
 const turn=1.67*Math.tanh(1.9*sin(phase)),lift=cos(phase)**4,sway=sin(phase+.47);
 a.body.rotation.set(.135-.063*lift,.058*sway,-.025*sway);
 a.head.rotation.set(.114-.062*lift,-.071,.026*sway);
 const hand=new V(-.256+.056*sway,.221+.091*lift+.021*sin(3*phase),.432+.063*cos(phase+.6));
 jointPose(a.arms[0],new V(-.24,.494,0),hand,new V(-.63-.15*sin(turn),-1,-.22),.344,.321);
 const spare=a.arms[1];
 jointPose(spare,new V(.24,.494,0),new V(.336,.003+.025*lift,.152+.03*sway),new V(.47,-1,-.49),.344,.321);
 spare[2].rotation.set(.24,0,-.1);
 const wrist=a.arms[0][2];
 a.g.worldToLocal(wrist.getWorldPosition(tool.position));
 const dir=new V(.102*sway,1.42+.166*lift+.035*sin(3*phase)-a.g.position.y,dist(a,anchor)).sub(tool.position).normalize();
 tool.quaternion.setFromUnitVectors(up,dir);tool.rotateY(turn);
 wrist.quaternion.copy(a.body.quaternion).invert().multiply(tool.quaternion);
 wrist.rotateY(-.49*turn)
}
function takeTool(site){
 const job=alts[siteKey(site.job)]||siteKey(site.job),mining=job==='mine',cutting=job==='wood',forge=job==='blade'||job==='bar';
 anchor=site;waterBob=site.bob;workTimer=0;
 const usesHammer=forge||job==='board';
 const gear=selectedTool(toolCode(jobs[site.job]));
 if(mining||cutting||usesHammer){
  const kind=mining?'mine':cutting?'wood':'hammer';
  tool=group(hero.arms[0][2],0,cutting?.016:.089,.053);
  tool.userData.head=kind;
  tool.userData.tip=mining?new V(0,.41,.60):cutting?new V(0,.66,.48):new V(0,.72,.324);
  const mesh=part(tool,'gather:'+kind+':'+(gear?.id||'basic'),f=>handTool(f,kind,gear));
  mesh.layers.set(1);mesh.material=strongInk;
 }else if(job==='food'){
  roastingStick(site)
 }else if(job==='fish'){
  tool=group(hero.body);
  fishingRod(tool,gear);tool.userData.castAt=sim+.32
 }
 hero.magic.visible=hero.handGlow.visible=false;
}
// Keep the fine strand depth-tested without adding a solid ink outline to it.
const lineInk=new T.LineBasicMaterial({color:0xe9dcb4,transparent:true,opacity:.72,depthWrite:false});
// Pose the tool with the same interpolated swing as the arm. Resolve the
// strike once the wrist has moved so chips originate at the actual edge.
function gatheringPose(swing,held){
 const tool=held;
 const data=tool.userData,rest=1-swing,pitch=data.head==='wood'?.33:.94;
 tool.rotation.set(.16*rest+pitch*swing,-.61*rest,-.3*rest+.15*swing,'ZXY');
 if(data.impact){
  const p=tool.localToWorld(data.tip.clone());
  burst(p,data.impact,8,p.y);data.impact=0
 }
}
function workStep(dt){
 let h=hero,d=dist(h,anchor),job=alts[siteKey(S.task)]||siteKey(S.task),camp=job==='rest';
 aim(h,angle(h,anchor),dt);walking(h,null,0,dt);
 if(waterBob&&tool?.userData.castAt<=sim){
  tool.userData.castAt=Infinity;sfx('cast')
 }
 if(tool?.userData.roasting){
  // Each half turn lowers the food over the coals. Check once per descent.
  const roast=tool.userData.roasting;
  const turn=floor((sim-roast.start-.82)/2.4);
  if(turn>=0&&turn!==roast.lastTurn){roast.lastTurn=turn;craftContact('food')}
 }
 if(waterBob||tool?.userData.roasting){magicStep(dt);return}
 if(!camp&&(workTimer-=dt)<=0){
  workTimer=job==='fish'?2.38:1.23;
  h.strike=h.duration=job==='fish'?.84:.732;
  h.spell=job==='pot'?'summon':'fire'
 }
 if(h.strike>=h.duration*.48&&h.strike-dt<h.duration*.48){
  if(tool?.userData.head){tool.userData.impact=job==='wood'||job==='board'?0xd68946:0xffac43;toolSound(S.task,tool.userData.head)}
  else{
   if(job==='herb')sfx('leaf');
   else if(job==='pot')craftContact(siteKey(S.task));
   spellDust({x:anchor.x-.22,z:anchor.z+.22},job==='pot'?1:2,waterBob?.27:1.17,12,0)
  }
 }
 magicStep(dt)
}



// Both wrists aim at points on the rigid handle. Only the tapered blank bends.
// Integrate equal-length segments so the tip stays attached to the fishing line.
function rodPose(a){positionRod(a,tool,hookLine,waterBob,(duration(current())-S.progress)/1000)}
function positionRod(a,tool,hookLine,waterBob,remaining){
 const flex=tool.userData.flex,{mesh,rest,normals,segments}=flex;
 const elapsed=sim-(flex.caught??-10);
 const pull=clamp((1.16-remaining)/.79,0,1),lift=elapsed<.85?1-elapsed/.85:pull;
 const load=elapsed<.86?Math.exp(-elapsed*5)*cos(elapsed*12):pull*pull;
 const bend=flex.bend=.088+.032*sin(sim*3)+1.61*load;
 const pitch=1.03-.47*lift+.042*sin(sim*1.65);
 a.body.rotation.set(.089-.182*lift,0,0);a.head.rotation.set(.14+.08*lift,0,0);
 tool.position.set(0,.247+.088*lift,.414);tool.rotation.set(pitch,0,0);
 for(let j=0;j<2;j++){
  const s=j?1:-1,hand=tool.position.clone().add(new V(0,s*.151,0).applyQuaternion(tool.quaternion));
  jointPose(a.arms[j],new V(.24*s,.494,0),hand,new V(s*.61,-1,-.14),.344,.321);
  a.arms[j][2].rotation.set(pitch,0,0)
 }
 const {position:att,normal}=mesh.geometry.attributes;
 const line=hookLine.geometry.attributes.position;
 const point=tool.localToWorld(new V(0,.08,.19));
 line.setXYZ(0,point.x,point.y,point.z);
 let y=.29,z=0,eye=0;
 for(let i=0;i<16;i++){
  const theta=bend*((i+.5)/16)**1.6,cy=cos(theta),sz=sin(theta);
  const low=.29+.14*i;
  for(const j of segments[i]){
   const k=3*j,dy=rest[k+1]-low,dz=rest[k+2];
   att.setXYZ(j,rest[k],y+cy*dy-sz*dz,z+sz*dy+cy*dz);
   normal.setXYZ(j,normals[k],cy*normals[k+1]-sz*normals[k+2],sz*normals[k+1]+cy*normals[k+2])
  }
  if(eye<rodEyes.length&&rodEyes[eye][0]<=low+.140001){
   const dy=rodEyes[eye][0]-low,dz=rodEyes[eye][1];
   point.set(0,y+cy*dy-sz*dz,z+sz*dy+cy*dz).applyMatrix4(tool.matrixWorld);
   line.setXYZ(++eye,point.x,point.y,point.z)
  }
  y+=.14*cy;z+=.14*sz
 }
 att.needsUpdate=normal.needsUpdate=true;
 if(!a.remote)waterBob.position.y=.166+.029*sin(sim*5)-.106*pull;
 const end=waterBob.getWorldPosition(point);
 line.setXYZ(line.count-1,end.x,end.y,end.z);line.needsUpdate=true
}
