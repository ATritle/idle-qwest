const sylph={X:0x09102a,A:0x15233c,B:0x274997,C:0x456ed4,D:0x80afff,E:0xd6edff,F:0xffffff,G:0xe5f4ff,Y:0xffed9e};
const shade={...sylph,B:0x2d3e88,C:0x486cd3,D:0x89baff,E:0xc6e2ff,F:0xf0faff};
const blaze={...sylph,A:0x7a1f25,B:0xd63612,C:0xff5717,D:0xff892a,E:0xffdc5b,F:0xfffee0};
const lightning={...sylph,A:0x26194a,B:0x5946b7,C:0x8064ff,D:0xb6acff,E:0xffed99,F:0xfffffa};
const missilePatterns=[
['.....D.....','..B.CDC.B..','.BCDEEEDCB.','..DEFFFED..','.CEFFFFFEC.','CDEFFFFFEDC','.CEFFFFFEC.','..DEFFFED..','.BCDEEEDCB.','..B.CDC.B..','.....D.....'],
['......F......','..E..EFD..D..','..CD.DFD.DC..','...DEEFDED...','..CDDEFFDDC..','.DDEFFFFFEDC.','EFFFEFFFFEFDE','.CDEFFFFFEDC.','..CDDEFFDDC..','...DEEFD ED...'.replace(' ',''),'..CD.DFD.DC..','..D..DFD..D..','......E......'],
['...D...','..DED..','.CEFFC.','DEFFFED','.CFEEC.','..DED..','...D...']];
const spiritLife=13.5;
let spiritLimit=2,spiritHP=4,haste=0;
const cooldownScale=()=>1-haste*.1,spiritRecovery=()=>6*cooldownScale();
function summonReady(h){
 return !spirits.length&&!h.summonCD&&h.incant!=='summon'
}
function summonWait(h){
 if(h.incant==='summon')return h.castTime+spiritLife+spiritRecovery();
 return spirits.length?Math.max(0,spirits[0].life)+spiritRecovery():h.summonCD
}
function retireSpirits(){
 for(let i=spirits.length-1;i>=0;i--){
 let s=spirits[i];if(s.life>1e-8&&s.hp>0)continue;
 releaseSpirit(s);spirits.splice(i,1);
 if(!spirits.length){hero.summonCD=spiritRecovery();hero.wantSpirit=0}
 }}
function driftHeight(s,time){
 return .261+.085*sin(time*3.9+s.i*2.57)+.034*sin(time*2.43+s.i)
}

