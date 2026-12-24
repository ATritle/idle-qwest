const iron=0x48434a,steel=0xadaaa1,gold=0xe3a648,wood=0x86512c,coal=0x24212a,bone=0xd9caad,
themes=[
 [0x858080,0x727076,0x9d2732,0xff9b3d],
 [0x647a80,0x536a73,0x225561,0xf99641],
 [0x817c76,0x756c69,0x602744,0xfa7e32],
 [0x73696a,0x574e53,0xaa301d,0xff6426]];
let level,rooms,tiles,walls,solid,actors,foes,flames,props,traps,loot,frags,objects,gate,stairs,key,shrine,lights,hero,theme,depth,slain,money,pots,hasKey,focusPower,hearts,torch,elapsed,run=0,sim=0;
const id=(x,z)=>Math.round(x)+Math.round(z)*512;
function chunk(x,z,cut=0){
 let g=group(level,x,0,z);props.push({x,z,g,cut});return g}
function block(x,z,r=.52){solid.set(id(x,z),{x,z,r})}
// Low relief, joinery and overgrowth are batched with the scenery.
// Decoration uses its own seed so it cannot change a route or combat roll.
const copper=0xbc864b,verdigris=0x486354,patina=0x614531;
function cable(b,x,y,z,end,length,sag=.5,n=24){
 const link=(t)=>[x+t*length,y+(end-y)*t-sag*4*t*(1-t),z+.066*sin(PI*t)];
 for(let j=0;j<n;j++){
 let a=link(j/n),u=link((j+1)/n);
 b.rod(a,u,j%2?.041:.029,j%2?0x79644f:0x484248,1,5);
 if(j%2)b.cyl(...a,.06,.091,0x886847,1,5)
 }}
function ivy(b,x,y,z,l,w=1){
 let p=[x,y,z];
 for(let j=0;j<l;j++){
 let a=p[0]+range(-.081,.081),v=p[1]-.131;
 b.rod(p,[a,v,z],.019,0x35321f,0,3);
 for(let k of [-1,1]){
 let s=range(.061,.16)*w,u=a+s*k*.83;
 let h=pick([0x3c4d29,0x647340,0x74803e,0x405419,0x51622b]);
 b.paint(h,0);
 b.tri([a,v+.08,z],[u,v-s,z+.033],[u+s*k*.75,v+.055,z+.11]);
 b.tri([u+s*k*.75,v+.055,z+.11],[u,v-s,z+.033],[a,v+.08,z]);
 if(rnd()<.51)b.gem(u,v-.027,z+.053,s*1.54,s*.91,.08,h,0,0,0,-k*.67)}
 p=[a,v,z]}}
function buttress(b,x,z){
 let c=theme[1];
 for(let j=0;j<6;j++)b.stone(x,.313+j*.594,z,.66,.583,.57,tint(c,range(.82,1.14)),.053);
 for(let [y,h,w] of [[.2,.4,.96],[.47,.13,.81],[2.77,.101,.73],[2.98,.211,.84],[3.265,.24,.93],[3.66,.16,1.14]])b.stone(x,y,z,w,h,w*.84,tint(c,1.13));
 for(let k of [-1,1]){
 b.cyl(x+.246*k,1.637,z+.294,.083,2.181,tint(c,1.23),0,6);
 b.cyl(x+.246*k,2.581,z+.294,.112,.124,copper,1,6)}
 b.box(x,1.649,z+.29,.227,1.933,.042,tint(c,.62));
 b.box(x,1.7,z+.334,.099,.49,.04,copper,1);
 b.box(x,1.7,z+.339,.299,.088,.034,copper,1);
 b.gem(x,2.99,z+.396,.274,.298,.117,copper,1)}
let votives=[];
 function candleLight(g,x,y,z){
 let o=group(g,x,y,z);
 halo(o,0,.025,0,1.02);votives.push({g:o,world:new V()})}
 function candleCluster(b,x,y,z,count){
 for(let j=0;j<count;j++){
 let a=j*tau/count,h=range(.104,.427),u=x+.153*cos(a),v=z+.134*sin(a);
 b.cyl(u,y+h/2,v,.065,h,0xead6a4,3,6);
 b.cyl(u,y+h+.05,v,.043,.131,0xffd670,5,5,0);
 b.gem(u,y+h,v,.062,.05,.065,0xfff4c4,5);
 }}
