const fs=require('fs'),read=(f,dir='iso')=>fs.readFileSync(dir+'/'+f,'utf8').replace(/^\uFEFF/,'');
const src=f=>read(f,'src'),modules=names=>names.split(' ').map(k=>read(k+'.js')).join('\n');
const lib=src('three.js'),engine=modules('render dungeon backdrop form wardrobe sprites actors logic drops phantom storm shock sound play fauna bestiary ponds stations portraits wilds vault explore journey dress arms survey visitors adventure');
const values={crest:require('./brand.cjs').crest,style:read('game.css'),icons:src('icons.json'),tiles:'data:image/png;base64,'+fs.readFileSync('src/art/icons.png').toString('base64'),three:'!'+lib.slice(lib.indexOf('/**')),licenses:src('license.txt')+'\n'+src('icon-license.txt'),scripts:'let world;\n'+modules('model network lootart rules content idle progression resources alchemy armory hunts rewards tools balance relics pack queue journal equipment materialArt app atlas editor planner routes')+'\nfunction crypt(){\n'+engine+'\n}\n'+modules('community')};
new Function(values.scripts.replaceAll('@@',''));
fs.mkdirSync('outputs',{recursive:true});
fs.writeFileSync('outputs/IdleQwest3D.html',read('game.html').replace(/@@(\w+)@@/g,(_,k)=>values[k]));



















