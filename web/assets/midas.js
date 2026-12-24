'use strict';
/* Every dynamic value inserted with innerHTML below goes through esc() (HTML-escape) or a
   number/whitelisted literal, so template strings here carry no raw API text. */
/* Project Midas shared UI runtime: navigation, catalog, model dossier, node console. */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={
  get(k){try{return sessionStorage.getItem(k)}catch(_){return null}},
  set(k,v){try{sessionStorage.setItem(k,v)}catch(_){/* storage blocked; token stays in memory */}},
  remove(k){try{sessionStorage.removeItem(k)}catch(_){}}
};
const fmtBytes=n=>{
  if(typeof n!=='number'||!isFinite(n)) return '—';
  const u=['B','KB','MB','GB','TB']; let i=0; let v=n;
  while(v>=1024&&i<u.length-1){v/=1024;i++}
  return (i===0?Math.round(v):v.toFixed(1))+' '+u[i];
};
const fmtDate=v=>{ if(!v) return '—'; const d=new Date(v); return isNaN(d.getTime())?'—':d.toLocaleString(); };
const api=async(url,opts={})=>{
  const headers={...(opts.headers||{})};
  if(opts.body!==undefined&&!headers['Content-Type']) headers['Content-Type']='application/json';
  const token=store.get('midas_admin_token');
  if(token) headers.Authorization='Bearer '+token;
  let r;
  try{ r=await fetch(url,{cache:'no-store',...opts,headers}); }
  catch(err){ const e=new Error('Network unreachable'); e.status=0; e.cause=err; throw e; }
  const raw=await r.text();
  let data={};
  try{ data=raw?JSON.parse(raw):{} }catch(_){ data={} }
  if(!r.ok){
    const e=new Error(data.error||('Request failed ('+r.status+')'));
    e.status=r.status; e.payload=data; throw e;
  }
  return data;
};
function toast(msg,kind){
  const old=$('.toast'); if(old) old.remove();
  const t=document.createElement('div');
  t.className='toast'+(kind?' '+kind:'');
  t.setAttribute('role','status');
  t.setAttribute('aria-live','polite');
  t.textContent=msg;
  document.body.append(t);
  setTimeout(()=>t.remove(),4200);
}
function fieldError(input,msg){
  if(!input) return;
  const boxId=input.getAttribute('aria-describedby');
  const box=boxId?document.getElementById(boxId):null;
  if(box) box.textContent=msg||'';
  if(msg) input.setAttribute('aria-invalid','true'); else input.removeAttribute('aria-invalid');
}
const debounce=(fn,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}};

/* --- navigation: mobile menu that closes on Escape, outside click and link use --- */
function initNav(){
  const btn=$('.menu-toggle'), nav=$('.main-nav');
  if(!btn||!nav) return;
  let mq=null;
  try{ mq=matchMedia('(max-width:820px)'); }catch(_){ mq=null; }
  const isMobile=()=>!mq || mq.matches;
  const setState=(open)=>{
    nav.classList.toggle('open',open);
    btn.setAttribute('aria-expanded',open?'true':'false');
    btn.setAttribute('aria-label',open?'Close menu':'Open menu');
  };
  const close=(refocus)=>{ if(!nav.classList.contains('open')) return; setState(false); if(refocus) btn.focus(); };
  btn.addEventListener('click',()=>setState(!nav.classList.contains('open')));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('open')){ e.preventDefault(); close(true); }
  });
  document.addEventListener('click',e=>{
    if(!isMobile()||!nav.classList.contains('open')) return;
    if(nav.contains(e.target)||btn.contains(e.target)) return;
    close(false);
  });
  nav.addEventListener('click',e=>{ if(e.target.closest('a')&&isMobile()) close(false); });
  const onChange=()=>{ if(!isMobile()) setState(false); };
  if(mq){ if(mq.addEventListener) mq.addEventListener('change',onChange); else if(mq.addListener) mq.addListener(onChange); }
  setState(false);
}

