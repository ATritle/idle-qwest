// Replay all evolution thresholds with isolated save data, using the client clock.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
function xp(level){
 let n=0;for(let i=1;i<level;i++)n+=Math.floor(i+300*2**(i/7));
 return Math.floor(n/4)*2
}
const forms=[['Flarejaw','Magmatusk','Caldrake'],['Brookip','Tiderook','Veilfin'],['Budbun','Thornlynx','Briarmane'],['Zipglide','Voltrush','Tempestrel']];
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage({viewport:{width:1320,height:820},reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>{console.error(e.stack.slice(0,550));errors.push(e.message)});
  page.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(0,123))});
  await page.addInitScript(()=>{
   const epoch=Date.now();let clock=0,next;Date.now=()=>epoch+clock;
   if(localStorage.nextScene){
    localStorage['idlequest.crypt3d.v1']=JSON.stringify({...JSON.parse(localStorage.nextScene),stamp:epoch});
    localStorage.removeItem('nextScene')
   }
   const raf=window.requestAnimationFrame.bind(window);
   window.requestAnimationFrame=fn=>fn.name==='frame'?(next=fn,0):raf(fn);
   window.stepGame=dt=>{
    next(1000+(clock+=dt));
    const {world:{moving,buddy},pos,mode}=__game.state();
    return {moving,...buddy,player:pos,mode}
   }
  });
  await page.goto(url);
  const base=await page.evaluate(()=>__game.state());delete base.world;
  const step=(dt=100)=>page.evaluate(n=>stepGame(n),dt);
  const acts=new Set(),gaits=new Set(),idles=new Set();
  fs.mkdirSync('work/evolutions',{recursive:true});
  const photo=async name=>page.screenshot({path:'work/evolutions/'+name+'.png',clip:{x:290,y:106,width:740,height:584}});
  async function enter(d,k,fighting=false,threshold=false){
   const scene={...base,zone:fighting?0:10,task:fighting?'guard':'mine',mode:'running',intro:'hidden',pos:null,target:null,progress:0,
    idlemon:forms.map(()=>({xp:xp(d*25)-(threshold?1:0)})),look:{...base.look,primary:2,classic:0,trainer:k,buddy:k,coat:k,chosen:1},rng:1,
    battle:fighting?{id:'guard',index:0,hp:8,stage:0,wait:1250}:null};
   await page.evaluate(s=>localStorage.nextScene=JSON.stringify(s),scene);await page.reload();await step();
   await page.mouse.move(620,410);for(let j=0;j<12;j++)await page.mouse.wheel(0,-120);
   return step()
  }
  for(let d=3;d>=1;d--){
   const before=await enter(d,0,false,true);
   assert.equal(before.stage,d-1);
   const duration=await page.evaluate(()=>__game.state().duration);
   const after=await step(duration);
   assert.equal(after.stage,d);assert.equal(after.mode,'running');
   assert.equal(after.name,forms[0][d-1]);
   await enter(d,0);
   for(let k=0;k<4;k++){
    await page.click('#portrait');
    await page.click('[data-pick="buddy"][data-index="'+k+'"]');
    if(k===2){
     if(d===1)await page.setViewportSize({width:390,height:844});
     await page.click('.evoPath summary');await page.waitForSelector('.evoPath canvas');
     assert.equal(await page.locator('.evoPath canvas').count(),4);
     const visible=await page.locator('.evoPath').evaluate(el=>{
      const r=el.getBoundingClientRect(),btn=document.querySelector('#renameform .save');
      return r.bottom<=btn.getBoundingClientRect().top+1&&el.scrollWidth<=el.clientWidth+1
     });
     assert(visible,'Evolution strip obscured');
     await page.locator('.evoPath').screenshot({path:'work/evolutions/leaf-preview'+d+'.png'});
     if(d===1)await page.setViewportSize({width:1320,height:820})
    }
    if(!k)await page.screenshot({path:'work/evolutions/stage'+d+'.png'});
    await page.click('#renameform .save');
    const first=await step(),name=forms[k][d-1];console.log(name,first.name,first.move,first.gait);
    assert.equal(first.name,name);assert.equal(first.stage,d);assert.equal(await page.textContent('#buddyTitle'),name);
    acts.add(first.move);gaits.add(first.gait);
    const tricks=new Set();
    for(let j=0;j<115;j++){
     const p=await step();
     assert(Number.isFinite(p.x)&&Number.isFinite(p.z)&&p.legAngles.length>=2&&p.legAngles.every(Number.isFinite));
     if(p.idle&&p.idle!=='wander'){idles.add(p.idle);tricks.add(p.idle)}
     if(j===21)await photo(name);
     if(tricks.size===2)break
    }
    assert.equal(tricks.size,2,name+' work routines');
    const loc=await step();
    await page.evaluate(({x,z})=>__game.act('move',{x:x+3,z:z-2}),loc.player);
    let far=0;const legPoses=new Set();
    for(let j=0;j<24;j++){
     const here=await step();
     legPoses.add(here.legAngles.map(x=>x.toFixed(3)).join());
     far=Math.max(far,Math.hypot(here.x-loc.x,here.z-loc.z));
     if(here.moving)assert(!here.idle);
     if(j===6&&d===3)await photo(name+'-run')
    }
    assert(far>.55,name+' stayed behind');
    assert(legPoses.size>1,name+' leg animation did not change during movement');
    await page.evaluate(()=>__game.act('task','mine'));
    for(let j=0;j<80&&(await step()).mode!=='running';j++){}
    assert.equal((await step()).mode,'running')
   }
   for(let k=0;k<4;k++){
    let p=await enter(d,k,true);
    for(let j=0;j<36&&!(p.casting>=.53&&p.casting<1);j++)p=await step(70);
    assert(p.attacks>0&&p.casting>=.53&&p.casting<1,p.name+' cast missed');
    assert(!p.idle);await photo(p.name+'-attack');for(let i=0;i<8;i++)await step();
    assert.deepEqual(errors,[])
   }
  }
  assert.equal(acts.size,12);assert.equal(gaits.size,12);assert.equal(idles.size,24);
  console.log('PASS all 12 models, HUD, saved XP, team changes, idle routines and attacks')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