const spirits=[],missiles=[],glyphs=[];
const spellInks=[blaze,lightning,sylph,shade].map((p,i)=>({
 orb:cutout(missilePatterns[min(i,2)],p),
 mote:cutout(['..D..','.DED.','DEFFD','.DED.','..D..'],p),
 shard:cutout(['.C.','CDC','.C.'],p),
 charge:cutout(['....F....','...EDE...','..CDED C..'.replace(' ',''),'.BDEEE DB.'.replace(' ',''),'FE EFFFEEF'.replace(' ',''),'.BDEEE DB.'.replace(' ',''),'..CDEDC..','...EDE...','....F....'],p)
}));
const spellColors=[0xff9b2c,0x957aff,0x5384ff,0x88aeff];
function magicVeil(c){
 let mat=haloMat.clone();mat.color.setRGB(...color(c));mat.opacity=.37;return mat
}
const veils=spellColors.map(magicVeil);
function mote(parent,mat){
 const image=new T.Mesh(flat,mat);image.layers.set(3);parent.add(image);return image
}
function sigil(pal){
 const lines=[];
 for(let y=-31;y<=31;y++){
 let row='';
 for(let x=-48;x<=48;x++){
 let a=atan2(y*1.75,x),r=hypot(y*1.75,x),spoke=cos(a*8),step=abs(sin(a*8));
 let star=abs(r*(.71+.29*abs(cos(a*4)))-25);
 let value=abs(r-42)<.7?'D':abs(r-38)<.6&&spoke<.5?'B':
 star<.74?'D':abs(r-17)<.9?'C':r>30&&r<46&&step<.126?'F':abs(r-35)<1.15&&spoke<-.87?'E':'.';
 row+=value
 }lines.push(row)}
 return cutout(lines,pal,true)
}
const seals=[sylph,shade,lightning,blaze].map(sigil);
function circle(at,kind,duration=.65,size=1){
 let g=mote(level,seals[kind]);g.position.set(at.x,.062,at.z);
 glyphs.push({g,age:0,duration,size});g.scale.setScalar(.01)
}
function resetMagic(){
 departing.length=0;stormLinks.length=0;shocked.length=0;
 for(let p of breaths)p.life=0;
 vaporCount=0;spirits.length=missiles.length=glyphs.length=0;
 Object.assign(hero,{summonCD:0,lightningCD:0,incant:null,castTime:0,casts:{fire:0,lightning:0,summon:0},spiritHits:0,spellHits:0,chainHits:0,lastChain:[]});
 hero.magic=mote(hero.arms[0][2],spellInks[0].charge);
 hero.magic.position.set(0,.155,.097);hero.magic.layers.set(3);
 hero.handGlow=halo(hero.arms[0][2],0,.155,.097,.58,veils[0]);hero.handGlow.layers.set(3)
}
// Both revenants use the dungeon's articulated weapon rig.
function revenantRig(a){
 const iron=0x233d72,edge=0xbad5ff,flame=0x87bcff,core=0xf7ffff;
 const id='wraith'+a.i, t=a.body;
 a.rig=id;a.shadow.visible=false;
 part(t,'boundPlate',f=>{
 f.loft([[-.18,.238,.191],[-.02,.19,.147],[.13,.158,.134],[.363,.237,.172],[.475,.263,.167],[.554,.213,.139],[.628,.131,.104]],iron,16,14);
 for(let y of [.006,.111,.565])f.ring(0,y,0,y>.5?.206:.189,.147,.021,edge,17);
 for(let k of [-1,1]){
 for(let j=0;j<3;j++){
 let y=.232+.088*j;
 f.curve([[.198*k,y+.082,.068],[.143*k,y+.022,.147],[.04*k,y-.039,.17]],.016,edge,17)}
 f.stick([.192*k,.496,.11],[.118*k,.558,.125],.042,edge,17);
 f.stick([.098*k,.033,.154],[.162*k,-.247,.159],.064,iron,16,.22)
 }
 f.ball(0,.337,.177,.054,.129,.045,flame,5);
 f.ball(0,.346,.21,.026,.074,.025,core,5);
 f.ball(0,.06,.151,.083,.065,.038,edge,17)
 });
 a.head=part(t,'wraithMask',f=>{
 f.ball(0,.143,0,.136,.183,.148,iron,16);
 for(let k of [-1,1])f.curve([[k*.099,.216,0],[.212*k,.311,0],[.223*k,.451,.062]],.038,edge,17)
 },0,.614,.018);
 a.cape=part(t,id+'mantle',f=>{
 const cloth=(u,v)=>new V((u-.5)*(.48+.232*v),-v*(.968+.21*cos(22*u)+.16*sin(12*u)),-.153-.128*v-.049*cos(21*u));
 f.patch(36,9,cloth,iron,16,true,true);
 for(let x of [.03,.98,.34,.66])f.curve([0,.24,.56,.75,.94,1].map(v=>cloth(x,v).add(new V(0,0,-.01)).toArray()),.014,edge,17);
 for(let k of [-1,1])f.curve([[0,-.125,-.244],[.093*k,-.29,-.242],[0,-.526,-.294]],.016,flame,5)
 },0,.53,-.036);
 // The waist tapers into ribbons of light above the trailing smoke.
 part(t,'wraithHem',f=>{
 f.loft([[-.67,.026,.024,0,-.167],[-.48,.099,.083,0,-.126],[-.294,.172,.126,0,-.065],[-.161,.213,.167,0,-.013],[0,.193,.146]],iron,16,20,(a,v)=>1+.127*cos(a*7+v*2));
 for(let j=0;j<8;j++){
 let a=j*PI/4;
 let path=[.16,.27,.38,.51,.62].map(v=>{
 let w=(.67-v)*.46;
 return [w*sin(a+v*1.4),-v,w*.78*cos(a+v*1.4)-v*.26]
 });
 f.curve(path,.018,j%2?edge:core,j%2?17:5)
 }
 },0,0,0);

 for(let k of [-1,1]){
 a.arms.push([0,1,2].map(j=>part(t,'wraithArm'+j+k,f=>{
 if(j===0){
 f.stick([0,0,0],[0,-.348,0],.082,iron,16,.82);
 f.ball(.033*k,0,0,.148,.14,.176,iron,16);
 for(let i=0;i<2;i++){
 f.ring(.036*k,-.041-i*.074,0,.139-.018*i,.169-.022*i,.018,edge,17);
 f.stick([.068*k,.067,(i-.5)*.133],[k*(.224-i*.058),.231,(i-.5)*.206],.05,edge,17,.014)}
 f.ball(.167*k,.022,0,.026,.039,.049,flame,5)
 }else if(j==1){
 f.stick([0,0,0],[0,-.323,0],.094,iron,16,.68);
 for(let y of [-.051,-.246])f.ring(0,y,0,y<-.1?.07:.09,y<-.1?.071:.09,.016,edge,17)
 }else f.ball(0,0,0,.073,.094,.078,edge,17)
 })))}
 a.blade=part(a.arms[0][2],id+'weapon',f=>{
 f.stick([0,-.219,0],[0,a.i%2?1.116:.181,0],.033,iron,16);
 f.ball(0,-.211,0,.05,.063,.052,flame,5);
 if(a.i%2){
 for(let k of [-1,1]){
 f.ball(.127*k,.882,0,.177,.173,.041,iron,16);
 f.curve([[k*.202,.653,0],[k*.301,.89,0],[k*.225,1.128,0]],.034,flame,5);
 f.curve([[k*.234,.657,0],[k*.335,.89,0],[k*.248,1.125,0]],.018,core,5);
 f.stick([k*.069,.89,0],[k*.232,.89,0],.048,edge,17,.185)}
 f.stick([0,1.028,0],[0,1.23,0],.06,edge,17,.012)
 }else{
 f.curve([[-.227,.234,0],[-.148,.153,0],[0,.163,0],[.148,.153,0],[.227,.234,0]],.032,edge,17);
 f.loft([[.148,.049,.026],[.274,.085,.038],[.419,.066,.03],[1.024,.056,.021],[1.202,.001,.001]],flame,5,4);
 for(let k of [-1,1])f.stick([k*.076,.282,0],[k*.048,1.061,0],.021,core,5,.65);
 f.stick([0,.231,0],[0,1.162,0],.043,core,5,.51)
 }});
 a.guard=part(a.arms[1][2],'ashShield',f=>{
 f.loft([[-.367,.008,.018],[-.149,.179,.057],[.166,.222,.059],[.207,.212,.049],[.296,.002,.02]],iron,16,10);
 for(let k of [-1,1]){
 f.curve([[0,-.37,0],[k*.185,-.145,0],[k*.215,.19,0],[0,.292,0]],.021,edge,17);
 f.curve([[0,-.201,.059],[k*.082,.033,.069],[0,.163,.058]],.018,flame,5)
 }
 f.ball(0,.023,.08,.041,.077,.028,core,5)
 },0,0,.084);
 a.bodyMeshes=[];a.root.traverse(o=>{if(o.isMesh&&o.material===shader){o.castShadow=false;a.bodyMeshes.push(o)}})
}
// The summoning circle stays on its original stone as the warrior lifts off.
const riseTime=.56,dissolveTime=.52,departing=[];
function spiritArrival(s,t){
 let age=max(0,s.age+(t-1)/60);
 let u=clamp((age-.048)/(riseTime-.048),0,1);
 let lift=u*u*(3-2*u);
 s.submerged=(1-lift)*2.46;
 s.root.position.y-=s.submerged;
 s.glow.position.y=.13+.52*lift;
 s.glow.scale.setScalar(1.54+.095*sin(drawTime*8)+.55*sin(PI*lift))
}
function portalFire(point,s){
 let t=max(0,s.age+drawTime-sim);
 if(t>=.92)return;
 let x=s.home.x,z=s.home.z;
 // The high jets flare behind the figure. Short tongues curl along the near edge.
 let frame=floor(t*18),seed=s.i*4.71;
 for(let j=0;j<14;j++){
 let a=j*tau/14+seed;
 let dx=sin(a),dz=cos(a),rear=dx+dz<0;
 let phase=(j*.61803)%1;
 let u=clamp((t-.073*phase)/(.48+.18*phase),0,1);
 if(!u||u===1)continue;
 let power=Math.pow(sin(PI*Math.pow(u,.49)),.72),r=.24+.405*(1-(1-u)**3);
 let height=(rear?1.65:.77)*(.72+.43*phase)*power;
 let flick=(frame+j*2)*.83;
 point(x+r*dx,.064+height*.447,z+r*dz,flick,power*(rear?1:.72)*clamp((.485-t)*5.8,0,1),(dz-dx)*.62,Math.round(48+height*48));
 }
 for(let j=0;j<48;j++){
 let a=j*2.39996+seed,delay=.18*((j*.682)%1),life=.39+.32*((j*.57)%1);
 let u=(t-delay)/life;
 if(u<0||u>=1)continue;
 let r=.22+.33*((j*.35)%1)+(.23+.61*((j*.48)%1))*u;
 let y=.07+u*(2.63+2.26*((j*.27)%1))-2.46*u*u;
 let c=ashes[2][u<.29?5:u<.67?4:3];
 point(x+sin(a)*r,y,z+cos(a)*r,...c,u<.21&&j%4===0?-5:u<.47?-2:-1);
 if(u<.57&&j%3===1)point(x+sin(a)*r,y-.073,z+cos(a)*r,.43,.68,1,-1)
 }
}
// Release the combat slot at once. Keep only a visual echo while the armour unravels.
function releaseSpirit(s){
 s.dead=true;s.flash=0;
 if(s.trail)s.trail.visible=false;
 let k=actors.indexOf(s);if(k>=0)actors.splice(k,1);
 s.departed=sim;s.echoPose=false;s.submerged=0;
 departing.push(s);
 sfx('vanish')
}
function ageEchoes(){
 for(let i=departing.length-1;i>=0;i--){
 let s=departing[i],t=sim-s.departed;
 if(t>.56&&s.g.parent)dispose(s.g);
 if(t>=1.47)departing.splice(i,1)
 }}
