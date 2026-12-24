// Idle Qwest 3D • one persistent realm, Node 24+. No dependencies.
'use strict';
const {createServer}=require('node:http');
const {DatabaseSync}=require('node:sqlite');
const {readFileSync,mkdirSync}=require('node:fs');
const {join,dirname}=require('node:path');

const {randomBytes,createHash,scrypt,timingSafeEqual}=require('node:crypto');
const derive=require('node:util').promisify(scrypt);
const token=()=>randomBytes(32).toString('hex');
const digest=s=>createHash('sha256').update(s).digest('hex');
const DAY=86400000,life=7*DAY;
const hash=(pass,salt)=>derive(pass,salt,64,{N:131072,r:8,p:1,maxmem:160*1024*1024});
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})};
const safe=value=>JSON.stringify(value).replace(/</g,'\\u003c');
const handle=/^[A-Za-z][A-Za-z0-9_]{2,13}$/;
const {defaultFile,setupInvites}=require('./invitations.cjs');
function createRealm({file=defaultFile,origin=process.env.REALM_ORIGIN,inviteOnly=!!origin||process.env.INVITE_ONLY==='1',clock,cutoff,automatic=true}={}){
 if(origin&&!inviteOnly)throw Error('Public realms require invitations.');
 if(origin&&(!origin.startsWith('https://')||new URL(origin).origin!==origin))throw Error('REALM_ORIGIN must be an HTTPS origin without a trailing slash');
 const template=readFileSync(join(__dirname,'outputs','IdleQwest3D.html'),'utf8');
 if(!template.includes('/*REALM_BOOT*/null'))throw Error('Run node build-iso.cjs to build the multiplayer client.');
 mkdirSync(dirname(file),{recursive:true,mode:0o700});
 const db=new DatabaseSync(file);
 db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=3000; PRAGMA foreign_keys=ON;'+
 'CREATE TABLE IF NOT EXISTS players(id INTEGER PRIMARY KEY,name TEXT UNIQUE COLLATE NOCASE,salt TEXT,hash BLOB,game TEXT,rev INTEGER DEFAULT 0,writer TEXT,seq INTEGER DEFAULT 0,saved INTEGER);'+
 'CREATE TABLE IF NOT EXISTS sessions(key TEXT PRIMARY KEY,player INTEGER REFERENCES players(id),expires INTEGER);');
 const query=s=>db.prepare(s);
 const invitations=setupInvites(db);
 const realm=require('./clockwork.cjs')(db,{clock,cutoff});
 const clients=new Map();
 const pulse=setInterval(()=>realm.tick(),500);pulse.unref();


 const auth=query('SELECT id,name,rev,saved FROM players JOIN sessions ON player=id WHERE key=? AND expires>?');
 const players=new Map(),rates=new Map();
 let hashing=0;
 const cookieName=origin?'__Host-iqrealm':'iqrealm';
 const cookie=(s,age)=>cookieName+'='+s+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(origin?'; Secure':'');
 function clean(){
  const now=Date.now();for(const [k,p] of players)if(now-p.at>10000)players.delete(k);
  for(const [k,p] of rates)if(p.until<now)rates.delete(k)
 }
 const timer=setInterval(()=>{clean();query('DELETE FROM sessions WHERE expires<=?').run(Date.now())},60000);timer.unref();
 const ops=require('./admin.cjs').administration({db,realm,file,players,invitations,origin,inviteOnly,fail,clean,automatic});
 const closed=()=>{if(ops.maintenance)fail(503,'Maintenance in progress. Your existing tasks continue.')};
 const server=createServer(async(req,res)=>{
  const nonce=randomBytes(18).toString('base64');
  function send(status,body,html=false){
   ops.count(status);
   res.writeHead(status,{'Content-Type':(html?'text/html':'application/json')+'; charset=utf-8','Cache-Control':'no-store, private',
    'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY',
    'Content-Security-Policy':"default-src 'self'; connect-src 'self'; script-src 'nonce-"+nonce+"'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"});
   res.end(html?body:JSON.stringify(body))
  }
  try{
   const port=server.address().port,host=req.headers.host;
   if(origin?host!==new URL(origin).host:!['127.0.0.1:'+port,'localhost:'+port].includes(host))fail(403,'Invalid host');
   const key=digest((req.headers.cookie||'').split(/;\s*/).find(v=>v.startsWith(cookieName+'='))?.slice(cookieName.length+1)||'');
   const user=auth.get(key,Date.now()),path=req.url;
   if(req.method==='GET'&&path==='/health')return send(200,{ok:true});
   if(req.method==='GET'&&path==='/admin')return send(200,ops.page.replaceAll('<script>','<script nonce="'+nonce+'">'),true);
   if(req.method==='GET'&&path==='/availability')return send(200,{maintenance:ops.maintenance,version:ops.version});
   if(req.method==='GET'&&path==='/legacy'){
    if(!user)fail(401,'Sign in first.');
    const game=query('SELECT game FROM players WHERE id=?').get(user.id).game;
    if(!game)fail(404,'No archived character.');
    res.setHeader('Content-Disposition','attachment; filename="idle-qwest-phase5.json"');
    return send(200,JSON.parse(game))
   }
   if(req.method==='GET'&&['/','/index.html'].includes(path)){
    if(ops.maintenance){
     res.setHeader('Retry-After','15');
     return send(503,'<!doctype html><html lang="en"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Idle Qwest · Maintenance</title><style>body{background:#101219;color:#e7ddca;text-align:center;margin:28vh 8%;font:17px system-ui}h1{font:40px Georgia;color:#f1c882}a{color:#83d5c7}</style><p>Idle Qwest · Beta '+ops.version+'</p><h1>Realm under maintenance</h1><p>Existing tasks and waiting lines continue. This page will reconnect automatically.</p><a href="/">Try again</a><script nonce="'+nonce+'">setInterval(async()=>{try{if((await (await fetch("/availability")).json()).maintenance===false)location.reload()}catch{}},15000)</script></html>',true)
    }
    const boot={user:null,save:null,inviteOnly,version:ops.version};
    if(user){
     const p=realm.join(user),tab=token(),s=realm.state(p);
     clients.set(user.id,{tab,key,seq:0,at:0,n:0});
     boot.user={id:user.id,name:user.name,tab,saved:s.saved,legacy:!!query('SELECT game IS NOT NULL AS old FROM players WHERE id=?').get(user.id).old};
     boot.save=JSON.stringify(s.view);boot.cutoff=s.cutoff;boot.spots=s.spots
    }
    return send(200,template.replaceAll('<script>','<script nonce="'+nonce+'">').replace('/*REALM_BOOT*/null',()=>safe(boot)),true)
   }
   if(path==='/favicon.ico')return send(204,null);
   if(req.method!=='POST'||!['/register','/login','/logout','/action','/pulse','/leave','/ops','/report'].includes(path))fail(404,'Unknown route');
   if(req.headers.origin!==(origin||'http://'+host)||req.headers['content-type']!=='application/json')fail(403,'Invalid origin');
   const cap=path==='/action'?150000:4096;
   if(+req.headers['content-length']>cap)fail(413,'Request too large');
   let size=0,data;const chunks=[];
   for await(const part of req){size+=part.length;if(size>cap)fail(413,'Request too large');chunks.push(part)}
   try{data=JSON.parse(Buffer.concat(chunks).toString())}catch{fail(400,'Invalid request')}
   if(!data||typeof data!=='object')fail(400,'Invalid request');
   if(path==='/ops')return send(200,await ops.handle(req,res,data));
   if(path!=='/logout'&&path!=='/leave')closed();
   if(path==='/register'||path==='/login'){
    const {name,pass,invite}=data;
    if(Object.keys(data).some(k=>!['name','pass','invite'].includes(k)))fail(400,'This realm creates its own characters.');
    if(typeof name!=='string'||!handle.test(name)||typeof pass!=='string'||pass.length<12||pass.length>128)fail(400,'Use a 3–14 character handle and a password of 12–128 characters.');
    const ip=origin?req.headers['x-real-ip']||req.socket.remoteAddress:req.socket.remoteAddress;
    clean();
    for(const k of ['ip:'+ip,'name:'+name.toLowerCase()]){
     if(!rates.has(k))rates.set(k,{until:Date.now()+600000,n:0});
     if(++rates.get(k).n>(k.startsWith('ip:')?40:12))fail(429,'Too many attempts. Try again in ten minutes.')
    }
    if(hashing>=2)fail(429,'Login busy. Please retry shortly.');
    const register=path==='/register';
    if(register&&inviteOnly&&!invitations.valid(invite))fail(403,'An unused invitation is required.');
    const found=query('SELECT id,salt,hash FROM players WHERE name=?').get(name);
    const salt=found?.salt||token();let bytes;
    hashing++;try{bytes=await hash(pass,salt)}finally{hashing--}
    closed();
    let id=found?.id;
    if(register){
     db.exec('BEGIN IMMEDIATE');
     try{
      if(inviteOnly&&!invitations.consume(invite))fail(403,'Invitation already used or expired.');
      const result=query('INSERT OR IGNORE INTO players(name,salt,hash) VALUES(?,?,?)').run(name,salt,bytes);
      if(!result.changes)fail(409,'That handle is already taken.');
      id=result.lastInsertRowid;db.exec('COMMIT')
     }catch(e){db.exec('ROLLBACK');throw e}
    }else if(!found||!timingSafeEqual(found.hash,bytes))fail(401,'Invalid handle or password.');
    clients.delete(id);players.delete(id);
    query('DELETE FROM sessions WHERE player=?').run(id);
    const secret=token();
    query('DELETE FROM sessions WHERE key=? OR expires<=?').run(key,Date.now());
    query('INSERT INTO sessions VALUES(?,?,?)').run(digest(secret),id,Date.now()+life);
    res.setHeader('Set-Cookie',cookie(secret,life/1000));return send(200,{ok:true})
   }
   if(!user||!auth.get(key,Date.now())||data.id!==user.id)fail(401,'Your session changed. Reload to sign in.');
   if(path==='/logout'){
    query('DELETE FROM sessions WHERE key=?').run(key);
    res.setHeader('Set-Cookie',cookie('',0));if(players.get(user.id)?.key===key)players.delete(user.id);
    return send(200,{ok:true})
   }
   const client=clients.get(user.id);
   if(!client||client.tab!==data.tab||client.key!==key)fail(409,'Reload to reconnect to the current realm.');
   if(Date.now()-client.at>=1000){client.at=Date.now();client.n=0}
   if(++client.n>18)fail(429,'Slow down and retry.');
   if(path==='/report')return send(200,ops.report(user.id,data));
   if(path==='/leave'){players.delete(user.id);realm.flush();return send(200,{ok:true})}
   const p=realm.people.get(user.id);
   if(path==='/action'){
    if(Object.keys(data).some(k=>!['id','tab','command','seq'].includes(k)))fail(400,'Unexpected fields');
    if(!Number.isSafeInteger(data.seq)||data.seq!==client.seq+1)fail(409,'Out of order. Reload to continue.');
    client.seq++;
    realm.apply(p,data.command)
   }else{
    if(Object.keys(data).some(k=>!['id','tab','face','x','z'].includes(k)))fail(400,'Only visual position is accepted.');
    realm.refresh(p)
   }
   clean();
   const {view,avatar,spots,message,events,cutoff,now,saved}=realm.state(p);
   // Client coordinates only smooth cosmetic movement. A task always uses
   // the actual station selected by the simulator, even during a deposit.
   if((!p.game.station||p.game.travelEnd)&&!p.game.trip&&!p.game.rebirth&&[data.x,data.z].every(v=>Number.isFinite(v)&&v>=-90&&v<=48)){
    avatar.x=data.x;avatar.z=data.z
   }
   if(Number.isFinite(data.face))avatar.face=data.face;
   players.set(user.id,{p:avatar,at:Date.now(),key});
   return send(200,{view,spots,message,events,cutoff,now,saved,players:Array.from(players.values(),a=>a.p).filter(a=>a.id!==user.id).slice(0,100)})
  }catch(err){
   if(!err.status)console.error('Realm request failed',err.code||err.name);
   send(err.status||500,{error:err.status?err.message:'Realm unavailable'})
  }
 });
 server.on('close',()=>{clearInterval(pulse);clearInterval(timer);realm.flush();const pending=ops.stop();if(pending)pending.then(()=>db.close(),()=>db.close());else db.close()});
 return server
}
module.exports={createRealm};
if(require.main===module){
 const server=createRealm();
 const host=process.env.REALM_ORIGIN&&process.env.REALM_CONTAINER==='1'?'0.0.0.0':'127.0.0.1';
 server.listen(Number(process.env.PORT||4174),host,()=>console.log('Idle Qwest • '+(process.env.REALM_ORIGIN||'http://127.0.0.1:'+server.address().port)+'/'));
 for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>server.close())
}