// Turned stone, coopered barrels and folded tapestries.
function carvedColumn(x,z){
 let g=chunk(x,z,1),b=new Batch(),c=theme[1];block(x,z,.61);
 // Keep scenery variation independent of encounter placement.
 for(let j=0;j<24;j++)rnd();
 let keep=seed;
 b.stone(0,.109,0,1.298,.223,1.298,tint(c,1.19),.06);
 part(g,'lathe'+(depth%4),f=>{
 f.loft([[.214,.648,.648],[.266,.648,.648],[.31,.589,.589],[.391,.559,.559],[.443,.515,.515],[.481,.493,.493]],c,0,28);
 for(let j=0;j<4;j++){
 let y=.456+j*.517;
 f.loft([[y,.478,.478],[y+.018,.511,.511],[y+.083,.51,.51],[y+.46,.511,.511],[y+.505,.51,.51],[y+.516,.485,.485]],tint(c,.94+.12*sin(j*8.1)),0,54,(a,t)=>1+.04*cos(a*18),1)}
 for(let y of [.31,.493,2.551,2.924,3.11])f.ring(0,y,0,y<.4?.591:y>2.902?.668:.529,y<.4?.591:y>2.902?.668:.529,y<.4?.038:.031,tint(c,1.151),0,40);
 f.loft([[2.523,.529,.529],[2.578,.541,.541],[2.632,.532,.532],[2.714,.562,.562],[2.846,.642,.642],[2.892,.665,.665],[2.934,.653,.653],[3.106,.671,.671],[3.173,.716,.716],[3.241,.746,.746],[3.285,.707,.707],[3.302,.696,.696]],tint(c,1.147),0,30,null,1);
 for(let y of [.6,2.41]){metalBand(f,y,.547,.547,.081,0x665548);
 for(let j=0;j<12;j++)f.ball(sin(j*PI/6)*.545,y,cos(j*PI/6)*.545,.024,.023,.024,copper,1)}
 f.stick([0,3.273,0],[0,3.304,0],.699,tint(c,1.07),0,1,36);
 f.ring(0,3.306,0,.578,.578,.017,copper,1,36);
 f.ring(0,3.31,0,.488,.488,.009,patina,1,36);
 for(let j=0;j<12;j++){
 let a=tau*j/12,q=sin(a),r=cos(a);
 f.ball(q*.556,2.766,r*.556,.078,.181,.095,tint(c,1.17),0,.301,a);
 f.curve([[q*.552,2.61,r*.552],[q*.615,2.739,r*.615],[q*.663,2.817,r*.663]],.012,copper,1,5);
 f.ball(q*.639,2.866,r*.639,.043,.071,.043,tint(c,1.22),0)}
 });
 if(x+z<0||depth%4==2)for(let j=0;j<3;j++)ivy(b,-.31+j*.21,3.27,.644,4+floor(rnd()*7),.77);
 if((x+z+90)%3==1||depth%4==3){
 candleCluster(b,.178,3.306,.136,3);candleLight(g,.178,3.738,.136)}
 b.bake(g);contact(g,0,0,3.44,3.44);seed=keep
}
function cask(g){
 part(g,'cask',f=>{
 const radius=y=>.411+.093*sin(PI*y/1.186);
 f.stick([0,.044,0],[0,1.145,0],.404,0x352114,7,1,24);
 for(let i=0;i<18;i++){
 f.patch(2,7,(u,v)=>{
 let a=tau*(i+.027+u*.946)/18,r=radius(v*1.186);
 return new V(sin(a)*r,v*1.186,cos(a)*r)},tint(wood,.77+.166*cos(i*19.6)),7)}
 for(let y of [.039,.201,.596,.993,1.153]){
 let r=radius(y)+.009;
 f.patch(28,3,(u,v)=>{
 let h=y+(v-.5)*.065,R=radius(h)+.005+.009*sin(v*PI);
 return new V(sin(u*tau)*R,h,cos(u*tau)*R)},iron,1);
 for(let j=0;j<9;j++)f.ball((r+.011)*sin(j*tau/9),y,(r+.011)*cos(j*tau/9),.019,.017,.019,0x897664,1)}
 f.ring(0,1.17,0,.403,.403,.022,0x694329,7,36);
 for(let j=-2;j<=2;j++){
 let u=j*.138,z=sqrt(.366**2-u*u);
 f.stick([u,1.147,-z],[u,1.147,z],.006,0x2b170f,3)}
 f.stick([.127,1.141,.133],[.127,1.168,.133],.059,0x815532,7,1,14)
 });contact(g,0,0,2.4,2.4)}
function drape(g){
 let cloth=(u,v)=>new V((u-.5)*1.326,.431+v*2.545+abs(u-.5)*.906*(1-v)+.044*sin(u*61)*(1-v),.626+.076*cos(28*u+v*1.24)+.126*(1-v)**3);
 part(g,'pennant'+depth%4,f=>{
 f.patch(42,12,cloth,(u,v)=>u<.034||u>.966||v<.032?0x916e43:tint(theme[2],.757+.075*sin(v*17)+.097*cos(39*u)),3,false,true);
 function embroider(path,r=.017){
 let points=[];for(let i=1;i<path.length;i++)for(let j=0;j<9;j++){
 let u=lerp(path[i-1][0],path[i][0],j/9),v=lerp(path[i-1][1],path[i][1],j/9);
 let p=cloth(u,v);p.z+=.017;points.push(p.toArray())}
 f.curve(points,r,0xc39552,3,points.length,5)}
 for(let k of [-1,1]){
 embroider([[.5,.233],[.5+k*.21,.485],[.5,.776]]);
 for(let j=0;j<3;j++)embroider([[.5+k*.078,.586-j*.061],[.5+k*(.369-.07*j),.71-.091*j]]);
 embroider([[.5+k*.413,.042],[.5+k*.413,1]],.011)}
 embroider([[.5,.132],[.5,.815]],.022)
 })}


