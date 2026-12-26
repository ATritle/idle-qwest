// Extra cel layers on the same five directional heads as the classic rig.
// The silhouette is closed at the back so no facial features bleed through.
function trainerFace(n,turn,run,stamp,cloth,hair,skin){
 const back=turn>=3,side=turn===2,ink=0x201525;
 const locks={...hair,k:ink},s={...skin,k:0x140e21,w:0xfff8eb,r:[0xfb9371,0xc36054,0xff8154,0xdb6f46][n],
  a:[0x814029,0x722c30,0x1a6251,0xa04e12][n],b:[0xffb34d,0xfe9449,0x57ecad,0xffca56][n]};
 // Cut a sharp, layered fringe into a rounder crown. Side and rear views
 // have independent silhouettes, so the eyes never wrap onto the hair.
 for(let j=0;j<20;j++){
  const y=j+1,w=[3,5,7,8,8,9,9,9,9,9,9,9,9,8,8,8,8,7,6,4][j],l=11-w;
  run(l,y,ink,w*2+1);run(l+1,y,hair[j<10?2:1],2*w-1);
  run(l+2,y,hair[j<7?4:3],w);
  if(j<7)run(l+3,y,hair[5],3)
 }
 for(const u of [0,2,16])stamp(u,10,['..k3k..','.k3421k','k44321k','kk3421k','.k3421k','k321k..','kk21k..','..k1k..','...k...'],locks);
 if(back){
  for(let j=0;j<5;j++)stamp(2+3*j,11+(j%2),['.321.','4321.','34210','23210','1321k','.121k','.01k.','..k..'],locks);
 }else{
  const x=[11,13,16][turn];
  for(let j=0;j<15;j++){
   const y=j+7,r=[4,5,6,6,7,7,7,7,7,7,6,5,4,3,1][j];
   const u=x-r,v=x+(side?min(4,r):r);
   run(u-1,y,ink,v-u+3);run(u,y,skin[2],v-u+1);
   run(u+1,y,skin[j<4?2:3],v-u-1);
   if(j>=4&&j<11)run(u+2,y,skin[4],min(5,v-u-2))
  }
  const iris=['kkkkk','kwkwk','wkkak','wabkk','.bbk.'];
  if(side){
   stamp(15,12,iris,s);stamp(19,15,['23k.','244k','32k.'],s);
   stamp(16,18,['23kk','344.'],s);run(14,17,s.r,2)
  }else{
   stamp(x-6,12,iris,s);
   stamp(x+2,12,turn?['kkkk','kwkk','kkkw','kabw','.bk.']:['kkkkk','kwkwk','kakkw','kkbaw','.kbb.'],s);
   run(x-5,17,s.r,2);run(x+4,17,s.r,2);run(x,16,skin[2]);
   stamp(x-2,18,n===3||n===1?['kkkkk','.rrk.']:['...k.','.kk..'],s)
  }
  run(x-5,11,ink,3);if(!side)run(x+2,11,ink,3);
  stamp(x-8,8,['432134321','3421k321k','231k.21k.','21k...k..','1k.......','k........'],locks);
  stamp(x+3,8,['k1234','k1234','.k123','..k12','...k1','....k'],locks);
  const ear=side?9:turn?5:3;
  stamp(ear-1,14,['.k2k','k432','k231','.k1k'],s);
  if(n===1||n===2){run(ear,18,0xffbd43,2);run(ear,19,0xfff9ce)}
 }
 trainerHat(n,turn,run,stamp,cloth,hair);
 if(!n){
  stamp(0,8,['..k21k','kk342k','.k321k','k321k.','kk1k..','..k...'],locks)
 }else if(n===3){
  stamp(0,2,['k...kk.','kk.k54k','k5k544k','.k5432k','k54432k','kk4321k','.k321k.','k21k...','kk.....'],locks)
 }
}
function trainerHat(n,turn,run,stamp,cloth,hair){
 const back=turn>=3,side=turn===2,x=turn===0?11:turn===1?13:16;
 const gold=0xffc260,edge=0x221725,light=0xffefbb;
 const pal={...cloth,k:edge,g:gold,w:light};
 if(n===0||n===2){
  for(let y=0;y<9;y++){
   const r=[3,6,7,8,9,9,9,9,8][y],shift=n===2?Math.floor((y-7)*.36):0;
   const start=11-r+shift;
   run(start,y,cloth[0],r*2+1);
   run(start+1,y,cloth[y===8?1:2],r*2-1);
   run(start+1,y,cloth[y===8?2:3],r+1);
   if(y<6)run(start+2,y,cloth[4],min(r,4));
   if(y===1)run(start+3,y,cloth[5],4)
  }
  if(!n){
   run(10,0,gold,3);
   for(let i=0;i<6;i++)run(10-floor(i*.52),i+1,cloth[2]);
   if(back){stamp(turn===4?8:5,6,['kkkkkkk','k121g1k','kkkgkgk'],pal)}
   else{
    const w=side?6:9;
    for(let j=-w;j<=w;j++){
     const y=6+floor(abs(j)*.28);
     run(x+j,y-1,cloth[3]);run(x+j,y,cloth[4]);run(x+j,y+1,cloth[1]);run(x+j,y+2,edge)
    }
    stamp(x-2,3,['.ggg.','g101g','g1w1g','.ggg.'],pal)
   }
  }else{
   run(4,8,0x3e241e,15);run(6,9,gold,10);
   if(!back)stamp(turn?1:0,0,['.wwg..','.gwwg.','..gwg.','...wwg','...ggg','....g1','...gkg','....g.'],pal)
  }
 }else if(n===1){
  for(let j=0;j<3;j++)run(3,5+j,cloth[4-j],17);
  if(!back){
   const lens=['.kkkg.','kgwwgk','gw432g','g3210g','kg10gk','.gggg.'];
   stamp(side?12:turn?7:4,3,lens,pal);
   if(!side)stamp(turn?14:12,3,lens,pal);
   run(turn?13:10,5,gold,2)
  }
  stamp(2,6,['.32.','3432','123.','02..'],pal)
 }else{
  // Swept silver locks with a dark undercut.
  const silver={x:edge,a:0x645572,b:0xa89ba9,c:0xe4d7cd,d:0xfff5dc};
  stamp(1,0,['........xx..xx.....','....xx.xdcxxbcx....','..xxdcxcdcccbdcxx..','.xcdccdccdcbccbdcx.','xabddccbddccbccbcxx','.xabcbcdccbbccbaax.','..xaaabbbccbbaaax..','..xabccbccbbaabx...','..xabbbabbaaaax....','...xaaaxxaaaax.....'],silver)
 }
 // Sideburns and the little lock below the hat.
 if(!back){
  for(let j=0;j<5;j++){
   const u=side?10:turn?4:2;
   run(u,j+9,hair[1],3);run(u+1,j+9,hair[3],j===4?1:2)
  }
 }
}
function trainerStyle(h,l,attach){
 const n=l.trainer,cloth=0x4574ab,trim=0xeeb05e,coal=0x2b2731,boots=0x673221;
 h.body.scale.x=n===1||n===2?.9:1;
 h.scale=1.12;h.root.scale.setScalar(h.scale);
 if(n!==0)for(let j=0;j<2;j++){
  attach(h.arms[j][0],'rolledSleeve'+n+j,f=>{
   const color=n===3?0x39303d:0xffe5bd;
   f.loft([[-.287,.09,.09],[-.225,.124,.12],[-.13,.114,.113],[-.047,.091,.095]],color,24,16);
   f.ring(0,-.244,0,.113,.117,.026,n===3?trim:0xe7bd91,24)
  })
 }
 attach(h.body,'trainerCoat'+n,f=>{
  f.loft([[-.09,.198,.145],[.04,.187,.142],[.23,.167,.128],[.42,.245,.158],[.5,.247,.136],[.56,.139,.11]],n===2?0x86402a:cloth,n===2?24:13);
  f.stick([0,.49,0],[0,.68,0],.088,skin,15);
  for(const s of [-1,1]){
   f.curve([[s*.18,.517,.087],[s*.10,.41,.159],[s*.063,.26,.14],[s*.072,.035,.137]],.023,trim,24);
   f.ball(.10*s,.44,.159,.022,.021,.02,0xffecac,5)
  }
  f.loft([[.06,.074,.021,0,.141],[.33,.07,.028,0,.141],[.46,.105,.02,0,.149]],n===1?0xffe9c2:coal,24);
  f.ring(0,.042,0,.192,.15,.035,boots,24);
  f.ball(0,.048,.157,.066,.05,.024,trim,24);f.ball(0,.048,.178,.034,.023,.014,coal,24);
  if(n===3)f.loft([[.445,.218,.175],[.524,.268,.193],[.586,.172,.155]],cloth,13,16,(u,v)=>1+.062*sin(u*6+4*v));
  if(!n){
   for(const k of [-1,1]){
    f.stick([k*.08,.41,.162],[k*.187,.562,.10],.063,cloth,13,.88,5);
    f.ball(k*.128,.459,.19,.022,.022,.016,trim,24)
   }
   // The satchel strap wraps around to meet the buckle over the shoulder.
   f.curve([[-.21,.50,.116],[-.209,.543,-.032],[-.163,.48,-.143],[.036,.253,-.154],[.24,.11,-.083]],.041,boots,24);
   f.ball(-.046,.346,-.191,.046,.041,.014,trim,24);
   f.ball(-.046,.346,-.201,.019,.017,.01,coal,24)
  }
  if(n===3){
   f.ball(0,.276,-.208,.222,.302,.164,0x9f6130,24);
   f.ball(0,.21,-.311,.181,.17,.08,0x6c3d26,24);
   f.ball(0,.292,-.367,.158,.082,.055,0xc97a39,24);
   f.stick([0,.318,-.406],[0,.145,-.386],.036,boots,24);
   f.ball(0,.21,-.42,.042,.027,.015,trim,24);
   f.stick([-.32,.537,-.21],[.32,.537,-.21],.115,0xd4a269,24);
   for(let k of [-1,1]){
    f.stick([k*.13,.537,-.21],[k*.183,.537,-.21],.123,boots,24);
    f.ball(k*.32,.537,-.21,.013,.074,.075,boots,24);
    f.ball(k*.325,.537,-.21,.015,.048,.045,0xe8b476,24)
   }
   f.curve([[.098,.54,-.168],[.24,.37,-.276],[.336,.19,-.314]],.074,cloth,13)
  }
  if(n===1)for(const k of [-1,1]){
   // Leave the coat open over a cream shirt. The split panels frame the legs.
   const fall=(u,v)=>new V(k*(.105+.117*v+u*.114),.088-v*(.43+.083*u),.127-.204*u+.056*sin(PI*u)+v*.037);
   f.patch(8,6,fall,cloth,13,true,true);
   f.curve([[0,0],[0,.98],[.55,.98],[1,.98]].map(([u,v])=>fall(u,v).toArray()),.017,trim,24)
  }
  if(n===2){
   f.loft([[.287,.338,.204,0,-.055],[.447,.347,.20,0,-.036],[.59,.19,.161]],cloth,13,20,(u,v)=>1+.045*sin(9*u));
   f.ring(0,.30,-.055,.339,.21,.015,trim,24);
   f.ball(0,.45,.189,.056,.065,.034,trim,24);
   f.ball(0,.45,.219,.033,.044,.024,0x67e1ac,5)
  }
 });
 if(n===1||n===2)attach(h.body,'coatTail'+n,f=>{
  const len=n===1?.665:.54;
  const hem=(u,v)=>new V((u-.5)*(.404+.264*v),.50-len*v-(n===1?.29:.08)*v,-.14-.17*v-.049*cos(u*5-2.5)+.027*sin(21*u));
  f.patch(22,7,hem,cloth,13,true,true);
  f.curve([0,.25,.5,.75,1].map(u=>hem(u,.975).toArray()),.014,trim,24)
 });
 if(n===1||n===2)attach(h.body,'tresses'+n,f=>{
  if(n===1){
   for(let i=0;i<7;i++){
    const y=1.021-i*.086;
    f.ball(-.165-(i%2?.091:.012),y,-.211-.021*i,.144-i*.008,.157,.14,0x362335,24);
    f.ball(-.259,y+.02,-.315-.017*i,.06,.07,.065,0x58404a,24)
   }
   f.ball(-.161,.969,-.235,.159,.059,.139,cloth,13)
  }else{
   for(let j=0;j<8;j++)f.ball(-.22+.045*(j%2),.74-j*.057,.095+min(.115,j*.026),.069,.072,.068,j%2?0xd15b19:0x9e3519,24);
   f.ball(-.191,.307,.214,.047,.034,.046,trim,24)
  }
 })
}
function trainerArms(a,i,shoulder,ph,m,reach){
 const arm=a.arms[i],k=i?1:-1;
 const hand=new V(.326*k,-.083+.058*m,.097+k*.27*cos(ph)*m);
 // At rest Rook holds the strap, Mira and Briar rest a hand on a hip.
 if(a.trainerId===0&&!i)hand.lerp(new V(-.112,.361,.225),1-m);
 if((a.trainerId===1||a.trainerId===2)&&i)hand.lerp(new V(.218,.079,.175),1-m);
 if(a.trainerId===3)hand.z+=.036*(1-m);
 if(i===0)hand.lerp(new V(-.187,.618,.635),reach);
 else hand.lerp(new V(.28,.26,.24),reach);
 jointPose(arm,shoulder,hand,new V(.5*k,-1,-.18),.344,.321);
 arm[2].rotation.set(.18+reach,.103*k,0)
}

