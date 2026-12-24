// Tiny item silhouettes use the same metal, leather and torch colours as the dungeon.
const itemStyle=document.createElement('style');
const gearGlyphs=[
['..........oo..','.........ogyo.','........oyffyo','........ogrygo','.......ooyggo.','......ogoooo..','.....owo......','....owo.......','...ogo........','..owo.........','.owo..........','ogoo..........','oo............'],
['....ooooo....','..ooslllsoo..','.osllgllssso.','.oslhglssddo.','oslllgssssdso','ollllgssssddo','oogggggggggoo','osooogogoooso','oso..oho..odo','oso..oho..odo','oso..ogo..odo','.oo...o...oo.'],
['..oo.....oo..','.olgo...ogso.','ollsggooogsso','ohlsllgglssdo','osslllyllssdo','.odsssgssddo.','..ogssgssgo..','..olgggggso..','..olllllsdo..','..ogsssssgo..','..olgggggso..','...ooooooo...'],
['..ooo...ooo..','.orrrooorrro.','orrrrgygrrrro','orrrrgggrrrro','orroorrroorro','oggoorrrooggo','ooo.orrro.ooo','...orrbrro...','...ogggggo...','...orrbrro...','..orrbbbrro..','..ogggggggo..','...ooooooo...'],
['..ooooooooo..','..owwwggwwo..','..osssyyddo..','..olssssddo..','..osssdssdo..','..ossdodddo..','..olsdoosdo..','.olldo.ossdo.','.osddo.odsdo.','.ossdo.odsdo.','.ogwgo.ogwgo.','.ooooo.ooooo.'],
['......oooooo.','.....olllllso','.....oggggggo','......owwwwo.','......owwbbo.','.....owwwbbo.','.....oggggbo.','...oowwygwbo.','.oowwwwggwbo.','owwwwbbbbboo.','oggggggoobbo.','ooooooo..ooo.'],
['....oo.oo....','..oosoolsoo..','.ololsolsoso.','.osolsolsoso.','.osolssssodo.','.ossllllsddo.','..olsssdddooo','..osssdddsllo','..oddddsllso.','...oggggggo..','...owwwwwbo..','...oggggggo..','...ooooooo...']
];
gearGlyphs.push(['..........oo.','.........olho','........ohllo','.......ohlolo','......ohlo.oo','.....ohlo....','....ohlo.....','...ohlo......','..ohlo.......','.ohlo........','ohlooo.......','olllso.......','.oo.oo.......'],['.....oooo....','...oolhhloo..','..ollsslllo..','.olssllslllo.','.osllsslsslo.','.olssllssllo.','.ossllsslsso.','.osllssllsso.','..ossllssso..','...olssloo...','....oooo.....']);
gearGlyphs.push(
 ['....ooooo','..oorryrroo','.orryrrrhroo','orrhrrrrrrro','orrorrhyrrro','obrrrrrrrrbo','.oobbggbboo','....olho','....olho','...olhlo','...osllo','....ooo'],
 ['......o','.....oyo','.....ogo','....ogygo','...ogyhgo','..ogyygggo','.ogyhggwwo','.oyhggwwbo','.oyggwwwbo','..owwwbbo','...obboo'],
 ['.....oo','....ocfo','...ocfcco','..ocfcccvo','.ocfcccvsvo','.ofcccvsvvo','.occvcsvvvo','.ocvcsvvvo','..ovsvvvo','...ovvvo','....ovo','.....o'],
 ['.........oo','......oosslo','...oossllldo','oosllllllsdo','osssllssdsoo','oddsssddollo','oooddoosssdo','ossoosssddoo','olssssddoooo','oddssddooldo','oodddoosddo','..ooodddo','....ooo'],
 ['......o','..oo.olo.oo','..olooloolo','..olhlhhllo','...olhfhlo','o...olyclo..o','ovu..ouo..uvo','.ouv.ouo.uuo','...ouououo','....ouuuo','.....ouo','......uo'],
 ['....ooooo','..oochhhcoo','.ochcccccvo','ochccvcvvcvo','ohccvcvcvvvo','ohcvcfcvvvvo','occvcvcvvvvo','ocvcvcvvsvvo','.ovvvvsvsvo','..oovvvoo','....ooo'],
 ['.....s','......l..s','.....l..l','....s..s','...ry.r','...wg.w','....w.w','.ooowowooooo','.oygggggggo','..obwwwwbo','...obbbbo','..ooggggoo'],
 ['....ooooo','....owgwo','....ollyo','....olhso','...olllsso','..olvccvvso','.olvchcvsvo','.olcccvvvvo','.occcvvvsvo','..ovvvvsvo','...osssso','....oooo']
);
gearGlyphs.push(['........oooo.','......ooggyo.','.....oggyobo.','....ooyoo.bo.','.......o..bo.','......o...wo.','.....o....wo.','....o....owo.','...o....owo..','..o....owo...','.o....owo....','oyggggo......','oooooo.......']);
gearGlyphs.forEach((rows,i)=>{
 const c=document.createElement('canvas');c.width=c.height=16;const g=c.getContext('2d');
 const pal={u:'#68b472',v:'#6662bc',c:'#65ccfd',o:'#100e1c',s:'#8390a6',l:'#d4d1c2',h:'#fff9db',d:'#484361',b:'#592c23',r:'#bd3c39',w:'#a86736',g:'#cc8e35',y:'#ffdc70',f:'#fff9ae'};
 rows.forEach((line,y)=>[...line].forEach((v,x)=>{if(v!=='.'){g.fillStyle=pal[v];g.fillRect(1+x,1+y,1,1)}}));
 itemStyle.textContent+='.art.a'+(21+i)+'{background-image:url('+c.toDataURL()+');background-size:100%;image-rendering:pixelated}'
});
document.head.append(itemStyle);
let equipmentTab='bag';
function findNotice(a){
 const n=document.createElement('button');
 const rare=relicBook[a.code],prior=document.querySelector('.discovery');
 if(!rare&&prior?.classList.contains('relicFind'))return;
 n.className='discovery rarity'+a.rank+(rare?' relicFind':'');n.innerHTML=itemIcon(a)+'<span>'+(rare?'<small>RELIC  ·  1 IN '+fmt(rare.odds)+'</small>':'')+gearName(a)+'<small>Bag · '+(rare?relicText(a.code):bonusLine(a))+'</small></span>'+icon('ChevronRight');
 n.onclick=()=>{if(rare)relicAction('r-view',a.code);else openPage('pack');n.remove()};
 document.querySelector('.discovery')?.remove();document.body.append(n);setTimeout(()=>n.remove(),rare?8000:4500)
}


