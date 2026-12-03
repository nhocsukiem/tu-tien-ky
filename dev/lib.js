'use strict';
// Small shared helpers for the dev tools. Nothing here is loaded by the game.
const crypto=require('crypto');
const sha1=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,16);
// Normalize line endings / trailing spaces so CRLF vs LF never changes a hash.
const norm=s=>String(s).replace(/\r\n/g,'\n').replace(/[ \t]+$/gm,'');
const hashSrc=s=>sha1(norm(s));
module.exports={sha1,norm,hashSrc};
