// A skinned outline is swept through cross-sections to form curved organic parts.
// Join the individual surfaces in one buffer per moving bone.
const armor=0x777d7b,oldGold=0xb48b4c,hide=0x40251b,soot=0x17191b,mail=0x464644,linen=0x6f756f,
 skin=0xb37653,beard=0x963913,hood=0x263f3c,crimson=0x7c1d17,paleBone=0xb9a689;
const sculptCache=new Map(),ballGeo=new T.SphereGeometry(1,10,7),tinyGeo=new T.SphereGeometry(1,6,4);
const pointV=a=>new V(...a);
class Form {
 constructor(){this.p=[];this.n=[];this.co=[];this.ix=[]}
 vertex(p,n,c,m){
 this.p.push(p.x,p.y,p.z);this.n.push(n.x,n.y,n.z);this.co.push(...color(c),m)}
 mesh(g,x,y,z,w,h,d,c,m=4,rx=0,ry=0,rz=0){
 let q=rx.isQuaternion?rx:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ'));
 let i0=this.p.length/3,p=new V(),n=new V(),v=new V(w,h,d);
 for(let j=0;j<g.attributes.position.count;j++){
 p.fromBufferAttribute(g.attributes.position,j).multiply(v).applyQuaternion(q);p.x+=x;p.y+=y;p.z+=z;
 n.fromBufferAttribute(g.attributes.normal,j).divide(v).normalize().applyQuaternion(q);
 this.vertex(p,n,c,m)}
 if(g.index){for(let k of g.index.array)this.ix.push(i0+k)}else for(let i=0;i<g.attributes.position.count;i++)this.ix.push(i+i0);
 return this}
 ball(x,y,z,w,h,d,c,m=4,rx=0,ry=0,rz=0){return this.mesh(max(w,h,d)<.062?tinyGeo:ballGeo,x,y,z,w,h,d,c,m,rx,ry,rz)}
 stick(a,b,r,c,m=4,k=1,N=10){
 N=r<.035?min(N,6):N;let from=pointV(a),to=pointV(b),axis=to.clone().sub(from),mid=from.add(to).multiplyScalar(.5),len=axis.length();
 if(len>.00001)this.mesh(shapes['stick'+k+':'+N]??=new T.CylinderGeometry(k,1,1,r<.035?min(N,6):N),...mid.toArray(),r,len,r,c,m,new T.Quaternion().setFromUnitVectors(up,axis.normalize()));
 return this}
 curve(path,r,c,m=4,steps=8,segments=6){
 let g=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(pointV)),max(4,Math.ceil(steps*.78)),r,r<.026?4:segments,false);
 this.mesh(g,0,0,0,1,1,1,c,m);g.dispose();return this}
 patch(nx,ny,fn,c,m,reverse=false,both=false){
 let off=this.p.length/3;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
 let u=i/nx,v=j/ny,p=fn(u,v),a=fn(u+.0006,v).sub(fn(u-.0006,v)),b=fn(u,v+.0006).sub(fn(u,v-.0006));
 let norm=a.cross(b).normalize().multiplyScalar(reverse?-1:1);
 this.vertex(p,norm,typeof c=='function'?c(u,v):c,m);
 if(i&&j){let k=off+j*(nx+1)+i,t=k-nx-1;
 if(!reverse||both)this.ix.push(t-1,t,k,t-1,k,k-1);
 if(reverse||both)this.ix.push(k,t,t-1,k-1,k,t-1)}}
 return this}
 loft(sections,c,m=4,n=18,fold=null,steps=2){
 const last=sections.length-1;
 function section(v,k){
 let t=clamp(v,0,1)*last,i=min(last-1,floor(t)),s=t-i;
 let get=j=>sections[clamp(j,0,last)][k]||0,A=get(i-1),B=get(i),C=get(i+1),D=get(i+2);
 return B+.5*s*((C-A)+s*((2*A-5*B+4*C-D)+s*(3*B-3*C+D-A)))}
 return this.patch(n,last*steps,(u,v)=>{
 let a=u*tau,f=fold?fold(a,v):1;
 return new V(section(v,3)+section(v,1)*sin(a)*f,section(v,0),section(v,4)+section(v,2)*cos(a)*f)},c,m)}
 ring(x,y,z,w,d,r,c,m=1,N=18){
 return this.patch(N,4,(u,v)=>new V(x+(w+r*cos(tau*v))*sin(tau*u),y+r*sin(tau*v),z+(d+r*cos(tau*v))*cos(tau*u)),c,m)}
 build(){
 let g=new T.BufferGeometry();
 for(let [k,v,size] of [['position',this.p,3],['normal',this.n,3],['pigment',this.co,4]])g.setAttribute(k,new T.Float32BufferAttribute(v,size));
 g.setIndex(this.ix);return g}
}
function part(parent,tag,make,x=0,y=0,z=0){
 let geo=sculptCache.get(tag);
 if(!geo){
 let f=new Form();make(f);geo=f.build();geo.userData.shared=true;sculptCache.set(tag,geo)}
 let mesh=new T.Mesh(geo,shader);mesh.castShadow=true;mesh.receiveShadow=true;
 mesh.position.set(x,y,z);parent.add(mesh);return mesh}
