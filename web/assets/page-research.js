'use strict';
/* Research catalog controller. Extracted from an inline script: the server sends
   Content-Security-Policy script-src 'self', which blocks inline scripts, so this page
   previously never left its "Loading…" state. */
(() => {
  const $=s=>document.querySelector(s);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt=n=>n>=1e6?(n/1e6).toFixed(1)+'M':n>=1e3?(n/1e3).toFixed(0)+'K':String(n);

  const list=$('#list'); if(!list) return;
  let models=[];

  function render(){
    const q=$('#q').value.toLowerCase();
    let items=models.filter(m=>!q||(m.id+' '+(m.author||'')+' '+(m.license||'')+' '+(m.pipeline_tag||'')).toLowerCase().includes(q));
    if($('#f-abl').checked) items=items.filter(m=>m.uncensored);
    if($('#f-gated').checked) items=items.filter(m=>m.gated);
    const sort=$('#sort').value;
    items=items.slice().sort((a,b)=>sort==='name'?String(a.id).localeCompare(String(b.id)):sort==='likes'?(b.likes||0)-(a.likes||0):(b.downloads||0)-(a.downloads||0));
    $('#count').textContent=items.length+' OF '+models.length+' MODELS';
    list.innerHTML=items.length?items.map(m=>`<a class="model-card" href="${esc(m.url||('#'+m.id))}" target="_blank" rel="noopener"><div><span class="kicker">${esc(m.pipeline_tag||'model')} · ${esc((m.formats||[]).join(', ')||'—')}</span><h3>${esc(m.id)}</h3><p>${esc(m.license||'license unknown')}${m.gated?' · gated':''}${m.uncensored?' · uncensored':''}</p><div class="model-meta"><span class="tag gold">⬇ ${fmt(m.downloads||0)}</span><span class="tag">♥ ${fmt(m.likes||0)}</span><span class="tag">${m.gated?'GATED':'OPEN'}</span></div></div><div class="model-side"><strong>${esc(m.license_category||'—')}</strong><small>${esc((m.formats||[]).join(', ')||'—')}</small><small>${esc(m.source_query||'')}</small></div></a>`).join('')
      :'<div class="empty"><p>NO MATCHES IN THIS CATALOG.</p><p>Try a broader search term, or clear the filters.</p></div>';
  }

  document.addEventListener('DOMContentLoaded',async()=>{
    try{
      const r=await fetch('/data/hf_models.json',{cache:'no-store'});
      if(!r.ok) throw new Error('HTTP '+r.status);
      const d=await r.json();
      models=Array.isArray(d.models)?d.models:[];
    }catch(e){
      list.innerHTML='<div class="empty"><p>CATALOG OFFLINE / '+esc(e.message)+'</p><p>The research metadata file could not be loaded.</p></div>';
      $('#count').textContent='0 MODELS';
      return;
    }
    ['#q','#f-abl','#f-gated','#sort'].forEach(s=>$(s).addEventListener('input',render));
    render();
  });
})();
