// Drive only the game's frame clock in an isolated profile. The camera,
// geometry, route selection and all movement still run in the built game.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1024,height:768}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   const raf=window.requestAnimationFrame.bind(window);
   let next,clock=1000;
   window.requestAnimationFrame=fn=>fn.name==='frame'?(next=fn,0):raf(fn);
   window.stepGame=dt=>{
    next(clock+=dt);
    const {world:{moving,buddy},pos}=__game.state();
    return {moving,...buddy,player:pos}
   }
  });
  await page.goto(url);
  const step=(dt=1000/30)=>page.evaluate(ms=>stepGame(ms),dt);
  await step();
  await page.click('#portrait');
  await page.click('[data-pick=buddy][data-index="1"]');await page.click('#renameform .save');
  await page.mouse.move(580,380);
  for(let j=0;j<11;j++)await page.mouse.wheel(0,-120);
  for(let i=0;i<8;i++)await step(100);
  const shots=process.argv.includes('--shots'),taken=new Set();
  if(shots)require('node:fs').mkdirSync('work',{recursive:true});
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  let prev=await step(),hops=0,planted=0;
  assert.equal(prev.name,'Rillbit');
  for(const [dx,dz] of [[-5,1],[5,-3],[0,3]]){
   await page.evaluate(({x,z})=>__game.act('move',{x,z}),{x:prev.player.x+dx,z:prev.player.z+dz});
   let stable=0;
   for(let i=0;i<180&&stable<8;i++){
    const now=await step(),u=now.hop;
    const phase=u===null?'rest':u===0?'crouch':u===1?'land':u<.3?'launch':u>.7?'reach':'apex';
    if(u===0&&prev.hop!==0)hops++;
    if((u===0||u===1)&&u===prev.hop){
     assert(distance(now,prev)<1e-6,'Feet slid on the ground');planted++
    }
    if(u>0&&u<1)assert(distance(now,prev)>.001,'No forward leap');
    assert(distance(now,prev)<.55,'Unexpected jump in position');
    if(shots&&!taken.has(phase)&&(phase!=='apex'||Math.abs(u-.5)<.09)&&(phase!=='crouch'||prev.hop===0)){
     await page.screenshot({path:'work/frog-'+phase+'.png',clip:{x:222,y:142,width:580,height:475}});
     taken.add(phase)
    }
    if(!now.moving&&u===null)stable++;else stable=0;
    prev=now
   }
   assert.equal(stable,8,'Did not settle after walking');
   assert(distance(prev,prev.player)<2,'Buddy left behind')
  }
  assert(hops>=4&&planted>=hops);assert.deepEqual(errors,[]);
  console.log('PASS Rillbit',hops,'hops,',planted,'planted frames, returns to rest')
 }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