function boneShaft(f,a,b,r){
 f.stick(a,b,r*.68,paleBone,4,.74);
 for(let p of [a,b])f.ball(...p,r,r*1.14,r,paleBone)}
function metalBand(f,y,w,d,h,c=oldGold,z=0,x=0){
 f.loft([[y-h/2,w*.95,d*.95,x,z],[y-.34*h,w,d,x,z],[y+.34*h,w,d,x,z],[y+h/2,w*.95,d*.95,x,z]],c,1,16,null,1)}
function legForm(f,k,H,idx){
 if(H)return mageLeg(f,idx);
 if(H){
 if(idx===0){
 f.loft([[-.46,.071,.072],[-.355,.086,.085,0,.011],[-.27,.089,.091],[-.165,.104,.114,0,-.01],[-.08,.108,.125],[-.01,.09,.111],[.04,.063,.084]],0x423934,3,16,(a,t)=>1+.046*sin(6*a+9*t));
 f.ball(0,-.427,.042,.089,.107,.067,armor,1);metalBand(f,-.37,.088,.103,.032,hide);
 f.ball(0,-.414,.105,.048,.065,.014,oldGold,1);
 }else if(idx==1){
 f.loft([[-.456,.059,.069],[-.41,.067,.079],[-.32,.064,.075],[-.203,.087,.096,0,-.019],[-.12,.082,.093,0,-.013],[-.049,.074,.076],[0,.073,.079]],hide,3);
 f.loft([[-.363,.063,.079,0,.008],[-.318,.069,.084,0,.007],[-.13,.087,.106,0,-.008],[-.092,.09,.099]],0x585d5c,1,12);
 f.curve([[0,-.356,.091],[0,-.241,.096],[0,-.1,.103]],.008,oldGold,1);
 for(let y of [-.079,-.335,-.382])metalBand(f,y,y<-.3?.075:.093,y<-.3?.089:.102,.026,y<-.36?hide:oldGold);
 }else{
 f.ball(0,-.012,.034,.079,.095,.132,hide,3,-.33);
 f.ball(0,-.046,.106,.085,.063,.139,0x513427,3);
 f.ball(0,-.088,.076,.087,.028,.178,0x1d1512,3);
 f.ball(0,-.044,.193,.075,.049,.062,armor,1);
 for(let j=0;j<3;j++)f.stick([-.041,.022-j*.012,.082+j*.026],[.04,.02-j*.012,.095+j*.026],.007,0x261911,3)}
 }else if(idx==0){
 boneShaft(f,[0,-.025,0],[0,-.44,0],.047);
 f.ball(0,-.421,.031,.064,.057,.047,paleBone)
 }else if(idx===1){
 boneShaft(f,[0,-.019,0],[0,-.434,.005],.04);
 boneShaft(f,[.042*k,-.034,-.012],[.031*k,-.431,-.012],.023);
 for(let j of [-.141,-.318])metalBand(f,j,.064,.058,.031,patina);
 f.ball(0,-.236,.029,.066,.147,.041,0x514940,1)
 }else{
 f.ball(0,-.044,0,.054,.056,.071,paleBone);
 for(let j=-2;j<=2;j++)boneShaft(f,[j*.014,-.047,.006],[j*.033,-.088,.173-.014*abs(j)],.018)}
}
function armForm(f,k,H,B,idx){
 if(H)return mageArm(f,k,idx);
 if(idx===0){
 if(H){
 f.loft([[-.345,.061,.055],[-.252,.069,.074],[-.217,.076,.085],[-.122,.087,.095],[0,.072,.082]],mail,11,18);
 f.ball(.02*k,.002,0,.124,.117,.15,0x687175,1);
 for(let j=0;j<3;j++){
 f.ball((.028+j*.01)*k,-.066*j,0,.113-j*.008,.077,.145-j*.013,0x676764,1);
 f.ring(.025*k,-j*.066-.028,0,.108-j*.009,.135-.014*j,.011,oldGold);
 f.ball(.131*k,-j*.066,0,.014,.016,.016,oldGold,1)}
 }else{
 boneShaft(f,[0,0,0],[0,-.337,.003],.04);f.ball(0,-.012,0,.102,.09,.119,0x4a4541,1);
 f.ring(0,-.043,0,.094,.109,.012,patina);
 if(B)for(let j=-1;j<=1;j++)f.stick([k*.068,.021,j*.069],[k*.18,.178,j*.105],.032,bone,4,.012)}
 }else if(idx==1){
 if(H){
 f.loft([[-.32,.058,.063],[-.247,.058,.063],[-.158,.066,.069],[-.101,.079,.084],[-.058,.079,.082],[0,.068,.072]],hide,3);
 for(let i=0;i<3;i++)metalBand(f,-.1-i*.064,.082-.009*i,.086-.01*i,.043,i==1?armor:oldGold);
 f.ball(k*.052,-.155,.022,.033,.111,.05,armor,1)
 }else{
 for(let j of [-1,1])boneShaft(f,[j*.023,0,0],[j*.016,-.307,.008*j],.022);
 metalBand(f,-.209,.049,.049,.079,0x604937)}
 }else{
 let c=H?0x4f3123:paleBone;
 f.ball(0,0,-.023,.066,.076,.061,c);
 for(let j=0;j<4;j++)f.ball(0,-.048+j*.032,.029,.064,.021,.039,c);
 f.ball(-k*.05,.041,.014,.029,.031,.064,c,4,-.43);
 if(H)metalBand(f,-.068,.065,.062,.014,patina)}
}

