const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1280,height:850},reducedMotion:'no-preference'});
  const errors=[];p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  const go=async()=>p.goto(url.pathToFileURL(path.resolve('outputs/IdleQuest3D.html')).href);
  p.setDefaultTimeout(6500);
  await go();
  const state=()=>p.evaluate(()=>__game.state());
  const base=await state();delete base.world;
  const kit=async()=>{await p.click('#kit');await p.click('[data-key=relics]')};
  const click=op=>p.locator('[data-op='+op+']').first().click();
  const seed=async data=>{
   await p.addInitScript(v=>{if(localStorage.stageSave){localStorage['idlequest.crypt3d.v1']=JSON.stringify({...JSON.parse(localStorage.stageSave),stamp:Date.now()});localStorage.removeItem('stageSave')}},null);
   await p.evaluate(x=>localStorage.stageSave=JSON.stringify(x),{...base,...data});await p.reload();
  };
  await kit();
  await p.selectOption('#relicKind','Mining');
  assert.match(await p.locator('.rPower').innerText(),/Mining/);
  await click('r-pin');assert((await state()).relics.pin);
  await click('loot');assert.match(await p.locator('#panel').innerText(),/Gem finder/);
  await p.keyboard.press('Escape');
  const a={slot:0,rank:3,code:'fang_pack',plus:0,from:'pack'};
  await seed({worn:[a,...base.worn.slice(1)],bag:{remains_pack:13},relics:{found:{fang_pack:{ms:7200000,rank:0,first:20}}}});
  await kit();await click('r-up');await click('r-up');await click('r-socket');
  assert.equal((await state()).relics.socket,'fang_pack');
  const shot=async n=>{if(process.argv.includes('--shots'))await p.screenshot({path:'work/'+n+'.jpg'})};
  await shot('relic');await p.setViewportSize({width:390,height:844});
  await p.waitForTimeout(320);await shot('mobile');
  assert(await p.locator('#modal').evaluate(e=>e.scrollWidth<=e.clientWidth+2));
  await p.keyboard.press('Escape');await p.reload();assert.equal((await state()).relics.socket,'fang_pack');
  await p.setViewportSize({width:1280,height:850});
  await seed({mode:'running',task:'mine',zone:10,progress:13500,fields:{...base.fields,Mining:130344310},tools:{mine:'ironPick'},ownedTools:['ironPick'],reduced:false});
  await p.waitForSelector('.doubleUp');await shot('double');
  const message=await p.locator('.loot').last().innerText();assert.match(message,/DOUBLE UP!/);assert.match(message,/30 XP/);
  assert.equal((await state()).tracking.tasks.mine.bonus,1);
  assert.deepEqual(errors,[]);console.log('PASS filters, tracking, drop link, upgrades, memory, mobile fit and Double Up')
 }finally{await browser.close()}
})().catch(e=>{console.log(e.stack.slice(0,700));process.exitCode=1})
