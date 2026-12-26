let posting=false;
const hosted=!!realmBoot;
const goals={log:24,ore:16,board:6,bar:4};
S.guild??={tier:1,items:{}};
function projectData(){return S.guild}
const craftedGoods=new Set(Object.values(jobs).filter(t=>!t.tool&&category(t)==='craft').flatMap(t=>[t.out,t.side]).filter(Boolean));
function saleValue(id){return goods[id][2]+(craftedGoods.has(id)?min(10,(projectData()?.tier||1)-1):0)}
function projectRow(id,project){
 const [name,img]=goods[id],remaining=goals[id]-(project.items[id]||0),qty=min(S.bag[id]||0,remaining);
 return '<button class="btn" title="Contribute '+name+'" data-donate="'+id+'" '+(!qty||posting?'disabled':'')+'>'+art(img)+(remaining?'+'+qty:icon('Check'))+'</button>'
}
function communityUI(fresh=false){
 $('online').textContent=S.wins+(S.wins===1?' wave cleared':' waves cleared');
 if(feed==='log')return;
 const stream=$('stream'),project=projectData();
 if(feed==='board'){
  if(!project){stream.innerHTML='<div class="message">Waiting for the guild hall…</div>';return}
  const total=Object.values(goals).reduce((a,b)=>a+b,0),n=Object.values(project.items).reduce((a,b)=>a+b,0);
  stream.innerHTML='<div class="message"><div class="row"><h3>Rebuild the guild hall</h3><span class="amber">Tier '+project.tier+'</span></div><small>Donate supplies below. Each tier adds 1 gold to crafted sales, up to +10.</small><div class="track"><i style="width:'+100*n/total+'%"></i></div><div class="muted">'+Object.entries(goals).map(([id,goal])=>goods[id][0]+' '+(project.items[id]||0)+'/'+goal).join(' · ')+'</div><div class="guild-row">'+Object.keys(goals).map(k=>projectRow(k,project)).join('')+'</div></div>';return
 }
}
$('stream').onclick=async e=>{
 const id=e.target.closest('[data-donate]')?.dataset.donate;
 if(!id||posting)return;
 if(account)return order("donate",id);
 sync();const p=projectData();if(!p)return;
 const qty=min(S.bag[id]||0,goals[id]-(p.items[id]||0));if(!qty)return;
 posting=true;S.bag[id]-=qty;save();communityUI();
 let accepted=qty;
 {
  p.items[id]=(p.items[id]||0)+qty;
  if(Object.keys(goals).every(k=>p.items[k]===goals[k])){p.tier++;p.items={}}
 }
 S.bag[id]+=qty-accepted;
 if(accepted){record('Contributed '+accepted+' '+goods[id][0]+' to the guild',goods[id][1]);toast('Guild contribution · '+accepted+' '+goods[id][0])}
 else toast('No supplies transferred');
 posting=false;save();paint();communityUI()
};
function init(){
 nav();soundUI();feedTab('log');world=crypt();
 if(account){
  if(S.travelEnd||S.waiting)world.reconcile();
  if(S.journal.unread)offlineMsg=S.journal.reports[0]
 }else catchUp();
 paint();communityUI();requestAnimationFrame(world.frame);
 if(offlineMsg&&!S.rebirth)openPage('offline')
}
const sizeScene=()=>world?.size();
new ResizeObserver(sizeScene).observe($('scene'));
document.addEventListener('visibilitychange',()=>{
 if(account)return;
 if(document.hidden){sync(true);save()}
 else{
  const prior=page==='offline'?offlineMsg:null;
  catchUp();paint();
  if(offlineMsg&&(!mod.open||page==='offline')&&!S.rebirth)openPage('offline');
  else if(!offlineMsg&&prior)offlineMsg=prior
 }
});
addEventListener('pagehide',()=>{if(!document.hidden)sync(true);save()});setInterval(()=>{if(!document.hidden)save()},3000);
window.__game={state:()=>structuredClone({...S,level:lv(),limit:maxEnergy(),energyUnit:'ms',combat:trained(),combatSkills:combatRanks(),doubleUp:repeatChance(current()),duration:duration(current()),hosted,world:world.stats()}),act:(op,id)=>{if(op==='deposit')visitCoinhouse();if(op==='enqueue')addStep(id.id,id.limit);if(op==='startQueue')startQueue();if(op==='move')world.move(id);if(op==='task'&&jobs[id])select(id);if(op==='pause')pause();if(op==='stop')stop();return window.__game.state()}};
function floating(t,numbers,doubles=0,finds=0){
 if(S.reduced)return;
 const n=document.createElement('span');n.className='loot';n.style.left='47%';n.style.top='31%';
 n.innerHTML=t.out?art(goods[t.out][1])+' +'+numbers*(t.yield||1)+(raids[t.id]?' &nbsp; +'+wavePay(t.id)*numbers+' gold':' &nbsp; +'+t.xp*numbers+' XP'):'Watch complete';
 if(doubles){
  const label=document.createElement('strong');label.className='doubleUp';
  label.textContent='DOUBLE UP!'+(doubles>1?' ×'+doubles:'');n.append(label)
 }
 if(finds){
  const label=document.createElement('strong');label.className='doubleUp';
  label.textContent=(activeWild()?wildName(activeWild()):'Idlemon')+' +'+finds+' '+goods[t.out][0];n.append(label)
 }
 $('floats').append(n);setTimeout(()=>n.remove(),1700)
}
init();connectRealm();
