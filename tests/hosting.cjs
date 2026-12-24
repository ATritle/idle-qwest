// Exercise the app behind a simulated reverse proxy. This does not issue certificates.
const assert=require('node:assert/strict'),{request}=require('node:http'),{randomBytes}=require('node:crypto');
const {DatabaseSync}=require('node:sqlite'),{execFileSync}=require('node:child_process');
const {createRealm}=require('../realm.cjs'),path=require('node:path');
(async()=>{
 const dir=path.resolve('work','hosting-'+randomBytes(6).toString('hex'));
 const origin='https://game.example.org',host='game.example.org';
 const file=path.join(dir,'realm.sqlite');
 const server=createRealm({origin,file});await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const run=name=>execFileSync(process.execPath,[name],{encoding:'utf8',env:{...process.env,REALM_DATA:dir}}).trim().split(/\r?\n/).pop();
 let cookie='';
 async function call(url,data=null,headers={}){
  return new Promise((resolve,reject)=>{
   const req=request({host:'127.0.0.1',port:server.address().port,path:url,method:data?'POST':'GET',
    headers:{Host:host,Origin:origin,'Content-Type':'application/json',Cookie:cookie,'X-Real-IP':'192.0.2.1',...headers}},res=>{
     let raw='';res.setEncoding('utf8');res.on('data',c=>raw+=c);
     res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,raw}))
    });
   req.on('error',reject);req.end(data?JSON.stringify(data):undefined)
  })
 }
 try{
  assert.equal((await call('/health')).status,200);
  assert.equal((await call('/',null,{Host:'other.example.org'})).status,403);
  assert.equal((await call('/register',{}, {Origin:'https://other.example.org'})).status,403);
  const name='Invited',pass=randomBytes(16).toString('hex');
  assert.equal((await call('/register',{name,pass})).status,403);
  const invite=run('invitations.cjs');
  const r=await call('/register',{name,pass,invite});
  assert.equal(r.status,200);
  const header=r.headers['set-cookie'][0];assert.match(header,/^__Host-iqrealm=.*HttpOnly.*SameSite=Strict.*Secure/);
  cookie=header.split(';')[0];
  const page=await call('/');assert.match(page.headers['cache-control'],/no-store/);
  const nonce=page.headers['content-security-policy'].match(/nonce-([^']+)/)[1];assert(page.raw.includes('<script nonce="'+nonce+'">'));
  const boot=JSON.parse(page.raw.match(/const realmBoot=(.*),account=realmBoot/)[1]);
  const {id,tab}=boot.user;
  assert.equal((await call('/action',{id,tab,seq:1,command:{op:'start',key:'mine'}})).status,200);
  const backup=run('backup.cjs'),copy=new DatabaseSync(backup,{readOnly:true});
  assert.equal(copy.prepare('SELECT count(*) AS n FROM characters').get().n,1);
  assert.equal(copy.prepare('SELECT count(*) AS n FROM sessions').get().n,0);
  assert.equal(copy.prepare('SELECT count(*) AS n FROM invites').get().n,0);copy.close();
  const recovered=createRealm({file:backup,origin});await new Promise(r=>recovered.listen(0,'127.0.0.1',r));await new Promise(r=>recovered.close(r));
  console.log('PASS proxy host and origin checks, secure cookies, single-use invite CLI, script nonce, live backup and restore')
 }finally{await new Promise(r=>server.close(r))}
})();
