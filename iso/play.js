// One particle buffer serves the torch embers, impact stars and quiet motes.
const maxParticles=24576;
const follow=new V(),chips={},rain=new T.BufferGeometry(),dustPos=new Float32Array(maxParticles*3),dustCol=new Float32Array(maxParticles*3),sparkSize=new Float32Array(maxParticles);
for(let [key,array,stride] of [['position',dustPos,3],['color',dustCol,3],['stamp',sparkSize,1]])rain.setAttribute(key,new T.BufferAttribute(array,stride).setUsage(T.DynamicDrawUsage));
const dustShader=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pixel:{value:1}},
 vertexShader:`uniform float pixel;attribute vec3 color;attribute float stamp;varying vec3 hue;varying float glyph;
 void main(){hue=color;glyph=abs(stamp);
 gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
 if(stamp<0.)gl_Position.z-=.0105;
 if(glyph>=200.){gl_PointSize=max(1.,floor(pixel*(glyph-200.)+.5));return;}
 gl_PointSize=glyph<.1?1.7:max(1.,floor(pixel*(glyph>=48.?glyph-48.:glyph)+.5));
 }`,
 fragmentShader:`varying vec3 hue;varying float glyph;
 void main(){
 if(glyph>=200.){gl_FragColor=vec4(hue,1.);return;}
 if(glyph<.1){gl_FragColor=vec4(vec3(.69,.574,.382),hue.r*1.48);return;}
 vec2 d=abs(floor(gl_PointCoord*glyph)-floor(glyph*.5));
 float u=max(d.x,d.y);
 // Cold exhaust from the spirits. It is painted on the same pixel grid as the cels.
if(glyph>17.){
 vec2 uv=(floor(gl_PointCoord*glyph)+.5)/glyph;
 float t=hue.x;
 if(glyph>=48.){
 // A stepped, split flame. The base stays white while the separated tips cool.
 float h=1.-uv.y;
 float x=uv.x-.5+hue.z*.18*h+.074*h*sin(9.*h-t);

 float a=abs(x+.035*sin(14.*h+t))-(1.-h)*.186;
 float L=abs(x+.157+.057*sin(8.*h-t))-(.75-h)*.13;
 float R=abs(x-.165+.041*sin(12.*h+t))-(.69-h)*.147;
 float g=min(max(a,h-.84-.117*sin(t)),min(max(L,h-.62-.16*cos(1.7*t)),max(R,h-.51-.13*sin(1.3*t))));
 if(h<.077+abs(x)*.55||g>.003)discard;
 vec3 c=g>-.021?vec3(.18,.32,.87):g>-.047?vec3(.29,.57,1.):g>-.074?vec3(.64,.86,1.):vec3(.99,1.,1.);
 gl_FragColor=vec4(c,(.83-.13*h)*min(1.,hue.y*1.68));return;
}
if(glyph>=32.){
 // Chunky rolling lobes, with a bright leading edge that cools into blue-grey.
 vec2 p=uv-.5;
 float s=hue.y;
 p.x+=.065*sin(9.*p.y+s+t*6.);
 p.y+=.038*cos(13.*p.x+t*7.+s);
 float l=min(length(p-vec2(.13,.027)),length(p-vec2(-.104,.06))-.03);
 l=min(l,length(p+vec2(.016,.124))-.045);
 float r=l/(.092+.208*sin(2.52*t));
 if(r>1.)discard;
 vec3 bolt=r>.84?vec3(.27,.44,.88):r>.61?vec3(.45,.66,1.):p.y<-.057?vec3(.96,.99,1.):vec3(.69,.85,1.);
 float a=min(1.,t*10.)*(1.-smoothstep(.19,1.,t));
 vec3 c=mix(bolt,vec3(.29,.4,.65),.74*t);
 gl_FragColor=vec4(c,(.58-.22*r)*a);return;
}


 if(glyph>29.){
 vec2 p=uv-.5;
 p.x+=.035*sin(p.y*12.+hue.y+6.*t);
 float r=min(length(p-vec2(.073,.038)),length(p-vec2(-.071,-.023))-.018);
 float edge=r/(.118+.086*sin(3.14*t)+.014*t);
 if(edge>1.)discard;
 vec3 c=edge>.84?vec3(.23,.41,.86):edge>.62?vec3(.39,.63,.97):
 p.y<-.016?vec3(.97,.99,1.):vec3(.69,.855,1.);
 float a=hue.z*(.77-.36*edge)*min(1.,t*9.+.11)*pow(1.-t,1.57);
 gl_FragColor=vec4(c,a);return;
}


 if(glyph<19.){
 // Three soft-edged lobes of translucent smoke peel apart as they rise.
 vec2 p=uv-.5;
 p.x+=.063*sin(12.*p.y+6.*t+hue.y);
 float r=min(length(p-vec2(-.116,.093)),length(p-vec2(.133,.05))-.047);
 r=min(r,length(p-vec2(.012,-.12))-.012);
 float edge=r/(.13+.246*t);
 if(edge>1.)discard;
 vec3 c=edge>.81?vec3(.31,.46,.77):p.y<-.066?vec3(.81,.88,1.):vec3(.56,.73,1.);
 gl_FragColor=vec4(c,(.52-.22*edge)*min(1.,t*6.)*(1.-t));return;
 }
 // Forked tongues with a white core, a blue border and detached tips.
 float h=1.-uv.y;
 float x=uv.x-.5+hue.z*h*.21;
 float sway=.065*sin(h*9.-t)+.043*sin(t*1.4-h*6.);
 float center=x+sway*(.37+h);
 float tip=.79+.115*sin(t+.53)+.079*sin(t*1.47);
 float f=max(abs(center)-.185*(1.-h/tip),h-tip);
 float l=max(abs(x+.176-.047*sin(t+h*8.))-.093*(1.-h/.64),h-.545-.17*cos(t*.94));
 float r=max(abs(x-.154+.048*cos(h*7.-t))-.087*(1.-h/.68),h-.48-.16*sin(t));
 float edge=min(f,min(l,r));
 if(h<.136+abs(x)*.43||edge>.024)discard;
 vec3 c=edge>.001?vec3(.22,.44,1.):edge>-.046?vec3(.4,.68,1.):edge>-.068?vec3(.79,.92,1.):vec3(1.);
 float a=edge>.001?.63:edge>-.046?.85:.98;
 gl_FragColor=vec4(c,a*hue.y*min(1.,(h-.094)*6.));return;
}


 if(glyph>=12.){
 // A cluster of stepped lobes. The hot rim breaks into flecks as the puff rises.
 float frame=glyph-12.;
 vec2 v=floor(gl_PointCoord*glyph)-floor(glyph*.5);
 float r=4.-frame*.39;
 float a=min(length(v+vec2(2.,-1.)),length(v-vec2(2.,1.))-.7);
 a=min(a,length(v-vec2(.0,-2.))-.1);
 float check=fract(dot(v,vec2(.37,.63)));
 if(a>r+.18 || check<frame*.125-.08)discard;
 vec3 c=a>r-.79?hue*.56:v.y< -1.&&a>r-2.?hue*1.32:hue;
 gl_FragColor=vec4(c,.87-frame*.153);return;
 }

 if(glyph==4.){gl_FragColor=vec4(hue,1.);return;}
 if(glyph>=5.){
 if(min(d.x,d.y)>.2&&d.x+d.y>glyph*.29)discard;
 gl_FragColor=vec4(u<.5?vec3(1.,1.,.82):u<glyph*.34?mix(hue,vec3(1.,.965,.608),.53):hue,1.);
 }else if(glyph>=3.){
 if(u>.5&&d.x>.5)discard;
 gl_FragColor=vec4(u<.5?vec3(1.,.954,.578):hue,1.);
 }else gl_FragColor=vec4(hue,1.);
 }`});
