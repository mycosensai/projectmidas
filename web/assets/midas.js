const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store={get:k=>sessionStorage.getItem(k),set:(k,v)=>sessionStorage.setItem(k,v)};
const api=async(url,opts={})=>{
  const headers={'Content-Type':'application/json',...(opts.headers||{})};
  if(store.get('midas_admin_token')) headers.Authorization='Bearer '+store.get('midas_admin_token');
  const r=await fetch(url,{...opts,headers});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(d.error||('Request failed ('+r.status+')'));e.status=r.status;throw e}
  return d;
};
function toast(msg){
  const old=document.querySelector('.toast'); if(old) old.remove();
  const t=document.createElement('div'); t.className='toast'; t.textContent=msg; document.body.append(t);
  setTimeout(()=>t.remove(),4200);
}
const debounce=(fn,ms)=>{let t;return(...a)=>{clearTimeout(t);t=setTimeout(()=>fn(...a),ms)}};
const clock=()=>{const e=$('#clock'); if(e) e.textContent=new Date().toISOString().slice(11,19)+' UTC'};
const copy=async text=>{try{await navigator.clipboard.writeText(text);toast('COPIED TO CLIPBOARD')}catch(_){toast('COPY NOT AVAILABLE')}};
const mapMarkup='<svg viewBox="0 0 700 300" aria-hidden="true"><path class="continent" d="M80 80 140 45 196 55 215 85 180 105 170 137 145 148 127 125 96 120ZM205 158 235 173 250 210 235 249 221 220 213 189ZM315 67 365 50 402 67 430 58 469 79 450 103 415 111 401 138 372 128 350 108 322 107ZM410 141 452 145 468 174 449 205 436 242 418 222 405 182ZM495 98 545 81 577 100 560 118 524 121Z"/><g class="map-routes"><path d="M145 105Q260 32 370 95T520 105M145 105Q295 240 440 180T520 105M225 191Q300 150 370 95M225 191Q330 260 440 180"/></g><g class="map-points"><circle cx="145" cy="105" r="4"/><circle cx="225" cy="191" r="4"/><circle cx="370" cy="95" r="4"/><circle cx="440" cy="180" r="4"/><circle cx="520" cy="105" r="4"/></g></svg>';
function postHTML(p){
  return '<article class="post"><div class="post-head"><span>'+esc(p.handle)+' / '+esc(p.modelId||'GENERAL')+'</span><span>'+new Date(p.created).toLocaleString()+'</span></div><p>'+esc(p.text)+'</p></article>';
}

