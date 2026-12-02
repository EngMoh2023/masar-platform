import http from 'node:http';
import { readFile, mkdir, appendFile } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root=path.dirname(fileURLToPath(import.meta.url));
const dataDir=process.env.DATA_DIR || path.join(root,'data');
const port=Number(process.env.PORT||3000);
const page=await readFile(path.join(root,'public','index.html'));
const allowed=new Set(['agent','workflow','booking','integration','knowledge','web','commerce','crm','custom','ux','other']);
const budgets=new Set(['','under-3000','3000-7000','7000-15000','15000-plus']);
const limits=new Map();const windowMs=15*60*1000;
setInterval(()=>{const now=Date.now();for(const [k,v] of limits)if(now-v.start>windowMs)limits.delete(k)},windowMs).unref();
function limit(ip){const now=Date.now();let v=limits.get(ip);if(!v||now-v.start>windowMs){v={start:now,count:0};limits.set(ip,v)}v.count++;return v.count<=12}
function send(res,code,body){res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body))}
function valid(x,min,max){return typeof x==='string'&&x.trim().length>=min&&x.length<=max}
async function body(req){let size=0;const chunks=[];for await(const c of req){size+=c.length;if(size>16000){const e=new Error('too large');e.status=413;throw e}chunks.push(c)}return JSON.parse(Buffer.concat(chunks).toString('utf8'))}
const server=http.createServer(async(req,res)=>{
 res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');res.setHeader('X-Frame-Options','DENY');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'");
 try{
 const url=new URL(req.url,'http://localhost');
 if((req.method==='GET'||req.method==='HEAD')&&(url.pathname==='/'||url.pathname==='/index.html')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-cache'});return res.end(req.method==='HEAD'?undefined:page)}
 if(req.method==='GET'&&url.pathname==='/health')return send(res,200,{ok:true});
 if(req.method==='POST'&&url.pathname==='/api/leads'){
  if(!limit(req.socket.remoteAddress||'unknown'))return send(res,429,{error:'Too many requests'});
  if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return send(res,415,{error:'JSON required'});
  const origin=req.headers.origin;if(origin){const expected=process.env.PUBLIC_ORIGIN;try{if(expected?origin!==expected:new URL(origin).host!==req.headers.host)return send(res,403,{error:'Origin rejected'})}catch{return send(res,403,{error:'Origin rejected'})}}
  let d;try{d=await body(req)}catch(e){return send(res,e.status||400,{error:'Invalid request'})}
  if(!d||typeof d!=='object'||Array.isArray(d)||d.website||d.consent!==true||!valid(d.name,1,100)||!valid(d.company,1,150)||!valid(d.email,3,150)||!/^\S+@\S+\.\S+$/.test(d.email.trim())||!valid(d.phone||'',0,30)||!allowed.has(d.service)||!budgets.has(d.budget||'')||!valid(d.details,10,2000))return send(res,400,{error:'Invalid fields'});
  const id=randomUUID();const record={id,createdAt:new Date().toISOString(),name:d.name.trim(),company:d.company.trim(),email:d.email.trim(),phone:(d.phone||'').trim(),service:d.service,budget:d.budget||'',details:d.details.trim(),consent:true,language:d.language==='en'?'en':'ar'};
  await mkdir(dataDir,{recursive:true,mode:0o700});await appendFile(path.join(dataDir,'leads.jsonl'),JSON.stringify(record)+'\n',{encoding:'utf8',mode:0o600});return send(res,201,{id});
 }
 return send(res,404,{error:'Not found'});
 }catch(e){console.error('Request failed:',e.code||e.name);if(!res.headersSent)send(res,500,{error:'Unable to process request'});else res.end()}
});
server.listen(port,'0.0.0.0',()=>console.log(`HUMZHS listening on http://localhost:${port}`));