function paintEchoes(){
 for(let s of departing){
 let t=max(0,drawTime-s.departed);
 if(!s.g.parent)continue;
 if(!s.echoPose){
 if(s.px===undefined){rememberPose(s);finishPose(s)}
 
 if(!s.visual||!s.visual.portrait)poseAt(s,0,1);else celPose(s.visual);
 s.g.position.x=s.x;s.g.position.z=s.z;
 
 if(s.trail)s.trail.visible=false;
 s.lastLift=s.root.position.y;
 s.echoPose=true
 }
 s.dissolve=clamp(t/dissolveTime,0,1);
 s.root.position.y=s.lastLift+.18*s.dissolve;
 s.glow.scale.setScalar(1.54*(1-s.dissolve));
 s.g.visible=s.dissolve<1
 }}
function departureCloud(point,s){
 let age=drawTime-s.departed;
 if(age<0)return;
 let seed=s.i*1.931;
 // Stagger the lobes from the hem to the horns, matching the erosion band.
 for(let j=0;j<39;j++){
 let f=((j*17)%39)/39,delay=.053+f*.372,life=.65+.36*((j*.377)%1);
 let t=(age-delay)/life;
 if(t<=0||t>=1)continue;
 let a=j*2.39996+seed,wave=sin(t*6+3*a);
 let spread=.107+.157*sin(f*PI)+(.38+.59*((j*.73)%1))*(t*(2-t));
 let x=s.x+spread*cos(a)+.125*t*wave,z=s.z+spread*sin(a)-.087*t*wave;
 let y=.55+1.55*f+t*(.42+.58*((j*.65)%1))+.077*wave;
 point(x,y,z,t,a%tau,1,32+j%10);
 if(j%2===1&&t<.69){
 let c=ashes[2][t<.25?5:4];
 point(x+.11*wave,y+t*.6,z,...c,t<.27?-2:-1)
 }}
 for(let j=0;j<35;j++){
 let f=(j*.618)%1,t=(age-f*.337)/.61;
 if(t<0||t>=1)continue;
 let a=seed+j*2.4,r=.18+.78*t;
 let c=ashes[2][t<.37?5:4];
 point(s.x+sin(a)*r,.59+f*1.58+t*.81,s.z+cos(a)*r,...c,t<.34&&j%5===0?-5:t<.67?-2:-1)
 }
}