async function loadCatalog(){
  const host=$('#model-list'); if(!host) return;
  const params=new URLSearchParams(location.search);
  const q=$('#search'), fmt=$('#filter-format'), lic=$('#filter-license'), stat=$('#filter-status'), more=$('#load-more'), count=$('#result-count');
  if(q) q.value=params.get('q')||'';
  if(fmt) fmt.value=params.get('format')||'';
  if(lic) lic.value=params.get('license')||'';
  if(stat) stat.value=params.get('status')||'';
  let page=Math.max(1,parseInt(params.get('page')||'1',10));
  const PER=6; let all=[];
  host.innerHTML='<div class="skel-grid">'+Array(3).fill('<div class="skel"></div>').join('')+'</div>';
  try{ const d=await api('/api/catalog'); all=d.models; }
  catch(e){ host.innerHTML='<div class="empty">INDEX OFFLINE / '+esc(e.message)+'</div>'; return; }
  const nav=$('#nav-count'); if(nav) nav.textContent=String(all.length).padStart(2,'0');

  const draw=debounce(()=>{
    const term=(q?.value||'').toLowerCase();
    let list=all.filter(m=>!term||(m.name+' '+m.family+' '+m.format+' '+m.license+' '+m.source+' '+m.description).toLowerCase().includes(term));
    if(fmt?.value) list=list.filter(m=>m.format===fmt.value);
    if(lic?.value) list=list.filter(m=>m.license===lic.value);
    if(stat?.value) list=list.filter(m=>m.status===stat.value);
    const totalPages=Math.max(1,Math.ceil(list.length/PER));
    page=Math.min(page,totalPages);
    const slice=list.slice((page-1)*PER,page*PER);
    host.innerHTML=slice.length?slice.map(m=>{
      const tags='<span class="tag gold">'+esc(m.license)+'</span><span class="tag">'+esc(m.params)+'</span><span class="tag">'+esc(m.size)+'</span>'+(m.fileId?'<span class="tag new">NEW UPLOAD</span>':'');
      return '<a class="model-card" href="/model.html?id='+encodeURIComponent(m.id)+'"><div><span class="kicker">'+esc(m.family)+' / '+esc(m.format)+'</span><h3>'+esc(m.name)+'</h3><p>'+esc(m.description)+'</p><div class="model-meta">'+tags+'</div></div><div class="model-side"><strong>'+m.seeders+' SEED</strong><small>'+m.leechers+' LEECH</small><small>'+esc(m.status)+'</small></div></a>';
    }).join(''):'<div class="empty">NO MATCHES IN THIS INDEX</div>';
    if(count) count.textContent=list.length+' RECORD'+(list.length===1?'':'S')+' · PAGE '+page+'/'+totalPages;
    if(more) more.classList.toggle('hidden',page>=totalPages);
    const side=$('#mini-map'); if(side) side.innerHTML=mapMarkup;
    const ph=$('#recent-posts');
    if(ph) api('/api/posts').then(d=>{ph.innerHTML=d.posts.slice(0,5).map(postHTML).join('')||'<p class="muted">No community notes yet.</p>'}).catch(()=>{});
  },180);

  const sync=()=>{
    const p=new URLSearchParams();
    if(q?.value) p.set('q',q.value);
    if(fmt?.value) p.set('format',fmt.value);
    if(lic?.value) p.set('license',lic.value);
    if(stat?.value) p.set('status',stat.value);
    if(page>1) p.set('page',String(page));
    history.replaceState(null,'',location.pathname+(p.toString()?'?'+p:''));
  };
  q?.addEventListener('input',()=>{page=1;draw();sync()});
  fmt?.addEventListener('change',()=>{page=1;draw();sync()});
  lic?.addEventListener('change',()=>{page=1;draw();sync()});
  stat?.addEventListener('change',()=>{page=1;draw();sync()});
  more?.addEventListener('click',()=>{page++;draw();sync()});
  draw();

  $('#post-form')?.addEventListener('submit',async e=>{
    e.preventDefault();
    const d=Object.fromEntries(new FormData(e.target));
    try{ await api('/api/posts',{method:'POST',body:JSON.stringify(d)}); toast('TRANSMISSION LOGGED'); e.target.reset();
      const fresh=await api('/api/posts'); const ph=$('#recent-posts'); if(ph) ph.innerHTML=fresh.posts.slice(0,5).map(postHTML).join('');
    }catch(err){ toast(err.message) }
  });
  $('#new-listing')?.addEventListener('click',()=>$('#listing-form')?.classList.toggle('hidden'));
  $('#listing-form')?.addEventListener('submit',async e=>{
    e.preventDefault(); const b=e.submitter; b.disabled=true;
    try{ const d=Object.fromEntries(new FormData(e.target)); const r=await api('/api/models/register',{method:'POST',body:JSON.stringify(d)});
      toast('LOCAL TORRENT METADATA GENERATED · '+r.model.infohash.slice(0,12)); location.reload();
    }catch(err){ toast(err.message); b.disabled=false }
  });
}

