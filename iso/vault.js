// The Coinhouse is a single cutaway hall. The approach, desk and vault
// share a diagonal axis so the lock faces the isometric camera.
function buildCoinhouse(){
 rooms=[{x:0,z:0,i:coinhouse,style:1}];gate={open:false,z:110};
 uniforms.style.value=0;uniforms.cold.value=1.13;
 const flooring=new Batch(),trim=new Batch(),ash=0x4d4d5d,brass=0xd4963a,light=0xffda76,oak=0x713921;
 for(let x=-11;x<=11;x++)for(let z=-11;z<=11;z++){
  const wall=abs(x)===11||abs(z)===11;
  if(wall){
   walls.set(id(x,z),{x,z});
   const high=x===-11||z===-11;
   for(let h=0;h<(high?8:1);h++)flooring.stone(x,.255+h*.52,z,.999,.524,.999,tint(ash,range(.75,1.21)));
   flooring.stone(x,high?4.22:.6,z,1.04,.19,1.04,0x908581);continue
  }
  tiles.set(id(x,z),{x,z,i:coinhouse,h:0});
  flooring.stone(x,-.159,z,.998,.308,.998,tint((x+z)%2?0x706b66:0x49525d,range(.85,1.09)),.036,6);
  if(abs(x-z)%5===0)flooring.box(x,.004,z,.16,.016,.16,brass,1,0,PI/4);
  if(x+z<=-9&&abs(x-z)<=8||x+z<=-5&&abs(x-z)<=3)block(x,z,.49)
 }
 flooring.bake(level);
 const hall=group(level);hall.rotation.y=PI/4;
 trim.box(0,.021,2.75,3,.036,13.8,0x872636,3);
 for(const s of [-1,1]){
  for(const x of [1.18,1.42])trim.box(s*x,.044,2.75,.056,.015,13.8,brass,1);
  for(let j=-3;j<=9;j++)trim.box(1.3*s,.054,j,.13,.015,.13,light,1,0,PI/4);
  for(const [x,z] of [[s*4,0],[0,s*4],[s*8,s*3],[s*3,s*8]]){
   if(x+z>5)continue;
   const b=new Batch();
   for(let n=0;n<5;n++)b.stone(x,.22+n*.44,z,.94,.442,.94,ash);
   for(const h of [.16,1.87,2.19])b.box(x,h,z,1.05,.113,1.05,brass,1);
   b.cyl(x,2.38,z,.45,.43,iron,1,10,1.43);b.cyl(x,2.57,z,.66,.09,brass,1,10);
   b.bake(level);fire(level,x,2.62,z,.98);block(x,z,.54)
  }
  for(let j=0;j<2;j++){
   const g=group(level,j?-9.96:3.6*s,0,j?3.6*s:-9.96),b=new Batch();if(j)g.rotation.y=PI/2;
   b.box(0,1.52,0,3.63,3,.91,oak,7);
   for(let i=-2;i<=2;i++)for(let r=0;r<6;r++){
    b.box(i*.69,.38+r*.46,.47,.647,.41,.112,(r+i)%2?0x3f3637:0x4c4241,1);
    b.box(i*.69,.38+r*.46,.536,.22,.106,.052,brass,1);
    b.gem(i*.69,.34+r*.46,.585,.055,.07,.07,light,1);
   }
   for(const h of [.09,2.99])b.box(0,h,0,3.74,.139,1,brass,1);
   b.bake(g);for(let k=-2;k<=2;k++)block(j?-10:round(3.6*s)+k,j?round(3.6*s)+k:-10,.53);
  }
 }
 for(let i=-2;i<=8;i+=2){
  trim.box(0,.047,i,.71,.015,.71,0xc88440,1,0,PI/4);
  trim.box(0,.056,i,.52,.012,.52,0x68172a,3,0,PI/4);
  trim.box(0,.066,i,.19,.012,.19,light,1,0,PI/4)
 }
 // Brass wheel with radial locking bolts, a keyhole and a cut stone arch.
 for(let i=-5;i<=5;i++)for(let h=0;h<10;h++)trim.stone(i,.275+h*.55,-7.4,1,.55,1.3,tint(ash,range(.79,1.17)));
 const disk=(r,z,c,h=.16)=>trim.cyl(0,2.66,z,r,h,c,1,32,1,PI/2);
 disk(2.66,-6.69,0x261c28);disk(2.46,-6.55,brass);disk(2.27,-6.43,iron);
 disk(2.02,-6.31,0x172931);disk(1.45,-6.17,brass);disk(1.29,-6.03,0x422826);
 for(let j=0;j<24;j++){
  const a=tau*j/24,u=cos(a),v=sin(a);
  trim.box(u*2.68,2.66+v*2.68,-6.46,.425,.658,.78,j%3?0x89858a:0xc19658,1,0,0,a);
  trim.gem(u*2.16,2.66+v*2.16,-6.29,.148,.148,.129,light,1);
  if(j%3===0){
   trim.box(u*1.59,2.66+v*1.59,-6.08,.95,.247,.144,brass,1,0,0,a);
   trim.gem(u*1.82,2.66+v*1.82,-5.982,.148,.148,.14,0xffba48,5)
  }
 }
 disk(.92,-5.91,brass);disk(.72,-5.8,light);
 trim.cyl(0,2.81,-5.67,.28,.11,0x1c1620,1,12,1,PI/2);trim.box(0,2.42,-5.66,.234,.52,.09,0x1c1620);
 for(const k of [-1,1]){
  trim.box(4*k,3,-6.49,1.25,4.3,.09,0x8d2431,3);
  for(let s of [-1,1])trim.box(4*k+s*.54,3,-6.4,.043,4.3,.041,brass,1);
  trim.box(4*k,3.6,-6.36,.62,.62,.064,brass,1,0,0,PI/4);
  trim.box(4*k,3.6,-6.3,.35,.35,.06,0x811e25,3,0,0,PI/4);
  for(let i=0;i<3;i++)for(let j=0;j<5-i;j++)trim.box(k*(2.84+j*.488+i*.245),.16+i*.334,-5.59,.47,.315,.86,brass,1)
 }
 trim.box(0,.63,-4.05,4.72,1.22,1.12,oak,7);
 for(let i=-4;i<=4;i++)trim.box(i*.5,.61,-3.475,.433,.89,.11,0x41201b,7);
 for(const h of [.15,1.13,1.27])trim.box(0,h,-4.05,4.87,.089,1.32,brass,1);
 trim.box(0,1.37,-4.05,5.02,.16,1.43,0x824626,7);
 for(const s of [-1,1]){
  candleCluster(trim,s*2,1.46,-4.24,4);candleLight(hall,s*2,1.85,-4.24);
  for(let i=0;i<6;i++){
   const h=1+floor(rnd()*8);
   for(let j=0;j<h;j++)trim.cyl(s*(.92+.29*(i%3)),1.478+j*.048,-3.76-floor(i/3)*.34,.135,.043,j%2?brass:light,1,9)
  }
  trim.box(.298*s,1.51,-3.94,.584,.08,.71,0xf6d696,3,0,0,-s*.11);
  for(let j=0;j<5;j++)trim.box(.31*s,1.574,-4.2+j*.106,.37,.01,.024,0x733f25,7,0,0,-s*.11)
 }
 trim.bake(hall);
 lights.push({x:-3.35,z:-3.35,y:3.82,c:0xffc861,p:19,r:6},{x:0,z:0,y:4,c:0xffebad,p:10,r:8});
 for(let i of [-7,0,7]){sconce(i,-11,0);sconce(-11,i,1)}
 for(const k of [-1,1])for(let i=0;i<3;i++)boxProp(7*k,4+i,i%2);
 const desk=document.createElement('button');desk.className='node gate counter';desk.id='counter';
 desk.innerHTML=icon('Backpack')+'<span>Coinhouse · Inventory</span>';
 desk.onclick=()=>S.pack.slots.length?visitCoinhouse():openPage('bag');
 $('points').append(desk)
}
function coinhouseStep(dt){
 const t=S.trip;
 if(!t)return;
 const a=min(1,(t.elapsed+min(95,performance.now()-ui))/depositAt);
 hero.x=hero.z=3-4.55*a;hero.face=-PI*.75;
 hero.speed=a<1?2.22:0;stepGait(hero,hero.speed*dt*3.24);
 if(t.deposited&&!hero.receipt){
  hero.receipt=true;circle(hero,1,1.12,1.5);spellDust(hero,1,.44,16,0);sfx('key')
 }
}