function callSpirits(facing=hero.face){
 if(spirits.length||hero.summonCD>0)return;
 let h=hero;
 const center=h.summonPoint;h.summonPoint=null;
 const pair=center||spiritLimit>2?portalPair(center||h,h,spiritLimit):null;
 if(!pair&&spiritLimit>2){h.wantSpirit=0;message('NEED OPEN FLOOR');return false}
 if(center&&!pair){h.wantSpirit=0;message('NEED OPEN FLOOR');return false}
 circle(pair?pair.center:h,0,.74,spiritLimit>2?1.65:1.22);sfx('summon');
 for(let i=0;i<spiritLimit;i++){
 let spot=pair?.[i];
 if(!spot)outer:for(let radius of [1.46,1.1,.81,1.91,2.4])for(let turn of [0,.53,-.53,1.06,-1.06,1.59,-1.59,2.12,-2.12,2.65,-2.65,PI]){
 let a=facing+(i?1:-1)*1.32+turn;
 let q={x:h.x+radius*sin(a),z:h.z+radius*cos(a)};
 if(allowed({r:.298},q.x,q.z)&&clear(h,q,.26)){spot=q;break}
 }
 if(!spot)continue;
 let s=actor('revenant',spot.x,spot.z,i);
 Object.assign(s,{ally:true,side:i%2?1:-1,temper:.51+i*.11,face:facing,r:.298,age:0,life:spiritLife,hp:spiritHP,maxHp:spiritHP,inv:.44,swings:0,hits:0,cool:.28+i*.081,retarget:0,weapon:i%2?'axe':'sword'});
 revenantRig(s);spirits.push(s);
 circle(s,1,.88,1.06);
 s.glow=halo(s.g,0,.65,0,1.48,veils[2]);s.glow.layers.set(3)
 }
}
// The weapon only connects during the forward part of the actual swing.
function steerAround(s,go,f){
 // Keep a lane on the same side of a friendly until its feet are clear.
 let block=null,d=1.41;
 for(let a of actors){
 if(a.dead||a===s||a===f||dist(s,a)>=d)continue;
 let u=wrap(angle(s,a)-go);
 if(abs(u)>.49*PI||abs(sin(u)*dist(s,a))>s.r+a.r+.024)continue;
 d=dist(a,s);block=a
 }
 if(!block)return go;
 let yaw=angle(s,block),off=wrap(go-yaw);
 if(s.around!==block||sim>s.passUntil){
 s.around=block;s.passSide=abs(off)<.04?s.side:Math.sign(off);s.passUntil=sim+.52
 }
 let sweep=Math.asin(min(1,(s.r+block.r+.068)/d))+.074;
 for(let sign of [s.passSide,-s.passSide]){
 let a=yaw+sweep*sign;
 if(allowed(s,s.x+.264*sin(a),s.z+.264*cos(a))){s.passSide=sign;return a}
 }
 return go
}

