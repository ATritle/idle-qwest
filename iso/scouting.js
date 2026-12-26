// Only the animation lives here. Work time drives the spar, so skipping
// frames or returning from a background tab cannot grant another roll.
let sparring=null;
const wildTag=$('wildTag');
function fieldRig(shape,wild){
 const mount=group(level),key=wildDex[shape][0],scale=(wild?1.28:1.04)/max(1.49,beasts[shape][1]);
 const rig={mount,shape,k:affinity(shape),scale,r:.23,face:0,...monsterRig(mount,shape,bestiary[key][2])};
 contact(mount,0,0,1.49,1.13);mount.scale.setScalar(scale);
 return rig
}
function fieldSpot(a,far,other){
 let best=-Infinity,q;
 for(let i=0;i<24;i++){
  const f=PI*(.75+i/6),r=far?(i<12?2.64:2.12):(i<12?1.45:1.07);
  const p={x:a.x+r*sin(f),z:a.z+r*cos(f)};
  if(!free(p.x,p.z,.24)||!clear(a,p,.23))continue;
  let score=abs(sin(f)-cos(f))*r+(far?.98:.32)*cos(f-PI/4);
  for(const b of [other,far?a.buddy:null]){
   if(b?.x!=null)score-=max(0,2.1-abs((p.x-b.x)-(p.z-b.z)))*1.35+max(0,1.33-dist(p,b))*4
  }
  if(score>best){best=score;q=p}
 }
 return q||{x:a.x,z:a.z}
}
function fieldPose(b,pace,wind,swing,flinch=0){
 b.body.rotation.x=-flinch*.34;
 animateMonster(b,drawTime+pace*.11,wind,swing);
 b.body.position.y+=pace*abs(sin(drawTime*12))*.19;
 b.mount.rotation.y=b.face;b.mount.position.set(b.x,tiles.get(id(b.x,b.z))?.h||0,b.z)
}
function paintSpar(){
 const scene=activeSite&&!destination&&!voyage&&wildScene();
 if(sparring&&(!scene||scene.k!==sparring.shape||sparring.mount.parent!==level||scene.u<sparring.u-.03)){
  dispose(sparring.mount);sparring=null;wildTag.hidden=true
 }
 if(!scene)return null;
 const {k,u}=scene;
 if(!sparring){
  sparring=Object.assign(fieldRig(k,true),fieldSpot(hero,true,activeSite),{turn:-1,hits:0});
 }
 const e=sparring,p=hero.buddy||hero;
 const {left,fierce}=fieldDuel(current());
 const beat=u*4,turn=floor(beat),part=beat-turn;
 e.u=u;e.face=angle(e,p.x==null?hero:p);
 if(turn!==e.turn&&turn<4&&left[turn]){
  e.turn=turn;
  if(part<.7){castBuddy(hero,e,.65).y=beasts[k][1]*e.scale*.49}
 }
 const hits=min(4,floor(beat+.52));
 if(hits>e.hits){
  e.hits=hits;
  const dealt=left[hits-1]-left[hits];
  if(dealt){
   numberAt({...e,height:beasts[k][1]+.65},dealt,false);
   burst(e,!left[hits]?0xffd471:elements[p.k??1],!left[hits]?22:8,.65)
  }
 }
 fieldPose(e,0,max(0,sin(PI*(part-.63)*3))*(part>.63),max(0,1-abs(part-.91)*12),max(0,1-abs(part-.5)*6));
 e.mount.scale.setScalar(e.scale*min(1,.3+u*10,max(.01,(1-u)*18)));
 const [x,y]=screen(e,beasts[k][1]*e.scale+.24);
 wildTag.hidden=S.mode!=='running'||!hero.g.visible;
 wildTag.style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-100%)';
 if(e.labelHits!==hits||e.labelHP!==left[hits]){
  e.labelHits=hits;e.labelHP=left[hits];
  wildTag.firstChild.textContent=(fierce?'Fierce ':'')+wildName(k)+' · '+left[hits];
  wildTag.lastChild.style.width=100*left[hits]/left[0]+'%'
 }
 return e
}
function paintPartner(a,dt,target){
 const k=a.remote?a.look.partner:activeWild();
 let p=a.buddy;
 if(p&&(p.shape!==k||p.mount.parent!==level)){
  dispose(p.mount);p=a.buddy=null
 }
 if(!k||!wildKeys.includes(k))return;
 if(!p){
  p=a.buddy=fieldRig(k,false);
  if(!a.remote)burst(a,0xffd379,10,.5)
 }
 p.mount.visible=a.g.visible&&(a.remote||!S.rebirth&&rising<.65);if(!p.mount.visible)return;
 if(!p.origin||dist(a,p.origin)>.54||p.target!==target){
  p.origin={x:a.x,z:a.z};p.target=target;
  p.goal=fieldSpot(a,false,target||(!a.remote&&activeSite))
 }
 const q=p.goal;
 if(p.x==null||dist(p,a)>9){p.x=q.x;p.z=q.z}
 const d=dist(p,q),step=min(d,min(dt,.1)*min(7.9,d*6.5));
 if(d>.03){
  const dir=clear(p,q,p.r)?angle(p,q):head(p,q);
  const x=p.x+step*sin(dir),z=p.z+step*cos(dir);
  if(free(x,z,p.r)&&clear(p,{x,z},p.r)){p.x=x;p.z=z}
 }
 const face=target?angle(p,target):d>.25?angle(p,q):PI*.25+.5;
 p.face+=wrap(face-p.face)*(1-Math.exp(-dt*11));
 if(a.remote&&target&&a.strike>p.lastStrike)castBuddy(a,target,.64);
 p.lastStrike=a.strike;
 const cast=p.cast,beat=target&&cast?clamp((drawTime-cast.time)/cast.length,0,1):0;
 fieldPose(p,min(1,d*2),max(0,sin(beat*PI*2)),max(0,-sin(beat*PI*2)))
}
