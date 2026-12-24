// Outdoor maps have their own terrain, horizon, cover and light clusters.
function wildMap(){
 const zone=S.zone,forest=zone===9,cave=zone===10,grave=zone===11;
 const R={x:0,z:0,i:zone,style:cave?2:3};
 rooms=[R];gate={open:false,z:110};theme=themes[cave?1:2];uniforms.cold.value=forest?1.07:1.18;
 const nearSite=(x,z)=>siteSets[zone].some(([,u,v])=>hypot(x-u,z-v)<2.28);
 const soil=cave?0x485269:grave?0x4c4c57:0x314835;
 const flame=(x,z,c=0xff973a)=>{
  const g=group(level,x,0,z),b=new Batch();
  b.cyl(0,.54,0,.138,1.12,iron,1);b.cyl(0,1.12,0,.18,.31,copper,1,8,1.78);b.bake(g);
  fire(g,0,1.28,0,.93);block(x,z,.28)
 };
 function rock(b,x,z,w,h,clr){
  b.gem(x,h*.28,z,w,h,w*.92,clr,0,.08,rnd(),.08)
 }
 function pine(x,z,h){
  if(x+z>0&&Math.max(Math.abs(x),Math.abs(z))>=20)h*=.64;
  if([[-8,4],[-5,-7],[7,-6]].some(([u,v])=>abs(x-z-u+v)<3&&x+z>u+v&&x+z-u-v<2*h))h*=.28;
  if(siteSets[zone].some(([key,u,v])=>Math.abs(x-z-u+v)<2.6&&x+z>u+v&&x+z-u-v<1.98*h))h*=.49;
  const g=chunk(x,z,1),b=new Batch(),q=range(.28,.59);
  b.rod([0,0,0],[.08,h,0],q,0x4a3225,7,8,.23);
  for(let i=0;i<6;i++){
   let a=i*1.047;b.rod([0,.66,0],[cos(a)*q*2.38,.05,sin(a)*q*2.38],q*.48,0x4c3025,7,6,.11)
  }
  for(let j=0;j<5;j++){
   let w=(1-j*.13)*h*.305,y=h*(.43+j*.124);
   b.cyl(0,y,0,w,h*.41,tint(0x214436,.71+j*.066),4,8,.035,0,rnd(),0);
   for(let k=0;k<7;k++){
    let a=k*tau/7+j;
    b.gem(w*.63*sin(a),y-.141*h,w*.63*cos(a),w*.74,.22*h,w*.66,tint(0x285238,range(.52,.99)),4,.3*cos(a),a,-.32*sin(a))
   }
  }
  b.bake(g);block(x,z,.53)
 }
 function crystal(x,z,h){
  let g=chunk(x,z,1),b=new Batch();
  for(let j=0;j<9;j++){
   let a=j*tau/9,w=range(.12,.33),s=range(.26,1)*h;
   let p=[.83*cos(a),s,.83*sin(a)];
   b.rod([.23*cos(a),0,.23*sin(a)],p,w,j%2?0x266795:0x337183,1,5,.68);
   b.rod(p,[p[0]*1.17,s+.36,p[2]*1.17],w*.73,j%2?0x68dcff:0x49a4c0,5,5,.025)
  }
  b.bake(g);block(x,z,.72);lights.push({x,z,y:h*.72,c:0x3fb9f2,p:6,r:5})
 }
 function tomb(x,z,own=false){
  const b=new Batch(),g=chunk(x,z,own?0:1);
  b.stone(0,.135,0,1.18,.24,.64,0x615b61);
  b.stone(0,.83,0,.86,1.37,.29,0x75727c);
  b.gem(0,1.43,0,.955,.68,.312,0x777078);
  b.box(0,1.12,.164,.076,.51,.051,own?0xffda77:0x3a3537,own?5:0);
  b.box(0,1.22,.166,.36,.077,.05,own?0xffcf74:0x332930,own?5:0);
  for(let j=0;j<3;j++)b.box(0,.78-j*.09,.157,.46-.055*j,.03,.03,0x38313a);
  for(let k of [-1,1]){b.gem(k*.48,.12,.26,.31,.29,.3,0x283c25);if(own){candleCluster(b,k*.61,.17,.36,4);candleLight(g,k*.61,.61,.36)}}
  b.bake(g);block(x,z,.54)
 }
 const d=districts[zone],floorAt=(x,z)=>tiles.get(id(x,z));
 // Irregular chambers with a guaranteed open approach to each exit.
 for(const [i,[X,Z]] of d.centers.entries()){
  const rx=i?10+i%3:12,rz=i?11+(i+zone)%2:12;
  for(let a=-13;a<=13;a++)for(let b=-13;b<=13;b++){
   const x=X+a,z=Z+b,rag=.06*sin(x*.91+z*.52)+.045*cos(x*.55-z*.78);
   if((abs(a/rx)**(grave?5:2.6)+abs(b/rz)**(grave?5:2.6))>1+rag)continue;
   tiles.set(id(x,z),{x,z,i:zone,h:0,region:i,path:hypot(a,b)<2})
  }
 }
 for(const edge of d.edges){
  const [x,z]=d.centers[edge[0]],[u,v]=d.centers[edge[1]],dx=Math.sign(u-x),dz=Math.sign(v-z);
  for(let j=0;j<=d.step;j++)for(let k=-2;k<=2;k++){
   const X=x+j*dx+k*dz,Z=z+j*dz-k*dx;
   const t=floorAt(X,Z)||{x:X,z:Z,i:zone,h:0,bridge:true};
   if(abs(k)<=1)t.path=true;
   tiles.set(id(X,Z),t)
  }
  if(cave){
   const g=group(level,x,0,z),b=new Batch();g.rotation.y=dx?dx*PI/2:dz===1?0:PI;
   for(let j=2;j<d.step-1;j++){
    b.box(0,.018,j,1.83,.078,.205,wood,7);
    for(const s of [-1,1])b.box(s*.56,.067,j,.081,.053,1.02,steel,1)
   }
   for(let j of [9,d.step-9]){
    for(const s of [-1,1]){
     b.cyl(s*2,1.67,j,.18,3.4,wood,7,7);
     b.rod([2*s,2.17,j],[.88*s,3.36,j],.12,wood,7,6);
     for(let h of [.42,2.9])b.cyl(s*2,h,j,.206,.14,iron,1,8);
     block(x+dx*j+dz*2*s,z+dz*j-dx*2*s,.28)
    }
    b.box(0,3.37,j,4.7,.32,.5,wood,7)
   }
   b.bake(g)
  }
  const h=floor(d.step/2);
  for(let s of [-1,1])flame(x+dx*h+dz*2*s,z+dz*h-dx*2*s)
 }
 if(forest)buildPonds();
 const bins=new Map(),reserved=(x,z)=>forest&&ponds.some(p=>p.radius(x,z)<1.23||p.spots.some(s=>hypot(x-s.stand.x,z-s.stand.z)<2))||nearSite(x,z)||hypot(x,z)<3.6||[[-8,4],[-5,-7],[7,-6]].some(([a,b])=>hypot(a-x,b-z)<2.5);
 const edgeCells=new Map();
 for(const t of tiles.values()){
  const {x,z,path,bridge}=t,key=id(floor(x/9),floor(z/9));
  if(!bins.has(key))bins.set(key,{base:new Batch(),detail:new Batch()});
  const {base,detail}=bins.get(key);
  let edge=false;
  for(const [a,b] of dirs.slice(0,4))if(!floorAt(x+a,z+b)){
   edge=true;edgeCells.set(id(x+a,z+b),[x+a,z+b])
  }
  const h=edge?.96:.52;
  base.box(x,-h/2-.016,z,1.012,h,1.012,tint(path?cave?0x6e584d:grave?0x706968:0x654e38:soil,range(.86,1.09)),3);
  if(path&&grave)detail.stone(x,-.062,z,.978,.133,.97,tint(0x655f61,range(.72,1.08)),.045,6);
  if(bridge&&!cave)detail.box(x,.003,z,.94,.058,.94,grave?0x827675:0x58402d,grave?0:7);
  if(!path&&!bridge&&!reserved(x,z)&&!solid.has(id(x,z))){
   if(forest&&rnd()<.038)pine(x,z,range(3,6.4));
   if(cave&&rnd()<.047){
    if(rnd()<.21)crystal(x,z,range(1.44,2.72));
    else{rock(detail,x,z,1.34,range(.87,2.24),0x4b4e67);block(x,z,.54)}
   }
   if(grave&&x%4===0&&z%4===0){if(rnd()<.19)pine(x,z,range(3,5));else tomb(x,z)}
  }
  if(forest&&ponds.some(p=>p.radius(x,z)<1.05))continue;
  for(let j=0;j<3;j++){
   const a=x+range(-.47,.47),b=z+range(-.47,.47);
   if(cave||path||j===0)detail.box(a,.009,b,range(.048,.219),range(.018,.074),.119,tint(path?0x937550:cave?0x727090:0x586d42,range(.4,1.17)),0,0,rnd()*3);
   else detail.rod([a,0,b],[a+.04,range(.08,.235),b-.03],.041,tint(grave?0x4b563f:0x477239,range(.62,1.22)),4,3,.04)
  }
 }
 for(const {base,detail} of bins.values()){base.bake(level,false).layers.set(3);detail.bake(level,false)}
 bins.clear();
 let rim=new Batch(),n=0;
 for(const [x,z] of edgeCells.values()){
  const back=floorAt(x+1,z)||floorAt(x,z+1),high=back?1:.33;
  if(cave)rock(rim,x,z,range(1.65,2.75),range(2.2,5.34)*high,tint(0x484963,range(.61,1.11)));
  else if(forest&&rnd()<.245||grave&&rnd()<.072)pine(x,z,range(3.1,6.32)*(back?1:.56));
  else rock(rim,x,z,range(1.06,1.86),range(.48,1.8)*high,tint(grave?0x514958:0x304333,range(.72,1.04)));
  if(++n%58===0){rim.bake(level);rim=new Batch()}
 }
 rim.bake(level);
 for(const [i,[X,Z]] of d.centers.entries()){
  for(const [a,b] of [[-4,-4],[4,4],[-4,4],[4,-4]]){
   const x=X+a,z=Z+b;
   if(!reserved(x,z)&&!solid.has(id(x,z))&&!floorAt(x,z)?.path)flame(x,z)
  }
  if(cave){
   const circle=new Batch();
   circle.cyl(X,.017,Z,1.66,.067,iron,1,16);
   circle.cyl(X,.055,Z,1.52,.035,0x49392f,7,16);
   for(let j=0;j<16;j++){
    const a=j*PI/8;
    circle.box(X+1.58*sin(a),.057,Z+1.58*cos(a),.57,.043,.11,steel,1,0,a,0);
    circle.cyl(X+1.32*sin(a),.097,Z+1.32*cos(a),.043,.044,copper,1,5);
   }
   for(let s of [-1,1])circle.box(X+s*.56,.094,Z,.085,.07,2.86,steel,1);
   circle.bake(level,false)
  }
  if(cave||forest)lights.push({x:X,z:Z,y:3,c:cave?0x779ddf:0x73b995,p:9,r:8});
  if(forest){
   const b=new Batch();
   for(let j=0;j<96;j++)b.gem(X+range(-10,10),range(.27,1.82),Z+range(-10,10),.052,.068,.043,j%2?0xfddc63:0xa2c882,5);
   b.bake(level,false)
  }
  if(grave){
   const b=new Batch();
   for(const k of [-1,1])for(let j=2;j<=6;j++){
    const x=X+j*k,z=Z-8;
    if(!floorAt(x,z)||reserved(x,z)||solid.has(id(x,z)))continue;
    for(let h of [.39,1.54])b.box(x,h,z,1.01,.081,.075,iron,1);
    for(let q of [-.36,0,.36]){
     b.cyl(x+q,1,z,.034,2,iron,1,5);b.cyl(x+q,2.09,z,.093,.22,steel,1,5,0)
    }
    block(x,z,.28)
   }
   b.bake(level)
  }
 }
 if(grave){
  tomb(0,-1,true);
  const plot=new Batch();plot.box(0,.032,.04,1.35,.085,1.84,0x382a26,3);plot.bake(level);
  lights.push({x:0,z:-1,y:1.6,c:0x6dbfff,p:8,r:5})
 }
 for(const [,x,z] of siteSets[zone])lights.push({x,z,y:2.65,p:9,r:6,c:cave?0x81c6ff:grave?0xa2abbf:0xb4e1ac});
 uniforms.style.value=cave?1:2
}
function buildGathering(job,b,root){
 if(job==='mushroom'){
  for(let j=0;j<16;j++){
   let x=range(-1,1),z=range(-.8,.8),h=range(.37,1.1);
   b.cyl(x,h*.48,z,.079,h,0xcfbc9c,4);b.cyl(x,h,z,.27,.25,0xb54324,4,8,.31);
   b.gem(x,h+.12,z,.16,.061,.135,0xffdd87,5)
  }
 }else if(job==='quarry'){
  for(let j=0;j<9;j++)b.stone(range(-.54,.54),j*.15,range(-.4,.4),1.48,.24,1.09,tint(0x7d7888,range(.55,1.17)))
 }
}

