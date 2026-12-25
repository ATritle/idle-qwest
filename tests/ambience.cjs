const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:1050,height:800}}),errors=[];
  p.setDefaultTimeout(20000);
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   if(localStorage.nextScene){
    localStorage['idlequest.crypt3d.v1']=JSON.stringify({...JSON.parse(localStorage.nextScene),stamp:Date.now()});
    localStorage.removeItem('nextScene')
   }
   const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start;
   window.loops=[];window.outs=[];window.oscs=new Set();
   AudioNode.prototype.connect=function(node,...rest){
    if(node instanceof AudioDestinationNode)outs.push(this);
    if(this instanceof AudioBufferSourceNode)this.volume=node;
    return connect.call(this,node,...rest)
   };
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.loop){
     loops.push(this);this.addEventListener('ended',()=>loops.splice(loops.indexOf(this),1))
    }
    return start.apply(this,args)
   };
   const osc=OscillatorNode.prototype.start;
   OscillatorNode.prototype.start=function(...args){
    oscs.add(this);this.addEventListener('ended',()=>oscs.delete(this));
    return osc.apply(this,args)
   }
  });
  await p.goto(url);
  const base=await p.evaluate(()=>__game.state());delete base.world;
  const state=()=>p.evaluate(()=>({levels:outs.map(x=>x.gain.value),beds:loops.map(x=>[x.buffer.duration,x.volume.gain.value]),tones:oscs.size}));
  const scene=async(zone,extra={})=>{
   await p.evaluate(s=>localStorage.nextScene=JSON.stringify(s),{...base,zone,task:'guard',mode:'idle',intro:'hidden',pos:null,target:null,sound:true,...extra});
   await p.reload();await p.click('#settings')
  };
  const bed=async seconds=>{
   try{await p.waitForFunction(n=>loops.some(x=>Math.abs(x.buffer.duration-n)<.1&&x.volume.gain.value>.01),seconds)}
   catch(e){console.log('missing',seconds,await state(),errors);throw e}
  };
  await scene(0);await bed(19);
  if(process.env.MIX_PREVIEW)await p.locator('#modal').screenshot({path:'work/mix-preview.png'});
  const adjust=async(key,press)=>{await p.locator('#mix-'+key).press(press);await p.waitForTimeout(350)};
  await adjust('ambient','Home');
  let mix=await state();
  assert.equal(mix.levels.length,2);assert.equal(mix.levels[1],0);assert(mix.levels[0]>.35);
  await adjust('ambient','End');await adjust('sfx','Home');
  await bed(19);mix=await state();assert.equal(mix.levels[0],0);assert(mix.levels[1]>.17);
  await p.click('[data-op="sound"]');await p.waitForTimeout(500);
  mix=await state();assert.deepEqual(mix.levels,[0,0]);assert.deepEqual(mix.beds,[]);assert.equal(mix.tones,0);
  await p.click('[data-op="sound"]');await bed(19);
  await p.reload();await p.click('#settings');await bed(19);
  assert.equal(await p.inputValue('#mix-ambient'),'100');assert.equal(await p.inputValue('#mix-sfx'),'0');
  assert.equal((await state()).tones,0);
  await adjust('sfx','End');
  console.log('PASS separate gains, master, persistence, no drone',await state());
  await p.setViewportSize({width:375,height:760});
  assert(await p.evaluate(()=>[...document.querySelectorAll('.mixRow')].every(row=>row.clientWidth>=row.scrollWidth&&row.getBoundingClientRect().right<=innerWidth)));
  await p.setViewportSize({width:1050,height:800});
  await p.click('#close');await p.evaluate(()=>__game.act('task','mine'));await bed(20);
  await p.waitForTimeout(1800);assert(!(await state()).beds.some(([d])=>Math.abs(d-19)<.1));
  console.log('PASS travel to Blackvein',await state());
  for(const [zone,secs] of [[9,22],[11,21],[19,16]]){
   await scene(zone);await bed(secs);await p.waitForTimeout(1300);
   if(zone===19)assert((await state()).beds.some(([d,v])=>Math.abs(d-16)<.1&&Math.abs(v-.46)<.01));
   console.log('zone',zone,await state())
  }
  await scene(0,{task:'cookshrimp',mode:'running',bag:{...base.bag,shrimp:100}});
  await bed(19);await bed(16);
  await p.waitForFunction(()=>loops.some(x=>Math.abs(x.playbackRate.value-.88)<.001&&x.volume.gain.value>.25));
  await p.waitForTimeout(650);
  const hearth=()=>p.evaluate(()=>loops.find(x=>Math.abs(x.playbackRate.value-.88)<.001)?.volume.gain.value||0);
  const close=await hearth();
  await p.click('#close');await p.evaluate(()=>__game.act('move',{x:0,z:0}));
  await p.waitForFunction(()=>!loops.some(x=>Math.abs(x.playbackRate.value-.88)<.001&&x.volume.gain.value>.10));
  console.log('PASS fire recedes during walk',close,await hearth());
  await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{configurable:true,value:true});
   document.dispatchEvent(new Event('visibilitychange'))
  });
  await p.waitForTimeout(450);
  assert.deepEqual((await state()).levels,[0,0]);assert.deepEqual((await state()).beds,[]);
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
  await bed(19);console.log('PASS hide and restore');assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,650));process.exitCode=1})
