const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>{console.log(e.stack?.slice(0,500));errors.push(e.message)});
 p.setDefaultTimeout(10000);
 const state=()=>p.evaluate(()=>__game.state());
 const shot=async n=>{if(process.argv.includes('--shots')){await p.waitForTimeout(300);await p.screenshot({path:'work/'+n+'.jpg'})}};
 await p.addInitScript(()=>{if(localStorage.seed){localStorage['idlequest.crypt3d.v1']=localStorage.seed;localStorage.removeItem('seed')}});
 await p.goto(url.pathToFileURL(path.resolve('outputs/IdleQuest3D.html')).href);
 const base=await state();delete base.world;
 const seed=async(data,sec)=>{
   delete data.world;
   await p.evaluate(([s,t])=>{localStorage.seed=JSON.stringify({...s,stamp:Date.now()-t*1000,created:Date.now()-(t+50)*1000})},[{...base,...data,rng:191,rewardRng:7912},sec]);
   await p.reload();return state()
 };
 const click=(op,key)=>p.locator('[data-op="'+op+'"]'+(key==null?'':'[data-key="'+key+'"]')).first().click();
 const nav=id=>p.click('nav [data-page='+id+']');
 const close=()=>p.keyboard.press('Escape');

 const fits=async()=>assert(await p.locator('#modal').evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await shot('starter');await click('q-dismiss');await p.reload();
 assert.equal((await state()).intro,'hidden');await nav('skills');await click('q-guide');await shot('guide');await click('q-begin');
 let s=await state();assert(s.queueOn);assert.equal(s.queue.length,3);
 s=await seed(s,900);
 assert.equal(s.slot,'mealshrimp');assert.equal(s.wins,3);assert.equal(s.intro,'finished');
 assert.equal(s.worn[0].code,'ashstaff');assert.equal(s.pack.deposits,3);
 assert.equal(s.journal.reports[0].gains['goods/shrimp'],3);
 await close();await shot('end');await click('q-rewards');await close();
 await nav('skills');await shot('skills');await click('q-expand','fish');await shot('fishing');
 await p.fill('#jobSearch','shrimp');assert.equal(await p.locator('[data-op=q-pick]').count(),1);
 await click('q-pick','netShrimp');await p.selectOption('#stopGoal','level');await p.fill('#planQty','2');await click('q-add');
 assert.equal((await state()).queue[0].level,2);
 await click('q-library');await p.fill('#routeName','Two <shrimp>');await click('q-save');await shot('library');
 assert.match(await p.innerText('#panel'),/Two <shrimp>/);await click('q-library');
 await click('q-remove',0);await click('q-library');await click('q-load',0);
 s=await state();assert.equal(s.queue[0].level,2);assert.equal(s.routes.length,1);assert.equal(s.queue[0].done,0);
 await click('q-start');s=await seed(await state(),3000);
 assert(s.fields.Fishing>=830&&s.fields.Fishing<846);assert(!s.queueOn);assert.equal(s.queue.length,0);
 await close();await nav('queue');await click('q-library');await click('q-preset',0);await shot('preset');
 await click('q-edit',0);await p.fill('#planQty','4');await click('q-add');
 assert.equal((await state()).queue[0].limit,4);
 await click('q-down',0);assert.equal((await state()).queue[0].id,'cookshrimp');
 await close();
 s=await seed({queue:[{id:'wood',limit:4}],queueOn:true,energy:35000},500);
 assert.equal(s.energy,0);assert.equal(s.queue[0].done,1);assert(!s.queueOn);
 s=await seed({queue:[{id:'wood',limit:4},{id:'rest',limit:1},{id:'mine',limit:2}],queueOn:true,energy:35000},4500);
 assert.equal(s.tracking.tasks.wood.cycles,4);assert.equal(s.tracking.tasks.mine.cycles,2);assert.equal(s.queue.length,0);
 await close();await nav('skills');await click('q-book','hunt');await click('q-expand','1');await click('q-more');
 await click('choose','guard');await shot('danger');assert.match(await p.innerText('#panel'),/Defeat stops/);await close();
 await nav('skills');await click('q-pick','pack');await p.selectOption('#stopGoal','fang_pack');await click('q-add');await shot('hunt');
 await p.setViewportSize({width:390,height:800});await fits();await shot('phone');await click('q-library');await fits();await close();
 s=await state();assert.equal(s.queue[0].drop,'fang_pack');
 s=await seed({task:'pack',queue:s.queue,queueOn:true,energy:86400000,training:{Magic:44700,Defense:44700},hp:20},14400);
 assert(s.wins>0&&!s.queue.length);assert.equal(s.tracking.tasks.pack.drops['signature/fang_pack'],1);
 const wins=s.wins;
 s=await seed({...s,queue:[{id:'pack',limit:0,drop:'fang_pack'}],queueOn:true},14400);
 assert(s.wins>wins&&!s.queue.length);assert.equal(s.tracking.tasks.pack.drops['signature/fang_pack'],2);
 await seed({queue:[{id:'mine',limit:2},{id:'rest',limit:1},{id:'wood',limit:1}],queueOn:true,mode:'running',task:'mine',zone:10},1);
 await nav('queue');await click('q-skip');assert.equal((await state()).queue[0].id,'rest');
 assert.deepEqual(errors,[]);
 console.log('PASS first expedition, discovery, templates, edits, level & repeat relic goals, risk preview, energy recovery, skip and narrow screens');
 }finally{await browser.close()}
})();
