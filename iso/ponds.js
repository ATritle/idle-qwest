// Shore contours are shared with the resource list. Water uses vertex colours
// for the depth bands and the terrain shader for animated pixel highlights.
function buildPonds(){
 for(const pool of ponds){
  const b=new Batch(),water=new Batch(),g=group(level,pool.x,0,pool.z);
  const at=(a,r,y)=>{const p=pool.point(a,r);return [p.x-pool.x,y,p.z-pool.z]};
  for(let x=round(pool.x)-9;x<=pool.x+9;x++)for(let z=round(pool.z)-8;z<=pool.z+8;z++){
   if(pool.radius(x,z)<1.02)block(x,z,.501)
  }
  const band=[[0,pool.deep],[.52,pool.deep],[.8,tint(pool.shallows,.73)],[.955,pool.shallows],[1,tint(pool.shallows,1.38)]];
  for(let k=0;k<96;k++){
   const a=k*tau/96,v=(k+1)*tau/96;
   function vertex(t,i){
    const [r,c]=band[i];water.paint(c,13);water.pt(...at(t,r,.078))
   }
   for(let i=1;i<band.length;i++){
    vertex(a,i-1);vertex(v,i);vertex(a,i);
    if(i>1){vertex(a,i-1);vertex(v,i-1);vertex(v,i)}
   }
   const [x,,z]=at(a,1.01,0);
   if(pool.spots.some(s=>hypot(x+pool.x-s.bank.x,z+pool.z-s.bank.z)<1.05))continue;
   const size=range(.24,.68),h=range(.15,.57);
   b.gem(x,.066,z,size,h,size*1.2,tint(k%4?0x49574f:0x647075,range(.67,1.15)),0,.1,rnd(),.03);
   if(k%3===0)b.gem(x,h*.41,z,size*.84,h*.28,size,0x517236,4);
   if(k%9===1||k%13===2)for(let j=0;j<9;j++){
    let u=x+range(-.31,.31),v=z+range(-.31,.31),y=range(.28,.87);
    const tip=[u+range(-.19,.19),y,v+range(-.14,.14)];
    b.rod([u,.06,v],tip,.036,j%2?0x88a04d:0x586c32,4,4,.25);
    if(j%4===0)b.cyl(tip[0],y,tip[2],.052,.21,0xa36a35,7,5)
   }
   if(k%17===0){
    for(let j=0;j<5;j++){
     const [u,,v]=at(a+range(-.13,.13),range(.69,.94),0);
     b.cyl(u,.098+j*.002,v,range(.095,.242),.022,j%2?0x5b954c:0x3c8049,4,8);
     if(j===3){
      for(let m=0;m<5;m++)b.gem(u+.072*cos(m*1.257),.161,v+.072*sin(m*1.257),.111,.134,.104,0xf8cfe3,4);
      b.gem(u,.202,v,.088,.076,.085,0xffc673,5)
     }
    }
   }
  }
  water.bake(g,false);b.bake(g,false);
  lights.push({x:pool.x,z:pool.z,y:2.7,c:pool.shallows,p:11,r:7})
 }
}
function fishingSpot(site,root,b,material){
 const s=castsAt[site.job];
 root.rotation.y=Math.atan2(s.dx,s.dz);
 // A low plank landing runs back from the float to dry ground.
 for(let i=0;i<8;i++){
  const z=1.18+i*.325;
  b.box(0,.068,z,range(1.54,1.72),.113,.305,tint(0x825132,range(.72,1.25)),7);
  for(let k of [-1,1])b.cyl(k*.59,.131,z,.028,.02,iron,1,5)
 }
 for(let k of [-1,1])for(let z of [1.24,3.16]){
  b.cyl(k*.83,.225,z,.104,.52,0x663e27,7,7);
  b.cyl(k*.83,.39,z,.115,.072,0xb49462,0,7);
  b.cyl(k*.83,.489,z,.081,.017,0xc79e6a,0,7)
 }
 const lantern=group(root,.83,.49,1.24);
 b.cyl(.83,.52,1.24,.151,.101,iron,1,8);
 fire(lantern,0,.091,0,.53);
 populateShoal(site,root);
 const waves=group(root),ring=new Batch();
 for(let j=0;j<32;j++)if(j%7!==0){
  let a=j*tau/32;ring.box(sin(a),.002,cos(a),.199,.008,.038,j%3?0x80cad1:0x418990,5,0,a)
 }
 ring.bake(waves,false);site.ripple=waves;waves.position.y=.114;
 const float=group(root,0,.158,0),bob=new Batch();
 bob.gem(0,0,0,.135,.19,.135,0xff5926,5);bob.cyl(0,.078,0,.049,.066,0xffeecc,5);bob.bake(float,false);
 return float
}
function animatePonds(){
 if(S.zone!==9)return;
 for(const s of sites)if(s.school&&dist(cameraAt,s)<zoom*1.6){
  const phase=sim*1.1+s.index,a=phase*.68;
  swim(s,phase);
  s.bob.position.y=.163+.026*sin(phase*4);
  const r=.15+1.06*(phase*.49%1);
  s.ripple.scale.set(r,1,r)
 }
}

