// A summon is anchored on the floor selected at input time. Try pairs
// centered on the mark first, then nearby open stone around a blocked mark.
function portalPair(center,h,count=2){
 const body={r:.298};
 function suitable(p){
  const tile=tiles.get(id(p.x,p.z));
  return tile&&tile.h===0&&allowed(body,p.x,p.z)
 }
 const spin=[0,.39,-.39,.79,-.79,1.18,-1.18,1.57];
 for(const offset of [0,.36,.72,1.08,1.44]){
  const tries=offset?12:1;
  for(let i=0;i<tries;i++){
   const u=i*tau/tries,x=center.x+offset*sin(u),z=center.z+offset*cos(u);
   if(count>2){
    for(const r of [1.02,.78,1.32,.56,1.64])for(const tilt of spin){
     const points=[];
     for(let n=0;n<count;n++){
      const a=PI*.75+tilt+n*tau/count;
      const q={x:x+r*sin(a),z:z+r*cos(a)};
      if(!suitable(q)||!clear({x,z},q,.05))break;
      points.push(q)
     }
     if(points.length===count&&points.some(q=>clear(h,q,.04))){
      points.center={x,z};return points
     }
    }
    continue
   }
   for(const r of [.64,.43,.89])for(const tilt of spin){
    const dx=r*sin(PI*.75+tilt),dz=r*cos(PI*.75+tilt);
    const a={x:x+dx,z:z+dz},b={x:x-dx,z:z-dz};
    if(!suitable(a)||!suitable(b)||!clear(a,b,.06))continue;
    if(!clear(h,a,.04)&&!clear(h,b,.04))continue;
    const points=[a,b];points.center={x,z};return points
   }
  }
 }
 return null
}

