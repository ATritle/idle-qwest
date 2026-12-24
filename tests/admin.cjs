'use strict';
const {createRealm}=require('../realm.cjs'),{issue}=require('../admin.cjs');
const {DatabaseSync}=require('node:sqlite'),{randomBytes}=require('node:crypto');
const {snapshot,snapshots}=require('../backup.cjs');
const path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const file=path.resolve('work','ops-'+randomBytes(8).toString('hex'),'realm.sqlite');
 let server,url;
 const start=async()=>{server=createRealm({file,inviteOnly:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));url='http://127.0.0.1:'+server.address().port};
 const stop=()=>new Promise(r=>server.close(r));
 await start();
 const db=new DatabaseSync(file);
 async function send(path,body,cookie='',status=200,origin=url){
  const res=await fetch(url+path,{method:'POST',body:JSON.stringify(body),headers:{origin,cookie,'content-type':'application/json'}});
  const data=await res.json();
  assert.equal(res.status,status,path+' '+(body.op||'')+' '+(data.error||''));
  return {...data,cookie:res.headers.get('set-cookie')?.split(';')[0]}
 }
 try{
  const op=(op,fields={},cookie='',status=200)=>send('/ops',{op,...fields},cookie,status);
  await op('create',{},'',401);
  await send('/ops',{op:'status'},'',403,'https://other.example.org');
  const expired=issue(db);db.exec('UPDATE operator_code SET expires=0');
  await op('login',{code:expired},'',401);
  const code=issue(db),owner=(await op('login',{code})).cookie;
  await op('login',{code},'',401);
  const run=(name,args)=>op(name,args,owner);
  const first=await run('create');
  assert.equal(first.invitations.length,1);assert(!JSON.stringify(await run('status')).includes(first.code));
  await run('revoke',{id:first.issued});
  const player={name:'Tester',pass:randomBytes(18).toString('hex')};
  await send('/register',{...player,invite:first.code},'',403);
  const cookie=(await send('/register',{...player,invite:(await run('create')).code})).cookie;
  const html=await (await fetch(url,{headers:{cookie}})).text();
  const {id,tab}=JSON.parse(html.match(/const realmBoot=(.*),account=realmBoot/)[1]).user;
  for(const action of ['create','status','review','maintenance','inspect','backup','revoke'])await op(action,{id,enabled:true},cookie,401);
  await send('/pulse',{id,tab},cookie);
  await send('/report',{id,tab,body:'hi'},cookie,400);
  const body='Unexpected reward <img src=x> & "gold"';
  const result=await send('/report',{id,tab,body},cookie);
  await send('/report',{id,tab,body},cookie,429);
  const view=await run('status');assert.equal(view.roster[0].online,true);
  assert.equal(view.reports[0].body,body);assert.equal(view.reports[0].name,player.name);
  assert.equal((await run('inspect',{id})).bank[0][1],3);
  assert.equal((await run('review',{id:result.number,status:'Resolved'})).reports[0].status,'Resolved');
  await run('maintenance',{enabled:true});
  assert.equal((await fetch(url)).status,503);
  assert.equal((await fetch(url+'/health')).status,200);
  await send('/action',{id,tab,seq:1,command:{op:'tonic'}},cookie,503);
  await send('/login',player,'',503);
  await run('create');issue(db);
  const info=(await run('backup')).backups;assert(info.last&&!info.error);
  await stop();await start();
  assert.equal((await fetch(url)).status,503);
  await op('status',{},owner,401);
  const fresh=(await op('login',{code:issue(db)})).cookie;
  assert.equal((await op('maintenance',{enabled:false},fresh)).reports[0].status,'Resolved');
  assert.equal((await fetch(url,{headers:{cookie}})).status,200);
  await op('logout',{},fresh);await op('status',{},fresh,401);
  issue(db);
  for(let i=0;i<9;i++)await snapshot(db,file,true,Date.now()+i*1000);
  const files=snapshots(file);assert.equal(files.length,7);
  const copy=new DatabaseSync(path.join(path.dirname(file),'snapshots',files[0]),{readOnly:true});
  for(const table of ['operator_code','sessions','invites'])assert.equal(copy.prepare('SELECT COUNT(*) n FROM '+table).get().n,0);
  assert.equal(copy.prepare('SELECT COUNT(*) n FROM characters').get().n,1);
  assert.equal(copy.prepare('SELECT status FROM reports').get().status,'Resolved');copy.close();
  console.log('PASS operator isolation, login expiry, origin, revocation, rate limiting, resolution, maintenance restart, session expiry and seven checked snapshots')
 }finally{db.close();await stop()}
})()