function ornateGrille(b){
 for(let k of [-1,1]){
 for(let y of [.2,1.997,2.13])b.box(k*1.283,y,.739,.553,.115,.41,tint(theme[1],1.31));
 b.cyl(1.233*k,1.076,.891,.108,1.69,tint(theme[1],1.18),0,7);
 b.cyl(1.233*k,1.815,.891,.142,.16,copper,1,7);
 b.cyl(1.233*k,.382,.891,.151,.122,copper,1,7)}
 for(let j=-3;j<=3;j++){
 b.gem(j*.3,1.064,.69,.074,.077,.086,copper,1);
 b.cyl(j*.3,1.891,.61,.047,.371,0x797369,1,5,0)}
 for(let j=0;j<20;j++){
 let a=j*PI/20;
 for(let r of [1.054,1.508])b.rod([r*cos(a),2+r*sin(a),.845],[r*cos(a+PI/20),2+r*sin(a+PI/20),.845],.056,tint(theme[1],1.48),0,5)}
 b.box(0,3.267,.91,.519,.519,.18,tint(theme[1],.77),0,0,0,.7854);
 skull(b,0,3.281,1.026,.844);
 b.box(0,1.059,.713,.241,.259,.087,copper,1);
 b.box(0,1.059,.77,.06,.127,.055,0x1e1b1f,3)
}
function deepMasonry(room){
 let {x:X,z:Z,i}=room,keep=seed;
 seed=4933+depth*3737+i*183;
 for(let side=0;side<2;side++){
 let b=new Batch(),door=tiles.has(id(X+(side?-10:0),Z+(side?0:-10))),
 g=chunk(X-(side?10:0),Z-(side?0:10));g.rotation.y=side?PI/2:0;
 let c=theme[1],flip=side?-1:1;
 let outer=b,nearDoor=new Batch();
 for(let k=-9;k<=9;k++){
 if(door&&abs(k)<=1)continue;
 b=door&&k*flip>=2&&k*flip<=4?nearDoor:outer;
 b.stone(k,3.611,0,.994,.187,1.218,tint(c,1.16),.046);
 b.box(k,3.344,.526,1,.105,.106,tint(c,.73));
 b.box(k,.284,.5,1,.15,.145,tint(c,.84));
 if(abs(k)%3==0&&(!door||abs(k)>2)){
 let l=floor(range(4,11));
 if(abs(k*flip-(door?-3:0))>1)for(let j=0;j<3;j++)ivy(b,k+j*.167,3.629,.658,l-j*2)}
 for(let j=0;j<4;j++){
 let size=range(.06,.278);
 b.gem(k+range(-.45,.45),3.71,range(-.5,.454),size*1.64,size*.78,size,tint(c,range(.53,.96)),0,rnd(),rnd())}
 }
 b=outer;
 for(let k of (door?[-6,2.016,6.02]:[-6,-2.936,2.837,6.04]))buttress(door&&k==2.016?nearDoor:b,k*flip,.522);
 if(door){
 let trim=nearDoor.bake(g);
 props.push({x:g.position.x+(side?0:2.7),z:g.position.z+(side?2.7:0),g:trim,cut:2})}
 cable(b,-6*flip,3.59,.9,3.51,flip*(door?3.29:3.08),.816);
 if(!door)cable(b,2.831*flip,3.54,.84,3.399,3.16*flip,.718);
 // Thin auxiliary light catches the moonlit ironwork.
 b.bake(g);
 let front=chunk(X+(side?10:0),Z+(side?0:10));front.rotation.y=side?PI/2:0;
 let u=new Batch();
 for(let k=-10;k<=10;k++){
 if(!walls.has(id(X+(side?10:k),Z+(side?-k:10))))continue;
 for(let j=0;j<5;j++)u.stone(k,-.741-j*.49,.064,.996,.475,1.222,tint(c,range(.65,1.09)),.044);
 u.stone(k,.454,.061,.996,.255,1.126,tint(c,.97),.038);
 u.box(k,.168,.596,1,.124,.117,tint(c,1.245));
 u.box(k,.039,.597,.992,.069,.112,0x694d33,1);
 if(k%3==0){
 u.stone(k,.472,.119,1.074,.316,1.328,tint(c,1.15));
 u.stone(k,.679,.13,.878,.125,1.09,tint(c,.81));
 for(let j=0;j<6;j++)u.stone(k,.09-j*.548,.68,.65,.54,.633,tint(c,range(.67,1.04)));
 for(let h of [-.81,-.19,.275])u.box(k,h,.727,.767,.112,.682,tint(c,1.17));
 if(k==0||k==6&&!side){candleCluster(u,.088+k,.741,.189,4);candleLight(front,k+.088,1.175,.189)}
 if(k%2)ivy(u,k,.648,.969,11,1.29)
 }else if(k!=-2&&k!=1){
 let col=depth%4===2?0x225075:0x77310f;
 u.box(k,-1.26,.706,.489,1.54,.078,0x110f14,0);
 for(let sign of [-1,1]){
 u.box(k+sign*.091,-1.317,.763,.115,1.014,.065,col,5);
 u.box(k+sign*.248,-1.26,.741,.081,1.7,.158,tint(c,1.62));
 u.box(k+sign*.15,-.546,.764,.091,.497,.205,tint(c,1.44),0,0,0,sign*.726)}
 for(let j=0;j<3;j++)u.box(k,-1.031-j*.273,.81,.492,.055,.052,0x151521);
 if(abs(k)%3===2&&depth%4!=2)halo(front,k,-1.254,.92,1.43,underglow);
 }}
 u.bake(front,false)
 }
 let scatter=new Batch(),g=chunk(X,Z);
 for(let k=0;k<27;k++){
 let a=range(-6.3,6.3),d=pick([-1,1])*range(5.6,6.31),x=k%2?a:d,z=k%2?d:a;
 for(let n=0;n<6;n++){
 let u=x+range(-.26,.26),v=z+range(-.27,.27),h=range(.07,.34);
 scatter.rod([u,.036,v],[u+range(-.21,.21),h,v+range(-.13,.13)],.043,pick([0x78813a,0x545f29,0x758445,0x586430]),0,3,0);
 if(n==0)scatter.gem(u,.136,v,.27,.31,.326,tint(theme[1],.8))
 }}
 scatter.bake(g,false);seed=keep}
const underglow=new T.SpriteMaterial({map:glowTexture,transparent:true,color:new T.Color().setRGB(1,.18,.016),blending:T.AdditiveBlending,opacity:.34,depthWrite:false});


// A looping sheet of hand-shaped flames. Each strip gives height, centre and half width.
function flameCels(){
 const W=26,H=38,N=18,art=new Uint8Array(W*H*N*4);
 const ramp=[0,0xb23622,0xf45417,0xff8b13,0xffcb27,0xfff373,0xffffca];
 for(let j=0;j<N;j++){
 let p=tau*j/N,tip=4.3*sin(p)+1.3*cos(3*p),lean=2.7*sin(p+1.84),rise=2*cos(p*2)+sin(p*3);
 function put(x,y,k){
 x=Math.round(12.5+x);y=Math.round(y);if(x<0||x>=W||y<0||y>=H)return;
 let at=((y*W*N)+W*j+x)*4,v=ramp[k];
 art[at]=v>>16;art[at+1]=v>>8;art[at+2]=v;art[at+3]=255}
 function tongue(k,pts){
 for(let i=1;i<pts.length;i++){
 let [y0,x0,r0]=pts[i-1],[y1,x1,r1]=pts[i];
 for(let y=Math.ceil(y0);y<y1;y++){
 let f=(y-y0)/(y1-y0),a=lerp(x0,x1,f),b=lerp(r0,r1,f);
 for(let x=Math.round(a-b);x<=Math.round(a+b);x++)put(x,y,k)
 }}}
 for(let side of [-1,1]){
 let h=17+4*sin(p*2+side*1.55),x=side*(9+sin(p));
 tongue(2,[[3,2*side,2],[8,side*6,4],[12,side*8,2],[h,x,0]]);
 tongue(4,[[4,2*side,1],[8,side*6,2],[h-3,side*8,0]]);
 }
 for(let k=1;k<=3;k++){
 let r=(k-1)*.96,s=rise-1.4*r;
 tongue(k,[[1,0,2.6],[3,0,5.8-r],[6,0,8.4-r],[11,lean*.21,8.3-r],[15,lean*.63,6.9-r],[20+s*.45,lean,4.4-r*.92],[25+s*.65,tip*.64,2.3-r*.5],[30+s,tip+.8,1],[34+s,tip-1,0]])}
 tongue(4,[[1,0,2],[4,0,5.4],[9,0,6],[14,lean*.77,4.4],[18,lean*.9,2.6],[24+rise,tip*.48,0]]);
 tongue(4,[[5,0,3],[10,-4,2],[17+sin(p*3)*3,-6,0]]);
 tongue(5,[[1,0,2],[5,.2,5],[10,1,3.8],[15,lean*.54,2.4],[20+cos(3*p)*2,lean,0]]);
 tongue(6,[[1,0,2],[4,0,4],[8,1,3],[11,0,2],[16+sin(p*2)*2,1.4,0]]);
 for(let k of [-1,1]){
 let t=(j/9+(k+1)*.215)%1,x=k*(7+2*cos(t*6+k)),y=17+17*t;
 put(x,y,t>.5?2:4);if(t<.65)put(x,y-1,3);if(t<.35)put(x+k,y-2,2)
 }}
 const tex=new T.DataTexture(art,W*N,H);tex.needsUpdate=true;return tex
}
const fireShader=new T.ShaderMaterial({
 uniforms:{t:uniforms.clock,cels:{value:flameCels()}},
 vertexShader:`
 uniform float t;varying vec2 st;
 void main(){
 vec4 a=modelViewMatrix[3];
 float size=length(modelMatrix[1].xyz);
 float frame=mod(floor(t*16.+dot(modelMatrix[3].xz,vec2(1.1,1.93))),18.);
 st=vec2((frame+uv.x)/18.,uv.y);
 a.xy+=vec2(position.x*.549,uv.y*.806-.039)*size;
 a.z+=.04*size;
 gl_Position=projectionMatrix*a;
 }`,fragmentShader:`
 uniform sampler2D cels;varying vec2 st;
 void main(){
 vec4 cell=texture2D(cels,st);
 if(cell.a<.5)discard;
 gl_FragColor=cell;
 }`});