async function loadAdmin(){
  const root=$('#admin-content'); if(!root) return;
  const render=(d)=>{
    const events=(d.events||[]).map(x=>'<article class="post"><span class="kicker">'+esc(x.kind)+'</span><p>'+esc(x.infohash||x.id||x.at||'Event')+'</p></article>').join('')||'<p>Queue clear. This is not a license verification.</p>';
    root.innerHTML=
      '<div class="stats-row">'+
        '<div class="stat"><strong>'+d.models+'</strong><small>INDEX RECORDS</small></div>'+
        '<div class="stat"><strong>'+d.posts+'</strong><small>FORUM SIGNALS</small></div>'+
        '<div class="stat"><strong>OFF</strong><small>ACTIVE TORRENT SESSIONS</small></div>'+
        '<div class="stat"><strong>LOCAL</strong><small>NODE MODE</small></div>'+
      '</div>'+
      '<div class="notice"><strong>LOCAL CONTROL PLANE.</strong>'+(store.get('midas_admin_token')?'Admin token active in this tab.':'No token set. This is not an authorization boundary.')+' Keep the service on 127.0.0.1. No VPN routing or public seeding is enabled.</div>'+
      '<div class="admin-grid">'+
        '<section class="panel"><span class="kicker">NODE / RESOURCE POLICY</span><h3>Operator preferences</h3>'+
        '<label class="checkline"><input id="opt-in" type="checkbox"'+(d.settings.seedingOptIn?' checked':'')+'> I consent to eligible local seeding</label>'+
        '<label class="checkline">Storage ceiling (GB) <input class="input" id="budget" type="number" min="0" max="100000" value="'+d.settings.maxSeedGB+'"></label>'+
        '<label class="checkline">Seed limit (days) <input class="input" id="days" type="number" min="0" max="3650" value="'+d.settings.seedDays+'"></label>'+
        '<button class="button primary" id="save-settings">SAVE LOCAL PREFERENCES <span>↗</span></button>'+
        '<p>Saving preferences never starts a transfer; torrent client is not connected.</p></section>'+
        '<section class="panel"><span class="kicker">HEALTH / DEPENDENCIES</span><h3>Service diagnostics</h3>'+
        '<p><span class="status"><i class="pulse"></i> PYTHON API ONLINE</span></p>'+
        '<p><span class="status">JAVA HEALTH SIDECAR · NOT STARTED</span></p>'+
        '<p><span class="status">RUST MANIFEST HASHER · ON-DEMAND</span></p>'+
        '<p><span class="status">VPN EGRESS · NOT CHECKED</span></p>'+
        '<p><span class="status">PUBLIC SWARM · DISABLED</span></p>'+
        '<p><span class="status">MODEL SIGNATURES · NOT IMPLEMENTED</span></p></section>'+
      '</div>'+
      '<div class="admin-grid">'+
        '<section class="panel"><span class="kicker">MODERATION / PROVENANCE</span><h3>Review queue</h3><p>All community listings require license and source review before production publication.</p>'+events+'</section>'+
        '<section class="panel"><span class="kicker">OPERATIONS</span><h3>Emergency controls</h3><p>Network sharing stays disabled until VPN kill-switch and authentication controls are verified.</p>'+
        '<button class="button danger" id="pause">FORCE SEEDING OFF</button><button class="button small" id="refresh">REFRESH HEALTH</button><pre id="health-out" class="code"></pre></section>'+
      '</div>';
    $('#save-settings').onclick=async()=>{
      try{ await api('/api/admin/settings',{method:'POST',body:JSON.stringify({seedingOptIn:$('#opt-in').checked,maxSeedGB:+$('#budget').value,seedDays:+$('#days').value})});
        toast('SAVED / NO TRANSFER STARTED'); loadAdmin();
      }catch(e){ toast(e.message) }
    };
    $('#pause').onclick=async()=>{
      try{ await api('/api/admin/settings',{method:'POST',body:JSON.stringify({seedingOptIn:false,maxSeedGB:0,seedDays:0})}); toast('SEEDING OPT-IN DISABLED'); loadAdmin();
      }catch(e){ toast(e.message) }
    };
    $('#refresh').onclick=async()=>{ try{ $('#health-out').textContent=JSON.stringify(await api('/api/health'),null,2) }catch(e){ toast(e.message) } };
  };
  try{ render(await api('/api/admin')); }
  catch(e){
    if(e.status===401){
      root.innerHTML='<div class="panel"><span class="kicker">[ ADMIN TOKEN ]</span><h3>Operator token required</h3>'+
        '<p>Set <code>MIDAS_ADMIN_TOKEN</code> on the server, then paste it here. It stays in this tab’s session storage.</p>'+
        '<div class="form-grid"><input class="input wide" id="admin-token" type="password" placeholder="Admin token"><button class="button primary wide" id="token-save">CONNECT</button></div></div>';
      $('#token-save').onclick=async()=>{ store.set('midas_admin_token',$('#admin-token').value); location.reload() };
      return;
    }
    root.innerHTML='<div class="empty">NODE CONSOLE OFFLINE / '+esc(e.message)+'</div>';
  }
}

