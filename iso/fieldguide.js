let wildFilter='all';
function announceCatch(k){
 const card=document.createElement('div');
 card.className='wildCatch';card.setAttribute('role','status');
 card.innerHTML=art(jobs[wildDex[k][0]].img)+'<div><b>Caught '+wildName(k)+'!</b><small>'+
  (activeWild()===k?'Joined your party':'Added to your collection')+' · '+wildCount()+' / '+wildKeys.length+'</small></div>';
 $('floats').querySelector('.wildCatch')?.remove();$('floats').append(card);
 if(!S.reduced)card.animate([{opacity:0,marginTop:'-10px'},{opacity:1,marginTop:'0px'}],{duration:240});
 setTimeout(()=>card.remove(),3750)
}
function wildScene(){
 if(S.mode!=='running'||S.rebirth||S.trip||raids[S.task])return;
 const t=current(),k=wildSpecies(t);
 if(!k||S.wild.book[k].work!==0)return;
 const d=duration(t),left=d-S.progress-(account&&statusAt?clamp(performance.now()-statusAt,0,1400):0);
 const span=min(d,9600);
 if(left>span)return;
 return {k,u:clamp(1-left/span,0,1)}
}
function wildBadge(){
 const b=$('wildBadge'),k=activeWild(),scene=wildScene(),n=wildCount(),show=scene?.k||k;
 const label=scene?'Wild '+wildName(scene.k):k?wildName(k)+' · Lv '+wildRank(k):'Wild Idlemon';
 const tag=label+n;if(b.dataset.tag===tag)return;
 b.dataset.tag=tag;b.title='Wild Idlemon · View collection & change field partner';
 b.innerHTML=(show?art(jobs[wildDex[show][0]].img):icon('BookOpen'))+'<b>'+label+'</b><span>'+n+' / '+wildKeys.length+' ›</span>';
 b.classList.toggle('scouting',!!scene)
}
function wildPanel(){
 const ally=activeWild(),n=wildCount(),ready=S.look.chosen&&!S.look.classic;
 const intro=!ready?'Save a trainer and starter to begin catching wild Idlemon.':!n?
 'Your first catch joins your team automatically. Start a task below or hunt its wild Idlemon.':
 'Bring one field partner alongside your starter. Both gain XP as you work. A partner adds damage on charged attacks and extra supplies in its specialty.';
 const head='<div class="wildIntro"><span class="wildTotal">'+n+' / '+wildKeys.length+'</span><div><b>'+(ally?'Field partner · '+wildName(ally):'Field guide')+'</b><p>'+intro+'</p></div>'+(!ready?action('Trainer','rename'):'')+'</div>';
 const tabs='<div class="switch wildTabs">'+[['all','All'],['caught','Caught · '+n],['missing','Uncaught · '+(wildKeys.length-n)]].map(([k,title])=>'<button data-op="wild-filter" data-key="'+k+'" aria-pressed="'+(wildFilter===k)+'">'+title+'</button>').join('')+'</div>';
 const rows=wildKeys.filter(k=>wildFilter==='all'||S.wild.book[k].caught===(wildFilter==='caught'));
 const cards=rows.map(k=>{
  const [hunt,job,skill,drop]=wildDex[k],v=S.wild.book[k],l=wildRank(k),owned=v.caught,on=ally===k;
  const ratio=l===99?100:100*(v.xp-buddyBase(l))/(buddyBase(l+1)-buddyBase(l));
  const odds=wildOdds(k,true),rate=wildOdds(k,false);
  const catchText=odds===100?'100% on victory':(job?rate+'% work · ':'')+odds+'% hunt';
  const sub=owned?'+'+wildPower(k)+' charged damage · +'+wildRate(k)+'% '+skill:catchText;
  const progress=owned?ratio:100*v.wins/wildLimit(k);
  const status=owned?(on?'IN PARTY':'CAUGHT'):job?'WILD':'HUNT ONLY';
  const info=owned?(l===99?'Max level':fmt(v.xp-buddyBase(l))+' / '+fmt(buddyBase(l+1)-buddyBase(l))+' XP'):odds===100?'Catch on next win':'Guaranteed by win '+wildLimit(k);
  const start=(id,text)=>{
   const why=unavailable(jobs[id]);
   return action(text,'choose',id,!ready||!!why||S.rebirth||!!S.trip).replace('<button ','<button title="'+esc(why||jobs[id].skill+' · '+station(id))+'" ')
  };
  return '<article class="wildCard '+(on?'inParty':owned?'tamed':'')+'">'+
   '<div class="wildHead"><div class="wildFace">'+art(jobs[hunt].img)+'</div><div><small>'+status+'</small><h3>'+wildName(k)+(owned?' · Lv '+l:'')+'</h3>'+sub+'</div></div>'+
   '<div class="track"><i style="width:'+progress+'%"></i></div><div class="wildLine">'+info+'<span>'+fmt(v.wins)+(v.wins===1?' win':' wins')+'</span></div>'+
   '<div class="wildLine">25% · '+goods[drop][0]+'<span>'+fmt(v.drops)+' found</span></div>'+
   '<footer>'+(owned?action(on?'Bench':'Bring','partner',on?'':k,!ready||S.rebirth):'')+(job?start(job,jobs[job].skill):'')+start(hunt,'Hunt · Lv '+foeStats[hunt].level)+'</footer></article>'
 }).join('');
 return head+'<p class="wildNote">Your buddy fights on the first matching task cycle and every third cycle after. A partner with the right specialty helps stop fierce visitors escaping. Hunts risk HP. Each win gives a catch attempt. Catches, XP and loot continue offline.</p>'+tabs+
 '<div class="wildGrid">'+(cards||'<p>'+(n?'Every species collected!':'Your first catch will appear here.')+'</p>')+'</div>'
}