// Rank live targets from the warrior's position. Check paths only if a wall
// or prop obstructs the approach and the candidate can still beat the best route.
function seekEnemy(s){
 const options=[];
 for(let e of foes){
 if(e.dead||e.hp<=0)continue;
 const d=dist(s,e);
 const shared=spirits.some(other=>other!==s&&other.hp>0&&other.target===e);
 let weight=(shared?1.36:0)-(s.target===e?1.07:0);
 if(d<1.31+e.r&&clear(s,e,.1))weight-=1.2;
 options.push({e,d,weight,minCost:d+weight})
 }
 options.sort((a,b)=>a.minCost-b.minCost);
 let next=null,best=Infinity,route=null;
 for(let q of options){
 if(q.minCost>=best)break;
 let e=q.e,cost=q.minCost,steps=null;
 if(!clear(s,e,s.r)&&!(q.d<.96+e.r&&clear(s,e,.1))){
 steps=path(s,e);
 let p=s,length=0;
 for(let point of steps){length+=dist(p,point);p=point}
 if(dist(p,e)>1.13+e.r||!clear(p,e,.1))continue;
 cost=q.weight+length+dist(p,e);
 }
 if(cost<best){best=cost;next=e;route=steps}
 }
 if(next!==s.target)s.around=null;
 s.target=next;
 s.retarget=.56+s.i*.057;
 s.route=route;s.dest=next;s.until=sim+.64;
 return next
}

function spiritStep(s,dt){
 s.age+=dt;s.life-=dt;s.retarget-=dt;
 if(s.life<=0||!s.hp)return;
 let h=hero,f=s.target;
 if(f?.dead||(!s.wind&&!s.strike&&s.retarget<=0))f=seekEnemy(s);
 let go,speed=0,look;
 s.blocking=false;
 if(s.wind>0){
 s.wind=max(0,s.wind-dt);
 if(f&&!f.dead)look=angle(s,f);
 if(!s.wind){s.duration=s.strike=s.i%2?.448:.382;s.pending=true;s.swings++;s.cool=s.i%2?1.23:.96;sfx('swish')}
 }else if(s.strike){
 if(s.pending&&s.strike<s.duration*.62){
 s.pending=false;
 let e=nearest(s,foes,b=>dist(b,s)<1.31+b.r&&abs(wrap(angle(s,b)-s.face))<1.08&&clear(s,b,.11));
 if(e){
 if(e.blocking&&abs(wrap(angle(e,s)-e.face))<1.18){e.guardTime=0;e.blocking=false;sfx('clang')}
 else{
 s.hits++;hero.spiritHits++;hurt(e,2+s.i%2+floor(focusPower*.58),s);
 if(e.dead)f=seekEnemy(s)
 }
 spellDust(e,2,e.rat||e.slime?.44:.99,14,1)
 }}
 }else if(s.age>=.435){
 let distance=dist(h,s);
 if(f&&!f.dead){
 let d=dist(s,f),dir=angle(s,f),reach=.96+f.r;
 if(d<reach&&clear(s,f,.1)){
 look=dir;
 if(!s.cool&&!s.stun){s.wind=s.full=s.i%2?.274:.203;s.face=dir}
 else s.blocking=!!f.wind
 }else{
 go=head(s,f);speed=min(4.84,max(1.78,(d-.76-f.r)*6));look=d<2?dir:go;
 if(go!=null)go=steerAround(s,go,f);
 }
 }else{
 let a=h.face+s.side*(s.i<2?1.98:.68);
 let flank={x:h.x+1.55*sin(a),z:h.z+1.55*cos(a)};
 if(distance<.99){go=angle(h,s);speed=3.9}
 else if(free(flank.x,flank.z,s.r)&&clear(s,flank,s.r)){
 let d=dist(s,flank);
 if(d>.37){go=angle(s,flank);speed=min(5.3,d*4)}
 }else if(distance>1.91){go=head(s,h);speed=5.2}
 look=go??h.face
 }}
 aim(s,look,dt,19);walking(s,go,speed,dt);
 
}