const dust=new T.Points(rain,dustShader);dust.renderOrder=8;dust.frustumCulled=false;
dust.layers.set(3);scene.add(dust);


function chip(c,kind){
 let tag=c+'-'+kind;
 if(!chips[tag]){
 let b=new Batch();
 
 if(kind=='bone'){
 b.cyl(0,0,0,.024,.38,paleBone,4,10);
 for(let k of [-1,1]){
 b.cyl(0,.16*k,0,k>0?.025:.046,.079,paleBone,4,10,k>0?1.84:.55);
 b.gem(.012,.19*k,.005,.084,.089,.087,paleBone,4);
 b.gem(-.029,.18*k,-.011,.077,.08,.067,paleBone,4)}
 }
 
 else b.gem(0,0,0,1,1,1,c,kind=='spark'?5:3);
 let m=b.bake(level,false);chips[tag]=m.geometry;m.geometry.userData.shared=true;m.removeFromParent()}
 
 return new T.Mesh(chips[tag],shader)}
// Keep one reusable set of instance matrices per piece of art. Hundreds of
// chips can be alive in the same room, but they share just a few materials.
const debrisBatches=new Map();
function packDebris(){
 for(const batch of debrisBatches.values())batch.count=0;
 function push(m){
  const p=m.position;
  if(abs(p.x-hero.x)>min(zoom*1.65,32)||abs(p.z-hero.z)>zoom*1.84)return;
  const key=m.geometry===flat?m.material:m.geometry;
  let batch=debrisBatches.get(key);
  if(!batch||batch.count===batch.instanceMatrix.count){
   const next=new T.InstancedMesh(m.geometry,m.material,batch?batch.count*2:32);
   next.instanceMatrix.setUsage(T.DynamicDrawUsage);
   next.count=batch?.count||0;
   if(batch){
    next.instanceMatrix.array.set(batch.instanceMatrix.array);
    batch.removeFromParent();batch.dispose()
   }
   next.frustumCulled=false;next.matrixAutoUpdate=false;
   scene.add(next);debrisBatches.set(key,batch=next)
  }
  m.updateMatrix();batch.setMatrixAt(batch.count++,m.matrix)
 }
 for(const f of frags)if(f.kind==='bone'||f.kind==='splash')push(f.m);
 for(const t of loot)push(t.m);
 for(const batch of debrisBatches.values()){
  batch.visible=batch.count>0;
  if(batch.visible)batch.instanceMatrix.needsUpdate=true
 }
}
function burst(a,c,n,y,remain=false){
 if(a.slime||a.rat&&remain){splash(a,n,y,remain);return}
 for(let i=0;i<n;i++){
 let kind=remain?'bone':'spark',m=remain?chip(c,kind):new T.Object3D(),s=remain?.198:.069;
 
 if(kind=='bone'){
 m.rotation.x=PI*fxrand();m.rotation.y=PI*fxrand();m.scale.setScalar(.57+.51*fxrand())}
 else m.scale.set(s,remain?.023:.038,s*1.53);
 m.position.set(a.x,y,a.z);
 let total=remain?19:.172+fxrand()*.112;frags.push({m,kind,index:i,rgb:color(c),total,x:(fxrand()-.5)*(remain?6:11),z:(fxrand()-.5)*(remain?6:11),y:fxrand()*(remain?4:6),life:total})}}
