// Sculpted creature rigs. Hinges animate independently of the encounter clock.
const flying=new Set(['raven','bat','wasp','moth','lantern','seer','drake']);
function monsterRig(root,kind,accent){
 const ebony=0x211d31,ivory=0xe5cc97,brass=0xcc8540,fireEye=0xffcd57;
 const body=group(root),joints=[];
 function model(tag,fn,x=0,y=0,z=0,move){
  const m=part(body,'monster/'+kind+'/'+accent+'/'+tag,f=>{
   const ball=(x,y,z,w,h,d,c,rot=0,ry=0,rz=0)=>f.ball(x,y,z,w,h,d,c,24,rot,ry,rz);
   const rod=(a,b,r,c,k=.15,n=7)=>f.stick(a,b,r,c,24,k,n);
   const glow=(x,y,z,r,c=fireEye)=>f.ball(x,y,z,r,.83*r,r,c,5);
   fn(ball,rod,glow,f)
  },x,y,z);
  m.layers.set(1);m.material=strongInk;
  if(move)joints.push([m,move]);
  return m
 }
 const sides=[-1,1];
 const wings=['drake','bat','moth','raven','wasp'].includes(kind);
 const flyingBug=kind==='wasp'||kind==='moth',avian=kind==='raven';
 const wingColor=({drake:0xc33426,bat:0x783460,moth:0x86c2c3,raven:0x33355c,wasp:0xb6dbe0})[kind];
 if(wings)for(const s of sides){
  model('wing'+s,(ball,rod,glow)=>{
   if(flyingBug){
    ball(s*.53,.16,0,.56,.28,.058,wingColor,0,0,s*.57);
    ball(s*.46,-.27,-.13,.383,.234,.055,tint(wingColor,.78),0,0,-s*.55);
    if(kind==='moth')for(const j of [1,-1]){
     ball(s*(j===1?.74:.53),j*.35,.057,.137,.14,.022,ebony);
     glow(s*(j===1?.74:.53),j*.35,.083,.084,accent)
    }
   }else{
    const high=[s*.55,.52,-.065],tip=[s*1.22,.2,-.315];
    for(let j=0;j<9;j++){
     const u=j/8,base=[s*(.13+u*.65),.114+.274*sin(u*PI),-.11*u];
     const edge=[s*(.29+1.03*u),-.48+u*.62+.08*(j%2),-.51];
     rod(base,edge,.144,j%2?tint(wingColor,.83):wingColor,avian?.22:.49,5)
    }
    rod([0,0,0],high,.094,ebony,.73);rod(high,tip,.076,ebony);
    if(!avian)rod(high,[s*.61,.68,0],.053,ivory)
   }
  },s*.14,kind==='drake'?1.03:1.12,0,(m,t,w,v)=>m.rotation.z=s*(sin(t*(flyingBug?14:6))*.45-.15*w+.4*v))
 }
 model('core',(ball,rod,glow,f)=>{
  function eyes(y,z,x=.147,r=.047){
   for(let s of sides){ball(s*x,y,z,.096,.081,.06,ebony);glow(s*x,y,z+.051,r)}
  }
  if(['scorpion','crab','spider'].includes(kind)){
   const crab=kind==='crab',spider=kind==='spider',c=crab?0xc34e37:spider?0x57324d:0x666790;
   ball(0,.46,-.146,crab?.607:.407,.344,.461,c);
   ball(0,.45,.29,.32,.235,.304,tint(c,.84));
   eyes(.56,.518);
   for(let s of sides){
    if(spider){
     glow(s*.059,.605,.507,.04,0xf44728);
     rod([s*.134,.38,.49],[s*.113,.125,.596],.079,ivory)
    }
    for(let j=0;j<4;j++){
     const u=.95-.036*j,z=j*.24-.42,elbow=[s*u,.481+.16*sin(j),z*1.47];
     rod([s*.24,.36,z*.76],elbow,.079,c,.63);
     rod(elbow,[s*1.08,0,z*1.81],.072,tint(c,.79),.19);
     ball(...elbow,.079,.095,.086,accent)
    }
   }
   for(let i=-1;i<=1;i++)ball(i*.135,.792-.017*abs(i),-.17,.069,.033,.147,accent)
  }else if(kind==='cobra'||kind==='hydra'){
   const c=kind==='cobra'?0x4c9878:0x326784;
   for(let j=0;j<19;j++){
    const a=j*.51;ball(.55*cos(a),.16+j*.015,.41*sin(a),.211,.161,.212,c)
   }
   for(const j of (kind==='cobra'?[0]:[-1,0,1])){
    const h=(kind==='cobra'?1.34:1.81)-abs(j)*.31,x=j*.556;
    f.curve([[0,.31,0],[x*.89,.73,-.264],[x,h-.39,-.232],[x,h,.141]],.135,c,24);
    if(kind==='cobra'){
     ball(0,1.13,-.138,.455,.508,.175,brass);
     ball(0,1.13,-.065,.404,.48,.158,c);
     for(let i=0;i<5;i++)ball(0,.59+.14*i,.012,.128,.063,.064,0xe3b264)
    }
    ball(x,h,.181,.235,.18,.297,c);
    ball(x,h-.155,.267,.184,.066,.169,ivory);
    for(let s of sides){
     glow(x+s*.127,h+.038,.431,.041);
     rod([x+s*.136,h-.046,.392],[x+s*.119,h-.234,.46],.041,ivory);
     if(j||kind==='hydra')rod([x+s*.128,h+.084,.1],[x+s*.251,h+.352,-.113],.06,accent)
    }
   }
  }else if(['wolf','stag','drake'].includes(kind)){
   const stag=kind==='stag',dragon=kind==='drake',c=dragon?0x97392c:stag?0x876042:0x70778b;
   const y=dragon?.825:.66,h=stag?1.314:y+.41;
   ball(0,y,0,.333,.356,.684,c);
   ball(0,y+.12,.344,.364,.38,.373,tint(c,.78));
   rod([0,y,.365],[0,h,.637],.266,c,.73);
   ball(0,h,.65,.268,.248,.32,c);
   ball(0,h-.074,.93,.167,.137,.216,stag?0xddae73:tint(c,1.26));
   ball(0,h-.034,1.098,.136,.082,.086,ebony);
   for(let s of sides){
    glow(s*.171,h+.038,.867,.043);
    rod([s*.137,h+.109,.53],[s*.284,h+.423,.375],.104,dragon?ivory:c);
    if(stag){
     const a=[s*.34,1.782,.38],b=[s*.63,2.082,.272];
     rod([s*.158,h+.096,.57],a,.064,ivory,.78);rod(a,b,.052,ivory);
     for(let k=0;k<3;k++)rod([s*(.33+k*.086),1.754+.094*k,.38],[s*(.215+.135*k),2.058+.074*k,.535],.043,ivory)
    }else rod([s*.124,h-.136,.984],[s*.124,h-.284,.99],.042,ivory);
    for(let j of [-1,1]){
     const knee=[s*.229,y-.27,j*.44-.111];
     rod([s*.22,y,.407*j],knee,.143,c,.53);
     rod(knee,[s*.22,y-.591,.418*j],.078,tint(c,.73),.6);
     ball(s*.229,y-.579,.425*j+.043,.11,.084,.142,ebony)
    }
   }
   if(!stag)rod([0,y,-.41],[0,y+.321,-1.084],.164,c,.144);
   if(dragon)for(let j=0;j<6;j++)rod([0,y+.275,.46-j*.182],[0,y+.564,.24-j*.182],.097,accent)
  }else if(wings){
   const c=avian?0x2d2c4a:flyingBug?0x9f681e:0x5c3858;
   ball(0,1.014,0,.298,.319,.433,c);
   ball(0,1.148,.315,.266,.239,.261,kind==='moth'?ivory:c);
   eyes(1.193,.516,.128,.063);
   if(avian){
    rod([0,1.132,.48],[0,.973,.92],.151,brass,.11,4);
    for(let i=-2;i<=2;i++)rod([0,1,-.31],[i*.177,.52,-.91],.127,0x454870)
   }else if(flyingBug){
    for(let j=0;j<4;j++)ball(0,1-j*.049,-.115*j,.29-j*.031,.275-j*.036,.112,j%2?ebony:brass);
    rod([0,.91,-.3],[0,.62,-.831],.119,ebony)
   }
   for(let s of sides){
    rod([s*.139,1.32,.2],[s*.345,1.686,.199],flyingBug?.023:.112,c);
    for(let j=0;j<3;j++)rod([s*.13,.846,.082*j],[s*.236,.579,.155*j],.039,brass);
    if(kind==='bat')rod([s*.106,1.022,.487],[s*.098,.883,.531],.04,ivory)
   }
  }else if(kind==='mimic'){
   for(let s of sides)for(let j=0;j<2;j++){
    const y=.19+.33*j;
    rod([-.56,y,.31*s],[.56,y,.31*s],.233,0x95542f,1,4);
    ball(s*.412,.24,.059,.158,.251,.438,brass)
   }
   ball(0,.64,0,.57,.148,.394,0x5a1725);
   for(let i=-3;i<=3;i++)rod([i*.142,.514,.394],[i*.14,.839-.061*(i%2),.435],.059,ivory);
   f.curve([[0,.62,.286],[0,.73,.583],[.19,.28,.724]],.091,0xc74f55,24);
   eyes(.545,.401,.31,.052)
  }else if(kind==='lantern'||kind==='seer'||kind==='sovereign'){
   const seer=kind==='seer',regal=kind==='sovereign',h=regal?1.8:1.37,c=seer?0x834e9f:regal?0x9e303b:0x4797aa;
   ball(0,h,0,.396,.473,.401,c);
   ball(0,h,.203,.343,.31,.296,ebony);
   if(seer)glow(0,h+.087,.467,.104,0xf2a5fa);else eyes(h+.043,.445);
   for(let j=-3;j<=3;j++){
    const x=j*.106;
    rod([x,h-.201,.038],[x*1.65,.244+.129*(j%2),-.29],.163,c,.103);
    if(seer)f.curve([[x,h-.081,.43],[x*.88,.968,.469],[x*1.24,.751+.093*sin(j),.63]],.049,c,24);
    if(regal)rod([x,h+.283,.222],[x*1.17,h+.629-.064*abs(j),.23],.104,brass)
   }
   if(!seer)glow(0,h-.489,.175,.142,accent);
   if(regal)for(const s of sides)ball(s*.492,1.372,0,.34,.313,.377,brass)
  }else{
   const cap=kind==='cap',imp=kind==='imp',titan=kind==='titan',c=cap?0xd7ba84:imp?0xcb4437:titan?0x596080:0x8b995c;
   const h=cap?.749:imp?1.047:1.42;
   ball(0,h-.25,0,.442,h*.43,.346,c);
   ball(0,h+.07,.049,.406,.379,.33,c);
   if(cap){
    ball(0,1.094,0,.732,.324,.71,0xc24433);
    for(let j=0;j<9;j++)ball(.412*sin(j*2.4),1.342,.411*cos(j*2.4),.087,.052,.102,ivory)
   }else for(let s of sides){
    rod([.241*s,h+.21,.05],[s*.457,h+.689,-.125],.116,imp?ebony:ivory);
    if(titan)for(let j=0;j<4;j++)rod([s*.474,h-.245,0],[s*(.36+j*.153),h+.45-j*.11,-.187],.125,accent);
    if(imp)rod([s*.268,h+.084,0],[s*.633,h+.241,0],.094,c)
   }
   if(kind==='cyclops'||titan){ball(0,h+.102,.325,.188,.156,.076,ebony);glow(0,h+.11,.382,.109,accent)}
   else eyes(h+.072,.319);
   for(let s of sides){
    rod([s*.234,h*.59,0],[s*.262,.12,0],.184,c,.77);
    ball(s*.262,.117,.074,.185,.128,.261,tint(c,.71))
   }
  }
 });
 if(kind==='mimic')model('lid',(ball,rod)=>{
  ball(0,.182,.334,.639,.218,.479,0x97502e);
  for(const s of sides)ball(s*.434,.182,.334,.077,.237,.49,brass);
  for(let j=-3;j<=3;j++)rod([j*.142,.098,.696],[j*.144,-.128,.694],.065,ivory)
 },0,.723,-.336,(m,t,w,v)=>m.rotation.x=-.45+.082*sin(t*3)-w*.29+.48*v);
 if(kind==='scorpion')model('tail',(ball,rod)=>{
  for(let i=0;i<8;i++)ball(0,.57*sin(i*.351),-.53*sin(i*.66),.095,.114,.121,i%2?0x696597:0x4c405b);
  rod([0,.395,.511],[0,.151,.716],.129,accent)
 },0,.686,-.446,(m,t,w,v)=>m.rotation.x=.13*sin(t*2)+v*.76-w*.48);
 if(['imp','cap','titan','cyclops','crab','scorpion','sovereign'].includes(kind))for(const s of sides){
  const claw=kind==='crab'||kind==='scorpion',small=kind==='imp'||kind==='cap';
  model('arm'+s,(ball,rod)=>{
   const c=claw?(kind==='crab'?0xbf4331:0x666790):small?0xbf6944:kind==='cyclops'?0x899364:0x596080;
   rod([0,0,0],[s*.181,-.24,.305],.142,c,.834);
   ball(s*.189,-.269,.366,.193,.205,.233,c);
   if(claw)for(let j of sides)rod([s*.179,-.26,.408],[s*.235,-.253+.181*j,.756],.12,c);
   else if(!small)ball(s*.192,-.404,.42,.211,.142,.206,accent)
  },s*.432,claw?.628:small?.69:1.245,claw?.19:.024,(m,t,w,v)=>m.rotation.x=sin(t*2+s)*.12+.4*w-.96*v)
 }
 return {body,joints}
}
function makeMonster(a,key){
 const shape=formsByHunt[key],rank=bestiary[key][0],accent=bestiary[key][2];
 const rig=monsterRig(a.root,shape,accent);
 a.body.removeFromParent();a.body=rig.body;a.joints=rig.joints;a.shape=shape;
 a.bodyMeshes=rig.body.children;a.rat=a.slime=false;a.boss=rank>=90||shape==='hydra';
 a.scale=.98+rank*.0033;a.root.scale.setScalar(a.scale);a.height=beasts[shape][1];
 a.head=group(a.root,0,a.height-.13,0);a.r=.47
}
function animateMonster(a,t,wind,swing){
 const float=flying.has(a.shape);
 a.body.position.y=(float?.123:.027)*sin(t*(float?3:4))+.11*wind;
 a.body.position.z=.297*swing-.113*wind;
 a.body.rotation.y=.105*sin(t*1.88);
 a.body.rotation.x+=.33*swing-.18*wind;
 for(const [m,move] of a.joints)move(m,t,wind,swing)
}


