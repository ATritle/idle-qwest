// One power per signature piece. Values are absolute points unless labeled %.
// Identical effects from different depths and the memory slot use the strongest.
const relicFamilies={
 pack:['First blood','open','Scavenger','coin'],
 guard:['Rattle','aim','Bone wall','guard'],
 mire:['Engulf','finish','Bog harvest','Fishing'],
 warden:['Breach','heavy','Iron watch','Smithing'],
 lord:['Kingslayer','elite','Royal levy','coin'],
 reaper:['Last rites','finish','Soul harvest','heal'],
 lantern:['Guiding light','aim','Ghost garden','Herbalism'],
 wolf:['Pack leader','swarm','Long stride','evade'],
 titan:['Rockfall','heavy','Gem finder','Mining'],
 stag:['Antler charge','open','Deep roots','Woodcutting'],
 seer:['Far sight','aim','Second sight','Alchemy'],
 drake:['Dragonfire','elite','Kiln heart','Smithing'],
 scorpion:['Venom','finish','Chitin','guard'],
 mimic:['Plunder','coin','Hidden pocket','Lapidary'],
 bat:['Ambush','open','Night flight','evade'],
 moth:['Moon dust','aim','Silk moon','Weaving'],
 spider:['Web trap','swarm','Spinner','Weaving'],
 cobra:['Fang strike','finish','Shed skin','meal'],
 cap:['Spore burst','swarm','Wild growth','Herbalism'],
 crab:['Pincer','heavy','Tide pool','Fishing'],
 cyclops:['Thunder fist','heavy','Hewn stone','Lapidary'],
 wasp:['Hive fury','swarm','Honeycomb','Cooking'],
 imp:['Flash fire','open','Hot coals','Cooking'],
 hydra:['Many mouths','elite','Regrowth','heal'],
 raven:['Carrion','coin','Feathercraft','Carving'],
 sovereign:['Eclipse','power','Eternal flame','all']
};
// Base, gain per mastery rank, gain per 30 hunt levels, effect text.
const relicStats={
 open:[1,1,1,'damage on the first hit against each foe'],
 finish:[2,1,1,'damage against foes at half HP or less'],
 swarm:[1,1,1,'damage per hit against multi-foe waves'],
 heavy:[1,1,1,'damage per hit against foes with 20+ max HP'],
 elite:[1,1,1,'damage per hit against enemies at or above your combat level'],
 aim:[3,1,1,'percentage points to hit before evasion (99% cap)'],
 guard:[3,1,1,'percentage points off enemy hit chance (10% floor)'],
 evade:[3,1,1,'percentage points to dodge (56% cap)'],
 coin:[15,5,3,'% wave gold, rounded up'],
 heal:[1,1,0,'HP restored on victory'],
 meal:[1,1,0,'HP per serving'],
 power:[2,1,0,'damage on every hit'],
 all:[4,2,0,'points of Double Up in all trades']
};
const relicBook=Object.create(null),attuneAt=[0,30*minute,120*minute],attuneCost=[0,3,10];
for(const id of huntLevels.slice(1)){
 const family=creatureOf(id),defs=relicFamilies[family];
 for(const slot of [0,1]){
  const [code,odds]=signature[id][2+slot],[name,key]=defs.slice(2*slot);
  const n=foeStats[id].level;
  const [base,step,scale,text]=relicStats[key]||[6,2,1,'points of '+key+' Double Up'];
  relicBook[code]={id,code,name,key,n,odds,mat:signature[id][1][0],base:base+scale*floor(n/30),step,text}
 }
}
const relicEntry=code=>S.relics?.found[code];
function loadRelics(v){
 const old=v.relics,found={},reserve=[];
 const number=(x,limit)=>Number.isSafeInteger(x)?clamp(x,0,limit):0;
 for(const a of [...S.finds,...S.worn])if(a&&relicBook[a.code])a.rank=relicsById[a.code][2];
 const known=new Set([...S.finds,...S.worn].map(a=>a?.code));
 for(const code of Object.keys(relicBook)){
  const r=relicBook[code],saved=old?.found?.[code],tag='signature/'+code;
  if(Array.isArray(old?.reserve)&&old.reserve.includes(code))reserve.push(code);
  if(saved||known.has(code)||reserve.includes(code)||inPack(code,'gear')||S.pack.pending?.some(a=>a.key===code)||S.tracking.tasks[r.id]?.drops?.[tag]){
   const ms=number(saved?.ms,attuneAt[2]);
   found[code]={ms,rank:min(number(saved?.rank,2),ms>=attuneAt[2]?2:ms>=attuneAt[1]?1:0),first:number(saved?.first,Number.MAX_SAFE_INTEGER)}
  }
 }
 const socket=found[old?.socket]?.rank===2?old.socket:null;
 S.relics={found,reserve,socket,pin:relicBook[old?.pin]?old.pin:null}
}
function discoverRelic(code,attempt,time){
 if(!relicBook[code]||relicEntry(code))return;
 S.relics.found[code]={rank:0,ms:0,first:attempt};
 record('New relic · '+gearName(specItem(code))+' · Roll '+fmt(attempt),21+relicsById[code][1],0,time)
}
function relicPower(code,rank=relicEntry(code)?.rank||0){
 const r=relicBook[code];return r.base+r.step*rank
}
function passive(key){
 if(!S.relics)return 0;
 const socket=S.relics.socket;
 let best=relicBook[socket]?.key===key?relicPower(socket):0;
 for(const a of S.worn)if(a&&relicBook[a.code]?.key===key&&canWear(a))best=max(best,relicPower(a.code));
 return best
}
function trainRelics(elapsed){
 if(!elapsed)return;
 for(const a of S.worn){
  if(!a||!relicBook[a.code]||!canWear(a))continue;
  const entry=S.relics.found[a.code]??={rank:0,ms:0,first:0};
  entry.ms=min(attuneAt[2],entry.ms+elapsed)
 }
}
function relicStrike(t,b){
 const f=foeStats[t.id];
 return passive('power')+(b.hp===f.hp?passive('open'):0)+(b.hp*2<=f.hp?passive('finish'):0)+
  (f.hp>=20?passive('heavy'):0)+(raids[t.id].pack.length>1?passive('swarm'):0)+(f.level>=trained()?passive('elite'):0)
}
function wavePay(id){const gold=raids[id].pay;return gold+Math.ceil(gold*passive('coin')/100)}
function relicText(code,rank){
 const r=relicBook[code];return r.name+' · +'+relicPower(code,rank)+(r.key==='coin'?'':' ')+r.text
}
function relicStatus(a){
 const r=relicBook[a?.code];
 return r?'<br><span class="relicPower">'+relicText(a.code)+'</span>':''
}
function upgradeRelic(code){
 const e=relicEntry(code),r=relicBook[code];
 if(!r||!e||e.rank===2)return false;
 const next=e.rank+1,cost=attuneCost[next];
 if(e.ms<attuneAt[next]||!(S.bag[r.mat]>=cost))return false;
 S.bag[r.mat]-=cost;e.rank=next;
 record(r.name+' · '+(next===2?'Mastered':'Rank II'),21+relicsById[code][1]);
 return true
}
function claimRelic(code){
 const index=S.relics.reserve.indexOf(code);
 if(index<0||S.finds.length>=gearLimit)return false;
 S.relics.reserve.splice(index,1);S.finds.push(specItem(code,relicBook[code].id));return true
}

