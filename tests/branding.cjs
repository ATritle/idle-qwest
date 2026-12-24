'use strict';
require('../build.cjs');
const {chromium}=require('playwright');
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const {randomBytes}=require('node:crypto');
const file=path.resolve('work','brand-'+randomBytes(6).toString('hex'),'realm.sqlite');
const server=require('../realm.cjs').createRealm({file,automatic:false});
(async()=>{
 const b=await chromium.launch({channel:'chrome'});
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  const base='http://127.0.0.1:'+server.address().port;
  const p=await b.newPage(),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.setDefaultTimeout(12000);
  for(const url of [base,base+'/admin',...['IdleQwest3D','IdleQwest'].map(k=>pathToFileURL(path.resolve('outputs',k+'.html')).href)]){
   await p.goto(url);
   assert.match(await p.title(),/^Idle Qwest · /);
   assert.equal(await p.locator('.brand').evaluate(node=>node.textContent.trim().startsWith('Idle Qwest')),true);
   assert(await p.locator('.brand img').evaluate(img=>img.complete&&img.naturalWidth>0));
   assert.match(await p.locator('link[rel=icon]').getAttribute('href'),/^data:image\/svg\+xml/);
   for(const width of [1440,1024,390,360]){
    await p.setViewportSize({width,height:820});
    const visible=await p.locator('.brand').evaluate(el=>{
     const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&el.scrollWidth<=el.clientWidth+2
    });
    assert(visible,url+' at '+width+'px');
   }
   if(url===base)await p.screenshot({path:'work/phone-brand.jpg'})
  }
  assert.deepEqual(errors,[]);console.log('PASS branded titles, crests, favicons and responsive headers on both offline games, local realm and dashboard')
 }finally{await b.close();server.close()}
})();
