'use strict';
// Load only trusted game sources. Requests are plain data, never executable code.
// One synchronous rules context per realm. Each operation selects a character.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=name=>fs.readFileSync(path.join(__dirname,'iso',name+'.js'),'utf8');
const shared='model rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment'.split(' ').map(read).join('\n');
const atlas=read('atlas').split('function floorPlan')[0];
const equipment=read('editor').split('const outfitSlots=')[1].split('function editorPanel')[0];
const body=[shared,read('community').split('function projectRow')[0],atlas,'const outfitSlots='+equipment,fs.readFileSync(path.join(__dirname,'authority.js'),'utf8')].join('\n');
const run=new Function('Date','matchMedia','localStorage','random','uncapped',body);
module.exports=function simulation(cutoff=50){
 if(!Number.isInteger(cutoff)||cutoff<1||cutoff>100)throw Error('OPEN_HUNT_LEVEL must be 1–100');
 const clock={ms:Date.now(),now(){return this.ms}};
 return run(clock,()=>({matches:false}),{getItem:()=>null},()=>crypto.randomInt(0x100000000)/0x100000000,cutoff)
};

