'use strict';
const simulation=require('./simulation.cjs');
// A single process owns the realm clock, tickets and progression. All player
// changes and the corresponding clock are checkpointed in one transaction.
module.exports=function clockwork(db,{clock=Date.now,cutoff=Number(process.env.OPEN_HUNT_LEVEL||50)}={}){
 const rules=simulation(cutoff),people=new Map();
 db.exec('CREATE TABLE IF NOT EXISTS characters(id INTEGER PRIMARY KEY REFERENCES players(id), payload TEXT NOT NULL);'+
 'CREATE TABLE IF NOT EXISTS heartbeat(id INTEGER PRIMARY KEY, stamp INTEGER, serial INTEGER)');
 const upsert=db.prepare('INSERT OR REPLACE INTO characters VALUES(?,?)');
 const beat=db.prepare('INSERT OR REPLACE INTO heartbeat VALUES(1,?,?)');
 const old=db.prepare('SELECT stamp,serial FROM heartbeat WHERE id=1').get();
 let time=old?.stamp||clock(),checkpoint=time;
 rules.restoreSerial(old?.serial||0);
 const dirty=new Set();
 for(const {payload} of db.prepare('SELECT payload FROM characters').all()){
  const p=JSON.parse(payload);rules.migrateTeam(p.game);people.set(p.id,p)
 }
 const working=s=>!!(s.trip||s.mode==='running'||s.ticket||s.travelEnd);
 function flush(){
  if(!dirty.size)return;
  db.exec('BEGIN IMMEDIATE');
  try{
   for(const p of dirty)upsert.run(p.id,JSON.stringify(p));
   beat.run(time,rules.getSerial());db.exec('COMMIT');checkpoint=time;dirty.clear()
  }catch(e){db.exec('ROLLBACK');throw e}
 }
 function tick(){
  const end=Math.max(time,clock());
  const all=[...people.values()];
  let active=all.filter(p=>working(p.game));
  while(time<end&&active.length){
   let next=Math.min(end,time+(end-time>60000?10000:1000));
   for(const {game:s} of active){
    if(s.travelEnd>time)next=Math.min(next,s.travelEnd);
    if(s.trip)next=Math.min(next,time+Math.max(1,rules.tripLength-s.trip.elapsed))
   }
   time=next;
   for(const p of active){rules.advancePerson(p,time);dirty.add(p)}
   rules.promote(active,time);
   active=active.filter(p=>working(p.game))
  }
  time=end;
  if(time-checkpoint>=5000)flush()
 }
 function join(user){
  tick();
  let p=people.get(user.id);
  if(!p){
   p={id:user.id,name:user.name,seen:time,game:rules.spawn(user.name,time)};
   people.set(p.id,p)
  }
  rules.wake(p,time);dirty.add(p);flush();return p
 }
 function refresh(p){
  tick();rules.wake(p,time);dirty.add(p)
 }
 function apply(p,cmd){
  refresh(p);
  // Reject invalid requests without partial inventory or queue edits.
  const prior=structuredClone(p.game);
  try{rules.command(p,cmd,time)}
  catch(err){p.game=prior;throw err}
  dirty.add(p);
  for(const q of people.values())if(q.game.ticket)dirty.add(q);
  rules.promote(people.values(),time);flush()
 }
 function state(p){
  const {view,public:avatar}=rules.sessionState(p,time);
  const spots={};
  for(const {game:s} of people.values())if(!s.trip&&s.station?.zone===p.game.zone){
   const key=s.station.index,spot=spots[key]??={count:0,line:0};
   if(s.mode==='running')spot.count++;
   if(s.ticket)spot.line++
  }
  const message=p.message;delete p.message;
  const events=p.events||[];delete p.events;return {view,avatar,spots,message,events,cutoff,now:time,saved:checkpoint}
 }
 tick();
 return {inspect:rules.inspection,tick,join,refresh,apply,state,flush,people}
}

