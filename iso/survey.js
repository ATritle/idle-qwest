// Camera browsing is independent of the simulation. Selecting a destination resumes follow.
const gates=[],mini=$('mini'),mapPen=mini.getContext('2d'),terrain=document.createElement('canvas');
terrain.width=mini.width;terrain.height=mini.height;
let browse=null,drag=null,chosenGround=null,lastMini=-1;
const mapBusy=()=>S.trip||voyage||rising||S.rebirth;
function closeGround(){$('ground').hidden=true;chosenGround=null}
function followPlayer(){browse=null;drag=null;closeGround();$('locate').classList.remove('browsing');drawn=-1}
function panTo(x,z){
 const lo=S.zone===coinhouse?-11:S.zone?-43:-87,hi=S.zone===coinhouse?11:S.zone?43:9;
 browse=new V(clamp(x,lo,hi),.78,clamp(z,lo,hi));$('locate').classList.add('browsing');drawn=-1
}
$('locate').onclick=followPlayer;
function floorPoint(x,y){
 const v=new V(x/W*2-1,1-y/H*2,0).unproject(cam);
 v.addScaledVector(viewDir,-v.y/viewDir.y);return v
}
function showGround(x,y){
 closeGround();
 if(mapBusy())return;
 const point=floorPoint(x,y);
 if(!tiles.has(id(point.x,point.z))){toast('Choose open ground inside the map');return}
 const spot=freePoint(point);
 if(!spot){toast('No path to this spot');return}
 chosenGround=spot;
 const menu=$('ground');menu.hidden=false;
 menu.style.left=clamp(x+8,5,W-menu.offsetWidth-6)+'px';
 menu.style.top=clamp(y+7,5,H-menu.offsetHeight-6)+'px';
}
$('walkHere').onclick=()=>{const p=chosenGround;closeGround();if(p&&!mapBusy())walkTo(null,p)};
$('idleHere').onclick=()=>{closeGround();if(!mapBusy()){stop();followPlayer()}};
$('dismissGround').onclick=closeGround;
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#ground'))closeGround()},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!mod.open)followPlayer()});
surface.onpointerdown=e=>{
 if(mapBusy()||!e.isPrimary||e.button>0)return;
 const [x,y]=locate(e);
 drag={id:e.pointerId,x,y,origin:(browse||cameraAt).clone(),moved:false};
 surface.setPointerCapture(e.pointerId)
};
function dragMove(e){
 if(drag?.id!==e.pointerId)return false;
 const [x,y]=locate(e),u=drag.x-x,v=drag.y-y;
 if(!drag.moved&&hypot(u,v)<6)return true;
 drag.moved=true;surface.style.cursor='grabbing';hover=null;
 const d=zoom/H/Math.SQRT2;
 panTo(drag.origin.x+(v/viewDir.y+u)*d,drag.origin.z+(v/viewDir.y-u)*d);
 return true
}
surface.onpointercancel=()=>{drag=null};
surface.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 const moved=drag.moved;drag=null;surface.style.cursor='crosshair';
 if(!moved&&!mapBusy())sceneClick(e)
};
// One folded surface per gate. The upper half contains the rising vapour,
// the lower half lets it spill over the front of the threshold.
const portalVapour=(()=>{
 const shape=new T.BufferGeometry(),inks=new Map();
 shape.setAttribute('position',new T.Float32BufferAttribute([
  -1.44,.224,1.42, 1.44,.224,1.42, -1.44,.224,0, 1.44,.224,0,
  -1.44,2.48,0, 1.44,2.48,0
 ],3));
 shape.setIndex([0,1,2,1,3,2,2,3,4,3,5,4]);shape.userData.shared=true;
 // A private noise tile keeps animation independent of the map and loot RNG.
 const pixels=new Uint8Array(128*128);
 let seed=943;
 for(let i=0;i<pixels.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  pixels[i]=seed>>>24
 }
 const field=new T.DataTexture(pixels,128,128,T.RedFormat);
 field.minFilter=field.magFilter=T.LinearFilter;
 field.wrapS=field.wrapT=T.RepeatWrapping;field.needsUpdate=true;
 const vertexShader=`
 varying vec3 local;
 void main(){
  local=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`;
 const fragmentShader=`
 uniform sampler2D field;
 uniform float clock,phase;
 uniform vec3 hue;
 varying vec3 local;
 float noiseAt(vec2 p){
  vec2 f=fract(p);
  return texture2D(field,(floor(p)+f*f*(3.-2.*f)+.5)/128.).r;
 }
 float smoke(vec2 p){
  mat2 rot=mat2(1.63,1.21,-1.21,1.63);
  float n=.53*noiseAt(p);p=rot*p+31.;
  n+=.27*noiseAt(p);p=rot*p+17.;
  n+=.14*noiseAt(p);
  return n+.06*noiseAt(rot*p);
 }
 void main(){
  bool floorMist=local.z>0.;
  // A fixed, fine pixel grid keeps the outer curls crisp at close zoom.
  vec2 p=(floor(vec2(local.x,local.y-.224-local.z)*42.)+.5)/42.;
  float x=p.x,y=p.y;
  float arch=length(vec2(x,max(y-1.46,0.)));
  float d=floorMist?length(vec2(x*.94,y)):arch;
  if(d>1.4)discard;
  float t=clock+phase;
  vec2 q=vec2(2.1*x,1.58*abs(y)-.51*t);
  q.x+=.31*sin(3.7*y-1.19*t)+.18*sin(6.*x+.85*t);
  vec2 wind=vec2(smoke(q*.69+vec2(0.,.18*t)),smoke(q*.86+vec2(21.,-.14*t)))-.5;
  vec2 curl=q+1.84*wind;
  float n=smoke(curl);
  float wisp=smoke(1.74*curl+vec2(41.,-.48*t));
  float veil=.72*n+.28*wisp;
  float ribbon=1.-smoothstep(.01,.115,abs(n-.53));
  float a,shine;
  float spill=1.-smoothstep(.42,1.31,d+.51*(.5-n));
  float haze=.29+.48*smoothstep(.26,.72,veil)+.14*ribbon;
  float glint=.12+.59*veil+.23*ribbon+.2*spill;
  if(floorMist){
   a=spill*haze;
   shine=glint;
  }else if(arch>.73){
   // Low wisps escape around the feet of the two jambs.
   a=spill*haze*(1.-smoothstep(.0,.63,y));
   shine=glint;
  }else{
   float foot=1.-smoothstep(0.,.73,y);
   float edge=smoothstep(.24,.67,arch);
   float plume=1.-smoothstep(.02,.24,abs(abs(x+.38*wind.x)-.38+.12*sin(y*4.-t)));
   float density=veil+.12*edge+.19*foot+.125*plume-.086*y;
   float cloud=smoothstep(.31,.76,density);
   float rise=smoothstep(0.,.48,y);
   a=mix(spill*haze,(.69+.27*cloud+.04*ribbon)*(1.-smoothstep(.608,.718,arch)),rise);
   shine=mix(glint,.06+.64*cloud+.26*ribbon*cloud+.15*edge+.14*foot+.08*plume,rise);
  }
  shine=floor(shine*19.+.5)/19.;
  vec3 c=mix(vec3(.027,.033,.094),hue,smoothstep(.0,.91,shine));
  c=mix(c,vec3(.96,.99,1.),.84*smoothstep(.78,1.19,shine));
  gl_FragColor=vec4(c,a);
 }`;
 return (parent,c,zone)=>{
  if(!inks.has(c))inks.set(c,new T.ShaderMaterial({
   uniforms:{clock:uniforms.clock,hue:{value:new V(...color(c))},field:{value:field},phase:{value:zone*5.37}},
   transparent:true,depthWrite:false,vertexShader,fragmentShader
  }));
  parent.add(new T.Mesh(shape,inks.get(c)))
 }
})();
function portalModels(){
 gates.length=0;
 const colors={0:0xffb359,9:0x74e7a9,10:0x6fcaff,11:0xc7a1ff,19:0xffce5f};
 const spots=S.zone===coinhouse?[[-7,1],[1,-7],[-2,7],[7,-2]]:({0:[[-7,7],[-6,-5],[7,-7]],9:[[-8,4],[-5,-7],[7,-6]],10:[[-8,4],[-5,-7],[7,-6]],11:[[-8,4],[-5,-7],[7,-6]]})[S.zone];
 const candidates=Array.from(tiles.values()).filter(t=>free(t.x,t.z,.46)&&dist(t,rooms[0])>4.1&&dist(t,rooms[0])<10.8&&sites.every(s=>dist(t,s)>4.6));
 realms.filter(z=>z!==S.zone).forEach((zone,i)=>{
  let [u,v]=spots[i]||[6,6],p={x:rooms[0].x+u,z:rooms[0].z+v};
  const best=candidates.filter(t=>gates.every(a=>dist(a,t)>3.7)).sort((a,b)=>dist(a,p)-dist(b,p))[0];
  if(!best)return;
  const {x,z}=best,c=colors[zone],g=group(level,x,0,z),b=new Batch();
  g.rotation.y=PI/4;
  b.cyl(0,.066,0,1.05,.15,0x4a4247,1,12);
  b.cyl(0,.15,0,.87,.035,c,5,12);
  b.cyl(0,.18,0,.76,.055,0x272334,1,12);
  for(let k of [-1,1]){
   for(let j=0;j<4;j++)b.stone(k*.82,.355+j*.398,0,.32,.396,.48,0x625769);
   b.box(k*.655,.94,.05,.047,1.46,.08,c,5);
   b.box(k*.824,.38,.26,.17,.16,.052,c,5)
  }
  for(let j=0;j<=10;j++){
   let a=j*PI/10;
   b.box(.81*cos(a),1.69+.81*sin(a),0,.343,.247,.49,0x6a5d65,1,0,0,a);
   b.box(.63*cos(a),1.69+.63*sin(a),0,.058,.212,.13,c,5,0,0,a)
  }
  b.gem(0,2.53,.24,.293,.478,.22,c,5);
  b.bake(g);
  portalVapour(g,c,zone);
  lights.push({x,z,y:1.43,c,p:9,r:4.25});
  const button=document.createElement('button');
  button.className='node gate';button.dataset.portal=zone;button.innerHTML=icon('Compass')+'<span>'+realmNames[zone]+'</span>';button.title='Walk to portal · '+realmNames[zone];
  const gate={x,z,zone,button};gates.push(gate);
  button.onclick=()=>chooseGate(gate);$('points').append(button)
 });
 // The fixed isometric camera projects a pillar directly over a gate
 // when their x-z coordinates coincide. Reuse the hero's cutaway.
 for(const o of props)if(o.cut===1)o.coversGate=gates.some(g=>{
  const dx=o.x-g.x,dz=o.z-g.z;
  return dx+dz>0&&dx+dz<6&&abs(dx-dz)<.98
 });
 bakeMinimap()
}
function chooseGate(g){
 if(mapBusy())return;
 if(g.zone===coinhouse)return visitCoinhouse();
 if(account)return order('area',String(g.zone));
 walkTo(null,g);
 if(destination){S.destination.portal=destination.portal=g.zone;save();paint()}
}
function gateLabels(){
 if(S.zone===coinhouse){const b=$('counter'),[x,y]=screen({x:-2.82,z:-2.82},1.95);b.hidden=!!S.trip||!!voyage;b.style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-100%)'}
 for(const g of gates){
  const [x,y]=screen(g,2.82),b=g.button;
  const visible=x>14&&y>28&&x<W-14&&y<H-12&&!mapBusy()&&!(activeSite&&raids[activeSite.job]&&!browse&&dist(g,hero)<4.6);
  b.hidden=!visible;
  if(!visible)continue;
  b.classList.toggle('far',W<580||dist(g,cameraAt)>10||S.mode==='running'&&!!raids[S.task]);
  b.classList.toggle('lit',hover===g||destination?.portal===g.zone);
  b.style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-100%)'
 }
 drawMinimap()
}
function mapXY(a){
 const k=S.zone===coinhouse?8:S.zone?2.22:1.91;
 return [200+(a.x-a.z)*k,132+(a.x+a.z+(S.zone?0:78))*k*.676]
}
function bakeMinimap(){
 const c=terrain.getContext('2d'),w=S.zone===coinhouse?8.1:S.zone?2.56:2.19;
 c.clearRect(0,0,400,264);
 const lo=S.zone?-42:-88,hi=S.zone?42:10;
 const tones={0:['#343038','#635549'],9:['#18362d','#527056'],10:['#262b40','#525e77'],11:['#332f41','#66586a'],19:['#201b20','#88684d']};
 for(let u=lo;u<=hi;u++)for(let v=lo;v<=hi;v++){
  const [x,y]=mapXY({x:u,z:v}),code=id(u,v),open=tiles.has(code);
  c.fillStyle=S.zone===9&&ponds.some(p=>p.radius(u,v)<1)?'#2588ac':walls.has(code)?'#94816c':tones[S.zone][+open];
  c.beginPath();c.moveTo(x-w,y);c.lineTo(x,y-w*.71);c.lineTo(x+w,y);c.lineTo(x,y+w*.71);c.fill();
  if(!open&&!walls.has(code)&&(u*11+v*7)%5===0){
   c.fillStyle=S.zone===9?'#2a4c3c':'#ffffff14';c.fillRect(x-1,y-2,2,3)
  }
 }
 lastMini=-1
}
function drawMinimap(){
 if(lastMini>=0&&sim-lastMini<.084&&!drag&&S.mode!=='paused')return;
 lastMini=sim;
 const c=mapPen;c.clearRect(0,0,400,264);c.drawImage(terrain,0,0);
 function dot(a,r,hue,shape){
  const [x,y]=mapXY(a);c.fillStyle=hue;c.strokeStyle='#100d13';c.lineWidth=2;c.beginPath();
  if(shape){c.moveTo(x,y-r);c.lineTo(x+r,y);c.lineTo(x,y+r);c.lineTo(x-r,y);c.closePath()}else c.arc(x,y,r,0,tau);
  c.fill();c.stroke()
 }
 for(const s of sites)dot(s,S.zone?4.9:4.25,raids[s.job]?'#ff826c':castsAt[s.job]?'#98f3ff':s.job==='rest'?'#ffe996':'#8cd8a6',!!raids[s.job]);
 if(S.zone===coinhouse)dot({x:-3,z:-3},10,'#ffbc56',true);
 for(const g of gates){dot(g,9,'#89d8ff',true);dot(g,3,'#101729')}
 for(const p of peers.values())if(p.zone===S.zone)dot(visitors.get(p.id)||p,7,'#55c2fa');
 dot(hero,12,'#fff4cf');dot(hero,8,'#ffc743')
}
function mapHover(e){
 const b=mini.getBoundingClientRect(),x=(e.clientX-b.left)*400/b.width,y=(e.clientY-b.top)*264/b.height;
 let nearest=null,score=12;
 for(const p of [...gates,...sites]){
  const [u,v]=mapXY(p),d=hypot(x-u,y-v);
  if(d<score){score=d;nearest=p}
 }
 return {x,y,p:nearest}
}
mini.onpointermove=e=>{
 const {p}=mapHover(e);
 $('mapHint').textContent=p?(p.job?siteName(p):realmNames[p.zone]):'Click to pan';
};
mini.onpointerleave=()=>{$('mapHint').textContent='Explore'};
mini.onclick=e=>{
 if(mapBusy())return;
 const {x,y,p}=mapHover(e);
 if(p){panTo(p.x,p.z);return}
 const k=S.zone===coinhouse?8:S.zone?2.22:1.91,u=(x-200)/k,v=(y-132)/(k*.676)-(S.zone?0:78);
 panTo((u+v)*.5,(v-u)*.5)
};

