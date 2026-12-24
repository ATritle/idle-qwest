const fs=require('fs');
const read=file=>fs.readFileSync('src/'+file,'utf8');
const three=read('three.js');
const part=key=>'data:image/png;base64,'+fs.readFileSync('src/art/'+key+'.png').toString('base64');
const tokens={crest:require('./brand.cjs').crest,
 style:read('game.css'), icons:read('icons.json'), tiles:part('icons'), grove:part('grove'),lands:part('lands'),
 licenses:read('license.txt')+'\n'+read('icon-license.txt'),
 three:'!'+three.slice(three.indexOf('/**')),
 scripts:['model','stage','app','community'].map(k=>read(k+'.js')).join('\n')
};
fs.mkdirSync('outputs',{recursive:true});
fs.writeFileSync('outputs/IdleQwest.html',read('game.html').replace(/@@(\w+)@@/g,(_,k)=>tokens[k]));
