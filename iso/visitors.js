// Remote rigs live outside the simulation arrays. No collision, rewards,
// RNG consumption or extra lights are attached to somebody else's avatar.
const visitors=new Map();
function removeVisitor(a){
 if(a.partner)dispose(a.partner.mount);
 if(a.buddy)dispose(a.buddy.mount);
 a.label.remove();if(a.line)dispose(a.line);dispose(a.g);a.ink.dispose();a.palette.dispose();
 for(const cache of [a.prints,a.faces])for(const item of cache.values())item.dispose();
 visitors.delete(a.uid)
}
function makeVisitor(p,style){
 const a=actor('hero',p.x,p.z,0,true);
 Object.assign(a,{remote:true,uid:p.id,style,look:p.look,face:p.face,bend:0,recoil:0,guardLift:0,duration:1,combo:0,
  faces:new Map(),prints:new Map(),ink:drawFig(0),label:document.createElement('span')});
 a.palette=new T.DataTexture(inkTable.image.data.slice(),inkTable.image.width,inkTable.image.height);
 a.ink.uniforms.palette.value=a.palette;
 rig(a);
 a.cape.geometry=a.cape.geometry.clone();a.cape.geometry.userData={shared:false};
 a.job=Object.hasOwn(jobs,p.job)?p.job:'';
 a.fighting=Object.hasOwn(raids,a.job);a.working=!!a.job&&!a.fighting;
 dressFigure(a,a.look,a.palette);syncBuddy(a,a.look,p.form||0);
 if(a.working)visitorTools(a,p);
 a.label.className='peerTag';$('view').append(a.label);
 visitors.set(p.id,a);
 return a
}
function visitorSpot(p,taken){
 // Characters at the same spawn or station should remain individually legible.
 const fits=q=>taken.every(a=>dist(a,q)>1.15);
 const site=sites[p.site];
 if(site){
  // Spread workers around the actual node. Waiters stand one ring back.
  const cast=castsAt[site.job],at=cast?.stand||site;
  const radius=p.waiting?3.25:cast?1.62:site.size+1;
  for(let j=0;j<24;j++){
   const t=PI*.75+((j*7)%24)*PI/12,q={x:at.x+radius*sin(t),z:at.z+radius*cos(t)};
   if(fits(q)&&free(q.x,q.z,.37))return q
  }
 }
 if(fits(p))return p;
 for(let j=0;j<24;j++){
  const t=(j%8)*PI/4+PI*.75,r=1.65+floor(j/8)*.78;
  const q={x:p.x+sin(t)*r,z:p.z+cos(t)*r};
  if(fits(q)&&free(q.x,q.z,.37)&&clear(p,q,.2))return q
 }
 return p
}
function paintVisitors(dt){
 if(!peers.size&&!visitors.size)return;
 const at=browse||hero,near=[...peers.values()].filter(p=>p.zone===S.zone&&dist(p,at)<zoom*1.6)
  .sort((a,b)=>dist(a,at)-dist(b,at)).slice(0,16);
 const taken=[hero],labels=[];
 for(const a of visitors.values())if(!near.some(p=>p.id===a.uid))removeVisitor(a);
 for(const p of near){
  let a=visitors.get(p.id);
  const style=JSON.stringify([p.look,p.job,p.tool,p.form]);
  if(a&&a.style!==style){removeVisitor(a);a=null}
  const fresh=!a;if(fresh)a=makeVisitor(p,style);
  const goal=visitorSpot(p,taken);taken.push(goal);
  const d=dist(a,goal),k=fresh||d>5?1:1-Math.exp(-dt*8);
  a.dx=goal.x-a.x;a.dz=goal.z-a.z;
  a.x+=a.dx*k;a.z+=a.dz*k;
  a.face+=wrap((sites[p.site]?angle(a,sites[p.site]):p.face)-a.face)*k;
  a.speed=fresh?0:min(3.25,d*6);
  a.gait+=a.speed*dt*3.5;
  const working=!!a.job&&a.job!=='rest'&&a.speed<.3;
  a.strike=working?(.999-(drawTime*.62)%1):0;
  a.waiting=p.waiting;
  animate(a,dt);paintBuddy(a,dt,sites[p.site]);paintPartner(a,dt,a.fighting?sites[p.site]:null);
  if(a.held?.userData.flex){
   if(p.seconds>a.remaining+1)a.held.userData.flex.caught=sim;
   a.remaining=p.seconds;positionRod(a,a.held,a.line,a.site.bob,p.seconds)
  }
  if(a.held?.userData.roasting)positionSkewer(a,a.held,a.site);
  const crowd=p.site!=null&&near.some(o=>o!==p&&o.site===p.site);
  const text=crowd?p.user:p.user+' · '+p.level+(p.waiting?' · #'+p.waiting:'')+(working&&Object.hasOwn(jobs,p.job)?' · '+jobs[p.job].skill:'');
  if(a.label.textContent!==text)a.label.textContent=text;
  let [x,y]=screen(a,2.44);
  const w=text.length*3.7+9;
  if(sites[p.site]){
   const site=sites[p.site],[sx,sy]=screen(site,site.height);
   if(abs(sx-x)<w+43&&abs(sy-y)<46)y=sy-58
  }
  for(let i=0;i<6&&labels.some(l=>abs(l.x-x)<l.w+w+4&&abs(l.y-y)<24);i++)y-=24;
  labels.push({x,y,w});
  a.label.hidden=x<10||x>W-10||y<12||y>H||!!voyage;
  a.label.style.transform='translate('+round(x)+'px,'+round(y)+'px) translate(-50%,-100%)'
 }
}


function visitorTools(a,p){
 const key=siteKey(a.job),job=alts[key]||key;
 const gear=instruments[p.tool]?.slot===toolCode(jobs[a.job])?instruments[p.tool]:null;
 if(job==='food'||job==='fish'){
  a.site=sites.filter(s=>siteKey(s.job)===job&&(job==='food'?s.rack:s.bob)).sort((x,y)=>dist(x,a)-dist(y,a))[0];
  if(!a.site)return;
  if(job==='food')a.held=skewer(a,a.site,jobs[a.job].catchKey);
  else{a.held=group(a.body);fishingRod(a.held,gear,a)}
 }else if(['mine','wood','bar','blade','board'].includes(job)){
  const kind=job==='mine'||job==='wood'?job:'hammer';
  a.held=group(a.arms[0][2],0,kind==='wood'?.016:.089,.053);
  a.held.userData.head=kind;
  const mesh=part(a.held,'gather:'+kind+':'+(gear?.id||'basic'),f=>handTool(f,kind,gear));
  mesh.layers.set(1);mesh.material=a.ink
 }
}
