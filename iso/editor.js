let draft,over;
const hues={head:['482322','bd3437','56587c','f3b345','7d98bc','8d9eab','63a465'],armour:['713738','9a5430','8395aa','e5ac49','666a91','ae7445','48908e','669c4a'],torso:['b82b36','248667','544897','dd6137'],pants:['474155','ad724f','394a8d','8d3884'],boots:['84402c','393245','8198ad','e5b452'],gloves:['cda879','843a22','a1afbe','f8b544'],hair:['cf5227','3c3144','a8a4ad','efae4d','ac2530','c9d1d8'],skin:['de9661','864f43','ffcd9c','b66a46']};
const dye=(l,k,v=1)=>'#'+(l.metal?.[k]||hues[k][l[k]]).match(/../g).map(h=>Math.min(255,round(parseInt(h,16)*v)).toString(16).padStart(2,'0')).join('');
function avatar(c,l,portrait=false,turn=0){
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);
 const ink='#150f1c',gold='#efad4e',shine='#ffe6a2',f=l.face,b=l.body;
 const r=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)},t=(k,v)=>dye(l,k,v);
 function plate(x,y,w,h,k){
  r(x-1,y,w+2,h,ink);r(x,y-1,w,h+2,ink);r(x,y,w,h,t(k,.53));r(x+1,y,w-2,h-1,t(k,.87));
  r(x+1,y,Math.ceil(w*.58),1,t(k,1.43));r(x+1,y+1,1,h-2,t(k,1.16))
 }
 g.save();if(portrait)g.translate(0,7);
 if(!portrait){
  r(9,78,36,2,'#080811');r(14,77,26,4,'#12101a');
  for(let j=0;j<43;j++){const w=11+floor(j/6);r(27-w,22+j,w*2,1,ink);r(28-w,22+j,w*2-2,1,t('torso',.43));r(29-w,22+j,1,1,gold)}
  for(const d of [-1,1]){
   let x=d<0?17:29;
   plate(x,46,8,20,'pants');plate(x,56,8,5,'pants');plate(x-1,64,10,11,'boots');
   plate(x+(d<0?-3:-1),73,12,4,'boots');r(x,65,9,1,gold);
   let a=d<0?8+b*2:38-b*2;
   plate(a,29,8,15,'torso');plate(a,42,8,7,'gloves');plate(a+1,49,6,4,'gloves');r(a+1,44,6,1,gold)
  }
  for(let j=0;j<28;j++){
   let w=(j<15?12-floor(j/4):9+floor((j-14)/4))-b*(j<18?2:0);
   r(27-w,24+j,w*2,1,ink);r(28-w,24+j,w*2-2,1,t('torso',.64));r(30-w,24+j,w-2,1,t('torso',1.03));r(26,24+j,1,1,gold)
  }
  if(l.trim)for(let x of [17,29]){if(l.trim.boots)r(x,71,10,2,shine);if(l.trim.pants)r(x,56,8,2,gold);if(l.trim.gloves)r(x+(x===17?-8:9),46,7,2,shine)}if(l.armour){
   if(l.armour!==5)for(let i=0;i<3;i++)plate(18+i+b,27+4*i,18-2*i-b*2,4,'armour');
   for(let i of (l.armour===5?[9+b]:[9+b,34-b])){plate(i,26,11,6,'armour');plate(i+2,23,7,4,'armour');r(i,31,11,1,gold);if([4,7].includes(l.armour))for(let j=0;j<3;j++)r(i+j*4,21-j%2*3,2,5,t('armour',1.55));if(l.armour===6)for(let j=0;j<4;j++)r(i+j*3,30,2,3,shine)}
  }
  r(17+b,39,20-2*b,4,'#45202a');r(24,39,6,4,gold);r(25,40,4,2,ink);r(18,50,18,1,gold);
  const tier=l.weaponTier??-1,kind=l.weapon;
  const edge=l.metal?.weapon?'#'+l.metal.weapon:['#96b3cf','#fdaa4a','#ffea92','#75deff','#cfabff'][kind];
  const stone=tier===10?'#63dbff':tier<0&&!kind?'#ff602b':edge;
  const shadow='#'+edge.slice(1).match(/../g).map(h=>round(parseInt(h,16)*.49).toString(16).padStart(2,'0')).join('');
  if(l.primary===1){
   r(45,40,5,20,ink);r(46,42,3,17,'#67342d');
   for(let y=44;y<59;y+=3)r(46,y,3,1,'#c68143');
   r(44,58,7,4,ink);r(45,58,5,3,gold);r(47,59,2,1,stone);
   for(let j=0;j<35;j++){
    const flare=(kind===2||kind===4)&&j>=7&&j<13;
    const w=min(3+(tier>=6||flare?1:0),floor((j+1)/2)),x=47+(kind===1?round(4*(1-j/35)**3):0);
    r(x-w-1,5+j,w*2+3,1,ink);r(x-w,5+j,2*w+1,1,edge);
    if(w){r(x,5+j,w,1,shadow);r(x-w,5+j,1,1,'#f5faff')}
   }
   for(let i=0;i<(tier>=8?3:tier>=3||kind>1?2:1);i++)r(47,33-i*5,1,3,i?stone:shine);
   for(const k of [-1,1]){
    const h=tier>=5||kind===4?5:2;
    r(46+5*k,39-h,3,h+4,ink);r(47+5*k,39-h,1,h+3,gold)
   }
   r(41,39,13,4,ink);r(42,39,11,2,gold);r(45,38,5,5,ink);r(46,39,3,3,stone);r(46,39,1,1,shine);
   plate(4,34,11,18,'armour');r(5,42,9,2,gold);r(9,36,2,14,edge)
  }else if(l.primary===2){
   for(let j=0;j<59;j++){let x=41+round(10*Math.sin(j*Math.PI/58));r(41,j+13,1,1,'#cfbf9d');r(x-1,j+13,4,1,ink);r(x,j+13,2,1,l.weapon?edge:'#ae673d');if(j%27<4)r(x-1,j+13,4,1,gold)}
   r(27,43,26,1,shine);r(50,42,3,3,edge)
  }else{
   r(45,18,5,59,ink);r(46,18,2,56,'#7e4331');r(48,18,1,56,tier<0?'#cb8c49':edge);
   for(let y of [21,28,38,53,69,74]){r(44,y,7,3,ink);r(45,y,5,1,gold)}
   for(let j=0;j<l.weaponPlus;j++)r(45,58+3*j,5,1,edge);
   if(kind===1){
    for(let border of [1,0])for(let i=0;i<48;i++){
     const a=i*.108,x=47+round(5*Math.sin(a)),y=12+round(8*Math.cos(a));
     r(x-border,y-border,1+2*border,1+2*border,border?ink:gold)
    }
   }else for(const k of [-1,1]){
    const high=kind===2||kind===4;
    for(let y=high?4:9;y<=20;y++){
     const x=47+k*round(5-abs(13-y)*.39);
     r(x-1,y,3,1,ink);r(x,y,1,1,y<11?edge:gold)
    }
    if(kind===3||tier>=8){r(46+5*k,11,3,3,edge);r(47+5*k,17,1,3,gold)}
   }
   for(let y=kind===2?2:7;y<=18;y++){
    const w=max(0,round(2-abs(y-13)*(y<13&&kind===2?.21:.4)));
    r(46-w,y,w*2+3,1,ink);r(47-w,y,w*2+1,1,stone);
    if(w)r(47-w,y,1,1,shine)
   }
   r(43,19,9,2,gold);r(46,22,3,3,stone)
 }
 }
 const back=turn>=3,hood=l.head===1||l.head===2;
 const bald=!hood&&!l.style;
 for(let j=0;j<(hood?19:back?17:14);j++){
  const w= j<4?4+j: j>=18?8-(j-17):9;
  r(27-w,4+j,w*2,1,ink);r(28-w,4+j,w*2-2,1,t(hood?'head':bald?'skin':'hair',j<8?1.1:j<14?.76:.48));
  if(j>2&&j<18)r(28-w,j+4,1,1,t(hood?'head':bald?'skin':'hair',1.4))
 }
 if(!hood&&l.style===5)for(let x of [18,33]){r(x-1,16,5,10,ink);r(x,16,3,11,t('hair',.77));r(x,17,1,8,t('hair',1.26));r(x+1,26,1,3,gold)}
 if(!hood&&l.style===2)for(let x of [17,32]){r(x,12,6,15,ink);r(x+1,12,4,14,t('hair',.84));r(x+1,14,1,11,t('hair',1.3))}if(!hood&&l.style===3){plate(23,1,8,4,'hair');r(23,5,8,1,gold)}
 if(!back){
  g.save();g.translate(turn*2,0);
  for(let j=0;j<13;j++){
   let w=j<2?4+j:j>8?6-floor((j-8)*.8):6;
   r(26-w,9+j,2*w+2,1,ink);r(27-w,9+j,2*w,1,t('skin',.69));r(28-w,9+j,2*w-3,1,t('skin',1.06))
  }
  for(let x of [22,28]){
   r(x,13,4,1,ink);r(x,15,4,2,ink);r(x+1,15,1,1,'#fff6cc');r(x+2,15,1,1,'#79cfd8')
  }
  r(26,16,2,2,t('skin',1.3));r(25,19,4,1,'#922832');if(f){r(22,17,2,1,'#cf7062');r(30,17,2,1,'#cf7062');r(26,20,2,1,t('skin',1.2));r(21,15,1,1,ink);r(32,15,1,1,ink)}
  if(!hood&&l.style===4)for(let i=0;i<7;i++)r(18+i*2,7-floor(i/2),6,5,t("hair",1+i*.07));
  if(l.beard===1)for(let i=0;i<11;i++)r(22+i,19+i%2,1,1,t("hair",.54));if(l.beard===2){r(22,18,10,2,t("hair",.81));r(21,19,2,2,t("hair",.62));r(31,19,2,2,t("hair",.62))}
  if(l.beard>=3)for(let i=0;i<10;i++){
   let w=l.beard===3?max(1,3-floor(i*.29)):6-floor(i*.59);r(26-w,18+i,w*2+2,1,ink);r(27-w,18+i,w*2,1,t('hair',.66));r(27-w,18+i,w,1,t('hair',1));r(27,18+i,1,1,t('hair',1.42));
   if(l.beard===5&&i%4===0)r(27-w,18+i,w*2,1,gold);if(i===2)r(25,20,4,1,ink)
  }
  g.restore()
 }
 if(l.head===6){r(19,9,16,3,t('head'));r(26,9,2,3,shine)}
 if(l.head===4||l.head===5){
  plate(19,5,16,7,'head');r(18,11,18,2,shine);
  for(let i of [18,34]){r(i,12,2,8,t('head',.75));if(l.head===4)r(i,2,2,9,shine)}
  if(l.head===5&&!back){r(20,17,14,5,t('head',.81));for(let x=22;x<34;x+=3)r(x,17,1,4,ink)}
 }
 if(l.head===3){
  r(18,6,18,4,ink);r(19,7,16,2,gold);
  for(let x of [19,23,26,30,33]){r(x,3,2,5,gold);r(x,3,1,2,shine)}
  r(26,6,2,3,'#cc3031')
 }
 g.restore()
}

