import express from 'express';
import cors from 'cors';
import dns from 'node:dns/promises';
import net from 'node:net';

const app=express();
app.use(cors());
app.use(express.json({limit:'1mb'}));
const PORT=process.env.PORT||3001;

function isPrivate(ip){
  if(net.isIPv4(ip)){
    const p=ip.split('.').map(Number);
    return p[0]===10||p[0]===127||p[0]===0||p[0]===169&&p[1]===254||p[0]===172&&p[1]>=16&&p[1]<=31||p[0]===192&&p[1]===168||p[0]>=224;
  }
  if(net.isIPv6(ip))return ip==='::1'||ip.startsWith('fc')||ip.startsWith('fd')||ip.startsWith('fe80');
  return true;
}
async function safeUrl(raw){
  const u=new URL(raw);
  if(!['http:','https:'].includes(u.protocol))throw new Error('Only HTTP/HTTPS URLs are supported.');
  if(u.username||u.password)throw new Error('URLs containing credentials are not allowed.');
  const host=u.hostname.toLowerCase();
  if(host==='localhost'||host.endsWith('.local'))throw new Error('Local addresses are not allowed.');
  const records=await dns.lookup(host,{all:true});
  if(!records.length||records.some(x=>isPrivate(x.address)))throw new Error('Private or local network destinations are not allowed.');
  return u;
}
function meta(html,key){
  const escaped=key.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
  const patterns=[
    new RegExp(`<meta[^>]+(?:property|name)=["']${escaped}["'][^>]+content=["']([^"']*)["'][^>]*>`,'i'),
    new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:property|name)=["']${escaped}["'][^>]*>`,'i')
  ];
  for(const p of patterns){const m=html.match(p);if(m)return m[1].replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");}
  return '';
}
app.get('/api/health',(_req,res)=>res.json({ok:true,service:'Newsroom Photo Card Studio API'}));
app.get('/api/meta',async(req,res)=>{
  try{
    const u=await safeUrl(String(req.query.url||''));
    const response=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 NewsroomCardStudio/1.0','Accept':'text/html'},signal:AbortSignal.timeout(12000),redirect:'manual'});
    if(response.status>=300&&response.status<400)return res.status(400).json({error:'This site redirected the request. Open the final article URL and try again.'});
    if(!response.ok)throw new Error(`Source returned HTTP ${response.status}`);
    const type=response.headers.get('content-type')||'';
    if(!type.includes('text/html'))throw new Error('The URL did not return an HTML article page.');
    const html=(await response.text()).slice(0,2_000_000);
    const title=meta(html,'og:title')||meta(html,'twitter:title')||(html.match(/<title[^>]*>(.*?)<\/title>/is)||[])[1]?.replace(/<[^>]+>/g,'').trim()||'';
    const description=meta(html,'og:description')||meta(html,'description')||meta(html,'twitter:description');
    let image=meta(html,'og:image')||meta(html,'twitter:image');
    if(image){try{image=new URL(image,u).href}catch{image=''}}
    res.json({title,description,image,siteName:meta(html,'og:site_name')||u.hostname});
  }catch(e){res.status(400).json({error:e.message||'Unable to fetch metadata.'})}
});

app.get('/api/image',async(req,res)=>{
  try{
    const u=await safeUrl(String(req.query.url||''));
    const upstream=await fetch(u,{headers:{'User-Agent':'Mozilla/5.0 NewsroomCardStudio/1.0','Accept':'image/avif,image/webp,image/png,image/jpeg,image/*'},signal:AbortSignal.timeout(15000),redirect:'manual'});
    if(upstream.status>=300&&upstream.status<400)return res.status(400).json({error:'Image source redirected. Use another image URL.'});
    if(!upstream.ok)throw new Error(`Image source returned HTTP ${upstream.status}`);
    const type=upstream.headers.get('content-type')||'';
    if(!type.startsWith('image/'))throw new Error('The source did not return an image.');
    const bytes=Buffer.from(await upstream.arrayBuffer());
    if(bytes.length>12*1024*1024)throw new Error('Image exceeds the 12 MB proxy limit.');
    res.set('Content-Type',type);res.set('Cache-Control','public, max-age=3600');res.send(bytes);
  }catch(e){res.status(400).json({error:e.message||'Unable to proxy image.'})}
});

app.post('/api/summarize',(req,res)=>{
  const raw=String(req.body?.text||'').replace(/\s+/g,' ').trim();
  if(!raw)return res.status(400).json({error:'Text is required.'});
  if(raw.length>30000)return res.status(413).json({error:'Text is too long (maximum 30,000 characters).'});
  const sentences=raw.split(/(?<=[.!?।])\s+/).filter(Boolean);
  const headline=(sentences[0]||raw).slice(0,150);
  const caption=sentences.slice(1,3).join(' ').slice(0,320)||raw.slice(0,280);
  res.json({headline,caption,warning:'Basic extractive shortening only. Verify all facts before publication.'});
});
app.listen(PORT,'0.0.0.0',()=>console.log(`Newsroom Photo Card Studio API running on ${PORT}`));
