'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const sources=['index.html','js/seclusion.js','js/seclusion-ui.js','css/seclusion-ui.css'];
const references=new Set();
for(const source of sources){
  const text=fs.readFileSync(path.join(root,source),'utf8');
  for(const match of text.matchAll(/img\/[a-zA-Z0-9._/-]+\.(?:webp|png|jpe?g|svg)/g))
    references.add(match[0]);
}
const missing=[];
for(const reference of references){
  let directory=root;
  for(const segment of reference.split('/')){
    const names=fs.readdirSync(directory);
    if(!names.includes(segment)){missing.push(reference);break}
    directory=path.join(directory,segment);
  }
}
console.log(JSON.stringify({sources,checked:references.size,missing},null,2));
if(missing.length)process.exitCode=1;
