// Idle Quest production pacing. Apply once after every source and recipe is
// registered. XP is constant per successful cycle, regardless of who supplied it.
const hourlyTargets=[[1,2050],[5,2850],[10,4050],[15,5350],[20,6500],[30,9200],
 [40,12700],[50,17200],[60,22600],[70,29200],[80,36500],[90,45800],[99,55000]];
function workRate(level){
 for(let i=1;i<hourlyTargets.length;i++){
  const [a,x]=hourlyTargets[i-1],[b,y]=hourlyTargets[i];
  if(level<=b)return x+(y-x)*(level-a)/(b-a)
 }
 return hourlyTargets.at(-1)[1]
}
const rawSites={gem:'crystal',slate:'quarry',resin:'sap',lens:'cut',ward:'bonework',cloth:'weave',cap:'mushroom',lily:'lily'};
const huntMaterials={bone:'Bone Guard',silk:'Veil Priest',sigil:'Mire Slimes'};
// One dependency walk for balancing, the materials planner and route audits.
// Consume stock once, count whole batches and retain surplus and byproducts.
function productionPlan(recipe,levelFor,stock={}){
 const steps=new Map(),manual={},balances={...stock};
 function collect(key,n){
  const used=min(balances[key]||0,n);
  balances[key]=(balances[key]||0)-used;n-=used;
  if(!n)return;
  let id=sources[key];
  if(!id&&rawSites[key]){
   const site=rawSites[key],level=levelFor(fields[site]);
   id=workChoices(site).filter(k=>jobs[k].required<=level).at(-1)
  }
  if(!id){manual[key]=(manual[key]||0)+n;return}
  const t=jobs[id],count=Math.ceil(n/(key===t.side?1:t.yield||1));
  for(const [input,q] of Object.entries(t.needs))collect(input,count*q);
  steps.set(id,(steps.get(id)||0)+count);
  balances[t.out]=(balances[t.out]||0)+count*(t.yield||1);
  if(t.side)balances[t.side]=(balances[t.side]||0)+count;
  balances[key]-=n
 }
 for(const [key,n] of Object.entries(recipe))collect(key,n);
 return {steps:[...steps],manual}
}
// Expected timed attempts for a finite number of successes. A bonus on
// the last requested cycle can't overshoot a queue or consume extra stock.
function workAttempts(count,p){
 if(!count)return 0;
 return count/(1+p)+p*(1-(-p)**count)/(1+p)**2
}
function routeWork(steps,levelFor){
 const live=!levelFor;
 const xp={};let ms=0;
 for(const [id,n] of steps){
  const t=jobs[id],field=fields[id],lv=live?fieldRank(t):max(t.required,levelFor(field));
  const chance=live?repeatChance(t):t.tool||!t.xp?0:max(0,lv-t.required);
  ms+=workAttempts(n,chance/100)*(live?duration(t):workDuration(t.sec,lv,false));
  xp[field]=(xp[field]||0)+t.xp*n
 }
 return {ms,xp}
}
function balanceWork(){
 const work=Object.values(jobs).filter(t=>fields[t.id]&&!t.alias);
 const even=seconds=>max(10,2*round(seconds/2));
 // Keep original base times for one-time migration of an unfinished cycle.
 for(const t of work)t.previousSeconds=t.sec;
 const secondsById={bar:32,smeltIron:42,smeltSilver:34,smeltSteel:62,smeltGold:40,
  smeltMithril:92,smeltAdamant:148,smeltProgrite:218,smeltStar:292,
  board:32,twistCord:40,pot:66,netShrimp:28,blade:82};
 for(const t of work){
  const id=t.id,k=siteKey(id),n=t.required;
  let sec=secondsById[id]||t.sec;
  if(['crystal','quarry','sap','lily','mushroom'].includes(k)){
   t.yield=1+floor(n/25);
   sec=jobs[k].previousSeconds+floor(n*.42)
  }
  // A processing cycle spends exactly one recipe. Higher mastery pays XP,
  // while extra copies still use the normal material-consuming Double Up.
  if(['blade','incense','brew','cut','weave','bonework','pot'].includes(k)&&!t.tool&&!brews[id]){
   const baseTime={blade:82,incense:86,brew:82,cut:92,weave:80,bonework:48,pot:66}[k];
   t.yield=1;sec=baseTime+floor(n/5)
  }
  if(t.tool)sec=min(360,sec+floor(n*1.5));
  if(k==='food')sec=26+floor(n/5)+(id==='cookpyreshell'?22:0);
  t.sec=even(sec);
  if(!Object.keys(t.needs).length){
   const factor=({wood:.97,sap:.91,quarry:.94,crystal:.93,lily:.92,mushroom:.95,plumes:.93})[k]||1;
   t.xp=id==='waterVial'?0:max(1,round(workRate(n)*factor*workDuration(t.sec,n,false)/3600000))
  }
 }
 // Price batches of 100 to amortize surplus inputs, including bait. Only
 // same-skill intermediate XP offsets the final award. Limit stockpiling gains.
 const ready=new Set();
 function price(t){
  if(ready.has(t.id)||!Object.keys(t.needs).length)return;
  const n=t.required,field=fields[t.id],at=()=>n;
  const batch=Object.fromEntries(Object.entries(t.needs).map(([k,v])=>[k,v*100]));
  const {steps,manual}=productionPlan(batch,at);
  for(const [id] of steps)price(jobs[id]);
  const input=routeWork(steps,at),bench=workDuration(t.sec,n,false)/1000;
  // Bone and silk cannot be gathered at a station. Use a modest allowance
  // for sourcing them, never award XP based on a rare-drop jackpot.
  const hunt=(manual.bone||0)*4+(manual.silk||0)*30;
  const prep=(input.ms/1000+hunt)/100;
  const paid=(input.xp[field]||0)/100;
  const factor=['brew','incense'].includes(siteKey(t.id))?.92:1;
  const rate=workRate(n)*factor/3600;
  const award=rate*(bench+.83*prep)-paid;
  t.xp=max(1,round(clamp(award,rate*bench,rate*bench*2.3)));
  ready.add(t.id)
 }
 for(const t of work)price(t);
 for(const t of Object.values(jobs))if(t.alias){
  const source=jobs[t.alias];
  Object.assign(t,{sec:source.sec,xp:source.xp,yield:source.yield,needs:source.needs,previousSeconds:source.previousSeconds})
 }
}
balanceWork();