function skullForm(f){
 f.loft([[-.006,.041,.04,0,.068],[.015,.069,.068,0,.053],[.053,.082,.069,0,.051],[.106,.089,.104,0,.02],[.147,.114,.137],[.217,.108,.119],[.26,.068,.092],[.269,.0005,.0005]],paleBone,4);
 f.ball(0,.056,.127,.071,.018,.013,0x221910,4);
 for(let k of [-1,1]){
 f.ball(.043*k,.131,.12,.043,.041,.028,0x1e1813,4,.11,k*.16);
 f.ball(.046*k,.128,.147,.017,.011,.01,0xff7025,5);
 f.ball(.044*k,.13,.155,.009,.007,.008,0xffdf80,5);
 f.ball(.052*k,.17,.122,.055,.017,.024,paleBone,4,0,0,k*.236);
 f.ball(.082*k,.097,.099,.026,.023,.033,paleBone);
 f.curve([[.047*k,.104,.126],[.088*k,.09,.083],[.097*k,.127,.019]],.014,paleBone);
 f.curve([[.048*k,.011,.094],[.077*k,.024,.038],[.092*k,.092,.014]],.014,paleBone)}
 f.ball(0,.095,.129,.016,.023,.019,0x36251c);
 for(let i=-4;i<=4;i++)for(let j=0;j<2;j++)f.ball(i*.013,.047+j*.017,.137-i*i*.0011,.006,.011,.009,paleBone)}
