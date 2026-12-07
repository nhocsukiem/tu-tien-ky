'use strict';
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'../..');
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.gif':'image/gif'};
http.createServer((request,response)=>{
  let pathname;
  try{pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname)}
  catch(e){response.writeHead(400).end();return}
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep)){response.writeHead(403).end();return}
  const stream=fs.createReadStream(file);
  stream.on('open',()=>{response.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});stream.pipe(response)});
  stream.on('error',()=>{if(!response.headersSent)response.writeHead(404);response.end()});
}).listen(8765,'127.0.0.1',511,()=>console.log('QA server listening on 127.0.0.1:8765'));
