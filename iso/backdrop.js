// Render only. No new walkable tiles, site hitboxes or pathfinding links.
const cragGeo=new T.IcosahedronGeometry(.64,0);
function surround(){
 const forest=S.zone===9,grave=S.zone===11,cave=S.zone===10;
 const lo=S.zone?-42:-88,hi=S.zone?42:10;
 const stone=cave?0x4e5165:grave?0x514f5b:forest?0x35473c:0x48444a;
 const keep=seed;seed=71803+S.zone;
 const pad=new Batch(),mid=(lo+hi)/2;
 pad.box(mid,-2.94,mid,280,1,280,tint(stone,.57),3);
 pad.bake(level,false).layers.set(3);
 const scale=1.92;
 for(let X=lo-30;X<=hi+30;X+=scale*8)for(let Z=lo-30;Z<=hi+30;Z+=scale*8){
  const b=new Batch();
  for(let j=0;j<8;j++)for(let k=0;k<8;k++){
   const x=X+(j+rnd()*.95)*scale,z=Z+(k+rnd()*.95)*scale;
   if(tiles.has(id(x,z))||walls.has(id(x,z)))continue;
   const edge=dirs.some(([a,d])=>tiles.has(id(x+a,z+d))||walls.has(id(x+a,z+d)));
   const near=tiles.has(id(x-2,z-2))||tiles.has(id(x-3,z-3))||tiles.has(id(x-4,z-4));
   const ridge=.52+.22*sin(.47*x+.3*z)+.26*cos(.32*z-.22*x);
   const top=edge?-1.3:near?-.83:-.87+ridge*1.28;
   const rock=(a,h,d,w,l,c)=>b.shape(cragGeo,a,h,d,w,l,w*range(.81,1.19),c,0,rnd(),rnd()*3,rnd());
   const c=tint(stone,range(.68,1.16));
   rock(x,top-1.1,z,3.46,2.95,c);
   if(edge)continue;
   if(forest||grave&&rnd()<.22){
    const h=near?range(1.2,2.1):range(2.24,5.18)*(.86+ridge*.37);
    const pine=tint(forest?pick([0x285844,0x244a40,0x2c5443,0x3a6246]):0x31453f,range(.72,1.2));
    for(let q=0;q<3;q++){
     const r=(1-q*.21)*min(1.89,h*.53),y=top+h*(q*.242-.037);
     const crown=[x+.09*q,y+h*(.48-q*.04),z];
     const branch=m=>{const a=m*PI/6+x+.36*q,l=m%2?r*.67:r;return [x+l*sin(a),y+(m%2?.22:-.11),z+l*cos(a)]};
     for(let m=0;m<12;m++){
      b.paint(tint(pine,(.75+.2*q)*(m%2?.85:1.16)),4);
      b.tri(crown,branch(m),branch(m+1))
     }
    }
   }else{
    const w=range(1.48,2.94),h=(near?.45:1)*range(.7,1.61)*(cave?2.62:1.61);
    rock(x,top-.22,z,w,h,tint(c,range(.81,1.26)));
    if(cave&&rnd()<.076){
     for(let q=0;q<3;q++){
      const a=range(-.47,.47),l=range(.8,1.84);
      b.rod([x,top,z],[x+a,top+h*.5+l,z+.31*q],.21,q?0x38728c:0x4581a4,1,5,.08)
     }
    }
    if(!S.zone&&rnd()<.27)b.box(x,top+.31,z,1.67,.69,.91,tint(c,.94),0,range(-.3,.3),rnd()*2)
   }
  }
  const mesh=b.bake(level,false);if(mesh)mesh.layers.set(3)
 }
 seed=keep
}