function drop(a,n,potion){
 for(let i=0;i<n+Number(potion);i++){
 let kind=i==n?'potion':'gold',m=new T.Mesh(flat,kind=='gold'?coins[0]:vialInk);
 m.position.set(a.x,.66,a.z);loot.push({m,kind,spin:i*3,x:a.x,z:a.z,vx:range(-2,2),vz:range(-2,2),vy:range(2,4.2),age:0})}}
const ribbons=new Map();
function ring(inner,outer,angle,c){
 let key=[inner,outer,angle,c].join();
 if(!ribbons.has(key)){
 let g=new T.RingGeometry(inner,outer,42,1,-angle/2,angle);g.userData.shared=true;
 ribbons.set(key,new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color().setRGB(...color(c)),side:T.DoubleSide,transparent:true,opacity:.82,depthWrite:false,blending:T.AdditiveBlending})))}
 let q=ribbons.get(key).clone();q.rotation.order='YXZ';q.rotation.x=-PI/2;level.add(q);return q}
function warning(a){
 let q=ring(a.reach-.049,a.reach,a.attack==2?tau:2.17,0xff4223);
 q.position.set(a.x,.085,a.z);q.rotation.y=a.face-PI/2;
 frags.push({m:q,kind:'warning',life:a.wind,a})}
function arc(a,r,side,all=false){
 if(!all&&a.blade)return;
 let q=ring(r-.138,r,all?tau:2.46,a===hero?0xffedb0:0xff8839);
 if(!all){
 let geo=q.geometry;
 if(!geo.userData.taper){
 let p=geo.attributes.position;
 for(let i=0;i<43;i++){
 let k=1-(.138/r)*Math.pow(sin(PI*i/42),.64);
 p.setXY(i,p.getX(43+i)*k,p.getY(43+i)*k)}
 p.needsUpdate=true;geo.userData.taper=true}
 }
 q.position.set(a.x,all?.11:.9,a.z);q.rotation.y=a.face-PI/2-.58*side;
 if(!all)q.rotation.x+=.218*side;
 frags.push({m:q,kind:'arc',side,life:.162,a})}