const fireBody=flat;


function fire(parent,x,y,z,scale,isHero=false){
 let g=group(parent,x,y,z);
 let mesh=new T.Mesh(fireBody,fireShader);mesh.renderOrder=3;g.add(mesh);
 let aura=halo(g,.112,.373,.112,1.89);
 let f={g,aura,scale,isHero,t:range(0,100),world:new V()};flames.push(f);
 if(!isHero)lights.push({f,x:parent.position.x+x,z:parent.position.z+z,y,c:theme[3],r:7.48,p:13.84});
 return f}


function sconce(x,z,side){
 let g=chunk(x,z,2);g.rotation.y=side?PI/2:0;
 let b=new Batch();
 b.box(0,1.64,.44,.31,.78,.19,iron,1).rod([0,1.36,.5],[0,1.84,1.01],.072,iron,1);
 b.cyl(0,1.85,1,.19,.34,coal,1,8,1.7).cyl(0,2,1,.34,.08,0x997040,1);
 for(let i=0;i<6;i++)b.rod([sin(i*PI/3)*.15,1.75,1+cos(i*PI/3)*.15],[sin(i*PI/3)*.34,2.16,1+cos(i*PI/3)*.34],.036,iron,1);
 
 b.box(0,1.588,.557,.257,.641,.16,copper,1,0,0,.25);
 for(let k of [-1,1]){
 b.rod([.272*k,1.497,.57],[0,1.839,.987],.046,patina,1);
 b.gem(.206*k,1.529,.593,.176,.181,.159,iron,1)}
 b.cyl(0,1.78,1,.237,.068,copper,1);
 b.bake(g);fire(g,0,2.1,1,1.13)}
function banner(x,z,side){
 let g=chunk(x,z,2);g.rotation.y=side?PI/2:0;let b=new Batch();
 b.rod([-.89,3.02,.61],[.89,3.02,.61],.047,gold,1);
 for(let j=0;j<22;j++)rnd();
 drape(g);for(let k of [-1,1])b.gem(.871*k,3.02,.614,.168,.174,.174,gold,1);b.bake(g,false)}
function crest(b,x,y,z,s){
 for(let k of [-1,1]){
 b.rod([x,y+.54*s,z],[x+.297*k*s,y,z],.038*s,gold,1);
 b.rod([x,y-.54*s,z],[x+.297*k*s,y,z],.038*s,gold,1)}
 b.box(x,y,z,.069*s,1.33*s,.065*s,gold,1);b.box(x,y,z,.94*s,.065*s,.06*s,gold,1)}
function arch(x,z,side){
 let g=chunk(x,z,2);g.rotation.y=side?PI/2:0;let b=new Batch();
 b.box(0,1.17,.52,2.22,2.34,.08,0x100e15);
 b.cyl(0,2.06,.535,1.11,.07,0x090b12,0,16,1,PI/2);
 for(let k=-3;k<=3;k++){
 let h=2.02+sqrt(1.1-(k*.3)**2);
 b.cyl(k*.3,h/2,.62,.043,h,iron,1);
 b.cyl(k*.3,1.06,.62,.081,.18,iron,1)}
 for(let y of [.3,1.06,2])b.box(0,y,.64,2.32,.09,.08,iron,1);
 for(let j=-1;j<=1;j+=2)for(let i=0;i<4;i++)b.stone(j*1.28,.25+i*.5,.64,.4,.48,.4,tint(theme[1],range(1,1.28)));
 for(let i=0;i<11;i++){let a=(i+.5)*PI/11;b.box(1.27*cos(a),2+1.27*sin(a),.65,.34,i==5?.57:.42,.43,tint(theme[1],range(1,1.4)),0,0,0,a-PI/2)}
 ornateGrille(b);b.bake(g);
 for(let k of [-1,1])block(x+(side?0:k),z+(side?k:0),.73);
 lights.push({x:x+(side?1:0),z:z+(side?0:1),y:1.94,c:0x649fce,p:8.9,r:6.25})}
function column(x,z){carvedColumn(x,z)}
function boxProp(x,z,k){
 let g=chunk(x,z),b=new Batch();g.rotation.y=rnd()*.45;block(x,z,.48);
 if(k){for(let j=0;j<12;j++)rnd();cask(g);return}else{
 b.box(0,.48,0,.94,.96,.94,0x512f20);
 for(let j of [-1,1]){
 for(let i=-2;i<=2;i++){
 b.box(i*.18,.5,.48*j,.17,.87,.05,tint(wood,range(.65,1.1)));
 b.box(.48*j,.5,i*.18,.05,.87,.17,tint(wood,range(.65,1.1)))}
 for(let k of [-1,1]){
 b.box(k*.45,.5,j*.45,.14,1,.14,wood);b.box(0,.5+k*.43,j*.48,1,.14,.111,wood);b.box(j*.48,.5+k*.43,0,.111,.14,1,wood);
 b.gem(k*.45,.93,j*.543,.055,.055,.055,steel,1)}
 b.box(0,.51,.51*j,.113,1.13,.064,0xae7140,0,0,0,.78);b.box(.51*j,.51,0,.064,1.13,.113,0xad7343,0,.78)}
 b.box(0,1,0,1,.06,1,wood)}
 
 {
 for(let j=-2;j<=2;j++)b.box(.181*j,1.044,0,.175,.028,.897,tint(wood,.91+j*.091),7);
 for(let j of [-1,1]){
 b.box(0,1.071,j*.457,1.06,.066,.096,wood,7);
 b.box(j*.452,1.071,0,.106,.069,.982,wood,7);
 for(let p of [-1,1]){
 b.box(j*.448,.172,p*.452,.156,.137,.17,iron,1);
 b.box(j*.448,.92,p*.452,.176,.15,.183,iron,1);
 b.gem(j*.451,1.11,.446*p,.067,.049,.068,steel,1)}}
 }
 for(let j=3;j<b.c.length;j+=4)if(b.c[j]==0)b.c[j]=7;
 b.bake(g);contact(g,0,0,2.8,2.8)}
