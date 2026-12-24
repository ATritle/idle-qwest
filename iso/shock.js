// Pixel cels for the X-ray gag. Draw silhouettes, jointed bones and rim sparks
// once at startup. A shared sprite batch handles the entire lightning chain.
function xrayAtlas(){
 const W=80,H=84,cols=3,rows=4,texels=new Uint8Array(W*H*cols*rows*4);
 const ink=[0,0x100f32,0x2c2778,0x7567ff,0x8bdfff,0xf6ffff,0x070824,0xbba8ff,0xffdb69];
 for(let row=0;row<rows;row++)for(let pose=0;pose<cols;pose++){
  const img=new Uint8Array(W*H),j=pose-1;
  function dot(x,y,k){
   x=Math.round(x+40);y=Math.round(74-y);
   if(x>=0&&x<W&&y>=0&&y<H)img[y*W+x]=k
  }
  function oval(x,y,w,h,k){
   for(let a=-h;a<=h;a++){
    const r=Math.round(w*sqrt(max(0,1-a*a/(h*h))));
    for(let i=-r;i<=r;i++)dot(x+i,y+a,k)
   }
  }
  function stroke(k,r,...p){
   for(let i=2;i<p.length;i+=2){
    const x=p[i-2],y=p[i-1],dx=p[i]-x,dy=p[i+1]-y,n=max(1,abs(dx),abs(dy));
    for(let a=0;a<=n;a++){
     const u=x+a*dx/n,v=y+a*dy/n;
     if(r)oval(u,v,r,r,k);else dot(u,v,k)
    }
   }
  }
  function limb(...p){
   stroke(2,3,...p);stroke(1,2,...p);stroke(4,1,...p);stroke(5,0,...p);
   for(let i=0;i<p.length;i+=2)oval(p[i],p[i+1],1,1,5)
  }
  function skull(x,y){
   oval(x,y,7,7,2);oval(x,y,6,6,1);oval(x,y+1,5,5,4);oval(x,y+2,5,4,5);
   for(let side of [-1,1]){
    oval(x+side*3,y,2,2,6);
    dot(x+side*3,y,pose===1?5:3);
    stroke(5,0,x+side*4,y-2,x+side*3,y-4)
   }
   dot(x,y-2,6);dot(x,y-3,6);
   for(let u=-2;u<=2;u+=2)stroke(5,0,x+u,y-3,x+u,y-4);
   stroke(4,0,x-3,y-5,x-2,y-6-abs(j),x+2,y-6-abs(j),x+3,y-5)
  }
  function ribs(x,y,n){
   stroke(4,1,x,y,x,y-3*n-2);
   for(let q=0;q<n;q++){
    let t=y-3*q;
    for(let side of [-1,1]){
     let r=side*(6-floor(q*.5));
     stroke(4,0,x,t,x+r,t-1,x+r-side,t-2);
     stroke(5,0,x,t,x+r-side,t)
    }
    dot(x,t-1,5)
   }
  }
  if(row<2){
   // Arms snap out, knees buckle, the jaw opens and the spine bows.
   const sway=2*j,lift=pose===1?3:0;
   for(let s of [-1,1]){
    const knee=6*s-sway,toe=8*s+j*3;
    limb(3*s,24+lift,knee,14+lift,toe,4+lift,toe+s*3,3+lift);
    const hx=21*s+sway,hy=50+s*j*6+lift;
    limb(6*s+sway,41+lift,15*s,36+lift-s*j*5,hx,hy);
    for(let m=-1;m<=1;m++)stroke(5,0,hx,hy,hx+3*m,hy+3-abs(m));
   }
   oval(sway,38+lift,10,11,2);oval(sway,38+lift,9,10,1);
   stroke(2,3,sway,46+lift,0,24+lift);stroke(4,1,sway,46+lift,0,24+lift);
   for(let k=0;k<4;k++)dot(0,25+lift+2*k,5);
   stroke(4,2,-4,26+lift,0,23+lift,4,26+lift);
   ribs(sway,43+lift,4);skull(sway*2,54+lift);
   if(row===1){
    let x=sway*2,y=60+lift;
    stroke(8,1,x-6,y+4,x-5,y,x+5,y,x+6,y+4);
    stroke(8,1,x-4,y,x,y+6,x+4,y)
   }
  }else if(row===2){
   const back=16+3*j;
   stroke(2,2,-13,12,-21,back,-29,9-j*3,-35,15);stroke(4,0,-13,12,-21,back,-29,9-j*3,-35,15);
   oval(-3,back,16,11,2);oval(-3,back,15,10,1);
   for(let s of [-1,1]){
    const hip=s*9;
    limb(hip,back-3,hip+s*4,8,hip+s*6+j*3,3,hip+s*6+3+j*3,3)
   }
   stroke(4,1,-15,back,-7,back+5,8,back+3,14,back);
   for(let i=-9;i<=7;i+=4)stroke(5,0,i,back+4,i-2,back+1,i-1,back-3,i+2,back-5);
   oval(10,back+6,4,4,3);oval(10,back+6,3,3,1);
   skull(15,back+1);stroke(4,1,18,back+1,24,back-3,17,back-4);
   dot(24,back-3,5);dot(21,back-5,5)
  }else{
   const y=19+j*3;
   oval(0,11,23,10,2);oval(0,11,21,9,1);
   oval(j*2,y-2,16-j*2,13+j,2);oval(j*2,y-2,15-j*2,12+j,1);
   for(let side of [-1,1])stroke(4,0,side*9,12,side*14,7,side*18,10);
   ribs(0,y-6,3);skull(j*3,y+3)
  }
  const src=img.slice();
  for(let n=W;n<src.length-W;n++)if(!src[n]&&(src[n+1]||src[n-1]||src[n+W]||src[n-W]))img[n]=pose===1?7:4;
  for(let side of [-1,1]){
   const x=(row<2?22:27)*side,y=(row<2?17:1)+3*j*side;
   const arc=[x,y,x+side*5,y+10,x+side*2,y+9,x+side*(8+j),y+22,x+side*6,y+20,x+side*8,y+26];
   stroke(3,1,...arc);stroke(5,0,...arc);
   const sx=x+side*3,sy=y+31-j*3;
   stroke(5,0,sx-2,sy,sx+2,sy);stroke(4,0,sx,sy-3,sx,sy+3)
  }
  for(let n=0;n<img.length;n++){
   let i=4*((row*H+floor(n/W))*W*cols+pose*W+n%W),v=ink[img[n]];
   if(v){texels[i]=v>>16;texels[i+1]=v>>8;texels[i+2]=v;texels[i+3]=255}
  }
 }
 const tex=new T.DataTexture(texels,W*cols,H*rows);
 tex.needsUpdate=true;return tex
}
const shocked=[];
const xray=(()=>{
 const geo=new T.InstancedBufferGeometry().copy(flat);
 const where=new T.InstancedBufferAttribute(new Float32Array(chainLimit*4),4).setUsage(T.DynamicDrawUsage);
 const style=new T.InstancedBufferAttribute(new Float32Array(chainLimit*4),4).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('where',where);geo.setAttribute('styleData',style);geo.instanceCount=0;
 const mat=new T.ShaderMaterial({uniforms:{atlas:{value:xrayAtlas()},grid},
 vertexShader:`
 uniform vec2 grid;
 attribute vec4 where,styleData;
 varying vec2 st;
 varying float pulse;
 void main(){
  vec4 a=projectionMatrix*viewMatrix*vec4(where.xyz,1.);
  float scale=where.w*grid.y*projectionMatrix[1][1]/84.;
  vec2 anchor=floor((a.xy+1.)*grid*.5+.5);
  vec2 q=(uv*vec2(80.,84.)-vec2(40.,9.))*scale;
  gl_Position=vec4(2.*(anchor+q)/grid-1.,a.z-.007,1.);
  st=(vec2(.5+(uv.x-.5)*styleData.z,1.-uv.y)+styleData.xy)/vec2(3.,4.);
  pulse=styleData.w;
 }`,
 fragmentShader:`
 uniform sampler2D atlas;
 varying vec2 st;varying float pulse;
 void main(){
  vec4 c=texture2D(atlas,st);
  if(c.a<.5)discard;
  if(pulse>.5)c.rgb=mix(c.rgb,vec3(.63,.76,1.),.35);
  gl_FragColor=c;
 }`});
 const mesh=new T.Mesh(geo,mat);
 mesh.frustumCulled=false;mesh.visible=false;mesh.layers.set(1);scene.add(mesh);
 function before(){
  let n=0;
  for(let i=shocked.length-1;i>=0;i--){
   const e=shocked[i],age=max(0,drawTime-e.zapped);
   if(age>=(e.dead?.24:.36)){shocked.splice(i,1);continue}
   const f=floor(age*24),pose=[0,1,2,1,0,2,0,1,2][f];
   if(!e.dead)e.root.visible=false;
   const p=e.g.position;
   where.setXYZW(n,p.x,p.y,p.z,e.scale);
   style.setXYZW(n,pose,e.rat?2:e.slime?3:e.boss?1:0,e.zapFlip,f===0||f===4?1:0);
   n++
  }
  if(n)style.needsUpdate=where.needsUpdate=true;
  geo.instanceCount=n;mesh.visible=n>0
 }
 function after(){
  mesh.visible=false;
  for(const e of shocked)if(!e.dead)e.root.visible=true
 }
 return {geo,mat,before,after}
})();