function initClock(){
  const el=$('#clock'); if(!el) return;
  const tick=()=>{ el.textContent=new Date().toISOString().slice(11,19)+' UTC'; };
  tick(); setInterval(tick,1000);
}

async function syncNavCount(){
  const el=$('#nav-count'); if(!el) return;
  try{
    const d=await api('/api/catalog');
    const n=Array.isArray(d.models)?d.models.length:0;
    el.textContent=String(n).padStart(2,'0');
    el.setAttribute('aria-label',(n===1?'1 record':n+' records'));
  }catch(_){ el.textContent='--'; }
}

async function syncHomeStats(){
  const el=$('#stat-models'); if(!el) return;
  try{
    const d=await api('/api/stats');
    const n=Number(d.models);
    if(isFinite(n)) el.textContent=String(n);
  }catch(_){ el.textContent='--'; }
}

const mapMarkup='<svg viewBox="0 0 700 300" aria-hidden="true" focusable="false"><path class="continent" d="M80 80 140 45 196 55 215 85 180 105 170 137 145 148 127 125 96 120ZM205 158 235 173 250 210 235 249 221 220 213 189ZM315 67 365 50 402 67 430 58 469 79 450 103 415 111 401 138 372 128 350 108 322 107ZM410 141 452 145 468 174 449 205 436 242 418 222 405 182ZM495 98 545 81 577 100 560 118 524 121Z"/><g class="map-routes"><path d="M145 105Q260 32 370 95T520 105M145 105Q295 240 440 180T520 105M225 191Q300 150 370 95M225 191Q330 260 440 180"/></g><g class="map-points"><circle cx="145" cy="105" r="4"/><circle cx="225" cy="191" r="4"/><circle cx="370" cy="95" r="4"/><circle cx="440" cy="180" r="4"/><circle cx="520" cy="105" r="4"/></g></svg>';
function postHTML(p){
  return '<article class="post"><div class="post-head"><span>'+esc(p.handle||'anonymous')+' / '+esc(p.modelId||'GENERAL')+'</span><span>'+esc(fmtDate(p.created))+'</span></div><p>'+esc(p.text)+'</p></article>';
}
const skel=n=>'<div class="skel-grid">'+Array(n).fill('<div class="skel"></div>').join('')+'</div>';

