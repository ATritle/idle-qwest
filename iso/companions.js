// Unaccompanied trainers cast directly until their first catch.
const elements=[0xff6925,0x56caff,0x8bdb50,0xffdb32];
const affinity=k=>['drake','imp','cobra','raven'].includes(k)?0:
 ['crab','hydra','moth','lantern'].includes(k)?1:
 ['wolf','stag','cap','spider'].includes(k)?2:3;
function castBuddy(a,e,length){
 const p=a.buddy||a;
 p.cast={time:sim,length,x:e.x,z:e.z,y:e.rat||e.slime?.44:e.boss?1.29:.97};
 if(!a.remote){a.casts.buddy=(a.casts.buddy||0)+1;sfx(['flare','cast','leaf','bolt'][p.k??1],.55)}
 return p.cast
}
function teamParticles(point){
 for(const a of [hero,...visitors.values()]){
  const p=a.buddy||a;if(!a.g.visible||p.x==null)continue;
  const s=p.cast,t=drawTime;
  if(!a.remote&&!S.reduced){
   if(p.effect){
    const e=p.effect,v=(t-e.time)/.74,tint=color(elements[p.k??1]);
    if(v>=0&&v<1)for(let j=0;j<18;j++){
     const angle=j*tau/18+v*2,r=.28+v*.57;
     const x=e.x+cos(angle)*r,y=.39+v*1.55+.19*sin(6*j),z=e.z+sin(angle)*r;
     point(x,y,z,...tint,v<.5?-4:-2);
     if(p.k===2&&j%4===0){
      point(x-.043,y,z+.043,.82,1,.6,-2);point(x+.043,y,z-.043,.82,1,.6,-2);
      point(x,y+.083,z,.82,1,.6,-2);point(x,y-.083,z,.82,1,.6,-2)
     }
    }
   }
  }
  if(!s)continue;
  const u=(t-s.time)/s.length;if(u<0||u>1.7)continue;
  const x=p.x+.26*sin(p.face),z=p.z+.26*cos(p.face),dx=s.x-x,dz=s.z-z;
  const base=color(elements[p.k??1]),progress=clamp((u-.16)/.84,0,1);
  const put=(v,offset,h,c,w)=>point(x+v*dx+offset,lerp(.67,s.y,v)+h,z+v*dz-offset,...c,-w);
  if(u<.83&&!S.reduced){
   // A short elemental command sigil on the actual wrist joint.
   const hand=a.arms[0][2].getWorldPosition(axisV);
   const r=.07+.106*sin(PI*u);
   for(let j=0;j<12;j++){
    const yaw=j*tau/12+t*6;
    point(hand.x+r*cos(yaw),hand.y+.1+r*sin(yaw),hand.z-r*cos(yaw),...base,j%3?-2:-4)
   }
  }
  if(u<.13)continue;
  if(S.reduced){
   if(u<1.02)put(progress,0,.33*sin(PI*progress),base,7);
   continue
  }
  if(u<1.02){
   if(p.k===3){
    let old=0;
    for(let j=1;j<=9;j++){
     const wobble=j===9?0:.167*sin(j*5+floor(t*26)*7);
     const n=min(1,progress*2.2);
     for(let r=0;r<6;r++){
      const v=r/6;
      put((j-1+v)*n/9,lerp(old,wobble,v),.52*sin((j-1+v)*n*PI/9)+.067*sin(j*2),r%3?[1,.91,.13]:[1,1,.88],r%3?3:5)
     }
     old=wobble
    }
   }else for(let j=0;j<24;j++){
    const v=progress-j*.019;if(v<0)break;
    const h=.69*sin(v*PI),w=sin(v*15+t*15)*.1;
    if(p.k===0){
     put(v,.05*sin(7*j+t),h+.07*sin(t*54+j),[1,.27+.49*(1-j/24),.05],j<4?8:4);
     if(j<7)put(v,0,h,[1,1,.71],4)
    }else if(p.k===1){
     const r=j*.86;
     put(v,.057*sin(r),h+.09*cos(r),j%4?base:[.83,1,1],j<4?6:3)
    }else{
     put(v,w,h+.12*cos(v*15+t*15),j%2?base:[.86,1,.48],j%5?3:6);
     put(v,-w,h-.12*cos(v*15+t*15),[.22,.76,.23],3)
    }
   }
  }
  if(p.k===1&&u<1.25){
   for(let j=0;j<28;j++){
    const a=j*tau/28,r=.21+.3*sin(PI*min(1,u));
    put(0,cos(a)*r*.7,sin(a)*r,j%6?base:[.91,1,1],j%7?2:4)
   }
  }
  if(u>=1&&s.hit!==false){
   const r=(u-1)*.92;
   if(p.k===2)for(let j=0;j<24;j++){
    const angle=j*.53+t*9;
    put(1,cos(angle)*.257,j*.054-.72+sin(angle)*.1,j%3?base:[.31,.73,.19],j%4?3:5)
   }
   for(let j=0;j<19;j++){
    const q=tau*j/19;
    put(1,cos(q)*r*.74,sin(q)*r,j%4?base:[1,1,.84],r<.3?4:2)
   }
  }
 }
}
