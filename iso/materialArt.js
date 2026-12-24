// Material icons are painted at 16 px, then scaled with the same nearest filter as loot.
function paintMaterials(){
 const masks={
 mine:['.........oo','........ohlo','....oo.olllso','...ohloolmsso','..ollmsoomddo','..olmmdoxddoo','..omddoolooo','..oodoolllmsoo','.ohlolllmmmsso','olllommmmssddo','olmmoossdddoo','osmddoooooo','.ooooo'],
 bar:['........oooo','......oohhllo','....oohhllllso','..oohhlllllmso','.ohhlllllmmsdo','ollllllmmssd do','omlllmmssddoo','osmmossddoo','odssoddoo','.oodooo','...o'],
 wood:['.........ooo','........olllo','.....ooooommo','....owbbwooo','...owgggbwo','..owwwbwbwo','.oobwbbwooo','oggoobowgggo','ogwgooogwwgo','ogwgooogwwgo','.ooooggoooo','...ogwwgo','...ogwwgo','....oooo'],
 board:['..........oo','........oollo','......oollllmo','....oolllmmooo','..oolllmmoosso','oolllmmoossdoo','ommmoossddoolo','osoossddoollmo','oddddooolmmsoo','.ooooolmmssdoo','...ommmssddoo','...odddddoo','....ooooo'],
 fish:['.....ooo','....ommo','..oohhlooo...o','.ohhllllllooo mo','oloollmmmmmmmo','oloolmmmmmmsso','olllmmlllssoomo','.olllhhhlso..o','..oohhhoo','....ommo','.....oo'],
 claw:['.oo.......oo','olo.o...o.olo','olomo...omolo','ommo.ooo.ommmo','.oo.olo lo.oo','..ooohhhooo','...olllmmo','..oommm mo o','...olllmmo','..oommmmoo','....olmo','...olllmo','...oo.oo'],
 ray:['......oo','.....ollo','...oohhlloo','.ooohhlllmm oo','ollllllllmmmmo','.oommmmmsssoo','...oommssoo','.....oomo','.......os','........os','.........o'],
 food:['...........o','.........oo','......o..o','....oo','....o','...ooooooo','..ohhlllmmo','.olllmmmssoo','ommmssdddoo','ooooooooooooo','.odddddddddo','..oogggggoo','....ooooo'],
 herb:['.........ooo','.......oollo','....o.olllmo','...oloommso','...ommooso','...ossooo','....owo','..ooowo','.olllwo','.ommowo','..ooowo','....owoo']
 };
 let css='',i=50;
 for(const [out,{key,color}] of Object.entries(materials)){
  const c=document.createElement('canvas');c.width=c.height=16;
  const g=c.getContext('2d'),pal={o:'#100f19',w:'#915332',b:'#5d3521',g:'#f6b863',x:'#524765'};
  for(const [k,v] of Object.entries({h:1.65,l:1.22,m:1,s:.69,d:.41})){
   pal[k]='rgb('+[16,8,0].map(bit=>min(255,round((color>>bit&255)*v+(k==='h'?36:0)))).join(',')+')'
  }
  const rows=masks[['lobster','shrimp','pyreshell'].includes(out)?'claw':out==='ray'?'ray':key];
  rows.forEach((line,y)=>[...line.replaceAll(' ','')].forEach((p,x)=>{
   if(p!=='.'){g.fillStyle=pal[p];g.fillRect(1+x,floor((16-rows.length)/2)+y,1,1)}
  }));
  goods[out][1]=i;jobs[sources[out]].img=i;
  css+='.art.a'+i+++'{background-image:url('+c.toDataURL()+');background-size:100%;image-rendering:pixelated}'
 }
 itemStyle.textContent+=css
}
paintMaterials();

// Small metal and wood sprites for the rack, crafting steps and activity log.
function paintToolIcons(){
 let css='';
 for(const d of Object.values(instruments)){
  const c=document.createElement('canvas');c.width=c.height=24;
  const g=c.getContext('2d'),ink='#100f19',metal=toolTint(d);
  const shade=(v,l=0)=>'rgb('+[16,8,0].map(bit=>min(255,round((d.metal>>bit&255)*v+l))).join(',')+')';
  const light=shade(1.4,31),dark=shade(.56),gold=d.points>=6?'#f2c169':'#b48658';
  const dot=(x,y,w,h,s)=>{g.fillStyle=s;g.fillRect(x,y,w,h)};
  const stroke=(x,y)=>dot(x-1,y-1,4,4,ink);
  if(d.slot==='fish'){
   for(let j=0;j<15;j++)dot(20,5+j,1,1,'#baaa86');
   for(let i=0;i<18;i++)stroke(2+i,20-i-(i>5&&i<15?1:0));
   for(let i=0;i<18;i++)dot(2+i,20-i-(i>5&&i<15?1:0),2,2,i<6?'#9a5733':metal);
   dot(18,17,4,5,ink);dot(19,17,2,2,'#fff2c0');dot(19,19,2,2,'#df4f35');
   dot(8,15,6,5,ink);dot(9,16,4,3,gold);dot(10,17,2,1,dark);
   for(let i of [7,12,16])dot(i+1,19-i,2,2,light)
  }else{
   for(let i=0;i<=13;i++)stroke(3+i,20-i);
   for(let i=0;i<=13;i++)dot(3+i,20-i,2,2,i%5===0?gold:'#ad6a3d');
   for(let i=0;i<12;i++)dot(4+i,21-i,1,1,i%4===0?gold:'#66311b');
   if(d.slot==='mine'){
    for(let i=0;i<16;i++){
     const x=5+i,y=round(2+i*i*.055);
     dot(x-1,y-1,4,i>12?4:6,ink)
    }
    for(let i=0;i<16;i++){
     const x=5+i,y=round(2+i*i*.055);
     dot(x,y,2,i>12?2:4,dark);dot(x,y,2,i>12?1:3,metal);dot(x,y,1,1,light)
    }
    dot(12,5,4,4,gold);dot(13,6,2,2,dark)
   }else{
    const head=['..ooooo....','..ollloo...','..olmmmmo..','..olmmmmoo.','.oolmddgmoo','oolmmdggmmo','olmmmdgmmo.','olmmmmdmo..','olllmmdo...','.oolldo....','...ooo.....'];
    head.forEach((line,y)=>[...line].forEach((p,x)=>{if(p!=='.')dot(x+10,y+2,1,1,({o:ink,l:light,d:dark,m:metal,g:gold})[p])}))
   }
  }
  if(d.points>=9){dot(4,4,1,5,metal);dot(2,6,5,1,metal);dot(4,6,1,1,'#fff');if(d.points>=15)dot(8,2,2,2,light)}
  css+='.art.a'+d.img+'{background-image:url('+c.toDataURL()+');background-size:100%;image-rendering:pixelated}'
 }
 itemStyle.textContent+=css
}
paintToolIcons()

