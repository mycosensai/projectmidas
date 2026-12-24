'use strict';
/* Upload page controller: client validation, progress, and the real /api/upload response shapes. */
(() => {
  const M=window.MIDAS;
  if(!M) return;
  const {$,api,toast,fieldError,fmtBytes}=M;

  const form=$('#upload-form'); if(!form) return;
  const fileInput=$('#file-input');
  const dropzone=$('#dropzone');
  const state=$('#upload-state');
  const submit=$('#submit-btn');
  const result=$('#result');
  const summary=$('#result-summary');
  const hash=$('#result-hash');
  const license=$('#license');
  const source=$('#source');
  const uploader=$('#uploader');
  const displayName=$('#displayName');
  const description=$('#description');
  const fileError=$('#file-error');
  const formErrorBox=$('#upload-error');
  const progressWrap=$('#upload-progress');
  const bar=$('#progress-bar');
  const text=$('#progress-text');

  const allowed=new Set(['.gguf','.safetensors','.onnx','.ort','.h5','.hdf5','.keras','.tflite','.mlmodel','.xml','.npy','.npz']);
  const refused=new Set(['.pt','.pth','.ckpt','.bin']);
  const ACCEPT=[...allowed].join(',');

  if(fileInput) fileInput.setAttribute('accept',ACCEPT);

  const setState=(msg,kind)=>{ if(state){ state.textContent=msg; state.className='status'+(kind?' '+kind:''); } };
  const setError=(msg)=>{ if(formErrorBox){ formErrorBox.textContent=msg||''; } };
  const resetProgress=()=>{
    if(progressWrap) progressWrap.classList.add('hidden');
    if(bar){ bar.style.width='0%'; }
    if(text) text.textContent='0%';
  };

  const ext=f=>{
    const name=(f&&f.name)||'';
    const dot=name.lastIndexOf('.');
    return dot<0?'':name.slice(dot).toLowerCase();
  };

  function pickFile(file){
    if(fileError) fileError.textContent='';
    if(!file){ setState('READY'); return; }
    const dot=ext(file);
    if(refused.has(dot)){
      setState('REFUSED · PICKLE CHECKPOINT','err');
      if(fileError) fileError.textContent='Pickle-based checkpoints are refused for safety. Convert to safetensors, GGUF or ONNX first.';
      fieldError(fileInput,'Unsupported file type.');
      fileInput.value='';
      return;
    }
    if(!allowed.has(dot)){
      setState('REFUSED · TYPE NOT ALLOWED','err');
      if(fileError) fileError.textContent='That file type is not accepted. See the accepted formats list.';
      fieldError(fileInput,'Unsupported file type.');
      fileInput.value='';
      return;
    }
    fieldError(fileInput,'');
    setState('READY · '+file.name+' · '+fmtBytes(file.size),'ok');
    setError('');
  }

  fileInput.addEventListener('change',()=>pickFile(fileInput.files&&fileInput.files[0]));

  ['dragenter','dragover'].forEach(ev=>dropzone.addEventListener(ev,e=>{
    e.preventDefault();
    dropzone.style.borderColor='var(--gold300)';
  }));
  ['dragleave','drop'].forEach(ev=>dropzone.addEventListener(ev,e=>{
    e.preventDefault();
    dropzone.style.borderColor='';
  }));
  dropzone.addEventListener('drop',e=>{
    const files=e.dataTransfer&&e.dataTransfer.files;
    if(!files||!files.length) return;
    try{ fileInput.files=files; }catch(_){/* older browsers keep the input empty; the user can browse */}
    pickFile(files[0]);
  });

  /* metadata travels in request headers, which only carry Latin-1 — refuse early instead of throwing */
  const headerSafe=v=>/^[\x20-\x7E]*$/.test(String(v||''));

  form.addEventListener('submit',e=>{
    e.preventDefault();
    setError('');
    const file=fileInput.files&&fileInput.files[0];
    if(!file){
      fieldError(fileInput,'Choose a weight file first.');
      if(fileError) fileError.textContent='Choose a weight file first.';
      setState('NO FILE SELECTED','err');
      dropzone.scrollIntoView({block:'center'});
      return;
    }
    if(license&&!license.value.trim()){ fieldError(license,'A license is required.'); license.focus(); setError('A license is required.'); return; }
    if(source&&!source.value.trim()){ fieldError(source,'A source URL or repo is required.'); source.focus(); setError('A source URL or repo is required.'); return; }
    fieldError(license,''); fieldError(source,'');

    const fields={license:license?license.value:'',source:source?source.value:'',description:description?description.value:'',uploader:uploader?uploader.value:'',displayName:displayName?displayName.value:''};
    const bad=Object.entries(fields).find(([,v])=>!headerSafe(v));
    if(bad){
      const names={license:'License',source:'Source',description:'Description',uploader:'Handle',displayName:'Display name'};
      setError((names[bad[0]]||'That field')+' contains characters this prototype cannot transmit (non-ASCII). Use plain ASCII text.');
      setState('VALIDATION FAILED','err');
      return;
    }
    if(!headerSafe(file.name)){
      setError('The filename contains non-ASCII characters. Rename the file before uploading.');
      setState('VALIDATION FAILED','err');
      return;
    }

    const body=new Blob([file],{type:file.type||'application/octet-stream'});
    const xhr=new XMLHttpRequest();
    xhr.open('POST','/api/upload');
    xhr.setRequestHeader('X-Filename',file.name);
    xhr.setRequestHeader('X-License',fields.license);
    xhr.setRequestHeader('X-Source',fields.source);
    xhr.setRequestHeader('X-Description',fields.description);
    xhr.setRequestHeader('X-Uploader',fields.uploader);
    if(fields.displayName) xhr.setRequestHeader('X-Display-Name',fields.displayName);

    submit.disabled=true;
    if(result) result.classList.add('hidden');
    resetProgress();
    setState('UPLOADING…','warn');
    if(progressWrap) progressWrap.classList.remove('hidden');

    xhr.upload.onprogress=ev=>{
      if(!ev.lengthComputable) return;
      const pct=Math.min(100,Math.round(ev.loaded/ev.total*100));
      if(bar) bar.style.width=pct+'%';
      if(progressWrap){
        progressWrap.setAttribute('aria-valuenow',String(pct));
        progressWrap.setAttribute('aria-valuetext',fmtBytes(ev.loaded)+' of '+fmtBytes(ev.total));
      }
      if(text) text.textContent=pct+'%';
      setState('UPLOADING · '+fmtBytes(ev.loaded)+' / '+fmtBytes(ev.total),'warn');
    };

    xhr.onload=()=>{
      submit.disabled=false;
      let data={};
      try{ data=JSON.parse(xhr.responseText||'{}'); }catch(_){ data={}; }
      if((xhr.status===201||xhr.status===200)&&data.model){
        const m=data.model;
        const duplicate=Boolean(data.duplicate||m.duplicateOf);
        if(summary) summary.textContent=(m.name||'Model')+' · '+(m.format||'unknown')+' · '+(m.size||'—')+' · status: '+(m.status||'unreviewed')+(duplicate?' · identical SHA-256 already in the index; no new record was created.':'');
        if(hash) hash.textContent='SHA-256 '+(m.sha256||'—')+'\nInfoHash '+(m.infohash||'—')+'\nFile '+(m.fileName||'—');
        if(result) result.classList.remove('hidden');
        setState(duplicate?'COMPLETE · DUPLICATE':'COMPLETE','ok');
        form.reset();
        resetProgress();
        dropzone.style.borderColor='';
        if(result) result.scrollIntoView({block:'nearest'});
        if(duplicate) toast('IDENTICAL FILE ALREADY INDEXED');
      }else{
        const message=data.error||('HTTP '+xhr.status);
        setState('FAILED','err');
        setError('Upload rejected: '+message);
        resetProgress();
      }
    };
    xhr.onerror=()=>{
      submit.disabled=false;
      setState('NETWORK ERROR','err');
      setError('Network error during upload. Nothing was recorded.');
      resetProgress();
    };
    xhr.ontimeout=()=>{
      submit.disabled=false;
      setState('TIMEOUT','err');
      setError('The upload timed out. Nothing was recorded.');
      resetProgress();
    };
    xhr.send(body);
  });
})();