function skeletonBody(f,B){
 for(let j=0;j<17;j++)f.ball(0,.048+j*.039,-.075+.097*(j/16)**4,.034,.023,.033,paleBone);
 for(let k of [-1,1]){
 f.ball(k*.095,.004,-.012,.092,.103,.071,paleBone,4,0,0,-.38*k);
 f.curve([[0,.002,.062],[k*.082,-.062,.07],[k*.129,.032,.026]],.023,paleBone);
 f.ball(k*.12,.452,-.082,.076,.107,.022,paleBone,4,0,.44*k,.34*k);
 f.curve([[0,.471,.108],[k*.125,.501,.056],[k*.225,.53,0]],.021,paleBone);
 for(let j=0;j<9;j+=2){
 let h=.248+.028*j,r=.14+.048*sin((j+.5)*.369);
 f.curve([[0,h,-.082],[k*r*.674,h+.017,-.083],[k*r,h+.019,0],[k*r*.66,h-.018,.108],[k*max(.006,.114-j*.021),h-.05,.129]],.016,paleBone,4,9,5)}
 for(let j=0;j<4;j++){
 let x=k*(.023+j*.044),z=.14-.017*j;
 f.stick([x,.072,z],[x*1.18,-.118+.036*cos(3*j),z+.021],.027,0x482e20,3,.65,6);
 f.ball(x,.027,z+.025,.011,.011,.01,copper,1)}}
 f.stick([0,.245,.124],[0,.479,.109],.021,paleBone);
 metalBand(f,.067,.184,.141,.058,0x613a22);
 f.curve([[-.168,.502,.077],[0,.311,.149],[.112,.087,.116]],.024,hide,3);
 if(B){
 f.loft([[.122,.172,.144],[.289,.192,.172],[.411,.246,.182],[.515,.24,.143],[.549,.138,.109]],0x514543,1);
 for(let j of [.201,.238,.276,.312])metalBand(f,j,.184+j*.11,.141+j*.129,.028,patina);
 f.ring(0,.499,.004,.243,.15,.028,oldGold);
 f.ball(0,.434,.186,.056,.061,.029,oldGold,1);
 f.ball(0,.431,.212,.037,.043,.011,0xa52f17,1)}}
function skeletonHead(f,B,variant){
 skullForm(f);
 if(B){
 metalBand(f,.208,.147,.161,.081,oldGold);
 for(let j=0;j<10;j++){
 let a=j*tau/10;
 f.stick([sin(a)*.135,.22,cos(a)*.149],[sin(a)*.182,.393+.051*cos(2*a),cos(a)*.172],.044,oldGold,1,.025,7)}
 for(let k of [-1,1]){
 f.curve([[.11*k,.195,.014],[.188*k,.24,-.071],[.24*k,.33,-.084]],.034,bone);
 f.stick([.24*k,.33,-.084],[.229*k,.466,-.047],.034,bone,4,.017)}
 f.ball(0,.23,.159,.021,.038,.012,0xff6c22,5)
 }else if(variant){
 f.loft([[.171,.128,.154],[.216,.133,.156],[.279,.107,.125],[.322,.047,.055],[.327,.004,.006]],0x5b5b58,1);
 f.ring(0,.182,0,.136,.157,.014,copper);
 f.curve([[0,.175,.159],[0,.294,.111],[0,.334,0],[0,.294,-.114],[0,.18,-.155]],.012,oldGold,1,16);
 for(let k of [-1,1])f.ball(.112*k,.137,.012,.018,.075,.061,armor,1)}
}