const castPlane=.78;
function releaseOrb(from,target,kind,dir,offset=0,direct=false){
 const ink=spellInks[kind];
 let g=group(level),core=mote(g,ink.orb),ve=halo(g,0,0,0,.92,veils[kind]);
 ve.layers.set(3);
 let trail=Array.from({length:5},(_,j)=>mote(g,j<2?ink.mote:ink.shard));
 let a=dir+offset,caster=from===hero;
 let x=from.x,z=from.z;
 if(caster){
 // A straight shot must start on the cursor line, without the homing
 // projectile's sideways offset from the casting hand.
 let side=direct?0:.274;
 let q={x:x+.345*sin(a)-side*cos(a),z:z+.345*cos(a)+side*sin(a)};
 if(clear(from,q,.057)&&free(q.x,q.z,.057)){x=q.x;z=q.z}
 }
 let y=direct?castPlane:1.371;
 let v=kind==0?8.45:10.7;
 let shot={x,z,y,px:x,py:y,pz:z,a,v,kind,from,target,g,trail,age:0,start:y,reach:7.35,offset};
 g.position.set(x,y,z);missiles.push(shot);
 spellDust(shot,kind,y,kind?9:20,0)
}
function fly(b,dt){
 b.px=b.x;b.py=b.y;b.pz=b.z;b.age+=dt;
 let t=b.target,d=b.v*dt;
 if(t&&!t.dead){
 let steer=wrap(angle(b,t)-b.a);
 b.a+=clamp(steer,-6.6*dt,6.6*dt);
 let height=t.boss?1.52:t.rat?.36:t.slime?.405*t.scale:.96;
 b.y=lerp(b.y,height,min(1,d/max(.01,dist(b,t)-t.r*.75)))
 }
 for(let j=0;j<2;j++){
 let x=b.x+d*.5*sin(b.a),z=b.z+d*.5*cos(b.a);
 if(!free(x,z,.049))return false;
 b.x=x;b.z=z;
 for(let f of foes)if(!f.dead&&(f.x-x)**2+(f.z-z)**2<(f.r+.12)**2){
 return false}
 }
 return b.age*b.v<b.reach
}
function magicStep(dt){
 ageEchoes();
 stepVapor(dt);advanceStorm(dt);
 for(let s of spirits)spiritStep(s,dt);
 retireSpirits();spiritWake(dt);
 for(let i=missiles.length-1;i>=0;i--){
 let b=missiles[i];
 if(!fly(b,dt)){
 spellDust(b,b.kind,b.y,b.kind?23:32,1);
 burst(b,spellColors[b.kind],b.kind<2?6:3,b.y);b.g.removeFromParent();missiles.splice(i,1)
 }}
 for(let i=glyphs.length-1;i>=0;i--){
 let q=glyphs[i],u=(q.age+=dt)/q.duration;
 if(u>=1){q.g.removeFromParent();glyphs.splice(i,1)}
 else q.g.scale.setScalar(q.size*min(1,4*u,(1-u)*3.1))
 }
}
function paintMagic(t){
 const h=hero;
 for(let s of spirits)spiritArrival(s,t);
 paintEchoes();
 for(let b of missiles){
 let x=lerp(b.px,b.x,t),z=lerp(b.pz,b.z,t),y=lerp(b.py,b.y,t);
 b.g.position.set(x,y,z);
 for(let i=0;i<b.trail.length;i++){
 let q=b.trail[i],d=(i+1)*.113,dx=sin(b.a),dz=cos(b.a);
 let wave=.049*sin(i*2.3+b.age*24);
 q.visible=b.age*b.v>d;
 q.position.set(-dx*d+dz*wave,(b.start-y)*min(.59,d/max(.2,b.age*b.v))+.035*cos(26*b.age+i),-dz*d-dx*wave)
 }}
 let k=h.spell=='lightning'?1:h.spell=='summon'?2:0;
 let glow=.65+.1*cos(6*drawTime)+(h.strike?.83*sin(PI*h.strike/h.duration):0);
 h.magic.material=spellInks[k].charge;h.magic.scale.setScalar(glow);
 h.handGlow.material=veils[k];h.handGlow.scale.setScalar(glow*.734)
}