// Apply the material to each pixel of the base silhouette, retaining its shading.
const itemPaint=new Map();
function itemIcon(item){
 const metal=modFor(item)?.color;
 if(!metal)return art(21+item.slot);
 const sprite=item.slot||[0,-1,17][S.look.primary],stamp=metal+'/'+sprite;
 if(!itemPaint.has(stamp)){
  const pixels=sprite===-1?['............oo','...........olo','..........olso','.........olso','........olso','.......olso','......olso','..oo.olso','..ogooso','...oggo','...owoogo','..owo..oo','.ogo','..o']:gearGlyphs[sprite];
  const c=document.createElement('canvas');c.width=c.height=16;
  const pen=c.getContext('2d'),ink={o:'#120f1b',h:'#fffde8',b:'#442a20',f:'#fff7bb'};
  for(const [key,light] of Object.entries({l:1.16,s:.76,d:.39,g:.93,y:1.26,r:.88,v:.51,c:1.2,u:.69,w:.58})){
   ink[key]='rgb('+metal.match(/../g).map(x=>min(255,round(parseInt(x,16)*light))).join(',')+')'
  }
  pixels.forEach((line,y)=>[...line].forEach((key,x)=>{if(ink[key]){pen.fillStyle=ink[key];pen.fillRect(x+1,y+1,1,1)}}));
  itemPaint.set(stamp,'<i class="art forgedIcon" aria-hidden="true" style="background-image:url('+c.toDataURL()+');background-size:100%"></i>')
 }
 return itemPaint.get(stamp)
}
