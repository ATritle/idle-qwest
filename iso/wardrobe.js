// The robe hangs from the waist on a separate pivot, so it can swing with each stride.
const coatCoal=0x282832,robeSlate=0x191921,robeRuby=0xbc2227,pewter=0x777782,opal=0xffc04f;
function mageTunic(f){
 f.loft([[-.112,.196,.151],[.08,.166,.116],[.19,.176,.13],[.4,.236,.158],[.505,.249,.128],[.55,.158,.097],[.61,.118,.091]],coatCoal,13,24,(u,t)=>1+.054*cos(8*u+2*t));
 f.stick([0,.45,0],[0,.72,0],.076,skin,15);
 for(let k of [-1,1]){
 f.curve([[k*.216,.518,.031],[k*.168,.442,.129],[k*.092,.372,.161],[0,.316,.171]],.04,robeRuby,14);
 f.curve([[k*.232,.531,.022],[k*.183,.447,.135],[k*.093,.358,.18],[0,.307,.184]],.011,pewter,1);
 f.curve([[k*.222,.523,-.06],[k*.158,.49,-.125],[0,.43,-.154]],.017,pewter,1);
 f.stick([.073*k,.35,.173],[.054*k,.105,.135],.022,robeRuby,14);
 f.ball(k*.185,.066,.034,.047,.066,.074,hide,20);
 }
 for(let j=0;j<3;j++)robeBand(f,.074+j*.043,.196,.154,.044,j==1?robeRuby:pewter);
 f.ball(0,.131,.156,.073,.066,.026,pewter,1);
 f.ball(0,.132,.186,.035,.041,.018,opal,5);
 f.ball(0,.35,.184,.042,.058,.021,opal,5);
 f.loft([[.49,.237,.145],[.545,.26,.146],[.595,.154,.111]],robeRuby,14,24);
 robeBand(f,.509,.249,.156,.024,pewter);
}
function tunicHem(f){
 // A fitted lower edge, open at the legs. Only the mantle trails behind.
 f.loft([[-.112,.195,.148],[-.071,.204,.153],[.01,.19,.155],[.08,.18,.138]],coatCoal,13);
 f.ring(0,-.091,0,.199,.15,.012,0xab7040,24);
 for(const k of [-1,1]){
  f.stick([k*.109,.032,.126],[k*.126,-.105,.117],.012,0x362236,24);
  f.ball(k*.15,.004,.105,.066,.079,.061,0x613925,24);
  f.stick([k*.108,.025,.157],[k*.184,.025,.145],.016,0x9c5532,24);
  f.ball(k*.151,.011,.166,.015,.018,.011,oldGold,1)
 }
}
function mageMantle(f){
 const hem=(u,v)=>new V((u-.5)*(.495+.19*v+.06*sin(PI*v)),-.97*v-.226*v*(1-Math.abs(u*2-1)),-.14-.195*v-.056*cos(u*5-2.5)-(.008+.019*v)*cos(23*u));
 // Store the embroidery coordinates in the fabric's pigment channels before
 // animation. The back faces local -Z, so screen right is local -X.
 f.patch(28,18,hem,(u,v)=>{
 const p=hem(u,v);
 return (Math.round(127.5-p.x*340)<<16)|(Math.round(-p.y*200)<<8)
 },18,true,true);
 for(let k of [-1,1]){
 f.curve([0,.21,.55,.8,.99].map(v=>hem(.5+k*.47,v).toArray()),.02,robeRuby,14);
 f.curve([[k*.26,-.948,-.341],[0,-1.147,-.429],[k*.029,-1.048,-.425]],.014,pewter,1);
 }
}
function mageArm(f,k,i){
 if(i===0){
 f.loft([[-.35,.082,.082],[-.24,.092,.091],[-.125,.112,.11],[-.03,.117,.124],[.06,.082,.075],[.087,.013,.013]],coatCoal,13);
 robeBand(f,-.084,.118,.129,.029,pewter);
 robeBand(f,-.14,.111,.113,.044,robeRuby);
 }else if(i==1){
 f.loft([[-.279,.074,.079],[-.237,.093,.092],[-.128,.102,.099],[-.055,.087,.088],[.028,.079,.077]],robeSlate,21);
 for(const h of [-.247,-.123])metalBand(f,h,.104,.106,.032,hide);
 for(const h of [-.23,-.105])f.ring(0,h,0,.101,.103,.011,oldGold,1);
 f.stick([.063*k,-.076,.079],[.054*k,-.261,.067],.017,0x47536c,24,.31);
 f.ball(.047*k,-.135,.098,.023,.029,.018,oldGold,1);
 f.stick([0,-.179,0],[0,-.329,0],.056,skin,15);
 }else{
 f.ball(0,0,.019,.062,.076,.06,skin,21);
 for(let j=0;j<4;j++){
 let u=(j-1.5)*.029;
 f.stick([u,0,.02],[u*1.28,k<0?.103:.031,k<0?.075:.059],.017,skin,15,.77,6)}
 f.ball(-k*.059,.021,.03,.019,.049,.027,skin,15);
 }
}
function mageLeg(f,i){
 if(!i){
  f.loft([[-.458,.061,.062],[-.37,.078,.084],[-.22,.091,.098],[-.092,.103,.11],[.03,.088,.102]],robeSlate,19);
  metalBand(f,-.329,.087,.091,.035,hide);
  f.ball(0,-.411,.047,.077,.086,.064,0x545368,1);
  f.curve([[-.064,-.408,.081],[0,-.428,.115],[.064,-.408,.081]],.011,oldGold,1)
 }else if(i===1){
  f.loft([[-.454,.057,.056],[-.32,.062,.066],[-.205,.082,.083],[-.085,.075,.08],[.018,.059,.066]],robeSlate,19);
  f.loft([[-.45,.072,.073],[-.28,.078,.083],[-.156,.093,.095]],hide,20);
  for(let y of [-.17,-.246,-.382])metalBand(f,y,y===-.382?.079:.094,y===-.382?.081:.096,.027,y===-.17?oldGold:hide);
  f.stick([0,-.18,.09],[0,-.36,.082],.012,0xb4875c,24)
 }else{
  f.ball(0,-.037,.073,.084,.077,.168,hide,20);
  f.ball(0,-.079,.069,.089,.029,.17,0x271727,24);
  robeBand(f,.013,.087,.094,.032,pewter)
 }
}
function mageHead(f){
 f.ball(0,.237,0,.141,.109,.154,coatCoal,13);f.ball(0,.192,.146,.146,.023,.11,robeRuby,14);
 f.ball(0,.158,0,.124,.16,.131,skin,15);
 f.ball(0,.071,.085,.107,.089,.091,skin,15);
 f.loft([[-.193,.017,.016,0,.146],[-.058,.079,.052,0,.132],[.038,.113,.068,0,.114],[.094,.1,.044,0,.118]],beard,4);
 for(let k of [-1,1])f.ball(k*.044,.117,.125,.024,.019,.014,0x291923)
}
function robeBand(f,y,w,d,h,c){if(c===robeRuby)f.loft([[y-h*.5,w,d],[y+h*.5,w,d]],c,14,18);else metalBand(f,y,w,d,h,c)}