// A single offscreen render gives the UI the same silhouettes as the world.
// Keep the art on integer pixels, including a one-pixel outline.
function paintBestiary(){
 const entries=[],atlas=new T.Scene(),cols=6,tile=52;
 const add=(rig,angle,tilt,output)=>{
  const n=entries.length;
  rig.rotation.set(tilt,angle,0,'XYZ');
  rig.updateMatrixWorld(true);
  const box=new T.Box3().setFromObject(rig,true),size=box.getSize(new V()),center=box.getCenter(new V());
  const scale=.866/max(.01,size.x,size.y);
  rig.position.copy(center).multiplyScalar(-scale);rig.scale.setScalar(scale);
  rig.position.x+=n%cols+.5;rig.position.y+=floor(n/cols)+.5;
  atlas.add(rig);entries.push(output)
 };
 for(const key of tracks.fish){
  const t=jobs[key],id=t.out,fish=lakeAnimal(new T.Group(),id);
  const yaw=({frog:-.45,ray:-.48,lobster:-.67,pyreshell:-.12,shrimp:-1.22})[id]??-1.29;
  add(fish,yaw,({frog:.32,ray:1.02,pyreshell:1.14,lobster:1.04,shrimp:.5})[id]??.28,t.img)
 }
 let i=230;
 for(const shape of Object.keys(beasts)){
  const key=Object.keys(formsByHunt).find(id=>formsByHunt[id]===shape);
  const rig=monsterRig(new T.Group(),shape,bestiary[key][2]);
  for(const [m,pose] of rig.joints)pose(m,.067,0,0);
  for(const id in formsByHunt)if(formsByHunt[id]===shape)jobs[id].img=i;
  add(rig.body,-.56,.31,i++)
 }
 const rows=Math.ceil(entries.length/cols),width=cols*tile,height=rows*tile;
 const camera=new T.OrthographicCamera(0,cols,rows,0,.02,20);
 camera.layers.set(1);camera.position.z=6;
 const rt=new T.WebGLRenderTarget(width,height);
 const data=new Uint8Array(4*width*height),old=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha();
 spritePass.value=2;renderer.setClearColor(0,0);renderer.setRenderTarget(rt);
 renderer.clear();renderer.render(atlas,camera);renderer.readRenderTargetPixels(rt,0,0,width,height,data);
 renderer.setRenderTarget(null);renderer.setClearColor(old,alpha);spritePass.value=0;rt.dispose();
 const c=document.createElement('canvas');c.width=c.height=tile;
 const ctx=c.getContext('2d'),pic=ctx.createImageData(tile,tile);
 let css='';
 entries.forEach((img,j)=>{
  const sx=j%cols*tile,sy=floor(j/cols)*tile;
  pic.data.fill(0);
  for(let y=1;y<tile-1;y++)for(let x=1;x<tile-1;x++){
   const source=4*(sx+x+(sy+tile-1-y)*width),dest=4*(x+y*tile);
   if(data[source+3])pic.data.set(data.subarray(source,source+4),dest);
   else if(data[source+7]||data[source-1]||data[source+3-4*width]||data[source+3+4*width])pic.data.set([12,10,23,255],dest)
  }
  ctx.putImageData(pic,0,0);
  css+='.art.a'+img+'{background-image:url('+c.toDataURL()+');background-size:100%;image-rendering:pixelated}';
  if(j<tracks.fish.length){
   // A copper serving dish and a toasted palette distinguish a cooked catch.
   const meal=jobs[jobs[tracks.fish[j]].recipe],plate=document.createElement('canvas');
   plate.width=plate.height=tile;
   const p=plate.getContext('2d');p.imageSmoothingEnabled=false;
   for(const [y,r,hue] of [[34,12,'#151322'],[33,11,'#ae5a2b'],[30,11,'#ffc45a'],[30,9,'#542b28']]){
    for(let v=-r;v<=r;v++){const w=round((hue==='#542b28'?20:24)*Math.sqrt(1-v*v/(r*r)));p.fillStyle=hue;p.fillRect(26-w,y+v,w*2+1,1)}
   }
   for(let i=0;i<pic.data.length;i+=4)if(pic.data[i+3]&&pic.data[i]+pic.data[i+1]>55){
    const light=(pic.data[i]+pic.data[i+1]+pic.data[i+2])/3;
    pic.data[i]=light*1.24+44;pic.data[i+1]=light*.91;pic.data[i+2]=light*.55
   }
   ctx.putImageData(pic,0,0);
   if(meal.id==='cookfrog'){p.fillStyle='#e7b874';for(let i=0;i<41;i++)p.fillRect(6+i,39-i*.64,3,3)}
   p.drawImage(c,4,0,44,44);
   css+='.art.a'+meal.img+'{background-image:url('+plate.toDataURL()+');background-size:100%;image-rendering:pixelated}'
  }
 });
 itemStyle.textContent+=css
}

