const {chromium}=require("playwright"),fs=require('fs'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(require('path').resolve('outputs/IdleQuest3D.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});let errs=[];
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>{if(errs.length<2)console.log(e.stack?.slice(0,700));errs.push(e.message)});
 p.on('console',msg=>{if(msg.type()==='error'||msg.type()==='warning')console.log(msg.text().slice(0,400))})
 await p.goto(url);assert.equal(errs.length,0);


 const q=()=>p.evaluate(()=>__game.state());
 const base=await q();delete base.world;
 await p.click('#kit');await p.click('[data-op=tab][data-key=forge]');
 await p.click('[data-op=q-supply][data-key=smith0x0]');
 const plan=await p.locator('#panel').innerText();
 assert.match(plan,/Estimated work · 00:04:04/);assert.match(plan,/Smithing [+]84/);
 await p.click('[data-op=q-fill]');
 assert.deepEqual((await q()).queue.map(r=>[r.id,r.limit]),[['mine',2],['tinVein',2],['bar',2],['wood',2],['board',1]]);
 await p.keyboard.press('Escape');
 await p.addInitScript(()=>{if(localStorage.custom){localStorage['idlequest.crypt3d.v1']=localStorage.custom;localStorage.removeItem('custom')}});
 async function offline(rows,secs,changes={}){
  const obj={...base,rewardRng:7912,log:[],created:base.created-5000000,queue:rows.map(([id,limit=0])=>({id,limit,done:0})),queueOn:!!rows.length,mode:'idle',...changes};
  await p.evaluate(([obj,secs])=>localStorage.custom=JSON.stringify({...obj,stamp:Date.now()-secs*1000}),[obj,secs]);
  await p.reload();const s=await q();console.log(s.task,s.mode,s.reason,s.bag,s.energy,s.queue.length,s.combat);
  return s
 }
 const carried=(s,key)=>s.pack.slots.filter(a=>a.key===key).reduce((n,a)=>n+a.n,0);
 const supplies=await offline([['mine',2],['tinVein',2],['bar',2],['wood',2],['board',1]],600);
 assert.equal((supplies.bag.bronzeBar||0)+carried(supplies,'bronzeBar'),2);
 assert.equal(carried(supplies,'board'),1);assert.equal(supplies.xp,207);
 let s=await offline([['wood',4],['board'],['mine',1],['herb',1]],800);
 assert.equal(s.pack.deposits,1);assert.equal(carried(s,'board'),2);assert.equal(carried(s,'copperOre'),1);assert.equal(carried(s,'herb'),1);assert(!s.queueOn);
 assert.equal(s.tracking.earned,s.xp); assert.equal(s.xp,4*12+2*39+15+14);
 for(let i=1;i<s.log.length;i++)assert(s.log[i].stamp<=s.log[i-1].stamp,JSON.stringify(s.log));
 assert.equal((await p.evaluate(()=>JSON.parse(localStorage['idlequest.crypt3d.v1']))).xp,s.xp);
 s=await offline([['wood'],['rest'],['mine',2]],4000,{energy:35000});
 assert.equal(carried(s,'log'),1);assert.equal(carried(s,'copperOre'),2);assert.equal(s.energy,86400000-52000);
 s=await offline([['pack',3]],400,{zone:9,pos:null,rng:191,training:{Magic:44700,Defense:44700},hp:20});
 assert.equal(s.wins,3); assert.equal(s.tracking.tasks.pack.cycles,3);assert.equal(s.tracking.tasks.pack.kills,15);
 assert.equal(s.tracking.earned,30);
 if(await p.isVisible('[data-op=close]'))await p.click('[data-op=close]');
 await p.click('#kit');await p.click('[data-op=tab][data-key=odds]');await p.selectOption('#dropLevel','1');
 console.log((await p.locator('#panel').innerText()).slice(-660));

 await p.keyboard.press('Escape');await p.click('#settings');
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('[data-op=export]')]);const path=await download.path();
 p.on('dialog',async d=>{console.log(d.message());await d.accept()});
 await p.locator('#restore').setInputFiles(path);
 await p.waitForFunction(()=>__game.state().log[0].text==='Save loaded');
 const after=await q();assert.deepEqual(after.pack,s.pack);assert.deepEqual(after.tracking,s.tracking);assert.deepEqual(after.log.slice(1),s.log.slice(0,59));
 assert.equal(after.rewardRng,s.rewardRng);assert.equal(after.rng,s.rng);
 await p.reload();assert.deepEqual((await q()).tracking,s.tracking);
 s=await offline([['hunt99',1]],300,{rng:1});assert(s.rebirth);assert.equal(s.tracking.tasks.hunt99.deaths,1);assert.equal(s.hp,0);assert.equal(s.wins,0);
 assert.deepEqual(errs,[]);console.log('BROWSER PASS')
 }finally{await browser.close()}})().catch(e=>{console.log(String(e.stack).slice(0,850));process.exitCode=1})


