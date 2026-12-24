// Idle Qwest local multiplayer concept. Run with Node.js 20+.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const page=fs.readFileSync(path.join(__dirname,'outputs','IdleQwest.html'),'utf8').replace('/*REALM_HOST*/false','true');
const players=new Map(),messages=[],goals={log:24,ore:16,board:6,bar:4};
const save=path.join(__dirname,'realm.json');
const project=fs.existsSync(save)?JSON.parse(fs.readFileSync(save,'utf8')):{tier:1,items:{}};
function report(name,text){messages.push({name,text});if(messages.length>40)messages.shift()}
const server=http.createServer((req,res)=>{
 const respond=(code,type,body)=>{res.writeHead(code,{'Content-Type':type+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(body)};
 const error=()=>respond(400,'text/plain','Invalid request');
 if(req.method==='GET'&&['/','/index.html'].includes(req.url))return respond(200,'text/html',page);
 if(req.url==='/favicon.ico')return respond(204,'text/plain','');
 if(req.method!=='POST'||req.url!=='/realm')return respond(404,'text/plain','Unknown page');
 if(req.headers.origin!=='http://'+req.headers.host||req.headers['content-type']!=='application/json')return error();
 let raw='';
 req.setEncoding('utf8');req.on('data',bit=>{if(raw.length<2048)raw+=bit});
 req.on('end',()=>{
  if(raw.length>2048)return error();
  let data;try{data=JSON.parse(raw)}catch{return error()}
  const {id,name,task,text,donation}=data||{};
  if(typeof id!=='string'||!id||id.length>70||typeof name!=='string'||name.length>14||typeof task!=='string'||task.length>28)return error();
  const now=Date.now();
  for(const [key,p] of players)if(now-p.when>16000)players.delete(key);
  players.set(id,{name,task,when:now});
  if(typeof text==='string'&&text.trim())report(name,text.trim().slice(0,160));
  let accepted=0;
  if(donation&&Object.hasOwn(goals,donation.id)&&Number.isSafeInteger(donation.qty)&&donation.qty>0){
   const k=donation.id;
   accepted=Math.min(donation.qty,goals[k]-(project.items[k]||0));
   project.items[k]=(project.items[k]||0)+accepted;
   if(accepted)report('Guild',name+' delivered '+accepted+' '+k+'.');
   if(Object.keys(goals).every(k=>project.items[k]===goals[k])){
    project.tier++;project.items={};report('Guild','The hall has reached tier '+project.tier+'!')
   }
   fs.writeFileSync(save,JSON.stringify(project))
  }
  respond(200,'application/json',JSON.stringify({players:[...players.values()],project,messages,accepted}))
 })
});
server.listen(Number(process.env.PORT||4173),'127.0.0.1',()=>console.log('Idle Qwest · http://127.0.0.1:'+server.address().port+'/'));
