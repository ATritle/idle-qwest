const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1350,height:850}}),errors=[];
  p.setDefaultTimeout(10000);
  p.on('pageerror',err=>{if(!errors.length)console.log(err.stack.slice(0,640));errors.push(err.message)});
  p.on('console',m=>{if(m.type()==='error')console.log(m.text().slice(0,300))});
  await p.addInitScript(()=>{
   if(localStorage.nextScene){
    localStorage['idlequest.crypt3d.v1']=JSON.stringify({...JSON.parse(localStorage.nextScene),stamp:Date.now()});
    localStorage.removeItem('nextScene')
   }
  });
  await p.goto(url);
  const state=()=>p.evaluate(()=>__game.state());
  const base=await state();delete base.world;
  require('node:fs').mkdirSync('work',{recursive:true});
  await p.click('#portrait');
  await p.screenshot({path:'work/Trainer.png'});
  assert.equal(await p.locator('.lineup canvas').count(),4);
  await p.click('[data-pick=trainer][data-index="1"]');
  await p.click('[data-pick=coat][data-index="4"]');
  await p.click('#renameform .save');await p.reload();
  const saved=await state();
  assert.deepEqual([saved.look.trainer,saved.look.coat,saved.world.buddy],[1,4,null]);
  delete saved.world;
  const equip=(k,s)=>({...s,wild:{book:{[k]:{wins:2,caught:true,xp:999}},active:k}});
  await p.evaluate(s=>localStorage.nextScene=JSON.stringify(s),equip('wolf',saved));await p.reload();
  await p.mouse.move(630,440);for(let j=0;j<11;j++)await p.mouse.wheel(0,-120);
  await p.waitForTimeout(450);
  await p.screenshot({path:'work/TrainerWorld.png'});
  const before=await state();
  await p.evaluate(({x,z})=>__game.act('move',{x:x-5,z:z+1}),before.pos);
  await p.waitForFunction(start=>{
   const {world:{buddy:b,moving},pos}=__game.state();
   return !moving&&Math.hypot(b.x-start.x,b.z-start.z)>2&&Math.hypot(b.x-pos.x,b.z-pos.z)<1.7
  },before.world.buddy);
  console.log('Buddy follows trainer');
  await p.setViewportSize({width:390,height:844});await p.click('#portrait');
  assert(await p.locator('#modal').evaluate(d=>d.scrollWidth<=d.clientWidth+1));
  await p.screenshot({path:'work/TrainerMobile.png'});await p.click('#close');
  await p.setViewportSize({width:1350,height:850});
  for(let i=0;i<4;i++){
   const scene={...base,zone:0,task:'guard',mode:'running',intro:'hidden',pos:null,target:null,progress:0,battle:{id:'guard',index:0,hp:8,stage:0,wait:2800},look:{...base.look,primary:2,classic:0,trainer:i,buddy:i,coat:i,chosen:1},rng:1};
   await p.evaluate(s=>localStorage.nextScene=JSON.stringify(s),equip(['wolf','crab','imp','scorpion'][i],scene));await p.reload();
   await p.mouse.move(630,440);for(let j=0;j<11;j++)await p.mouse.wheel(0,-120);
   await p.waitForFunction(()=>__game.state().world.buddy?.attacks>0);
   await p.screenshot({path:'work/Team'+i+'.png',clip:{x:300,y:104,width:750,height:621}})
   const snapshot=await state();console.log(snapshot.world.buddy);
   assert(snapshot.world.buddy.attacks>0);
   assert.equal(snapshot.world.bowDrawn,false)
  }
  await p.click('#portrait');await p.click('[data-team-mode="1"]');await p.click('#renameform .save');
  await p.waitForFunction(()=>!__game.state().world.buddy);
  await p.click('#portrait');await p.selectOption('#opt-torso','1');await p.selectOption('#opt-head','1');
  await p.click('#renameform .save');assert.equal((await state()).look.head,1);
  await p.click('#portrait');await p.click('[data-team-mode="0"]');await p.click('#renameform .save');
  await p.waitForFunction(()=>__game.state().world.buddy?.name==='Barbtail');
  assert.deepEqual(errors,[]);console.log('Team tests passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
