'use strict';
// Embed the same pixel crest in both offline builds and the operator console.
const crest='data:image/svg+xml;base64,'+require('node:fs').readFileSync(require('node:path').join(__dirname,'crest.svg')).toString('base64');
module.exports={crest};
