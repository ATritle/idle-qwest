// Observe live source slices and their mixer gains in an isolated profile.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const url=require('node:url').pathToFileURL(require('node:path').resolve('outputs/IdleQwest3D.html')).href;
const cues=require('../iso/audio/cues.json');
const slices=Object.fromEntries(Object.entries(cues).flatMap(([name,clips])=>clips.map(([start])=>[start,name])));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const p=await browser.newPage({viewport:{width:900,height:680}}),errors=[];
  p.setDefaultTimeout(17000);
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message.slice(0,120))});
  await p.addInitScript(slices=>{
   if(localStorage.nextJob){
    localStorage['idlequest.crypt3d.v1']=JSON.stringify({...JSON.parse(localStorage.nextJob),stamp:Date.now()});
    localStorage.removeItem('nextJob')
   }
   localStorage['idleqwest.mix.v1']=JSON.stringify({sfx:80,ambient:0});
   window.heard=[];
   const connect=AudioNode.prototype.connect,start=AudioBufferSourceNode.prototype.start;
   AudioNode.prototype.connect=function(node,...args){
    if(this instanceof AudioBufferSourceNode)this.volume=node;
    return connect.call(this,node,...args)
   };
   AudioBufferSourceNode.prototype.start=function(...args){
    if(this.buffer?.sampleRate===24000&&args.length===3){
     const offset=Math.round(args[1]*24000);
     const cue={name:slices[offset],offset,time:args[0],level:this.volume.gain.value};
     heard.push(cue);this.addEventListener('ended',()=>cue.end=this.context.currentTime)
    }
    return start.apply(this,args)
   }
  },slices);
  await p.goto(url);
  const base=await p.evaluate(()=>__game.state());delete base.world;
  const bag={...base.bag,shrimp:40,waterVial:40,newt:40,bar:40,board:40,bronzeBar:40,log:40,gem:40,slate:40,silk:40,resin:40,bone:40,lily:40,herb:40,cap:40,ore:40,tinOre:40,copperOre:40};
  const fields=Object.fromEntries(Object.keys(base.fields).map(k=>[k,1000000]));
  const read=()=>p.evaluate(()=>heard);
  async function scene(task,expected,zone=0,mode='running'){
   const next={...base,task,zone,mode,fields,bag,sound:false,pos:null,target:null,progress:0,intro:'hidden'};
   await p.evaluate(s=>localStorage.nextJob=JSON.stringify(s),next);
   await p.reload();await p.click('#sound');
   if(!expected)return;
   try{await p.waitForFunction(()=>heard.length)}
   catch(err){console.log(task,await p.evaluate(()=>{const {task,mode,zone,reason}=__game.state();return {task,mode,zone,reason}}));throw err}
   const clips=await read();
   assert.equal(clips[0].name,expected,task);console.log('PASS',task,expected)
  }
  await scene('cookshrimp','sizzle');
  await p.evaluate(()=>__game.act('pause'));await p.waitForTimeout(700);
  assert((await read())[0].end,'sizzle should gently stop on pause');
  await p.waitForTimeout(2400);assert.equal((await read()).length,1);
  await scene('draftDefense','bubble');
  await scene('board','saw');
  await scene('cut','facet',10);
  await scene('weave','loom');
  await scene('bonework','bone');
  await scene('incense','leaf',11);
  await scene('brew','bubble',11);
  await scene('bar','anvil');
  await scene('guard',null,0,'idle');
  await p.click('#kit');await p.click('[data-op=tab][data-key=forge]');
  await p.selectOption('#forgeTier','0');
  await p.click('[data-op=forge][data-key=smith0x0]');assert.equal((await read()).at(-1)?.name,'anvil');
  console.log('PASS manual forge');
  await scene('blade','anvil');
  await p.waitForFunction(()=>heard.at(-1).time-heard[0].time>=45,null,{timeout:75000});
  const hits=await read();
  assert(hits.length<17&&hits.length>3);
  assert(hits.every((x,i)=>x.name==='anvil'&&(!i||x.offset!==hits[i-1].offset)));
  assert(hits.at(-1).level<hits[0].level*.6);
  console.log('PASS long smithing job',hits.length,'hits',hits[0].level,'to',hits.at(-1).level);
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,500));process.exitCode=1})