/* --- catalog --- */
async function loadCatalog(){
  const host=$('#model-list'); if(!host) return;
  const params=new URLSearchParams(location.search);
  const q=$('#search'), fmt=$('#filter-format'), lic=$('#filter-license'), stat=$('#filter-status'), more=$('#load-more'), count=$('#result-count');
  if(q) q.value=params.get('q')||'';
  if(fmt) fmt.value=params.get('format')||'';
  if(lic) lic.value=params.get('license')||'';
  if(stat) stat.value=params.get('status')||'';
  let page=Math.max(1,parseInt(params.get('page')||'1',10)||1);
  const PER=6; let all=[];
  host.setAttribute('aria-busy','true');
  host.innerHTML=skel(3);
  try{
    const d=await api('/api/catalog');
    all=Array.isArray(d.models)?d.models:[];
  }catch(e){
    host.removeAttribute('aria-busy');
    host.innerHTML='<div class="empty"><p>INDEX OFFLINE / '+esc(e.message)+'</p><p>The local API did not answer. Nothing is cached.</p><button class="button small" id="catalog-retry" type="button">RETRY</button></div>';
    const retry=$('#catalog-retry'); if(retry) retry.onclick=()=>loadCatalog();
    if(count) count.textContent='INDEX OFFLINE';
    return;
  }
  const nav=$('#nav-count');
  if(nav){ nav.textContent=String(all.length).padStart(2,'0'); nav.setAttribute('aria-label',all.length+' records'); }

  /* keep curated options, add any license/format present in the data */
  const mergeOptions=(sel,values)=>{
    if(!sel) return;
    const have=new Set($$('option',sel).map(o=>o.value).filter(Boolean));
    values.filter(Boolean).forEach(v=>{
      if(have.has(v)) return;
      have.add(v);
      const o=document.createElement('option'); o.value=v; o.textContent=v; sel.append(o);
    });
  };
  mergeOptions(fmt,all.map(m=>m.format));
  mergeOptions(lic,all.map(m=>m.license));
  mergeOptions(stat,all.map(m=>m.status));

  const draw=debounce(()=>{
    const term=(q&&q.value?q.value:'').trim().toLowerCase();
    let list=all.filter(m=>{
      if(!term) return true;
      return [m.name,m.family,m.format,m.license,m.source,m.description,m.status,m.uploader].map(v=>String(v??'')).join(' ').toLowerCase().includes(term);
    });
    if(fmt&&fmt.value) list=list.filter(m=>m.format===fmt.value);
    if(lic&&lic.value) list=list.filter(m=>m.license===lic.value);
    if(stat&&stat.value) list=list.filter(m=>m.status===stat.value);
    const totalPages=Math.max(1,Math.ceil(list.length/PER));
    page=Math.min(Math.max(1,page),totalPages);
    const slice=list.slice((page-1)*PER,page*PER);
    host.removeAttribute('aria-busy');
    host.innerHTML=slice.length?slice.map(m=>{
      const tags='<span class="tag gold">'+esc(m.license||'Unspecified')+'</span><span class="tag">'+esc(m.params||'—')+'</span><span class="tag">'+esc(m.size||'—')+'</span>'+(m.fileId?'<span class="tag new">NEW UPLOAD</span>':'');
      return '<a class="model-card" href="/model.html?id='+encodeURIComponent(m.id)+'"><div><span class="kicker">'+esc(m.family||'Record')+' / '+esc(m.format||'unknown')+'</span><h3>'+esc(m.name||'Untitled model')+'</h3><p>'+esc(m.description||'')+'</p><div class="model-meta">'+tags+'</div></div><div class="model-side"><strong>'+(Number(m.seeders)||0)+' SEED</strong><small>'+(Number(m.leechers)||0)+' LEECH</small><small>'+esc(m.status||'Unreviewed')+'</small></div></a>';
    }).join(''):'<div class="empty"><p>NO MATCHES IN THIS INDEX.</p><p>Nothing matches the current search and filters.</p><button class="button small" id="clear-filters" type="button">CLEAR FILTERS</button></div>';
    const clear=$('#clear-filters');
    if(clear) clear.onclick=()=>{
      if(q) q.value='';
      if(fmt) fmt.value='';
      if(lic) lic.value='';
      if(stat) stat.value='';
      page=1; draw(); sync();
    };
    if(count) count.textContent=list.length+' RECORD'+(list.length===1?'':'S')+' · PAGE '+page+'/'+totalPages;
    if(more){
      more.classList.toggle('hidden',page>=totalPages);
      more.disabled=false;
    }
    const side=$('#mini-map'); if(side) side.innerHTML=mapMarkup;
  },180);

  const sync=()=>{
    const p=new URLSearchParams();
    if(q&&q.value) p.set('q',q.value);
    if(fmt&&fmt.value) p.set('format',fmt.value);
    if(lic&&lic.value) p.set('license',lic.value);
    if(stat&&stat.value) p.set('status',stat.value);
    if(page>1) p.set('page',String(page));
    try{ history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:'')); }catch(_){}
  };

  const resetPage=()=>{ page=1; draw(); sync(); };
  if(q) q.addEventListener('input',resetPage);
  if(fmt) fmt.addEventListener('change',resetPage);
  if(lic) lic.addEventListener('change',resetPage);
  if(stat) stat.addEventListener('change',resetPage);
  if(more) more.addEventListener('click',()=>{ page++; more.disabled=true; draw(); sync(); });

  const loadPosts=async()=>{
    const ph=$('#recent-posts'); if(!ph) return;
    try{
      const d=await api('/api/posts');
      const list=Array.isArray(d.posts)?d.posts:[];
      ph.innerHTML=list.slice(0,5).map(postHTML).join('')||'<p class="muted">No community notes yet.</p>';
    }catch(e){ ph.innerHTML='<p class="muted">Notes unavailable / '+esc(e.message)+'</p>'; }
  };
  loadPosts();

  draw();
  sync();

  const postForm=$('#post-form');
  if(postForm) postForm.addEventListener('submit',async e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const text=form.querySelector('[name="text"]');
    const btn=form.querySelector('button:not([type]),button[type="submit"]');
    if(!text||!text.value.trim()){ fieldError(text,'Write a note before posting.'); if(text) text.focus(); return; }
    fieldError(text,'');
    if(btn) btn.disabled=true;
    try{
      const d=Object.fromEntries(new FormData(form));
      if(!d.modelId) d.modelId='GENERAL';
      await api('/api/posts',{method:'POST',body:JSON.stringify(d)});
      toast('TRANSMISSION LOGGED'); form.reset(); await loadPosts();
    }catch(err){ toast(err.message,'error'); }
    finally{ if(btn) btn.disabled=false; }
  });

  const newListing=$('#new-listing');
  if(newListing) newListing.addEventListener('click',()=>{
    const form=$('#listing-form'); if(!form) return;
    const hidden=form.classList.toggle('hidden');
    newListing.setAttribute('aria-expanded',hidden?'false':'true');
    if(!hidden) $('input',form)?.focus();
  });

  const listingForm=$('#listing-form');
  if(listingForm) listingForm.addEventListener('submit',async e=>{
    e.preventDefault();
    const form=e.currentTarget;
    const submitter=e.submitter instanceof HTMLElement?e.submitter:form.querySelector('button:not([type]),button[type="submit"]');
    const folder=form.querySelector('[name="folder"]');
    if(folder&&!/[\\/]/.test(folder.value)){ fieldError(folder,'Use the absolute path to a folder under data/models.'); folder.focus(); return; }
    fieldError(folder,'');
    if(submitter) submitter.disabled=true;
    try{
      const d=Object.fromEntries(new FormData(form));
      const r=await api('/api/models/register',{method:'POST',body:JSON.stringify(d)});
      const ih=r.model&&r.model.infohash?String(r.model.infohash).slice(0,12):'created';
      toast('LOCAL TORRENT METADATA GENERATED · '+ih);
      location.reload();
    }catch(err){ toast(err.message,'error'); }
    finally{ if(submitter) submitter.disabled=false; }
  });
}

