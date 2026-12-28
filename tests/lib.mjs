import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const pw=process.env.PLAYWRIGHT_PATH||path.join(ROOT,'../tests/node_modules/playwright/index.mjs');
export const {chromium}=await import(pw);
const T={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.png':'image/png','.json':'application/json','.woff2':'font/woff2','.svg':'image/svg+xml','.mp4':'video/mp4'};
export function serve(){return new Promise(r=>{const s=http.createServer((q,a)=>{let p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(ROOT)||!fs.existsSync(p)){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':T[path.extname(p)]||'application/octet-stream'});fs.createReadStream(p).pipe(a)}).listen(0,'127.0.0.1',()=>r({url:`http://127.0.0.1:${s.address().port}/`,close:()=>s.close()}))})}
export const launch=()=>chromium.launch({args:['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