function effects(dt){
 for(let i=frags.length-1;i>=0;i--){
 let f=frags[i],m=f.m,p=m.position;f.life-=dt;
 if(f.life<=0){m.removeFromParent();frags.splice(i,1);continue}
 if(f.kind=='splash'){fallDrops(f,dt);continue}
 if(f.kind=='warning'){if(f.a.dead){f.life=0;m.visible=false}m.scale.setScalar(.65+.35*(1-f.life/f.a.full));continue}
 if(f.kind=='arc'){p.x=f.a.x;p.z=f.a.z;m.rotation.y+=dt*7*f.side;m.scale.setScalar(1.05-f.life);continue}
 if(p.y>.058){
 p.y=max(.058,p.y+dt*f.y);f.y-=12*dt;
 if(free(p.x+dt*f.x,p.z+dt*f.z,.025)){p.x+=dt*f.x;p.z+=dt*f.z}
 m.rotation.x+=dt*12;m.rotation.y+=dt*6}
 if(p.y<=.058){
 m.rotation.x=PI/2*(f.kind=='bone'?1:0)}
 
 if(f.life<1&&f.kind!='spark')m.scale.multiplyScalar(1-dt*3)}
 for(let i=loot.length-1;i>=0;i--){
 let t=loot[i],p=t.m.position;t.age+=dt;
 if(t.kind=='gold')t.m.material=coins[[0,0,1,2,1,0,0][(t.spin+floor(t.age*16))%7]];
 if(t.age<.45){t.x+=dt*t.vx;t.z+=dt*t.vz;p.y=max(.18,p.y+dt*t.vy);t.vy-=15*dt}
 else{
 let d=dist(t,hero);
 if(d<.433){
 if(t.kind=='potion'){sfx('drink')}else{sfx('coin')}
 done();t.m.removeFromParent();loot.splice(i,1);continue}
 if(t.age>4){t.m.removeFromParent();loot.splice(i,1);continue}
 if(d<6.7&&clear(t,hero,.015)||d<4.2&&t.age<2.3){
 let v=min(1,dt*(6+t.age*3)/d);
 t.x=lerp(t.x,hero.x,v);t.z=lerp(t.z,hero.z,v);p.y=lerp(p.y,.93,v)}
 else p.y=.22+.073*sin(sim*4)}
 p.x=t.x;p.z=t.z}
}
// Track a shoulder in the camera's horizontal plane. Turning in place
// never sends the ember through the face. Movement leaves a short lag.
const emberGoal=new V(),emberPos=new V(),emberOffset=new V();
const emberRight=new V(1,0,-1).normalize();
let emberOwner,emberTime=-1;
function followEmber(){
 const t=drawTime,dt=t-emberTime,f=hero.flame;
 // Keep fire clear of raised tools, the bow limb and the staff crown.
 const working=!!tool;
 const staff=hero.brand.visible;
 const gap=(working?.48:hero.bowDrawn?.67:staff?1.08:.845)+.06*sin(t*1.8)+.024*sin(t*4.3);
 emberGoal.copy(hero.g.position).addScaledVector(emberRight,gap);
 emberGoal.y+=hero.scale*(working||hero.bowDrawn||staff?2.47:2.075)+.079*sin(t*2.8)+.025*cos(t*4.1);
 if(emberOwner!==hero||dt<0||dt>.4||emberPos.distanceToSquared(emberGoal)>3){
  emberOwner=hero;emberPos.copy(emberGoal)
 }else{
  emberPos.lerp(emberGoal,1-Math.exp(-dt*11));
  emberOffset.subVectors(emberPos,emberGoal).clampLength(0,.32);
  const separation=gap+emberOffset.dot(emberRight);
  const clearance=working?.4:.60;
  if(separation<clearance)emberOffset.addScaledVector(emberRight,clearance-separation);
  emberPos.copy(emberGoal).add(emberOffset)
 }
 emberTime=t;
 hero.g.worldToLocal(f.g.position.copy(emberPos))
}
function flamesAndLight(){
 followEmber();
 let n=0;
 function point(x,y,z,r,g,b,glyph=0){if(n>=sparkSize.length)return;sparkSize[n]=glyph;let i=3*n++;dustPos[i]=x;dustPos[i+1]=y;dustPos[i+2]=z;dustCol[i]=r;dustCol[i+1]=g;dustCol[i+2]=b}
 let x=hero.x,z=hero.z;
 teamParticles(point);
 for(let f of flames){
 let g=f.g,t=drawTime+f.t;g.getWorldPosition(f.world);
 if(!f.isHero&&dist(f.world,browse||hero)>zoom*1.4)continue;
 let s=f.scale*(1+.072*sin(t*17)+.05*sin(t*32));
 g.scale.setScalar(s);
 if(f.isHero)g.quaternion.copy(g.parent.getWorldQuaternion(quat)).invert();
 if(f.isHero){
  const trail=f.trail??=Array.from({length:6},()=>f.world.clone());
  if(trail[0].distanceToSquared(f.world)>3||drawTime<f.trailTime)
   for(const p of trail)p.copy(f.world);
  if(!f.trailTime||drawTime-f.trailTime>=.038||drawTime<f.trailTime){
   for(let j=trail.length-1;j>0;j--)trail[j].copy(trail[j-1]);
   trail[0].copy(f.world);f.trailTime=drawTime
  }
  for(let j=1;j<trail.length;j++){
   const p=trail[j],heat=1-j/7;
   if(p.distanceToSquared(f.world)>.013)
    point(p.x+.023*sin(t*6+j),p.y+.044*j,p.z+.014*cos(t*4+j),heat+.22,heat*.51,.045,j<3?3:2)
  }
 }
 f.aura.material.opacity=.565;
 f.aura.scale.setScalar(1.81+.129*sin(t*19));
 for(let i=0;i<14;i++){
 let u=(t*(.59+.014*i)+i*.383)%1;
 point(f.world.x+.332*cos(i*3+t*2+u)*s+u*.382,f.world.y+(.23+u*1.46)*s,f.world.z+.225*sin(i*8+u*3)*s,1.-u*.13,.39+.433*(1-u),.08,u>.86?1:i%4==2&&u>.27&&u<.68?5:i%3==1&&u<.78?3:2)}
 }
 
 for(let v of votives)v.g.getWorldPosition(v.world);
 let closest=votives.slice().sort((a,b)=>dist(a.world,browse||hero)-dist(b.world,browse||hero));
 for(let i=0;i<6;i++){
 if(!closest[i]){uniforms.wax.value[i].w=0;continue}let p=closest[i].world;
 uniforms.wax.value[i].set(p.x,p.y,p.z,.453+.054*sin(drawTime*15+i*13));
 for(let j=0;j<3;j++){
 let v=(drawTime*.89+j*.36)%1;
 point(p.x+.066*sin(5*drawTime+i+v),p.y+v*.48,p.z+.071*cos(drawTime*2+v),.72*(1-v),.296*(1-v),.027,1)}
 }
 let p=hero.flame.world;sun.position.copy(p);sun.position.y=max(.93,p.y+.17);
 let warm=1+.045*cos(drawTime*18)+.051*sin(drawTime*8);
 lamps[0].set(sun.position.x,sun.position.y,sun.position.z,8.37+min(torch,5)*.43);
 tints[0].set(19.4,8.51,2.61).multiplyScalar(warm*(1+.128*torch));
 let order=lights.slice();
 for(const t of traps){
  if(!t.fireTrap||!t.heat||dist(t,hero)>15)continue;
  const heat=t.heat;
  order.push({x:t.x,z:t.z,y:.36+.82*heat,c:0xff892e,p:heat*(18+2*cos(drawTime*31)),r:2.1+2.54*heat});
  for(let i=0;i<14+heat*18;i++){
   let u=(drawTime*(1.3+i*.016)+i*.618)%1;
   let r=.2+.46*(i*7%13)/12+.21*u,a=i*2.4+u*.17;
   point(t.x+r*cos(a),.22+u*(.5+2.27*heat),t.z+r*sin(a),1,.76-.41*u,.105,u>.69?1:i%6?2:5)
  }
 }
 order.sort((a,b)=>dist(a,browse||hero)-dist(b,browse||hero));
 for(let j=1;j<=10;j++){
 let l=order[j-1];if(!l){lamps[j].w=0;continue}
 let a=l.f?l.f.world:l,v=l.f?1+.064*sin(drawTime*16+l.f.t)+.08*cos(drawTime*7+l.f.t):1;
 lamps[j].set(a.x,a.y,a.z,l.r);
 let c=color(l.c);tints[j].set(c[0]**2,c[1]**2,c[2]**2).multiplyScalar(l.p*v)}
 let count=11;
 for(let s of spirits){
 let t=clamp((s.age+drawTime-sim)/.73,0,1);
 if(t<=0||t>=1)continue;
 let intensity=sin(PI*Math.pow(t,.64))**2;
 lamps[count].set(s.home.x,.48+.27*intensity,s.home.z,2.53);
 tints[count++].set(2.32,4.91,11.24).multiplyScalar(intensity)
 }
 uniforms.lightCount.value=stormLight(count);

 for(let i=0;i<270;i++){
 let u=floor(x/18)*18+(i*13.432)%35-9,v=floor(z/18)*18+(i*21.19)%35-9,b=.14+.125*sin(i*4+drawTime);
 point(u+sin(drawTime*.38+i),.3+(i*.711+drawTime*.107)%3.67,v+.32*cos(drawTime+i),b,b*.84,b*.53)}
  for(let f of frags)if(f.kind=="spark"){
 let p=f.m.position,j=f.index,age=f.life/f.total;
 let sz=age>.58&&j===0?11:age>.42&&j%3===1?7:age>.25?(j%3?3:5):2;
 point(p.x,p.y,p.z,f.rgb[0],f.rgb[1],f.rgb[2],-sz);
 if(j%2===0&&age>.33)point(p.x-.027*f.x,p.y-.027*f.y,p.z-.027*f.z,f.rgb[0],f.rgb[1]*.53,f.rgb[2],-2)
 }
 paintSpellPixels(point);paintStorm(point);
 dustShader.uniforms.pixel.value=target.height/(zoom*42);
 trailMaterial.uniforms.raster.value.setScalar(max(1.,target.height/(zoom*42)));
 rain.setDrawRange(0,n);
 for(const attr of [rain.attributes.stamp,rain.attributes.position,rain.attributes.color]){
  attr.clearUpdateRanges();attr.addUpdateRange(0,n*attr.itemSize);attr.needsUpdate=true
 }
}
// Tapered bands follow the sword's measured path. Texture steps are in character pixels.
const trailMaterial=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,uniforms:{raster:{value:new T.Vector2()}},
 vertexShader:`attribute vec4 shade;varying vec4 path;
 void main(){path=shade;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 varying vec4 path;uniform vec2 raster;
 void main(){
 vec2 pixel=gl_FragCoord.xy/raster;
 vec2 delta=(floor(pixel)+.5-pixel)*raster;
 vec2 q=path.xy+dFdx(path.xy)*delta.x+dFdy(path.xy)*delta.y;
 float age=clamp(q.x,0.,1.),r=q.y;
 float energy=1.-age;
 bool friendly=path.z>.5;
 vec3 hot=friendly?vec3(.91,.967,1.):vec3(1.,.917,.54);
 vec3 accent=friendly?vec3(.59,.745,1.):vec3(1.,.311,.119);
 vec3 tail=friendly?vec3(.26,.415,.84):vec3(.717,.094,.083);
 float d=(1.-r)/max(.04,energy);
 float bits=fract(dot(floor(pixel),vec2(.5,.25)));
 vec4 color;
 if(r>1.||age>.989||r<.0)discard;
 if(d<.078)color=vec4(age<.71?hot:accent,1.);
 else if(d<.165)color=vec4(age<.54?accent:tail,.9);
 else if(abs(r-.697-.12*age)<.028*energy)color=vec4(accent,.86);
 else if(d<.37&&bits<.51)color=vec4(accent,.33);
 else if(d<.84&&bits<.251)color=vec4(tail,.24);
 else discard;
 gl_FragColor=color;
 }`});