// Cache a single portrait of each outfit, rendered from the live models.
// The picker must not create simulation actors or disturb the world camera.
const teamPortraits=new Map();
function teamSprite(kind,n,coat=0,previewStage){
 const person=kind==='trainer',d=person?0:previewStage??buddyStage(n),key=kind+n+'-'+(person?coat:d);
 if(teamPortraits.has(key))return teamPortraits.get(key);
 const stage=new T.Scene(),w=person?68:296,h=person?106:264;
 const mid=person?1.19:[.64,.81,1.02,1.23][d];
 const lens=person?84:[284,233,193,145][d];
 const camera=new T.OrthographicCamera(-w/lens,w/lens,h/lens,-h/lens,.01,40);
 camera.position.set(0,mid+2.65,14);camera.lookAt(0,mid,0);camera.layers.set(1);
 let a;
 if(person){
  const look=appearance({...initialLook,trainer:n,coat},{});
  a=actor('hero',0,0,0,true);stage.add(a.g);
  Object.assign(a,{remote:true,look,face:.30,bend:0,recoil:0,guardLift:0,duration:1,combo:0,faces:new Map(),prints:new Map(),ink:drawFig(0),job:''});
  a.palette=new T.DataTexture(inkTable.image.data.slice(),inkTable.image.width,inkTable.image.height);
  a.ink.uniforms.palette.value=a.palette;
  rig(a);a.cape.geometry=a.cape.geometry.clone();a.cape.geometry.userData={shared:false};
  dressFigure(a,look,a.palette);animate(a,0);a.g.position.y=0
 }else if(d){
  const p=makeEvolution(stage,n,d);
  p.mount.rotation.y=[.52,.38,.57,.32][n];
 }else{
  const p=buddyModel(stage,n);p.phase=0;p.mount.rotation.y=-.53;buddyPose(p,1,0,0);
  p.tail.rotation.y=-.77
 }
 const target=renderer.getRenderTarget(),c=renderer.getClearColor(new T.Color()),alpha=renderer.getClearAlpha(),prev=grid.value.clone(),mode=spritePass.value;
 const rt=new T.WebGLRenderTarget(w,h),buf=new Uint8Array(w*h*4);
 try{
  grid.value.set(w,h);spritePass.value=1;renderer.setClearColor(0,0);renderer.setRenderTarget(rt);
  renderer.clear();renderer.render(stage,camera);renderer.readRenderTargetPixels(rt,0,0,w,h,buf)
 }finally{
  renderer.setRenderTarget(target);renderer.setClearColor(c,alpha);spritePass.value=mode;grid.value.copy(prev);
  rt.dispose();dispose(stage);
  if(a){
   a.ink.dispose();a.palette.dispose();
   for(const cache of [a.prints,a.faces])for(const item of cache.values())item.dispose()
  }
 }
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d'),pic=ctx.createImageData(w,h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(x+(h-y-1)*w),j=4*(x+y*w);
  if(buf[i+3])pic.data.set(buf.subarray(i,i+4),j);
  else if(buf[i+7]||buf[i-1]||buf[i+3-4*w]||buf[i+3+4*w])pic.data.set([16,12,24,255],j)
 }
 ctx.putImageData(pic,0,0);teamPortraits.set(key,canvas);return canvas
}