// Each cast owns a set of reserved targets. Two forks racing to the same
// enemy cannot deal damage twice, and branches can't pass through stone.
const stormLinks=[];
const chainLimit=12,jumpRadius=4.9;
function boltEnd(a){
 return new V(a.x,a.boss?1.57:a.rat?.37:a.slime?.43*a.scale:.99,a.z)
}
function connectStorm(cast,from,end,enemy,hop){
 if(enemy)cast.used.add(enemy);
 const link={cast,from,end,enemy,hop,start:sim,age:0,landed:false,
  travel:.031+.008*from.distanceTo(end),seed:fxrand()*800};
 stormLinks.push(link)
}
function castStorm(h,dir){
 const from=new V(h.x,1.47,h.z),end=from.clone(),dx=sin(dir),dz=cos(dir);
 let first=null;
 // Sample along the actual line of fire. Only the jumps after contact seek enemies.
 for(let step=1;step<=110;step++){
  let x=h.x+dx*step*.077,z=h.z+dz*step*.077;
  if(!free(x,z,.049))break;
  end.set(x,castPlane,z);
  for(const f of foes){
   if(!f.dead&&(f.x-x)**2+(f.z-z)**2<=(f.r+.17)**2&&clear(end,f,.04)){
    first=f;break
   }
  }
  if(first)break
 }
 h.lastChain=[];
 const cast={used:new Set(),pool:foes.filter(f=>!f.dead),power:4+focusPower};
 connectStorm(cast,from,first?boltEnd(first):end,first,0);
 circle(h,2,.39,.69);spellDust(h,1,1.42,15,0);sfx('bolt')
}
function landStorm(link){
 const {cast,hop,from,end,enemy:e}=link;
 link.landed=true;
 spellDust(end,1,end.y,hop?13:24,1);
 if(!e||e.dead||e.hp<=0||!clear(from,e,.04))return;
 const power=4-hop+floor((cast.power-4)*Math.pow(.62,hop));
 e.guardTime=0;e.blocking=false;
 hero.spellHits++;hero.chainHits++;
 hero.lastChain.push({hop,damage:power,type:e.type});
 e.zapped=sim;e.zapFlip=sin(e.face-PI/4)<0?-1:1;
 shocked.push(e);
 hurt(e,power,hop?from:hero);
 if(hop)sfx('jump');
 if(hop>=3||power<=1)return;
 // Prefer nearby targets, with a bias toward spreading sibling arcs apart.
 const forks=[];
 for(let j=0;j<3-hop&&cast.used.size<chainLimit;j++){
  let next=null,best=Infinity;
  for(const f of cast.pool){
   if(f.dead||f.hp<=0||cast.used.has(f))continue;
   const d=dist(end,f);
   if(d>jumpRadius||d>=best)continue;
   let cost=d;
   for(const other of forks)cost+=max(0,2.65-dist(f,other))*.85;
   if(cost<best&&clear(end,f,.065)){best=cost;next=f}
  }
  if(!next)break;
  forks.push(next);
  connectStorm(cast,end,boltEnd(next),next,hop+1)
 }
}
function advanceStorm(){
 for(let i=shocked.length-1;i>=0;i--)if(sim-shocked[i].zapped>.4)shocked.splice(i,1);
 for(let i=stormLinks.length-1;i>=0;i--){
  const b=stormLinks[i];
  b.age=sim-b.start;
  if(!b.landed){
   if(b.enemy&&!b.enemy.dead)b.end.copy(boltEnd(b.enemy));
   const t=clamp(b.age/b.travel,0,1);
   spellDust(new V().lerpVectors(b.from,b.end,t),1,lerp(b.from.y,b.end.y,t),3,3);
   if(t>=1)landStorm(b)
  }
  if(b.age>b.travel+.30)stormLinks.splice(i,1)
 }
}
function stormLight(count){
 for(let i=stormLinks.length-1;i>=0&&count<lamps.length;i--){
  const b=stormLinks[i],a=b.age-b.travel;
  if(a>.21)continue;
  const p=b.end;
  lamps[count].set(p.x,p.y+.28,p.z,b.hop?2.24:2.94);
  tints[count++].set(3.8,3.17,9.1).multiplyScalar((1-max(0,a)/.21)**2*(b.hop?.68:1))
 }
 return count
}
function paintStorm(point){
 if(!stormLinks.length)return;
 const hand=hero.magic.getWorldPosition(axisV);
 for(const b of stormLinks){
  let time=max(0,drawTime-b.start);
  const t=min(1,time/b.travel),fade=max(0,(time-b.travel)/.30);
  if(t<=0||fade>=1)continue;
  const origin=b.hop?b.from:hand;
  const tip=new V().lerpVectors(origin,b.end,t);
  const distance=origin.distanceTo(tip);
  // Flicker each link independently. Keep the main channel connected
  // while tiny branches fork and extinguish between re-strikes.
  let seed=(floor(b.seed*65535)+floor(time*19+b.seed)*5323)>>>0;
  const noise=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296-.5};
  const power=(1-fade**3)*(fade<.22?1:noise()>.27?.64:1);
  const line=[origin],twigs=[];
  // Irregularly spaced bends, with smaller kinks nested inside larger ones.
  function bend(a,c,length,path){
   if(length<.14){path.push(c);return}
   const split=.5+.34*noise(),r=min(.43,length*.57);
   const m=new V().lerpVectors(a,c,split);
   m.x+=noise()*r;m.y+=noise()*r*1.32;m.z+=noise()*r;
   bend(a,m,length*split,path);bend(m,c,length*(1-split),path)
  }
  bend(origin,tip,distance,line);
  for(let i=1;i<line.length-1&&fade<.84;i++){
   if(noise()<.37)continue;
   const p=line[i],len=.54+.70*noise();
   const end=new V(noise(),noise()+.12,noise()).normalize().multiplyScalar(len).add(p);
   const twig=[p];bend(p,end,len,twig);twigs.push(twig);
   if(len>.57&&noise()>-.15){
    const q=twig[floor(twig.length*.5)],split=[q];
    bend(q,new V(noise(),noise(),noise()).multiplyScalar(.63).add(q),.34,split);
    twigs.push(split)
   }
   point(end.x+noise()*.12,end.y+noise()*.14,end.z+noise()*.12,.87,.85,1,-201)
  }
  const pixels=target.height/zoom;
  function stroke(points,size,r,g,blue){
   const spacing=pixels/max(1,floor(pixels*size/42+.5));
   for(let j=1;j<points.length;j++){
    const a=points[j-1],c=points[j],n=Math.ceil(a.distanceTo(c)*spacing);
    for(let k=0;k<n;k++){
     const u=k/n;
     point(lerp(a.x,c.x,u),lerp(a.y,c.y,u),lerp(a.z,c.z,u),r*power,g*power,blue*power,-200-size)
    }
   }
  }
  for(const twig of twigs)stroke(twig,.52,.66+noise()*.32,.62+noise()*.22,1);
  if(fade<.68)stroke(line,b.hop?1.65:2.35,.42,.31,.98);
  stroke(line,b.hop?.74:1.02,.95,.96,1);
  // Hot flecks peel off all along a growing fork, then tumble away.
  for(let i=0;i<distance*5+5;i++){
   const f=(i*.618+b.seed)%1,a=i*2.4+b.seed;
   const age=time-b.travel*f;
   if(age<0||age>.27)continue;
   const r=.064+age*(.66+1.43*((i*.731)%1));
   const x=lerp(origin.x,b.end.x,f)+r*cos(a),z=lerp(origin.z,b.end.z,f)+r*sin(a);
   const y=lerp(origin.y,b.end.y,f)+r*sin(a*3.7)+age*(.86-3*age);
   const glint=i%3===0?ashes[1][4]:i%3===1?ashes[1][5]:ashes[1][3];
   point(x,y,z,...glint,age<.135&&i%6===0?-5:age<.18?-202:-201)
  }
  point(tip.x,tip.y,tip.z,1,.86,.45,-(b.hop?7:11))
 }
}

