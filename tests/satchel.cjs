const {chromium}=require("playwright"),fs=require('fs'),assert=require('node:assert/strict');
const url=require('url').pathToFileURL(require('path').resolve('outputs/IdleQwest3D.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});let errs=[];
 try{
 const p=await browser.newPage({viewport:{width:1440,height:900}});
 p.setDefaultTimeout(5000);
 p.on('pageerror',e=>{if(errs.length<2)console.log(e.stack?.slice(0,700));errs.push(e.message)});
 p.on('console',msg=>{if(msg.type()==='error'||msg.type()==='warning')console.log(msg.text().slice(0,400))})
 await p.goto(url);
 const state=()=>p.evaluate(()=>{let s=window.__game.state();return [s.task,s.mode,s.energy,s.xp,s.wins,s.progress,s.world]});
 const snap=async (name='iso')=>{await p.waitForTimeout(900);await p.screenshot({path:'work/'+name+'.png'});console.log(await state())};
 const q=()=>p.evaluate(()=>__game.state());
 
const b=await q();delete b.world;
const slots=['shrimp','frog','fish','board','log','blade','cap','tinOre','ore','copperOre'].map((key,i)=>({kind:'goods',key,n:i+1}));
await p.addInitScript(()=>{if(localStorage.custom){localStorage['idlequest.crypt3d.v1']=localStorage.custom;localStorage.removeItem('custom')}});
async function start(change={},ago=0){
 const s={...b,created:b.created-86400000,log:[],pack:{slots},...change};
 await p.evaluate(([s,ago])=>localStorage.custom=JSON.stringify({...s,stamp:Date.now()-ago}),[s,ago]);await p.reload();await p.waitForTimeout(530);
 if(await p.isVisible('[data-op=close]'))await p.click('[data-op=close]')
}
const screen=async name=>p.screenshot({path:'work/'+name+'.png'});
await start();await screen('beforebag');assert(await p.evaluate(()=>{const b=document.getElementById('satchel').getBoundingClientRect();return document.elementFromPoint(b.x+10,b.y+10)?.closest('#satchel')!=null}));
console.log(await p.locator('#satchel').boundingBox());
await p.click('#satchel',{timeout:2000});await screen('bagview');await p.click('[data-op=bank]');
await p.waitForTimeout(1900);await screen('bankwalk');await p.waitForTimeout(3600);await screen('bankidle');
let s=await q();console.log(s.zone,s.pack,s.bag,s.world.portals);
assert.equal(s.zone,19);assert.equal(s.pack.slots.length,0);assert.equal(s.bag.copperOre,10);
await start({task:'mine',mode:'running',zone:10,progress:7000});
await p.click('#satchel');await p.click('[data-op=bank]');
s=await q();console.log('travel',s.trip,s.progress);await p.waitForTimeout(1200);await p.reload();await p.waitForTimeout(4800);s=await q();console.log('returned',s.zone,s.mode,s.task,s.progress,s.pack);assert.equal(s.zone,10);assert.equal(s.mode,'running');assert(s.progress>=7000);
const full=Array.from({length:15},(_,i)=>({kind:'goods',key:'copperOre',n:i===14?9:10}));
await start({task:'mine',mode:'running',zone:10,progress:25700,pack:{slots:full}});
s=await q();console.log('automatic',s.zone,s.trip);await p.waitForTimeout(5200);s=await q();console.log(s.zone,s.mode,s.bag,s.progress,s.pack);assert.equal(s.bag.copperOre,150);assert.equal(s.mode,'running');
await start({task:'wood',mode:'running',zone:9,progress:4900,pack:{slots:slots.slice(0,5)}});
await p.click('#place');await p.click('[data-region="19"]');await p.click('[data-op="bank"]');
await p.waitForFunction(()=>!__game.state().trip,null,{timeout:11000});s=await q();assert.equal(s.zone,9);assert.equal(s.task,'wood');assert.equal(s.mode,'running');assert.equal(s.bag.log,5);
await start({task:'mine',mode:'running',zone:10,progress:25700,pack:{slots:full},queueOn:true,queue:[{id:'mine',place:10,limit:1,done:0},{id:'tinVein',place:10,limit:2,done:0}]},120000);
s=await q();console.log('queued handoff',s.bag,s.pack,s.reason);assert(!s.queueOn);assert.equal(s.bag.copperOre,150);assert.equal(s.pack.slots[0].key,'tinOre');assert.equal(s.pack.slots[0].n,2);
await p.setViewportSize({width:390,height:844});await p.click('#satchel');await screen('mobilePack');assert.equal(await p.locator('.pocket').count(),15);
assert.deepEqual(errs,[]);console.log('PASS')
}finally{await browser.close()}})().catch(e=>{console.log(String(e.stack).slice(0,650));process.exitCode=1})

