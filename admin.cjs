'use strict';
// Operator authority comes from access to the host, never from a player handle.
const {randomBytes,createHash}=require('node:crypto');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const {version}=require('./version.json');
const codeTable='CREATE TABLE IF NOT EXISTS operator_code(id INTEGER PRIMARY KEY, hash TEXT UNIQUE, expires INTEGER)';
const digest=s=>createHash('sha256').update(s).digest('hex');
const secret=()=>randomBytes(24).toString('base64url');
function issue(db){
 db.exec(codeTable);
 const code=secret();
 db.prepare('INSERT OR REPLACE INTO operator_code VALUES(1,?,?)').run(digest(code),Date.now()+300000);
 return code
}
if(require.main===module){
 const {defaultFile}=require('./invitations.cjs');
 if(!require('node:fs').existsSync(defaultFile))throw Error('Start the realm first.');
 const db=new (require('node:sqlite').DatabaseSync)(defaultFile);
 db.exec('PRAGMA busy_timeout=3000');
 console.log('Private operator sign-in at /admin. Enter this once within five minutes.');console.log(issue(db));db.close()
}
function administration({db,realm,file,players,invitations,origin,inviteOnly,fail,clean,automatic}){
 db.exec(codeTable+';'+`
  CREATE TABLE IF NOT EXISTS operations(id INTEGER PRIMARY KEY,maintenance INTEGER DEFAULT 0);
  INSERT OR IGNORE INTO operations(id) VALUES(1);
  CREATE TABLE IF NOT EXISTS reports(id INTEGER PRIMARY KEY,player INTEGER REFERENCES players(id),at INTEGER,version TEXT,area TEXT,activity TEXT,body TEXT,status TEXT DEFAULT 'Open');
  CREATE INDEX IF NOT EXISTS reports_rate ON reports(player,at);
  CREATE TABLE IF NOT EXISTS audit(at INTEGER,description TEXT);
 `);
 const q=s=>db.prepare(s);
 const log=description=>q('INSERT INTO audit VALUES(?,?)').run(Date.now(),description);
 const page=readFileSync(join(__dirname,'admin.html'),'utf8').replaceAll('@@crest@@',require('./brand.cjs').crest);
 const cookieName=origin?'__Host-iqops':'iqops';
 let session=null,maintenance=!!q('SELECT maintenance FROM operations').get().maintenance;
 const metrics={requests:0,errors:0,rejected:0,lag:0,cpu:0};
 let previous=performance.now(),cpu=process.cpuUsage();
 const sampler=setInterval(()=>{
  const now=performance.now(),span=now-previous,used=process.cpuUsage(cpu);
  metrics.lag=Math.max(0,Math.round(span-1000));
  metrics.cpu=Math.round((used.user+used.system)/(span*10));
  previous=now;cpu=process.cpuUsage()
 },1000);sampler.unref();
 const flush=()=>{realm.tick();realm.flush()};
 const backups=automatic?require('./backup.cjs').scheduler(db,file,flush):null;
 function count(status){
  metrics.requests++;if(status>=500&&status!==503)metrics.errors++;if(status===401||status===403||status===429)metrics.rejected++
 }
 function report(id,data){
  const body=typeof data.body==='string'?data.body.trim():'';
  if(body.length<8||body.length>1200||Buffer.byteLength(body)>3600)fail(400,'Use 8–1,200 characters and keep the report under 3,600 bytes.');
  const now=Date.now();
  const prior=q('SELECT count(*) AS n,max(at) AS last FROM reports WHERE player=? AND at>?').get(id,now-3600000);
  if(prior.n>=8||now-prior.last<15000)fail(429,'Please wait before sending another report. Limit of eight per hour.');
  const {area,activity}=realm.inspect(realm.people.get(id));
  const r=q('INSERT INTO reports(player,at,version,area,activity,body) VALUES(?,?,?,?,?,?)').run(id,now,version,area,activity,body);
  return {number:r.lastInsertRowid}
 }
 function overview(){
  clean();
  const roster=q('SELECT id,name FROM players ORDER BY name').all().map(a=>{
   const p=realm.people.get(a.id);
   return {...a,online:players.has(a.id),...(p?realm.inspect(p):{status:'New'})}
  });
  const reports=q("SELECT reports.id,name,at,version,area,activity,body,status FROM reports JOIN players ON player=players.id WHERE status!='Resolved' OR reports.id IN (SELECT id FROM reports WHERE status='Resolved' ORDER BY at DESC LIMIT 100) ORDER BY status='Resolved',at DESC").all();
  return {version,maintenance,inviteOnly,roster,reports,invitations:invitations.list(),log:q('SELECT * FROM audit ORDER BY rowid DESC LIMIT 12').all(),
   backups:backups?.info,metrics:{...metrics,uptime:Math.floor(process.uptime()),memory:Math.round(process.memoryUsage.rss()/1048576)}}
 }
 let attempts=0,until=0;
 async function handle(req,res,data){
  const {op,id}=data,now=Date.now();
  const setCookie=(value,seconds)=>res.setHeader('Set-Cookie',cookieName+'='+value+'; Path=/; Max-Age='+seconds+'; HttpOnly; SameSite=Strict'+(origin?'; Secure':''));
  if(op==='login'){
   if(now>=until){attempts=0;until=now+60000}
   if(++attempts>20)fail(429,'Try again in one minute.');
   if(typeof data.code!=='string'||!q('DELETE FROM operator_code WHERE hash=? AND expires>?').run(digest(data.code),now).changes)fail(401,'Code expired or invalid. Generate a new operator code on the host.');
   const key=secret();session={hash:digest(key),expires:now+12*3600000};setCookie(key,43200);log('Operator signed in');
   return overview()
  }
  const key=(req.headers.cookie||'').split(/;\s*/).find(k=>k.startsWith(cookieName+'='))?.slice(cookieName.length+1);
  if(!session||session.expires<=now||session.hash!==digest(key||'')){
   if(op==='initial')return {signedIn:false};
   fail(401,'Sign in with an operator code.')
  }
  if(op==='logout'){session=null;setCookie('',0);log('Operator signed out');return {ok:true}}
  if(op==='status'||op==='initial')return overview();
  if(op==='create'){
   if(invitations.list().length>=100)fail(409,'Revoke an unused invitation first.');
   const code=invitations.issue();
   const item=q('SELECT rowid AS id FROM invites WHERE hash=?').get(digest(code));
   log('Issued invitation #'+item.id);return {...overview(),code,issued:item.id}
  }
  if(op==='maintenance'){
   if(typeof data.enabled!=='boolean')fail(400,'Invalid setting.');
   flush();q('UPDATE operations SET maintenance=? WHERE id=1').run(+data.enabled);
   maintenance=data.enabled;
   if(maintenance)players.clear();
   log(maintenance?'Closed realm for maintenance':'Reopened realm')
  }else if(op==='backup'){
   if(!backups)fail(409,'Scheduler disabled.');
   await backups.run();log('Verified database snapshot')
  }else{
   if(!Number.isSafeInteger(id)||id<=0)fail(400,'Invalid record.');
   if(op==='inspect'){
    const p=realm.people.get(id);
    if(!p)fail(404,'No character yet.');
    return {name:p.name,...realm.inspect(p,true)}
   }
   if(op==='revoke'){
    if(!invitations.revoke(id))fail(404,'Invitation already used or removed.');
    log('Revoked invitation #'+id)
   }else if(op==='review'&&['Open','Investigating','Resolved'].includes(data.status)){
    if(!q('UPDATE reports SET status=? WHERE id=?').run(data.status,id).changes)fail(404,'Report missing.');
    log('Report #'+id+' · '+data.status)
   }else fail(400,'Unknown operation.')
  }
  return overview()
 }
 return {page,version,count,handle,report,get maintenance(){return maintenance},
  stop(){clearInterval(sampler);return backups?.stop()}}
}
module.exports={administration,issue};
