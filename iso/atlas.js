// Floor plan and travel menu. Positions are in the 600 by 360 map grid.
const layout=[[-18,-18,1],[-36,-18,3],[-36,0,2],[0,-18,4],[0,0,1],[0,-36,3],[-18,-36,2],[-36,-36,4],[-18,0,1]];
layout.push([-54,0,1],[-54,-18,2],[-54,-36,3],[-54,-54,4],[-36,-54,1],[-18,-54,3],[0,-54,4]);
const cryptIndex=i=>i<9?i:i+3;
const plan=layout.map(([x,z],i)=>[300+(x-z)*4.4,177+(x+z+54)*2.54,[17,2,3,9,11,18,19,20,1,11,3,17,8,17,13,20][i]]);
const passages=[];
layout.forEach(([x,z],i)=>layout.forEach(([a,b],j)=>{if(j>i&&Math.hypot(x-a,z-b)===18)passages.push([i,j])}));
for(const p of layout){p[0]=p[0]/18*26;p[1]=p[1]/18*26}
let region=0;
function floorPlan(){
 const map=document.createElement('canvas');map.width=300;map.height=180;
 const p=map.getContext('2d');
 let seed=725;
 function rand(){seed=Math.imul(seed,1664525)+1013904223|0;return (seed>>>0)/4294967296}
 function rect(x,y,w,h,c){p.fillStyle=c;p.fillRect(x,y,w,h)}
 for(let i=0;i<1900;i++){
  let x=floor(rand()*300),y=floor(rand()*180);
  rect(x,y,2+floor(rand()*4),1,rand()<.55?'#241f25':'#14151b');
  if(i%6===0)rect(x,y-2,2,2,'#2a272b')
 }
 for(const [a,b] of passages){
  const [x,y]=plan[a].map(n=>floor(n/2)),[u,v]=plan[b].map(n=>floor(n/2));
  const path=new Path2D();path.moveTo(x,y);path.lineTo(u,v);
  for(let [w,c] of [[12,'#0c0c11'],[10,'#524639'],[8,'#251f20'],[1,'#a37b49']]){
   p.strokeStyle=c;p.lineWidth=w;p.lineJoin='miter';p.setLineDash(w===1?[2,3]:[]);p.stroke(path)
  }
 }
 for(const [a,b] of plan){
  let x=floor(a/2),y=floor(b/2);
  for(let d of [17,16,14,13,11]){
   rect(x-d,y-d,2*d,2*d,({17:'#08090d',16:'#675340',14:'#1d1920',13:'#413839',11:'#262127'})[d])
  }
  for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)rect(x+i*4-2,y+j*4-2,3,3,rand()<.5?'#372d2c':'#423636');
  for(let i of [-1,1])for(let j of [-1,1]){
   rect(x+i*14-3,y+j*14-3,6,6,'#141219');
   rect(x+i*14-2,y+j*14-2,4,4,'#876944');
   rect(x+i*14-1,y+j*14-1,2,2,'#594431');
  }
 }
 return map.toDataURL()
}
const chart=floorPlan();
const travelLabel=i=>icon('Compass')+'Travel  ·  '+lands[i]+icon('ChevronDown');
let mapRanks={};
panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-station]');
 if(!b)return;
 const key=b.dataset.station;
 mapRanks[key]=!mapRanks[key];drawPanel()
});
function mapPanel(){
 const z=realmOf(region);
 const chooser='<div class="destinations">'+realms.map((i,j)=>'<button class="'+(i===z?'selected':'')+'" data-region="'+i+'">'+art([17,1,7,28,15][j])+'<span>'+['Crypt','Gloamwood','Caverns','Graveyard','Coinhouse'][j]+'</span></button>').join('')+'</div>';
 const planView=plan.map(([x,y,img],n)=>{const i=cryptIndex(n);return '<button style="left:'+x/6+'%;top:'+y/3.6+'%" data-region="'+i+'" class="pin '+(region===i?'chosen ':'')+(world.region()===i?'here':'')+'" aria-pressed="'+(i===region)+'">'+art(img)+'<small>'+lands[i]+'</small></button>'}).join('');
 const away=S.zone!==z;
 if(z===coinhouse)return chooser+'<div class="row way"><h3>Coinhouse</h3>'+action(away?'Travel & deposit':'View inventory',away?'bank':'vault')+'</div><p class="planHelp">Deposit your bag here. If you are working, you will return to your task automatically.</p>'+packGrid();
 const tasks=[...new Set(regionJobs(region).map(id=>siteKey(id)))].map(key=>{
  const ranks=raids[key]?huntLevels.filter(k=>siteKey(k)===key):key==='rest'?[]:workChoices(key).filter(k=>queueLocation(k,region)===region);
  const row=id=>{
   const t=jobs[id],r=raids[id],active=world.atSite(id,region);
   const name=r?planName(id):id==='rest'?t.skill:gradeName(id);
   const more=r?'<span class="'+(levelGap(id)>0?'red':'green')+'">'+foeStats[id].hp+' HP · '+threat(id)+' · '+duelOdds(id)+'</span>':fieldLocked(t);
   return entry(t.img,name,stats(t)+(castsAt[id]?'<span>'+castsAt[id].pond.name+'</span>':key==='food'?'<span class="green">'+foodLabel(t.out)+'</span>':'')+more,action(active?'Active':away?'Travel & start':'Walk to','travel',id,active||!!fieldLocked(t)||!!t.tool&&S.ownedTools.includes(id))+action('+ Queue','q-pick',id))
  };
  if(!ranks.length)return row(key);
  return '<button class="activityTile" data-station="'+key+'" aria-expanded="'+!!mapRanks[key]+'">'+art(jobs[key].img)+'<span><b>'+groupLabel(key)+'</b> · '+ranks.length+'</span>'+icon('ChevronDown')+'</button>'+(mapRanks[key]?ranks.map(row).join(''):'')
 }).join('');
 return chooser+(!z?'<div class="floorplan" style="background-image:url('+chart+')">'+planView+'</div>':'')+'<div class="row way"><h3>'+lands[region]+'</h3>'+(away?action('Travel here','depart',z):'<span class="muted">Combat '+trained()+' · '+S.hp+' HP</span>')+'</div>'+tasks
}
$('place').onclick=()=>openPage('map');
panel.addEventListener('click',e=>{
 const b=e.target.closest('[data-region]');if(!b)return;
 region=Number(b.dataset.region);mapRanks={};drawPanel();mod.scrollTop=0
});