async function loadModel(){
  const root=$('#model-content'); if(!root) return;
  const id=new URLSearchParams(location.search).get('id');
  try{
    const d=await api('/api/model/'+encodeURIComponent(id)); const m=d.model;
    const copyBtn=text=>'<button class="tag copy-btn" data-copy="'+esc(text)+'">COPY</button>';
    root.innerHTML=
      '<div class="model-detail"><a class="text-link" href="/catalog.html">← RETURN TO INDEX</a>'+
      '<p class="eyebrow" style="margin-top:30px">[ '+esc(m.family)+' / '+esc(m.format)+' ]</p><h1>'+esc(m.name)+'</h1>'+
      '<div class="notice"><strong>PROVENANCE CHECK.</strong> '+esc(m.status)+' '+(m.fileId?'':'No weights are attached to this record.')+' Review source and redistribution rights before sharing.</div>'+
      '<p class="muted">'+esc(m.description)+'</p>'+(m.duplicateOf?'<div class="notice">'+esc(m.duplicateOf)+'</div>':'')+
      '<div class="detail-grid">'+
        '<div class="panel"><label>LICENSE</label>'+esc(m.license)+'</div>'+
        '<div class="panel"><label>SIZE / PARAMS</label>'+esc(m.size)+' / '+esc(m.params)+'</div>'+
        '<div class="panel"><label>AVAILABILITY</label>'+m.seeders+' seeders · '+m.leechers+' leechers</div>'+
        '<div class="panel"><label>SOURCE</label><span class="code">'+esc(m.source)+'</span></div>'+
        '<div class="panel"><label>UPLOADER / TIME</label>'+esc(m.uploader||'—')+'<br><span class="muted">'+esc(m.uploadedAt?new Date(m.uploadedAt).toLocaleString():'—')+'</span></div>'+
        '<div class="panel"><label>FILE</label>'+(m.fileName?'<span class="code">'+esc(m.fileName)+'</span><br><span class="muted">'+m.bytes+' bytes</span>':'<span class="muted">No file attached</span>')+'</div>'+
      '</div>'+
      '<section class="panel"><span class="kicker">INTEGRITY / MANIFEST</span><h3>Hashes and torrent</h3>'+
        '<p>SHA-256: <span class="code">'+esc(m.sha256||'—')+'</span>'+(m.sha256?copyBtn(m.sha256):'')+'</p>'+
        '<p>InfoHash: <span class="code">'+esc(m.infohash||'Not generated')+'</span>'+(m.infohash?copyBtn(m.infohash):'')+'</p>'+
        (m.infohash?'<a class="button primary" href="/api/torrent/'+encodeURIComponent(m.infohash)+'">DOWNLOAD TORRENT METADATA <span>↓</span></a>':'<button class="button" disabled>DEMO RECORD · NO DOWNLOAD</button>')+
        (m.fileId?'<a class="button ghost" href="/api/file/'+encodeURIComponent(m.id)+'">DOWNLOAD WEIGHTS DIRECTLY <span>↓</span></a>':'')+
      '</section>'+
      '<section class="panel"><span class="kicker">COMMUNITY / FIELD NOTES</span><h3>Thread</h3><div id="thread" class="thread">Loading…</div>'+
        '<form id="thread-form" class="form-grid"><input class="input" name="handle" placeholder="Handle (optional)" maxlength="40">'+
        '<input type="hidden" name="modelId" value="'+esc(m.id)+'">'+
        '<textarea class="wide" name="text" placeholder="Post a benchmark note or provenance correction…" maxlength="1000" required></textarea>'+
        '<button class="button primary">TRANSMIT NOTE ↗</button></form></section>'+
      '</div>';
    document.querySelectorAll('.copy-btn').forEach(b=>b.onclick=()=>copy(b.dataset.copy));
    const render=async()=>{
      const {posts}=await api('/api/posts');
      const hit=posts.filter(p=>p.modelId===m.id);
      $('#thread').innerHTML=hit.map(postHTML).join('')||'<p>No notes for this model.</p>';
    };
    await render();
    $('#thread-form').onsubmit=async e=>{
      e.preventDefault();
      try{ await api('/api/posts',{method:'POST',body:JSON.stringify(Object.fromEntries(new FormData(e.target)))}); e.target.reset(); await render(); toast('NOTE LOGGED');
      }catch(err){ toast(err.message) }
    };
  }catch(e){ root.innerHTML='<div class="empty">'+esc(e.message)+'</div>' }
}


