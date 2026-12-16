import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const page=readFileSync(new URL('demo.html',import.meta.url));
createServer((request,response)=>{
  if(request.url!=='/' && request.url!=='/demo.html'){
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
  response.end(page);
}).listen(4179,'127.0.0.1',()=>console.log('GSA · http://127.0.0.1:4179/'));