const outfitSlots=['weapon',...parts];
function appearance(look=S.look,mask=S.overlay){
 const out={...look},trim={},metal={};
 if(!look.classic){
  const n=look.trainer;
  return {...look,body:n===1||n===2?1:0,face:n===1||n===2?1:0,beard:0,
   head:0,style:4,skin:[2,1,0,3][n],hair:[1,1,0,5][n],armour:0,boots:0,pants:0,gloves:1,
   trim,metal:{head:coatColors[look.coat],torso:coatColors[look.coat],pants:'353243',boots:'794328',gloves:'60382b'}}
 }
 if(S.enchanted&&!mask.weapon)out.weapon=2;
 outfitSlots.forEach((k,i)=>{
  const a=S.worn[i];if(!a||mask[k])return;
  trim[k]=a.rank;if(modFor(a))metal[k]=modFor(a).color;
  out[k]=([ [1,2,3,4],[4,5,2,3],[5,6,4,7],[1,2,3,3],[1,2,3,3],[1,2,2,3],[1,2,2,3] ][i])[a.rank-1];
  if(k==='weapon'&&look.primary!==2){
   // Equipment uses its actual level band. Older drops without a metal
   // keep their rank style. A cosmetic override skips both.
   if(metal[k]){
    const level=requirement(a);
    out.weaponTier=level===99?10:floor(level/10);
    out.weapon=[1,0,2,3,1,2,0,4,3,4,2][out.weaponTier]
   }
   out.weaponPlus=a.plus
  }
  if(a.code==='ward')out.torso=1
 });
 return {...out,trim,metal}
}
function editorPanel(){
 if(!draft.classic)return starterPanel();
 function field(k){
  const name=({style:'Hairstyle',hair:'Hair colour',beard:'Facial hair'})[k]||k;
  const i=outfitSlots.indexOf(k),a=S.worn[i];
  let options=(k==='weapon'?weaponLooks[draft.primary]:wardrobes[k]).map((label,n)=>'<option value="'+n+'" '+(draft[k]===n?'selected ':'')+(n===3&&parts.includes(k)&&!S.unlocks.includes(k)?'disabled>'+label+' · Locked':'>'+label)+'</option>').join('');
  return '<div class="choice"><label for="opt-'+k+'">'+name+'</label><select id="opt-'+k+'" data-part="'+k+'">'+options+'</select>'+(i<0?'':'<label class="mask"><input type="checkbox" data-mask="'+k+'" '+(over[k]?'checked':'')+'>Override</label><small id="wear-'+k+'"></small>')+'</div>'
 }
 return '<form id="renameform"><button type="button" class="btn" data-team-mode="0">Choose a trainer and Idlemon</button><div class="atelier"><div class="preview"><canvas width="54" height="84" id="doll"></canvas><span id="visage"></span></div><div class="fitting"><label>Adventurer name<input name="hero" id="newname" value="'+esc(S.name)+'" required maxlength="14" autocomplete="off"></label><fieldset class="classpick"><legend>Primary weapon</legend>'+classes.map((s,i)=>'<label><input type="radio" name="primary" value="'+i+'" '+(draft.primary===i?'checked':'')+'><strong>'+armsNames[i]+'</strong><small>'+s+'</small></label>').join('')+'</fieldset><div id="specialty"></div><div class="features">'+['body','face','skin','hair','style','beard'].map(field).join('')+'</div><h3>Wardrobe</h3><p>Equipped gear shows by default. Check Override to keep your chosen style in that slot. Only equipment grants stats.</p>'+outfitSlots.map(field).join('')+'</div></div><button class="btn save">Save character</button></form>'
}
function previewLook(){
 if(!draft.classic)return paintTeam();
 $('specialty').textContent=['Automatic fire spells','Automatic sword swings','Automatic bow shots'][draft.primary];
 [...$('opt-weapon').options].forEach((opt,i)=>opt.textContent=weaponLooks[draft.primary][i]);
 const l=appearance(draft,over);avatar($('doll'),l);
 $('visage').textContent=[1,2,4,5].includes(l.head)?'Select No cowl to show your hair.':'';
 outfitSlots.forEach((k,i)=>{
  const a=S.worn[i];$('wear-'+k).textContent=a?(over[k]?'Hidden · ':'Wearing · ')+(i===0?armName((gearSpec(a)?.[0]||tiers[a.rank-1]+' Staff'),draft.primary):gearName(a)):''
 })
}
panel.addEventListener('change',e=>{
 const {part:k,mask:m}=e.target.dataset;
 if(e.target.name==='primary')draft.primary=Number(e.target.value);
 else if(m)over[m]=e.target.checked;
 else if(k){
  draft[k]=Number(e.target.value);
  if(S.worn[outfitSlots.indexOf(k)]||(k==='weapon'&&S.enchanted)){over[k]=true;panel.querySelector('[data-mask="'+k+'"]').checked=true}
 }else return;
 previewLook()
});

$('portrait').onclick=()=>openPage('rename');$('kit').onclick=()=>openPage('kit');
$('fold').onclick=()=>document.body.classList.toggle('journal');
for(let id of ['history','board'])$(id).addEventListener('click',()=>document.body.classList.add('journal'));
$('help').title='Field guide';