function skull(b,x,y,z,s){
 let f=skullCache;
 if(!f){f=new Form();skullForm(f);skullCache=f}
 let n=b.p.length,m=s*1.889;
 for(let j of f.ix){
 b.p.push(x+f.p[j*3]*m,y+(f.p[j*3+1]-.126)*m,z+f.p[j*3+2]*m);
 let k=4*j;
 if(f.co[k+3]===5)b.c.push(.027,.017,.021,3);
 else b.c.push(f.co[k],f.co[k+1],f.co[k+2],4)}
}
let skullCache;
// Room-specific fixtures are placed outside the main route.
function detail(R,i){
 let {x:X,z:Z}=R,b=new Batch(),g=chunk(X,Z),style=depth%4;
 if(style===2){
 for(let j=-1;j<=1;j++){
 block(X+5+j,Z-3,.23);
 b.cyl(5+j,1.21,-3,.063,2.42,iron,1);
 for(let k of [-1,1])b.cyl(5+j+k*.29,1.2,-3,.033,2.4,iron,1)}
 for(let h of [.26,1.25,2.4])b.box(5,h,-3,3.08,.11,.127,steel,1);
 for(let j=0;j<5;j++){
 let a=-3+j*.44;
 b.box(a,.059,4.92,.408,.06,2.04,0x202537);
 for(let k=0;k<6;k++)b.box(a,.111,4.05+k*.34,.446,.067,.081,iron,1)}
 lights.push({x:X-2,z:Z+5,y:.33,c:0x41889a,p:4.7,r:4.7})
 }else if(style===3){
 for(let k of [1,-1]){
 let z=k*3.9;
 for(let n of [-1,0,1])block(X-5,Z+Math.round(z)+n,.434);
 b.stone(-5,.27,z,1.15,.52,2.74,0x5b544f).stone(-5,.62,z,1.32,.24,2.89,0x938372);
 b.box(-5,.789,z,.16,.11,1.78,gold,1).box(-5,.79,z-.32,.87,.11,.18,gold,1);
 skull(b,-5,.977,z-.78,.83);
 for(let n=0;n<6;n++){
 let u=-5+range(-.41,.41),v=z+range(.17,1.22);
 let h=range(.2,.53);b.cyl(u,.761+h*.5,v,.066,h,0xe0bc7d);b.cyl(u,.8+h,v,.054,.157,0xffce4c,5,5,0)}
 lights.push({x:X-5,z:Z+z+.65,y:1.3,c:0xff963c,p:2.1,r:3.66})}
 }else if(style===0){
 let x=-5,z=3;
 for(let j=0;j<=2;j++)block(X+x,Z+z+j,.46);
 b.box(x,.295,z+1,1,.59,3,iron).box(x,.61,z+1,.81,.07,2.86,0xdb4211,10);
 for(let k of [-1,1]){
 b.box(x+.49*k,.59,z+1,.16,.24,3.18,iron,1);
 b.box(x,.59,z+1+k*1.5,1.02,.24,.18,iron,1)}
 for(let j=0;j<26;j++)b.gem(x+range(-.3,.3),.665,z+range(-.33,2.3),.24,.052,.25,pick([0xff9927,0xed6021,0x90351d]),10);
 lights.push({x:X+x,z:Z+z+1,y:.93,c:0xff5214,p:8,r:5});
 for(let j=0;j<5;j++){
 let u=1.4+j*.7;for(let k=0;k<9;k++)b.cyl(u,3.33-k*.15,-9.19,.049,.197,iron,1,5)}
 for(let k=0;k<4;k++){
 b.box(4,.38+k*.123,4,.64,.111,.5,iron,1)}
 block(X+4,Z+4,.37);
 b.box(4,.222,4,.84,.42,.71,wood).box(4,.95,4,1.18,.26,.68,steel,1);
 b.rod([4.51,.97,4],[5.16,.985,4],.134,steel,1,6,.1)
 }else{
 // A row of rusted chain links on the far stonework.
 for(let j=0;j<3;j++){
 let u=-5.83+j*.36;for(let k=0;k<8+3*j;k++){
 let y=3.43-k*.12;for(let s of [-1,1])b.box(u+s*.045,y,-9.37,.023,.135,.043,iron,1);
 b.box(u,y+.064,-9.37,.109,.03,.043,steel,1)}}
 }
 if(i!==0){
 let u=i%2===0?2:-2;
 for(let k=-3;k<=3;k++){
 let c=tint(theme[2],range(.49,.78));
 b.box(u+k*.31,.047,2,.306,.024,3.22-rnd()*.26,c,3);
 if(abs(k)==3)b.box(u+k*.31,.065,2,.047,.011,2.99,0xb9843c,1)}
 for(let k of [-1,1])for(let j of [-1,1])b.rod([u,.072,2+.86*k],[u+.49*j,.072,2],.024,0xa57c49,1);
 }
 
 if(i!==0){
 let u=i%2===0?2:-2;
 for(let k of [-1,1]){
 for(let j=-7;j<=7;j++)b.box(u+j*.14,.063,2+1.56*k,.065,.018,range(.113,.312),0xb19665,3);
 for(let j=0;j<=10;j++)b.box(u+.819*k,.075,.74+j*.247,.091,.012,.097,0xb78a4f,1,0,.78);
 b.box(u,.075,2+1.34*k,2.033,.016,.057,copper,1)}
 for(let a of [-1,1])for(let j of [-1,1]){
 b.rod([u,.081,2+.597*a],[u+j*.363,.081,2],.027,copper,1);
 b.rod([u,.081,2+.361*a],[u+j*.189,.081,2],.03,gold,1)}
 }
 b.bake(g);
}

