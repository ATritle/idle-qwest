function makeRat(a){
 const fur=0x544235,muzzle=0x75604b,paw=0x995f54;
 const torso=part(a.body,'ratback',f=>{
 f.ball(0,.324,-.084,.291,.249,.529,fur,12,-.11);
 f.ball(0,.326,-.312,.304,.266,.346,fur,12);
 f.ball(0,.307,.196,.219,.193,.322,muzzle,12);
 f.ball(0,.201,.043,.203,.143,.332,0x918577,12);
 for(let j=0;j<96;j++){
 let angle=j*2.39996,z=(j%17)/17-.54;
 let l=sqrt(max(0,1-((z+.108)/.575)**2)),x=l*.265*sin(angle),y=.33+l*.228*cos(angle);
 f.stick([x,y,z],[x*1.16,y+.029*cos(angle),z-.153],.016,j%3?fur:0x645041,12,.01,4)}
 });
 a.head=part(torso,'ratmuzzle',f=>{
 f.ball(0,0,0,.194,.184,.241,fur,12,.18);
 f.ball(0,-.059,.145,.134,.128,.187,muzzle,12,.214);
 f.ball(0,-.099,.295,.066,.051,.044,0x8e5348);
 for(let k of [-1,1]){
 f.ball(.147*k,.139,-.048,.098,.108,.032,0x664337,4,-.26,.44*k,-.49*k);
 f.ball(.151*k,.143,-.028,.072,.077,.025,0xac695d,4,-.26,.44*k,-.49*k);
 f.ball(.128*k,.045,.166,.041,.04,.037,0x180a0a);
 f.ball(.139*k,.052,.187,.023,.024,.019,0xff5a18,5);
 f.ball(.145*k,.061,.196,.009,.009,.009,0xffda88,5);
 f.ball(.069*k,-.095,.224,.071,.057,.079,0x988474,12);
 for(let j=0;j<6;j++)f.curve([[.082*k,-.079,.244],[.179*k,-.091+.019*j,.251+j*.012],[.314*k,-.133+j*.041,.216+j*.027]],.0026,0xd6bd98,4,4,3);
 f.stick([.023*k,-.116,.291],[.019*k,-.182,.28],.015,paleBone,4,.62)}
 },0,.344,.364);
 for(let i=0;i<4;i++){
 let k=i%2?1:-1,h=i<2;
 a.legs.push(part(torso,'ratfoot'+i,f=>{
 f.ball(0,-.052,0,h?.103:.127,h?.153:.176,h?.116:.156,fur,12,h?.26:-.472);
 f.stick([0,-.112,0],[k*.036,-.218,-.079],.061,muzzle,12,.53);
 f.ball(k*.041,-.247,-.039,.048,.034,.095,paw);
 for(let j=0;j<4;j++)f.stick([.027*k,-.264,.011],[k*.036+.019*(j-1.5),-.265,.103-.015*abs(j-1.5)],.012,paw,4,.29,5)
 },k*(h?.18:.232),.281,h?.229:-.334))}
 let g=torso;
 for(let i=0;i<6;i++){
 g=part(g,'rattail'+i,f=>f.stick([0,0,.01],[0,0,-.16],.039-.005*i,0x966d5f,4,.81,9),0,i?0:.272,i?-.146:-.563);
 a.arms.push(g)}
}
function makeGel(a){
 let f=part(a.body,'gel',p=>{
 p.loft([[.01,.37,.375],[.063,.572,.565],[.146,.576,.513],[.273,.52,.469],[.433,.449,.409],[.557,.387,.347,.006,-.044],[.662,.318,.283,.027,-.056],[.803,.18,.159,.044,-.064],[.847,.004,.002,.052,-.054]],(u,v)=>tint(0x43795d,.68+v*.432),9,48,(u,v)=>1+(.155-.121*v)*cos(6*u+7*v)+.054*sin(u*7-9*v)+.036*sin(12*u+3*v),4);
 for(let j=0;j<12;j++){
 let u=j*tau/12,w=.13+.051*cos(j*2);
 p.ball(.473*sin(u),.12,.434*cos(u),w,.122,w,0x315c46,9)}
 for(let k of [-1,1]){
 p.ball(.139*k,.471,.352,.086,.072,.048,0x071220,5,0,k*.221,.16*k);
 p.ball(.134*k,.467,.399,.036,.041,.023,0xffee85,5)}
 for(let i=0;i<18;i++){
 let a=i*2.399,h=.173+.57*(i%7)/7,r=.622-h*.53;
 p.ball(r*cos(a),h,r*.922*sin(a)-.051,.046,.046,.046,0x668c5a,9)}
 });
}
function animateBeast(a,m,s,t,wind,swing){
 if(a.rat){
 let ph=a.gait*1.65,run=sin(ph);
 a.body.position.y=abs(run)*m*.089+.134*swing;
 a.body.rotation.x=.077*run*m-.13*wind+.16*swing;
 a.head.rotation.y=.13*cos(t*5.29);a.head.rotation.x=.101*cos(ph)-.253*wind+.344*swing;
 for(let j=0;j<4;j++)a.legs[j].rotation.x=(j<2?-1:1)*.81*m*cos(ph+j*.361);
 for(let j=0;j<6;j++){
 let tail=a.arms[j];
 tail.rotation.y=.192*sin(drawTime*5.812-j*.61+a.temper*7.7);tail.rotation.x=(j===0?-.758:j===2?.569:j===4?.148:0)+.021*sin(t*4+j*.64)}
 }else{
 a.body.position.y=m*.438*abs(s)+.313*swing;a.body.scale.y=1+.085*sin(6*t)+.15*m-.38*wind;
 a.body.scale.x=a.body.scale.z=1/sqrt(a.body.scale.y);a.body.rotation.z=.08*sin(4*t)}
}


