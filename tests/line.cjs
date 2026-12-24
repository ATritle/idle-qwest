'use strict';
const {chromium}=require('playwright'),assert=require('node:assert/strict'),{randomBytes}=require('node:crypto');
const {createRealm}=require('../realm.cjs'),{setupInvites}=require('../invitations.cjs');
const {DatabaseSync}=require('node:sqlite');
(async()=>{
 let now=Date.now();const file='work/wait-'+randomBytes(6).toString('hex')+'.sqlite';
 const server=createRealm({file,clock:()=>now,inviteOnly:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port,db=new DatabaseSync(file),codes=setupInvites(db);
 const browser=await chromium.launch({channel:'chrome'}),errors=[];
 const pass=randomBytes(16).toString('hex');
 try{
  async function join(name){
   let cookie='',seq=0;
   const post=async(path,data)=>{
    const resp=await fetch(url+path,{method:'POST',headers:{cookie,origin:url,'content-type':'application/json'},body:JSON.stringify(data)});
    if(!cookie)cookie=resp.headers.get('set-cookie').split(';')[0];
    assert(resp.ok);return resp.json()
   };
   await post('/register',{name,pass,invite:codes.issue()});
   const page=await (await fetch(url,{headers:{cookie}})).text(),{id,tab}=JSON.parse(page.match(/const realmBoot=(.*),account=realmBoot/)[1]).user;
   const act=(op,key)=>op==='pulse'?post('/pulse',{id,tab}):post('/action',{id,tab,seq:++seq,command:{op,key}});
   await act('start','mine');return act
  }
  const workers=[];for(const name of ['Briar','Ezra','Lune'])workers.push(await join(name));
  now+=15000;
  const p=await browser.newPage({viewport:{width:1440,height:900}});
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,400))});
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,190))});
  p.setDefaultTimeout(16000);
  await p.goto(url);await p.click('#realmButton');await p.click('#realmSwitch');
  await p.fill('[name=invite]',codes.issue());await p.fill('[name=handle]','Ashen');await p.fill('[name=pass]',pass);
  await Promise.all([p.waitForEvent('load'),p.click('#realmForm [type=submit]')]);
  await p.waitForFunction(()=>window.__game?.state().name==='Ashen');
  await p.click('nav [data-page=skills]');await p.fill('#jobSearch','Copper Ore');await p.click('[data-op=q-pick][data-key=mine]');
  await p.fill('#planQty','1');await p.click('[data-op=q-add]');await p.click('[data-op=q-start]');
  await p.waitForFunction(()=>__game.state().zone===10);now+=14000;for(const worker of workers)await worker('pulse');
  await p.waitForSelector('#explainer.inLine');await p.waitForTimeout(700);
  const state=()=>p.evaluate(()=>__game.state());
  assert.equal((await state()).waiting.position,1);
  const snap=async name=>{if(process.argv.includes('--shots'))await p.screenshot({path:'work/'+name+'.jpg'})};
  await snap('line');
  now+=25000;
  await p.waitForTimeout(1300);assert.equal((await state()).energy,3600000);
  await workers[0]('stop');for(const worker of workers)await worker('pulse');
  await p.waitForFunction(()=>__game.state().mode==='running');
  await p.waitForTimeout(750);await snap('active');
  now+=27000;
  await p.waitForFunction(()=>__game.state().queue.length===0);
  const s=await state();assert.equal(s.xp,15);assert.equal(s.pack.slots[0].key,'copperOre');
  assert.equal(s.energy,3600000-26000);
  await p.click('nav [data-page=market]');await p.click('[data-op=tonic]');
  await p.waitForFunction(()=>__game.state().gold===85);
  await p.keyboard.press('Escape');await p.reload();
  assert.equal((await state()).gold,85);
  assert.deepEqual(errors,[]);
  console.log('PASS invited Chrome player, activity UI, full site, idle wait, promotion, exactly one rewarded cycle and persistent purchases')
 }finally{await browser.close();db.close();server.close()}
})();
