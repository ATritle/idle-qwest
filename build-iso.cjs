const fs=require('fs'),read=(f,dir='iso')=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^\uFEFF/,'');
const src=f=>read(f,'src'),modules=names=>names.split(' ').map(k=>read(k+'.js')).join('\n');
const lib=src('three.js'),engine=modules('render dungeon backdrop form wardrobe sprites actors logic drops phantom storm shock sound play fauna bestiary ponds stations portraits wilds vault explore journey dress arms trainers evolutionArt evolutionMotion companions scouting survey visitors adventure');
const wav=fs.readFileSync('iso/audio/dungeon.wav'), cues=JSON.parse(read('audio/cues.json'));
if(wav.toString('ascii',0,4)!=='RIFF'||wav.toString('ascii',36,40)!=='data'||wav.readUInt16LE(20)!==1||
 wav.readUInt16LE(22)!==1||wav.readUInt32LE(24)!==24000||wav.readUInt16LE(34)!==16||
 wav.readUInt32LE(40)!==wav.length-44)throw Error('Expected mono 24 kHz PCM16 with a standard WAV header');
for(const [start,count] of Object.values(cues).flat()){
 if(start<0||count<=0||2*(start+count)>wav.length-44)throw Error('Invalid sound cue')
}
const ambience=Object.fromEntries(['crypt','grove','cavern','grave','vault','hearth'].map(key=>
 [key,fs.readFileSync('iso/audio/'+key+'.mp3').toString('base64')]));
const audioBank='const ambienceClips='+JSON.stringify(ambience)+';\n'+'const foleyPCM="'+wav.subarray(44).toString('base64')+'",foleyCues='+JSON.stringify(cues)+';\n';
const values={crest:require('./brand.cjs').crest,style:read('game.css'),icons:src('icons.json'),tiles:'data:image/png;base64,'+fs.readFileSync('src/art/icons.png').toString('base64'),three:'!'+lib.slice(lib.indexOf('/**')),licenses:src('license.txt')+'\n'+src('icon-license.txt'),scripts:'let world;\n'+modules('model network lootart rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment materialArt app atlas editor starter fieldguide planner routes')+'\nfunction crypt(){\n'+audioBank+engine+'\n}\n'+modules('community')};
new Function(values.scripts.replaceAll('@@',''));
fs.mkdirSync('outputs',{recursive:true});
fs.writeFileSync('outputs/IdleQwest3D.html',read('game.html').replace(/@@(\w+)@@/g,(_,k)=>values[k]));



