function roomDetail(R,i){
 let {x:X,z:Z}=R,g=chunk(X,Z),b=new Batch();
 for(let side=0;side<2;side++){
 let place=(k,fn)=>fn(X+(side?-10:k),Z+(side?k:-10),side);
 let door=tiles.has(id(X+(side?-10:0),Z+(side?0:-10)));
 if(!door)place(0,arch);else{place(-3,arch)}
 place(door?3:-4,banner);place(door?-5:-2,sconce);
 if(!door||i%2==0)place(door?5:4,sconce);
 for(let j=0;j<5;j++){
 let k=range(-6,6);if(door&&abs(k)<2)continue;if(door&&k>0&&k<5)k=5.64;
 for(let h=0;h<range(3,15);h++){
 let a=k+.09*sin(h),v=3.43-h*.13;
 b.gem(side?-9.44:a,v,side?a:-9.44,.2,.22,.21,pick([0x36402b,0x535431,0x28301e]))}}
 }
 for(let k of [-1,1]){
 for(let j=0;j<9;j++){
 let t=j*PI/16;
 let web=(a,r)=>[-9.4+r*cos(a),3.28-r*sin(a),-9.403+r*.17];
 if(k==1){b.rod(web(t,0),web(t,2),.012,0x928d81,3,3);
 if(j>0)for(let r=.4;r<2;r+=.44)b.rod(web(t,r),web(t-PI/16,r),.012,0x847f7b,3,3)}}
 for(let i=0;i<18;i++){let x=range(-6,6),z=range(-6,6);if(i%2)x=6*k;else z=6*k;
 b.gem(x,.052,z,range(.2,.77),.055,range(.25,.72),pick([0x37412a,0x4b4d2c,0x47432e]))}}
 for(let j=0;j<108;j++){
 let x=range(-9.44,9.44),z=range(-9.44,9.44),r=range(.054,.24);
 if(j%3==0)x=pick([-1,1])*range(8.83,9.45);if(j%3==1)z=pick([-1,1])*range(8.9,9.45);
 b.gem(x,.043,z,r*1.45,r*.83,r,tint(theme[1],range(.6,1.3)),0,rnd(),rnd())}
 for(let j=0;j<(depth%4==3?15:4);j++){
 let x=pick([-1,1])*range(3,5.8),z=range(-5.9,5.9);
 skull(b,x,.18,z,.58);
 for(let k=0;k<3;k++){
 let a=range(0,tau),u=x+range(-.5,.5),v=z+range(-.5,.5);
 b.rod([u,.081,v],[u+.51*cos(a),.082,v+.51*sin(a)],.045,bone);
 b.gem(u,.084,v,.13,.12,.132,bone)}}
 for(let j=0;j<(depth%4==2?17:5);j++){
 let x=range(-5,5),z=range(-5,5);
 for(let k=0;k<7;k++)b.cyl(x+range(-.55,.55),.026+range(0,.007),z+range(-.45,.45),range(.12,.56),.012,0x71829a,2,8)}
 b.bake(g,false);
 let q=chunk(X-3,Z+1),sig=new Batch();
 for(let i=0;i<18;i++){
 let a=i*tau/18;
 sig.box(sin(a),.042,cos(a),.272,.02,.034,0x5aafc7,5,0,a);
 if(i%3==0)sig.box(.85*sin(a),.043,.85*cos(a),.065,.021,.24,0x5597a7,5,0,a+.41)}
 for(let k of [-1,1])for(let j of [-1,1])sig.rod([0,.044,.66*k],[j*.41,.044,0],.024,0x6ed4e7,5);
 sig.box(0,.05,0,.044,.013,1.68,0xacdeee,5);sig.bake(q,false);
 lights.push({x:X-3,z:Z+1,y:.76,c:0x4099c3,p:4,r:4.2});
 for(let [x,z] of [[-4,-3],[4,3],...(i%2?[[3,-4]]:[[-3,4]])])column(X+x,Z+z);
 let storage=[[-6,3],[-6,4],[5,-5],[4,-5],[6,4],[-5,-5],[3,6]];
 if(depth%4==3)storage[5]=[-3,-6];
 if(i%2==1){storage[0]=[-5,5];storage[1]=[-6,5];storage[4]=[6,-4];storage[6]=[5,-6]}
 if(i==2){storage[0]=[-4,5];storage[1]=[-4,6];storage[6]=[6,5]}
 if(depth%4==0||depth%4==3){storage[0]=[-6,1];storage[1]=[-6,2]}
 for(let [x,z] of storage)boxProp(X+x,Z+z,rnd()<.52);
 for(let [,x,z] of siteSets[i])lights.push({x:X+x,z:Z+z,y:2.4,c:0xffad6a,p:7,r:6});
 let keep=seed;detail(R,i);seed=keep;
}
function treasure(x,z,type,i){
 let g=chunk(x,z),b=new Batch(),lid=group(g,0,.54,-.35);
 if(type=='chest'){
 block(x,z,.49);
 b.box(0,.31,0,1.19,.56,.76,wood,7);
 let a=new Batch().box(0,.13,.35,1.22,.28,.8,0x914824,7);
 for(let k of [-1,1]){a.box(k*.425,.147,.35,.104,.341,.84,gold,1);b.box(k*.425,.32,0,.119,.59,.8,gold,1)}
 a.box(0,.014,.764,.21,.28,.071,gold,1);
 for(let k of [-1,1]){
 b.box(0,.132,0,1.216,.066,.787,copper,1);
 b.box(0,.506,0,1.216,.075,.788,copper,1);
 for(let y of [.201,.418])b.gem(.429*k,y,.417,.076,.079,.049,steel,1);
 b.box(.515*k,.267,.391,.113,.254,.032,patina,1);
 a.box(0,.279,.336,1.188,.031,.716,0x60331c,7);
 for(let j=-2;j<=2;j++)a.box(0,.313,.345+j*.137,1.107,.044,.128,tint(wood,1+j*.081),7);
 a.box(k*.425,.339,.35,.116,.053,.784,gold,1);
 a.gem(k*.425,.342,.61,.062,.063,.065,steel,1)
 }
 a.box(0,.039,.815,.213,.217,.036,copper,1,0,0,.785);
  a.box(0,.039,.846,.066,.127,.022,0x231d1c);
 for(let k of [-1,1]){
 a.box(0,.278,.35+k*.402,1.224,.055,.053,copper,1);
 b.box(0,.083,k*.383,1.226,.062,.051,patina,1);
 a.box(.601*k,.145,.35,.064,.282,.106,copper,1);
 b.box(.598*k,.316,0,.039,.499,.093,copper,1);
 for(let j of [-1,1])a.gem(k*.424,.369,.354+.254*j,.059,.056,.059,0xffe293,1);
 }
 a.gem(0,.076,.858,.104,.099,.06,0x1e1223,3);
 a.bake(lid);
 
 b.box(0,.56,0,1.1,.067,.65,0x623d21,3);
 for(let j=0;j<43;j++){
 let u=.442*sin(j*5.71),v=.25*cos(j*3.24);
 b.cyl(u,.612+.041*cos(j)+.034*sin(j*8),v,.082,.036,j%4?0xffbc30:0xe59f28,j%3?1:5,7,1,.245*cos(j*5),j*.24,.174)}
 b.gem(.141,.676,-.123,.19,.14,.154,0x59adb9,4)
 }else if(type=='key'){
 b.cyl(0,.35,0,.44,.69,theme[1]);b.cyl(0,.73,0,.5,.13,steel,1);
 let a=new Batch().box(0,0,0,.093,.71,.09,0xffdc54,5);
 for(let k of [0,.16])a.box(.085,k-.32,0,.25,.071,.09,0xffdb5e,5);
 for(let j=0;j<8;j++)a.rod([sin(j*PI/4)*.19,.49+cos(j*PI/4)*.19,0],[sin((j+1)*PI/4)*.19,.49+cos((j+1)*PI/4)*.19,0],.054,0xffde60,5);
 a.bake(lid);halo(lid,0,.16,0,2);block(x,z,.4)
 }else{
 block(x,z,.56);b.stone(0,.22,0,1.29,.44,1.29,theme[0]).cyl(0,.69,0,.51,.56,theme[1]).cyl(0,1,0,.6,.15,gold,1);
 let a=new Batch();a.cyl(0,.3,0,.26,.6,0x93e2fc,5,5,0).cyl(0,-.23,0,.26,.46,0x4795be,5,5,0,PI);a.bake(lid);
 lights.push({x,z,y:1.66,c:0x53c9ff,p:7,r:4})}
 b.bake(g);contact(g,0,0,2.4,2.4);let o={g,x,z,lid,type,i,open:false};objects.push(o);return o}
