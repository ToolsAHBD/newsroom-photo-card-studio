import React, { useEffect, useRef, useState } from 'react';

const API = import.meta.env.VITE_API_BASE || '';
const defaults = {
  channel:'NEWSROOM', primary:'#e11d48', accent:'#fbbf24', font:'Hind Siliguri',
  source:'নিজস্ব প্রতিবেদক', logo:'', language:'bn'
};
const initial = {
  mode:'manual', template:'breaking', ratio:'1:1',
  headline:'গুরুত্বপূর্ণ সংবাদ এখানে লিখুন',
  subheadline:'সংবাদের সংক্ষিপ্ত বিবরণ এখানে লিখুন',
  source:'নিজস্ব প্রতিবেদক', date:new Date().toLocaleDateString('bn-BD'),
  time:new Date().toLocaleTimeString('bn-BD',{hour:'2-digit',minute:'2-digit'}),
  notes:'', quote:'', speaker:'বক্তার নাম', designation:'পদবি',
  image:'', zoom:1, x:50, y:50, brightness:100, contrast:100, overlay:78,
  position:'bottom', align:'left', fontSize:62, lineHeight:1.15,
  ticker:'সর্বশেষ সংবাদ • Newsroom Photo Card Studio'
};
function readBrand(){try{return {...defaults,...JSON.parse(localStorage.getItem('npcs-brand')||'{}')}}catch{return defaults}}
function wrap(ctx,text,maxWidth){
  const words=String(text||'').split(/\s+/); const lines=[]; let line='';
  for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}
  if(line)lines.push(line); return lines;
}
function drawHighlighted(ctx,text,x,y,maxWidth,lineHeight){
  const parts=String(text||'').split(/(\*[^*]+\*)/g); let xx=x, yy=y;
  const lines=[];
  for(const part of parts){
    const highlighted=part.startsWith('*')&&part.endsWith('*');
    const clean=highlighted?part.slice(1,-1):part;
    const tokens=clean.split(/(\s+)/);
    for(const token of tokens){
      const w=ctx.measureText(token).width;
      if(xx+w>x+maxWidth&&xx>x){xx=x;yy+=lineHeight}
      if(highlighted){ctx.fillStyle='#fbbf24';ctx.fillText(token,xx,yy)}
      else {ctx.fillStyle='#ffffff';ctx.fillText(token,xx,yy)}
      xx+=w;
    }
  }
  return yy;
}
function drawCard(canvas,data,brand){
  const ctx=canvas.getContext('2d'); if(!ctx)return;
  const [rw,rh]=data.ratio==='9:16'?[9,16]:data.ratio==='4:5'?[4,5]:[1,1];
  const W=1080,H=Math.round(W*rh/rw); canvas.width=W;canvas.height=H;
  ctx.fillStyle='#111827';ctx.fillRect(0,0,W,H);
  const img=new Image();
  img.crossOrigin='anonymous';
  const paint=()=>{
    ctx.fillStyle='#111827';ctx.fillRect(0,0,W,H);
    const split=data.template==='editorial';
    const quote=data.template==='quote';
    if(data.image&&img.complete&&img.naturalWidth){
      const iw=img.naturalWidth,ih=img.naturalHeight;
      let area={x:0,y:0,w:W,h:H};
      if(split)area={x:0,y:0,w:W,h:H*.57};
      if(quote)area={x:W*.08,y:H*.13,w:W*.34,h:H*.34};
      const scale=Math.max(area.w/iw,area.h/ih)*Number(data.zoom||1);
      const sw=iw*scale,sh=ih*scale;
      const cx=(Number(data.x)||50)/100,cy=(Number(data.y)||50)/100;
      ctx.save();ctx.beginPath();
      if(quote){ctx.arc(area.x+area.w/2,area.y+area.h/2,area.w/2,0,Math.PI*2);ctx.clip()}
      else ctx.rect(area.x,area.y,area.w,area.h),ctx.clip();
      ctx.filter=`brightness(${data.brightness}%) contrast(${data.contrast}%)`;
      ctx.drawImage(img,area.x+(area.w-sw)*cx,area.y+(area.h-sh)*cy,sw,sh);
      ctx.restore();ctx.filter='none';
    }
    if(data.template==='editorial'){
      ctx.fillStyle=brand.primary;ctx.fillRect(0,H*.57,W,H*.43);
    } else if(data.template==='live'){
      ctx.fillStyle=brand.primary;ctx.fillRect(0,0,18,H);
      ctx.fillStyle='#dc2626';ctx.beginPath();ctx.arc(70,70,12,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#fff';ctx.font='700 30px Inter';ctx.fillText('LIVE',98,81);
    } else if(data.template==='quote'){
      ctx.fillStyle=brand.primary;ctx.fillRect(0,H*.55,W,H*.45);
    } else {
      const g=ctx.createLinearGradient(0,H*.32,0,H);
      g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,`rgba(0,0,0,${Number(data.overlay)/100})`);
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    }
    if(brand.logo){
      const logo=new Image();logo.onload=()=>{ctx.drawImage(logo,45,35,100,100)};logo.src=brand.logo;
    }
    ctx.fillStyle=brand.accent;ctx.fillRect(48,H*.70,120,9);
    const pad=64;let titleY=data.position==='top'?H*.20:data.position==='center'?H*.52:H*.78;
    if(split)titleY=H*.70;if(quote)titleY=H*.67;
    if(data.template==='live')titleY=H*.67;
    const maxW=W-pad*2;
    const font=brand.font||'Hind Siliguri';
    let size=Number(data.fontSize)||62;
    const maxLines=data.ratio==='9:16'?6:4;
    while(size>30){
      ctx.font=`800 ${size}px "${font}", sans-serif`;
      if(wrap(ctx,data.headline,maxW).length<=maxLines)break;
      size-=2;
    }
    ctx.textAlign=data.align||'left';ctx.textBaseline='top';
    const x=data.align==='center'?W/2:data.align==='right'?W-pad:pad;
    const lineHeight=size*(Number(data.lineHeight)||1.15);
    ctx.font=`800 ${size}px "${font}", sans-serif`;
    const lines=wrap(ctx,data.headline,maxW);
    let yy=titleY;
    for(const line of lines){ctx.fillStyle='#fff';ctx.fillText(line,x,yy,maxW);yy+=lineHeight}
    if(data.subheadline){
      ctx.font=`500 30px "${font}", sans-serif`;ctx.fillStyle='#f3f4f6';
      const sub=wrap(ctx,data.subheadline,maxW).slice(0,2);sub.forEach((l,i)=>ctx.fillText(l,x,yy+12+i*40,maxW));
    }
    if(data.template==='quote'){
      ctx.font='900 110px Georgia';ctx.fillStyle=brand.accent;ctx.fillText('“',W*.55,H*.18);
      ctx.font=`700 38px "${font}", sans-serif`;ctx.fillStyle='#fff';ctx.fillText(data.speaker||'',W*.12,H*.83);
      ctx.font=`400 27px "${font}", sans-serif`;ctx.fillText(data.designation||'',W*.12,H*.89);
    }
    ctx.textAlign='left';ctx.font=`600 24px "${font}", sans-serif`;ctx.fillStyle='#fff';
    ctx.fillText(`${data.source||brand.source||''}  •  ${data.date||''} ${data.time||''}`,pad,H-65,W-pad*2);
    if(data.template==='live'){ctx.fillStyle='#111827';ctx.fillRect(18,H-125,W-18,60);ctx.fillStyle='#fff';ctx.font='600 25px Inter';ctx.fillText(data.ticker||'',48,H-85,W-100)}
  };
  if(data.image){img.onload=paint;img.onerror=paint;img.src=data.image}else paint();
}
export default function App(){
  const [brand,setBrand]=useState(readBrand);
  const [data,setData]=useState(initial);
  const [url,setUrl]=useState('');
  const [longText,setLongText]=useState('');
  const [busy,setBusy]=useState(false);
  const [notice,setNotice]=useState('Ready to create your news card.');
  const canvasRef=useRef(null),fileRef=useRef(null),presetRef=useRef(null);
  const update=(k,v)=>setData(d=>({...d,[k]:v}));
  useEffect(()=>{localStorage.setItem('npcs-brand',JSON.stringify(brand))},[brand]);
  useEffect(()=>{if(canvasRef.current)drawCard(canvasRef.current,data,brand)},[data,brand]);
  const upload=async e=>{
    const f=e.target.files?.[0];if(!f)return;
    if(!f.type.startsWith('image/')){setNotice('Please select an image file.');return}
    if(f.size>12*1024*1024){setNotice('Image is larger than 12 MB. Please choose a smaller image.');return}
    const reader=new FileReader();reader.onload=()=>{update('image',reader.result);setNotice('Image loaded.')};reader.readAsDataURL(f);
  };
  const exportPNG=()=>{
    if(!canvasRef.current)return;
    const a=document.createElement('a');a.download=`news-card-${Date.now()}.png`;a.href=canvasRef.current.toDataURL('image/png');a.click();setNotice('PNG downloaded.');
  };
  const copyImage=async()=>{
    try{const blob=await new Promise(r=>canvasRef.current.toBlob(r,'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':blob})]);setNotice('Card copied to clipboard.')}
    catch{setNotice('Image clipboard is not supported here. Use Download PNG instead.')}
  };
  const fetchURL=async()=>{
    if(!url.trim())return setNotice('Paste a news URL first.');
    setBusy(true);setNotice('Fetching article metadata…');
    try{
      const r=await fetch(`${API}/api/meta?url=${encodeURIComponent(url)}`);
      if(!r.ok)throw new Error((await r.json()).error||'Could not fetch metadata');
      const j=await r.json();setData(d=>({...d,headline:j.title||d.headline,subheadline:j.description||d.subheadline,source:j.siteName||new URL(url).hostname,image:j.image?(API?`${API}/api/image?url=${encodeURIComponent(j.image)}`:j.image):d.image}));
      setNotice('Article details imported. Check accuracy and image rights.');
    }catch(e){setNotice(`URL import failed: ${e.message}. You can enter the details manually.`)}
    finally{setBusy(false)}
  };
  const summarize=async()=>{
    const raw=longText.trim();if(!raw)return setNotice('Paste the news text first.');
    setBusy(true);
    try{
      let headline='',caption='';
      try{const r=await fetch(`${API}/api/summarize`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:raw})});if(r.ok){const j=await r.json();headline=j.headline;caption=j.caption}}catch{}
      if(!headline){const clean=raw.replace(/\s+/g,' ').trim();const sentences=clean.split(/(?<=[.!?।])\s+/);headline=sentences[0].slice(0,115);caption=sentences.slice(1,3).join(' ').slice(0,260)||clean.slice(0,220)}
      setData(d=>({...d,headline,subheadline:caption}));setNotice('Draft summary created. Verify every fact before publishing.');
    }finally{setBusy(false)}
  };
  const savePreset=()=>{const blob=new Blob([JSON.stringify(brand,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='newsroom-brand-preset.json';a.click();URL.revokeObjectURL(a.href)};
  const loadPreset=e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{const j=JSON.parse(r.result);setBrand({...defaults,...j});setNotice('Brand preset imported.')}catch{setNotice('Invalid JSON preset.')}};r.readAsText(f)};
  const copyCaption=async()=>{try{await navigator.clipboard.writeText(`${data.headline}\n${data.subheadline}`);setNotice('Caption copied.')}catch{setNotice('Clipboard unavailable in this browser.')}};
  const modes=[['manual','✍️','Manual Studio'],['url','🔗','URL Import'],['image','🖼️','Image + Notes'],['summary','✂️','Summarizer']];
  return <div className="app-shell">
    <header className="topbar"><div className="brandmark">N<span>+</span></div><div className="brandtitle"><b>Newsroom Photo Card Studio</b><small>Professional newsroom graphics workspace</small></div><span className="online"><i/> LOCAL STUDIO</span></header>
    <main className="layout">
      <section className="workspace">
        <div className="welcome"><div><span className="eyebrow">CREATIVE DESK / WORKSPACE</span><h1>News Card <em>Studio</em></h1><p>Create polished news graphics in Bengali and English.</p></div><span className="version">V1.0</span></div>
        <nav className="mode-tabs">{modes.map(([id,ic,label])=><button key={id} className={data.mode===id?'active':''} onClick={()=>update('mode',id)}>{ic} <span>{label}</span></button>)}</nav>
        {data.mode==='url'&&<div className="toolbox"><h3>Import from news URL</h3><div className="inline"><input value={url} onChange={e=>setUrl(e.target.value)} placeholder="https://example.com/news/article"/><button className="primary" onClick={fetchURL} disabled={busy}>{busy?'Fetching…':'Fetch details'}</button></div><small>Some publishers block automated fetching. Always review imported information.</small></div>}
        {data.mode==='summary'&&<div className="toolbox"><h3>News shortener helper</h3><textarea rows="5" value={longText} onChange={e=>setLongText(e.target.value)} placeholder="Paste the full news report here…"/><button className="primary" onClick={summarize} disabled={busy}>{busy?'Working…':'Create headline + caption'}</button><small>Basic extractive shortening; this does not verify facts or generate AI analysis.</small></div>}
        {data.mode==='image'&&<div className="toolbox"><h3>Image + Notes</h3><textarea rows="3" value={data.notes} onChange={e=>update('notes',e.target.value)} placeholder="Write short bullet points or context…"/><button className="secondary" onClick={()=>update('subheadline',data.notes)}>Use notes as caption</button></div>}
        <div className="editor-grid">
          <div className="panel">
            <div className="panel-head"><h2>Card Content</h2><span className="tiny-tag">EDITOR</span></div>
            <label>Headline <textarea rows="3" value={data.headline} onChange={e=>update('headline',e.target.value)} placeholder="Write the main headline. Wrap words in *asterisks* for emphasis."/></label>
            <p className="hint">Tip: wrap a word in *asterisks* to highlight it in the accent color.</p>
            <label>Sub-headline / Caption <textarea rows="2" value={data.subheadline} onChange={e=>update('subheadline',e.target.value)}/></label>
            <div className="two"><label>Source <input value={data.source} onChange={e=>update('source',e.target.value)}/></label><label>Date <input value={data.date} onChange={e=>update('date',e.target.value)}/></label></div>
            <div className="two"><label>Time <input value={data.time} onChange={e=>update('time',e.target.value)}/></label><label>Alignment <select value={data.align} onChange={e=>update('align',e.target.value)}><option value="left">Left</option><option value="center">Center</option><option value="right">Right</option></select></label></div>
            {data.template==='quote'&&<><label>Speaker <input value={data.speaker} onChange={e=>update('speaker',e.target.value)}/></label><label>Designation <input value={data.designation} onChange={e=>update('designation',e.target.value)}/></label></>}
            {data.template==='live'&&<label>Live ticker <input value={data.ticker} onChange={e=>update('ticker',e.target.value)}/></label>}
            <div className="panel-head subhead"><h2>Image & Layout</h2></div>
            <button className="upload" onClick={()=>fileRef.current?.click()}>＋ Upload photo (max 12 MB)</button><input ref={fileRef} hidden type="file" accept="image/*" onChange={upload}/>
            {data.image&&<button className="textbtn" onClick={()=>update('image','')}>Remove image</button>}
            <label>Image zoom <input type="range" min="1" max="3" step=".05" value={data.zoom} onChange={e=>update('zoom',e.target.value)}/></label>
            <label>Horizontal focal point <input type="range" min="0" max="100" value={data.x} onChange={e=>update('x',e.target.value)}/></label>
            <label>Vertical focal point <input type="range" min="0" max="100" value={data.y} onChange={e=>update('y',e.target.value)}/></label>
            <div className="two"><label>Brightness <input type="range" min="40" max="160" value={data.brightness} onChange={e=>update('brightness',e.target.value)}/></label><label>Contrast <input type="range" min="50" max="160" value={data.contrast} onChange={e=>update('contrast',e.target.value)}/></label></div>
            <label>Gradient overlay <input type="range" min="0" max="100" value={data.overlay} onChange={e=>update('overlay',e.target.value)}/></label>
            <div className="two"><label>Text position <select value={data.position} onChange={e=>update('position',e.target.value)}><option value="top">Top</option><option value="center">Center</option><option value="bottom">Bottom</option></select></label><label>Font size <input type="range" min="32" max="90" value={data.fontSize} onChange={e=>update('fontSize',e.target.value)}/></label></div>
          </div>
          <div className="panel">
            <div className="panel-head"><h2>Design & Brand</h2><span className="tiny-tag">STYLE</span></div>
            <label>Template</label><div className="template-grid">{[['breaking','⚡','V1 Breaking'],['editorial','▰','V2 Editorial'],['quote','❝','V3 Quote'],['live','●','V4 Live']].map(([v,ic,t])=><button key={v} className={data.template===v?'chosen':''} onClick={()=>update('template',v)}><b>{ic}</b><span>{t}</span></button>)}</div>
            <label>Canvas ratio</label><div className="ratio-row">{['1:1','4:5','9:16'].map(v=><button key={v} className={data.ratio===v?'chosen':''} onClick={()=>update('ratio',v)}>{v}</button>)}</div>
            <div className="panel-head subhead"><h2>Channel Brand Kit</h2></div>
            <label>Channel name <input value={brand.channel} onChange={e=>setBrand(b=>({...b,channel:e.target.value}))}/></label>
            <label>Brand logo <input type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>2*1024*1024)return setNotice('Logo must be under 2 MB.');const r=new FileReader();r.onload=()=>setBrand(b=>({...b,logo:r.result}));r.readAsDataURL(f)}}/></label>
            {brand.logo&&<button className="textbtn" onClick={()=>setBrand(b=>({...b,logo:''}))}>Remove logo</button>}
            <div className="two"><label>Primary color <input type="color" value={brand.primary} onChange={e=>setBrand(b=>({...b,primary:e.target.value}))}/></label><label>Accent color <input type="color" value={brand.accent} onChange={e=>setBrand(b=>({...b,accent:e.target.value}))}/></label></div>
            <label>Typography <select value={brand.font} onChange={e=>setBrand(b=>({...b,font:e.target.value}))}>{['Hind Siliguri','Noto Sans Bengali','Tiro Bangla','Anek Bangla','Baloo Da 2','Inter','Roboto','Merriweather','Oswald','Playfair Display','Montserrat'].map(f=><option key={f}>{f}</option>)}</select></label>
            <div className="two"><button className="secondary" onClick={savePreset}>Export Brand JSON</button><button className="secondary" onClick={()=>presetRef.current?.click()}>Import JSON</button></div><input hidden ref={presetRef} type="file" accept=".json,application/json" onChange={loadPreset}/>
            <p className="hint">Brand settings are saved in this browser on this device. Export a preset to back them up or share with your desk.</p>
            <div className="panel-head subhead"><h2>Quick Actions</h2></div>
            <button className="secondary full" onClick={()=>{setData(initial);setNotice('Editor reset.')}}>Reset editor content</button>
          </div>
        </div>
      </section>
      <aside className="preview-column">
        <div className="preview-head"><div><span className="eyebrow">LIVE OUTPUT</span><h2>Preview</h2></div><span className="live-pill">● LIVE</span></div>
        <div className="canvas-wrap"><canvas ref={canvasRef}/></div>
        <div className="export-actions"><button className="primary" onClick={exportPNG}>↓ Download PNG</button><button className="secondary" onClick={copyImage}>▣ Copy image</button><button className="secondary" onClick={copyCaption}>Copy caption</button></div>
        <div className="status"><span className="status-dot"/>{notice}</div>
        <div className="notice-card"><b>Publishing checklist</b><p>Verify names, numbers, dates, source attribution, image permissions and spelling before publishing.</p></div>
        <div className="footer-note">Designed for newsroom workflows · 1080px output width</div>
      </aside>
    </main>
  </div>;
}