function apothecaryArt(){
 let index=165,css='';
 for(const [id,d] of Object.entries({...herbs,...brews})){
  const c=document.createElement('canvas');c.width=c.height=24;
  const g=c.getContext('2d'),ink='#0e0d1b';
  const shade=f=>'rgb('+[16,8,0].map(b=>min(255,round((d.color>>b&255)*f))).join(',')+')';
  const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(round(x),round(y),w,h)};
  const blob=(x,y,w,h,c)=>{for(let j=-h;j<=h;j++){let r=round(w*Math.sqrt(1-(j/(h+.25))**2));px(x-r,y+j,1+2*r,1,c)}};
  if(brews[id]||d.form==='spring'){
   const wide=d.strong,flask=!brews[id];
   px(8,2,8,7,ink);px(9,2,6,6,'#acccdf');px(10,1,4,3,'#da9752');px(7,4,10,2,ink);px(8,4,8,1,'#d1f3f8');
   for(let y=7;y<22;y++){
    const w=wide?min(9,3+min(y-6,23-y)):flask?5:round(7*Math.sqrt(1-((y-14)/8)**2));
    px(11-w,y,w*2+2,1,ink);px(12-w,y,w*2,1,y===7||y===21?'#697d96':'#acc5cc');
    if(y>7&&y<21)px(13-w,y,w*2-2,1,y<10?'#25314a':shade(y===10?1.41:y<16?1:.57))
   }
   px(wide?6:flask?9:7,10,2,5,'#efffff');px(12,17,2,1,shade(1.44));px(13,13,1,2,'#ffeabc');
   if(wide){px(6,7,12,2,'#965527');px(7,7,10,1,'#ffda72');px(17,1,1,5,'#ffe8a3');px(15,3,5,1,'#ffffcc')}
  }else{
   for(let i=0;i<15;i++)px(5+i*.64,20-i,2,2,'#678543');
   for(let j=0;j<6;j++){
    const side=j%2?1:-1,x=7+j*1.4,y=16-j*1.86;
    for(let i=0;i<6;i++)px(x+i*side,y-i*.7,2,i===5?1:3,d.form==='fern'?shade(j%2?.74:1.05):j%2?'#538049':'#90ae49')
   }
   for(let j=0;j<3;j++){
    const x=[7,17,13][j],y=[10,9,6][j];
    if(d.form==='cap'){px(x-1,y,3,7,'#cdba94');blob(x,y,5,3,shade(.92));px(x-4,y+2,9,1,shade(.48))}
    else if(d.form==='berry'||d.form==='spike'){blob(x,y,3,d.form==='spike'?5:3,shade(.52));blob(x,y-1,2,d.form==='spike'?4:2,shade(1.08))}
    else if(d.form==='root')for(let k=0;k<9;k++)px(9+j*3-.54*k+j*Math.sin(k*.63),12+k,k<6?4:2,2,shade(.6+j*.28));
    px(x-1,y-2,2,1,shade(1.5))
   }
  }
  jobs[id].img=goods[id][1]=index;
  css+='.art.a'+index+++'{background-image:url('+c.toDataURL()+');background-size:100%;image-rendering:pixelated}'
 }
 itemStyle.textContent+=css
}
apothecaryArt();

for(const [id,{color:hue,kind}] of Object.entries(trophies)){
 const c=document.createElement('canvas');c.width=c.height=24;
 const p=c.getContext('2d'),item=goods[id][1];
 const shapes=['2,19 6,10 19,3 14,14 8,21','2,18 5,6 14,2 21,8 19,17 12,22','4,3 11,8 21,4 18,15 10,22 6,16','2,12 9,4 16,4 22,12 16,20 7,20'];
 p.fillStyle='#'+hue;p.strokeStyle='#151325';p.lineWidth=2;
 p.beginPath();for(const q of shapes[item%4].split(' '))p.lineTo(...q.split(',').map(Number));p.closePath();p.stroke();p.fill();p.clip();
 p.fillStyle='#220e3299';p.beginPath();p.moveTo(23,0);p.lineTo(13,13);p.lineTo(0,19);p.lineTo(24,24);p.fill();
 p.fillStyle='#fff4c2';p.fillRect(8,9,5,2);p.fillRect(10,7,2,5);
 itemStyle.textContent+='.art.a'+item+'{background-image:url('+c.toDataURL()+');background-size:100%;image-rendering:pixelated}'
}
