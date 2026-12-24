'use strict';
/* Registry page controller: model picker, EVM address validation, list states. */
(() => {
  const M=window.MIDAS;
  if(!M) return;
  const {$,esc,api,toast,fieldError,fmtDate}=M;

  const form=$('#registry-form'); if(!form) return;
  const select=$('#model-id');
  const owner=$('#owner');
  const tokenName=$('#tname');
  const submit=form.querySelector('button[type="submit"]');
  const state=$('#rstate');
  const rows=$('#rows');
  const formErrorBox=$('#registry-error');

  const setState=(msg,kind)=>{ if(state){ state.textContent=msg; state.className='status'+(kind?' '+kind:''); } };
  const setError=msg=>{ if(formErrorBox) formErrorBox.textContent=msg||''; };

  async function loadModels(){
    if(!select) return;
    try{
      const d=await api('/api/catalog');
      const models=Array.isArray(d.models)?d.models:[];
      select.innerHTML='<option value="">Select a model…</option>'+models.map(m=>'<option value="'+esc(m.id)+'">'+esc(m.name||m.id)+' — '+esc(m.status||'unreviewed')+'</option>').join('');
      select.disabled=false;
      if(!models.length){
        select.innerHTML='<option value="">No models in the index yet</option>';
        select.disabled=true;
        setError('The index is empty, so there is nothing to register. Upload or register a model first.');
      }
    }catch(e){
      select.innerHTML='<option value="">Index unavailable</option>';
      select.disabled=true;
      setError('Could not load the model list / '+e.message);
    }
  }

  async function loadRegistry(){
    if(!rows) return;
    rows.setAttribute('aria-busy','true');
    rows.innerHTML='<div class="skel-grid"><div class="skel"></div></div>';
    try{
      const d=await api('/api/registry');
      const list=Array.isArray(d.registry)?d.registry:[];
      rows.innerHTML=list.length?list.map(x=>{
        const tokenId=String(x.tokenId||'');
        return '<article class="post"><div class="post-head"><span>'+esc(tokenId)+' / '+esc(x.ownerAddress||'—')+'</span><span>'+esc(fmtDate(x.created))+'</span></div>'+
          '<p>'+esc(x.tokenName||'Untitled')+' · model '+esc(x.modelId||'—')+'<br><span class="code">'+esc(x.status||'off-chain registry entry')+'</span></p>'+
          '<button class="tag copy-btn" type="button" data-copy="'+esc(tokenId)+'" aria-label="Copy token id '+esc(tokenId)+'">COPY ID</button></article>';
      }).join(''):'<div class="empty"><p>NO REGISTRY ENTRIES.</p><p>Registered assets appear here. Nothing has been linked to an owner yet.</p></div>';
      rows.querySelectorAll('[data-copy]').forEach(b=>b.addEventListener('click',async()=>{
        try{ await navigator.clipboard.writeText(b.dataset.copy||''); toast('COPIED TO CLIPBOARD'); }
        catch(_){ toast('COPY NOT AVAILABLE','error'); }
      }));
    }catch(e){
      rows.innerHTML='<div class="empty"><p>REGISTRY OFFLINE / '+esc(e.message)+'</p><button class="button small" id="registry-retry" type="button">RETRY</button></div>';
      const retry=$('#registry-retry'); if(retry) retry.onclick=()=>loadRegistry();
    }finally{ rows.removeAttribute('aria-busy'); }
  }

  form.addEventListener('submit',async e=>{
    e.preventDefault();
    setError('');
    const modelId=select?select.value:'';
    if(!modelId){ fieldError(select,'Choose a model to link.'); setError('Choose a model to link.'); if(select) select.focus(); return; }
    fieldError(select,'');
    const addr=owner?owner.value.trim():'';
    if(!/^0x[0-9a-fA-F]{40}$/.test(addr)){
      fieldError(owner,'Enter an EVM address: 0x followed by 40 hex characters.');
      setError('Enter an EVM address: 0x followed by 40 hex characters.');
      if(owner) owner.focus();
      return;
    }
    fieldError(owner,'');
    if(submit) submit.disabled=true;
    setState('RECORDING…','warn');
    try{
      const body={modelId,ownerAddress:addr};
      if(tokenName&&tokenName.value.trim()) body.tokenName=tokenName.value.trim();
      const d=await api('/api/registry',{method:'POST',body:JSON.stringify(body)});
      const token=d.record&&d.record.tokenId?d.record.tokenId:'recorded';
      setState('RECORDED '+token,'ok');
      toast('OFF-CHAIN ENTRY RECORDED');
      form.reset();
      await loadRegistry();
    }catch(err){
      setState('FAILED','err');
      setError(err.message);
    }finally{ if(submit) submit.disabled=false; }
  });

  loadModels();
  loadRegistry();
})();
