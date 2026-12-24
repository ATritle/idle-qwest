// Use the same hand-drawn pixel faces in the task list as on the dungeon rigs.
const smallArt=document.createElement('style');
for(let n=16;n<=20;n++){
 let c=document.createElement('canvas');c.width=c.height=26;let k=c.getContext('2d');
 const pixel=(x,y,col,w=1,h=1)=>{k.fillStyle='#'+col;k.fillRect(x,y,w,h)};
 if(n===16){
  for(let x=1;x<25;x++)for(let y=1;y<25;y++){
   let d=hypot(x-13,y-13);
   if(d<11)pixel(x,y,d>10?'48222e':d>8?x+y<24?'f9dc96':'a66136':d>7?'4b2134':d>5?'903848':'4e1135')
  }
  for(let y=-7;y<=7;y++){let r=floor((7-abs(y))*.64);pixel(13-r,13+y,'ffcb6c',r*2+1);if(r)pixel(14-r,13+y,'dd5241',r*2-1)}pixel(13,10,'fffad2',1,5)
 }else if(n===19){
  for(let y=5;y<23;y++)for(let x=1;x<25;x++){
   let d=hypot((x-13)*.86,(y-17)*1.03)+sin(x*.6+y*.1)*.71;
   if(d<10.8)pixel(x,y,d>10?'172831':d>8||y>19?'1a593f':d>7||y>16?'338558':'60ae68')
  }
  for(let x of [8,15]){pixel(x,14,'112032',3,4);pixel(x+1,14,'ffdc83',1,2)}
  pixel(9,9,'b0ee90',4,1);pixel(8,10,'d9ffbd',2,2);pixel(6,12,'92d981')
 }else{
  const kind=n===17?'skull':n===18?'rat':'king',tex=portraitMap(kind,0),{width:w,height:h,data}=tex.image;
  if(n===17){c.width=c.height=18;for(let i=0;i<6;i++)pixel(4+i,14+i%2,'745249',7,1)}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=((h-1-y)*w+x)*4;
   if(data[i+3]){k.fillStyle='rgb('+data[i]+','+data[i+1]+','+data[i+2]+')';k.fillRect(floor((c.width-w)/2)+x,round((c.height-h)/2)+y,1,1)}
  }
  tex.dispose()
 }
 smallArt.textContent+='.art.a'+n+'{background-image:url('+c.toDataURL()+');background-size:100%;image-rendering:pixelated;background-position:center}'
}
document.head.append(smallArt);