function traceBlade(a){
 if(!a.trail&&!a.strike)return;
 if(!a.trail){
 let geo=new T.BufferGeometry(),ix=[];
 for(let j=0;j<11;j++){let k=2*j;ix.push(k,k+2,k+1,k+1,k+2,k+3)}
 geo.setIndex(ix);
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(72),3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('shade',new T.BufferAttribute(new Float32Array(96),4).setUsage(T.DynamicDrawUsage));
 a.trail=new T.Mesh(geo,trailMaterial);a.trail.frustumCulled=false;a.trail.layers.set(3);a.trail.renderOrder=5;
 a.pathTrail=[];a.g.add(a.trail)}
 const p=a.pathTrail,span=.146;
 while(p.length&&sim-p[p.length-1].time>span)p.pop();
 if(a.strike&&!a.roll){
 a.blade.updateWorldMatrix(true,false);
 let point=u=>new V(0,u,0).applyMatrix4(a.blade.matrixWorld);
 if(p.length&&p[0].time===sim){p[0].points[0].set(0,.361,0).applyMatrix4(a.blade.matrixWorld);p[0].points[1].set(0,1.182,0).applyMatrix4(a.blade.matrixWorld)}else p.unshift({time:sim,points:[point(.361),point(1.182)]})}
 a.trail.visible=p.length>1;
 if(!a.trail.visible)return;
 let geo=a.trail.geometry,attr=geo.attributes;
 for(let j=0;j<p.length;j++)for(let k=0;k<2;k++){
 let q=p[j],i=2*j+k,v=q.points[k];
 attr.position.setXYZ(i,v.x,v.y,v.z);attr.shade.setXYZW(i,(sim-q.time)/span,k,a.ally?1:0,1)}
 geo.setDrawRange(0,6*(p.length-1));attr.position.needsUpdate=attr.shade.needsUpdate=true
}


 let lastLightPose=-1,shadowDepth=0,mirrorSize=0;
