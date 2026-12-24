'use strict';
const {DatabaseSync}=require('node:sqlite'),{join,dirname}=require('node:path'),{homedir}=require('node:os');
const {randomBytes,createHash}=require('node:crypto');
// Reuse the original data directory for existing realms, including their snapshots.
const base=process.env.LOCALAPPDATA||homedir();
const previous=join(base,'IdleQuest','realm.sqlite');
const defaultFile=process.env.REALM_DATA?join(process.env.REALM_DATA,'realm.sqlite'):
 require('node:fs').existsSync(previous)?previous:join(base,'IdleQwest','realm.sqlite');
const digest=s=>createHash('sha256').update(s).digest('hex');
function setupInvites(db){
 db.exec('CREATE TABLE IF NOT EXISTS invites(hash TEXT PRIMARY KEY,expires INTEGER)');
 const lookup=db.prepare('SELECT 1 FROM invites WHERE hash=? AND expires>?');
 const consume=db.prepare('DELETE FROM invites WHERE hash=? AND expires>?');
 return {
  list(){return db.prepare('SELECT rowid AS id,expires FROM invites WHERE expires>? ORDER BY expires DESC').all(Date.now())},
  revoke(id){return db.prepare('DELETE FROM invites WHERE rowid=?').run(id).changes===1},
  issue(){const code=randomBytes(18).toString('base64url');db.prepare('INSERT INTO invites(rowid,hash,expires) VALUES(?,?,?)').run(require('node:crypto').randomInt(1,2**47),digest(code),Date.now()+7*86400000);return code},
  valid:code=>typeof code==='string'&&code.length===24&&!!lookup.get(digest(code),Date.now()),
  consume:code=>consume.run(digest(code),Date.now()).changes===1
 }
}
module.exports={defaultFile,setupInvites};
if(require.main===module){
 require('node:fs').mkdirSync(dirname(defaultFile),{recursive:true,mode:0o700});
 const db=new DatabaseSync(defaultFile);db.exec('PRAGMA busy_timeout=3000');
 console.log('Single-use invitation, valid for seven days');console.log(setupInvites(db).issue());db.close()
}
