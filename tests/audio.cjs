// Exercise actual game actions with a disposable Chrome profile. Observe calls to
// the native Web Audio buffer source and keep its original playback behavior.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
const offsets=Object.fromEntries(Object.entries(require('../iso/audio/cues.json')).flatMap(([key,variants])=>variants.map(([offset])=>[offset,key])));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1100,height:750}}),errors=[];
  p.setDefaultTimeout(18000);
  p.on('pageerror',err=>{errors.push(err.message);console.log(err.message.slice(0,100))});
  await p.addInitScript(offsets=>{
   if(localStorage.nextScene){
    const scene=JSON.parse(localStorage.nextScene);
    localStorage['idlequest.crypt3d.v1']=JSON.stringify({...scene,stamp:Date.now()});
    localStorage.removeItem('nextScene')
   }
   window.clips=[];
   const original=AudioBufferSourceNode.prototype.start;
   AudioBufferSourceNode.prototype.start=function(...params){
    if(this.buffer?.sampleRate===24000&&params.length===3){
     const frame=Math.round(params[1]*24000);
     window.clips.push({key:offsets[frame],frame,at:params[0],rate:this.playbackRate.value})
    }
    return original.apply(this,params)
   }
  },offsets);
  await p.goto(url);
  const base=await p.evaluate(()=>__game.state());delete base.world;
  const read=()=>p.evaluate(()=>window.clips);
  const heard=async(k,n=1)=>{
   try{await p.waitForFunction(([k,n])=>window.clips.filter(v=>v.key===k).length>=n,[k,n])}
   catch(e){console.log('Missing',k,await p.evaluate(()=>{const {mode,task,zone,progress,world:w,sound,duration}=__game.state();return {mode,task,zone,progress,sound,duration,form:w.enemyForm,rod:w.rodBend,heard:clips.map(c=>c.key)}}));throw e}
  };
  async function scene(task,zone,extra={}){
   const next={...base,task,zone,mode:'running',sound:false,pos:null,target:null,progress:0,stamp:Date.now(),...extra};
   await p.evaluate(s=>localStorage.nextScene=JSON.stringify(s),next);
   await p.reload();await p.evaluate(()=>document.getElementById('sound').click());
   assert.equal(await p.evaluate(()=>__game.state().sound),true)
  }
  await scene('wood',9);
  await heard('chop',3);
  const hits=(await read()).filter(x=>x.key==='chop');
  assert.notEqual(hits[0].frame,hits[1].frame);
  await p.click('#sound');const n=(await read()).length;
  await p.waitForTimeout(1650);assert.equal((await read()).length,n);
  console.log('PASS isolated wood chops, alternate takes, mute');
  await scene('mine',10);await heard('pick',2);
  assert(!(await read()).some(x=>x.key==='chop'||x.key==='clang'));
  await p.evaluate(()=>__game.act('task','tinVein'));await heard('step',2);
  await scene('herb',9);await heard('leaf');
  console.log('PASS pickaxe, moving boots and herbalism');
  await scene('netShrimp',9,{progress:22000});await heard('cast');await heard('catch');
  console.log('PASS cast and catch');
  await scene('guard',0,{look:{...base.look,classic:1,primary:1},training:{...base.training,Attack:100000,Strength:100000},battle:{id:'guard',index:0,hp:1,stage:0,wait:1800},rng:1});
  await heard('swish');await heard('clang');await heard('collapse');
  await scene('guard',0,{look:{...base.look,classic:1,primary:1},battle:{id:'guard',index:0,hp:1,stage:0,wait:3000},rng:1971});
  await heard('swish');await p.waitForTimeout(750);
  assert(!(await read()).some(c=>c.key==='clang'||c.key==='collapse'),'A miss should have no impact');
  await scene('guard',0,{battle:{id:'guard',index:0,hp:1,stage:2,wait:1500}});
  await heard('bone');assert.deepEqual(errors,[]);
  console.log('PASS sword swing, steel impact, skeleton windup and collapse')
  let now=Date.now();
  const file=require('node:path').resolve('work','audio-'+require('node:crypto').randomBytes(8).toString('hex'),'realm.sqlite');
  const server=require('../realm.cjs').createRealm({file,clock:()=>now,automatic:false});
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  try{
   await p.goto('http://127.0.0.1:'+server.address().port);
   await p.click('#realmButton');await p.click('#realmSwitch');
   await p.fill('[name=handle]','Copper');await p.fill('[name=pass]',require('node:crypto').randomBytes(18).toString('hex'));
   await Promise.all([p.waitForEvent('load'),p.click('#realmForm [type=submit]')]);
   await p.waitForFunction(()=>window.__game?.state().name==='Copper');
   await p.click('#sound');await p.evaluate(()=>__game.act('task','netShrimp'));
   await p.waitForFunction(()=>__game.state().travelEnd>0);now+=16000;
   await heard('cast');now+=28000;await heard('catch');
   await p.click('#sound');await p.waitForTimeout(1500);
   assert.equal(await p.evaluate(()=>__game.state().sound),false);
   assert.deepEqual(errors,[]);console.log('PASS multiplayer fishing and mute after a server update')
  }finally{server.close()}
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,450));process.exitCode=1})