// Nine independently animated jets share the torch artwork and one draw call.
const jetGrid=new T.InstancedBufferGeometry().copy(flat);
jetGrid.userData.shared=true;
jetGrid.instanceCount=9;
const jetShader=new T.ShaderMaterial({
 uniforms:fireShader.uniforms,
 vertexShader:`
 uniform float t;
 varying vec2 st;
 void main(){
  float i=float(gl_InstanceID);
  vec2 vent=vec2(mod(i,3.),floor(i/3.))-1.;
  vec4 base=modelViewMatrix*vec4(.52*vent.x,0.,.52*vent.y,1.);
  float height=length(modelMatrix[1].xyz);
  float beat=floor(18.*t);
  float frame=mod(beat+i*7.,18.);
  float pulse=1.+.098*sin(i*4.+beat*.85)-.104*length(vent);
  st=vec2((frame+uv.x)/18.,uv.y);
  base.xy+=vec2(position.x*(.32+height*.45),height*(uv.y-.05)*pulse);
  gl_Position=projectionMatrix*base;
 }`,
 fragmentShader:fireShader.fragmentShader
});
function trap(x,z,fireTrap){
 let g=chunk(x,z),b=new Batch(),a=new Batch(),p=group(g);
 b.box(0,.056,0,1.78,.08,1.78,iron,1);
 for(let j of [-1,1])for(let k of [-1,1])b.cyl(.78*j,.12,.78*k,.072,.06,gold,1);
 if(!fireTrap){
 for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){b.cyl(.51*j,.119,.51*k,.207,.04,copper,1,8);
 b.cyl(.51*j,.148,.51*k,.166,.036,0x13131c);
 b.cyl(.51*j,.167,.51*k,.029,.02,0xc53709,5,6);a.cyl(.51*j,.45,.51*k,.132,.9,steel,1,6,0)}
 }else{
 for(let j of [-1,1]){
  b.box(0,.11,j*.825,1.48,.05,.061,copper,1);
  b.box(j*.825,.11,0,.061,.05,1.48,copper,1)
 }
 for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
  let u=j*.52,v=k*.52;
  b.cyl(u,.115,v,.237,.054,0x9c5032,1,8);
  b.cyl(u,.15,v,.19,.031,0x201720,1,8);
  b.cyl(u,.169,v,.128,.009,0xd7410b,5,8);
  for(let dir of [-1,1])b.box(u+dir*.068,.181,v,.042,.035,.34,iron,1)
 }
 const jets=new T.Mesh(jetGrid,jetShader);
 jets.frustumCulled=false;jets.renderOrder=3;p.position.y=.185;p.visible=false;p.add(jets)
 }
 a.bake(p);b.bake(g);traps.push({x,z,fireTrap,p,t:rnd()*3,heat:0,active:false})}