// Render two consecutive simulation poses. The collision and AI state is never
// overwritten by the pose used for drawing.
const fixedStep=1/60;
let drawTime=0;
const cameraAim=new V(),cameraPrev=new V(),cameraAt=new V(),cameraTarget=new V();
function resetFollow(){
 followPlayer();
 cameraAim.set(hero.x,.78,hero.z);cameraPrev.copy(cameraAim);follow.copy(cameraAim)
}
function trackHero(){
 // Two cascaded dampers filter knockback and sudden reversals. Work in fixed
 // time so the framing stays identical at different monitor refresh rates.
 cameraPrev.copy(follow);
 cameraTarget.set(hero.x,.78,hero.z);
 const k=1-Math.exp(-9.15*fixedStep);
 cameraAim.lerp(cameraTarget,k);
 follow.lerp(cameraAim,k);
}
function windAmount(a){
 if(a.wind>0)return 1-a.wind/a.full;
 if(a.strike>0&&a.type!='hero')return max(0,1-(a.duration-a.strike)/.096)**2;
 return 0
}
function rememberPose(a){
 a.px=a.x;a.pz=a.z;a.lastFace=a.drawFace??a.face;
 a.lastStep=a.gait;a.lastSwing=a.strike;a.lastRoll=a.roll;
 a.lastSpeed=a.speed;a.lastDX=a.dx;a.lastDZ=a.dz;
 a.lastStun=a.recoil??0;a.lastWind=windAmount(a);
 a.lastBlock=a.guardLift??0;
}
function finishPose(a){
 // Limit very fast changes of facing when a new opponent takes priority.
 const turn=wrap(a.face-a.lastFace);
 a.drawFace=a.lastFace+clamp(turn*.61,-.57,.57);
 a.recoil=lerp(a.lastStun,min(1,a.stun*13),a.stun>.045?.54:.35);
 a.guardLift=lerp(a.lastBlock,a.blocking?1:0,.44)
}
function poseAt(a,dt,t){
 const view=a.visual??=Object.create(a);
 if(a.px===undefined){rememberPose(a);finishPose(a)}
 view.x=lerp(a.px,a.x,t);view.z=lerp(a.pz,a.z,t);
 view.face=lerp(a.lastFace,a.drawFace,t);
 view.gait=lerp(a.lastStep,a.gait,t);
 view.speed=lerp(a.lastSpeed,a.speed,t);
 view.dx=lerp(a.lastDX,a.dx,t);view.dz=lerp(a.lastDZ,a.dz,t);
 view.strike=lerp(a.lastSwing||a.strike,a.strike,t);
 view.roll=lerp(a.lastRoll||a.roll,a.roll,t);
 view.bend=lerp(a.lastWind,windAmount(a),t);
 view.recoil=lerp(a.lastStun,a.recoil,t);
 view.guardLift=lerp(a.lastBlock,a.guardLift,t);
 animate(view,dt);
 if(a.blade&&(a!==hero||a.armed&&a.kind===1))traceBlade(a)
}