let relicFocus=null,relicKind='';
function relicPanel(){
 const {found,reserve,socket,pin}=S.relics;
 const all=Object.keys(relicBook),owned=all.filter(code=>found[code]);
 const group=key=>({aim:'Accuracy',open:'Opening hit',finish:'Finishing hit',heavy:'Large foes',swarm:'Enemy packs',elite:'Equal or higher level',coin:'Gold',power:'All hits',heal:'Victory healing',meal:'Food healing',guard:'Hit protection',evade:'Dodge',all:'All trades'})[key]||key;
 const ids=all.filter(k=>!relicKind||relicBook[k].key===relicKind);
 const code=[relicFocus,pin,...reserve,...S.worn.map(a=>a?.code),...owned,'fang_'+huntLevels[dropLevel]].find(k=>ids.includes(k))||ids[0];
 const r=relicBook[code],a=specItem(code),e=found[code],level=e?.rank||0,source=raids[r.id].name;
 const tries=S.tracking.tasks[r.id]?.tries?.['signature/'+code]||0;
 const held=S.worn[a.slot]?.code===code,stored=S.finds.findIndex(i=>i.code===code);
 const label=k=>{const d=relicBook[k];return 'Lv '+d.n+' · '+gearName(specItem(k))+' · '+d.name+(found[k]?' ✓':'')};
 const keys=[...new Set(all.map(k=>relicBook[k].key))].sort((x,y)=>group(x).localeCompare(group(y)));
 let html='<div class="relicIndex"><b>Relics · '+owned.length+' / '+all.length+'</b><select id="relicKind" aria-label="Filter relic power">'+optionsFor(['',...keys],relicKind,k=>k?group(k):'All powers')+'</select><select id="relicPick" aria-label="View relic">'+optionsFor(ids,code,label)+'</select></div>';
 const short=k=>'<button data-op="r-view" data-key="'+k+'">'+gearName(specItem(k))+'</button>';
 if(pin)html+='<div class="rMemory">Tracking '+short(pin)+' · '+(found[pin]?'Found':raids[relicBook[pin].id].name)+'</div>';
 html+='<div class="rCard" style="--relic:#'+affixes[code].color+'"><div class="rLine">'+itemIcon(a)+'<div><b>'+gearLabel(a)+'</b><small>'+bonusLine(a)+' · '+equipText(a)+'</small></div></div>'+
 '<div class="rPower"><b>'+r.name+' &nbsp; '+['I','II','III'][level]+'</b><br>'+relicText(code).split(' · ')[1]+'</div>'+
 '<small>Lv '+r.n+' · '+source+' · 1 in '+fmt(r.odds)+' per wave<br>'+fmt(tries)+' rolls'+(e?.first?' · First found on roll '+fmt(e.first):e?' · Discovered':' · Undiscovered')+'</small>';
 if(e){
  const next=level+1,ms=attuneAt[next],cost=attuneCost[next],have=S.bag[r.mat]||0;
  const status=held?(canWear(a)?'Equipped':'Inactive · '+equipText(a)):stored>=0?'In storage':reserve.includes(code)?'Held at capacity':inPack(code,'gear')?'In bag · Deposit to equip':'Find another copy to train';
  html+='<div class="rTrain"><b>'+status+'</b>';
  if(level<2){
   html+='<div class="track"><i style="width:'+min(100,e.ms/ms*100)+'%"></i></div><small>Wear time · '+floor(e.ms/minute)+' / '+ms/minute+' min · '+goods[r.mat][0]+' '+fmt(have)+' / '+cost+'<br>Next · '+relicText(code,next).split(' · ')[1]+(next===2?' and memory slot access':'')+'</small>'+
    action('Upgrade to '+['','II','III'][next],'r-up',code,e.ms<ms||have<cost)
  }else html+='<small>Mastered · Works in the memory slot without the gear.</small>'+action(socket===code?'Clear memory':'Set memory','r-socket',code);
  if(stored>=0&&!held)html+=action(canWear(a)?'Equip':'Locked','wear',stored,!canWear(a));
  if(reserve.includes(code))html+=action(S.finds.length>=gearLimit?'Free a space to claim':'Claim gear','r-claim',code,S.finds.length>=gearLimit);
  html+='</div>'
 }
 html+='<div class="rButtons">'+action(pin===code?'Untrack':'Track','r-pin',code)+action('Drops','loot',r.n)+action('Queue hunt','q-pick',r.id)+'</div></div>';
 html+='<div class="rMemory">Memory · '+(socket?short(socket)+'<br>'+relicText(socket):'Empty · Master a relic to keep its power when you change gear.')+'</div>';
 if(reserve.length)html+='<div class="rMemory">Held for collection · '+reserve.map(short).join(' ')+'</div>';
 html+='<p class="smithTip">Wear a relic during work or combat, including offline. At 30 and 120 total minutes, spend 3 then 10 matching trophies in storage. One mastered power fits in memory. Matching effects use only the strongest value.</p>';
 if(owned.length)html+='<h3>Discovered</h3><div class="rShelf">'+owned.map(k=>'<button data-op="r-view" data-key="'+k+'" title="'+gearName(specItem(k))+'">'+itemIcon(specItem(k))+'<span>'+relicBook[k].name+' '+['I','II','III'][found[k].rank]+'<small>Lv '+relicBook[k].n+'</small></span></button>').join('')+'</div>';
 return html
}
function relicAction(op,code){
 if(!relicBook[code])return true;
 if(op==='r-view'){
  if(page!=='kit')openPage('kit');
  equipmentTab='relics';relicKind='';relicFocus=code;mod.scrollTop=0
 }else{
  if(op==='r-pin')S.relics.pin=S.relics.pin===code?null:code;
  if(op==='r-up')upgradeRelic(code);
  if(op==='r-socket'&&relicEntry(code)?.rank===2)S.relics.socket=S.relics.socket===code?null:code;
  if(op==='r-claim')claimRelic(code);
  relicFocus=code;save();paint()
 }
 drawPanel();return true
}