function actor(type,x,z,i=0,remote=false){
 let g=group(level,x,0,z),root=group(g),body=group(root,0,.83,0),boss=type=='boss',scale=boss?1.68:type=="hero"?1.103:type=="rat"?1.117:1.027;
 let a={type,x,z,i,g,root,body,boss,scale,vx:0,vz:0,dx:0,dz:0,face:remote?0:range(-PI,PI),gait:0,speed:0,cool:0,flash:0,stun:0,inv:0,wind:0,strike:0,roll:0,spin:0,legs:[],arms:[],home:{x,z},time:0,roam:0,hitTrap:0};
 if(!remote)actors.push(a);a.shadow=contact(g,0,0,1.84*scale,1.48*scale);
 root.scale.setScalar(scale);return a}
function enemy(type,x,z,i,key){
 let a=actor(type,x,z,i),rat=type=='rat',slime=type=='slime'||type=='small',little=type=='small',b=new Batch(),g=a.body;
 foes.push(a);a.r=a.boss?.64:rat||little?.284:slime?.474:.377;
 a.maxHp=a.hp=Math.ceil((a.boss?40:rat?3:little?2:slime?5:7)*(1+.11*(depth-1)));
 a.face=atan2(-x+roomById(floor(i)).x,-z+roomById(floor(i)).z);a.wait=range(.05,.42);a.cool=.45;a.temper=rnd();a.count=0;a.slime=slime;a.rat=rat;
 if(formsByHunt[key]){makeMonster(a,key);return a}
 if(slime){
 a.scale=little?.61:1;a.root.scale.setScalar(a.scale);
 makeGel(a)
 }else if(rat)makeRat(a);else{rig(a);return a}
 a.bodyMeshes=[];a.body.traverse(o=>{if(o.isMesh)a.bodyMeshes.push(o)});
 return a}
function makeHero(){
 let a=actor('hero',0,0);a.face=.85;a.r=.364;
 a.maxHp=hearts*2;a.hp=a.maxHp;a.combo=0;a.chain=0;a.evade=0;a.drink=0;a.step=0;
 rig(a);
 return a}
function animate(a,dt){
 let ph=a.gait,s=sin(ph),m=min(1,a.speed/2.85),t=drawTime+(a.temper||0),
 swing=a.strike?sin(PI*a.strike/a.duration):0,wind=a.bend,
 p=a.roll?1-a.roll/.384:0,flinch=-.31*a.recoil;
 let floorY=tiles.get(id(a.x,a.z))?.h||0;
 if(!a.remote&&a.type==="hero"&&tool?.userData.flex)floorY+=.131;
 a.g.position.set(a.x,floorY,a.z);a.g.rotation.y=a.face;
 a.shadow.position.y=.044;a.root.position.y=p?.495*sin(PI*p):0;
 a.body.rotation.x=flinch-.17*wind+.16*swing+.073*m;
 a.body.rotation.z=.21*a.recoil;
 if(a.shape)animateMonster(a,t,wind,swing);else if(a.rat||a.slime)animateBeast(a,m,s,t,wind,swing);else humanMotion(a,dt)
 if(a.root===hero.root&&tool?.userData.flex&&waterBob)rodPose(a);
 if(a.root===hero.root&&tool?.userData.roasting)roastPose(a);
 if(!a.remote&&a.type==="hero"&&rising>0){a.g.position.y-=2.48*Math.pow(rising/2.35,1.75);a.g.rotation.y+=sin(rising*2)*.17}
 celPose(a)
}

