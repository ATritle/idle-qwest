let denServerNow=Date.now(),denPicker='',denRecipe='',denSky;
function denPicture(){
 if(denSky)return denSky;
 const c=document.createElement('canvas');c.width=320;c.height=69;
 const pen=c.getContext('2d');
 let seed=27;
 const rand=n=>floor(((seed=seed*16807%2147483647)/2147483647)*n);
 function rect(x,y,w,h,t){pen.fillStyle=t;pen.fillRect(round(x),round(y),w,h)}
 function glow(x,y,r,t){
  const g=pen.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,t);g.addColorStop(1,'#ffa53000');
  rect(x-r,y-r,r*2,r*2,g)
 }
 const sky=pen.createLinearGradient(0,0,0,50);
 sky.addColorStop(0,'#15233e');sky.addColorStop(1,'#978692');rect(0,0,320,69,sky);
 for(let i=0;i<89;i++)rect(rand(320),rand(31),1,1,'#d3e8ff99');
 for(let i=-7;i<=7;i++){
  const r=floor(Math.sqrt(52-i*i));rect(218-r,15+i,2*r+1,1,'#ffedc0');
  if(abs(i+1)<6){const s=floor(Math.sqrt(36-(i+1)**2));rect(221-s,15+i,2*s+1,1,'#39435e')}
 }
 for(let layer=0;layer<3;layer++)for(let x=-10;x<330;x+=2){
  const y=28+7*layer+6*Math.sin(.066*x+layer)+3*Math.sin(.18*x+layer)-rand(3);
  const tint=['#3e4a64','#293854','#152739'][layer];rect(x,y,2,60,tint);
  if(layer&&rand(3)===0){
   const h=rand(14)+5;
   for(let j=0;j<h;j++){
    const w=floor((j+j%4)*.22);rect(x-w,y-h+j,w*2+1,1,tint)
   }
  }
 }
 rect(0,48,320,21,'#1b3839');
 for(let i=0;i<550;i++)rect(rand(320),46+rand(23),rand(5)+1,1,['#31504a','#132735','#254646'][rand(3)]);
 for(let x=0;x<320;x+=11){rect(x,43,2,8,'#151b28');rect(x,44,11,2,'#372e32');rect(x,44,11,1,'#796552')}
 for(const [x,y,w] of [[55,47,15],[90,45,10],[163,47,22],[260,47,17]]){
  rect(x-w,y-w,2*w,w,'#372530');
  rect(x+5,y-w-10,4,12,'#221e2a');
  for(let j=0;j<w;j++){
   const a=floor(j*1.24);
   rect(x-a,y-w*1.65+j,a*2+1,2,'#171928');
   rect(x-a+1,y-w*1.65+j,a,1,j%3?'#60404a':'#87504b');
   rect(x,y-w*1.65+j,a,1,j%3?'#382838':'#492f3a')
  }
  for(let u=-w+2;u<w;u+=6)rect(x+u,y-w*.56,2,round(w*.56),'#171923');
  for(const dx of [-w*.57,w*.57]){
   rect(x+dx-2,y-7,5,5,'#ffac48');rect(x+dx,y-7,1,5,'#572b20');rect(x+dx-2,y-5,5,1,'#89452c');
   glow(x+dx,y-5,11,'#ff861169')
  }
  rect(x-3,y-8,6,8,'#151724');rect(x-2,y-7,4,7,'#904129')
 }
 for(const x of [14,108,210,306]){
  rect(x-4,57,9,2,'#171724');glow(x,54,19,'#ff872d90');
  for(let j=0;j<15;j++)rect(x+rand(5)-2,52+rand(5),2,2,j%2?'#ff9c28':'#e95125');
  rect(x,52,1,5,'#fff6ab');rect(x-1,54,3,3,'#ffe45a');rect(x+1,49,1,1,'#ffc768')
 }
 return denSky=c.toDataURL()
}
const denArt=k=>art(jobs[wildDex[k][0]].img);
function denClock(ms){
 const s=Math.ceil(max(0,ms)/1000);
 return s>=3600?floor(s/3600)+'h '+floor(s%3600/60)+'m':floor(s/60)+':'+String(s%60).padStart(2,'0')
}
function sanctuaryHud(){
 const b=$('denBadge'),qty=denReady(),n=S.sanctuary.length;
 if(b.hidden)b.hidden=false;
 const tag=n+'-'+qty;
 if(b.dataset.tag!==tag){
  b.dataset.tag=tag;b.innerHTML=icon('Flame')+'Sanctuary <span>'+(qty?fmt(qty)+' ready':n+' / '+denLimit)+'</span>';
  b.classList.toggle('stock',!!qty)
 }
 if(page==='den'&&mod.open)denTimers()
}
function denTimers(){
 const now=account?denServerNow+clamp(performance.now()-statusAt,0,1400):Date.now();
 for(const w of S.sanctuary){
  const row=$('den-'+w.k);if(!row)continue;
  const left=clamp(w.start+(w.done+1)*w.ms-now,0,w.ms);
  row.querySelector('i').style.width=(w.done===w.total?100:100-left*100/w.ms)+'%';
  row.querySelector('small').textContent=w.done===w.total?'Shift complete':'Next in '+denClock(left)+' · '+denClock(w.start+w.total*w.ms-now)+' left'
 }
}
function denShift(w){
 const k=w.k,t=jobs[w.id],ready=denUnits(w);
 return '<section class="denShift"><div class="denTop">'+denArt(k)+'<div><b>'+wildName(k)+' · Lv '+wildRank(k)+'</b><small>'+t.skill+' · '+fmt(w.done)+' / '+fmt(w.total)+'</small></div>'+
  '<span>'+art(goods[t.out][1])+' × '+fmt(ready)+'</span></div>'+
  '<div id="den-'+k+'" class="denTimer"><div class="track"><i></i></div><small></small></div><div class="denActions">'+
  (w.done===w.total?'':action('Recall','den-recall',k))+action('Collect','den-collect',k,!ready)+'</div></section>'
}
function denOptions(k){
 const list=Object.keys(jobs).filter(id=>denEligible(k,id)&&!fieldLocked(jobs[id]));
 const unique=list.filter((id,i)=>list.findIndex(q=>jobs[q].out===jobs[id].out)===i);
 if(!unique.includes(denRecipe))denRecipe=unique.includes(denDefault(k))?denDefault(k):unique[0];
 const t=jobs[denRecipe];
 if(!t)return '<p>Level up '+wildDex[k][2]+' to unlock this work.</p>';
 const maxJobs=denStock(k,t),needs=Object.entries(t.needs);
 const recipes=unique.map(id=>'<button data-op="den-recipe" data-key="'+id+'" aria-pressed="'+(id===denRecipe)+'">'+art(goods[jobs[id].out][1])+goods[jobs[id].out][0]+'</button>').join('');
 const inputs=needs.map(([id,n])=>n+' × '+goods[id][0]+' ('+fmt(S.bag[id]||0)+' stored)').join(' · ');
 const batch=(qty,label)=>action(label,'den-send',k+'|'+t.id+'|'+qty,!maxJobs);
 return '<div class="denChoose"><div class="denRecipes">'+recipes+'</div><p>'+denClock(denTime(k,t))+' per cycle · +'+denXP(t)+' buddy XP · '+(inputs||'No ingredients')+'</p>'+
  '<div class="denActions">'+(needs.length&&maxJobs>1?batch(1,'Make 1'):'')+(needs.length&&maxJobs>10?batch(10,'Make 10'):'')+
  batch('max',maxJobs?'Start × '+fmt(maxJobs)+' · '+denClock(maxJobs*denTime(k,t)):'Need supplies')+'</div></div>'
}
function sanctuaryPanel(){
 const crew=S.sanctuary,available=wildKeys.filter(k=>S.wild.book[k].caught&&!onDuty(k));
 const stage='<div class="denScene" style="background-image:url('+denPicture()+')">'+crew.map(w=>'<span>'+denArt(w.k)+'</span>').join('')+'</div>';
 const list=available.map(k=>{
  const busy=S.wild.active===k;
  return '<article class="denWorker"><div class="denTop">'+denArt(k)+'<div><b>'+wildName(k)+' · Lv '+wildRank(k)+'</b><small>'+wildDex[k][2]+(busy?' · Current buddy':'')+'</small></div>'+
   (busy?action('Bench','den-bench',k):action(denPicker===k?'Close':'Assign','den-pick',k,crew.length>=denLimit))+'</div>'+
   (denPicker===k&&!busy?denOptions(k):'')+'</article>'
 }).join('');
 return stage+'<div class="denHead"><b>Work stations · '+crew.length+' / '+denLimit+'</b>'+action('Wild Idlemon','den-guide')+'</div>'+
  '<p class="wildNote">Workers earn their own XP for up to 24 hours, even offline. They use no trainer energy. Collect sends items to Inventory. Recall also refunds unused ingredients.</p>'+
  (crew.length?'<div class="denShifts">'+crew.map(denShift).join('')+'</div>':'')+
  '<div class="denHead"><b>Available Idlemon</b></div>'+(list||'<p class="wildNote">'+(crew.length?'All caught Idlemon are working.':'Save a trainer and try mining Copper Ore to catch a Barbtail. Bench your buddy to assign it here.')+'</p>')
}
async function denClick(op,k){
 if(op==='den-open')return openPage('den');
 if(op==='den-guide')return openPage('wild');
 if(op==='den-pick'){denPicker=denPicker===k?'':k;denRecipe='';return drawPanel()}
 if(op==='den-recipe'){denRecipe=k;return drawPanel()}
 if(op==='den-bench'){op='partner';k=''}
 if(account){
  if(!await order(op,k))return
 }else{
  sync();
  if(!(op==='partner'?chooseWild(k):sanctuaryAction(op,k,Date.now())))return toast('Check worker availability and inventory');
  save()
 }
 denPicker='';tone(530);paint();if(op==='den-send')mod.scrollTop=0
}
