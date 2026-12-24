'use strict';
/* Swarm page controller: offline detection, session listing, two-step stop, visibility-aware polling. */
(() => {
  const M=window.MIDAS;
  if(!M) return;
  const {$,esc,toast,fieldError}=M;

  const rows=$('#rows'); if(!rows) return;
  const form=$('#swarm-form');
  const target=$('#target');
  const action=$('#action');
  const submit=$('#ssubmit');
  const state=$('#sstate');
  const notice=$('#swarm-notice');
  const formErrorBox=$('#swarm-error');
  const sessionsStatus=$('#sessions-status');

  let inFlight=false;
  let lastError='';

  const setState=(msg,kind)=>{ if(state){ state.textContent=msg; state.className='status'+(kind?' '+kind:''); } };
  const setError=msg=>{ if(formErrorBox){ formErrorBox.textContent=msg||''; } };
  const speed=n=>{
    const v=Number(n)||0;
    if(v>=1048576) return (v/1048576).toFixed(1)+' MB/s';
    return Math.round(v/1024)+' KB/s';
  };
  const stateLabel=s=>{
    if(s===null||s===undefined||s==='') return 'unknown';
    if(typeof s==='number') return ['queued','checking','downloading','finished','seeding','allocating'][s]||('state '+s);
    const t=String(s).replace(/_/g,' ').toLowerCase();
    return t.replace(/\b\w/g,c=>c.toUpperCase());
  };

  const setSessionsStatus=text=>{
    if(sessionsStatus && sessionsStatus.textContent!==text) sessionsStatus.textContent=text;
  };

  const offline=detail=>{
    if(notice){
      notice.className='notice alert';
      notice.innerHTML='<strong>SWARM SERVICE OFFLINE.</strong> '+esc(detail||'The control service on 127.0.0.1:8790 did not answer.')+' Channels cannot start until it is running.';
    }
    rows.innerHTML='<div class="empty"><p>NO LIVE CHANNELS.</p><p>Swarm control is offline, so there are no sessions to list. Start <code>swarm.py</code> with a libtorrent-enabled Python, then retry.</p><button class="button small" id="swarm-retry" type="button">RETRY CONNECTION</button></div>';
    const retry=$('#swarm-retry'); if(retry) retry.onclick=()=>refresh();
    setSessionsStatus('SWARM OFFLINE');
    setState('SWARM OFFLINE','err');
    if(submit) submit.disabled=true;
  };

  const renderSession=s=>{
    const ih=String((s&&s.infohash)||'');
    const pct=Math.max(0,Math.min(100,Math.round((Number(s&&s.progress)||0)*100)));
    return '<article class="post">'+
      '<div class="post-head"><span>'+esc(s.action||'session')+' / '+esc(ih?ih.slice(0,12)+'…':'no infohash')+'</span><span>'+esc(stateLabel(s.state))+'</span></div>'+
      '<p class="session-figures"><b>'+pct+'%</b> · '+(Number(s.seeds)||0)+' seeds · '+(Number(s.peers)||0)+' peers · ⬇'+speed(s.download_speed)+' · ⬆'+speed(s.upload_speed)+'</p>'+
      '<div class="progress-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="Progress for '+esc(ih.slice(0,12))+'"><span id="p-'+esc(ih)+'" style="display:block;height:100%;width:'+pct+'%;background:linear-gradient(90deg,var(--gold700),var(--gold300))"></span></div>'+
      '<button class="tag copy-btn stop-btn" type="button" data-stop="'+esc(ih)+'" aria-label="Stop session '+esc(ih.slice(0,12))+'">STOP</button>'+
      '</article>';
  };

  const wireStops=()=>{
    document.querySelectorAll('[data-stop]').forEach(btn=>{
      btn.addEventListener('click',async()=>{
        if(btn.dataset.confirm!=='true'){
          btn.dataset.confirm='true';
          btn.textContent='CONFIRM STOP';
          setTimeout(()=>{ if(btn.dataset.confirm==='true'){ btn.dataset.confirm='false'; btn.textContent='STOP'; } },4000);
          return;
        }
        btn.disabled=true;
        try{
          const r=await fetch('/api/swarm/'+encodeURIComponent(btn.dataset.stop),{method:'DELETE'});
          const d=await r.json().catch(()=>({}));
          if(!r.ok) throw new Error(d.error||('Stop failed ('+r.status+')'));
          toast('SESSION STOPPED');
          await refresh();
        }catch(err){
          toast(err.message,'error');
          btn.disabled=false;
        }
      });
    });
  };

  async function refresh(){
    if(inFlight) return;
    inFlight=true;
    try{
      const r=await fetch('/api/swarm',{cache:'no-store'});
      const d=await r.json().catch(()=>({}));
      if(!r.ok){
        lastError=d.error||('Swarm service returned '+r.status);
        offline(d.error||d.hint||('HTTP '+r.status));
        return;
      }
      const sessions=Array.isArray(d.sessions)?d.sessions:[];
      lastError='';
      if(notice){
        notice.className='notice ok';
        notice.innerHTML='<strong>SWARM SERVICE ONLINE.</strong> '+sessions.length+' channel'+(sessions.length===1?'':'s')+' active in the control process. Restarting the service drops every handle.';
      }
      if(submit) submit.disabled=false;
      rows.innerHTML=sessions.length?sessions.map(renderSession).join(''):'<div class="empty"><p>NO ACTIVE CHANNELS.</p><p>Nothing is seeding or leeching right now. Start a channel above.</p></div>';
      wireStops();
      setSessionsStatus(sessions.length+' ACTIVE CHANNEL'+(sessions.length===1?'':'S'));
      setState('CONNECTED','ok');
      const n=$('#session-count'); if(n) n.textContent=String(sessions.length);
    }catch(err){
      lastError=err.message;
      offline('The proxy could not reach the control service ('+err.message+').');
    }finally{ inFlight=false; }
  }

  document.addEventListener('DOMContentLoaded',()=>{
    refresh();
    setInterval(()=>{ if(!document.hidden) refresh(); },3000);
    document.addEventListener('visibilitychange',()=>{ if(!document.hidden) refresh(); });

    if(!form) return;
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      setError('');
      const value=target?target.value.trim():'';
      if(!value){
        fieldError(target,'Enter a torrent filename or a 40-character infohash.');
        setError('Enter a torrent filename or a 40-character infohash.');
        if(target) target.focus();
        return;
      }
      if(!/^[a-f0-9]{40}$/i.test(value)&&!/\.torrent$/i.test(value)&&!/^[A-Za-z0-9._-]+$/.test(value)){
        fieldError(target,'Use a torrent filename (foo.torrent), a bare name, or a 40-hex infohash.');
        setError('Use a torrent filename (foo.torrent), a bare name, or a 40-hex infohash.');
        if(target) target.focus();
        return;
      }
      fieldError(target,'');
      const act=action?action.value:'seed';
      if(submit) submit.disabled=true;
      setState('STARTING…','warn');
      try{
        const r=await fetch('/api/swarm/'+encodeURIComponent(act),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({torrent:value})});
        const d=await r.json().catch(()=>({}));
        if(!r.ok){
          const msg=d.error||('Swarm returned '+r.status);
          setState('FAILED','err');
          setError(msg+(r.status===503?' — start the swarm control service first.':''));
          if(r.status===503) offline(msg);
          if(r.status!==503&&submit) submit.disabled=false;
          return;
        }
        const ih=String(d.infohash||'');
        setState(ih?('STARTED '+ih.slice(0,12)+'…'):'STARTED','ok');
        form.reset();
        await refresh();
      }catch(err){
        setState('FAILED','err');
        setError('Network error: '+err.message);
        if(submit) submit.disabled=false;
      }
    });
  });

  window.MIDAS_SWARM={refresh,get lastError(){return lastError}};
})();
