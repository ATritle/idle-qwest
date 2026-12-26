// Characters have their own pixel grid. The rig supplies pose, contact depth and shadows.
// Each material uses a four- or five-ink ramp with authored light and shadow colours.
const figureBuffer=new T.WebGLRenderTarget(4,4,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
figureBuffer.depthTexture=new T.DepthTexture(4,4);
const spritePass={value:0},grid={value:new T.Vector2(1,1)};
const swatches=[
'181526 302437 523643 805047 bd7953', // leather
'16172b 30344d 56607b 99a4b1 fcecc1', // iron
'371827 803b20 cb722c f6b843 fff3aa', // gilt
'311426 681833 ad2434 e74630 ff9452', // cloak
'0b1826 103041 185159 27807a 62b399', // hood
'352234 7b5450 b99473 e3cc96 fff1c8', // ivory
'201728 432b40 693d48 9c5949 d68a5d', // fur
'082134 114552 13715f 3fa961 96db7b', // slime
'100f20 1b182b 302b3b 403848 584451', // creases
'24304a 52749a 93b6c5 e2efe5 fff9d6', // blade
'471a29 86272b bc4c29 f7863f ffd176', // copper
'1c1726 382637 5c3843 945447 c68155', // shield
'242039 4b3a4b 745261 97616b e59486', // ears
'190e1a 3a101c 651a27 91212b bd3d33',
'361125 77162a b7282b e1432f fda752',
'612036 a54737 d17a50 ffbb78 ffdf92',
'101d47 233c77 476bbb 84acff e4f2ff',
'24396e 385ca4 648def b4d5ff f6ffff'
];
swatches.push(...Array(5).fill(swatches[1]));const inkTable=new T.DataTexture(new Uint8Array(swatches.flatMap(s=>s.split(' ').flatMap(v=>[...v.match(/../g).map(j=>parseInt(j,16)),255]))),5,swatches.length);
inkTable.needsUpdate=true;
const mantleInk=(()=>{
 const rows=Array.from({length:23},(_,y)=>Array.from({length:23},(_,x)=>{
  let d=Math.abs(x-11)+Math.abs(y-11);
  return d===10?3:x===11&&y>3&&y<19?5:y===13&&Math.abs(x-11)<5?4:d===7?1:0
 }));
 const colors=[0,0xa64920,0xb56022,0xe99542,0xffbe60,0xffeca4];
 const pixels=new Uint8Array(25*25*4);
 rows.forEach((row,y)=>[...row].forEach((id,x)=>{
  const c=colors[id];
  if(c)pixels.set([c>>16,c>>8&255,c&255,255],4*((y+1)*25+x+1))
 }));
 const tex=new T.DataTexture(pixels,25,25);
 tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true;
 return tex
})();
function drawFig(hit){
 return new T.ShaderMaterial({uniforms:{lit:uniforms.lamps,palette:{value:inkTable},emblem:{value:mantleInk},grid,mode:spritePass,hit:{value:hit}},
 vertexShader:`
 attribute vec4 pigment;
 uniform int mode;
 uniform vec2 grid;
 varying vec3 N,P; varying vec4 col;
 void main(){
 if(mode==0){gl_Position=vec4(2.,2.,2.,1.);return;}
 col=pigment;N=normalMatrix*normal;P=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 if(pigment.a==18.){
  // Lock the aim point to one sprite pixel in square-on rear views.
  // Taper back to the cloth coordinates as the shoulders turn.
  vec2 center=(projectionMatrix*modelViewMatrix*vec4(0.,-.48,-.28,1.)).xy;
  vec2 at=floor((center+1.)*grid*.5)+.5;
  vec2 offset=((gl_Position.xy+1.)*grid*.5-at)*vec2(1.,-1.);
  float align=smoothstep(.90,.985,-modelViewMatrix[2].z)
             *smoothstep(38.,41.9,grid.y*.5*projectionMatrix[1].y);
  col.xy=mix(col.xy,(vec2(127.5,96.)+offset*vec2(340.,200.)/max(42.,grid.y*.5*projectionMatrix[1].y))/255.,align);
 }
 }`,
 fragmentShader:`
 varying vec3 P,N;varying vec4 col;
 uniform float hit;uniform vec4 lit[15];uniform sampler2D palette,emblem;
 void main(){
 vec3 n=normalize(N),d=col.rgb;
 if(col.a>15.5&&n.z<0.)n=-n;
 int k=int(col.a+.5);
 if(k==24){
  float shade=dot(n,normalize(vec3(-.47,.73,.49)))+.16*max(n.z,0.);
  float value=shade<-.31?.42:shade<.08?.64:shade<.47?.87:shade<.84?1.1:1.31;
  vec3 hue=d*value+vec3(.039,.031,.08)*(1.-smoothstep(-.54,.4,shade));
  float flame=1.-smoothstep(1.,6.,distance(lit[0].xyz,P));
  hue+=vec3(.17,.065,.012)*flame*max(0.,n.y);
  gl_FragColor=vec4(mix(hue,vec3(1.,.94,.81),hit),1.);return;
 }
 if(k==5){gl_FragColor=vec4(d,1.);return;}
 int row=0;
 float bias=0.;
 if(k>=19){row=k;bias=.085;}else if(k==18){row=13;bias=.135;}
 else if(k==16||k==17){row=k;bias=k==16?.056:.24;}
 else if(k==13||k==14||k==15){row=k;bias=.135;}
 else if(k==9){row=d.g<.21?8:7; bias=d.g>.5?.19:.06;}
 else if(k==12){row=6; bias=d.r>.4?.1:-.08;}
 else if(k==11){row=1;bias=-.19;}
 else if(k==7){row=11;}
 else if(k==1){
 if(d.r>.69&&d.b>.55){row=9;bias=.26;}
 else if(d.r>d.b*1.46){row=2;bias=.08;}
 else{row=1;bias=(d.g-.42)*.8;}
 }
 else if(d.g>d.r*1.14){row=4;}
 else if(d.r>.28&&d.r>d.g*3.)row=3;
 else if(d.r>.665&&d.g>.53){row=5;bias=.18;}
 else if(d.r>.49&&d.g<.49){row=12;}
 else if(d.r<.185)row=8;
 else if(d.r>.45&&d.g<d.r*.69)row=10;
 else if(d.r>.47&&d.g>.35)row=2;
 vec3 flame=lit[0].xyz-P;
 float nearby=1.-smoothstep(1.,6.8,length(flame));
 vec3 L=normalize(mat3(viewMatrix)*flame);
 float warm=dot(n,L)*nearby;
 float facing=dot(n,vec3(-.49,.76,.432));
 float tone=.37+.38*facing+.20*warm+bias;
 int band=tone<.075?0:tone<.341?1:tone<.61?2:tone<.842?3:4;
 if(n.z<.21&&n.y<.3&&warm<.39)band=max(0,band-1);
 if(n.z<.34&&warm>.63)band=4;
 if(row==1&&facing>.86)band=4;
 if(row==7&&facing>.916)band=4;
 vec3 c=texelFetch(palette,ivec2(band,row),0).rgb;
 if(row==7&&facing>.952)c=vec3(.89,1.,.72);
 if(row==16||row==17){if(abs(n.z)<.32) c=vec3(.71,.855,1.);}
 else if(warm>.62&&band>=2&&row!=14)c=mix(c,vec3(1.,.674,.263),.26);
 if(k==18){
  vec2 cell=(d.xy*255.-vec2(127.5,96.))*vec2(42./340.,42./200.)+12.5;
  vec2 stitch=floor(cell-.5)+.5+smoothstep(.15,.85,fract(cell-.5));
  vec4 thread=texture2D(emblem,stitch/25.);
  c*=.57+.43*smoothstep(9.,15.,length(cell-12.5));
  c=c*(1.-thread.a)+thread.rgb*(.99+.036*float(band));
 }
 if(hit>.1)c=mix(vec3(.95,.71,.572),vec3(1.,1.,.94),step(.29,tone));
 gl_FragColor=vec4(c,1.);
 }`})}
const strongInk=drawFig(0),flashInk=drawFig(1);
// Copy cutout pixels into the scene with their real depth, including the outer ink line.
const transfer=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{layers:{value:figureBuffer.texture},zs:{value:figureBuffer.depthTexture},grid},
 vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 st;uniform sampler2D layers,zs;uniform vec2 grid;
 void main(){
 vec2 p=(floor(st*grid)+.5)/grid;
 vec2 dx=vec2(1./grid.x,0.),dy=vec2(0.,1./grid.y);
 float z=texture2D(zs,p).r;
 vec4 other=vec4(texture2D(zs,p-dx).r,texture2D(zs,p+dx).r,texture2D(zs,p-dy).r,texture2D(zs,p+dy).r);
 float front=min(min(other.x,other.y),min(other.z,other.w));
 if(min(z,front)>.98)discard;
 vec3 c=texture2D(layers,p).rgb;
 if(z>.98||z-front>.0035){
 c=vec3(.051,.034,.092);
 z=front+.00015;
 }else if(z-front>.002)c*=.63;
 gl_FragDepth=z;
 gl_FragColor=vec4(c,1.);}`
}));
transfer.frustumCulled=false;transfer.renderOrder=3;
scene.add(transfer);
// One depth-tested batch for all hostile health bars, on the character pixel grid.
const enemyMeters=(()=>{
 const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry(1,1));
 const rects=new T.InstancedBufferAttribute(new Float32Array(128*4),4).setUsage(T.DynamicDrawUsage);
 const fills=new T.InstancedBufferAttribute(new Float32Array(128),1).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('rect',rects);geo.setAttribute('fill',fills);geo.instanceCount=0;
 const pixelScale={value:1};
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{grid,pixelScale},
 vertexShader:`
 uniform vec2 grid;
 uniform float pixelScale;
 attribute vec4 rect;
 attribute float fill;
 varying vec2 cell;
 varying float width,health;
 void main(){
  width=rect.w;health=fill;
  cell=uv*vec2(width,4.);
  gl_Position=vec4(2.*(rect.xy+cell*pixelScale)/grid-1.,rect.z,1.);
 }`,
 fragmentShader:`
 varying vec2 cell;
 varying float width,health;
 void main(){
  vec2 p=floor(cell);
  bool inside=p.y>0.&&p.y<3.&&p.x>0.&&p.x<width-1.;
  vec3 c=vec3(.061,.032,.064);
  if(inside)c=p.x<=health?(p.y>1.?vec3(1.,.375,.265):vec3(.72,.105,.12)):vec3(.245,.105,.145);
  gl_FragColor=vec4(c,inside?.97:.9);
 }`});
 const mesh=new T.Mesh(geo,mat),v=new V();
 mesh.frustumCulled=false;mesh.layers.set(3);mesh.renderOrder=12;scene.add(mesh);
 function update(w,h){
  const unit=pixelScale.value=max(1,h/(zoom*42));
  let n=0;
  if(phase==='play')for(const e of foes){
   if(e.dead||!e.hp||!e.g.visible||n>=fills.count)continue;
   const beast=e.rat||e.slime;
   v.setFromMatrixPosition((beast?e.body:e.head).matrixWorld).project(cam);
   const width=e.boss?32:e.type==='small'?12:e.rat?15:19;
   const lift=e.boss?.5:e.rat?.71:e.slime?.82*e.body.scale.y:.355;
   const x=Math.round((v.x+1)*w*.5-width*.5*unit);
   let y=Math.round((v.y+1)*h*.5+lift*e.scale*h/zoom+3*unit);
   if(x>=w||x+width*unit<=0||y>=h||y<0)continue;
   // Stagger labels in packs, leaving individual silhouettes visible.
   for(let i=0;i<n;i++){
    if(x<rects.getX(i)+rects.getW(i)*unit+1&&x+width*unit+1>rects.getX(i)&&abs(y-rects.getY(i))<5*unit){
     y=rects.getY(i)+Math.ceil(5*unit);i=-1
    }
   }
   rects.setXYZW(n,x,y,v.z-.006,width);
   fills.setX(n++,max(1,Math.round((width-2)*e.hp/e.maxHp)))
  }
  mesh.visible=n>0;geo.instanceCount=n;
  if(n)rects.needsUpdate=fills.needsUpdate=true
 }
 return {mat,update,geo}
})();
function inkPass(){
 let hd=hero?.buddy?.d;
 if(!hd)for(const a of visitors.values())if(a.buddy?.d){hd=true;break}
 let h=min(target.height,Math.round(zoom*(hd?116:42))),w=Math.round(target.width*h/target.height);
 figureBuffer.setSize(w,h);grid.value.set(w,h);
 spritePass.value=1;cam.layers.set(1);
 xray.before();
 renderer.setRenderTarget(figureBuffer);renderer.render(scene,cam);
 xray.after();
 drawSpirits(w,h);
 enemyMeters.update(w,h);
 // Only the resolved character pixels belong in the final world pass.
 spritePass.value=0;cam.layers.set(0);
}

// Directional sprite cels. Right-facing poses are flipped for the left views.
const dyes={
 x:'100d20',a:'102232',b:'123c48',c:'20605f',d:'33867b',e:'70b397',
 g:'c68432',y:'ffcf64',w:'fff5bb',p:'ffa65a',s:'b95a37',
 r:'70202a',f:'ac3520',o:'ee5c21',t:'ff9832',z:'481d29',
 i:'323142',j:'515267',k:'92909a',l:'d2cfb8',
 h:'73453c',m:'ab7958',n:'ddbb83',u:'ffe1a6',q:'fff1ce',v:'ff4117'
};
const revenantDyes={S:'af5640',T:'d57b50',U:'f8a967',V:'ffd092',W:'ffe2a6',J:'752529',M:'15141e',N:'363341',n:'676777',R:'d62a2a',X:'160d1a',Q:'f6ffff',L:'b4c3ce',A:'0e193e',B:'243c76',C:'4f78d6',D:'9ac7ff',E:'e9f6ff',F:'99bfff',G:'ffffff'};
const magi=[
 [
  "........RRR........",
  ".....nnnNNNNN......",
  "....nNNNnNNNMM.....",
  "...nNNMMRRMMMMM....",
  "...NMMMRKRRMMMM....",
  "..nNMMMRWXRMMMMM...",
  "..MMMMMMMMMMMMMM...",
  "..MMRRRRRRRRRRMM...",
  "..RRnnnNNNNNNNRR...",
  ".RRRMMMMMMMMMMRRR..",
  "...STffTTTTffTS....",
  "..UTTxxzTTzxxTU....",
  "..STrxWxTUxWxrS....",
  "...rfsSTUVTSsfr....",
  "...rfoottUttofr....",
  "...ffotofzfotoff...",
  "...rfotfxxxftofr...",
  "...rffozofozoffr...",
  "....rfofottoffr....",
  "....rfrtofoforr....",
  ".....zrfotofrz.....",
  "......rffofrz......",
  ".......zrofr.......",
  "........zrf........",
  ".........r........."
 ],
 [
  "........RRR........",
  ".....nnnnNNNN......",
  "....nNNNnNNNNMM....",
  "...nNNNMNMMRRMMM...",
  "...NNMMMNMRKRRMM...",
  "..NNMMMMNMRWXRMM...",
  "..NMMMMMNMMMMMMM...",
  "..MMMMMMRRRRRRRR...",
  "...MMMRnnnNNNNNNR..",
  "...SSSRRRMMMMMMMRRR",
  "...SSTTTfffTTff....",
  "...SSUTrxxxzTxxz...",
  "....STTrxWxTTUWx...",
  "....SfrfssTTUUVS...",
  ".....rfoffottoTt...",
  ".....rfootofofoo...",
  ".....rfotofxxxft...",
  "......rfoffoftor...",
  "......rffotfofor...",
  ".......rfoffotr....",
  "........rffofor....",
  ".........rrfofr....",
  "..........zror.....",
  "...........fr......",
  "...........z......."
 ],
 [
  "........RRR........",
  ".....nnnnNNN.......",
  "....nNNNnNNNMM.....",
  "...nNNMMNMMMMMM....",
  "...NNMMMNMMMMRM....",
  "..NNMMMMNMMMMRRM...",
  "..NMMMMMNMMMMMMM...",
  "..MMMMMMNMMMMMRR...",
  "...MMMMMMMMMRnnnRR.",
  "...SSSSSSSSSRRRRRRR",
  "...SSTTUUTTTfff....",
  "...SSSTSTTfrxxx....",
  "....SSSSSTofxWT....",
  ".....SSSTrfofTUU...",
  "......SSSrffotTVU..",
  ".......SSrfofotf...",
  ".........rffozz....",
  ".........rfotfof...",
  "..........rffofor..",
  "..........zrfoto...",
  "...........rfoff...",
  "............zfor...",
  ".............rr....",
  "..............r...."
 ],
 [
  "........RRR........",
  ".....nnnNNNNN......",
  "....nNNNnNNNNM.....",
  "...nNNMMNMMMMMM....",
  "...NMMMMNMMMMMM....",
  "..NNMMMMNMMMMMMM...",
  "..NMMMMMNMMMMMMM...",
  "..MMMxxxNMMMMMMR...",
  "...MMSTTMMMMMMMRR..",
  "...NNRRRNMMMMMMRRR.",
  "...SSTTTTTTTTTT....",
  "...SSSTTTTTSUTS....",
  "....SSSSTTSSSTT....",
  ".....SSSSSSSfff....",
  "......SSSSSSrof....",
  "......JSSSSSrffo...",
  ".............zfr...",
  "..............r...."
 ],
 [
  "........RRR........",
  ".....nnNNNNNN......",
  "....nNNNnNNNNM.....",
  "...nNNMMNMMNNMM....",
  "...NNMMMNMMMMMM....",
  "..NNMMMMNMMMMMMM...",
  "..NMMMMMMMMMMMMM...",
  "..MMMMxxxxxxMMMM...",
  "...MMxSTTTTSxMM....",
  "...MMRRRRRRLMMM....",
  "...SSSTTTTTTSSS....",
  "...TSSSTTTTSSST....",
  "...TSSSSSSSSSST....",
  "....SSSSSSSSSS.....",
  ".....JSSSSSSJ......",
  "......JSSSSJ.......",
  ".......JJJJ........"
 ]
];
const helms=[
 [
  ".D.................D.",
  ".E.................E.",
  ".FE.......C.......EF.",
  ".GFD....ACECA....DFG.",
  "..GFDAACCDEDCCAADFG..",
  "..AGFEBCBDEDBCBEFGA..",
  "...AGFCBACDCABCFGA...",
  "....ABCBAADAABCBA....",
  "....ADCBBACABBCDA....",
  ".....CBXXAAAXXBC.....",
  ".....CDXGFXFGXDC.....",
  ".....BDFXGXGXFDB.....",
  ".....BCENNXNNECB.....",
  "......ACNNXNNCA......",
  ".......CLNLNLC.......",
  ".......ABENEBA.......",
  "........ABCBA........"
 ],
 [
  "...D...............D.",
  "...E...............E.",
  "...FE.......C.....EF.",
  "...GFD....ACECA..DFG.",
  "....GFD.ACCDEDCCDFG..",
  "....AGFECBCDEDBCFGA..",
  "....ABGFCBACDCABCA...",
  "....ADACBBAADAABCA...",
  "....ACDBCBBACABBCB...",
  ".....BCEBCXXAAAXCB...",
  ".....ACDBXGFXXFGXC...",
  "......BCBFXGFXGXFB...",
  "......ABDENNNXNNEB...",
  ".......ACBENNXNNC....",
  "........ABCELNLNL....",
  ".........ABCENEB.....",
  "..........ABCBA......"
 ],
 [
  ".....D...............",
  ".....E...............",
  ".....FE.....C........",
  ".....GFD..ACECA......",
  "......GFDCCDEDCCA....",
  ".....AAGFEBCDEDBCA...",
  ".....ABBGFCBACDCAB...",
  ".....ACDBBCBBAADAA...",
  ".....ABCDDBCBBAACCB..",
  "......BCECBBCBXXXCB..",
  "......ACDDBBCXGFFXC..",
  ".......BCBCBBCFXGFB..",
  ".......ABDCBBCENNNE..",
  "........ACDEBCBNNXN..",
  ".........ABCDECLNL...",
  "..........ABCEBENB...",
  "............ABCBA...."
 ],
 [
  "...D...............D.",
  "...E...............E.",
  "...FE.......C.....EF.",
  "...GFD....ACECA..DFG.",
  "....GFD.ACCDEDCCDFG..",
  "....AGFECBCDEDBCFGA..",
  "....ABGFCBACDCABCA...",
  "....ADACBBAADAABCA...",
  "....ACDBCBBACABBCB...",
  "....ACDBBCAABBCBA....",
  ".....ABCDDCBACBDA....",
  ".....AABCCECBACCA....",
  "......ABDCCEDBCB.....",
  ".......ACBDCEBCB.....",
  "........ABCBCEC......",
  ".........ABCBB.......",
  "..........ABB........"
 ],
 [
  ".D.................D.",
  ".E.................E.",
  ".FE.......C.......EF.",
  ".GFD....ACECA....DFG.",
  "..GFDAACCDEDCCAADFG..",
  "..AGFEBCBDEDBCBEFGA..",
  "...AGFCBACDCABCFGA...",
  "....ABCBAADAABCBA....",
  "....ADCBBACABBCDA....",
  "....ACDBBACABBDCA....",
  ".....BCDBCDCBDCB.....",
  ".....ABDCDECDCBA.....",
  ".....ABCBCDCBCBA.....",
  "......ABCBCBCBA......",
  ".......ABCCCBA.......",
  "........ABBBA........",
  ".........ABA........."
 ]
];
const skulls=[
[
'...nuuqqun...',
'..nuqqqquun..',
'.muqqqquuuun.',
'.nuuquuunuun.',
'mnnuuuunnuunn',
'mnunnunnnuunm',
'hnhxxmnnxxhnm',
'hmxxvxhxvxxmh',
'.mxxwxxxwxxm.',
'.hnmmnxnmmnh.',
'..xmunxnumx..',
'...unmnmnu...',
'...mnmnmnm...',
'....hmmm......'
],[
'....nuuqun...',
'..mnuqqquun..',
'.mnnuqquuuun.',
'.nuuquuuuuun.',
'hnuuuuunnnunm',
'hnuunmmnnnnun',
'hmnnmxxxmnmxh',
'.mnnhxvxxhxvx',
'.hmmmxwxxhxwx',
'..hhunnnmxnum',
'...hmnunnxnu.',
'....mnumumnm.',
'.....mnmnmm..',
'......hhhh...'
],[
'....nuuun....',
'..mnuqqquun..',
'.mnnuqquuuun.',
'mnuuuuunuuunm',
'mnnuuunnnnnun',
'hmnnnnnnnnuun',
'hmmnnnhmxxxhm',
'.hmmmhmmxvxx.',
'..hhhhhnxwxx.',
'....h..mnnnnm',
'....hm.hnmnuu',
'.....hmhmnmn.',
'......hmmnm..'
],[
'...nuuuun....',
'..nuqqqquun..',
'.muqqquuuuun.',
'mnuuuuunuuunm',
'mnnuuunnnnuun',
'mnnnnnnnnnmun',
'hmnnmnnnmmnhm',
'hmmnnnnnmmnhx',
'.hmmnnmmmhmx.',
'..hhmmmhh.mm.',
'....hhh...m..',
'.........hh..'
],[
'....nuuun....',
'..mnuqqquun..',
'.mnnuqqquuun.',
'.nuuuuuuuuun.',
'mnuuuunnnuuun',
'mnnnnnnnnnnnn',
'hmnmnnnnnmnmh',
'hmmnnnnnnnmmh',
'.hmmnnnnnmmh.',
'..hhmmmmmhh..',
'....hhhhh....'
]];
const helm=[
'.....ygg.....',
'...jkyyyjj...',
'..kklkygkjj..',
'.jkljjygjjji.',
'ikkjjjyggjiji',
'jjijijygiiiji',
'gyggggyygggyg',
'igyyyyggyyygi',
'ii.........ii',
'ii.........ii',
'ii.........ii'];
const crown=[
'.......y.......',
'q..y...w...y..q',
'u..y..ywy..y..u',
'nu.gy.ywy.yg.un',
'.nggyygvgyyggn.',
'.mygygvwvgygy.',
'..gyyygvgyyyg..',
'..hgggyyygggh..'];
Object.assign(dyes,{A:'251729',B:'473044',C:'72404a',D:'a76352',E:'da9066',F:'633547',G:'bd5961',H:'ff9c82',J:'fff2c2'});
const vermin=[
[
'...BB...........BB...',
'..BHHG.........GHHB..',
'.BHGGFC.......CFGGHB.',
'.BGFFBCCDDDCCCBBFFGB.',
'.ABFBBCDDEEEDDCBBFBA.',
'..ABBCDDDEEDDDDCBBA..',
'...ACDDDDDEEDDDDDC...',
'...BDDDCCDDDCCDDDB...',
'...BCDxAAACAAAxDCB...',
'...BCxvwxCCCAwvxCB...',
'...BBxrrACDDArrxBB...',
'....ABCBCDEDCBCBA....',
'..h..ABCDDEDDCBA..h..',
'...h.BCNEENEENCB.h...',
'.h..hBCDEHGGEDCBh..h.',
'...h.ABCGAAAGCBA.h...',
'..h...AABBCBBAA...h..',
'.......AJJAJJA.......',
'........Ju.uJ........',
'.........u.u.........'
],[
'..............BB.....',
'....BB.......BGHB....',
'...BDGC....CCBFFB....',
'..BDHGGBCDDDDDCCB....',
'..BGGFFBCDEEEDDCB....',
'..BGFFBCDDDEEDDDCC...',
'...BABCEDDDDDDDDCC...',
'...BBCDDECDDEDDDDD...',
'..ABCCDCDxxxCDDECCB..',
'..ABBCCBxvwxACDDExA..',
'..ABCCCBArrxBCDEEDC..',
'...ABBCCBBBCDDEEDDC..',
'.....ABBCCCDEDEECDCh.',
'......ABBCDEENEDDDChh',
'.......ABCBCCDEEHGG..',
'......h..ABBCDGGAAx..',
'...hh..hh.ABCBAxJAhh.',
'......h...AxxJJ.u..h.',
'.....h.......Ju......',
'..............u......'
],[
'.....BB..............',
'....BHGB.............',
'..BBHGGGB............',
'..BHGFFGBCCCC........',
'..BGFFFBDEEEDDD......',
'..BBFFBCDDDDDEDC.....',
'.ABBBBCDDDDDDDDDCC...',
'ABCCCDDDCxxxxCDDDDC..',
'ABCCCCCCAxvwxACDEDD..',
'ABBCCCCCBArrxBCDDECB.',
'ABBCCCBBBCBCCDEEDDCCB',
'ABBBCBBBBCCDDEEDDEDCB',
'.ABBBABBBCDEENDDEEHGG',
'..AAA..ABCCCDDEEDGAAx',
'.......A.hBBBCBCBAx..',
'......hh.h..AxxJJh.h.',
'........h......Ju..h.',
'.......h........u....',
'.....................',
'.....................'
],[
'...........BB........',
'...BBB....BGGB.......',
'..BGHGB..BDGFB.......',
'.BGGFFBCDDCBBBC......',
'.BFFFBCCDDDDDDDC.....',
'.ABBBCCDDEEDDDDDCC...',
'.ABCCDDDDDDEDDDDDCB..',
'.BCDDDCDDCDDDCxxEDDB.',
'.BCDDDDCCCDCDxvwxDDB.',
'.BBCDDCCCCCBCxrrxCCB.',
'..BCCCCCBCBBBBCBCCCB.',
'...BBBCCBBBBBBCCCCCBA',
'....BBBBBAAABBBBBAAA.',
'.....AAA.....AAAA....'
],[
'...BB..........BB....',
'..BGGB........BGGB...',
'.BFFFCBCCCCCCBCFFFB..',
'.AFFBCDDDEEEDDDBFFA..',
'..BBCCDDEEEEDDDCBB...',
'...BCDDDDEEDDDDDCB...',
'...BCCDDDDDDDDDCCB...',
'...BBCCDDDDDDDCCBB...',
'....BCCCDDCDDCCCB....',
'....BBBCCCCCCCBBB....',
'.....ABBCCCCCBBA.....',
'......AAABBBAAA......'
]];


function portraitMap(kind,pose){if(kind==='hero')return headTile(pose);
 const H=kind=='hero',B=kind=='king';
 let ghost=kind=='revenant',rat=kind=='rat',rows=(ghost?helms:rat?vermin:H?magi:skulls)[pose],width=ghost||rat?21:B?17:H?19:13,height=ghost?17:rat?20:B?19:H?29:14;
 let data=new Uint8Array(4*width*height);
 function paint(lines,x,y){const colors=ghost?{...revenantDyes,X:'080f2c',N:'6297f3',L:'edfaff'}:H?{...dyes,...revenantDyes,R:'ffb734',K:'661522',M:'461326',N:'96232a',n:'d4382f'}:dyes;
 lines.forEach((line,j)=>[...line].forEach((s,i)=>{
 if(!colors[s]||x+i>=width)return;
 const rgb=parseInt(colors[s],16);
 data.set([rgb>>16,rgb>>8&255,rgb&255,255],4*((height-1-j-y)*width+i+x))
 }))}
 paint(rows,B?2:0,B?5:0);
 if(B)paint(crown,1,0);
 if(kind=='helm')paint(helm,0,0);
 let tex=new T.DataTexture(data,width,height);tex.needsUpdate=true;return tex
}

const faceLibrary=new Map(),printedFaces=new Map();
function portraitInk(kind,index,flip,flash,peer){
 const faces=peer?.faces||faceLibrary,prints=peer?.prints||printedFaces;
 let key=kind+index,code=key+'_'+flip+'_'+flash;
 if(prints.has(code))return prints.get(code);
 if(!faces.has(key))faces.set(key,peer?headTile(index,peer.look):portraitMap(kind,index));
 let face=faces.get(key);
 let mat=new T.ShaderMaterial({uniforms:{face:{value:face},mode:spritePass,grid,
 span:{value:new T.Vector2(face.image.width,face.image.height)},flip:{value:flip?-1:1},hurt:{value:flash?1:0},magnify:{value:kind=='king'?1.64:kind==='hero'&&!(peer?.look||S.look).classic?1.37:1}},
 vertexShader:`
 uniform vec2 grid,span; uniform float magnify,flip;uniform int mode;varying vec2 st;
 void main(){
 if(mode!=1){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec4 anchor=projectionMatrix*modelViewMatrix*vec4(0.,0.,0.,1.);
 // Preserve world size on both the original and high-density pixel grids.
 float density=grid.y*projectionMatrix[1][1]*.5;
 vec2 extent=max(vec2(1.),floor(span*magnify*(density/42.)+.5));
 vec2 origin=floor((anchor.xy*grid-extent)*.5+.5);
 gl_Position=vec4((origin+uv*extent)*2./grid,anchor.z-.0037,1.);
 st=vec2(.5+(uv.x-.5)*flip,uv.y);
 }`,fragmentShader:`
 uniform sampler2D face;uniform float hurt;varying vec2 st;
 void main(){vec4 d=texture2D(face,st);if(d.a<.5)discard;
 gl_FragColor=vec4(mix(d.rgb,vec3(1.,.98,.862),hurt*.79),1.);}
 `});
 prints.set(code,mat);return mat
}
function celPose(a){
 for(let m of a.bodyMeshes){
 m.layers.set(a.ally?4+a.i:1);m.material=a.ink||(a.flash>0?flashInk:strongInk)
 }
 if(a.shape||a.slime)return;
 let kind=a.ally?'revenant':a.rat?'rat':a.type=='hero'?'hero':a.boss?'king':a.temper>.49?'helm':'skull';
 let angle=wrap(a.face+a.body.rotation.y+a.head.rotation.y-PI/4);
 let d=Math.round(abs(angle)*4/PI);
 if(a.rat&&d>=3){if(a.portrait)a.portrait.visible=false;return}
 let mat=portraitInk(kind,d,angle<0,a.flash>0,a.remote?a:null);
 if(!a.portrait){
 let m=new T.Mesh(flat,mat);
 m.layers.set(a.ally?4+a.i:1);m.frustumCulled=false;
 a.head.add(m);a.portrait=m;m.position.set(0,a.rat?.018:a.boss?.203:a.type=='hero'?.079:a.ally?.182:.145,a.rat?.074:.022)}
 if(kind==='hero')a.portrait.position.y=a.isTrainer?.221:.079;
 a.portrait.material=mat;
 a.portrait.visible=!a.roll;
 if(!a.roll)a.head.layers.set(a.ally?10:2)
}


// Resolve each warrior's facing and hidden surfaces on its own small pixel grid.
// Composite the front surface once, against the real dungeon and actor depth.
const spiritSize=224, spiritCam=new T.OrthographicCamera(-1,1,1,-1,cam.near,cam.far);
const spiritPlanes=[0,1,2,3].map(i=>{
 const size=spiritSize;
 const buffer=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 buffer.depthTexture=new T.DepthTexture(size,size);
 const mat=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{
 ink:{value:buffer.texture},zs:{value:buffer.depthTexture},rect:{value:new T.Vector4()},
 vital:{value:new T.Vector4(0,0,0,1)},depthAtFeet:{value:0},heightScale:{value:0},clock:{value:0},submerged:{value:0},dissolve:{value:0}},
 vertexShader:`uniform vec4 rect;varying vec2 st;
 void main(){st=uv;gl_Position=vec4(rect.xy+(uv-.5)*rect.zw,0.,1.);}`,
 fragmentShader:`
 varying vec2 st;
 uniform sampler2D ink,zs;
 uniform float clock,submerged,dissolve,depthAtFeet,heightScale;
 uniform vec4 vital;
 void main(){
 vec2 cell=floor(st*224.);
 // Four proportional health segments, separated by a single dark pixel.
 vec2 pip=cell-vital.xy;
 if(vital.z>0. && pip.x>=0. && pip.x<21. && pip.y>=0. && pip.y<4.){
 float slot=floor((pip.x-1.)/5.);
 bool inside=pip.y>0. && pip.y<3. && pip.x>0. && pip.x<20. && mod(pip.x-1.,5.)<4.;
 vec3 col=vec3(.032,.056,.125);
 if(inside)col=(pip.x-1.-slot*5.)*.25+slot<vital.z?(pip.y>1.?vec3(.79,.90,1.):vec3(.37,.62,.93)):vec3(.16,.21,.32);
 gl_FragDepth=vital.w;
 gl_FragColor=vec4(col,inside?.94:.84);
 return;
 }

 vec2 uv=(cell+.5)/224.;
 float z=texture2D(zs,uv).r;
 vec2 off=vec2(1./224.,0.);
 vec4 nearZ=vec4(texture2D(zs,uv+off).r,texture2D(zs,uv-off).r,texture2D(zs,uv+off.yx).r,texture2D(zs,uv-off.yx).r);
 float closest=min(min(nearZ.x,nearZ.y),min(nearZ.z,nearZ.w));
 if(min(z,closest)>.98)discard;
 bool rim=z>.98;
 if(rim)z=closest+.00014;
 float h=(cell.y+.5-72.)*heightScale+(depthAtFeet-z)*51.37;
 if(h<.014)discard;
 h+=submerged;
 float wave=sin(h*11.-clock*4.6+sin(cell.x*.28+clock*2.));
 float volume=smoothstep(-.13,1.27,h+.054*wave);
 vec3 inkColor=texture2D(ink,uv).rgb;
 float shine=smoothstep(.53,1.,inkColor.g);
 float crest=smoothstep(1.43,1.72,h);
 float alpha=.15+.415*volume+.32*shine+.033*wave+.18*crest;
 inkColor=mix(inkColor,inkColor*vec3(.62,.68,.81),crest*(1.-shine));
 if(rim){
 inkColor=mix(vec3(.27,.48,.96),vec3(.80,.94,1.),.45+.32*wave);
 alpha=(.25+.36*volume)*(.91+.09*wave);
 }else if(z-closest>.0035){
 inkColor=vec3(.09,.16,.37);
 alpha=.25+.32*volume+.14*crest;
 }else{
 float edge=max(max(nearZ.x,nearZ.y),max(nearZ.z,nearZ.w))-z;
 inkColor+=vec3(.055,.085,.134)*smoothstep(.003,.012,edge);
 inkColor+=vec3(.014,.031,.069)*(1.+wave);
 }
 gl_FragDepth=z;
 float mist=smoothstep(.61,1.23,h+.065*wave);
 inkColor=mix(vec3(.62,.78,1.),inkColor,mist);
 if(dissolve>0.){
 // Erase in small connected groups of pixels, starting at the trailing hem.
 vec2 block=floor(cell*.3333);
 float scatter=fract(52.982*fract(dot(block,vec2(.06711056,.00583715))));
 float keep=(h-.4)*.348+.162*scatter+.05*wave-1.14*dissolve;
 if(keep<=0.)discard;
 inkColor=mix(vec3(.91,.97,1.),inkColor,smoothstep(.014,.167,keep));
 alpha*=smoothstep(.0,.071,keep);
 }
 gl_FragColor=vec4(inkColor,clamp(alpha,0.,.97)*mist);

 }`
 });
 const sheet=new T.Mesh(new T.PlaneGeometry(2,2),mat);
 sheet.layers.set(3);sheet.frustumCulled=false;sheet.visible=false;scene.add(sheet);
 return {buffer,sheet,params:mat.uniforms,feet:new V()}
});
function drawSpirits(w,h){
 for(let p of spiritPlanes)p.sheet.visible=false;
 if(!spirits.length&&!departing.length)return;
 const c=spiritCam,n=spiritSize;
 c.position.copy(cam.position);c.quaternion.copy(cam.quaternion);
 const dx=(cam.right-cam.left)/w,dy=zoom/h;
 grid.value.set(n,n);
 const meters=[];
 for(let i=0;i<spirits.length+departing.length;i++){
 let s=i<spirits.length?spirits[i]:departing[i-spirits.length];
 if(!s.g.parent||!s.g.visible)continue;
 const {sheet,buffer,params,feet}=spiritPlanes[s.i];
 feet.copy(s.g.position).project(cam);
 const x=Math.round((feet.x+1)*w*.5)-n/2,y=Math.round((feet.y+1)*h*.5)-72;
 if(x>w||y>h||x+n<0||y+n<0)continue;
 c.left=cam.left+x*dx;c.right=c.left+n*dx;
 c.bottom=cam.bottom+y*dy;c.top=c.bottom+n*dy;
 c.updateProjectionMatrix();c.layers.set(4+s.i);
 renderer.setRenderTarget(buffer);renderer.render(scene,c);
 params.rect.value.set((2*x+n)/w-1,(2*y+n)/h-1,n*2/w,n*2/h);
 params.depthAtFeet.value=.5+.5*feet.z;
 params.heightScale.value=dy*Math.sqrt(1-viewDir.y*viewDir.y);
 params.clock.value=drawTime+s.i*2.73;
 params.submerged.value=s.submerged||0;
 params.dissolve.value=s.dissolve||0;
 // Use the same interpolated head and pixel grid as the portrait. The bar
 // vanishes with the combatant, before its residual smoke has dissipated.
 const meter=params.vital.value;
 meter.z=0;
 if(!s.dead&&s.hp>0&&s.age>=riseTime&&phase==='play'&&s.visual?.portrait){
 const anchor=feet.setFromMatrixPosition(s.visual.portrait.matrixWorld).project(cam);
 const cx=Math.floor((anchor.x+1)*w*.5),cy=Math.floor((anchor.y+1)*h*.5)+14;
 meter.set(cx-x-10,cy-y,4*s.hp/s.maxHp,(anchor.z+1)*.5-.003);
 let row=cy;
 while(meters.some(m=>abs(cx-m.x)<23&&abs(row-m.y)<6))row+=6;
 meter.y=row-y;meters.push({x:cx,y:row})
 }

 sheet.matrixWorld.setPosition(s.g.position);sheet.visible=true;sheet.renderOrder=s.submerged>.04?9:4
 }
 grid.value.set(w,h)
}