// Pool of smoke puffs and embers. Render all effects together in the spark pass.
const vapor=Array.from({length:640},()=>({}));let vaporCount=0;
const ashes=[
 [0x613b47,0xa25442,0xe7894e,0xff702b,0xffdc66,0xfff3ac],
 [0x423371,0x674fcc,0xb28eef,0xa48bff,0xffdf75,0xfffeee],
 [0x3c5694,0x6e8bcc,0xb7d6ed,0x628bff,0x9cceff,0xf2fcff]
].map(row=>row.map(x=>color(x)));
function spellDust(at,k,y,n,style){
 for(let i=0;i<n&&vaporCount<vapor.length;i++){
 let p=vapor[vaporCount++],a=fxrand()*tau,smoke=i%4===0;
 let radius=style===2?.44:style===0?.16:style===3?.041:.083;
 let v=(.32+fxrand())*(style===1?4.42:style===0?2.42:1.28)*(smoke?.52:1);
 p.x=at.x+radius*sin(a);p.z=at.z+radius*cos(a);p.y=y+(fxrand()-.5)*radius;
 p.dx=v*sin(a);p.dz=v*cos(a);p.dy=style===2?1+fxrand()*3.2:smoke?.29+fxrand()*.76:fxrand()*4-.73;
 p.burst=style===1&&i%3===2;p.smoke=smoke;p.time=0;p.a=a;p.single=style===3;p.k=k;
 p.life=(.68+fxrand()*.53)*(smoke?.639:.438)*(p.single?.54:1);
 p.c=ashes[k][floor(fxrand()*3)+(smoke?0:3)]
 }}
function stepVapor(dt){
 for(let j=vaporCount-1;j>=0;j--){
 let p=vapor[j];p.time+=dt;
 if(p.time>=p.life||p.y<.014){vapor[j]=vapor[--vaporCount];vapor[vaporCount]=p;continue}
 let drift=p.smoke?.51*sin(p.time*12+p.a):0;
 p.x+=(p.dx+drift)*dt;p.z+=(p.dz-drift)*dt;p.y+=p.dy*dt;
 p.dy+=(p.smoke?.86:-6.6)*dt;p.dx*=.963;p.dz*=.963
 }
 for(let b of missiles)if(floor(b.age*60)%2===0)spellDust(b,b.kind,b.y,3,3);
 if(hero.incant){
 let a=hero.face+(hero.incant==='summon'?-.92:-.53);
 spellDust({x:hero.x+.626*sin(a),z:hero.z+.626*cos(a)},hero.incant==='fire'?0:hero.incant==='lightning'?1:2,1.58,2,3)
 }}