function render(dt){
 const blend=phase!="play"?1:clamp(acc/fixedStep,0,1);
 drawTime=max(0,sim-(1-blend)*fixedStep);
 if(!hero.isTrainer&&hero.kind===2&&hero.bowDrawn!==bowInUse())updateHands();
 for(let a of actors)if(!a.dead){
 a.g.visible=!(a===hero&&S.rebirth)&&dist(a,browse||hero)<zoom*1.57;
 if(a.g.visible)poseAt(a,dt,blend)}
 const visitor=paintSpar();
 paintBuddy(hero,dt,null,visitor);
 paintPartner(hero,dt,visitor||(focus&&!focus.dead?focus:null));
 for(let o of props){
 let center=browse||hero,x=o.x-center.x,z=o.z-center.z;
 o.g.visible=hypot(x,z)<zoom*1.84;
 if(o.cut){
 let cut=o.coversGate||(abs(x-z)<2.21&&x+z>.25&&x+z<6.85);
 if(o.cut===2&&gate.open&&o.z===gate.z&&o.x>gate.x&&o.x<gate.x+5)cut=true;
 if(!cut&&hero.buddy?.mount.visible){
  const u=o.x-hero.buddy.x,v=o.z-hero.buddy.z;
  cut=abs(u-v)<1.92&&u+v>.21&&u+v<7.9
 }
 if(o.cut===1&&!cut)cut=foes.some(a=>!a.dead&&dist(a,hero)<4.1&&abs(o.x-a.x-o.z+a.z)<1.68&&o.x+o.z>a.x+a.z&&o.x+o.z<a.x+a.z+4.73);
 o.g.scale.y=lerp(o.g.scale.y,cut?.156:1,1-Math.exp(-dt*18))}}
 paintMagic(blend);flamesAndLight();packDebris();
 const at=browse?cameraAt.copy(browse):cameraAt.lerpVectors(cameraPrev,follow,blend);
 cam.position.copy(at).addScaledVector(viewDir,40);cam.lookAt(at);
 paintVisitors(dt);
 post.uniforms.time.value=uniforms.clock.value=drawTime;
 post.uniforms.hurt.value=damage;
 post.uniforms.fade.value=phase=='stairs'?clamp(1-phaseTime/.87,0,1):phase=='death'?.41:clamp(.38+(sim-transition)*2,0,1);
 
 renderer.shadowMap.autoUpdate=false;
 scene.updateMatrixWorld();scene.matrixWorldAutoUpdate=false;
 // Shadows need the entire character rig, which the water pass already sees.
 // Reuse both textures between physics ticks. The saved mirror matrix keeps
 // the reflections registered to the floor as the interpolated camera moves.
 const sizeKey=target.width*65536+target.height;
 if(lastLightPose!==sim||shadowDepth!==depth||mirrorSize!==sizeKey){
 transfer.visible=false;mirrorCam.copy(cam);mirrorCam.layers.set(0);mirrorCam.layers.enable(1);mirrorCam.layers.enable(2);spritePass.value=2;
 mirrorCam.position.y=-cam.position.y;
 mirrorCam.lookAt(at.x,-at.y,at.z);
 mirrorCam.updateMatrixWorld();
 uniforms.mirror.value.multiplyMatrices(mirrorCam.projectionMatrix,mirrorCam.matrixWorldInverse);
 uniforms.reflection.value=1;uniforms.water.value=null;
 renderer.shadowMap.needsUpdate=true;
 renderer.setRenderTarget(waterView);renderer.render(scene,mirrorCam);
 lastLightPose=sim;shadowDepth=depth;mirrorSize=sizeKey;
 uniforms.reflection.value=0;uniforms.water.value=waterView.texture;
 }
 inkPass();cam.layers.enable(3);transfer.visible=true;
 renderer.setRenderTarget(target);renderer.render(scene,cam);scene.matrixWorldAutoUpdate=true;renderer.setRenderTarget(null);renderer.render(postScene,postCam);labels()
}

