// Disposable private realm with an injected server clock. No client timer is trusted.
const {createRealm}=require('../realm.cjs'),assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto'),path=require('node:path');
const {DatabaseSync}=require('node:sqlite'),{setupInvites}=require('../invitations.cjs');
(async()=>{
 const file=path.resolve('work','accounts-'+randomBytes(6).toString('hex')+'.sqlite');
 let server,url,now=1800000000000;
 const start=async()=>{server=createRealm({file,clock:()=>now,inviteOnly:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port};
 const stop=()=>new Promise(r=>server.close(r));
 async function post(api,body,status=200,cookie=''){
  const r=await fetch(url+'/'+api,{method:'POST',headers:{origin:url,'content-type':'application/json',cookie},body:JSON.stringify(body)});
  const data=await r.json();assert.equal(r.status,status,api+' '+(data.error||''));
  return {cookie:r.headers.get('set-cookie')?.split(';')[0],...data}
 }
 async function load(cookie){
  const page=await (await fetch(url,{headers:{cookie}})).text();
  const boot=JSON.parse(page.match(/const realmBoot=(.*),account=realmBoot/)[1]);
  const {id,tab}=boot.user||{};let seq=0;
  return {cookie,id,tab,old:boot.user?.legacy,game:JSON.parse(boot.save),pulse:async()=>post('pulse',{id,tab},200,cookie),
   act:async(command,status=200)=>post('action',{id,tab,command,seq:++seq},status,cookie)}
 }
 await start();
 try{
  const db=new DatabaseSync(file),invites=setupInvites(db);
  const sign=name=>({name,pass:randomBytes(20).toString('hex'),invite:invites.issue()});
  const first=sign('PlayerA');
  await post('register',{...first,invite:''},403);await post('register',{...first,game:{xp:5000}},400);
  const a=await load((await post('register',first)).cookie);
  assert.equal(a.game.xp,0);
  await post('register',{...first,name:'Other'},403);
  await post('register',{...sign('playera')},409);
  await post('login',{name:first.name,pass:randomBytes(15).toString('hex')},401);
  await post('save',{game:{version:1}},404,a.cookie);
  await post('action',{id:a.id,tab:a.tab,seq:1,command:{op:'tonic'}},401);
  await post('pulse',{id:a.id,tab:a.tab,level:99,zone:9,game:{}},400,a.cookie);
  const others=[];
  for(const name of ['Autumn','Rowan','Briar','Elm'])others.push(await load((await post('register',sign(name))).cookie));
  const [b,c,d,e]=others;
  await post('pulse',{id:b.id,tab:b.tab},401,a.cookie);
  await a.act({op:'tonic'});assert.equal((await a.pulse()).view.gold,85);
  await post('action',{id:a.id,tab:a.tab,seq:1,command:{op:'tonic'}},409,a.cookie);
  await a.act({op:'start',key:'netShrimp',stamp:1},422);
  await a.act({op:'start',key:'netShrimp',place:10},422);
  for(const p of [a,b,c])await p.act({op:'start',key:'netShrimp'});
  await d.act({op:'plan',rows:[{id:'netShrimp',limit:2},{id:'cookshrimp',limit:2}]});
  await d.act({op:'run'});await e.act({op:'start',key:'netShrimp'});
  now+=90000;
  let state=await d.pulse();
  assert.equal(state.view.waiting.position,1);assert.equal(state.view.queue[0].done,0);
  assert.equal(state.view.energy,3600000);assert.equal(state.view.xp,0);
  assert.equal(state.spots[state.view.station.index].line,2);
  assert.equal((await e.pulse()).view.waiting.position,2);
  assert.equal((await a.pulse()).view.gold,85);
  await stop();await start();
  const aa=await load(a.cookie),dd=await load(d.cookie),ee=await load(e.cookie);
  assert.equal(dd.game.waiting.position,1);
  await post('pulse',{id:a.id,tab:a.tab},409,a.cookie);
  await aa.act({op:'stop'});assert.equal((await dd.pulse()).view.mode,'running');
  assert.equal((await ee.pulse()).view.waiting.position,1);
  now+=250000;state=await dd.pulse();
  assert.equal(state.view.queue.length,0);assert.equal(state.view.pack.slots[0].key,'mealshrimp');
  assert.equal(state.view.journal.reports[0].tasks.cookshrimp,2);
  assert.equal((await ee.pulse()).view.mode,'running');
  const replacement=await post('login',first);
  assert.equal((await load(replacement.cookie)).game.gold,85);
  await post('pulse',{id:aa.id,tab:aa.tab},401,aa.cookie);
  db.prepare('UPDATE players SET game=? WHERE id=?').run(JSON.stringify({xp:999999}),a.id);
  const reloaded=await load(replacement.cookie);assert(reloaded.old);assert(reloaded.game.xp<999999);
  await post('logout',{id:a.id},200,replacement.cookie);assert.equal((await load(replacement.cookie)).id,undefined);
  db.close();
  console.log('PASS single-use invitations, session isolation, rejected snapshots, server time, FIFO across restart, automatic promotion, offline cooking, legacy isolation and logout')
 }finally{await stop()}
})();
