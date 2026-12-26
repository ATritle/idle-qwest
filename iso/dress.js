// Directional pixel cels for the existing head joint. Use the same ink,
// warm edge lights and stepped shadows as the guard's skull and helm.
function headTile(turn,l=appearance()){
 const W=23,H=27,data=new Uint8Array(W*H*4);
 const ink=0x171123,glint=0xffefbe,gold=0xe6a04a;
 function ramp(slot){
  const n=parseInt(dye(l,slot).slice(1),16),r=n>>16,g=n>>8&255,b=n&255;
  return [[.28,10,5,22],[.53,8,4,17],[.78,7,3,11],[1,4,4,4],[1.14,26,17,9],[1.22,59,47,30]]
   .map(([a,x,y,z])=>min(255,round(a*r+x))<<16|min(255,round(a*g+y))<<8|min(255,round(a*b+z)))
 }
 const skin=ramp('skin'),hair=ramp('hair'),cloth=ramp('head');
 const h=l.head,hooded=h===1||h===2,helm=h===4||h===5,back=turn>=3,side=turn===2;
 function run(x,y,c,n=1){
  for(let u=max(0,x);u<min(W,x+n);u++){
   const j=4*((H-y-1)*W+u);
   data[j]=c>>16;data[j+1]=c>>8;data[j+2]=c;data[j+3]=255
  }
 }
 function stamp(x,y,rows,pal){
  rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')run(x+i,y+j,pal[row[i]])})
 }
 const base=hooded||helm?cloth:l.style?hair:skin;
 const rim=[2,4,5,6,7,7,8,8,8,8,8,8,8,7,7,6,4];
 for(let i=0;i<rim.length;i++){
  const y=4+i,r=rim[i]-(hooded||helm?0:1),x=11-r;
  run(x,y,base[0],2*r+1);
  run(x+1,y,base[i<11?2:1],2*r-2);
  if(i<13)run(x+1,y,base[i<6?3:2],r+2);
  if(i<7)run(x+1,y,base[4],i===0?3:2)
 }
 if(!back){
  const x=[11,13,16][turn];
  const cheek=side?3:5;
  for(let i=0;i<12;i++){
   const y=i+9,w=cheek-(i<2?2-i:i>8?i-8:0);
   const a=x-w-(side?1:0),b=x+w;
   run(a-1,y,ink,b-a+3);
   run(a,y,skin[i===0?1:i>9?2:3],b-a+1);
   run(a,y,skin[2],turn?2:1);
   run(b-1,y,skin[1],side?1:2);
   if(i===2||i===3)run(a+2,y,skin[4],max(1,w-1))
  }
  const palette={...skin,x:ink,m:hair[0],w:glint,c:0x61a8ac,r:l.face?0xd4765a:skin[2]};
  // Keep catchlights inside the sockets even on the ten-pixel profile.
  if(!turn)stamp(6,11,[
   '12344443321',
   '12mm343mm21',
   '0xxx131xxx0',
   '1wcx343xcw1',
   '2rr2354rr21',
   '12332123321',
   '.123mmm321.',
   '..1234432..',
   '...12332...'
  ],palette);
  else if(!side)stamp(8,11,[
   '11234444321',
   '12mmm343mm1',
   '10xxxm3mxx0',
   '12wcx343wc1',
   '12rr3354rr1',
   '12333212321',
   '.1233mmm21.',
   '..1233442..',
   '...12232...'
  ],palette);
  else stamp(13,11,[
   '1234321.',
   '12mmmm1.',
   '120xxx1.',
   '123xwc3.',
   '123rr354',
   '1233312.',
   '1233mmm.',
   '.12343..',
   '..1233..'
  ],palette);
  if(l.beard){
   const b=l.beard,tip=[0,19,18,22,23,25][b];
   if(b!==1)for(let j=-1;j<=1;j+=2){
    run(x+j*2-1,16,hair[2],3);run(x+j*3,17,hair[4])
   }
   if(b!==2)for(let y=17;y<=tip;y++){
    const span=b===3?1:round((tip-y)*4/(tip-17))+1;
    for(let u=-span;u<=span;u++){
     if(y===17&&abs(u)<2)continue;
     run(x+u,y,b===1?skin[(u+y)%2?1:2]:b===5&&y===22?gold:
      hair[abs(u)===span?0:u<0?3+(y+u)%2:1+(y+u)%2])
    }
   }
  }
  if(!hooded&&!helm&&turn){run(x-6,13,skin[2],2);run(x-6,14,skin[4]);run(x-6,15,skin[1],2)}
 }
 if(hooded){
  // Peaked hood, folded side panels and a stitched, closed back.
  const crest=11+[0,1,2,1,0][turn];
  for(let j=0;j<5;j++){
   const x=crest-j;
   run(x,3+j,cloth[2],2*j+1);run(x,3+j,cloth[4],j+1);
   run(crest+1,4+j,cloth[1],j);if(j===2)run(x+1,5,cloth[5])
  }
  const seam=11-[0,2,4,3,0][turn];
  if(back){
   for(let j=0;j<13;j++){
    const x=seam+(j<6?floor((6-j)*turn/12):0);
    run(x,6+j,cloth[1]);run(x-1,6+j,cloth[j<7?3:2]);
    if(j<8)run(6+floor(j*.37),7+j,cloth[3])
   }
   for(let i=-7;i<=7;i++){
    const y=20-floor(abs(i)*.55);
    run(11+i,y-1,cloth[0]);run(11+i,y,cloth[2]);run(11+i,y+1,cloth[1]);
    if(i<0)run(11+i,y,cloth[3])
   }
   if(turn===3){run(19,11,cloth[4]);run(19,12,cloth[4]);run(19,13,cloth[2])}
  }else{
   const center=11+[0,2,4][turn];
   for(let j=0;j<10;j++){
    const y=10+j,left=center-5-min(2,j),right=min(19,center+5+min(2,j));
    run(left-1,y,cloth[j<7?4:2]);run(left,y,cloth[0]);
    if(!side){run(right,y,cloth[0]);run(right+1,y,cloth[2])}
    if(j>2&&left>6)run(left-3,y,cloth[1])
   }
   for(let j=-5;j<=5;j++){
    const x=center+j,y=8+floor(abs(j)*.55);
    run(x,y-1,cloth[j<0?4:3]);run(x,y,cloth[0]);run(x,y+1,skin[1])
   }
   for(let j=0;j<7;j++){
    const x=crest-6+floor(j*.4);
    run(x,8-j%2,cloth[4]);run(4,11+j,cloth[j<4?3:2]);
    if(turn)run(6+floor(j*.34),11+j,cloth[j<5?2:1])
   }
   if(!side){run(18,13,cloth[2],2);run(18,16,cloth[1]);run(17,18,cloth[3])}
   run(5,18,cloth[3],2);run(5,19,gold);run(6,20,cloth[1])
  }
 }else if(l.style&&!helm){
  for(let j=0;j<6;j++){
   const x=6+2*j,y=6+abs(3-j)%2;
   run(x,y,hair[4],2);run(x-1,y+1,hair[3],2);
   run(x-1,y+2,hair[1],l.style===1?1:2);
   if(l.style===4){run(x-2,y+2,hair[3]);run(x-3,y+3,hair[2])}
   if(back)for(let z=9;z<17+j%3;z++)run(x+floor((z-9)/6),z,hair[(j+z)%5===0?3:2])
  }
  if(l.style===3)stamp(8,1,['.1232.','134432','122321','.0gg0.'],{...hair,g:gold});
  if(l.style===2||l.style===5)for(const x of side?[6]:[5,17]){
   for(let i=0;i<12;i++){run(x-1,11+i,hair[0],3);run(x,11+i,hair[i%3?3:2])}
   if(l.style===5)run(x-1,21,gold,3)
  }
 }
 if(helm){
  for(let j=-8;j<=8;j++){
   const y=10-floor(abs(j)/5);
   run(11+j,y-1,cloth[4]);run(11+j,y,cloth[1]);run(11+j,y+1,ink)
  }
  for(let k of [-1,1]){
   const x=11+k*7;
   for(let j=0;j<7;j++){run(x-1,11+j,cloth[1],3);run(x,11+j,cloth[4])}
   if(h===4)for(let j=0;j<7;j++){run(x+k*floor(j*.5),9-j,0xbacae0,2);run(x+k*floor(j*.5),8-j,glint)}
  }
  if(h===5&&!back)for(let j=-6;j<=6;j++){
   run(11+j,15,cloth[4]);for(let y=16;y<21-floor(abs(j)*.4);y++)run(11+j,y,j%2?cloth[3]:ink)
  }
 }
 if(h===3||h===6){
  for(let j=4;j<=18;j++){run(j,9,h===3?gold:cloth[3]);run(j,10,ink)}
  if(h===3)for(let j=5;j<=17;j+=3){run(j,8,gold);run(j,7,glint);run(j,6,gold)}
  run(11,9,glint)
 }
 if(!l.classic){
  data.fill(0);
  trainerFace(l.trainer,turn,run,stamp,cloth,hair,skin)
 }
 const tex=new T.DataTexture(data,W,H);tex.needsUpdate=true;return tex
}
function dress(){
 const l=appearance();
 for(const [k,v] of printedFaces)if(k.startsWith('hero')){v.dispose();printedFaces.delete(k)}
 for(const [k,v] of faceLibrary)if(k.startsWith('hero')){v.dispose();faceLibrary.delete(k)}
 dressFigure(hero,l,inkTable);hero.maxHp=maxHealth();hero.hp=S.hp;drawn=-1
}
function dressFigure(hero,l,inkTable){
 const b=l.body;
 hero.isTrainer=!l.classic;
 hero.cape.visible=!hero.isTrainer;
 hero.hem.visible=!hero.isTrainer;
 hero.tunic.visible=!hero.isTrainer;
 hero.trainerId=l.trainer;
 if(!hero.remote)syncBuddy(hero,l);
 hero.body.scale.x=b?.84:1.06;hero.hem.scale.x=b?.89:1;
 hero.cape.scale.y=l.torso===2?1:.9;hero.scale=b?1.05:1.13;hero.root.scale.setScalar(hero.scale);
 for(const [i,partName] of ['torso','pants','boots','gloves','armour'].entries()){
  let index=i===0?13:18+i;
  for(let j=0;j<5;j++){
   let hex=dye(l,partName,[.23,.50,.81,1.10,1.44][j]);
   inkTable.image.data.set([...hex.slice(1).match(/../g).map(k=>parseInt(k,16)),255],(index*5+j)*4)
  }
 }
 inkTable.needsUpdate=true;
 if(!hero.pads){
  hero.pads=hero.arms.map(([arm])=>{
   const pad=part(arm,'pauldron',f=>{
    for(let j=0;j<3;j++){
     const y=.044-j*.067,r=.127+j*.008;
     f.ball(0,y,0,r,.089,r+.018,steel,22);
     f.ring(0,y-.031,0,r*.97,r+.014,.013,j===2?oldGold:0x3b3340,j===2?1:24)
    }
    for(const k of [-1,1])f.ball(k*.073,-.051,.129,.017,.019,.018,oldGold,1)
   });
   hero.bodyMeshes.push(pad);return pad
  })
 }
 

 hero.pads.forEach((p,j)=>{p.visible=!!l.armour&&(l.armour!==5||j===0);p.scale.setScalar([1,.86,1,1.18,1.08,1.31,1.03,1][l.armour])});
 hero.options??=new Map();
 for(let p of hero.options.values())p.visible=false;
 function attach(where,tag,fn){
  if(!hero.options.has(tag)){
   const m=part(where,'attire:'+tag,fn);
   hero.bodyMeshes.push(m);hero.options.set(tag,m)
  }
  hero.options.get(tag).visible=true
 }
 // Buckled travel satchel on the hip, clear of a slung bow.
 attach(hero.body,'coinhouseSatchel',f=>{
  f.stick([-.21,.5,.143],[.206,.058,.177],.035,0x55301f,7,1,6);
  f.ball(.272,.087,.007,.145,.16,.187,0x361d19,7);
  f.ball(.292,.1,.022,.135,.142,.152,0x9b4e24,7);
  f.ball(.31,.158,.04,.149,.092,.172,0xc37835,7);
  f.stick([.441,.132,.096],[.407,.035,.076],.032,0x46251a,7);
  f.ball(.449,.107,.083,.021,.042,.045,0xffc45a,1);
  f.ball(.326,.089,.184,.033,.038,.019,0xf6b248,1)
 });
 if(hero.isTrainer)trainerStyle(hero,l,attach);
 const style=l.armour;
 if(style&&style!==5)attach(hero.body,'chest'+style,f=>{
  for(let j=0;j<(style===6?5:3);j++){
   let y=.47-j*(style===6?.067:.099);
   f.ball(0,y,.055,.256-j*.014,.088,.149,steel,22);
   for(let k of [-1,1])f.stick([k*(.2-j*.013),y,.14],[0,y-.055,.205],.014,style===3?0xffe697:gold,1)
  }
  f.ball(0,.423,.216,.057,.076,.029,0xffb953,5)
 });
 for(let j=0;j<2;j++){
  const k=j?1:-1,arm=hero.arms[j],leg=hero.legs[j];
  if(style>=3&&style!==5)attach(arm[0],'cap'+style+j,f=>{
   if(style===6)for(let q=0;q<3;q++)f.ball(.073*k,-.066-q*.068,0,.12-q*.014,.064,.17-q*.019,steel,22);
   else for(let q=-1;q<=1;q++)f.stick([.069*k,.068,q*.079],[k*(style===7?.36:.24),.24-.085*abs(q),.14*q],.065,style===3?gold:steel,style===7?22:1,.04,6)
  });
  if(l.trim.gloves)attach(arm[1],'cuffs'+j,f=>f.ball(0,-.234,0,.107,.076,.11,gold,1));
  if(l.trim.boots)attach(leg[2],'toes'+j,f=>f.ball(0,-.03,.163,.098,.079,.112,steel,1));
  if(l.trim.pants)attach(leg[0],'knees'+j,f=>f.ball(0,-.394,.071,.109,.117,.073,steel,1));
 }
 if(l.trim.torso)attach(hero.body,'sash',f=>f.stick([-.21,.49,.179],[.16,.1,.177],.047,gold,1));
 armHero(l,attach,hero)
}