/* --- model dossier --- */
async function loadModel(){
  const root=$('#model-content'); if(!root) return;
  const id=new URLSearchParams(location.search).get('id');
  const fail=(title,detail)=>'<div class="empty"><p>'+esc(title)+'</p><p>'+esc(detail)+'</p><a class="button small" href="/catalog.html">BACK TO THE INDEX</a></div>';
  if(!id){ root.innerHTML=fail('NO MODEL ID SUPPLIED.','Open a record from the catalog so the dossier knows which model to load.'); return; }
  root.setAttribute('aria-busy','true');
  let m=null;
  try{
    const d=await api('/api/model/'+encodeURIComponent(id));
    m=d.model||null;
  }catch(err){
    if(err.status===404||err.status===400||err.status===0){
      /* the detail endpoint only accepts generated hex ids; seeded demo records live in the catalog snapshot */
      try{
        const d=await api('/api/catalog');
        m=(Array.isArray(d.models)?d.models:[]).find(x=>x.id===id)||null;
      }catch(_){ m=null; }
      if(!m){
        root.removeAttribute('aria-busy');
        root.innerHTML=fail('RECORD NOT FOUND.','This id is not in the local index. It may have been removed, or the link is stale.');
        return;
      }
    }else{
      root.removeAttribute('aria-busy');
      root.innerHTML=fail('DOSSIER OFFLINE / '+err.message,'The local API did not answer.');
      return;
    }
  }
  root.removeAttribute('aria-busy');
  const copyBtn=(text,label)=>'<button class="tag copy-btn" type="button" data-copy="'+esc(text)+'" aria-label="Copy '+esc(label)+'">COPY</button>';
  const bytes=typeof m.bytes==='number'?fmtBytes(m.bytes)+' ('+m.bytes+' bytes)':'—';
  root.innerHTML=
    '<div class="model-detail"><a class="text-link" href="/catalog.html">← RETURN TO INDEX</a>'+
    '<p class="eyebrow" style="margin-top:30px">[ '+esc(m.family||'Record')+' / '+esc(m.format||'unknown')+' ]</p><h1>'+esc(m.name||'Untitled model')+'</h1>'+
    '<div class="notice"><strong>PROVENANCE CHECK.</strong> '+esc(m.status||'Unreviewed status')+'. '+(m.fileId?'':'No weights are attached to this record. ')+'Review source and redistribution rights before sharing.</div>'+
    '<p class="muted">'+esc(m.description||'No description was recorded.')+'</p>'+(m.duplicateOf?'<div class="notice"><strong>DUPLICATE.</strong> '+esc(m.duplicateOf)+'</div>':'')+
    '<div class="detail-grid">'+
      '<div class="panel"><span class="kicker">LICENSE</span><p>'+esc(m.license||'Unspecified')+'</p></div>'+
      '<div class="panel"><span class="kicker">SIZE / PARAMS</span><p>'+esc(m.size||'—')+' / '+esc(m.params||'—')+'</p></div>'+
      '<div class="panel"><span class="kicker">AVAILABILITY</span><p>'+(Number(m.seeders)||0)+' seeders · '+(Number(m.leechers)||0)+' leechers</p></div>'+
      '<div class="panel"><span class="kicker">SOURCE</span><p class="code">'+esc(m.source||'—')+'</p></div>'+
      '<div class="panel"><span class="kicker">UPLOADER / TIME</span><p>'+esc(m.uploader||'—')+'<br><span class="muted">'+esc(fmtDate(m.uploadedAt))+'</span></p></div>'+
      '<div class="panel"><span class="kicker">FILE</span><p>'+(m.fileName?'<span class="code">'+esc(m.fileName)+'</span><br><span class="muted">'+esc(bytes)+'</span>':'<span class="muted">No file attached</span>')+'</p></div>'+
    '</div>'+
    '<section class="panel"><span class="kicker">INTEGRITY / MANIFEST</span><h3>Hashes and torrent</h3>'+
      '<p>SHA-256: <span class="code">'+esc(m.sha256||'—')+'</span> '+(m.sha256?copyBtn(m.sha256,'SHA-256 hash'):'')+'</p>'+
      '<p>InfoHash: <span class="code">'+esc(m.infohash||'Not generated')+'</span> '+(m.infohash?copyBtn(m.infohash,'infohash'):'')+'</p>'+
      (m.infohash?'<a class="button primary" href="/api/torrent/'+encodeURIComponent(m.infohash)+'">DOWNLOAD TORRENT METADATA <span>↓</span></a>':'<button class="button" type="button" disabled>DEMO RECORD · NO DOWNLOAD</button>')+' '+
      (m.fileId?'<a class="button ghost" href="/api/file/'+encodeURIComponent(m.id)+'">DOWNLOAD WEIGHTS DIRECTLY <span>↓</span></a>':'')+
    '</section>'+
    '<section class="panel"><span class="kicker">COMMUNITY / FIELD NOTES</span><h3>Thread</h3><div id="thread" class="thread" aria-live="polite" aria-busy="true"><p class="muted">Loading notes…</p></div>'+
      '<form id="thread-form" class="form-grid" novalidate>'+
        '<input class="input wide" name="handle" aria-label="Handle (optional)" placeholder="Handle (optional)" maxlength="40" autocomplete="nickname">'+
        '<input type="hidden" name="modelId" value="'+esc(m.id)+'">'+
        '<textarea name="text" aria-label="Field note" placeholder="Post a benchmark note or provenance correction…" maxlength="1000" required aria-describedby="thread-error"></textarea>'+
        '<span class="field-error" id="thread-error" role="alert"></span>'+
        '<button class="button primary" type="submit">TRANSMIT NOTE ↗</button>'+
      '</form>'+
    '</section></div>';

  $$('.copy-btn',root).forEach(b=>b.addEventListener('click',()=>copyText(b.dataset.copy||'')));

  const thread=$('#thread');
  const render=async()=>{
    if(!thread) return;
    thread.setAttribute('aria-busy','true');
    try{
      const d=await api('/api/posts');
      const hit=(Array.isArray(d.posts)?d.posts:[]).filter(p=>p.modelId===m.id);
      thread.innerHTML=hit.map(postHTML).join('')||'<p class="muted">No notes for this model yet.</p>';
    }catch(e){
      thread.innerHTML='<p class="muted">Notes unavailable / '+esc(e.message)+'</p>';
    }finally{ thread.removeAttribute('aria-busy'); }
  };
  await render();

  const form=$('#thread-form');
  if(form) form.addEventListener('submit',async e=>{
    e.preventDefault();
    const textarea=form.querySelector('[name="text"]');
    const btn=form.querySelector('button[type="submit"]');
    const body=Object.fromEntries(new FormData(form));
    if(!body.text||!body.text.trim()){ fieldError(textarea,'Write a note before transmitting.'); textarea.focus(); return; }
    fieldError(textarea,'');
    if(btn) btn.disabled=true;
    try{
      await api('/api/posts',{method:'POST',body:JSON.stringify(body)});
      form.reset(); await render(); toast('NOTE LOGGED');
    }catch(err){ toast(err.message,'error'); }
    finally{ if(btn) btn.disabled=false; }
  });
}

