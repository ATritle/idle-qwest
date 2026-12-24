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
function sfx(id){
 if(!S.sound||document.hidden||!ac||ac.state!='running')return;
 switch(id){
 case 'summon':for(let [i,hz] of [220,330,440,659,880].entries())tone(hz*.82,hz,.64,.112,'sine',i*.074);noise(575,.58,.128);break;
 case 'flare':noise(715,.2,.21);tone(382,95,.205,.149,'triangle');break;
 case 'eruption':noise(331,.92,.45,.46);noise(1320,.52,.18,.6);tone(113,38,.45,.11,'triangle');break;
 case 'bolt':noise(3300,.105,.42,.44);noise(720,.36,.23,1);tone(985,63,.23,.113,'sawtooth');tone(148,32,.36,.26,'triangle');break;
 case 'jump':noise(4150,.076,.23,.65);tone(1830,277,.073,.055,'square');break;
 case 'vanish':noise(1024,.64,.146,.66);tone(648,171,.58,.085);tone(878,342,.37,.051,'sine',.069);break;
 case 'wisp':tone(470,838,.189,.062);break;
 case 'step':noise(490+fxrand()*200,.12,.151);tone(123,54,.083,.093,'triangle');break;
 case 'coin':if(ac.currentTime-coinTime>.056){coinTime=ac.currentTime;tone(1175,1280,.123,.103);tone(1780,1826,.198,.079,'sine',.041)}break;
 case 'bow':noise(3200,.087,.14,.33);tone(690,143,.148,.084,'triangle');break;
 case 'swish':noise(950,.19,.39,.46);tone(336,69,.135,.058,'triangle');break;
 case 'clang':case 'hit':noise(2600,.108,.54);tone(230,50,.169,.362,'triangle');tone(id=='clang'?1650:845,730,.28,.11);break;
 case 'pain':noise(223,.2,.5);tone(182,52,.323,.23,'sawtooth');break;
 case 'squeal':tone(974,271,.214,.148,'triangle');noise(1230,.104,.28);break;
 case 'door':tone(95,29,.574,.38,'triangle');noise(361,.636,.71);tone(734,248,.163,.15,'square',.164);break;
 case 'drink':case 'key':case 'stairs':case 'death':
 (id=='death'?[220,165,110,55]:id=='stairs'?[440,330,247,165]:[659,988,1318]).forEach((n,i)=>tone(n,n*.98,.467,.162,'triangle',i*.092));break}}
function ambient(dt){
 if(ac&&S.sound&&(crackle-=dt)<0){crackle=.02+fxrand()*.147;noise(1200+fxrand()*3100,.014+.05*fxrand(),.022+.077*fxrand());if(fxrand()<.36)noise(268,.38,.069)}}
function soundOn(){
 if(!ac){
 ac=ctx||new AudioContext();bus=ac.createGain();bus.gain.value=.47;bus.connect(ac.destination);
 hiss=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);let data=hiss.getChannelData(0);for(let j=0;j<data.length;j++)data[j]=fxrand()*2-1;
 for(let f of [48.91,49.35,73.41,98]){
 let osc=ac.createOscillator(),g=ac.createGain();osc.frequency.value=f;g.gain.value=f<70?.062:.018;osc.connect(g);g.connect(bus);osc.start()}}
 ac.resume().then(()=>{sfx('key')}).catch(()=>{})}
