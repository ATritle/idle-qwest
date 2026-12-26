// Replay the same path in Chrome for each running companion. --preview also
// captures the game's actual frames in work/ (requires sharp).
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
const preview=process.argv.includes('--preview');
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:840},reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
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
  const step=(ms=40)=>page.evaluate(dt=>stepGame(dt),ms);
  const move=q=>page.evaluate(q=>__game.act('move',q),q);
  await step();
  await page.mouse.move(580,380);
  for(let j=0;j<11;j++)await page.mouse.wheel(0,-120);
  await page.mouse.wheel(0,120);
  const home=(await step(80)).player;
  if(preview)fs.mkdirSync('work',{recursive:true});
  for(const [index,name] of [[0,'Cindlet'],[2,'Fernwhisk'],[3,'Sparkimp']]){
   await page.click('#portrait');
   for(const key of ['trainer','buddy'])await page.click('[data-pick='+key+'][data-index="'+index+'"]');
   await page.click('#renameform .save');
   for(let j=0;j<10;j++)await step(100);
   let prev=await step(),maxSpeed=0,pauses=0,bursts=0,length=0,fast=false;
   const frames=[],contacts=new Set();
   assert.equal(prev.name,name);
   for(let j=0;j<120;j++){
    if(j===6)await move({x:home.x-6,z:home.z+4});
    if(j===60)await move(home);
    const now=await step(),d=dist(prev,now),speed=d/.04;
    assert(Number.isFinite(d)&&d<.82,'Invalid step at '+j+' for '+name);
    if(speed>3)contacts.add(now.footHeights.map(y=>y<.09?1:0).join(''));
    if(now.moving&&d<.001)pauses++;
    if(speed>10&&!fast)bursts++;
    fast=speed>10;
    maxSpeed=Math.max(maxSpeed,speed);length+=d;
    if(preview){
     const frame=await page.screenshot({clip:{x:275,y:163,width:730,height:500}});
     if([16,22,32,69,76].includes(j))fs.writeFileSync('work/'+name+j+'.png',frame);
     frames.push(frame)
    }
    prev=now
   }
   console.log(name,{maxSpeed,pauses,bursts,length});
   assert(length>10&&!prev.moving);assert(dist(prev,prev.player)<2);
   if(index===0)assert(contacts.has('10')&&contacts.has('01'),'Cindlet must alternate hind feet');
   if(index===2)assert(contacts.has('1001')&&contacts.has('0110'),'Fernwhisk must trot on diagonal pairs');
   if(index===3)assert(bursts>=3&&pauses>=8);
   else assert(maxSpeed<=8);
   assert(dist(prev,await step(100))<.01,'Companion still moving at rest');
   if(preview){
    const file='work/'+name+'.webp',sharp=require('sharp');
    await sharp(frames,{join:{animated:true}}).webp({quality:81,effort:1,loop:0,delay:frames.map(()=>40)}).toFile(file);
    const meta=await sharp(file,{animated:true}).metadata();
    assert(meta.delay.every(n=>n===40)&&meta.pages===frames.length)
   }
  }
  assert.deepEqual(errors,[]);console.log('PASS three distinct follower routes and resting positions')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