function weapon(f,H,B){
 f.stick([0,-.208,0],[0,B?1.003:.159,0],.025,hide,3);
 for(let k=-3;k<=3;k++)f.ring(0,k*.039,0,.026,.025,.006,k==3?oldGold:0x755339);
 f.ball(0,-.209,0,.044,.061,.044,oldGold,1);
 if(B){
 for(let k of [-1,1]){
 f.ball(.14*k,.862,0,.199,.168,.044,armor,1);
 f.curve([[.235*k,.649,0],[.317*k,.878,0],[.245*k,1.086,0]],.023,steel,1);
 f.ball(.165*k,.891,.044,.056,.06,.019,copper,1)}
 f.stick([0,.891,0],[0,1.217,0],.066,steel,1,.019)
 }else{
 f.curve([[-.194,.189,0],[-.128,.142,0],[0,.147,0],[.128,.142,0],[.194,.189,0]],.019,H?oldGold:steel,1,10);
 f.ball(0,.144,0,.057,.053,.037,oldGold,1);
 f.loft([[.147,.053,.022],[.211,.056,.021],[.29,.042,.015],[1.053,.034,.012],[1.186,.001,.001]],H?0xdfe6e5:0xb7afa2,1,4,null,1);
 f.stick([0,.236,.019],[0,.958,.014],.006,0x536067,1);
 if(H)f.stick([-.046,.229,.004],[-.033,1.044,.004],.005,0xa8babc,5);
 }
}
function buckler(f,B){
 f.stick([0,0,.025],[0,0,.089],.313,B?0x661a13:0x553625,7,1,28);
 f.stick([0,0,.061],[0,0,.084],.327,armor,1,1,28);
 f.stick([0,0,.084],[0,0,.096],.286,B?0x5b2019:0x482b20,7,1,28);
 f.ball(0,0,.098,.117,.117,.092,armor,1);
 for(let j=0;j<16;j++){
 let a=tau*j/16;
 f.ball(.309*sin(a),.309*cos(a),.092,.012,.012,.01,oldGold,1);
 if(j%4==0)f.stick([.1*sin(a),.1*cos(a),.098],[.27*sin(a),.27*cos(a),.098],.012,copper,1)}
}
function cloakPanel(f,H){
 let hem=(u,v)=>new V((u-.5)*(.405+.376*v)+.027*v*sin(u*7),-v*(1.117+.085*cos(u*5.2-2.6)+.034*cos(28*u)),
 -.059-.092*v-.058*cos(u*5.72-2.86)-(.025+v*.033)*cos(31.416*u+.66*v));
 f.patch(34,10,hem,(u,v)=>v>.967||u<.035||u>.965?0x906339:tint(H?0x92271c:0x561613,.97-.211*v+.076*sin(u*31.416)),3,true,true);
 for(let u of [.049,.951])f.curve([0,.19,.55,.89,.951].map(t=>hem(u,t).toArray()),.008,copper,1);
 for(let k of [-1,1]){
 f.curve([[0,-.216,-.139],[k*.127,-.412,-.187],[0,-.626,-.157]],.01,oldGold,3);
 f.stick([0,-.226,-.139],[0,-.627,-.167],.011,oldGold,3)}
}
function rig(a){
 let H=a.type=='hero',B=a.boss,s=H?'H':B?'B':'S',t=a.body;
 a.rig=s;a.tunic=part(t,s+'torso',f=>H?mageTunic(f):skeletonBody(f,B));
 let helmet=a.temper>.49;
 a.head=part(t,s+'head'+helmet,f=>H?mageHead(f):skeletonHead(f,B,helmet),0,.614,.018);
 if(H||B)a.cape=part(t,s+'cape',f=>H?mageMantle(f):cloakPanel(f,H),0,.534,-.035);
 for(let k of [-1,1]){
 a.legs.push([0,1,2].map(i=>part(a.root,s+'leg'+k+':'+i,f=>legForm(f,k,H,i))));
 a.arms.push([0,1,2].map(i=>part(t,s+'arm'+k+':'+i,f=>armForm(f,k,H,B,i))))}
 if(!H)a.blade=part(a.arms[0][2],s+'blade',f=>weapon(f,false,B));
 if(H){
 a.hem=part(a.root,'tunicHem',tunicHem);a.brand=group(a.arms[1][2]);if(!a.remote)a.flame=fire(a.g,0,2.1,0,.47,true)
 }else a.guard=part(a.arms[1][2],s+'guard',f=>buckler(f,B));
 a.bodyMeshes=[];a.root.traverse(o=>{if(o.isMesh&&o.material===shader)a.bodyMeshes.push(o)})}