function relics(R){
 const {x:X,z:Z}=R,t=depth%4,b=new Batch(),g=chunk(X,Z),keep=seed;
 seed=21923+depth*43+R.i;
 if(t==2){
 // Water line and algae on prison metalwork.
 for(let k=-1;k<=1;k++){
 b.cyl(5+k,.29,-3,.104,.164,verdigris,1,7);
 b.cyl(5+k,2.45,-3,.121,.139,copper,1,7);
 b.cyl(5+k,2.682,-3,.099,.437,steel,1,6,0)}
 for(let j=0;j<27;j++){
 let x=range(-5,5),z=range(-6,6);
 for(let k=0;k<3;k++)b.cyl(x+.181*k,.056,z+.081*cos(j*k),range(.053,.148),.021,0x4d6a39,3,7);
 if(j%5==0)b.gem(x,.132,z,.17,.19,.17,0xeeaf94,4)}
 for(let s of [-1,1]){
 let x=-2+s*.98;
 b.box(x,.15,4.917,.108,.112,2.09,copper,1);
 for(let j of [-1,1])b.gem(x,.208,4.91+j*.941,.114,.112,.106,gold,1)}
 }else if(t===3){
 for(let k of [-1,1]){
 let z=k*3.9;candleLight(g,-5,1.263,z+.58);
 for(let i=-1;i<=1;i++)for(let s of [-1,1]){
 b.gem(-5+s*.616,.48,z+i*.75,.184,.253,.171,copper,1);
 b.box(-5+s*.582,.849,z+i*.74,.118,.128,.239,tint(theme[1],1.25))}
 for(let j=0;j<7;j++){
 let x=5.88-.23*abs(j-3),u=1.924*k+.295*j;
 skull(b,x,.244,u,range(.63,.856));if(j%2==1)skull(b,x-.177,.48,u,.637)}
 candleCluster(b,5.83,.067,1.93*k-.33,4);
 candleLight(g,5.83,.433,1.93*k-.33)
 }
 }else if(t===0){
 for(let j=0;j<5;j++){
 let u=1.4+j*.7,h=.764+.22*(j%3);
 for(let n=0;n<8;n++){
 let a=n*tau/8;
 b.rod([u+.18*cos(a),1.95-h*.35+.217*sin(a),-9.16],[u+.18*cos(a+PI/4),1.95-h*.35+.217*sin(a+PI/4),-9.16],.035,steel,1)}
 }
 for(let j=0;j<4;j++){
 let x=-4.94,z=2.88+j*.708;
 b.cyl(x,.694,z,.15,.064,0xffb42c,10,8);
 b.box(-4.39,.463,z,.054,.436,.118,copper,1);
 b.gem(-4.339,.507,z,.062,.118,.118,steel,1);
 if(j%2===0){
 let f=fire(g,x,.708,z,.58);
 lights.pop();f.scale=.69
 }}
 for(let k=0;k<7;k++)b.box(.62+k*.751,.105,-9.293,.702,.158,.182,0x8e3012,10);
 b.rod([3.61,1.14,4.13],[4.17,1.14,3.91],.047,wood,7);
 b.box(4.14,1.18,3.9,.147,.194,.434,iron,1,0,.23);
 }else{
 // Old bronze coins and tiny growths in the gaps.
 let a=R.i%2?-5.4:4.99;
 for(let j=0;j<19;j++){
 let u=a+range(-.49,.49),v=range(-.35,.6)-1.67;
 b.cyl(u,.062+range(0,.08),v,.081,.019,tint(copper,range(.65,1.34)),1,7)}
 }
 b.bake(g,false);seed=keep}


function buildFloor(){
 if(level)dispose(level);
 votives=[];level=group(scene);rooms=[];tiles=new Map();walls=new Map();solid=new Map();actors=[];foes=[];flames=[];props=[];traps=[];loot=[];frags=[];objects=[];lights=[];
 theme=themes[(depth-1)%4];uniforms.cold.value=max(.68,1-depth*.035);
 if(S.zone===coinhouse){buildCoinhouse();return}
 if(S.zone){wildMap();return}
 const add=(x,z,i,h=0)=>tiles.set(id(x,z),{x,z,i,h});
 for(let [n,[x,z,style]] of layout.entries()){
  const i=cryptIndex(n);
  rooms.push({x,z,i,style});
  for(let j=-9;j<=9;j++)for(let k=-9;k<=9;k++)add(x+j,z+k,i);
  for(let a of [0,1])if((a?x:z)<0){
   for(let j=10;j<=16;j++)for(let k=-1;k<=1;k++)add(x+(a?j:k),z+(a?k:j),i);
   lights.push({x:x+(a?13:0),z:z+(a?0:13),y:1.2,c:0x6c9eca,p:6,r:5});
  }
 }
 for(let t of tiles.values())for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
 let x=t.x+j,z=t.z+k;if(!tiles.has(id(x,z)))walls.set(id(x,z),{x,z})}
 let batches=new Map();
 function batch(x,z,h=0){
 let key=[floor(x/6),floor(z/6),h].join();
 if(!batches.has(key))batches.set(key,{b:new Batch(),h});
 return batches.get(key).b}
 for(let {x,z,h} of tiles.values()){
 let b=batch(x,z),edge=0;
 for(let [a,d] of [[0,1],[1,0],[0,-1],[-1,0]])if(walls.has(id(x+a,z+d)))edge++;
 let c=tint(themes[roomById(tiles.get(id(x,z)).i).style-1][0],range(.79,1.08)*(edge?.71:1));
 b.stone(x,h-.144+range(-.013,.013),z,.994,.29,.994,c,range(.033,.069),6);
 if(rnd()<.24){
 let a=x-.49,d=z+range(-.25,.25);
 for(let i=0;i<4;i++){
 let u=a+range(.091,.256),v=d+range(-.158,.158);
 b.rod([a,h+.014,d],[u,h+.014,v],.011,0x393335,0,3);a=u;d=v}}
 if(h<0)b.box(x,h-.3,z,1,.35,1,theme[1])}
 for(let {x,z} of walls.values()){
 let tall=tiles.has(id(x+1,z))||tiles.has(id(x,z+1))||tiles.has(id(x+1,z+1));
 let upX=tiles.has(id(x+1,z))||tiles.has(id(x-1,z)),lo=batch(x,z,1);
 lo.stone(x,-.18,z,1,1.12,1,tint(theme[1],range(.65,1)));
 if(!tall){
 lo.stone(x,.48,z,1.01,.21,1.01,tint(theme[0],.78));
 for(let i=0;i<6;i++){
 let a=upX?range(-.4,1.8):range(-.5,.5),d=upX?range(-.5,.5):range(-.4,1.8);
 if(!tiles.has(id(x+a,z+d))&&!walls.has(id(x+a,z+d)))lo.gem(x+a,range(-2.5,-1.82),z+d,range(.35,1.18),range(.8,1.58),range(.35,1.18),0x393643,0,rnd(),rnd())}
 }else{
 let separate=tiles.has(id(x-3,z-3))||tiles.has(id(x-1,z-1))||tiles.has(id(x-2,z-2))||tiles.has(id(x-1,z))||tiles.has(id(x,z-1));let b=separate?new Batch():batch(x,z,2);
 b.box(x,1.92,z,.922,3.19,.922,0x29232c);
 for(let j=0;j<6;j++){
 let off=j%2?.46:0;let c=tint(theme[1],range(.77,1.12));
 if(!walls.has(id(x+(upX?0:1),z+(upX?1:0))))off=0;
 b.stone(x+(upX?0:off),.64+.519*j,z+(upX?off:0),upX?range(.927,1.03):.996,.505,upX?.996:range(.93,1.02),c,.041,8);
 }
 b.stone(x,3.56,z,1.06,.211,1.06,tint(theme[1],.9));if(separate){let mesh=b.bake(level);props.push({x,z,cut:2,g:mesh})}}}
 for(let {b,h} of batches.values()){let m=b.bake(level,!!h);if(m&&!h)m.layers.set(3)}
 for(let R of rooms){depth=R.style;theme=themes[depth-1];roomDetail(R,R.i);if(R.i<9){deepMasonry(R);relics(R)}}
 depth=1;theme=themes[0];gate={open:false,z:100};
}
