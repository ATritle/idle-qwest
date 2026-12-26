'use strict';
const assert=require('node:assert/strict'),{DatabaseSync}=require('node:sqlite');
const db=new DatabaseSync(':memory:');
db.exec('CREATE TABLE players(id INTEGER PRIMARY KEY)');
let time=1800000000000,id=0;
const room=()=>require('../clockwork.cjs')(db,{clock:()=>time});
let r=room();
function newPlayer(){
 db.prepare('INSERT INTO players VALUES(?)').run(++id);
 return r.join({id,name:'Player'+id})
}
function advance(seconds){time+=seconds*1000;r.tick()}
const apply=(p,op,key,extra={})=>r.apply(p,{op,key,...extra});
const start=(p,key,extra={})=>apply(p,'start',key,extra);
const reset=()=>{for(const p of r.people.values())if(!p.game.trip&&!p.game.rebirth)apply(p,'stop')};
let people=Array.from({length:6},newPlayer);
for(const p of people)start(p,'mine');
advance(12);
const summary=()=>people.map(({game:s})=>s.waiting?.position||s.mode);
assert.deepEqual(summary(),['running','running','running',1,2,3]);
advance(200);
assert.equal(people[3].game.energy,3600000);assert.equal(people[3].game.xp,0);
assert(people[0].game.xp>0);
apply(people[0],'pause');assert.equal(people[3].game.mode,'running');
apply(people[0],'pause');assert.equal(people[0].game.waiting.position,3);
apply(people[5],'stop');assert.equal(people[0].game.waiting.position,2);
r.flush();r=room();people=[...r.people.values()];
apply(people[1],'stop');assert.equal(people[4].game.mode,'running');
assert.equal(people[0].game.waiting.position,1);
reset();
for(const p of people)start(p,'netShrimp');
advance(11);assert.deepEqual(summary(),['running','running','running',1,2,3]);
advance(30);apply(people[0],'bank');assert.equal(people[3].game.mode,'running');
advance(6);assert.equal(people[0].game.waiting.position,3);
assert.equal(people[0].game.bag.shrimp,1);reset();
for(const [i,p] of people.entries()){
 p.game.bag.shrimp=6;p.game.bag.fish=5;p.game.bag.log=10;
 start(p,i===2?'food':'cookshrimp',{place:i===4?4:9})
}
advance(15);
assert.equal(people[3].game.waiting.position,1);
assert.equal(people[4].game.mode,'running');
assert.equal(people[5].game.waiting.position,2);
advance(25);assert.equal(people[3].game.bag.shrimp,6);
reset();
for(const p of people)start(p,'pack',{place:9,index:13});
advance((Math.max(...people.map(p=>p.game.travelEnd))-time)/1000);assert.equal(people.filter(p=>p.game.mode==='running').length,3);
reset();
for(const p of people)start(p,'hunt99');
const wait=Math.max(...people.map(p=>p.game.travelEnd))-time;
advance(wait/1000);assert.equal(people.filter(p=>p.game.mode==='running').length,6);
advance(18);assert(people.every(p=>p.game.rebirth));
for(const p of people)apply(p,'respawn');
reset();
const p=newPlayer();
apply(p,'lesson');advance(900);r.refresh(p);
assert.equal(p.game.wins,3);assert.equal(p.game.intro,'finished');
assert.equal(p.game.worn[0].code,'ashstaff');assert.equal(p.game.journal.reports[0].waves,3);
apply(p,'j-claim');const gold=p.game.gold;apply(p,'j-claim');assert.equal(p.game.gold,gold);
const q=newPlayer();
apply(q,'plan',undefined,{rows:[['mine',2],['tinVein',2],['bar',2],['wood',2],['board',1]].map(([id,limit])=>({id,limit}))});
apply(q,'run');advance(600);r.refresh(q);assert.equal(q.game.xp,207);
apply(q,'bank');advance(6);r.refresh(q);r.state(q);
apply(q,'forge','smith0x0');assert.equal(q.game.pack.slots[0].kind,'gear');
assert.equal(r.state(q).events.filter(([type])=>type==='smith').length,1);
apply(q,'forge','smith0x0'); // Out of materials. No new sound or replay.
assert.equal(r.state(q).events.length,0);
assert.equal(q.game.bag.board,0);apply(q,'bank');advance(6);apply(q,'wear','0');assert.equal(q.game.worn[0].code,'smith0x0');
apply(q,'tonic');assert.equal(q.game.gold,85);apply(q,'upgrade','wood');assert.equal(q.game.gold,5);
assert.throws(()=>apply(q,'tonic'));assert.equal(q.game.gold,5);
assert.throws(()=>apply(q,'plan',undefined,{rows:[{id:'mine',limit:1,done:1}]}));
assert.throws(()=>start(q,'mine',{place:9}));
assert.throws(()=>start(q,'starVein'));
assert.throws(()=>apply(q,'xp','99999'));
assert.throws(()=>apply(q,'sell','constructor'));
assert.throws(()=>apply(q,'start','__proto__'));
assert.throws(()=>apply(q,'start','wood',{gold:900}));
const mon=newPlayer();
const switchTo=buddy=>apply(mon,'look','',{look:{...mon.game.look,buddy,chosen:1},name:mon.name,overlay:{}});
switchTo(3);start(mon,'mine');advance(310);r.refresh(mon);
const progress=structuredClone(mon.game.idlemon);
assert(progress[3].xp>0);assert.equal(progress[0].xp,0);
assert(mon.game.tracking.tasks.mine.buddyItems>=1);
apply(mon,'stop');switchTo(2);
assert.deepEqual(mon.game.idlemon,progress);
assert.throws(()=>apply(mon,'look','',{name:mon.name,look:mon.game.look,overlay:{},idlemon:[{xp:999999}]}));
apply(mon,'look','',{name:mon.name,look:{...mon.game.look,idlemon:[{xp:999999}]},overlay:{}});
assert.deepEqual(mon.game.idlemon,progress);
const old=newPlayer();delete old.game.idlemon;
r.flush();r=room();
assert.deepEqual(r.people.get(mon.id).game.idlemon,progress);
assert.equal(r.people.get(old.id).game.idlemon.length,4);
console.log('PASS server-owned Idlemon XP, bonus finds, switching and old save upgrade');
console.log('PASS server timing, FIFO, cooking across recipes, separate sites, restarts, deposit re-entry, hunt exception, death, crafting, equipment, market and offline progress');

