const T=THREE,PI=Math.PI,tau=PI*2,{sin,cos,abs,sqrt,hypot,min,max,floor,atan2}=Math,
 V=T.Vector3,clamp=(x,a,b)=>min(b,max(a,x)),lerp=(a,b,t)=>a+(b-a)*t,
 dist=(a,b)=>hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>atan2(b.x-a.x,b.z-a.z),wrap=x=>atan2(sin(x),cos(x));
let seed=1631;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const range=(l,h)=>l+(h-l)*rnd(),pick=a=>a[floor(rnd()*a.length)],fxrand=Math.random;
const surface=document.querySelector('#world');
// Allow Chrome to present the completed canvas without an extra compositor wait.
const context=surface.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',desynchronized:true});
const renderer=new T.WebGLRenderer({canvas:surface,context,antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,7,-7,.1,90),sun=new T.PointLight(0xffa34a,1,10);
scene.background=new T.Color().setRGB(.024,.032,.052);
sun.castShadow=true;sun.shadow.mapSize.set(768,768);sun.shadow.bias=-.003;sun.shadow.normalBias=.035;sun.shadow.camera.near=.1;sun.shadow.radius=1.6;
scene.add(sun);
const viewDir=new V(1,.985,1).normalize(),target=new T.WebGLRenderTarget(4,4,{magFilter:T.NearestFilter,minFilter:T.NearestFilter});
target.depthTexture=new T.DepthTexture(4,4);
const mirrorCam=cam.clone(),waterView=new T.WebGLRenderTarget(8,8,{magFilter:T.NearestFilter,minFilter:T.NearestFilter});
const postScene=new T.Scene(),postCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const post=new T.ShaderMaterial({uniforms:{src:{value:target.texture},dep:{value:target.depthTexture},size:{value:new T.Vector2()},time:{value:0},fade:{value:1},hurt:{value:0}},
vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position,1.);}`,
fragmentShader:`varying vec2 u;uniform sampler2D src,dep;uniform vec2 size;uniform float time,fade,hurt;
float b2(vec2 a){vec2 p=mod(a,2.);return p.x*2.+p.y*3.-4.*p.x*p.y;}
void main(){
 vec3 c=texture2D(src,u).rgb;
 // Opposing depth taps detect concavity without darkening a flat, tilted plane.
 float z0=texture2D(dep,u).x;
 if(z0<.975){
 // A one-pixel ink edge where a silhouette breaks against a surface behind it.
 vec2 dx=vec2(1./size.x,0.),dy=vec2(0.,1./size.y);
 float back=max(max(texture2D(dep,u+dx).x,texture2D(dep,u-dx).x),max(texture2D(dep,u+dy).x,texture2D(dep,u-dy).x));
 float contour=smoothstep(.0012,.0027,back-z0)*(1.-smoothstep(.68,1.,max(c.r,c.b)));
  c=mix(c,vec3(.041,.029,.077),.68*contour);
 vec2 rimPix=dx*max(1.,floor(size.y/508.+.5));
 vec2 rimPiy=dy*max(1.,floor(size.y/508.+.5));
 float nearZ=min(min(texture2D(dep,u+rimPix).x,texture2D(dep,u-rimPix).x),min(texture2D(dep,u+rimPiy).x,texture2D(dep,u-rimPiy).x));
 c=mix(c,vec3(.047,.032,.086),.7*smoothstep(.0018,.0035,z0-nearZ));
 float occ=0.;
 vec2 d=vec2(.889,.458);
 for(int j=0;j<10;j++){
 float scale=.026+.0098*float(j*j);
 vec2 stepUV=d*(scale*size.y/13.4)/size;
 vec2 z=vec2(texture2D(dep,u+stepUV).x,texture2D(dep,u-stepUV).x);
 vec2 delta=(z0-z)*89.9;
 vec2 a=clamp(delta/(scale+.027),-1.,1.)*(1.-smoothstep(vec2(.4),vec2(1.49),abs(delta)));
 occ+=clamp(a.x+a.y-.165,0.,1.);
 d=mat2(.309,.951,-.951,.309)*d;
 }
 c*=1.-.076*occ*(1.-smoothstep(.5,.84,max(c.r,c.b)));
 }
 float blur=.69*smoothstep(.343,.533,abs(u.y-.5));
 if(blur>.02){
 float z=texture2D(dep,u).x,w=1.;
 vec2 d=vec2(1.,0.);
 for(int i=0;i<14;i++){
 d=mat2(-.737,.676,-.676,-.737)*d;
 vec2 v=u+d*sqrt(float(i)+1.)*blur*size.y*.0021/size;
 float k=1.-.92*smoothstep(.015,.085,abs(texture2D(dep,v).x-z));
 c+=k*texture2D(src,v).rgb;w+=k;
 }c/=w;}
 float r=length((u-.5)*vec2(1.,.92));
 c*=1.-.5*smoothstep(.315,.735,r);
 c.r+=.74*hurt*smoothstep(.36,.72,r);
 vec2 p=floor(u*size);
 c=pow(max(c,vec3(0.)),vec3(1.021,1.024,1.01))*1.055;
 float dither=(4.*b2(p)+b2(floor(p*.5))+.5)/16.;
 float g=fract(52.982*fract(dot(gl_FragCoord.xy+floor(time*13.),vec2(.06711056,.00583715))));
 c=floor(c*41.+.16+.68*dither)/41.+.011*(g-.5);
 gl_FragColor=vec4(c*fade,1.);
}`});
postScene.add(new T.Mesh(new T.PlaneGeometry(2,2),post));
let W,H,density,zoom=17,span=17;
function resize(){
 W=max(1,surface.clientWidth);H=max(1,surface.clientHeight);density=min(1.55,devicePixelRatio,2050/W);
 let aspect=W/H;zoom=span*min(1.7,max(1,1.04/aspect));
 cam.left=-zoom*aspect/2;cam.right=-cam.left;cam.top=zoom/2;cam.bottom=-cam.top;cam.updateProjectionMatrix();
 // Use the physical pixel grid. On very large displays, double the pixels evenly.
 const dw=Math.round(W*density),dh=Math.round(H*density);
 let step=max(1,Math.ceil(sqrt(dw*dh/6100000)),Math.ceil(max(dw,dh)/4096));
 const width=max(1,Math.round(dw/step)),height=max(1,Math.round(dh/step));
 renderer.setSize(width,height,false);
 renderer.domElement.style.imageRendering='pixelated';
 waterView.setSize(max(1,Math.round(width*.5)),max(1,Math.round(height*.5)));
 target.setSize(width,height);post.uniforms.size.value.set(target.width,target.height);
}
resize();addEventListener('resize',resize);
function grit(){
 let keep=seed;seed=9527;let data=new Uint8Array(256*256*4);
 for(let j=0;j<3;j++){
 let a=new Float32Array(65536);
 for(let n of [8,16,32,64,128,256]){
 let b=Float32Array.from({length:n*n},()=>rnd()-.5);
 for(let i=0;i<65536;i++){
 let x=(i%256)*n/256,y=(i>>8)*n/256,X=floor(x),Y=floor(y)*n,N=(Y+n)%(n*n),K=(X+1)%n;
 a[i]+=lerp(lerp(b[Y+X],b[Y+K],x-X),lerp(b[N+X],b[N+K],x-X),y-floor(y));
 }}
 for(let i=0;i<65536;i++)data[i*4+j]=clamp(128+a[i]*70,0,255);
 }
 seed=keep;const tex=new T.DataTexture(data,256,256);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex;
}
// Cut and engraved patterns. Red is the height field, green the surviving metal,
// blue the cooler mineral inlays. All four patterns share a single atlas.
function engravings(){
 const cv=document.createElement('canvas'),D=768;cv.width=cv.height=D*2;
 const c=cv.getContext('2d'),ironLine='#352000',bronze='#bbbe00',brass='#e4ff00',bronzeDark='#696600',cut='#290200',sil='#acc5df';
 c.fillStyle='#800000';c.fillRect(0,0,D*2,D*2);
 for(let style=0;style<4;style++){
 c.save();c.translate(D*(.5+style%2),D*(.5+floor(style/2)));c.scale(D/13,D/13);
 c.beginPath();c.rect(-6.5,-6.5,13,13);c.clip();
 function path(col,w,pts,fill=false){
 c.beginPath();for(let a of pts)c.lineTo(...a);
 c.strokeStyle=c.fillStyle=col;c.lineWidth=w;
 if(fill)c.fill();else c.stroke()}
 function circ(r,w,col){
 c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(0,0,r,0,tau);c.stroke()}
 function ring(r,w,col=bronze){circ(r,w+.061,cut);circ(r,w,col)}
 function radial(n,fn){for(let j=0;j<n;j++){c.save();c.rotate(tau*j/n);fn(j);c.restore()}}
 function lozenge(x,y,w,h,p){
 path(cut,.02,[[x-w-.033,y],[x,y+h+.036],[x+w+.033,y],[x,y-h-.036]],true);
 path(p,.02,[[x-w,y],[x,y+h],[x+w,y],[x,y-h]],true)}
 radial(4,()=>{
 for(let d of [4.91,5.29]){
 path(cut,.11,[[-d,d],[d,d]]);path(bronze,.036,[[-d,d],[d,d]])}
 for(let j=-5;j<=5;j++){
 let a=j*.91;
 path(bronzeDark,.041,[[a-.42,5.07],[a-.15,5.07],[a,5.2],[a+.15,5.07],[a+.42,5.07]]);
 lozenge(a,5.094,.079,.107,brass)}
 for(let j=0;j<4;j++){
 let a=4.64-j*.23;path(bronze,.044,[[4.72,a],[a,a],[a,4.72]])}
 lozenge(5.1,5.1,.31,.31,bronze);lozenge(5.1,5.1,.142,.142,brass)
 });
 let ink=style==1?sil:bronze;
 if(style==0||style==3){
 c.rotate(PI/4);
 ring(2.617,.043);ring(2.5,.099);ring(2.12,.044);ring(1.98,.025);
 radial(60,j=>{
 if(j%5==0)lozenge(0,2.293,.102,.18,j%10?bronze:brass);
 else path(j%2?bronzeDark:bronze,.043,[[0,2.2],[0,2.364]])});
 radial(style==0?8:12,j=>{
 let h=j%2?1.36:1.92;
 path(cut,.07,[[0,h],[.246,.47],[0,.26],[-.246,.47],[0,h]]);
 path(j%2?bronzeDark:bronze,.03,[[0,h],[.234,.47],[0,.3]],true);
 path(ironLine,.03,[[0,h],[-.234,.47],[0,.3]],true);
 path(brass,.021,[[0,h],[0,.43]]);
 if(j%2)lozenge(0,1.723,.11,.172,bronze);
 });
 ring(.47,.072,brass);ring(.33,.034)
 }else{
 ring(2.52,.034,ink);ring(2.18,.062,ink);
 radial(12,j=>{
 c.beginPath();c.arc(0,1.295,.82,0,tau);c.lineWidth=.04;c.strokeStyle=style==1?'#a886a3':'#775600';c.stroke();
 lozenge(0,2.35,.096,.13,ink)});
 ring(.72,.08,ink)}
 c.restore()}
 let tex=new T.CanvasTexture(cv);tex.flipY=false;tex.colorSpace=T.NoColorSpace;
 return tex
}
// Low resolution height map used to trace soft local shadows from the sconces.
const heights=new Uint8Array(768*768),heightMap=new T.DataTexture(heights,768,768,T.RedFormat);
heightMap.minFilter=heightMap.magFilter=T.LinearFilter;
function reliefMap(){
 heights.fill(0);
 function write(x,z,r,h){
 let X=(x+66)*8,Z=(z+66)*8,s=r*8;
 for(let j=Math.ceil(Z-s);j<=floor(Z+s);j++)for(let k=Math.ceil(X-s);k<=floor(X+s);k++)heights[j*768+k]=h}
 for(let w of walls.values())write(w.x,w.z,.51,245);
 for(let a of solid.values())if(!walls.has(id(a.x,a.z))&&!(a.z===gate.z&&abs(a.x-gate.x)<1.5))write(a.x,a.z,a.r,a.r>.58?221:a.r<.3?44:70);
 heightMap.needsUpdate=true;
}

const lamps=Array.from({length:15},()=>new T.Vector4(0,0,0,0)),tints=lamps.map(()=>new V());
const uniforms={water:{value:null},reflection:{value:0},lightCount:{value:11},mirror:{value:new T.Matrix4()},...T.UniformsUtils.clone(T.UniformsLib.lights),lamps:{value:lamps},tints:{value:tints},grit:{value:grit()},wax:{value:Array.from({length:6},()=>new T.Vector4())},carve:{value:engravings()},heights:{value:heightMap},style:{value:0},cold:{value:1},clock:{value:0}};
const shader=new T.ShaderMaterial({uniforms,lights:true,vertexShader:`
#include <common>
#include <shadowmap_pars_vertex>
attribute vec4 pigment;
varying vec4 dye;varying vec3 pos,n;
void main(){
 vec4 worldPosition=modelMatrix*vec4(position,1.);
 vec3 transformedNormal=normalMatrix*normal;
 #ifdef USE_INSTANCING
 worldPosition=modelMatrix*instanceMatrix*vec4(position,1.);
 transformedNormal=normalMatrix*mat3(instanceMatrix)*normal;
 #endif
 n=inverseTransformDirection(transformedNormal,viewMatrix);
 pos=worldPosition.xyz;dye=pigment;
 #include <shadowmap_vertex>
 gl_Position=projectionMatrix*viewMatrix*worldPosition;
}`,fragmentShader:`
#include <common>
#include <packing>
#include <shadowmap_pars_fragment>
varying vec4 dye;varying vec3 pos,n;
uniform vec4 lamps[15];uniform vec3 tints[15];uniform sampler2D grit;uniform float cold,clock;
uniform vec4 wax[6];uniform sampler2D carve,heights;
uniform int lightCount;uniform float style,reflection;uniform mat4 mirror;uniform sampler2D water;
vec2 floorUV(vec2 p){
 vec2 index=vec2(mod(style,2.),floor(style*.5));
 return .5*(index+clamp((p+6.5)/13.,.003,.997));
}
float occlusion(vec3 p,vec3 light){
 vec3 ray=light-p;
 float m=0.;
 for(int k=1;k<10;++k){
 float t=float(k)*.091;
 vec3 pt=p+t*ray;
 float h=textureLod(heights,(pt.xz+66.)/96.,0.).x*4.;
 m=max(m,smoothstep(-.075,.27+t*.24,h-pt.y));if(m>=.999)break;
 }
 return 1.-.91*m;
}
void main(){
 float kind=floor(dye.a+.5);if(kind==2.||(reflection>.5&&(pos.y<.062||kind==6.)))discard;
 if(abs(kind-5.)<.25){gl_FragColor=vec4(dye.rgb,1.);return;}
 if(kind==10.){
 vec2 flow=pos.xz+pos.y;
 float heat=texture2D(grit,flow*.52+vec2(.064,-.104)*clock).x*.61+texture2D(grit,flow*.29-vec2(.024,.036)*clock).z*.61;
 gl_FragColor=vec4(mix(vec3(.436,.062,.013),vec3(1.,.31,.021),smoothstep(.23,.62,heat))+vec3(.13,.411,.08)*smoothstep(.631,.914,heat),1.);return;}
 vec3 N=normalize(n),eye=vec3(.5803,.57155,.5803);
 bool floorStone=kind==6.;
 bool stone=kind<.5||floorStone||kind==8.;
 bool wet=kind==2.||kind==13.;
 bool organic=kind==4.||kind==9.||kind==12.;
  vec3 base=dye.rgb;
 // Chisel the fine banding on mouldings, shield bosses and fluted pillars.
 if(kind==0.||kind==1.||kind==7.)N=normalize(floor(N*11.+.5));
 vec2 facePos=(floor((fract(pos.xz+.5)-.5)*38.)+.5)/38.;

 vec2 uv=abs(N.y)>.68?pos.xz:(abs(N.x)>.71?pos.zy:pos.xy);
 // Lock the texture pixels to each masonry face. The silhouette is still drawn at full resolution.
 float cells=stone?26.:36.;vec2 tilePx=floor(uv*cells);uv=(tilePx+.5)/cells;
 vec2 mark=(floor(pos.xz*32.)+.5)/32.;
 float fleck=fract(52.982*fract(dot(tilePx,vec2(.06711056,.00583715))));
 vec3 dirt=texture2D(grit,uv*.204).rgb-.5;
 vec3 fine=texture2D(grit,uv*.441).rgb-.5;
 float gloss=18.,spec=.027,metal=0.,ao=1.,moon=0.;
 vec2 local=mod(pos.xz+9.,18.)-9.;
 if(stone){
 vec3 strata=texture2D(grit,.054*uv+.021*dirt.rg).rgb-.5;
 float crust=smoothstep(.093,.338,strata.x+.32*dirt.z-.25*fine.y);
 float pit=smoothstep(.36,.491,dirt.y+.44*fine.x);
 float band=strata.z*.39+dirt.x*.29+fine.y*.18;
 float value=1.+.092*floor(band*7.+.5)-.259*step(.39,pit);
 if(fleck>.972&&strata.r<.06)value+=.194;
 if(fleck<.051&&dirt.y>.13)value-=.14;
 base*=value;
 base=mix(base,vec3(.22,.254,.15)*value,crust*(floorStone?.47:.36));
 vec3 chips=.043*dirt+.03*fine+.021*strata;
 if(floorStone){
 // Groove, edge wear and alternating damp areas on the flagstones.
 vec2 p=abs(fract(mark+.5)-.5);
 float edge=max(p.x,p.y)+.038*fine.r+.019*dirt.g;
 ao*=1.-.58*step(.469,edge);
 base*=1.+.271*step(.413,edge)*step(edge,.469)*step(-.14,dirt.y);
 if(edge>.393&&strata.z>.108&&dirt.g<-.02)base=mix(base,vec3(.23,.321,.17),.64);
 float spots=smoothstep(.17,.448,strata.g+dirt.y*.32);
 spec+=.195*spots;gloss+=16.*spots;
 vec2 coord=floorUV(local);
 vec3 incise=texture2D(carve,coord).rgb;
 vec2 inset=vec2(1./1536.,0.);
 vec2 grad=vec2(texture2D(carve,coord-inset).r-texture2D(carve,coord+inset).r,
 texture2D(carve,coord-inset.yx).r-texture2D(carve,coord+inset.yx).r);
 float wear=1.-smoothstep(.147,.423,strata.g*.76+fine.b*.54+dirt.x*.32);
 metal=incise.g*wear;
 base=mix(base,mix(vec3(.71,.512,.272),vec3(.52,.71,.73),incise.b)*value,metal);
 ao*=1.-max(0.,.5-incise.x)*1.82*wear;
 chips.xz+=.53*grad*wear;
 spec+=.246*metal;
 moon=(1.-smoothstep(0.,1.55,abs(local.x+.86*(local.y-1.)+3.)))*.18;
 }
 if(!floorStone){
 // The dark line on the underside of each course of masonry.
 float course=fract((uv.y-.377)/.519+.017*fine.x);
 if(kind==0.&&abs(pos.y-3.304)<.007&&length(facePos)<.468){
 vec2 a=abs(facePos);float u=max(a.x,a.y),v=min(a.x,a.y);
 float crest=abs(u+v*.55-.293);
 if((v<.032&&u<.379)||crest<.022&&v<.133||abs(u+v-.138)<.025){
 base=vec3(.68,.462,.216);metal=.67;spec=.28;
 }else if(crest<.057&&v<.167)ao*=.44;
 }
 if(kind==8.&&abs(N.y)<.18){
 ao*=.74+.26*smoothstep(.04,.22,course);
 ao*=1.-.26*smoothstep(.91,1.,course);
 base*=1.+.16*smoothstep(.74,.91,course);
 chips.y+=.22*smoothstep(.79,.96,course);
 }
 ao*=.68+.32*smoothstep(.0,.47,pos.y);
 }
 N=normalize(N+chips);
 }else if(kind==1.){
 metal=1.;spec=.38;gloss=22.;
 base*=1.03+.12*floor(2.*dirt.z+.5);
 base+=vec3(.093,.042,.01)*smoothstep(.09,.32,dirt.x);
 N=normalize(N+.045*fine);
 }else if(kind==7.){
 vec2 grainUV=uv*vec2(.83,.084);
 float grain=texture2D(grit,grainUV+.029*dirt.rg).g;
 float streak=grain+.088*cos(uv.x*79.+grain*7.);
 float scratch=texture2D(grit,grainUV+vec2(.021,.0)).g;
 base*=.99+.14*floor((streak-.46)*3.6+.5);
 if(streak<.32&&scratch>.38)base*=.57;
 if(streak>.63&&scratch<.41)base*=1.34;
  if(abs(N.y)<.3&&fract(uv.x*5.53)<.096)base*=.63;
 if(N.y>.95&&fract(uv.x*5.54)<.094)base*=.62;
 if(N.y>.95&&fract(uv.x*5.54)>.85)base*=1.16;
 if(abs(N.y)<.5&&min(abs(N.x),abs(N.z))>.08){
 float stave=fract(atan(facePos.x,facePos.y)*2.86479+.5);
 if(stave<.118)base*=.64;
 else if(stave>.825)base*=1.28;
 }
 ao*=.83+.17*smoothstep(.0,.31,pos.y);
 N=normalize(N+.047*fine);
 }else if(wet){
 gloss=56.;spec=.8;
 N=normalize(N+.105*vec3(dirt.x,.0,dirt.z)+.024*sin(pos.z*37.+clock*1.9));
 base*=.652+fine.z*.266;
 }else if(kind==9.){
 spec=.92;gloss=39.;base*=vec3(.7,.84,.79);
 }else if(kind==3.)base*=.97+.25*dirt.x;
 if(kind==11.){base*=.86+.33*dirt.r;metal=.57;spec=.42;gloss=43.;}
 if(kind==12.){base*=.98+.27*fine.r;gloss=8.;spec=.1;}
 float submerge=0.;
 if(floorStone){
 float wetness=texture2D(grit,pos.xz*.039).y+.064*dirt.x;
 float level=style==1.?.363:style==2.?.697:style==3.?.78:.632;
 wetness+=.032*fine.y;
 submerge=smoothstep(level-.013,level+.013,wetness);
 float wave=sin(26.*(pos.x-pos.z)+1.73*clock+sin(pos.z*5.+clock)*2.);
 vec2 a=fract(pos.xz*.537)-.5;
 float phase=fract(clock*.689+dot(floor(pos.xz*.537),vec2(.257,.419)));
 float drip=sin(length(a)*77.-phase*26.)*(1.-smoothstep(.011,.072,abs(length(a)-phase*.291)))*(1.-phase);
 vec3 water=normalize(vec3(.027*wave+.08*drip,1.,.154*drip+.028*wave+.094*dirt.z));
 N=normalize(mix(N,water,.77*submerge));
 spec+=.57*submerge;gloss+=27.*submerge;
 base=mix(base,base*vec3(.64,.79,.87),submerge);
 }
 float shade=1.;
 #if defined(USE_SHADOWMAP) && NUM_POINT_LIGHT_SHADOWS > 0
 PointLightShadow ps=pointLightShadows[0];
 if(distance(lamps[0].xyz,pos)<lamps[0].w)
 shade=getPointShadow(pointShadowMap[0],ps.shadowMapSize,ps.shadowBias,ps.shadowRadius,vPointShadowCoord[0],ps.shadowCameraNear,ps.shadowCameraFar);
 #endif
 vec3 sky=vec3(.048,.094,.159)*(.38+.57*max(N.y,0.)+.61*max(0.,dot(N,vec3(-.61,.6,.51))))*cold;
 vec3 light=sky+moon*vec3(.12,.286,.53);
 vec3 glint=vec3(0.);
 for(int i=0;i<lightCount;i++){
 vec3 L=lamps[i].xyz-pos;
 float r2=dot(L,L);
 float f=max(0.,1.-r2/max(.01,lamps[i].w*lamps[i].w));
 if(f>.018){
 float shadow=i==0?mix(.055,1.,shade):1.;
 if(i>0&&pos.y<2.25&&r2>.4)
 shadow=occlusion(pos+.09*N,lamps[i].xyz);
 L*=inversesqrt(max(r2,.0001));
 vec3 power=tints[i]*f*f/(.735+r2)*shadow;
 if(i>0&&tints[i].b>tints[i].r&&lamps[i].y>1.8&&pos.y<1.9){
 vec2 q=pos.xz-lamps[i].xz;
 float u=abs(q.x)>abs(q.y)?q.y-q.x*.35:q.x-q.y*.35;
 float v=max(abs(q.x),abs(q.y));
 float stripes=smoothstep(.36,.464,abs(fract(u*2.44)-.5));
 power*=mix(.4,1.73-stripes*1.26,(1.-smoothstep(1.,1.34,abs(u)))*max(0.,L.y));
 }
  float diffuse=max(0.,dot(L,N));
  if(organic||kind==3.||metal>.1||kind==7.||stone)diffuse=mix(diffuse,floor(diffuse*5.+.5)/5.,floorStone?.18:.74);
 light+=power*(.048+diffuse);
 float glossy=pow(max(0.,dot(normalize(L+eye),N)),gloss);
 glint+=power*spec*(floorStone?glossy:floor(glossy*4.+.5)*.25);
 if(wet){
 vec3 rf=reflect(-eye,N);
 float strip=abs(L.x-L.z);
 float wave=.35+.65*smoothstep(-.11,.07,dirt.z+.21*sin((pos.z+pos.x)*78.+clock));
 glint+=power*(.16+1.48*wave)*smoothstep(.79,1.,dot(rf,L))*(1.-smoothstep(.014,.27,strip));
 }
 }}
 float rim=pow(1.-max(0.,dot(N,eye)),2.7);
 
 for(int j=0;j<6;j++){
 vec3 v=wax[j].xyz-pos;float f=dot(v,v);
 if(f<2.85){
 light+=vec3(1.,.455,.116)*wax[j].w*(.097+max(0.,dot(N,normalize(v))))*pow(1.-f/2.85,2.)/(.083+f);
 }}
 vec3 c=base*sqrt(light)*ao+glint;
 if(kind==13.){
  vec2 q=floor(vec2(pos.x-pos.z,pos.x+pos.z)*16.)/16.;
  float t=floor(clock*10.)*.1;
  vec2 uvw=q*vec2(.045,.27);
  float f=texture2D(grit,uvw+vec2(.022*t,-.032*t)).r;
  float f2=texture2D(grit,uvw*1.41-vec2(.04*t,.029*t)).b;
  float waves=(f+f2)*.5;
  vec3 lake=dye.rgb*(.56+.085*floor(5.*waves));
  c=lake*.82+c*.56+vec3(.015,.036,.058);
  // Broken light streaks follow horizontal screen rows in the isometric view.
  vec2 pixel=floor(q*vec2(2.4,9.));
  float row=fract(sin(dot(pixel,vec2(41.29,57.49)))*462.1);
  float swell=sin(q.y*9.+1.9*t+sin(q.x*1.64+t)+f*2.4);
  c+=vec3(.12,.23,.26)*smoothstep(.64,.8,waves);
  c+=vec3(.23,.36,.38)*smoothstep(1.64,1.94,row+swell);
  c+=vec3(.016,.032,.04)*step(.23,swell);
 }else if(wet)c+=vec3(.068,.113,.144)*(.77+dirt.y);
 if(submerge>.001){
 vec4 reflected=mirror*vec4(pos.x,0.,pos.z,1.);
 vec2 pool=reflected.xy*.5+.5;
 vec2 delta=vec2(N.x-N.z,N.z+N.x)*.028;
 vec2 uvw=(floor(pool*533.)+.5)/533.+delta+fine.xy*.002;
 vec3 m=texture2D(water,uvw).rgb;
 vec2 du=vec2(.0,.002);
 m=m*.48+.26*(texture2D(water,uvw+du).rgb+texture2D(water,uvw-du).rgb);
 c=mix(c,c*.65+vec3(.01,.024,.029)+m*.464,submerge);
 }
 if(kind==2.)c=mix(c,c*vec3(.43,.52,.62),.28);
 if(organic)c+=base*.16+vec3(.181,.257,.317)*rim;
 if(kind==3.)c+=base*.13+vec3(.102,.148,.205)*rim;
 if(kind==9.)c+=vec3(.015,.128,.093)*(1.-rim);
 if(metal>.03)c+=metal*vec3(.078,.109,.147)*(.5+.58*N.y+rim*1.49);
 if(stone&&pos.y<-.22)c*=1.-.949*smoothstep(.51,3.26,-pos.y);
 c=min(c,vec3(.78))+.22*(1.-exp(-max(c-.78,vec3(0.))*4.5));
 
 // Key colours are chosen by material; firelight decides which value and hue appear.
 float Y=dot(c,vec3(.31,.54,.15));
 float warm=c.r-c.b;
 float temp=smoothstep(-.056,.163,warm);
 vec3 shadow=vec3(.061,.048,.112);
 vec3 dark=mix(vec3(.108,.132,.224),vec3(.263,.116,.153),temp);
 vec3 middle=mix(vec3(.277,.339,.468),vec3(.598,.296,.218),temp);
 vec3 bright=mix(vec3(.504,.632,.719),vec3(.931,.545,.275),temp);
 vec3 shine=mix(vec3(.847,.901,.858),vec3(1.,.855,.496),temp);
 if(kind==7.){
 dark=vec3(.245,.093,.123);middle=vec3(.636,.282,.155);
 bright=vec3(.956,.546,.179);shine=vec3(1.,.838,.383);
 }else if(kind==1.){
 dark=mix(vec3(.128,.124,.203),vec3(.196,.119,.151),temp);
 middle=mix(vec3(.325,.371,.512),vec3(.508,.317,.294),temp);
 bright=mix(vec3(.607,.66,.774),vec3(.869,.572,.303),temp);
 }else if(kind==4.){
 middle=vec3(.486,.331,.287);bright=vec3(.831,.637,.406);
 }
 float runs=floorStone?19.:kind==7.?10.:stone?13.:10.;
 float y=floor(Y*runs+.5)/runs;
 vec3 swatch=mix(shadow,dark,clamp((y-.041)*9.,0.,1.));
 swatch=mix(swatch,middle,smoothstep(.15,.392,y));
 swatch=mix(swatch,bright,smoothstep(.39,.626,y));
 swatch=mix(swatch,shine,smoothstep(.625,.85,y));
 swatch=mix(swatch,vec3(1.,.964,.818),smoothstep(.85,.98,y));
 float weight=(stone?.53:.44)*(1.-.79*smoothstep(.11,.23,abs(c.g-(c.r+c.b)*.5)));
 if(kind==3.)weight*=.44;
 vec3 ink=mix(c,swatch,weight);
 ink+=vec3(.71*(y-dot(ink,vec3(.31,.54,.15))));
 c=mix(c,ink,.83*smoothstep(.024,.116,Y));
 if(kind==1.){
 bool brass=dye.r>dye.b*1.68;
 float key=dot(N,vec3(-.276,.913,.30));
 vec3 trim=brass?vec3(.818,.438,.102):vec3(.368,.412,.528);
 float strength=.09+.91*smoothstep(.081,.37,Y); if(brass)c=mix(c,trim,.32*strength);
 if(key>.63)c+=trim*.22*strength;
 if(key>.88)c+=vec3(.18,.163,.128)*strength;
 if(key<-.36)c*=.72;
 }


 #ifdef HIT
 c=mix(c,vec3(1.0,.991,.923),.49+.32*max(.0,N.y));
 #endif
 gl_FragColor=vec4(c,1.);
}`});
const white=new T.ShaderMaterial({uniforms,lights:true,vertexShader:shader.vertexShader,fragmentShader:shader.fragmentShader,defines:{HIT:1}});
function group(parent,x=0,y=0,z=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
function color(c,v=1){return [((c>>16)&255)*v/255,((c>>8)&255)*v/255,(c&255)*v/255]}
function tint(c,v){return (min(255,(c>>16)*v)<<16)|(min(255,((c>>8)&255)*v)<<8)|min(255,(c&255)*v)}
const shapes={},vec=new V(),quat=new T.Quaternion(),up=new V(0,1,0),eul=new T.Euler();
class Batch{
 constructor(){this.p=[];this.c=[]}
 paint(c,m){this.rgb=color(c);this.m=m}
 pt(x,y,z){this.p.push(x,y,z);this.c.push(...this.rgb,this.m)}
 tri(a,b,c){this.pt(...a);this.pt(...b);this.pt(...c)}
 shape(geo,x,y,z,w,h,d,c,m=0,rx=0,ry=0,rz=0){
 this.paint(c,m);const a=geo.attributes.position.array;if(rx instanceof T.Quaternion){quat.copy(rx)}else quat.setFromEuler(eul.set(rx,ry,rz,'YXZ'));
 for(let i=0;i<a.length;i+=3){
 vec.set(a[i]*w,a[i+1]*h,a[i+2]*d).applyQuaternion(quat);this.pt(x+vec.x,y+vec.y,z+vec.z)}
 return this}
 box(...a){return this.shape(shapes.cube??=new T.BoxGeometry().toNonIndexed(),...a)}
 gem(...a){return this.shape(shapes.gem??=new T.DodecahedronGeometry(.55),...a)}
 cyl(x,y,z,r,h,c,m=0,n=8,k=1,rx=0,ry=0,rz=0){
 let key=n+'/'+k;return this.shape(shapes[key]??=new T.CylinderGeometry(k,1,1,n).toNonIndexed(),x,y,z,r,h,r,c,m,rx,ry,rz)}
 rod(a,b,r,c,m=0,n=5,k=1){
 let v=new V().subVectors(new V(...b),new V(...a)),l=v.length();
 return this.cyl((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,l,c,m,n,k,new T.Quaternion().setFromUnitVectors(up,v.normalize()))}
 stone(x,y,z,w,h,d,c,bevel=.05,material=0){
 let a=w/2,b=d/2,f=min(a*.45,b*.45,h*.28,bevel),p=Array.from({length:4},()=>range(.6,2.1)*f);
 let ring=(s,v)=>[[-a+p[0]+s,-b+s],[a-p[1]-s,-b+s],[a-s,-b+p[1]+s],[a-s,b-p[2]-s],[a-p[2]-s,b-s],[-a+p[3]+s,b-s],[-a+s,b-p[3]-s],[-a+s,-b+p[0]+s]].map(([u,t])=>[x+u,y+v,z+t]);
 let R=[ring(0,-h/2),ring(0,h/2-f),ring(f,h/2)];
 this.paint(c,material);
 for(let i=0;i<8;i++){
 let j=(i+1)%8;
 for(let l=0;l<2;l++){let s=R[l],t=R[l+1];this.tri(s[i],t[i],s[j]);this.tri(t[i],t[j],s[j])}
 if(i>0&&i<7)this.tri(R[2][0],R[2][j],R[2][i]);
 }return this}
 bake(g,cast=true){
 if(!this.p.length)return;
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3));geo.setAttribute('pigment',new T.Float32BufferAttribute(this.c,4));geo.computeVertexNormals();
 let mesh=new T.Mesh(geo,shader);mesh.castShadow=cast;mesh.receiveShadow=true;g.add(mesh);return mesh}
}
function radial(){
 let cv=document.createElement('canvas');cv.width=cv.height=128;let a=cv.getContext('2d'),grad=a.createRadialGradient(64,64,0,64,64,64);
 for(let [t,v] of [[0,1],[.3,.58],[.65,.17],[1,0]])grad.addColorStop(t,'rgba(255,255,255,'+v+')');a.fillStyle=grad;a.fillRect(0,0,128,128);return new T.CanvasTexture(cv)}
const glowTexture=radial(),flat=new T.PlaneGeometry(1,1),black=new T.MeshBasicMaterial({color:0x010103,map:glowTexture,transparent:true,opacity:.93,depthWrite:false});
function contact(g,x,z,w,d,y=.043){
 let m=new T.Mesh(flat,black);m.rotation.x=-PI/2;m.position.set(x,y,z);m.scale.set(w,d,1);m.layers.set(3);g.add(m);return m}
const haloMat=new T.SpriteMaterial({map:glowTexture,transparent:true,color:new T.Color().setRGB(1,.3,.035),blending:T.AdditiveBlending,opacity:.5,depthWrite:false});
function halo(g,x,y,z,s,mat=haloMat){let m=new T.Sprite(mat);m.position.set(x,y,z);m.scale.setScalar(s);g.add(m);return m}
function dispose(g){g.removeFromParent();g.traverse(o=>{if((o.isMesh||o.isLine)&&o.geometry!==flat&&!o.geometry.userData.shared)o.geometry.dispose()})}