// Two-link inverse kinematics. The bend guide selects the plane of the knee or elbow.
const downAxis=new V(0,-1,0),guide=new V(),endDir=new V(),joint=new V(),axisV=new V();
function aimBone(m,start,end,len){
 m.position.copy(start);axisV.subVectors(end,start);m.scale.y=axisV.length()/len;
 m.quaternion.setFromUnitVectors(downAxis,axisV.normalize())}
function jointPose(parts,start,goal,pole,upper,lower){
 let d=endDir.subVectors(goal,start).length();endDir.normalize();
 d=clamp(d,abs(upper-lower)+.01,upper+lower-.002);
 let x=(upper*upper-lower*lower+d*d)/(2*d);
 guide.copy(pole).addScaledVector(endDir,-pole.dot(endDir)).normalize();
 joint.copy(start).addScaledVector(endDir,x).addScaledVector(guide,sqrt(max(0,upper*upper-x*x)));
 goal.copy(start).addScaledVector(endDir,d);
 aimBone(parts[0],start,joint,upper);aimBone(parts[1],joint,goal,lower);parts[2].position.copy(goal)}
function humanMotion(a,dt){
 const H=a.type=='hero',b=a.body,t=drawTime+(a.temper||0),ph=a.ally?0:a.gait,s=sin(ph),m=min(1,a.speed/3.28),p=a.roll?1-a.roll/.384:0,curl=sin(PI*p),
 attack=a.strike?1-a.strike/a.duration:0,reach=sin(PI*attack),wind=a.bend,side=a.combo==2?-1:1,
 yaw=(H?.32:.53)*side*reach-.43*wind,stun=a.recoil;
 a.root.rotation.y=0;a.root.rotation.x=tau*p;a.root.position.set(0,.802*(1-cos(tau*p))-.12*curl,-.802*sin(tau*p));
 let hips=.949-.064*m*abs(cos(ph))-.221*curl-.062*reach-.052*stun+.006*sin(t*3.1);
 if(a.ally){
 let dive=reach*((a.target?.rat||a.target?.slime) ? .32 : .205);
 a.root.position.y=driftHeight(a,drawTime)-dive;
 hips=.949-.046*stun+.055*wind;
 }
 b.position.set(.027*s*m,hips,0);
 b.rotation.order='YXZ';
 b.rotation.set(.061+.177*m+.246*reach-.219*wind-.24*stun+.924*curl,yaw+.131*s*m,.107*stun+.04*s*m);
 a.head.rotation.set(-.058-.151*m-.15*reach+.16*wind,-.62*b.rotation.y,.042*sin(t*2.3));
 if(H){a.hem.position.copy(b.position);a.hem.rotation.set(.025+.075*m+.36*curl,.07*s*m,.053*m*s)}
 if(a.cape){a.cape.rotation.set(.166+.417*m+.091*m*cos(2*ph)+.12*reach,.068*sin(t*2.6)-.18*yaw,.081*sin(ph)*m);if(a.ally)a.cape.rotation.z=.092*sin(t*2.85)}
 if(a.cape){
 let geo=a.cape.geometry,att=geo.attributes.position;
 if(!geo.userData.rest)geo.userData.rest=att.array.slice();
 let r=geo.userData.rest;
 for(let j=0;j<att.count;j++){
 let x=r[3*j],y=r[3*j+1],z=r[3*j+2],f=y*y*(.32+.68*m);
 att.setXYZ(j,x+.035*f*sin(t*6+y*3),y+.021*f*cos(x*12+t*4),z+.072*f*sin(t*7+y*7+x*5))
 }
 att.needsUpdate=true
 }
 let travel=atan2(a.dx||0,a.dz||0)-a.face;
 for(let i=0;i<2;i++){
 let k=i?1:-1,u=(ph/tau+i/2)%1,foot=a.legs[i],arm=a.arms[i];
 if(!a.ally){
 let step=m*(H?.396:.472)*(u<.5?1-4*u:-cos(tau*(u-.5))),raise=u>.5?m*sin((u-.5)*tau):0;
 let xf=k*(H?.098:.133+.071*(1-m))+.56*step*sin(travel),zf=step*cos(travel)+(H?.073:.151)*k*(1-m)+curl*.404;
 jointPose(foot,new V(.099*k+b.position.x,hips,0),new V(xf,.108+.224*raise+.24*curl,zf),new V(.172*k,0,1),.46,.45);
 foot[2].rotation.set(.52*raise+.35*curl-.061,-.143*k,.007*k);
 }
 let shoulder=new V(.24*k,.494,0),pos;
 if(H&&a.isTrainer&&!(a.remote?a.working:activeSite&&!raids[S.task])){
  trainerArms(a,i,shoulder,ph,m,reach)
 }else if(H&&a.armed){physicalPose(a,i,arm,shoulder,m,ph,attack,reach,curl)}else if(H&&a.kind===2&&(a.remote?!a.working:!activeSite||raids[S.task])){
 // Swing the empty hand opposite its foot while the bow is slung.
 const wrist=new V(k*.323,-.104+.046*m,.076+k*.232*cos(ph)*m);
 jointPose(arm,shoulder,wrist,new V(k*.41,-1,-.42),.344,.321);
 arm[2].rotation.set(.083,0,0)
 }else if(k<0&&H){
 let raising=a.spell=="summon";
 pos=new V(-.411-.07*m,.294+.083*s*m,.285+.068*cos(ph)*m);
 // A solid haft carries the head forward. Keep the wrist on this side
 // of the work surface instead of extending it like a spell cast.
 const held=a.remote?a.held:tool,head=held?.userData.head;
 const strikePoint=head==='wood'?new V(-.416,.32,-.033):head?new V(-.39,.526,.149):new V(-.189,.512,.646);
 pos.lerp(raising?new V(-.444,.962,.166):strikePoint,reach);
 pos.lerp(new V(-.261,.311,.265),curl);
 jointPose(arm,shoulder,pos,new V(-.482,-1,-.36),.344,.321);
 arm[2].rotation.set(raising?-.21:.66*reach,.07,.26);
 if(head)gatheringPose(reach,held)
 }else if(k<0){
 let low=a.ally&&(a.target?.slime||a.target?.rat)?1:0;
 let swipe=side*(attack-.38)*2.82;
 pos=new V(-.371-.051*m,.111+.083*m+.066*s*m,.337+.128*cos(ph)*m);
 pos.lerp(new V(-.451,.774,.121),wind);
 pos.lerp(new V(-.198+.525*sin(swipe),.431+.21*cos(attack*PI)-low*.27,.553*cos(swipe)),reach);
 pos.lerp(new V(-.257,.302,.352),curl);
 jointPose(arm,shoulder,pos,new V(-.451,-1,-.64),.344,.321);
 let rot=lerp(-.819-.083*m,.011,wind);
 arm[2].rotation.set(.069,rot,.04);
 let polar=lerp(1.23+.116*cos(ph)*m,.147,wind);
 let ang=lerp(rot,swipe*1.37,reach);
 a.blade.rotation.order='YXZ';a.blade.rotation.set(lerp(polar,1.57-.403*cos(attack*PI)+low*.57,reach),ang-rot,.021)
 }else if(H){
 pos=new V(.571+.043*sin(ph)*m,.579+.045*sin(t*3.8)+.089*cos(ph)*m,.372-.092*sin(ph)*m);
 pos.lerp(a.spell=="summon"?new V(.47,.95,.12):new V(.517,.54,.221),reach*.84);pos.lerp(new V(.397,.28,.197),curl);
 jointPose(arm,shoulder,pos,new V(.35,-1,-.441),.344,.321);
 arm[2].rotation.set(-b.rotation.x+.201+.126*sin(ph)*m+.549*reach,.127,-.16-.069*cos(ph)*m);
 }else{
 pos=new V(.383,.143+.026*m*s,.313+.068*m*s);
 if(a.guardLift>.001)pos.lerp(new V(.039,.424,.52),a.guardLift);
 jointPose(arm,shoulder,pos,new V(.59,-1,-.54),.344,.321);
 arm[2].rotation.set(-.14,lerp(.457,-.08,a.guardLift),0)}
 }
}



