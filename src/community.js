// The downloadable game makes no network requests. The local realm host
// enables the shared guild hall and chat on its own origin.
const hosted=/*REALM_HOST*/false, sessionID=Math.random().toString(36).slice(2)+Date.now();
let realm=null,posting=false,lastChat='',polling=false;
const goals={log:24,ore:16,board:6,bar:4};
S.guild??={tier:1,items:{}};
function projectData(){return hosted?realm?.project:S.guild}
function saleValue(id){return goods[id][2]+(goods[id][1]>=8?min(10,(projectData()?.tier||1)-1):0)}
function projectRow(id,project){
 const [name,img]=goods[id],remaining=goals[id]-(project.items[id]||0),qty=min(S.bag[id]||0,remaining);
 return '<button class="btn" title="Contribute '+name+'" data-donate="'+id+'" '+(!qty||posting?'disabled':'')+'>'+art(img)+(remaining?'+'+qty:icon('Check'))+'</button>'
}
function communityUI(fresh=false){
 $('online').classList.toggle('online',!!realm);
 $('online').textContent=realm?realm.players.length+' online':hosted?'Connecting':'Solo';
 if(feed==='log')return;
 const stream=$('stream'),project=projectData();
 if(feed==='board'){
  if(!project){stream.innerHTML='<div class="message">Waiting for the guild hall…</div>';return}
  const total=Object.values(goals).reduce((a,b)=>a+b,0),n=Object.values(project.items).reduce((a,b)=>a+b,0);
  stream.innerHTML='<div class="message"><div class="row"><h3>Rebuild the guild hall</h3><span class="amber">Tier '+project.tier+'</span></div><small>Donate supplies below. Each tier adds 1 gold to crafted sales, up to +10.</small><div class="track"><i style="width:'+100*n/total+'%"></i></div><div class="muted">'+Object.entries(goals).map(([id,goal])=>goods[id][0]+' '+(project.items[id]||0)+'/'+goal).join(' · ')+'</div><div class="guild-row">'+Object.keys(goals).map(k=>projectRow(k,project)).join('')+'</div></div>';return
 }
 if(!hosted){
  stream.innerHTML='<div class="message"><h3>Solo adventure</h3><p class="muted space">This file runs offline. Launch the local realm server to chat and build the guild hall with other adventurers.</p></div>';return
 }
 if(!realm){stream.innerHTML='<div class="message">Connecting to the realm…</div>';return}
 if(fresh||!$('messages')){
  stream.innerHTML='<div class="chat"><div class="grow" id="messages"></div><form class="inline" id="say"><input aria-label="Realm message" placeholder="Message the realm…" maxlength="160" required autocomplete="off"><button class="btn" aria-label="Send">'+icon('Send')+'</button></form></div>';
  $('say').onsubmit=async e=>{e.preventDefault();const field=e.target.querySelector('input');if(!field.value.trim())return;const text=field.value;field.value='';if(!await connect({text}))field.value=text};
  lastChat=''
 }
 const chat='<div class="muted">'+realm.players.map(p=>esc(p.name)+' · '+esc(p.task)).join(' &nbsp; ')+'</div>'+realm.messages.map(m=>'<div class="msg"><b>'+esc(m.name)+'</b> '+esc(m.text)+'</div>').join('');
 if(chat!==lastChat){$('messages').innerHTML=chat;$('messages').scrollTop=$('messages').scrollHeight;lastChat=chat}
}
async function connect(body={}){
 if(!hosted)return false;
 try{
  const r=await fetch('/realm',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:sessionID,name:S.name,task:S.mode==='running'?current().skill:'Idle',...body}),signal:AbortSignal.timeout(5500)});
  if(!r.ok)throw Error('Offline');
  realm=await r.json();communityUI();return true
 }catch{realm=null;communityUI();return false}
}
$('stream').onclick=async e=>{
 const id=e.target.closest('[data-donate]')?.dataset.donate;
 if(!id||posting)return;
 sync();const p=projectData();if(!p)return;
 const qty=min(S.bag[id]||0,goals[id]-(p.items[id]||0));if(!qty)return;
 posting=true;S.bag[id]-=qty;save();communityUI();
 let accepted=qty;
 if(hosted){const ok=await connect({donation:{id,qty}});accepted=ok?realm.accepted:0}
 else{
  p.items[id]=(p.items[id]||0)+qty;
  if(Object.keys(goals).every(k=>p.items[k]===goals[k])){p.tier++;p.items={}}
 }
 S.bag[id]+=qty-accepted;
 if(accepted){record('Contributed '+accepted+' '+goods[id][0]+' to the guild',goods[id][1]);toast('Guild contribution · '+accepted+' '+goods[id][0])}
 else toast('No supplies transferred');
 posting=false;save();paint();communityUI()
};
if(hosted){
 const poll=async()=>{if(polling||posting||document.hidden)return;polling=true;await connect();polling=false};
 poll();setInterval(poll,4000)
}
function init(){
 nav();soundUI();feedTab('log');paint();communityUI();loadArt();requestAnimationFrame(frame);
 if(offlineMsg)openPage('offline')
}
new ResizeObserver(sizeScene).observe($('scene'));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){sync(true);save()}
 else{offlineMsg=null;catchUp();paint();if(offlineMsg&&!mod.open)openPage('offline')}
});
addEventListener('pagehide',()=>{sync(true);save()});setInterval(()=>{if(!document.hidden)save()},3000);
window.__game={state:()=>structuredClone({...S,level:lv(),limit:maxEnergy(),duration:duration(current()),hosted}),act:(op,id)=>{if(op==='task'&&jobs[id])select(id);if(op==='pause')pause();if(op==='stop')stop();return window.__game.state()}};
init();
