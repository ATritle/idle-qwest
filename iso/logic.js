let mode='attract',goal='',focus=null,progress=0,watch=0,detour,notice='',noticeTime=0,damage=0,phase='play',phaseTime=0,autoTime=0;
function message(s){notice=s;noticeTime=2.05}
function done(){progress=sim}
function free(x,z,r){
 let xx=Math.round(x),zz=Math.round(z),b=xx+512*zz;
 if(!tiles.has(b))return false;
 for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
 let h=b+j+k*512,obj=solid.get(h);
 if(!obj&&tiles.has(h))continue;
 let s=obj?obj.r:.5,u=max(0,abs(x-xx-j)-s),v=max(0,abs(z-zz-k)-s);
 if(u*u+v*v<r*r-.000001)return false}
 return true}
function clear(a,b,r=.09){
 let n=Math.ceil(dist(a,b)/.195);
 for(let j=1;j<n;j++)if(!free(lerp(a.x,b.x,j/n),lerp(a.z,b.z,j/n),r))return false;return true}
function allowed(a,x,z){
 if(!free(x,z,a.r))return false;
 for(let b of actors)if(b!=a&&!b.dead&&abs(b.x-x)<1.5&&abs(b.z-z)<1.5&&(b.x-x)**2+(b.z-z)**2<(a.r+b.r)**2-.00001)return false;
 return true}
function move(a,x,z){
 if(allowed(a,a.x+x,a.z+z)){a.x+=x;a.z+=z;return}
 for(let k of [1,-1,2,-2,3,-3]){
 let c=cos(k*.414),s=sin(k*.414),u=(x*c-z*s)*c,v=(z*c+x*s)*c;
 if(allowed(a,a.x+u,a.z+v)){a.x+=u;a.z+=v;return}}
}
const dirs=[[0,1],[0,-1],[1,0],[-1,0],[1,1],[-1,-1],[1,-1],[-1,1]];
function path(a,b){
 let open=[],seen=new Set(),costs=new Map(),start={x:a.x,z:a.z,g:0,f:0},best=start,D=Infinity;
 open.push(start);
 while(open.length&&seen.size<tiles.size){
 let j=0;for(let k=1;k<open.length;k++)if(open[k].f<open[j].f)j=k;
 let p=open[j];open[j]=open[open.length-1];open.pop();
 let code=id(p.x,p.z);if(seen.has(code))continue;seen.add(code);
 let d=dist(p,b);
 if(d<D){best=p;D=d}
 if(d<(b.type&&b.lid?1.16:.72)&&clear(p,b,a.r))break;
 for(let [u,v] of dirs){
 let x=Math.round(p.x)+u,z=Math.round(p.z)+v,q={x,z};
 if(seen.has(id(x,z))||!free(x,z,a.r)||!clear(p,q,a.r))continue;
 let penalty=0;
 for(let e of actors)if(!e.dead&&e!==a&&e!==b&&abs(e.x-x)<1&&abs(e.z-z)<1){penalty=2;break}
 if(a===hero)for(let t of traps)if(abs(t.x-x)<1.22&&abs(t.z-z)<1.22)penalty+=2;
 q.g=p.g+dist(p,q)+penalty;const next=id(x,z);if((costs.get(next)??Infinity)<=q.g)continue;costs.set(next,q.g);q.f=q.g+dist(q,b)*1.12;q.prev=p;open.push(q)}
 }
 let route=[];while(best.prev){route.push(best);best=best.prev}
 return route.reverse()}
function head(a,b){
 if(dist(a,b)<.03)return null;
 if(dist(a,b)<7&&clear(a,b,a.r)&&free(b.x,b.z,a.r))return angle(a,b);
 if(!a.route||a.dest!==b||sim>a.until){
 a.route=path(a,b);a.dest=b;a.until=sim+.53+rnd()*.22}
 while(a.route.length&&(dist(a,a.route[0])<.24||(a.route.length>1&&clear(a,a.route[1],a.r))))a.route.shift();
 return angle(a,a.route[0]||b)}
function nearest(a,arr,keep=()=>true){
 let d=1e4,target=null;for(let e of arr)if(!e.dead&&keep(e)&&dist(e,a)<d){target=e;d=dist(e,a)}return target}
function walking(a,dir,speed,dt){
 let x=a.x,z=a.z,rate=1-Math.exp(-dt*19);
 if(a.stun>0)speed=0;
 if(dir==null){speed=0;dir=0}
 a.dx=lerp(a.dx,sin(dir)*speed,rate);a.dz=lerp(a.dz,cos(dir)*speed,rate);
 move(a,(a.dx+a.vx)*dt,(a.dz+a.vz)*dt);a.vx*=Math.exp(-dt*10);a.vz*=Math.exp(-dt*10);
 let d=hypot(a.x-x,a.z-z);a.speed=d/dt;a.gait+=d*(a.slime?2.1:3.24);
 if(a===hero){
 a.step+=d;if(a.step>.928){a.step=0;if(!a.roll)sfx('step')}}
}
function aim(a,dir,dt,rate=16){if(dir!=null)a.face+=wrap(dir-a.face)*min(1,rate*dt)}
function ticks(a,dt){
 for(let key of ['inv','evade','stun','cool','flash','strike','roll','chain','drink','summonCD','lightningCD','wantSpirit','wantFire','wantBolt','hitTrap','flee'])if(a[key]>0)a[key]=max(0,a[key]-dt);
 if(a===hero&&a.summonCD<1e-8)a.summonCD=0}