const initSparkles=()=>{
 if(document.getElementById('sparkles')) return;
 if(window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
 const c=document.createElement('canvas'); c.id='sparkles'; c.setAttribute('aria-hidden','true'); document.body.prepend(c);
 const ctx=c.getContext('2d'); let w=0,h=0,parts=[];
 const resize=()=>{ w=innerWidth; h=innerHeight; const dpr=Math.min(devicePixelRatio||1,1.5); c.width=w*dpr; c.height=h*dpr; c.style.width=w+'px'; c.style.height=h+'px'; ctx.setTransform(dpr,0,0,dpr,0,0);
  const n=Math.min(90,Math.max(24,Math.floor(w*h/18000))); parts=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.random()*1.5+0.4,v:0.12+Math.random()*0.45,a:Math.random()*0.55+0.15,tw:Math.random()*Math.PI*2,tws:0.4+Math.random()*1.6})); };
 const frame=()=>{ ctx.clearRect(0,0,w,h);
  for(const p of parts){ p.y+=p.v; p.tw+=p.tws*0.016; if(p.y>h+6){p.y=-6;p.x=Math.random()*w}
   const a=p.a*(0.55+0.45*Math.sin(p.tw));
   ctx.beginPath(); ctx.fillStyle=`rgba(212,175,55,${a*0.16})`; ctx.arc(p.x,p.y,p.r*3.2,0,Math.PI*2); ctx.fill();
   ctx.beginPath(); ctx.fillStyle=`rgba(255,215,0,${a})`; ctx.arc(p.x,p.y,p.r,0,Math.PI*2); ctx.fill(); }
  requestAnimationFrame(frame); };
 resize(); addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{ if(document.hidden) ctx.clearRect(0,0,w,h); else requestAnimationFrame(frame) });
 requestAnimationFrame(frame);
};

document.addEventListener('DOMContentLoaded',()=>{
  clock(); setInterval(clock,1000);
  $('.menu-toggle')?.addEventListener('click',e=>{const n=$('.main-nav'),v=n.classList.toggle('open');e.currentTarget.setAttribute('aria-expanded',v)});
  loadCatalog(); loadAdmin(); loadModel(); initSparkles();
});
