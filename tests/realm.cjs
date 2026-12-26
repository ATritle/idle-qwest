// Two independent Chrome profiles and a disposable realm database.
const {chromium}=require('playwright'),{createRealm}=require('../realm.cjs');
const assert=require('node:assert/strict'),{randomBytes}=require('node:crypto'),path=require('node:path');
(async()=>{
 const file=path.resolve('work','realm-test-'+randomBytes(6).toString('hex')+'.sqlite');
 const server=createRealm({file});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({channel:'chrome'}),errors=[];
 try{
  const password=randomBytes(18).toString('hex');
  async function client(){
   const p=await browser.newPage({viewport:{width:1440,height:900}});
   p.setDefaultTimeout(14000);
   p.on('pageerror',e=>{console.log(e.stack.slice(0,350));errors.push(e.message)});
   p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,140))});
   await p.goto(url);await p.waitForSelector('#realmButton');return p
  }
  const shot=async(p,n)=>{if(process.argv.includes('--shots'))await p.screenshot({path:'work/'+n+'.jpg'})};
  async function login(p,name,register){
   await p.click('#realmButton');
   if(register)await p.click('#realmSwitch');
   await p.fill('[name=handle]',name);await p.fill('[name=pass]',password);
   await Promise.all([p.waitForEvent('load'),p.click('#realmForm [type=submit]')]);
   await p.waitForFunction(()=>window.__game?.state().name!=='Rowan'&&document.querySelector('#realmButton')?.title.startsWith('@'))
  }
  const state=p=>p.evaluate(()=>__game.state());
  const a=await client();await login(a,'Briar',true);console.log('Account A', (await state(a)).name);
  const b=await client();await login(b,'Aldric',true);
  await a.waitForFunction(()=>__game.state().world.nearby.length===1);
  await b.waitForFunction(()=>__game.state().world.nearby.length===1);
  console.log('Remote character',(await state(a)).world.nearby);
  await b.click('#player');await b.locator('input[name=primary][value="2"]').check({force:true});
  await b.click('[data-pick=trainer][data-index="3"]');
  await b.click('[data-pick=coat][data-index="6"]');
  await b.click('#renameform .save');await a.waitForFunction(()=>__game.state().world.nearby[0]?.kind===2&&__game.state().world.nearby[0]?.buddy===null);
  await a.waitForTimeout(700);await shot(a,'shared');await a.click('#realmButton');await shot(a,'roster');await a.click('[data-locate]');
  await b.evaluate(()=>__game.act('enqueue',{id:'mine',limit:20}));
  await b.evaluate(()=>__game.act('startQueue'));
  await b.waitForFunction(()=>__game.state().zone===10);
  await a.waitForFunction(()=>__game.state().world.nearby.length===0);
  console.log('Changed maps');
  await a.evaluate(()=>__game.act('task','mine'));
  await a.waitForFunction(()=>__game.state().world.nearby[0]?.held==='mine',null,{timeout:60000});
  await a.waitForFunction(()=>__game.state().mode==='running',null,{timeout:60000});
  await shot(a,'miners');console.log('Two mining rigs');
  await a.setViewportSize({width:390,height:844});await a.click('#realmButton');await shot(a,'mobile');
  assert(await a.locator('#realmDialog').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
  await a.click('#realmClose');
  await b.waitForFunction(()=>__game.state().wild.active==='scorpion',null,{timeout:60000});
  await a.waitForFunction(()=>__game.state().world.nearby[0]?.partner==='scorpion');
  await b.click('#wildBadge');await b.click('.inParty [data-op="partner"]');
  await a.waitForFunction(()=>!__game.state().world.nearby[0]?.partner);
  await b.keyboard.press('Escape');await b.click('#denBadge');
  await b.click('[data-op=den-pick]');await b.click('[data-op=den-send]');
  await b.waitForFunction(()=>__game.state().sanctuary.length===1);
  await b.click('[data-op=den-recall]');await b.waitForFunction(()=>__game.state().sanctuary.length===0);
  await b.keyboard.press('Escape');await b.click('#wildBadge');
  await b.click('[data-op="partner"][data-key="scorpion"]');
  await b.waitForFunction(()=>__game.state().world.partner==='scorpion');
  await b.keyboard.press('Escape');
  await b.click('#realmButton');await b.click('#realmOut');
  await b.waitForFunction(()=>document.querySelector('#realmButton')?.textContent==='Sign in');
  assert.equal((await state(b)).name,'Rowan');
  const c=await client();await login(c,'Aldric',false);
  const s=await state(c);assert.deepEqual([s.look.trainer,s.look.coat],[3,6]);assert.equal(s.name,'Aldric');assert.equal(s.zone,10);assert.equal(s.queue[0].limit,20);
  assert.equal(s.wild.active,'scorpion');
  assert.equal((await state(a)).queue.length,0);
  assert.deepEqual(errors,[]);
  console.log('PASS accounts, two-player rendering, locate, map isolation, sign-out, separate device, queue restore')
 }finally{await browser.close();server.close()}
})()
