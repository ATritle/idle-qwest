let ac,bus,hiss,crackle=0,coinTime=0;
function tone(freq,end,dur,gain,wave='sine',delay=0){
 let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+delay;
 o.type=wave;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(gain,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 o.connect(g);g.connect(bus);o.start(t);o.stop(t+dur+.02)}
function noise(freq,dur,gain,q=.8){
 let n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime;
 n.buffer=hiss;b.type='bandpass';b.frequency.value=freq;b.Q.value=q;
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
 n.connect(b);b.connect(g);g.connect(bus);n.start(t,fxrand()*.69);n.stop(t+dur+.01)}
// One embedded, mono sound bank. Cue boundaries are source frames at 24 kHz.
// Audio nodes are created only on a gesture. No fetches or decoding per strike.
let foleyBuffer,roomSend,lastSword=-10;
const lastCue=new Map(),voices=new Set();
// Level, playback rate, pitch variation, shortest interval between triggers.
const mix={
 chop:[.53,.85,.068,.42], pick:[.38,.91,.073,.42], leaf:[.24,.95,.11,.55],
 step:[.145,.93,.075,.126], cast:[.29,.95,.05,1.1], catch:[.53,.98,.06,1.1],
 swish:[.51,.84,.12,.14], clang:[.43,.88,.11,.15],
 bone:[.35,.93,.08,.23], collapse:[.55,.82,.06,.44]
};
function prepareFoley(){
 const data=atob(foleyPCM);
 foleyBuffer=ac.createBuffer(1,data.length/2,24000);
 const pcm=foleyBuffer.getChannelData(0);
 for(let i=0;i<pcm.length;i++){
  const word=data.charCodeAt(i*2)|data.charCodeAt(i*2+1)<<8;
  pcm[i]=(word<<16>>16)/32768
 }
 // Quiet early reflection in stone rooms. No feedback or long reverb.
 roomSend=ac.createGain();roomSend.gain.value=.085;
 const wall=ac.createDelay(.1),damping=ac.createBiquadFilter();
 wall.delayTime.value=.058;damping.frequency.value=2600;
 roomSend.connect(wall).connect(damping).connect(bus)
}
function playFoley(id,level=1,delay=0){
 if(!foleyBuffer||voices.size>=10)return;
 const [gain,speed,spread,gap]=mix[id],variants=foleyCues[id],prior=lastCue.get(id);
 const when=ac.currentTime+delay;
 if(prior&&when-prior.time<gap)return;
 // Shuffle without repeating the last take on consecutive contacts.
 const i=!prior?floor(fxrand()*variants.length):(prior.i+1+floor(fxrand()*(variants.length-1)))%variants.length;
 // Ease repeated work sounds down over the first half minute of an idle job.
 const work=!!activeSite&&!raids[S.task]&&S.mode==='running'&&['pick','chop','leaf','clang','bone'].includes(id);
 const repeats=work&&prior?.task===S.task&&when-prior.time<3?min(24,prior.repeats+1):0;
 const [offset,frames]=variants[i];
 const sample=ac.createBufferSource(),volume=ac.createGain();
 sample.buffer=foleyBuffer;sample.playbackRate.value=speed+(fxrand()*2-1)*spread;
 volume.gain.value=gain*level*(.90+.10*fxrand())*(1-repeats*.017);
 sample.connect(volume).connect(bus);
 if(S.zone===0||S.zone===10||S.zone===19)volume.connect(roomSend);
 lastCue.set(id,{time:when,i,repeats,task:work?S.task:null});voices.add(sample);
 sample.onended=()=>{voices.delete(sample);sample.disconnect();volume.disconnect()};
 sample.start(when,offset/24000,frames/24000)
}
function updateMix(){
 if(!bus)return;
 const audible=S.sound&&!document.hidden;
 bus.gain.setTargetAtTime(audible?.37:0,ac.currentTime,.009);
 if(!audible){
  for(const source of voices)source.stop(ac.currentTime+.025);
  lastCue.clear();lastSword=-10
 }
}
function stepGait(a,advance){
 const before=floor(a.gait/PI);
 a.gait+=advance;
 if(a===hero&&!a.roll&&floor(a.gait/PI)!==before)sfx('step')
}
function toolSound(task,head){
 const key=siteKey(task);
 if(key==='bonework')sfx('bone',.65);
 else if(key==='cut')sfx('pick',.63);
 else if(key==='weave')sfx('leaf',.6);
 else if(head==='wood'||key==='board')sfx('chop',key==='sap'?.65:1);
 else if(head==='mine')sfx('pick');
 else sfx('clang',.78)
}

function sfx(id,level=1,delay=0){
 if(!S.sound||document.hidden||catching||!ac||ac.state!=='running')return;
 if(Object.hasOwn(mix,id)){playFoley(id,level,delay);return}
 switch(id){
 case 'summon':for(let [i,hz] of [220,330,440,659,880].entries())tone(hz*.82,hz,.64,.112,'sine',i*.074);noise(575,.58,.128);break;
 case 'flare':noise(715,.2,.21);tone(382,95,.205,.149,'triangle');break;
 case 'eruption':noise(331,.92,.45,.46);noise(1320,.52,.18,.6);tone(113,38,.45,.11,'triangle');break;
 case 'bolt':noise(3300,.105,.42,.44);noise(720,.36,.23,1);tone(985,63,.23,.113,'sawtooth');tone(148,32,.36,.26,'triangle');break;
 case 'jump':noise(4150,.076,.23,.65);tone(1830,277,.073,.055,'square');break;
 case 'vanish':noise(1024,.64,.146,.66);tone(648,171,.58,.085);tone(878,342,.37,.051,'sine',.069);break;
 case 'wisp':tone(470,838,.189,.062);break;
 case 'coin':if(ac.currentTime-coinTime>.056){coinTime=ac.currentTime;tone(1175,1280,.123,.103);tone(1780,1826,.198,.079,'sine',.041)}break;
 case 'bow':noise(3200,.087,.14,.33);tone(690,143,.148,.084,'triangle');break;
 case 'hit':noise(1250,.105,.21);tone(170,48,.16,.18,'triangle');break;
 case 'pain':noise(223,.2,.23);tone(182,52,.23,.11,'sawtooth');break;
 case 'squeal':tone(974,271,.214,.148,'triangle');noise(1230,.104,.28);break;
 case 'door':tone(95,29,.574,.38,'triangle');noise(361,.636,.71);tone(734,248,.163,.15,'square',.164);break;
 case 'drink':case 'key':case 'stairs':case 'death':
 (id=='death'?[220,165,110,55]:id=='stairs'?[440,330,247,165]:[659,988,1318]).forEach((n,i)=>tone(n,n*.98,.467,.162,'triangle',i*.092));break}}
function ambient(dt){
 if(ac&&S.sound&&!document.hidden&&ac.state==="running"&&(crackle-=dt)<0){crackle=.02+fxrand()*.147;noise(1200+fxrand()*3100,.014+.05*fxrand(),.012+.037*fxrand());if(fxrand()<.36)noise(268,.38,.036)}}
function soundOn(){
 if(!ac){
 ac=ctx||new AudioContext();bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);prepareFoley();
 hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let data=hiss.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=fxrand()*2-1;
 for(let f of [48.91,49.35,73.41,98]){
 let osc=ac.createOscillator(),g=ac.createGain();osc.frequency.value=f;g.gain.value=f<70?.026:.010;osc.connect(g);g.connect(bus);osc.start()}}
 ac.resume().catch(()=>{})}
