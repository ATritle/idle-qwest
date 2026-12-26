// Exercise the installed standalone build in a disposable Chrome profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
  p.on('pageerror',e=>{console.log(e.stack?.slice(0,500));errors.push(e.message)});
  p.setDefaultTimeout(9000);
  const state=()=>p.evaluate(()=>__game.state());
  const shot=async n=>{if(process.argv.includes('--shots')){await p.waitForTimeout(250);await p.screenshot({path:'work/'+n+'.jpg'})}};
  await p.addInitScript(()=>{if(localStorage.seed){localStorage['idlequest.crypt3d.v1']=localStorage.seed;localStorage.removeItem('seed')}});
  await p.goto(url.pathToFileURL(path.resolve('outputs/IdleQwest3D.html')).href);
  const base=await state();delete base.world;
  const seed=async(data,sec)=>{
   await p.evaluate(([s,t])=>{localStorage.seed=JSON.stringify({...s,stamp:Date.now()-t*1000,created:Date.now()-(t+50)*1000})},[{...base,rng:191,rewardRng:7912,...data},sec]);
   await p.reload();return state()
  };
  const click=op=>p.locator('[data-op="'+op+'"]').first().click();
  const tab=id=>p.click('[data-op=j-tab][data-key="'+id+'"]');
  const journal=()=>p.click('[data-page=journal]');
  await shot('start');await journal();await shot('empty');await p.keyboard.press('Escape');
  let s=await seed({queue:[['wood',100],['board',50],['mine',50],['tinVein',50],['bar',50]].map(([id,limit])=>({id,limit,done:0})),queueOn:true,energy:86400000},14400);
  const r=s.journal.reports[0];console.log('Report',JSON.stringify(r).slice(0,1000));
  assert.equal(r.gains['goods/log'],100);assert.equal(r.used.log,100);assert.equal(r.used.copperOre,50);assert.equal(r.used.tinOre,50);
  assert.equal(r.tasks.bar,50);assert.equal(r.buddyItems,5);assert.equal(r.gains['goods/bronzeBar'],55);
  assert.equal(r.buddyXP.Cindlet,r.xp);assert.equal(r.before.Cindlet,1);assert.equal(r.levels.Cindlet,17);
  assert.match(await p.locator('#panel').innerText(),/Idlemon finds/);
  assert.equal(r.cycles,300);assert.equal(r.tasks.board,50);assert.equal(r.xp,s.xp);assert.equal(r.xp,100*12+50*(39+15+15+42));
  assert.equal(r.status,'Queue complete');assert.equal(r.work,86400000-s.energy);
  assert.equal(r.deposits,s.pack.deposits);assert.equal(r.first.length,5);
  await shot('report');await click('j-tab');await tab('collection');await shot('collection');
  await p.fill('#jSearch','bronze bar');assert.equal(await p.locator('.jTiles button').count(),1);
  await tab('hunts');await p.fill('#jSearch','Bone Guard');assert.equal(await p.locator('.jHunt').count(),1);await shot('hunts');await tab('achievements');await shot('goals');await click('j-claim');
  const paid=await state();assert(paid.gold>s.gold);assert.equal(await p.locator('.jClaim').count(),0);
  await p.reload();s=await state();assert.equal(s.gold,paid.gold);assert.deepEqual(s.journal,paid.journal);
  await journal();await tab('reports');await p.setViewportSize({width:390,height:844});await shot('phone');
  for(const key of ['reports','collection','achievements','hunts']){
   await tab(key);assert(await p.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1),key);
  }
  await p.keyboard.press('Escape');await shot('topMobile');await p.setViewportSize({width:1440,height:900});
  s=await seed({task:'pack',queue:[{id:'pack',limit:850,done:0}],mode:'idle',queueOn:true,energy:86400000,training:{Magic:44700,Defense:44700},hp:20},14400);
  const battle=s.journal.reports[0];console.log('Waves',battle.waves,'Kills',battle.kills,'Relics',Object.keys(s.relics.found),'items',Object.keys(s.journal.items).length);
  assert.equal(battle.kills,5*battle.waves);assert.equal(battle.gold,s.gold-120);assert.equal(battle.xp,s.tracking.earned);
  assert.equal(battle.gains['gear/ashstaff'],1);
  for(const code of Object.keys(s.relics.found))assert(battle.first.includes('gear/'+code));
  await shot('huntReport');await click('j-claim');assert.equal(await p.locator('.jClaim').count(),0);await click('close');
  s=await seed({queue:[{id:'hunt99',limit:1,done:0}],queueOn:true,rng:1},300);
  assert(s.rebirth&&s.journal.reports[0].dead);
  await p.click('#fallReport');await p.waitForSelector('.jBanner');await shot('deadReport');
  await p.keyboard.press('Escape');assert(await p.isVisible('#respawn'));
  s=await seed({task:'mine',zone:10,mode:'running',energy:35000},600);
  assert.equal(s.journal.reports[0].work,35000);assert.equal(s.energy,0);
  await seed({task:'mine',zone:10,mode:'running',energy:86400000},0);
  // Simulated visibility events exercise tab restoration without an actual hour of sleep.
  const hideFor=ms=>p.evaluate(ms=>{
   const setHidden=hidden=>{Object.defineProperty(document,'hidden',{configurable:true,value:hidden});document.dispatchEvent(new Event('visibilitychange'))};
   setHidden(true);const clock=Date.now;Date.now=()=>clock()+ms;
   setHidden(false);delete document.hidden
  },ms);
  await hideFor(3600000);await p.waitForSelector('.jBanner');const returned=await state();
  assert.equal(returned.journal.reports.length,1);
  assert.equal(returned.journal.reports[0].xp,returned.xp);
  await hideFor(500);await p.waitForSelector('.jBanner');
  await hideFor(7200000);assert.equal((await state()).journal.reports.length,2);
  await p.waitForSelector('.jBanner');assert.match(await p.locator('.jBanner').innerText(),/2H AWAY/i);
  await p.keyboard.press('Escape');
  for(const width of [1440,1280,1120,960,780,390,355]){
   await p.setViewportSize({width,height:844});
   const pos=await p.locator('[data-page=journal]').boundingBox();
   assert(pos.x>=0&&pos.x+pos.width<=width,'Journal button width '+width);
  }
  assert.deepEqual(errors,[]);console.log('PASS mixed queue, report history, collection search, rewards, mobile, combat, death and exhaustion')
 }finally{await browser.close()}
})().catch(e=>{console.log(e.stack.slice(0,850));process.exitCode=1})