/* --- node console --- */
async function swarmStatus(){
  try{
    const d=await api('/api/swarm');
    return {online:true,count:Array.isArray(d.sessions)?d.sessions.length:0};
  }catch(e){ return {online:false,count:0,error:e.message}; }
}

async function loadAdmin(){
  const root=$('#admin-content'); if(!root) return;
  const tokenForm=(message)=>{
    root.innerHTML='<div class="panel"><span class="kicker">[ ADMIN TOKEN ]</span><h3>Operator token required</h3>'+
      '<p>Set <code>MIDAS_ADMIN_TOKEN</code> on the server, then paste it here. It stays in this tab’s session storage.</p>'+
      (message?'<div class="notice alert"><strong>TOKEN REJECTED.</strong> '+esc(message)+'</div>':'')+
      '<div class="form-grid"><input class="input wide" id="admin-token" type="password" autocomplete="off" aria-label="Admin token" placeholder="Admin token" aria-describedby="token-error">'+
      '<span class="field-error" id="token-error" role="alert"></span>'+
      '<button class="button primary wide" id="token-save" type="button">CONNECT</button></div></div>';
    const input=$('#admin-token');
    const error=$('#token-error');
    const save=async()=>{
      const value=input.value.trim();
      if(!value){ error.textContent='Paste the operator token first.'; input.focus(); return; }
      store.set('midas_admin_token',value);
      const btn=$('#token-save'); if(btn) btn.disabled=true;
      try{ await renderPage(); }
      catch(err){
        store.remove('midas_admin_token');
        if(error) error.textContent=err.status===401?'Token rejected by the server.':('Node unreachable / '+err.message);
        if(btn) btn.disabled=false;
        input.focus();
      }
    };
    $('#token-save').onclick=save;
    input.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); save(); } });
    input.focus();
  };

  const renderPage=async()=>{
    let d;
    try{ d=await api('/api/admin'); }
    catch(e){
      if(e.status===401){ tokenForm(); return; }
      root.innerHTML='<div class="empty"><p>NODE CONSOLE OFFLINE / '+esc(e.message)+'</p><p>The local API did not answer.</p><button class="button small" id="admin-retry" type="button">RETRY</button></div>';
      const retry=$('#admin-retry'); if(retry) retry.onclick=()=>loadAdmin();
      return;
    }
    const swarm=await swarmStatus();
    const settings=d.settings||{};
    const models=Number(d.models)||0;
    const posts=Number(d.posts)||0;
    const events=Array.isArray(d.events)?d.events:[];
    const eventList=events.map(x=>'<article class="post"><div class="post-head"><span>'+esc(x.kind||'event')+'</span><span>'+esc(fmtDate(x.at))+'</span></div><p class="post-meta">'+esc(x.infohash||x.id||'—')+'</p></article>').join('')||'<p class="muted">Queue clear. This is not a license verification.</p>';
    const hasToken=Boolean(store.get('midas_admin_token'));

    root.innerHTML=
      '<div class="stats-row">'+
        '<div class="stat"><strong>'+models+'</strong><small>INDEX RECORDS</small></div>'+
        '<div class="stat"><strong>'+posts+'</strong><small>FORUM SIGNALS</small></div>'+
        '<div class="stat"><strong>'+(swarm.online?String(swarm.count):'OFF')+'</strong><small>ACTIVE TORRENT SESSIONS</small></div>'+
        '<div class="stat"><strong>LOCAL</strong><small>NODE MODE</small></div>'+
      '</div>'+
      '<div class="notice"><strong>LOCAL CONTROL PLANE.</strong> '+(hasToken?'Admin token active in this tab. ':'No token set. This is not an authorization boundary. ')+'Keep the service on 127.0.0.1. No VPN routing or public seeding is enabled.</div>'+
      '<div class="admin-grid">'+
        '<section class="panel"><span class="kicker">NODE / RESOURCE POLICY</span><h3>Operator preferences</h3>'+
        '<label class="checkline"><input id="opt-in" type="checkbox"'+(settings.seedingOptIn?' checked':'')+'> I consent to eligible local seeding</label>'+
        '<label class="checkline">Storage ceiling (GB) <input class="input" id="budget" type="number" min="0" max="100000" inputmode="numeric" value="'+(Number(settings.maxSeedGB)||0)+'"></label>'+
        '<label class="checkline">Seed limit (days) <input class="input" id="days" type="number" min="0" max="3650" inputmode="numeric" value="'+(Number(settings.seedDays)||0)+'"></label>'+
        '<button class="button primary" id="save-settings" type="button">SAVE LOCAL PREFERENCES <span>↗</span></button>'+
        '<span class="status" id="settings-state" role="status" aria-live="polite">IDLE</span>'+
        '<p>Saving preferences never starts a transfer; the torrent client is not connected.</p></section>'+
        '<section class="panel"><span class="kicker">HEALTH / DEPENDENCIES</span><h3>Service diagnostics</h3>'+
        '<p><span class="status ok"><i class="pulse"></i> PYTHON API ONLINE</span></p>'+
        '<p><span class="status '+(swarm.online?'ok':'warn')+'">SWARM CONTROL SERVICE · '+(swarm.online?'ONLINE · '+swarm.count+' SESSION'+(swarm.count===1?'':'S'):'OFFLINE')+'</span></p>'+
        '<p><span class="status">JAVA HEALTH SIDECAR · NOT STARTED</span></p>'+
        '<p><span class="status">RUST MANIFEST HASHER · ON-DEMAND</span></p>'+
        '<p><span class="status">VPN EGRESS · NOT CHECKED</span></p>'+
        '<p><span class="status">PUBLIC SWARM · DISABLED</span></p>'+
        '<p><span class="status">MODEL SIGNATURES · NOT IMPLEMENTED</span></p></section>'+
      '</div>'+
      '<div class="admin-grid">'+
        '<section class="panel"><span class="kicker">MODERATION / PROVENANCE</span><h3>Review queue</h3><p>All community listings require license and source review before production publication.</p>'+eventList+'</section>'+
        '<section class="panel"><span class="kicker">OPERATIONS</span><h3>Emergency controls</h3><p>Network sharing stays disabled until the VPN kill-switch and authentication controls are verified.</p>'+
        '<button class="button danger" id="pause" type="button">FORCE SEEDING OFF</button> '+
        '<button class="button small" id="refresh" type="button">REFRESH HEALTH</button>'+
        (hasToken?' <button class="button small" id="clear-token" type="button">CLEAR TOKEN</button>':'')+
        '<pre id="health-out" class="code" aria-live="polite" aria-busy="false"></pre></section>'+
      '</div>';

    const state=$('#settings-state');
    const save=async(payload,label)=>{
      const btn=$('#save-settings'); if(btn) btn.disabled=true;
      if(state){ state.className='status warn'; state.textContent='SAVING…'; }
      try{
        await api('/api/admin/settings',{method:'POST',body:JSON.stringify(payload)});
        toast(label);
        await renderPage();
        const after=$('#settings-state');
        if(after){ after.className='status ok'; after.textContent='SAVED'; }
      }catch(e){
        if(state){ state.className='status err'; state.textContent='SAVE FAILED'; }
        toast(e.message,'error');
        if(btn) btn.disabled=false;
      }
    };
    $('#save-settings').onclick=()=>{
      const budget=$('#budget'), days=$('#days');
      save({seedingOptIn:$('#opt-in').checked,maxSeedGB:Number(budget.value||0),seedDays:Number(days.value||0)},'SAVED / NO TRANSFER STARTED');
    };
    $('#pause').onclick=()=>save({seedingOptIn:false,maxSeedGB:0,seedDays:0},'SEEDING OPT-IN DISABLED');
    const clearBtn=$('#clear-token');
    if(clearBtn) clearBtn.onclick=()=>{ store.remove('midas_admin_token'); toast('TOKEN CLEARED FOR THIS TAB'); loadAdmin(); };
    $('#refresh').onclick=async()=>{
      const out=$('#health-out'); const btn=$('#refresh');
      if(btn) btn.disabled=true;
      if(out){ out.setAttribute('aria-busy','true'); out.textContent='Checking…'; }
      try{ out.textContent=JSON.stringify(await api('/api/health'),null,2); }
      catch(e){ out.textContent='Health check failed: '+e.message; }
      finally{ out.setAttribute('aria-busy','false'); if(btn) btn.disabled=false; }
    };
  };

  try{ await renderPage(); }
  catch(e){
    root.innerHTML='<div class="empty"><p>NODE CONSOLE OFFLINE / '+esc(e.message)+'</p></div>';
  }
}

