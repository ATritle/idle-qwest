// Inspect the field encounter, automatic capture and party controls in Chrome.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1320,height:820},reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>{console.error(e.stack.slice(0,550));errors.push(e.message)});
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,123))});
  await page.addInitScript(()=>{
   const epoch=Date.now();let clock=0,next;Date.now=()=>epoch+clock;
   if(localStorage.nextScene){
    const scene=JSON.parse(localStorage.nextScene);
    localStorage['idlequest.crypt3d.v1']=JSON.stringify({...scene,stamp:epoch-(scene.awayMs||0)});
    localStorage.removeItem('nextScene')
   }
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='frame'?(next=fn,0):raf(fn);
   window.stepGame=dt=>{
    next(1000+(clock+=dt));
    const {world:{moving,buddy},pos,mode}=__game.state();
    return {moving,...buddy,player:pos,mode}
   }
  });
  await page.goto(url);
  const base=await page.evaluate(()=>__game.state());delete base.world;
  const step=(dt=100)=>page.evaluate(n=>stepGame(n),dt);
  const scene={...base,zone:10,task:'mine',mode:'running',intro:'hidden',pos:null,target:null,progress:0,
   look:{...base.look,primary:2,classic:0,trainer:1,buddy:1,coat:1,chosen:1},rng:1};
  await page.evaluate(s=>localStorage.nextScene=JSON.stringify(s),scene);await page.reload();await step();
  const state=()=>page.evaluate(()=>__game.state());
  await page.mouse.move(620,410);for(let i=0;i<12;i++)await page.mouse.wheel(0,-120);
  await step(16400);
  for(let i=0;i<35;i++)await step(100);
  const spar=await state();
  assert(await page.locator('#wildTag').isVisible());
  assert.match(await page.locator('#wildTag').innerText(),/Barbtail/);
  await page.screenshot({path:'work/wild-spar.png'});
  assert.equal(spar.world.sparring,'scorpion');assert(!spar.world.buddy);assert(spar.world.casts.buddy);
  await step(6000);await step(190);await step();
  assert.match(await page.locator('.wildCatch').innerText(),/Caught Barbtail/);
  await page.waitForTimeout(300);await page.screenshot({path:'work/wild-team.png'});
  const caught=await state();
  assert.equal(caught.wild.active,'scorpion');assert.equal(caught.world.partner,'scorpion');
  assert.equal(caught.mode,'running');assert.equal(caught.wild.book.scorpion.wins,1);
  assert.equal(caught.world.buddy.name,'Barbtail');assert(!caught.idlemon);
  await page.click('#player');assert.equal(await page.locator('[data-pick=buddy]').count(),0);
  await page.screenshot({path:'work/den-trainer.png'});await page.keyboard.press('Escape');
  await page.click('#denBadge');
  await page.click('[data-op=den-bench]');await step();
  await page.click('[data-op=den-pick]');await page.click('[data-op=den-send]');
  await step(80000);
  assert.equal((await state()).sanctuary[0].done,1);
  await page.click('[data-op=den-collect]');assert.equal((await state()).bag.copperOre,1);
  await page.click('[data-op=den-recall]');await page.keyboard.press('Escape');
  await page.click('#wildBadge');await page.click('[data-op=partner]');await step();await page.waitForTimeout(220);
  await page.screenshot({path:'work/wild-book.png'});
  assert.equal(await page.locator('.wildTotal').innerText(),'1 / 16');
  assert.equal(await page.locator('.wildCard').count(),16);
  await page.click('[data-op="wild-filter"][data-key="caught"]');
  assert.equal(await page.locator('.wildCard').count(),1);
  await page.click('[data-op="partner"]');await step();
  assert.equal((await state()).world.partner,null);
  await page.click('[data-op="partner"]');await step();
  assert.equal((await state()).world.partner,'scorpion');
  await page.setViewportSize({width:390,height:844});
  await page.waitForTimeout(150);
  assert(await page.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.click('.wildCard [data-key="hunt6"]');
  assert(await page.locator('#modal').innerText().then(t=>t.includes('Hunt preview')));
  await page.keyboard.press('Escape');
  const sample=await state();delete sample.world;
  for(const k of ['wolf','imp','crab','stag','drake'])Object.assign(sample.wild.book[k],{caught:true,wins:3,xp:439});
  sample.bag.fish=24;sample.bag.log=48;
  await page.evaluate(s=>localStorage.nextScene=JSON.stringify(s),sample);await page.reload();await step();
  await page.click('#denBadge');
  for(const k of ['wolf','imp','crab']){
   await page.click('[data-op=den-pick][data-key="'+k+'"]');
   await page.click('[data-op=den-send][data-key$=max]')
  }
  await step(229000);
  assert.equal((await state()).sanctuary.length,3);
  assert(await page.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await page.setViewportSize({width:1320,height:860});await step();await page.waitForTimeout(250);
  await page.locator('#modal').evaluate(el=>el.scrollTop=0);
  await page.screenshot({path:'work/sanctuary.png'});
  const away=await state();delete away.world;away.mode='idle';away.progress=0;
  for(const w of away.sanctuary)w.start=Date.now()-3600000;
  await page.evaluate(s=>{localStorage.nextScene=JSON.stringify({...s,awayMs:3320000})},away);
  await page.reload();await step();
  assert((await state()).journal.reports[0].den>0);
  assert.match(await page.locator('#modal').innerText(),/Sanctuary/);
  assert.deepEqual(errors,[]);
  console.log('PASS spar, automatic capture, field partner, filters, phone layout and hunt warning')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
