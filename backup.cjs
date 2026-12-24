'use strict';
const {DatabaseSync,backup}=require('node:sqlite');
const {defaultFile}=require('./invitations.cjs');
const path=require('node:path'),fs=require('node:fs');
const dirFor=file=>path.join(path.dirname(file),'snapshots');
function snapshots(file){
 const dir=dirFor(file);
 return fs.existsSync(dir)?fs.readdirSync(dir).filter(k=>/^daily-\d{13}\.sqlite$/.test(k)).sort().reverse():[]
}
// Publish only a checked, credential-scrubbed snapshot. Never rotate manual copies.
async function snapshot(source,file,daily=false,now=Date.now()){
 const dir=daily?dirFor(file):path.dirname(file);
 fs.mkdirSync(dir,{recursive:true,mode:0o700});
 const dest=path.join(dir,(daily?'daily-':'backup-')+now+'.sqlite');
 const tmp=dest+'.'+require('node:crypto').randomUUID()+'.tmp';
 try{
  await backup(source,tmp);
  fs.chmodSync(tmp,0o600);
  const copy=new DatabaseSync(tmp);
  try{
   if(copy.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name='operator_code'").get())copy.exec('DELETE FROM operator_code');
   copy.exec('PRAGMA journal_mode=DELETE; DELETE FROM sessions; DELETE FROM invites; VACUUM');
   if(copy.prepare('PRAGMA integrity_check').get().integrity_check!=='ok'||copy.prepare('PRAGMA foreign_key_check').get())throw Error('Backup integrity check failed')
  }finally{copy.close()}
  fs.renameSync(tmp,dest);
  if(daily)for(const old of snapshots(file).slice(7))fs.unlinkSync(path.join(dir,old));
  return dest
 }finally{fs.rmSync(tmp,{force:true})}
}
function scheduler(db,file,flush){
 const info={last:Number(snapshots(file)[0]?.slice(6,-7))||0,count:snapshots(file).length,error:false,busy:false};
 let pending=null;
 function run(){
  if(pending)return pending;
  info.busy=true;
  pending=Promise.resolve().then(async()=>{
   flush();
   const now=Date.now();
   await snapshot(db,file,true,now);
   info.last=now;info.count=snapshots(file).length;info.error=false
  }).catch(err=>{info.error=true;console.error('Snapshot failed',err.code||err.name);throw err})
    .finally(()=>{info.busy=false;pending=null});
  return pending
 }
 const check=()=>{if(Date.now()-info.last>=86400000)run().catch(()=>{})};
 const timer=setInterval(check,300000);timer.unref();check();
 return {run,info,stop(){clearInterval(timer);return pending}}
}
module.exports={snapshot,scheduler,snapshots};
if(require.main===module)(async()=>{
 const source=new DatabaseSync(defaultFile,{readOnly:true});
 try{console.log(await snapshot(source,defaultFile))}finally{source.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1});