const copyText=async text=>{
  try{ await navigator.clipboard.writeText(text); toast('COPIED TO CLIPBOARD'); }
  catch(_){ toast('COPY NOT AVAILABLE','error'); }
};

const initSparkles=()=>{
  if(document.getElementById('sparkles')) return;
  try{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) return; }catch(_){ return; }
  const c=document.createElement('canvas'); c.id='sparkles'; c.setAttribute('aria-hidden','true'); document.body.prepend(c);
  const ctx=c.getContext('2d'); if(!ctx) return;
  let w=0,h=0,parts=[];
  const resize=()=>{
    w=innerWidth; h=innerHeight;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    c.width=w*dpr; c.height=h*dpr; c.style.width=w+'px'; c.style.height=h+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const n=Math.min(90,Math.max(24,Math.floor(w*h/18000)));
    parts=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+0.4,v:0.12+Math.random()*0.45,a:Math.random()*0.55+0.15,tw:Math.random()*Math.PI*2,tws:0.4+Math.random()*1.6}));
  };
  const frame=()=>{
    ctx.clearRect(0,0,w,h);
    for(const p of parts){
      p.y+=p.v; p.tw+=p.tws*0.016; if(p.y>h+6){p.y=-6;p.x=Math.random()*w}
      const a=p.a*(0.55+0.45*Math.sin(p.tw));
      ctx.beginPath(); ctx.fillStyle=`rgba(212,175,55,${a*0.16})`; ctx.arc(p.x,p.y,p.r*3.2,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.fillStyle=`rgba(255,215,0,${a})`; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill();
    }
    requestAnimationFrame(frame);
  };
  resize(); addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) ctx.clearRect(0,0,w,h); else requestAnimationFrame(frame); });
  requestAnimationFrame(frame);
};

window.MIDAS={$,$$,esc,api,toast,store,fmtDate,fmtBytes,fieldError,initNav};

document.addEventListener('DOMContentLoaded',()=>{
  initNav();
  initClock();
  loadCatalog();
  loadModel();
  loadAdmin();
  if(!$('#model-list')) syncNavCount();
  syncHomeStats();
  initSparkles();
});
