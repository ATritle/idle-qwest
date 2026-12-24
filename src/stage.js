// Orthographic scene. The environment, the articulated pixel character, and
// foreground sparks share world coordinates even when the viewport changes.
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
const figure=canvas(460,214),pen=figure.getContext('2d'),fx=canvas(920,428),air=fx.getContext('2d');
const images={},world=$('view');
let renderer,scene,camera,skyTex,figTex,fxTex,material,bg,flatMode=false,stageReady=false,land=-1;
const PI=Math.PI,{sin,cos,round,abs,floor,min,max}=Math;
function loadArt(){
 return Promise.all(Object.entries(IMAGES).map(([k,src])=>new Promise(resolve=>{
  const pic=images[k]=new Image();pic.onload=resolve;pic.src=src
 }))).then(()=>{
  try{
   const T=THREE,can=canvas(920,428),gl=can.getContext('webgl2',{antialias:false,alpha:false});
   if(!gl)throw new Error('canvas');
   renderer=new T.WebGLRenderer({canvas:can,context:gl,antialias:false});renderer.setSize(920,428,false);
   scene=new T.Scene();camera=new T.OrthographicCamera(-460,460,214,-214,.1,100);camera.position.z=10;
   const pixelTex=pic=>{const m=new T.Texture(pic);m.minFilter=m.magFilter=T.NearestFilter;m.generateMipmaps=false;m.needsUpdate=true;return m};
   skyTex=[pixelTex(images.grove),pixelTex(images.lands)];
   material=new T.ShaderMaterial({uniforms:{picture:{value:skyTex[0]},time:{value:0},room:{value:0}},
   vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 q;uniform sampler2D picture;uniform float time,room;
   void main(){
    vec2 p=q;
    if(room==2. && p.x>.48 && p.y<.39 && p.y>.03){
     p.x+=.002*sin(5.*time+p.y*247.)*sin(3.*time-p.x*10.);
    }
    if(room>.5)p=(clamp(p,.006,.994)+vec2(mod(room-1.,2.),1.-floor((room-1.)*.5)))*.5;
    vec3 c=texture2D(picture,p).rgb;
    float warm=smoothstep(.13,.54,c.r-c.b);
    c*=1.+warm*(.055*sin(time*9.+floor(q.x*11.))+.04*cos(time*16.-q.y*14.));
    gl_FragColor=vec4(c,1.);
   }`});
   const plane=new T.PlaneGeometry(920,428);
   scene.add(new T.Mesh(plane,material));
   function layer(c,z){
    const t=pixelTex(c);t.colorSpace=T.SRGBColorSpace;
    const m=new T.Mesh(plane,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false}));m.position.z=z;scene.add(m);return t
   }
   figTex=layer(figure,1);fxTex=layer(fx,2);world.append(can)
  }catch{
   flatMode=true;bg=canvas(920,428);world.append(bg,figure,fx);figure.style.imageRendering='pixelated'
  }
  stageReady=true;sizeScene();drawScene(performance.now())
 })
}
function sizeScene(){
 const el=$('scene'),w=el.clientWidth,h=el.clientHeight;
 const size=max(w,h*920/428);
 world.style.width=size+'px';world.style.height=size*428/920+'px';
 world.style.left=(w-size)/2+'px';world.style.top=(h-size*428/920)/2+'px'
}
function background(n){
 if(!flatMode){material.uniforms.picture.value=skyTex[n?1:0];material.uniforms.room.value=n}
 else{
  const c=bg.getContext('2d');if(n)c.drawImage(images.lands,((n-1)%2)*919+4,floor((n-1)/2)*427+4,911,419,0,0,920,428);
  else c.drawImage(images.grove,0,0,920,428)
 }
 land=n
}
function box(c,x,y,w,h){pen.fillStyle=c;pen.fillRect(round(x),round(y),w,h)}
function oval(c,x,y,w,h){
 for(let j=-h;j<=h;j++){let r=round(w*Math.sqrt(1-j*j/(h*h)));box(c,x-r,y+j,r*2+1,1)}
}
function stroke(c,r,...a){
 for(let i=2;i<a.length;i+=2){
  let x=a[i-2],y=a[i-1],dx=a[i]-x,dy=a[i+1]-y,n=max(1,Math.ceil(max(abs(dx),abs(dy))));
  for(let k=0;k<=n;k++)box(c,x+k*dx/n-r,y+k*dy/n-r,r*2+1,r*2+1)
 }
}
function poly(c,...a){
 const v=a.filter((_,i)=>i%2);
 for(let y=Math.ceil(min(...v));y<=max(...v);y++){
  const xs=[];
  for(let i=0;i<a.length;i+=2){
   const j=(i+2)%a.length;
   if((a[i+1]<=y)!=(a[j+1]<=y))xs.push(round(a[i]+(y-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1])))
  }
  xs.sort((a,b)=>a-b);for(let i=1;i<xs.length;i+=2)box(c,xs[i-1],y,xs[i]-xs[i-1]+1,1)
 }
}
const ink='#100e18',steel='#808796',flash='#fbe6bb',brass='#c78843',blood='#8e1c21';
function plate(x,y){
 oval(ink,x,y,7,6);oval('#303343',x,y,6,5);oval(steel,x,y-1,6,4);
 oval('#505464',x,y,5,4);stroke('#a4afbb',0,x-5,y-3,x-1,y-5,x+3,y-4);
 stroke(flash,0,x+4,y-4,x+6,y-1);stroke('#252338',0,x-6,y+1,x-3,y+3,x+3,y+3,x+6,y+1);
 stroke(brass,0,x-6,y+2,x-3,y+4,x+2,y+4,x+6,y+2);box(flash,x+2,y+2,1,1);
 stroke('#9295a0',0,x-3,y-1,x-1,y-3,x+2,y-3,x+3,y-2);
 stroke('#444353',0,x-5,y,x-2,y+2,x+4,y+2);
 for(let k of [-3,0,3])box('#e7b36a',x+k,y+1,1,1);
 box('#dadbd0',x+1,y-3,2,1)
}
function hood(x,y,blink){
 const rows=[
 '......oooorrrroo.....','....oorrtttttttro....','...orrtttrrrrtttro...','..orrtrrrrbbrrrttro..',
 '.oorrrrbbbrrrtttttlo.', '.orrrrbbrrrtlllttrro.', '.orrbbbrttrooootttrro','orrbbrtrrooohhhhoollo',
 'orrbbtroooosssssssoo.', 'orbbroooobsfffooofo..','orbbroooobssfsooslo..','orbbroooohhshssfhllo.',
 'orbbroooohbbhsfhhhoo.', 'oobrboooobcchhhhcco..','orbbbboobbddcccooho..','obbbboobbbdcdcccco...',
 '.ooboooobbbddcdccco..','...oooobrrbbddddco...','.....orrrbbobbbbo....','.........ooo.........'];
 const colors={o:ink,r:'#9e1e20',b:'#481423',t:'#cf3922',l:'#ff9042',h:'#c67c4f',s:'#87422e',f:'#f7c288',c:'#c5672a',d:'#813117'};
 rows.forEach((row,j)=>{for(let k=0;k<row.length;k++)if(row[k]!=='.')box(colors[row[k]],x+k-10,y+j,1,1)});
 if(!blink){box('#ffe1a6',x+4,y+10,2,1);box('#261723',x+5,y+10,1,1)}
}
function arm(x,y,el,ey,hand,hy){
 const chain=[x,y,el,ey,hand,hy];
 stroke(ink,4,...chain);stroke('#4b3031',3,...chain);stroke('#8c5340',1,x,y-2,el,ey-2,hand,hy-2);
 stroke('#2b2530',3,el,ey,hand,hy);stroke('#686675',2,el,ey-1,hand,hy-1);
 stroke('#bbc0be',0,el,ey-3,hand,hy-3);
 for(let j=0;j<2;j++){const f=.2+.5*j,xx=el+(hand-el)*f,yy=ey+(hy-ey)*f;stroke('#292237',0,xx,yy-3,xx-1,yy+2);box(brass,xx,yy-2,1,2)}
 oval(ink,hand,hy,4,4);oval('#874a2f',hand,hy,3,3);stroke('#d19252',0,hand-2,hy-2,hand+1,hy-3,hand+2,hy-1);
 box('#43212a',hand,hy,3,1);plate(x,y)
}
function boot(x,y,foot){
 const knee=foot>x?foot+2:foot+4;
 stroke(ink,5,x,y,knee,-15);stroke('#382a36',4,x,y,knee,-15);stroke('#58414a',1,x+2,y,knee+2,-15);
 stroke(ink,4,knee,-14,foot,-5);stroke('#533432',3,knee,-14,foot,-5);
 stroke('#9c6440',0,knee+3,-12,foot+3,-5);stroke('#312331',1,knee,-12,foot,-6);
 oval('#242131',knee,-15,5,4);oval('#656677',knee+1,-15,4,3);stroke('#d6b989',0,knee+1,-18,knee+4,-16);
 box('#3b3547',knee-2,-15,4,2);box(brass,foot-3,-8,6,1);box(ink,foot-4,-5,11,6);box('#6c4334',foot-3,-5,8,4);
 box('#a97047',foot+3,-4,4,2);box(ink,foot-4,0,13,2);box('#382634',foot-3,-1,11,1)
}
let strikePos=[0,0],actorPos=[0,0];
function weapon(x,y,a,kind){
 const u=cos(a),v=sin(a),p=(d,l=0)=>[x+d*u-l*v,y+d*v+l*u],line=(c,r,d,l,m,n)=>stroke(c,r,...p(d,l),...p(m,n));
 const end=kind==='fish'?48:kind==='mine'?26:kind==='blade'||kind==='bar'?19:25;
 line(ink,2,-13,0,end,0);line('#895433',1,-12,0,end,0);line('#e6a760',0,-12,-1,end,-1);
 for(let d=-10;d<10;d+=3)line('#372027',0,d,-1,d,1);
 if(kind==='fish'){
  const z=p(end);stroke('#8f572c',0,...z,z[0]+7,z[1]+2);
  stroke('#cbd4c9',0,z[0]+7,z[1]+2,68,15);oval('#da4329',68,15,1,2);box('#ffdba3',67,13,3,1);return
 }
 function head(c,...ds){let pts=[];for(let i=0;i<ds.length;i+=2)pts.push(...p(ds[i],ds[i+1]));poly(c,...pts)}
 if(kind==='mine'){
  head(ink,19,-14,26,-8,29,0,26,9,18,15,22,6,22,-4);
  head(steel,21,-11,26,-5,27,2,25,9,20,12,24,5,24,-4);
  line(flash,0,27,0,25,7)
 }else if(kind==='wood'||kind==='board'){
  head(ink,20,-7,27,-7,27,1,33,8,30,11,18,14,13,12,19,2);
  head('#474a5b',20,-5,26,-6,26,3,31,8,26,10,16,12,20,4);
  head('#9299a3',22,3,26,2,31,8,24,10,16,12);
  head('#dce4e4',17,10,24,9,30,6,31,8,25,11,16,12);line(brass,0,21,-3,25,-3);line(flash,0,26,-5,26,1)
 }else{
  head(ink,14,-8,24,-8,24,8,14,8);head(steel,15,-7,22,-7,22,7,15,7);line(flash,0,22,-6,22,7);line('#424151',1,17,-5,17,5);line(brass,1,16,0,21,0)
 }
 strikePos=p(end,8)
}
function drawHero(id,tm,running){
 const f=id==='fish',work=['wood','mine','bar','board','blade'].includes(id)&&running;
 const [px,py]={wood:[245,168],mine:[264,176],fish:[158,170],herb:[125,170],bar:[258,181],blade:[258,181],board:[258,181],food:[241,181],rest:[225,179],pot:[245,181]}[id];
 actorPos=[px,py];
 pen.clearRect(0,0,460,214);
 const forge=['board','bar','blade'].includes(id);
 if(forge){
  if(id==='board'){
   box(ink,293,121,52,10);box('#733f2a',294,122,50,8);
   box('#b36436',294,123,50,2);box('#e9a656',296,122,45,1);
   box('#412525',301,127,35,1);box('#eab06b',294,123,4,6)
  }else{
   const heat=sin(tm*8)>0?'#ffe78b':'#ffd457';
   box('#a12b19',294,126,41,5);box('#fe7d25',295,126,39,3);box(heat,296,126,31,1)
  }
 }
 pen.save();pen.translate(px,py);
 const phase=(tm/1.65)%1;
 const cut=work?clamp((phase-.38)*7,0,1)*clamp((.93-phase)*3.6,0,1):0;
 const up=work?clamp(phase*3.7,0,1)*clamp((.53-phase)*7,0,1):0;
 const low=id==='rest'||id==='herb'||id==='food'||id==='pot';
 const lean=round(6*cut-3*up+(low?3:0)),dy=round(3*cut-2*up+sin(tm*3)*.82+(low?11+sin(tm*3)*2:0));
 oval('#09081364',0,0,27,4);oval('#0a0913ab',1,0,21,2);
 const flag=round(sin(tm*2.6)*2)-29;
 poly(ink,lean-5,-54+dy,lean+6,-48+dy,2,-12,-9,-7,-17,-10,flag,-6,flag+4,-15,-32,-12,-23,-32);
 poly('#4b1121',lean-6,-50+dy,0,-40+dy,1,-14,-8,-10,-18,-13,flag+3,-9,flag+6,-19,-29,-15,-21,-32);
 poly(blood,lean-8,-50+dy,lean-3,-48+dy,-21,-16,flag+3,-10,-19,-30,-28,-17);
 stroke('#c33927',0,lean-9,-48+dy,-22,-26,flag+3,-12);stroke('#a64228',0,-17,-16,-12,-23,-9,-32);
 stroke('#51101f',0,lean-8,-47+dy,-19,-23,flag+6,-13);
 stroke('#df5535',0,flag+2,-11,-20,-17,-18,-22);
 stroke('#692030',0,-20,-16,-15,-29,lean-7,-42+dy);
 for(let i=0;i<7;i++)box(i%2?'#621829':'#ba553a',flag+4+2*i,-11-round(2*sin(i*.63)),1,2);
 boot(3,-29+dy,12);boot(-4,-28+dy,-12);
 pen.translate(lean,dy);
 poly(ink,-11,-52,7,-51,12,-42,9,-33,13,-23,0,-20,-14,-23,-10,-33);
 poly('#433342',-10,-50,6,-48,9,-38,7,-31,10,-25,2,-22,-12,-24,-9,-35);
 for(let k=0;k<4;k++){
  stroke('#211d29',1,-7,-46+k*4,5,-43+k*4,8,-44+k*4);
  stroke(steel,0,-6,-47+k*4,5,-44+k*4,8,-45+k*4)
 }
 stroke('#361f26',2,-7,-48,7,-31);stroke('#9e5e37',1,-7,-48,7,-31);
 box(ink,-12,-32,23,6);box('#865037',-11,-31,21,3);box(brass,4,-32,6,5);box('#36222a',5,-31,4,3);
 box('#2a1620',-13,-32,9,9);box('#915733',-12,-31,7,6);box('#f0b858',-9,-29,2,2);
 stroke('#492728',0,-12,-29,-9,-27,-6,-29);
 box('#efb765',-10,-28,2,2);box('#f7d08c',5,-32,4,1);
 for(let i=0;i<5;i++){box('#704638',-3+i,-30,1,2);box('#d6a962',-3+i,-31,1,1)}
 stroke('#471427',3,-12,-51,3,-47,8,-50);stroke('#ad2925',1,-11,-53,3,-49,8,-52);
 const hx=round(14+cut*5+up*9),hy=round(-35-13*up+(low?8:0)+sin(tm*3)-(forge?15*cut:0));
 const angle=f?-.57+.07*sin(tm*3):-.95-1.11*up+(forge?.23:1.08)*cut;
 const handX=hx+round(6*cos(angle)),handY=hy+round(6*sin(angle));
 arm(6,-44,13,-35,handX,handY);
 hood(4+round(cut*2),-67+round(cut*2),(tm%3.6)<.14);
 if(!low){weapon(hx,hy,angle,id);strikePos=[px+lean+strikePos[0],py+dy+strikePos[1]]}
 arm(-6,-44,round(1+up*4+cut*2),round(-31-7*up),hx-round(5*cos(angle)),hy-round(5*sin(angle)));
 if(low){
  pen.restore();
  if(id==='herb')pen.drawImage(images.tiles,0,310,310,316,px+12,py-20,25,25);
  if(id==='pot')pen.drawImage(images.tiles,316,943,310,310,px+11,py-21,21,22);
  if(id==='food'){
   stroke(ink,1,px+9,py-21,px+63,py-31);
   stroke('#d79249',0,px+9,py-22,px+63,py-32);
   pen.drawImage(images.tiles,0,944,305,308,px+42,py-42,26,25)
  }
  if(id==='rest'){box('#c29554',px+17,py-19,9,7);box('#6d4331',px+18,py-18,7,5)}
 }else pen.restore()
}
const sparks=[[[52,148],[296,230],[506,215],[757,183],[708,287]],[[110,126],[229,144],[411,270]],[[58,124],[172,187],[329,189],[455,211],[800,163]],[[73,88],[345,66],[791,191],[692,193]],[[594,304],[356,178],[476,64]]];
function particles(tm,t,run){
 air.clearRect(0,0,920,428);
 for(const [x,y] of sparks[t.land]){
  const rr=(t.land===4||x===296?88:55)+sin(tm*8+x)*5;
  const fire=air.createRadialGradient(x,y,0,x,y,rr);
  fire.addColorStop(0,'rgba(255,168,46,'+(.16+.06*sin(tm*8+y))+')');fire.addColorStop(1,'#ff790000');
  air.fillStyle=fire;air.fillRect(x-rr,y-rr,rr*2,rr*2);
  for(let j=0;j<12;j++){
   const u=(tm*(.44+(j%3)*.17)+j*.648+x*.08)%1;
   air.fillStyle=j%2?'#ffbd53':'#ff7e2f';air.globalAlpha=1-u;
   air.fillRect(round(x+sin(x+j*56+u*4)*(9+u*15)),round(y-u*(58+j*3)),2,j%3+1)
  }
  air.globalAlpha=1
 }
 for(let j=0;j<54;j++){
  air.globalAlpha=.24+.21*sin(tm*2+j);air.fillStyle=j%4?'#ffeab9':'#bed8fc';
  air.fillRect((j*137+tm*3+sin(tm+j)*3)%920,(j*31+tm*5)%425,j%2+1,2)
 }
 air.globalAlpha=1;
 if(t.id==='fish'){
  for(let i=0;i<3;i++){
   const r=(tm*.6+i*.33)%1;air.strokeStyle='rgba(133,223,245,'+(.64-r*.63)+')';air.beginPath();air.ellipse(464,380,4+r*31,1+r*7,0,0,PI*2);air.stroke()
  }
 }
 if(run&&['wood','mine','board','bar','blade'].includes(t.id)){
  const phase=(tm/1.65)%1;
  const q=(phase-.51)*2.6;
  if(q>=0&&q<1)for(let i=0;i<14;i++){
   const dx=cos(i*7)*(20+7*i),dy=-(50+12*i)+204*q;
   air.globalAlpha=1-q*q;air.fillStyle=i%4===0?'#fff3ac':t.id==='wood'||t.id==='board'?['#d29256','#af6b3c'][i%2]:'#ff992d';
   const hit=['bar','blade','board'].includes(t.id)?[302,t.id==='board'?121:126]:strikePos;
   air.fillRect(round(2*hit[0]+q*dx),round(2*hit[1]+q*dy),3+i%4,i%2+2)
  }
 }
 air.globalAlpha=1
}
let previous=-100,tickDisplay=-500;
function drawScene(at){
 if(!stageReady||document.hidden)return;
 const t=current(),tm=S.reduced?.94:at/1000;
 if(t.land!==land)background(t.land);
 const running=S.mode==='running';
 drawHero(t.id,tm,running);particles(tm,t,running&&!S.reduced);
 if(!flatMode){material.uniforms.time.value=tm;figTex.needsUpdate=fxTex.needsUpdate=true;renderer.render(scene,camera)}
}
function frame(at){
 if(at-tickDisplay>=60){
  sync();updateTime();tickDisplay=at
 }
 if(at-previous>=(S.reduced?500:1000/30-1)){previous=at;drawScene(at)}
 requestAnimationFrame(frame)
}
function floating(t){
 if(document.hidden||S.reduced)return;
 const el=document.createElement('div');el.className='loot';el.style.left=(actorPos[0]/4.6)+'%';el.style.top='35%';
 el.innerHTML=t.out?art(goods[t.out][1])+' +1':icon('Zap')+' +10';
 $('floats').append(el);setTimeout(()=>el.remove(),1750)
}
