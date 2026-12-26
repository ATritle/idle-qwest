// Idlemon forms. Coordinates are absolute until the geometry is placed on its joint.
const makeEvolution=(()=>{
const forms=new Map();
function build(k,d){
 const f=new Form(),S=[-1,1],X=d===3,M=d>1;
 const ink=0x19162d,white=0xfff4cf,gold=0xffbc32;
 const ball=(x,y,z,w,h,b,c,rz=0,rx=0,ry=0)=>f.ball(x,y,z,w,h,b,c,24,rx,ry,rz);
 const dot=(x,y,z,r,c)=>f.ball(x,y,z,r,r,r,c,5);
 const line=(a,b,r,c,e=.12,m=24)=>f.stick(a,b,r,c,m,e,9);
 // Variable radius curved horns, crests and tails.
 function sweep(points,col,glow=false,flat=1){
  const path=new T.CatmullRomCurve3(points.map(p=>new V(...p)));
  const last=points.length-1;
  f.patch(10,last*4,(u,v)=>{
   const v1=clamp(v,0,.99999),t=v1*last,i=floor(t),r=lerp(points[i][3],points[i+1][3],t-i);
   const pt=path.getPoint(v1),b=path.getTangent(v1),axis=new V(1,0,0);
   if(abs(b.x)>.94)axis.set(0,0,1);
   const a=axis.cross(b).normalize(),c=b.clone().cross(a);
   return pt.addScaledVector(a,r*cos(tau*u)*flat).addScaledVector(c,r*sin(tau*u))
  },col,glow?5:24,false,true)
 }
 function blade(a,b,c,w,col,vein=null,curve=0){
  const p=pointV(a),q=pointV(b),r=pointV(c),v=r.clone().sub(p).normalize(),axis=new V(v.y,-v.x,0).normalize();
  f.patch(4,10,(u,t)=>{
   const mid=p.clone().lerp(q,t).lerp(q.clone().lerp(r,t),t);
   const y=(u-.5)*2;
   mid.z+=w*(1-abs(y))*.43*sin(PI*t)+curve*y;
   return mid.addScaledVector(axis,y*w*sin(PI*t)**2*.59+y*w*sin(PI*t)*.41)
  },col,24,false,true);
  if(vein)f.curve([a,[.25*(a[0]+2*b[0]+c[0]),.25*(a[1]+2*b[1]+c[1]),.25*(a[2]+2*b[2]+c[2])+w*.45],c],w*.081,vein,5)
 }
 function eye(s,x,y,z,r,col,slant=.21,iris=ink){
  const a=-s*slant;
  ball(x,y,z,r*.99,r*1.11,r*.49,ink,a);
  ball(x,y,z+.015,r*.88,r*.94,r*.52,white,a);
  ball(x-.09*s*r,y,z+.31*r,r*.71,r*.94,r*.44,col,a);
  ball(x-.16*s*r,y+.04*r,z+.56*r,r*.34,r*.75,r*.262,iris,a);
  dot(x-.28*r,y+.36*r,z+.78*r,r*.193,0xffffff)
 }
 function claw(x,y,z,w,c,tip=white){
  ball(x,y,z,w,w*.65,w*1.36,c);
  for(let j=-1;j<=1;j++){
   const a=x+w*.55*j,b=z+w*(.79-.16*abs(j));
   ball(a,y*.85,b,w*.43,w*.48,w*.67,c);
   line([a,y,b+w*.28],[a+j*w*.13,.026,b+w],w*.26,tip)
  }
 }
 function gem(x,y,z,w,color,edge=gold){
  for(const [size,c,off] of [[1.34,edge,0],[1,color,.031]]){
   const u=w*size;
   f.mesh(new T.OctahedronGeometry(1),x,y,z+off,u,u*1.35,u*.56,c,24)
  }
  dot(x-w*.25,y+w*.37,z+w*.62,w*.21,0xffffff)
 }
 // Each rigid part shares one buffer across portraits, the local buddy and visitors.
 const groups=new Map();
 function bone(name='body',x=0,y=0,z=0,parent='body'){
  if(!groups.has(name))groups.set(name,{shape:new Form(),pivot:new V(x,y,z),parent});
  Object.assign(f,groups.get(name).shape)
 }
 bone();
 const kit={d,f,S,X,M,ink,white,gold,ball,line,dot,sweep,blade,eye,claw,gem};

 const draw=[[forge,basalt,forge],[river,river,moonpool],[leveret,forest,forest],[glider,storm,thunderbird]][k][d-1];
 draw(kit);
 return Array.from(groups,([name,{shape,pivot,parent}])=>{
  const geo=shape.build().translate(-pivot.x,-pivot.y,-pivot.z);
  geo.userData.shared=true;
  return {name,geo,pivot,parent}
 });
function forge({d,f,S,X,M,ink,white,gold,ball,line,dot,sweep,blade,eye,claw,gem}){
 const red=X?0xb02d26:M?0xdd411d:0xf66617,orange=0xff8818,coal=0x362139,steel=0x5b3748,peach=0xffcb73;
 const y=[0,1.02,1.24,1.53][d],w=.28+.057*d,h=y*.52,z=.146+d*.071;
 function fire(x,y,z,a){
  for(let j=0;j<3;j++){
   const b=a*(1-.27*j),k=z+.072*j;
   sweep([[x,y-.14*b,k,.08*b],[x,y+.025*b,k,.241*b],[x-.056*b,y+.28*b,k,.183*b],[x+.066*b,y+.54*b,k,.085*b],[x-.064*b,y+.87*b,k-.14*b,.001]],[0xe33914,0xff9814,0xffef79][j],true);
  }
  for(const s of S)line([x+.06*s,y,z],[x+.33*a*s,y+a*(s>0?.41:.56),z],a*.119,orange,.01,5)
 }
 // tapering furnace tail and fiery tip
 const tx=-.41-.24*d,ty=.42+.103*d,tz=-.74-.146*d;
 bone('tail',0,h,-.12);
 sweep([[0,h,-.12,w*.76],[-.14,.3,-.62,w*.58],[tx*.63,.256,tz,.143],[tx,ty,tz,.078]],red);
 fire(tx,ty,tz,.53+.136*d);
 for(let i=0;i<3;i++)line([-.22+i*tx*.178,.36,-.71-.13*i],[-.31+i*tx*.178,.55+.027*i,-.82-.13*i],.097,coal);
 if(M)for(const s of S){
  bone('wing'+s,s*.21,h+.19,-.2);
  const x=s*(X?1.67:.89),top=X?2.01:1.35;
  const a=[s*.21,h+.19,-.2],b=[x*.55,top,-.465],end=[x,top-.53,-.9];
  for(let i=0;i<3;i++){
   const p=[x*(.28+.231*i),h-.022+.10*i,-.53-.14*i],q=[x*(.28+.231*(i+1)),h+.078+.10*i,-.68-.14*i];
   fpanel(b,p,q,i)
  }
  function fpanel(v,a,b,i){
   const tip=pointV(v);
   f.patch(12,6,(u,t)=>{
    const p=pointV(a).lerp(pointV(b),u);p.y+=.13*sin(PI*u);
    p.lerp(tip,t);p.z+=sin(PI*u)*.08*(1-t);
    return p
   },(u,t)=>t<.1?0xffaa24:t<.27?0xfc6616:i===2?0xcd3021:0x9e1e25,24,false,true);
   line(v,a,.056,coal,.42);line(v,b,.045,coal,.22)
  }
  const spine=pointV(a),tip=pointV(b),rib=new V(s*.29,h-.045,-.52);
  f.patch(5,5,(u,t)=>spine.clone().lerp(rib,u).lerp(tip,t),0x972034,24,false,true);
  sweep([[...a,.113],[x*.385,top-.19,-.43,.084],[...b,.082],[x*.81,top-.113,-.62,.068],[...end,.011]],coal);
  line(b,[x*.584,top+.182,-.436],.074,peach)
 }
 bone();
 ball(0,h,.015,w,y*.394,w*.91,red,0,.12);
 ball(0,h-.04,.16,w*.81,y*.33,w*.8,peach,0,.12);
 for(const s of S){
  const x=w*.78*s;
  bone('rear'+s,x,h,.045);
  ball(x,h*.72,.045,w*.54,h*.55,w*.65,red,-s*.28);
  bone('heel'+s,x*1.24,h*.54,.04,'rear'+s);
  ball(x*1.24,h*.452,.04,w*.48,.23,.194,M?coal:red);
  claw(x*1.29,.12,.186,.142+.026*d,M?steel:red);
  bone('arm'+s,x,h+.178,.124);
  const j=x*1.26;
  line([x,h+.178,.124],[j*1.25,h-.053,.226],w*.315,red,1.06);
  ball(j,h+.18,.132,w*.415,.147,.173,M?steel:red);
  if(M)line([j,h+.195,.14],[j*1.42,h+.34,.01],.119,coal);
  ball(j*1.24,h,.316,w*.32,.126,.18,M?coal:red);
  for(let i=-1;i<2;i++)line([j*1.24+i*.065,h,.421],[j*1.24+i*.088,h-.083,.567],.045,white)
 }
 const r=.32+.026*d;
 bone('head',0,y-.19,z);
 ball(0,y,z,r,r*.87,r*.887,red);
 ball(0,y-.104,z+.218,r*.84,.163,.254,orange);
 ball(0,y-.162,z+.255,r*.75,.086,.241,peach);
 ball(0,y-.123,z+.27,r*.76,.04,.234,coal);
 for(const s of S){
  const x=s*r*.59;
  if(M)sweep([[x,y+.145,z-.035,.119],[x*1.57,y+.322,z-.17,.106],[x*1.76,y+.481,z-.25,.07],[x*1.71,y+.44+d*.091,z-.27,.003]],coal);
  if(X)line([x*1.61,y+.393,z-.213],[x*1.726,y+.716,z-.27],.072,gold);
  line([x,y+.039,z-.11],[x*2.04,y+.194,z-.36],.143,coal);
  eye(s,x*.84,y+.04,z+r*.746,.105-.004*d,0xffac17,.22+d*.075);
  line([x*.28,y+.082,z+.32],[x*1.48,y+.218,z+.14],.057,coal,1.2);
  ball(s*.1,y-.04,z+.448,.026,.019,.024,ink);
  line([x,y-.091,z+.421],[x*.96,y-.181,z+.415],.035,white)
 }
 for(let i=0;i<3;i++)line([0,y+.21,z+.14-i*.161],[0,y+.426+.03*d,z-.04-i*.222],.119,coal);
 if(M)fire(0,y+.323,z-.093,.215*d);
 if(X){
   gem(0,y+.162,z+.29,.066,0xff6417);bone();
   for(const s of S){
    for(let j=0;j<3;j++){
     const a=s*(.34-.057*j);
     line([a,h+.18-.145*j,.333],[.03*s,h+.095-.136*j,.552],.073,coal,.55);
     line([a,h+.205-.145*j,.379],[.032*s,h+.134-.136*j,.56],.027,orange,.43,5)
    }
    for(let j=0;j<2;j++)line([s*.561,h+.224,.149],[s*(.858+.107*j),h+.556-j*.233,.077],.11,steel);
    fire(s*.693,h+.292,.203,.381)
   }
   gem(0,h+.186,.582,.094,0xff4714);
  }
}
function basalt({S,ball,claw,eye,sweep,line,dot,gem,blade,ink,gold,white}){
 const lava=0xff5711,brick=0xad3024,rock=0x35243b,shell=0x593744,orange=0xf87412;
 ball(0,.61,-.136,.529,.481,.892,brick);
 ball(0,.849,-.19,.578,.447,.78,rock);
 bone('tail',0,.555,-.725);
 sweep([[0,.555,-.725,.205],[-.23,.391,-1.1,.128],[-.506,.36,-1.21,.095],[-.673,.611,-1.13,.056]],lava);
 for(let j=0;j<3;j++){
  const z=-1.10+.045*j;
  sweep([[-.67,.53,z,.069],[-.67,.711,z,.177-.039*j],[-.6,.928-.067*j,z,.089-.02*j],[-.671,1.14-.125*j,z,.001]],[lava,gold,0xfffa75][j],true)
 }
 bone();
 for(let i=0;i<4;i++){
  const a=.312-i*.35;
  for(const s of S){
   ball(.33*s,.89-.079*abs(1-i),a,.254,.298,.258,shell);
   line([s*.236,.995,a],[s*(.59-.042*i),1.36+.22*sin(i*1.86),a-.26],.18,rock);
   line([s*.351,1.12,a-.073],[s*(.59-.042*i),1.36+.22*sin(i*1.86),a-.26],.094,lava);
   blade([s*.31,1.111,a+.166],[s*.54,1.04,a+.121],[s*.588,.729,a+.12],.038,lava,gold)
  }
  line([0,1.108,a],[0,1.524+.279*sin(i*1.3),a-.296],.211,brick);
  line([0,1.245,a-.014],[0,1.529+.3*sin(i*1.3),a-.296],.143,orange)
 }
 for(const s of S){
  for(const j of [-1,1]){
   const x=s*(j>0?.492:.395),z=.571*j-.069;
   const leg=j>0?'front':'rear';bone(leg+s,x,.65,z);
   ball(x,.49,z,.218,.332,.241,brick);
   bone((j>0?'wrist':'heel')+s,x,.35,z,leg+s);
   ball(x*1.093,.294,z+.03,.197,.191,.206,rock);
   ball(x*1.097,.25,z+.031,.207,.044,.214,lava);
   claw(x*1.097,.103,z+.086,.182,rock)
  }
 }
 bone('head',0,.842,.491);
 ball(0,.842,.643,.388,.331,.369,lava);
 ball(0,.722,.86,.337,.212,.307,orange);
 ball(0,.63,.913,.298,.102,.273,0xffba46);
 for(const s of S){
  sweep([[s*.233,.957,.661,.14],[s*.452,1.173,.564,.117],[s*.542,1.339,.462,.077],[s*.49,1.514,.366,.004]],0xf7b553);
  eye(s,s*.192,.913,.935,.113,0xfdc324,.46);
  line([s*.052,.966,1.006],[s*.366,1.13,.731],.069,rock,1.36);
  ball(s*.123,.752,1.128,.047,.031,.051,rock);
  line([s*.203,.604,1.084],[s*.264,.856,1.126],.072,white)
 }
 gem(0,1.094,.925,.103,lava,rock)
}
function river({d,f,S,X,M,ink,white,gold,ball,line,dot,sweep,blade,eye,claw,gem}){
 const sky=0x46caff,blue=M?0x1174c2:0x249de6,cyan=0x49f7ff,deep=0x19346c,foam=0xc8fffb,teal=0x148fa5;
 const y=[0,.91,1.128,1.338][d],h=.48*y,w=.31+.072*d,z=.18;
 // Crown of curling rapids, bubbles gathering on the crests
 for(const s of S){
  const a=s*(w+.104),r=.4+.123*d;
  bone('crest'+s,.21*s,h,-.34);
  if(M)for(let i=0;i<(X?2:1);i++){
   const x=s*((X?1.077:.86)+.238*i),top=y+(X?.71:.53)-.409*i;
   sweep([[.21*s,h,-.34,.18],[x*.74,h+.22,-.56,.218],[x,top-.38,-.59,.159],[x*.947,top-.13,-.528,.123],[x*.75,top,-.391,.092],[x*.635,top-.125,-.353,.005]],i?0x1989c9:sky);
   for(let j=0;j<6;j++){
    const u=j*.55;
    ball(x*.82+s*.17*cos(u),top-.117+.163*sin(u),-.397,.094-j*.009,.08,.073,foam)
   }
   dot(x*1.09,top-.081,-.48,.054,cyan);dot(x,top+.11,-.45,.028,foam)
  }
  bone('rear'+s,a*.82,h,-.19);
  ball(a*.82,h*.74,-.24,w*.67,h*.73,.424,blue,-.54*s,-.15);
  ball(a*1.01,h*.77,-.142,w*.396,h*.63,.324,sky,-.43*s);
  for(let i=0;i<3;i++)ball(a*1.19,h*.69+.071*i,.08,.063,.037,.063,cyan);
  line([a*.84,.138,-.261],[a*1.36,.088,-.084],.112,deep,1.1);
  for(let j=-1;j<=1;j++){
   const toe=[s*(abs(a)*1.34+j*.125),.05,.277-j*.085];
   line([a*1.31,.083,-.118],toe,.067,sky,.56);ball(...toe,.068,.039,.08,foam)
  }
 }
 bone();
 ball(0,h,-.09,w*1.05,h*.91,w,blue);
 ball(0,h,.162,w*.82,h*.78,w*.67,foam);
 for(const s of S){
  const x=w*.69*s;
  bone('front'+s,x*1.15,h+.11,.124);
  ball(x*1.15,h+.11,.124,w*.43,.214,.21,blue);
  line([x*1.12,h+.124,.174],[x*1.52,.209,.495],w*.328,deep,1.2);
  ball(x*1.41,.29,.41,w*.378,.206,.193,M?teal:sky,-.21*s);
  if(M)for(let j=0;j<2;j++)f.ring(x*1.46,.2+.123*j,.455,.17,.162,.03,j?gold:cyan,24);
  for(let j=-1;j<=1;j++){
   const tip=[x*1.51+j*.146,.058,.808-.069*abs(j)];
   line([x*1.5,.143,.546],tip,.08,sky,.69);ball(...tip,.085,.048,.095,foam)
  }
 }
 bone();
 for(let j=0;j<16;j++){
  const a=j*tau/16;
  ball(w*.951*sin(a),y-.311+.061*abs(sin(a)),.129+.446*cos(a),.139,.12,.142,j%3?foam:0x91e6ff)
 }
 bone('head',0,y-.227,z);
 ball(0,y,z,w*1.175,.283+.022*d,.419,sky);
 ball(0,y-.105,z+.113,w*1.09,.17,.363,foam);
 ball(0,y-.068,z+.135,w*.821,.081,.361,deep);
 ball(0,y-.026,z+.089,w*1.12,.163,.417,sky);
 for(const s of S){
  const x=w*.625*s;
  for(let j=0;j<2;j++)blade([x,y,.2],[x*2,y+.12-j*.156,.082],[x*2.55,y+.31-j*.397,-.021],.116,teal,cyan);
  ball(x,y+.137,z+.104,.2,.214,.229,blue);
  eye(s,x,y+.141,z+.263,.148,0xffc92b,.049*d);
  ball(x*.526,y+.022,z+.468,.026,.018,.017,deep);
  if(M)ball(x,y+.323,z+.137,.205,.047,.199,deep,.314*s)
 }
 for(let i=-1;i<=1;i++){
  if(!M&&i)continue;
  const a=.18*i,top=y+.46+.18*(d-1)-.17*abs(i);
  sweep([[a*.36,y+.098,.07,.132],[a,y+.31,.011,.114],[a*1.23,top-.053,-.158,.068],[a*1.56,top,-.35,.003]],M?teal:sky);
  if(X)line([a,y+.267,.104],[a*1.24,top-.049,-.07],.056,gold)
 }
 gem(0,y+.226,.491,.078,cyan,M?gold:foam);
}
// Rillbit's moonpool guardian. A planted webbed hand braces the crouch.
// The current from its pearl runs into a pair of crescent-shaped forearm fins.
function moonpool({S,f,ink,ball,line,sweep,eye,blade,dot,gem,gold,white}){
 const deep=0x11234b,mid=0x124792,sky=0x218ddc,blue=0x20bdec,foam=0xd1fcff,teal=0x17e9db,light=0x81ffff;
 function limb(a,b,w,c,e=.79){
  line(a,b,w,c,e);ball(...a,w,w,w,c);ball(...b,w*e,w*e,w*e,c)
 }
 function pad(x,y,z,r){
  ball(x,y,z,r,.57*r,r,teal);ball(x,y+.012,z,r*.652,.604*r,r*.796,foam)
 }
 function ring(a,b,t,r,c){
  const p=pointV(a),q=pointV(b);
  line(p.clone().lerp(q,t).toArray(),p.lerp(q,t+.076).toArray(),r,c,1)
 }
 // Tensed hind legs. Folds are separated so the silhouette also reads from behind.
 const hips=[[-.22,.807,-.123],[.204,.791,-.185]],knees=[[-.891,.689,.28],[.694,1.026,.348]],
 heels=[[-1.142,.168,-.245],[.501,.204,-.194]],feet=[[-1.27,.092,.079],[.688,.093,.279]];
 for(let i=0;i<2;i++){
  const a=hips[i],b=knees[i],e=heels[i],t=feet[i],s=i?1:-1;
  bone('rear'+s,...a);
  limb(a,b,.222,mid,.881);
  line([a[0],a[1]-.072,a[2]+.144],[b[0],b[1]-.06,b[2]+.163],.095,sky,.526);
  bone('heel'+s,...b,'rear'+s);
  limb(b,e,.148,deep,.665);
  ball(...b,.183,.172,.193,sky);
  gem(b[0],b[1]+.017,b[2]+.173,.078,teal,deep);
  ring(e,b,.179,.124,teal);ring(e,b,.294,.133,sky);
  blade(e,[e[0]+s*.176,e[1]+.26,e[2]-.201],[e[0]+s*.263,e[1]+.527,e[2]-.332],.094,sky,teal);
  limb(e,t,.104,mid,1.03);
  for(let j=-1;j<=1;j++){
   const x=t[0]+s*(.132+.192*j),z=t[2]+.295-.078*abs(j)-.064*j;
   line(t,[x,.053,z],.063,blue,.547);pad(x,.044,z,.078)
  }
 }
 bone();
 sweep([[0,.71,-.169,.163],[0,.806,-.168,.296],[0,1.038,-.033,.204],[0,1.354,.109,.334],[0,1.544,.227,.224]],deep);
 ball(0,1.289,.163,.255,.361,.215,mid,0,.419);
 for(const s of S){
  blade([s*.043,.876,.162],[s*.299,1.073,.243],[s*.254,1.435,.335],.101,sky,blue);
  blade([0,1.11,.316],[s*.128,1.345,.416],[s*.293,1.47,.333],.082,foam,teal)
 }
 f.ring(0,.938,.246,.237,.054,mid,24);f.ring(0,.961,.25,.244,.022,teal,24);
 gem(0,.966,.223,.064,teal,gold);
 const shoulders=[[-.304,1.374,.147],[.302,1.366,.169]],elbows=[[-.612,.885,.544],[.644,1.191,-.208]],
 wrists=[[-.406,.245,.996],[1.166,1.426,.073]];
 for(let i=0;i<2;i++){
  const a=shoulders[i],b=elbows[i],w=wrists[i],s=i?1:-1;
  bone('arm'+s,...a);
  limb(a,b,.117,mid,.81);ball(...a,.171,.168,.172,sky);
  dot(a[0]+s*.061,a[1]+.029,a[2]+.144,.042,light);
  bone('hand'+s,...b,'arm'+s);
  limb(b,w,.137,deep,.67);
  ring(b,w,.174,.141,sky);ring(b,w,.649,.112,gold);ring(b,w,.775,.112,teal);
  if(!i){
   const palm=[-.339,.134,1.13];
   limb(w,palm,.099,blue);
   for(let j=-1;j<=1;j++){
    const end=[-.284+j*.186,.045,1.384-abs(j)*.064];
    line(palm,end,.053,sky,.64);pad(...end,.069)
   }
  }else{
   const palm=[1.26,1.497,.137];
   limb(w,palm,.087,sky);
   for(let j=-1;j<=1;j++){
    const end=[1.348+.076*j,1.671-.062*j,.112+j*.103];
    line(palm,end,.04,blue,.75);pad(...end,.052)
   }
  }
 }
 // Arm fins taper to hooked blades. Each has a dark spine, luminous edge and glints.
 function crescent(path){
  const cv=new T.CatmullRomCurve3(path.map(pointV));
  f.patch(9,24,(u,t)=>{
   const a=cv.getPoint(clamp(t,0,1)),v=cv.getTangent(clamp(t,0,1));
   const side=new V(-v.y,v.x,0).normalize();
   a.z+=sin(u*PI)*.057;
   return a.addScaledVector(side,(u-.5)*(.031+.228*sin(PI*t)))
  },(u,t)=>u<.18?foam:u<.34?light:u<.79?0x21bce7:mid,24,false,true)
 }
 bone('hand-1');
 crescent([[-.431,.319,.957],[-.886,.567,.864],[-1.172,1.02,.639],[-1.202,1.539,.447]]);
 bone('hand1');
 crescent([[.958,1.326,.004],[1.34,1.384,.048],[1.584,1.691,.079],[1.574,2.081,.049]]);
 bone('tail',0,1.53,.057);
 // Two currents trail from a band of white water.
 for(let i=0;i<2;i++){
  const s=i?-.269:0;
  const path=[[.019,1.531,.057,.091],[-.53,1.576,-.232,.114],[-.943,1.67+s,-.431,.077],[-1.263,1.928+s,-.404,.097],[-1.441,2.194+s,-.594,.002]];
  if(i)path[4]=[-1.662,1.735,-.63,.001];
  sweep(path,i?sky:teal);sweep(path.map(([x,y,z,r])=>[x,y+.035,z+.064,r*.24]),light,true)
 }
 bone();
 for(let j=0;j<16;j++){
  const a=j*tau/16;
  ball(.351*sin(a),1.536+.055*abs(sin(a)),.222+.306*cos(a),.119,.099,.112,j%3?foam:0x70dce9)
 }
 gem(0,1.483,.562,.093,teal,mid);
 // A low, broad frog face with amber eyes and a diving mask.
 bone('head',0,1.664,.337);
 ball(0,1.896,.337,.43,.305,.394,sky);
 ball(0,1.781,.438,.406,.182,.348,foam);
 ball(0,1.862,.45,.44,.148,.363,deep);
 ball(0,1.825,.55,.343,.097,.276,sky);
 ball(0,1.787,.563,.332,.091,.262,mid);
 for(const s of S){
  const x=.249*s;
  ball(x,1.998,.367,.203,.202,.241,mid);
  ball(x,1.968,.451,.207,.182,.2,deep);
  eye(s,x*.941,1.971,.631,.119,0xffc022,.383);
  line([x*.29,2.018,.749],[x*1.677,2.178,.361],.065,mid,.86);
  line([x*.26,2.066,.726],[x*1.56,2.21,.299],.023,light,.03,5);
  for(let j=0;j<3;j++){
   blade([x,1.955-j*.071,.387],[s*.547,2.025-j*.133,.27],[s*(.697-j*.051),2.14-j*.197,-.023],.095,j===1?teal:mid,blue)
  }
  ball(s*.103,1.861,.804,.019,.017,.014,deep);
  dot(s*.315,1.824,.679,.027,teal)
 }
 for(let j=0;j<3;j++){
  const t=(j-1);
  blade([.057*t,2.066,.537],[.146*t,2.403-.081*abs(t),.302],[.201*t,2.453-.116*abs(t),-.311],.103,t?mid:teal,light)
 }
 gem(0,2.119,.627,.066,teal,gold);
 for(const [x,y,z,r] of [[-1.128,1.685,.485,.048],[-1.537,2.004,-.319,.061],[1.492,2.167,.074,.042],[1.676,1.968,.101,.065],[-1.397,1.327,.362,.024]]){
  ball(x,y,z,r,r,r,blue);dot(x-r*.315,y+.34*r,z+.807*r,r*.319,foam)
 }
}
function runner({d,S,X,M,ink,white,gold,ball,line,dot,sweep,blade,eye,claw,gem},volt){
 const hide=volt?(M?0xf5a517:0xffc321):(X?0x429b58:0x81c947),pale=volt?0xffea91:0xffedbd;
 const dark=volt?0x302444:0x114c46,trim=volt?0xffda23:0x59ad4c;
 const h=.4+.168*d,y=h+.34+d*.037-(volt?.048:0),z=.36+.094*d,w=.268+.033*d,r=.331+.025*d;
 ball(0,h,0,w,.247+.047*d,.528+.113*d,hide,0,-.07);
 ball(0,h-.128,.054,w*.88,.217+.029*d,.528+.08*d,pale);
 for(const s of S){
  for(let j=0;j<2;j++){
   const x=s*w*.8,t=j?-.405-.082*d:.321+.068*d,dx=x*(j?1:1.05),b=t+(j?-.168:.108);
   const leg=j?'rear':'front';bone(leg+s,x,h,t);
   ball(x,h-.09,t,w*.5,h*.48,w*.62,hide,-s*.13,j?.36:-.26);
   const joint=[dx*1.12,h*.465,t+(j?.061:-.052)];
   line([x,h,t],joint,w*.387,hide,.85);
   bone((j?'heel':'wrist')+s,...joint,leg+s);
   line(joint,[dx*1.23,.129,b],w*.348,dark,.97);
   if(M){
    ball(joint[0],joint[1],joint[2],w*.38,.104,w*.43,volt?gold:trim);
    line([dx*1.14,h*.38,t],[dx*1.34,h*.52,t-.221],.079,dark)
   }
   if(volt&&M&&!j){
    ball(dx*1.25,h*.343,b,.164,h*.24,.185,dark);
    for(let i=0;i<(X?2:1);i++)ball(dx*1.27,.337+.078*i,b,.171,.044,.194,trim);
    if(X)gem(dx*1.32,.329,b+.193,.066,0x67f6fc)
   }
   claw(dx*1.25,.102,b+.031,X&&!j?.228:.12+.02*d,volt?dark:pale,volt?gold:white)
  }
  bone();
  for(let i=0;i<3;i++){
   const a=(i-1)*.223;
   line([s*w*.82,h+.087,a],[s*w*.98,h-.115,a-.087],.082,dark,.04)
  }
 }
 ball(0,h+.19,z*.64,r*.91,r*1.03,r*.93,hide);
 bone('head',0,y-.19,z-.14);
 ball(0,y,z,r,r*.83,.336,hide);
 ball(0,y-.107,z+.178,r*.807,.161,.217,pale);
 for(const s of S){
  const x=s*r*.515;
  if(X){
   // Round lion ears above the ruff, a broad muzzle and paired whiskers.
   ball(s*.346,y+.287,z-.048,.158,.161,.102,dark);
   ball(s*.351,y+.282,z+.006,.102,.108,.079,0xffb065);
   ball(s*.077,y-.142,z+.314,.127,.083,.081,pale);
   for(let j=0;j<2;j++)line([s*.126,y-.136-j*.028,z+.372],[s*.381,y-.148-j*.079,z+.276],.011,white,.2);
  }else{
  // Forward-tilted ears with dark points and an inner blaze
  const ex=s*(r+.085+d*(volt?.076:.02)),ey=y+.44+(volt?.062:.052)*d;
  const base=[x*.86,y+.125,z-.08],tip=[ex,ey,z-.239];
  blade(base,[ex*.864,y+.246,z-.015],tip,.145,dark);
  line(base,tip,.178,dark,.021);
  blade([x,y+.149,z+.064],[ex*.729,y+.236,z+.09],[ex*.925,ey-.086,z-.088],.078,volt?gold:0xf09967);
  if(!volt)line([ex*.926,ey-.068,z-.231],[ex*1.161,ey+.144,z-.303], .05,dark,.025);
  }
  for(let j=0;j<3;j++){
   const a=[x,y-.054-j*.044,z+.09];
   line(a,[x*(2.44+.131*j),y+.053-.123*j,z-.058],.109,j===0?dark:pale,.015)
  }
  eye(s,x*.97,y+.019,z+.268,.102-.006*d,volt?0xfd540a:0xcc3572,.248+.033*d);
  line([x*.24,y+.049,z+.326],[x*1.64,y+.182,z+.148],.042,dark,1.3);
  for(let i=0;i<2;i++)dot(x*(.673+i*.23),y-.13,z+.34-i*.015,.012,dark);
  if(!volt&&M)line([x*.56,y-.186,z+.324],[x*.526,y-.255-.039*d,z+.352],.039,white)
 }
 ball(0,y-.086,z+.391,.056,.034,.031,ink);
 line([0,y-.109,z+.39],[0,y-.153,z+.382],.011,ink);
 for(const s of S)line([0,y-.145,z+.381],[s*.081,y-.17,z+.348],.012,ink);
 return {h,y,z,w,r,dark,hide,pale,trim}
}
function forest(kit){
 const {d,S,X,M,ink,white,gold,ball,line,dot,sweep,blade,eye,claw,gem}=kit;
 const {h,y,z,w,r,dark,hide,pale,trim}=runner(kit,false);
 function bloom(x,y,z,w){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   ball(x+sin(a)*w*.595,y+cos(a)*w*.595,z,w*.421,w*.562,.05,0xf27593,-a)
  }
  dot(x,y,z+.046,w*.411,0xffca44)
 }
 bone('tail',0,h,-.571);
 const tip=-1.07-d*.178;
 sweep([[0,h,-.571,.125],[-.175,h-.17,-.97,.094],[-.269,h+.119,tip,.085],[-.17,h+.422,tip-.065,.117],[.109,h+.584,tip,.116],[.24,h+.432,tip+.109,.016]],trim);
 for(const s of S){
  bone('tail');
  blade([-.186,h+.25,tip],[s*.212,h+.48,tip-.045],[s*.335,h+.81,tip],.109,hide,pale);
  bone();
  for(let i=0;i<3+d;i++){
   const u=i/(d+2);
   const length=(.438+.09*d)*sin(.85+u*1.998);
   const x=s*length;
   blade([s*.125,y-.18,z-.077],[x,y+.136-u*.657,z-.115],[x*1.27,y+.21-u*(.863+.061*d),z-.32+u*.59],.139,
    [0x216649,0x70bd3c,0x3c974f][i%3],0xd1e971)
  }
  bone('head');
  if(M&&!X){
   const a=s*.21,top=y+.657;
   sweep([[a,y+.216,z-.045,.061],[a*1.25,y+.478,z-.121,.068],[a*2.26,top-.136,z-.188,.048],[a*2.83,top,z-.265,.001]],0xbc7c3d);
   line([a*1.21,y+.43,z-.084],[a*.79,top-.008,z-.115],.056,0xe3ae4e);
  }else if(X){
    // Two layers of tapered foliage make a full mane, including the back.
    for(let i=0;i<10;i++){
     const a=(i+.45)*PI/10,dx=s*sin(a),dy=cos(a);
     ball(.427*dx,y+.421*dy-.04,z-.18,.199,.23,.231,i%2?0x216747:0x337d37,-s*a);
     blade([.19*dx,y+.19*dy,z-.02],[.55*dx,y+.53*dy,z+.052],
      [.763*dx,y+.764*dy-.042,z-.253],.158,i%2?0x72b737:0x269454,0xc8e86a);
    }
    bloom(s*.486,y+.047,z+.097,.102);
    bone();
    bloom(s*.449,y-.261,z+.042,.122);
    for(let i=0;i<3;i++){
     blade([s*.167,h+.108,z+.143],[s*(.151+i*.115),h-.23,z+.264],[s*(.102+i*.24),h-.426+i*.11,z+.22],.139,i===0?pale:0x1a6a47,gold)
    }
  }
 }
 bone('head');
 for(let i=-1;i<=1;i++)blade([0,y+.086,z+.338],[i*.123,y+.341,z+.201],[i*.265,y+.444-abs(i)*.107,z+.021],.069,dark,0xbce969);
 gem(0,y+.179,z+.32,.055,0x96f465);
 if(X){
  bone('tail');
  ball(.042,h+.545,tip,.157,.206,.131,dark,-.77);
  blade([-.046,h+.49,tip+.138],[.164,h+.63,tip+.145],[.326,h+.776,tip+.099],.082,0xa2dd48,white)
 }
 bone();bloom(0,h+.086,z+.27,.11+.028*d)
}
function leveret(kit){
 const {S,ball,blade,gem,line,dot,eye,ink,white}=kit;
 const a=0x69b938,b=0x176144,l=0xfff4c7;
 ball(0,.471,-.146,.341,.411,.471,a);
 ball(0,.414,.08,.296,.31,.294,l);
 for(const s of S){
  bone('rear'+s,s*.24,.33,-.17);
  ball(s*.241,.309,-.274,.221,.279,.29,a);
  ball(s*.323,.089,-.117,.154,.093,.263,l);
  bone('front'+s,s*.14,.39,.23);
  ball(s*.141,.251,.27,.087,.188,.092,b);
  ball(s*.159,.088,.361,.102,.081,.149,l);
  bone('tail',0,.48,-.434);
  for(let j=0;j<3;j++)
   blade([0,.48,-.434],[s*.237,.67,-.633],[s*(.291-j*.087),.676+j*.156,-.918],.122,j%2?b:a,l);
  bone();
  for(let j=0;j<3;j++)blade([0,.51,.247],[s*.185,.507,.341],[s*(.181+j*.149),.264+.165*j,.37-j*.092],.106,j%2?b:0x92d942,l)
 }
 bone('head',0,.633,.11);
 ball(0,.826,.16,.395,.329,.323,a);
 ball(0,.693,.287,.329,.183,.237,l);
 for(const s of S){
  bone('ear'+s,s*.119,.954,.114,'head');
  const x=s*.474;
  blade([s*.119,.954,.114],[x,1.215,-.053],[x,1.637,-.361],.153,b);
  blade([s*.144,.991,.155],[x,1.247,.027],[x,1.596,-.278],.108,0x91d847,l);
  bone('head');
  eye(s,s*.179,.841,.432,.117,0xab3963,.109);
  line([s*.172,.693,.335],[s*.508,.773,.306],.094,l,.04);
  dot(s*.211,.754,.463,.029,0xff8971);
 }
 ball(0,.739,.52,.043,.024,.023,ink);
 bone();gem(0,.527,.438,.075,0xff6688,0xffcc41)
}
function storm(kit){
 const {d,f,S,X,M,ink,white,gold,ball,line,dot,sweep,blade,eye,claw,gem}=kit;
 const {h,y,z,w,r,dark,hide,pale,trim}=runner(kit,true);
 // A broad flat fork of lightning
 function bolt(points,width,tint=gold){
  for(let i=1;i<points.length;i++){
   const last=i===points.length-1;
   const a=points[i-1],b=points[i],v=new V(...b).sub(pointV(a));
   const right=new V(0,v.z,-v.y).normalize();
   for(const [col,size,shift] of [[dark,width,0],[tint,width*.6,-.051],[0xfff984,width*.18,-.074]]){
    f.patch(2,2,(u,t)=>{
     const p=pointV(a).addScaledVector(v,t);p.x+=shift;
     p.x-=.035*(1-abs(2*u-1));
     return p.addScaledVector(right,size*(2*u-1)*(last?1-t:1))
    },col,col===dark?24:5,false,true)
   }
  }
 }
 for(let j=0;j<d;j++){
  const k=[0,-1,1][j],x=k*.43-.105,off=k===0?.191:-.28;
  bone('tail'+j,0,h,-.61);bolt([[0,h,-.61],[x,h+.16,-1.11],[x*.98,h+.516,-.927],[x,h+.526+off*.42,-1.366],[x,h+.787+off*.56,-1.161],[x*1.17,h+.68+.19*d+off,-1.47]],.121)
 }
 for(const s of S){
  bone();
  // Dark swept mane with lemon flashes
  for(let i=0;i<3;i++){
   const x=s*(.507+.046*d-i*.076);
   const a=[s*.104,h+.132,z-.204];
   const b=[x*.75,h+.441-i*.113,z-.37],c=[x,h+.477+.101*d-i*.261,z-.691];
   line(a,c,.17,i%2?0xffca12:dark,.02);
   blade([s*.192,h+.103,z-.031],[x*.759,h+.334-i*.146,z-.078],[x*1.13,h+.422+.112*d-i*.269,z-.394],.072,i===1?dark:trim,white)
  }
  if(X)for(let i=0;i<3;i++){
   const x=s*(.64+.097*i);
   blade([s*.139,h+.13,z-.297],[x*.835,h+.76-i*.157,-.12],[x*1.22,h+1.076-i*.32,-.55],.122,dark,trim)
  }
  bone('head');
  line([s*.16,y-.069,z+.267],[s*.357,y-.12,z+.14],.041,0xff741e,.11);
  bone();line([s*.056,h+.17,z+.214],[s*.416,h-.074,z+.311],.075,white,.04)
 }
 bone('head');
 // angular cream lightning mark across the brow
 blade([0,y+.065,z+.372],[-.041,y+.251,z+.343],[.069,y+.374,z+.2],.087,white);
 line([0,y+.204,z+.22],[.138,y+.449,z-.028],.113,dark);
 line([0,y+.343,z+.115],[.19,y+.58,z+.028],.063,trim);
 bone();if(M)gem(0,h+.065,z+.301,.101,0x8cf7fa,dark)
}
function glider({S,ball,blade,line,sweep,eye,claw,gem,gold,white}){
 const dark=0x30213b,sun=0xffb714,light=0xffdf34;
 bone('tail',0,.359,-.133);
 sweep([[0,.359,-.133,.069],[-.321,.313,-.644,.142],[-.517,.578,-.692,.178],[-.539,.872,-.633,.216],[-.361,1.117,-.591,.183],[-.175,1.034,-.539,.021]],dark);
 for(let j=0;j<3;j++){
  const x=-.592+.05*j,y=.48+.181*j;
  line([x,y,-.547],[x+.166,y+.129,-.52],.061,light,1.18);
  line([x+.166,y+.129,-.52],[x-.013,y+.177,-.52],.06,sun,1)
 }
 bone();
 ball(0,.431,0,.284,.356,.23,sun);
 ball(0,.425,.118,.241,.32,.162,white);
 for(const s of S){
  bone('rear'+s,s*.21,.31,-.014);
  ball(s*.214,.208,-.014,.146,.207,.173,sun);claw(.187*s,.073,.046,.113,dark);
  bone('wing'+s,s*.158,.54,.023);
  for(let i=0;i<3;i++)blade([s*.207,.41,.052],[s*.582,.336+i*.139,.03],[s*(.423+i*.183),.148+.231*i,.082],.122,i%2?gold:dark,light);
  line([s*.158,.54,.023],[s*.653,.644,.114],.09,light,.69);
  ball(s*.675,.646,.12,.084,.077,.092,dark);
 }
 bone('head',0,.698,.077);
 ball(0,.873,.077,.341,.287,.311,sun);
 ball(0,.753,.212,.28,.147,.188,white);
 for(const s of S){
  line([s*.195,.927,.007],[s*.493,1.385,-.037],.143,dark,.009);
  blade([s*.188,.98,.139],[s*.362,1.13,.076],[s*.46,1.334,-.009],.067,light);
  line([s*.12,.81,.217],[s*.419,.819,.139],.083,dark);
  eye(s,s*.169,.875,.326,.091,0xff7227,.319);
  line([s*.06,.896,.39],[s*.269,.988,.27],.027,dark,1.39)
 }
 ball(0,.793,.395,.042,.029,.028,dark);gem(0,1.06,.339,.051,white,dark)
}
function thunderbird({S,f,ball,eye,sweep,line,dot,gem,blade,ink,gold,white}){
 const dark=0x2c2149,black=0x1a1933,light=0xffe83a,amber=0xf89712,pale=0xfff4ac,ice=0x69faff;
 // Fan of forked thunder feathers, raised in a V
 for(const s of S){
  bone('wing'+s,s*.181,1.115,-.318);
  for(let i=0;i<7;i++){
   const u=i/6,x=s*(1.114+.697*sin((u+.075)*2.1)),y=1.024+1.37*u;
   const base=[s*.181,1.115,-.318],mid=[s*1.179,1.014+u*.841,-.305];
   blade(base,mid,[x,y,-.541],.154,dark,amber);
   blade([s*.256,1.157,-.181],[s*.894,1.096+u*.685,-.176],[x*.927,y-.019,-.384],.084,i%2?gold:light,pale)
  }
  for(let i=0;i<5;i++){
   const u=i/4;
   blade([s*.186,1.19,-.136],[s*.722,1.475,-.099],[s*(.706+.451*u),1.113+1.191*u,-.211],.161,i%2?dark:0x533358,light)
  }
  blade([s*.158,1.205,-.092],[s*.622,1.945,.043],[s*1.136,2.33,-.244],.158,amber,white);
  bone('tail',0,1.15,-.321);
  for(let i=0;i<3;i++){
   const a=[0,1.15,-.321],x=s*(i*.29+.137);
   blade(a,[x*.53,.719,-.883],[x,.126+i*.081,-.743],.153,i%2?dark:gold,white)
  }
 }
 bone();
 ball(0,1.163,.056,.391,.528,.402,amber,0,.24);
 ball(0,1.049,.176,.324,.399,.331,dark);
 for(const s of S){
  bone('rear'+s,s*.211,.8,.162);
  const x=s*.211;
  ball(x,.8,.162,.153,.247,.177,dark);
  line([x,.734,.154],[x*1.34,.526,.395],.09,amber,.67);
  for(let j=-1;j<=1;j++){
   const p=[x*1.38+j*.083,.473,.512];
   line([x*1.341,.561,.359],p,.062,light,.84);
   line(p,[p[0]+.029*j,.362,.571],.055,dark)
  }
  bone();
  for(let j=0;j<4;j++){
   blade([0,1.433,.366],[s*.308,1.23,.492],[s*(.173+.17*j),.943+.139*j,.499-.097*j],.127,[pale,light,amber,dark][j],white)
  }
 }
 bone('head',0,1.461,.213);
 ball(0,1.68,.263,.369,.355,.383,light);
 for(const s of S){
  const x=s*.165;
  for(let j=0;j<3;j++){
   blade([s*.059,1.634,.485],[s*.432,1.779-j*.151,.368],[s*(.751-j*.036),1.916-.212*j,.115],.124,j%2?amber:black,light)
  }
  eye(s,x,1.699,.563,.115,0xfb7818,.42);
  line([s*.026,1.749,.662],[s*.397,1.926,.365],.073,dark,1.077);
  blade([x,1.791,.288],[s*.402,2.175,.06],[s*.522,2.427,-.303],.105,dark,light)
 }
 sweep([[0,1.652,.554,.135],[0,1.642,.747,.095],[0,1.583,.823,.056],[0,1.489,.813,.002]],0xff9226);
 blade([0,1.786,.64],[-.162,2.24,.306],[.109,2.486,-.29],.126,pale,gold);
 gem(0,1.903,.561,.069,white,dark);
 gem(0,1.232,.561,.114,ice,dark)
}
}
return function(parent,k,d){
 const key=4*k+d;
 if(!forms.has(key))forms.set(key,build(k,d));
 const mount=group(parent),rig={},feet=[];
 for(const {name,geo,pivot,parent:link} of forms.get(key)){
  if(!geo.attributes.position.count)continue;
  const mesh=new T.Mesh(geo,strongInk);
  mesh.layers.set(1);
  const host=rig[link];
  mesh.position.copy(pivot);if(host)mesh.position.sub(host.userData.pivot);
  mesh.userData.pivot=pivot;
  (host||mount).add(mesh);rig[name]=mesh;
  if(name.startsWith('rear')||name.startsWith('front'))feet.push(mesh)
 }
 return {mount,k,d,key,rig,body:rig.body,feet,phase:0}
}
})();
