'use strict';
const {chromium}=require('playwright'),{createRealm}=require('../realm.cjs');
const {DatabaseSync}=require('node:sqlite'),{randomBytes}=require('node:crypto');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const file=path.resolve('work','ops-ui-'+randomBytes(6).toString('hex'),'realm.sqlite');
 const server=createRealm({file,inviteOnly:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port,db=new DatabaseSync(file);
 const browser=await chromium.launch({channel:'chrome'}),errors=[];
 try{
  const admin=await browser.newPage({viewport:{width:1320,height:860}}),user=await browser.newPage({viewport:{width:1280,height:800}});
  for(const p of [admin,user]){p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(e.message))}
  admin.on('dialog',d=>d.accept());
  await admin.goto(url+'/admin');await admin.fill('#pass',require('../admin.cjs').issue(db));await admin.click('#login button');
  const go=k=>admin.click('nav [data-to="'+k+'"]');
  await go('Invitations');await admin.click('[data-op=create]');
  await admin.waitForSelector('#code');const invite=await admin.innerText('#code');
  await admin.click('#hide');
  await user.goto(url);await user.click('#realmButton');await user.click('#realmSwitch');
  await user.fill('[name=invite]',invite);await user.fill('[name=handle]','Bracken');await user.fill('[name=pass]',randomBytes(16).toString('hex'));
  await Promise.all([user.waitForEvent('load'),user.click('#realmForm [type=submit]')]);
  await user.waitForFunction(()=>window.__game?.state().name==='Bracken');
  await user.click('#realmButton');await user.click('#reportBug');
  await user.fill('textarea','Mining report <img src=x> & gold');await user.click('#bugForm button[type=submit]');
  await user.waitForSelector('text=Report #1 received');await user.click('#backRoster');await user.click('#realmClose');
  await admin.reload();await admin.waitForSelector('[data-op=inspect]');
  await admin.screenshot({path:'work/Dashboard.jpg',quality:90});
  await go('Players');await admin.click('[data-op=inspect]');await admin.waitForSelector('dialog[open]');await admin.click('#close');
  await go('Reports');assert.equal(await admin.locator('article img').count(),0);
  await admin.selectOption('[data-case]','Resolved');await admin.waitForFunction(()=>document.querySelector('option[selected]')?.value==='Resolved');
  await admin.setViewportSize({width:375,height:810});
  for(const k of ['Overview','Players','Reports','Invitations','Server']){
   await go(k);assert(await admin.evaluate(()=>document.body.scrollWidth<=innerWidth),k)
  }
  await admin.click('[data-op=backup]');await admin.waitForSelector('text=Backup saved and verified.');
  await admin.click('[data-op=maintenance]');await admin.waitForSelector('text=Reopen realm');
  await user.waitForSelector('text=Realm under maintenance');
  await admin.click('[data-op=maintenance]');await admin.waitForSelector('text=Start maintenance');
  await user.waitForFunction(()=>window.__game?.state().name==='Bracken',null,{timeout:30000});
  await admin.click('#signout');await admin.waitForSelector('#login');
  assert.deepEqual(errors,[]);console.log('PASS Chrome admin login, invite signup, report, inspection, safe rendering, mobile layouts, backup, maintenance and automatic return')
 }finally{await browser.close();db.close();server.close()}
})()