function paintSpellPixels(point){
// A small rotating spiral winds up around the actual casting hand, then opens out.
if(!hero.isTrainer&&hero.strike&&!hero.roll&&!hero.kind&&(!activeSite||raids[S.task])){
 const stage=1-hero.strike/hero.duration;
 const hand=hero.magic.getWorldPosition(axisV);
 const kind=hero.spell==='fire'?0:hero.spell==='lightning'?1:2;
 const radius=.234+.156*cos(stage*PI*2)+.27*stage;
 const strength=min(1,stage*7,(1-stage)*2.2);
 for(let i=0;i<21;i++){
 let a=drawTime*8.6+i*2.398;
 let r=radius*(.47+.53*((i*7%13)/13));
 let x=r*cos(a)*.707,y=r*sin(a);
 let c=ashes[kind][i%3===1?4:i%3===2?3:5];
 point(hand.x+x,hand.y+y,hand.z-x,...c,-max(1,Math.round(strength*(i%5?2:3))));
 if(i%5===0&&stage<.88){
 let q=ashes[kind][(i/5)%3];
 point(hand.x+x,hand.y+y+.042,hand.z-x,...q,-(13+floor(4*stage)))
 }
 }
}

 for(let j=0;j<vaporCount;j++){
 let p=vapor[j],lag=max(-.017,drawTime-sim),t=clamp((p.time+lag)/p.life,0,.999);
 let px=p.smoke?12+floor(5*t):t>.72?1:p.single?2:t<.31?4:2;
 point(p.x+p.dx*lag,p.y+p.dy*lag,p.z+p.dz*lag,...p.c,-px);
 if(p.burst&&!p.smoke&&t<.57){let w=lag-.033;point(p.x+p.dx*w,p.y+p.dy*w,p.z+p.dz*w,...p.c,t<.26?-4:-2)}
 }
 coldFire(point)
}
// Wind leaves a short, world-space wake when a warrior charges.
const breaths=Array.from({length:224},()=>({life:0}));let nextBreath=0;
function spiritWake(dt){
 for(let p of breaths)if(p.life>0)p.life-=dt;
 for(let s of spirits){
 if(!s.hp||s.age<riseTime*.85)continue;
 // Emit in world space so the plume traces the route around each obstacle.

 let tick=s.puff=(s.puff||0)+1;
 let phase=tick*2.4,side=tick%2?1:-1;
 let rise=driftHeight(s,sim);
 let speed=clamp(s.speed/4,0,1);
 let p=breaths[nextBreath++%breaths.length];
 let radius=.036+.084*fxrand();
 p.trail=true;p.x=s.x+sin(phase)*radius;p.z=s.z+cos(phase)*radius;
 p.y=.732+rise+fxrand()*.113;
 p.dx=-.225*sin(s.face)+.154*sin(phase)-.035*s.dx;
 p.dz=-.225*cos(s.face)+.154*cos(phase)-.035*s.dz;
 p.seed=phase%tau;p.life=p.total=.61+.22*fxrand();p.speed=speed;
 p.strength=clamp((s.age-.29)*6,0,1);
 if(tick%3)continue;
 p=breaths[nextBreath++%breaths.length];p.trail=false;
 let angle=s.face+side*(1.47+.77*fxrand()),r=.25+.115*fxrand();
 p.x=s.x+r*sin(angle);p.z=s.z+r*cos(angle);p.y=(tick%4===0?1.03:1.46)+rise;
 p.dx=sin(angle)*.39-.081*s.dx;p.dz=cos(angle)*.39-.081*s.dz;
 p.seed=fxrand()*tau;p.life=p.total=.65+.37*fxrand()
 }}
function coldFire(point){
 for(let s of departing)departureCloud(point,s);
 for(let p of breaths)if(p.life>0){
 let t=clamp(1-p.life/p.total+(drawTime-sim)/p.total,0,1);
 if(p.trail){
 let v=t*(2-t),curl=.095*sin(p.seed+6*t)*v+.069*sin(5*drawTime-7*t);
 let x=p.x+p.dx*v+curl,z=p.z+p.dz*v-curl;
 let y=p.y-.72*v+.202*t*t+.113*sin(p.seed*.97+5*t)*v;
 point(x,y,z,t,p.seed,p.strength*(.38+.62*p.speed),30);
 if(p.seed<3.1&&t>.19&&t<.81){
 let grey=ashes[2][t<.5?5:4];
 point(x+.122*sin(p.seed),y+sin(t*8+p.seed)*.121,z+.116*cos(p.seed),...grey,t<.53?2:1)
 }
 }else{
 let curl=.089*sin(p.seed+5*t)*t;
 point(p.x+p.dx*t+curl,p.y+t*1.065,p.z+p.dz*t-curl,t,p.seed,0,18)
 }
 }


 for(let s of spirits){
 const x=s.g.position.x,z=s.g.position.z,step=floor(drawTime*15)*.716+s.i*3.7;
 portalFire(point,s);
 const opacity=clamp((s.age+drawTime-sim-.23)*5,0,1);
 if(opacity<=0)continue;
 const lean=clamp((s.dx-s.dz)*.144,-.88,.88);
 for(let side=0;side<2;side++){
 let k=side?1:-1;
 const arm=s.arms[side];
 let p=arm[0].localToWorld(axisV.set(k*.108,.079,-.075));
 point(p.x,p.y+.193,p.z,step+side*3,opacity,lean-.48*k,-27);
 p=arm[1].localToWorld(axisV.set(.072*k,-.188,-.053));
 point(p.x,p.y+.106,p.z,step+side*4+2,opacity*.85,lean-.45*k,19);
 p=s.cape.localToWorld(axisV.set(.241*k,-.594,-.307));
 point(p.x,p.y+.113,p.z,step+side*3+.8,opacity*.76,lean-.64*k,21)
 }
 if(s.age<.36)continue;
 for(let j=0;j<18;j++){
 let a=j*2.4+drawTime*1.42,t=(drawTime*1.14+j*.373)%1;
 let r=.46+.103*sin(a*3)-t*.105;
 let c=ashes[2][3+j%3];
 point(x+sin(a)*r-t*.089*s.dx,.45+t*(j%3?1.69:2.06),z+cos(a)*r-t*.089*s.dz,...c,t<.49?2:1)
 }}
}

