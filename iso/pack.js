// Carried rewards and banked inventory are deliberately separate. Keys include
// the kind because an equipment code can also be a material (e.g. ward).
const coinhouse=19,packSize=15,stackSize=10,depositAt=2900,tripLength=4750;
function loadPack(v){
 const p=v.pack||{},old=v.trip;
 S.pack={level:1,slots:[],deposits:Number.isSafeInteger(p.deposits)?max(0,p.deposits):0};
 S.trip=null;
 const point=a=>a&&Number.isFinite(a.x)&&Number.isFinite(a.z)?{x:a.x,z:a.z}:null;
 if(old&&S.zone===coinhouse&&!S.rebirth&&realms.includes(old.zone)&&Number.isFinite(old.elapsed)){
  S.trip={elapsed:clamp(old.elapsed,0,tripLength),deposited:!!old.deposited,zone:old.zone,
   mode:['running','paused'].includes(old.mode)?old.mode:'idle',target:Number.isInteger(old.target)?old.target:null,
   pos:point(old.pos),destination:point(old.destination),resume:!!old.resume,queue:!!old.queue,finished:!!old.finished};
  if(S.trip.destination&&realms.includes(old.destination.portal))S.trip.destination.portal=old.destination.portal;
  S.mode='idle';S.target=S.destination=null
 }
 const valid=a=>a&&Number.isInteger(a.n)&&a.n>0&&a.n<=stackSize&&typeof a.key==='string'&&
  (a.kind==='gear'?Object.hasOwn(relicsById,a.key):a.kind==='tool'?!!instruments[a.key]:a.kind==='shards'?a.key==='shards':a.kind==='goods'&&Object.hasOwn(goods,a.key));
 for(const a of [...(Array.isArray(p.slots)?p.slots:[]),...(S.trip&&Array.isArray(p.pending)?p.pending:[])].slice(0,64)){
  if(valid(a))packItem(a.kind,a.key,a.n,typeof a.from==='string'?a.from.slice(0,48):'',true)
 }
}
const inPack=(key,kind='goods')=>S.pack.slots.reduce((n,a)=>n+(a.kind===kind&&a.key===key?a.n:0),0);
const packCount=()=>S.pack.slots.reduce((n,a)=>n+a.n,0);
function packItem(kind,key,qty=1,from='',restoring=false){
 if(!restoring){logFind(kind,key,qty);if(tripReport&&kind==='shards')tripReport.shards+=qty}
 const p=S.pack;
 while(qty>0){
  let stack=p.slots.find(a=>a.key===key&&a.kind===kind&&a.n<stackSize);
  if(!stack){
   stack={kind,key,n:0,from};
   // A single victory can award several different items at once. Keep the
   // excess in the same transaction until the teller accepts the batch.
   if(p.slots.length===packSize)(p.pending??=[]).push(stack);
   else p.slots.push(stack)
  }
  const put=min(qty,stackSize-stack.n);
  stack.n+=put;qty-=put
 }
}
function needsDeposit(t){
 return Object.entries(t.needs).some(([key,n])=>(S.bag[key]||0)<n&&inPack(key)>0&&(S.bag[key]||0)+inPack(key)>=n)
}
function packFull(t){
 const p=S.pack;
 if(p.pending?.length)return true;
 if(p.slots.length<packSize)return false;
 // The fifteenth stack still has space for matching items.
 const fits=key=>p.slots.some(a=>a.kind==='goods'&&a.key===key&&a.n<stackSize);
 return !t||!fits(t.out)||!!t.side&&!fits(t.side)
}
function depositPack(time){
 const p=S.pack,items=[...p.slots,...(p.pending||[])];
 if(!items.length)return;
 let total=0;
 for(const {key,n,kind,from} of items){
  total+=n;
  if(kind==='gear')for(let i=0;i<n;i++)awardDrop(key,from,time,true);
  else if(kind==='tool')for(let i=0;i<n;i++)gainTool(key,time,false);
  else if(kind==='shards')S.shards+=n;
  else S.bag[key]=(S.bag[key]||0)+n
 }
 p.slots=[];delete p.pending;p.deposits++;
 record('Coinhouse · Deposited '+total+' item'+(total===1?'':'s'),'Backpack',0,time)
}
function beginDeposit(time,manual=false,queue=false){
 if(S.trip||S.rebirth||S.passage)return;
 const resume=queue||S.mode!=='idle'||!!S.destination||S.queueOn;
 S.trip={elapsed:0,zone:S.zone,pos:S.pos,target:S.target,destination:S.destination,mode:S.mode,
  resume,queue,finished:!!S.queueEnded,deposited:false};
 S.queueEnded=0;S.stamp=time;
 S.zone=coinhouse;S.pos={x:3,z:3};S.mode='idle';S.target=S.destination=null;
 record(manual?'Visiting the Coinhouse':'Taking loot to the Coinhouse','Backpack',0,time)
}
function visitCoinhouse(){
 if(account){mod.close();return order('bank')}
 sync();
 if(S.trip||S.passage||S.rebirth||world.stats().rising)return;
 if(mod.open)mod.close();
 beginDeposit(Date.now(),true);world.reset();save();paint()
}
function advance(stamp,quiet=false){
 let count=0;
 // Use the same clock for foreground play and offline catch-up. No map meshes
 // are constructed for round trips fully contained within a long interval.
 for(;;){
  const trip=S.trip;
  if(trip){
   const dt=min(max(0,stamp-S.stamp),tripLength-trip.elapsed);
   S.stamp+=dt;trip.elapsed+=dt;
   const coord=3-4.55*min(1,trip.elapsed/depositAt);
   S.pos={x:coord,z:coord};
   if(trip.elapsed>=depositAt&&!trip.deposited){
    depositPack(S.stamp-trip.elapsed+depositAt);trip.deposited=true
   }
   if(trip.elapsed<tripLength)break;
   S.trip=null;
   if(trip.resume){
    S.zone=trip.zone;S.pos=trip.pos;S.mode=trip.mode;S.target=trip.target;S.destination=trip.destination;
    if(trip.finished)S.queueEnded=S.stamp;
    else if(!trip.queue)record('Returned · '+current().skill,'MapPin',0,S.stamp)
   }else S.reason='Coinhouse · '+(S.pack.deposits?'Deposit complete':'Bag empty');
   if(trip.queue||trip.finished||S.destination)break
  }
  count+=advanceWork(stamp,quiet||count>0);
  if(!S.trip)break
 }
 return count
}
function satchelArt(){
 const palette={x:'#1a1018',d:'#53271e',b:'#9b4922',c:'#d87830',h:'#ffc966',g:'#ec9e35',l:'#fff1aa'};
 const pixels=[
 '      xxxx      ',
 '     xghhgx     ',
 '   xxxdxxdxxx   ',
 '  xhhccccccchx  ',
 '  xcbbbbbbbbcx  ',
 '  xcbbbbbbbbcx  ',
 ' xdxccbbbbccxdx ',
 'xcbdxxchhcxxdbcx',
 'xgbbbdxggxdbbbgx',
 'xcbbbdxllxdbbbcx',
 'xdbbbdxggxdbbbdx',
 'xddccbddddbccddx',
 ' xdbbccccccbbdx ',
 '  xddddddddddx  ',
 '   xxxxxxxxxx   '];
 return '<svg class="satchel" aria-hidden="true" viewBox="0 0 16 15" shape-rendering="crispEdges">'+pixels.map((r,y)=>[...r].map((c,x)=>palette[c]?'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+palette[c]+'" stroke="none"/>':'').join('')).join('')+'</svg>'
}
function packName(a){
 return a.kind==='gear'?gearName(specItem(a.key)):a.kind==='shards'?'Shards':goods[a.key][0]
}
function packGrid(){
 let html='<div class="packGrid">';
 for(let j=0;j<packSize;j++){
  const a=S.pack.slots[j];
  if(!a){html+='<div class="pocket empty"></div>';continue}
  const img=a.kind==='gear'?itemIcon(specItem(a.key)):a.kind==='shards'?icon('Sparkles'):art(goods[a.key][1]);
  const label=esc(packName(a))+' × '+a.n;
  html+='<button class="pocket" title="'+label+'" aria-label="'+label+'" data-pocket="'+j+'">'+img+'<b>'+a.n+'</b></button>'
 }
 return html+'</div><div id="packDetail" aria-live="polite">'+(S.pack.pending?.length?'Extra rewards from this batch will be deposited too.':packCount()?'Select an item to inspect it.':'Your bag is empty.')+'</div>'
}
function packPanel(){
 const p=S.pack,trip=S.trip;
 return '<div class="packHeading">'+satchelArt()+'<div class="grow"><strong>Leather satchel</strong><small>Level 1 · Equipped</small></div><b>'+p.slots.length+' / '+packSize+' slots</b></div>'+
 packGrid()+'<div class="packNote"><b>Coinhouse</b><p>Each slot holds up to 10 of one item. When the next item won’t fit, you’ll deposit your loot and return to work. Gold goes directly to your purse.</p></div>'+
 '<div class="packFoot">'+action('Inventory','vault')+action(trip?trip.deposited?'Deposited':'Depositing…':S.zone===coinhouse?'Deposit bag':'Travel to Coinhouse','bank','',!!trip||!!S.passage||S.rebirth||S.zone===coinhouse&&!p.slots.length)+'</div>'
}
function updatePack(){
 const p=S.pack,n=p.slots.length;
 $('slotCount').textContent=n+' / '+packSize;
 $('satchel').classList.toggle('packed',n===packSize);
 $('satchel').title='Bag · '+packCount()+' items · '+n+' of 15 slots';
 if(S.trip){
  const t=S.trip;
  $('explainer').innerHTML=icon('Backpack')+(t.deposited?(t.resume?'Deposited · Returning to '+current().skill:'Coinhouse · Deposit complete'):'Coinhouse · Walking to the counter')
 }
}
