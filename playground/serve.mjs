import http from 'node:http';
import path from 'node:path';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url)),port=Number(process.env.PLANNING_PREVIEW_PORT||5180);
http.createServer(async(req,res)=>{try{const url=new URL(req.url,'http://localhost'),file=path.join(root,url.pathname.endsWith('/')?url.pathname+'index.html':url.pathname);const bytes=await readFile(file);res.setHeader('Content-Type',/\.m?js$/.test(file)?'text/javascript':file.endsWith('.css')?'text/css':file.endsWith('.jpg')?'image/jpeg':'text/html');res.setHeader('Cache-Control','no-store');res.end(bytes)}catch{res.writeHead(404);res.end('Not found')}}).listen(port,'127.0.0.1',()=>console.log(`Planning playground: http://127.0.0.1:${port}/playground/#plan`));
