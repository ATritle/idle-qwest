// Handmade sprite cels. One source pixel has the same size as the character artwork.
const enamel={X:0x0b1120,A:0x11373f,B:0x146154,C:0x299453,D:0x6ac259,E:0xb6ea73,F:0xe8ffc2};
const garnet={X:0x160e1a,A:0x391523,B:0x612133,C:0x8a3036,D:0xb74439,E:0xde6344,F:0xff975d};
function cutout(rows,pal,ground=false){
 const w=max(...rows.map(row=>row.length)),h=rows.length,pixels=new Uint8Array(w*h*4);
 rows.forEach((line,y)=>[...line].forEach((ch,x)=>{
 const p=pal[ch];if(p===undefined)return;
 pixels.set([p>>16,(p>>8)&255,p&255,255],4*(x+w*(h-y-1)))
 }));
 const map=new T.DataTexture(pixels,w,h);map.needsUpdate=true;
 const ink=new T.ShaderMaterial({uniforms:{art:{value:map},sunPos:{value:lamps[0]},extent:{value:new T.Vector2(w/42,h/42)},floorStamp:{value:ground?1:0}},
 vertexShader:`uniform vec2 extent;uniform float floorStamp;uniform vec4 sunPos;
 varying vec2 coord;varying float warmth;
 void main(){
 mat4 frame=modelMatrix;
 #ifdef USE_INSTANCING
 frame=frame*instanceMatrix;
 #endif
 vec3 at=frame[3].xyz;
 vec2 size=extent*vec2(length(frame[0].xyz),length(frame[1].xyz));
 vec2 offset=position.xy*size;
 vec4 p=viewMatrix*vec4(at,1.);
 p.xy+=offset;
 p.z-=floorStamp*offset.y*1.43576;
 warmth=1.-smoothstep(1.1,6.,distance(at,sunPos.xyz));
 gl_Position=projectionMatrix*p;coord=uv;
 }`,fragmentShader:`uniform sampler2D art;varying vec2 coord;varying float warmth;
 void main(){vec4 k=texture2D(art,coord);if(k.a<.5)discard;
 gl_FragColor=vec4(k.rgb*mix(vec3(.67,.79,.89),vec3(1.08,1.,.87),warmth),1.);}`});
 return ink
}
const flecks=[
['...X...','..XDX..','..XEX..','.XDFDX.','XCFEDCX','XCDDCBX','XBCBBAX','.XAAAX.','..XXX..'],
['.XXX.','XDEEX','XDCCX','XCBAX','.XXX.'],
['.XX','XEX','XDX','XCX','XBX','.X.'],
['.D.','DFE','.D.'],
['...XX.','..XDX.','.XEDX.','XFDCCX','XDCBAX','.XBAX.','..XX..']
];
const spills=[
['.........B..........','..CB.....C...BB.....','...DC...CDCCCB......','....BCCDEEEDCB..CC..','..BCDEFDCCDDDCCB....','BCDCBCCCDDDCCBCDDC..','..ABBBCCCCBBBABBA...','.....AABBBA....A..B.','..B...CC.....BCB....'],
['......BB....C....','..CCC..BDC.BB....','...BDEEDCCCC...BB','..CDBCDDDEDBBCC..','BCDCBBBBCCCBBA...','..AA...ABBA...CC.','.....BC.........A'],
['...C......','..BDEDC.B.','BCDDCCBCB.','.BBBAAB..C','.....C....'],
['...BC...','B.CDEDB.','.BCBBA.B','..A.....'],
['B..CC.','..DEDB','..ABB.'],
['..CB.','.CDB.','BA..C']
];
const stains=[enamel,garnet].map(p=>({drops:flecks.map(r=>cutout(r,p)),pools:spills.map(r=>cutout(r,p,true))}));
function splash(a,n,y,remain){
 const set=stains[+a.rat],big=a.type=='slime';
 for(let j=0;j<n;j++){
 let size=remain&&j<4?j%2*4:1+floor(fxrand()*3);
 const m=new T.Mesh(flat,set.drops[size]);
 m.position.set(a.x,y,a.z);
 const angle=(j+fxrand())*tau/n,speed=(.35+fxrand()*2.15)*(big?1:.8)*(j===0?.08:1);
 const patch=j===0?(big?0:1):j<4?2+j%2:4+j%2;
 frags.push({m,kind:'splash',x:speed*sin(angle),z:speed*cos(angle),y:.64+fxrand()*3.26,
 life:remain?10+fxrand()*6:.16+fxrand()*.21,pool:set.pools[patch],landed:false,layer:j*.00065});
 }
}
function fallDrops(f,dt){
 let p=f.m.position;
 if(!f.landed){
 f.y-=dt*13.5;p.y+=dt*f.y;
 if(free(p.x+dt*f.x,p.z+dt*f.z,.025)){p.x+=dt*f.x;p.z+=dt*f.z}
 else{f.x*=-.22;f.z*=-.22}
 let h=(tiles.get(id(p.x,p.z))?.h||0)+.036+f.layer;
 if(p.y<=h){
 p.y=h;f.landed=true;f.m.material=f.pool;
 }
 }else if(f.life<1.45)f.m.scale.setScalar(max(.01,Math.ceil(f.life*3.44)/5))
}
const treasureInk={X:0x201327,a:0x76321e,b:0xc56924,c:0xfaa82a,d:0xffdf52,e:0xfffbaf,p:0x871331,r:0xe62b3c,s:0xff8362,i:0x455773,k:0x9cc2d0,w:0xe4fffb};
const coins=[
['...XXXXX...','..XdeeecX..','.XdcbbcdcX.','XedccccbdcX','XecbdccbccX','XdcbdecbcbX','XdcbdccbcbX','XccbccccbbX','.XbcbbccbX.','..XbccbaX..','...XXXXX...'],
['..XXXX..','.XdedcX.','.XebccaX','XedcbdcX','XdcdbccX','XccdbccX','XcccbcbX','XcbdbcbX','.XbbcbX.','.XccbX..','..XXX...'],
['.XX.','XedX','XedX','Xdba','Xcba','Xdba','Xcba','Xdba','Xcba','XcbX','.XX.']
].map(r=>cutout(r,treasureInk));
const vialInk=cutout(['....XXXX....','...XcdcbaX..','...XbbbbX...','...XwkkiX...','....XkiX....','...XwkkkX...','..XwikikiX..','.XwksrsrriX.','XwkwsrrrrpiX','XwwrrrrrrpiX','XksrrrrrppiX','XiprrrppppiX','.XippppppiX.','..XiiiiiiX..','...XXXXXX...'],treasureInk);


