// Replay a work break for each buddy in the built client. --preview saves
// an animated close-up from the real scene (requires sharp).
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
const preview=process.argv.includes('--preview');
const actions=[['puff','warm'],['bubbles','fly'],['stretch','wash'],['static','pounce']];
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1440,height:740},reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  await page.addInitScript(()=>{
   if(localStorage.nextScene){
    localStorage['idlequest.crypt3d.v1']=JSON.stringify({...JSON.parse(localStorage.nextScene),stamp:Date.now()});
    localStorage.removeItem('nextScene')
   }
   const raf=window.requestAnimationFrame.bind(window);
   let next,clock=1000;
   window.requestAnimationFrame=fn=>fn.name==='frame'?(next=fn,0):raf(fn);
   window.stepGame=dt=>{
    next(clock+=dt);
    const {world:{moving,buddy},pos,mode}=__game.state();
    return {moving,...buddy,player:pos,mode}
   }
  });
  await page.goto(url);
  const base=await page.evaluate(()=>__game.state());delete base.world;
  const step=dt=>page.evaluate(dt=>stepGame(dt),dt);
  if(preview)fs.mkdirSync('work',{recursive:true});
  for(let i=0;i<5;i++){
   const k=i%4,reduced=i===4;
   const scene={...base,zone:10,task:'mine',mode:'running',intro:'hidden',pos:null,target:null,progress:0,
    look:{...base.look,classic:0,trainer:k,buddy:k,coat:k,chosen:1},reduced};
   await page.evaluate(s=>localStorage.nextScene=JSON.stringify(s),scene);await page.reload();
   const start=await step(40);
   assert.equal(start.mode,'running');
   if(preview&&!reduced){
    await page.mouse.move(720,300);
    for(let j=0;j<12;j++)await page.mouse.wheel(0,-120)
   }
   const seen=new Set(),frames=[];
   let prev=start,reach=0,minGap=Infinity;
   const dt=preview&&!reduced?60:100;
   for(let j=0;j<12000/dt;j++){
    const now=await step(dt);
    assert.equal(now.mode,'running');
    if(now.idle)seen.add(now.idle);
    assert(dist(prev,now)<1.9,'Teleported');
    assert(now.footHeights.every(Number.isFinite));
    reach=Math.max(reach,dist(now,start));minGap=Math.min(minGap,dist(now,now.player));
    assert(dist(now,now.player)<2.55,'Left work area');
    assert(dist(start.player,now.player)<.01,'Moved the trainer');
    if(preview&&!reduced){
     const frame=await page.screenshot({clip:{x:315,y:144,width:690,height:470}});
     frames.push(frame);
     if([42,80,113].includes(j))fs.writeFileSync('work/'+now.name+'-idle'+j+'.png',frame)
    }
    prev=now;
    if(j*dt>8500&&seen.has(actions[k][1])&&!now.idle)break
   }
   console.log(start.name,{reduced,seen:[...seen],reach,minGap});
   for(const action of actions[k])assert(seen.has(action),action);
   if(reduced)assert(!seen.has('wander')&&reach<.01);
   else assert(seen.has('wander')&&reach>.85&&minGap>.83);
   if(frames.length){
    const sharp=require('sharp');
    await sharp(frames,{join:{animated:true}}).webp({quality:78,effort:1,loop:0,delay:frames.map(()=>dt)}).toFile('work/'+start.name+'-idle.webp')
   }
   await page.evaluate(({x,z})=>__game.act('move',{x:x+3,z:z-2}),start.player);
   const move=await step(100);
   assert(move.moving);assert.equal(move.idle,null)
  }
  assert.deepEqual(errors,[]);console.log('PASS work routines, proximity, reduced motion and return to following')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
