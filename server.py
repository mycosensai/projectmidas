#!/usr/bin/env python3
"""Project Midas local-first catalog API and static server."""
from __future__ import annotations
import hashlib, json, os, re, secrets, shutil, subprocess, threading, time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT=Path(__file__).resolve().parent
DATA=Path(os.environ.get('MIDAS_DATA_DIR', ROOT/'data')).expanduser().resolve(); MODELS=DATA/'models'; TORRENTS=DATA/'torrents'; UPLOADS=DATA/'uploads'; STATIC=ROOT/'web'
for d in (DATA,MODELS,TORRENTS,UPLOADS): d.mkdir(parents=True,exist_ok=True)
MAX_UPLOAD=int(os.environ.get('MIDAS_MAX_UPLOAD_GB','8'))*(1024**3)
ALLOWED_EXT={'.gguf':['GGUF'],'.safetensors':['safetensors'],'.onnx':['ONNX'],'.ort':['ONNX Runtime'],'.h5':['HDF5'],'.hdf5':['HDF5'],'.keras':['Keras'],'.tflite':['TFLite'],'.mlmodel':['Core ML'],'.xml':['OpenVINO'],'.npy':['NumPy array'],'.npz':['NumPy archive']}
DB=DATA/'midas.json'; LOCK=threading.RLock(); UPLOAD_LOCK=threading.Lock()
SEED={'settings':{'seedingOptIn':False,'maxSeedGB':0,'seedDays':0},'models':[
 {'id':'midas-demo-7b','name':'Midas Demo 7B','family':'Dense transformer','params':'7B','format':'GGUF','license':'Apache-2.0','source':'Example entry · not verified','status':'Demo · no weights','size':'4.1 GB','seeders':0,'leechers':0,'infohash':'','description':'Sample entry only. No weights or download link.'},
 {'id':'midas-vision-base','name':'Open Vision Base','family':'Vision language','params':'3B','format':'safetensors','license':'Review required','source':'Example entry · no upstream verified','status':'Review required','size':'2.7 GB','seeders':0,'leechers':0,'infohash':'','description':'Placeholder. Confirm source and redistribution rights.'},
 {'id':'midas-embed-small','name':'Community Embed Small','family':'Embedding','params':'0.5B','format':'safetensors','license':'MIT','source':'Example entry · not verified','status':'Demo · no weights','size':'0.9 GB','seeders':0,'leechers':0,'infohash':'','description':'Example record, not an actual model distribution.'}], 'posts':[{'id':'welcome','modelId':'midas-demo-7b','handle':'anonymous','text':'Welcome to the local prototype. Share provenance and redistribution terms.','created':'2026-01-01T00:00:00Z'}], 'events':[]}
if not DB.exists(): DB.write_text(json.dumps(SEED,indent=2),encoding='utf-8')
STATE=json.loads(DB.read_text(encoding='utf-8'))
def persist(): DB.write_text(json.dumps(STATE,indent=2),encoding='utf-8')
def now(): return datetime.now(timezone.utc).isoformat()
def safe_text(v,n=200): return str(v or '').strip()[:n]
def bencode(x):
 if isinstance(x,int): return f'i{x}e'.encode()
 if isinstance(x,str): x=x.encode()
 if isinstance(x,bytes): return str(len(x)).encode()+b':'+x
 if isinstance(x,list): return b'l'+b''.join(bencode(i) for i in x)+b'e'
 if isinstance(x,dict): return b'd'+b''.join(bencode(k)+bencode(x[k]) for k in sorted(x))+b'e'
 raise TypeError(type(x))
def build_torrent(folder:Path):
 files=[]
 for p in sorted(folder.rglob('*')):
  if p.is_file() and not any(part.startswith('.') for part in p.relative_to(folder).parts): files.append((p,p.relative_to(folder).as_posix()))
 if not files: raise ValueError('No files found under folder')
 if len(files)>50000: raise ValueError('Folder contains too many files')
 piece_len=262144; hashes=[]; pending=bytearray(); total=0
 for p,_ in files:
  with p.open('rb') as f:
   while True:
    chunk=f.read(1024*1024)
    if not chunk: break
    total+=len(chunk); pending.extend(chunk)
    while len(pending)>=piece_len:
     hashes.append(hashlib.sha1(pending[:piece_len]).digest()); del pending[:piece_len]
 if pending: hashes.append(hashlib.sha1(pending).digest())
 info={'name':folder.name,'piece length':piece_len,'pieces':b''.join(hashes),'files':[{'length':p.stat().st_size,'path':rel.split('/')} for p,rel in files]}
 raw=bencode({'info':info,'comment':'Project Midas local metadata; check license and source','created by':'Project Midas'})
 return raw,hashlib.sha1(bencode(info)).hexdigest(),total,len(files),len(hashes)
def human_size(n):
    for unit in ('B','KB','MB','GB','TB'):
        if n < 1024 or unit == 'TB': return f'{n:.1f} {unit}' if unit != 'B' else f'{n} B'
        n /= 1024
def safe_upload_name(raw):
    name=Path(str(raw or '').replace('\\','/')).name.strip()
    name=re.sub(r'[^A-Za-z0-9._-]', '_', name)[:160]
    if not name or name in ('.','..'): raise ValueError('Invalid filename')
    ext=Path(name).suffix.lower()
    if ext in {'.pt','.pth','.ckpt','.bin'}: raise ValueError('Pickle-based checkpoints are refused for safety. Convert to safetensors/GGUF/ONNX first.')
    if ext not in ALLOWED_EXT: raise ValueError(f'File type {ext or "(none)"} is not accepted. Allowed: '+', '.join(sorted(ALLOWED_EXT)))
    return name
def sha256_file(path: Path) -> str:
    h=hashlib.sha256()
    with path.open('rb') as f:
        for chunk in iter(lambda: f.read(1024*1024), b''): h.update(chunk)
    return h.hexdigest()
def upload_model(source, filename: str, license_name: str, source_url: str, description: str, uploader: str) -> dict:
    name=safe_upload_name(filename)
    upload_id=secrets.token_hex(8)
    folder=UPLOADS/upload_id; folder.mkdir(parents=True, exist_ok=False)
    dest=folder/name; tmp=folder/'.part'
    h=hashlib.sha256(); total=0
    try:
        with tmp.open('wb') as out:
            while True:
                chunk=source.read(1024*1024)
                if not chunk: break
                total += len(chunk)
                if total > MAX_UPLOAD: raise ValueError(f'File exceeds the {MAX_UPLOAD/1024**3:.0f} GB limit')
                out.write(chunk); h.update(chunk)
        if total == 0: raise ValueError('Empty file')
        os.replace(tmp, dest)
    except Exception:
        try: tmp.unlink(missing_ok=True)
        except OSError: pass
        try: folder.rmdir()
        except OSError: pass
        raise
    digest=h.hexdigest()
    raw_torrent, ih, nbytes, nfiles, npieces = build_torrent(folder)
    (TORRENTS/(ih+'.torrent')).write_bytes(raw_torrent)
    ext=Path(name).suffix.lower()
    model={
        'id': secrets.token_hex(7), 'name': Path(name).stem[:90] or 'Untitled model',
        'family':'Community upload', 'params':'—', 'format':ALLOWED_EXT[ext][0],
        'license': safe_text(license_name or 'Unspecified', 200),
        'source': safe_text(source_url or 'Direct upload', 300),
        'status':'Uploaded · unreviewed',
        'size': human_size(nbytes), 'seeders': 0, 'leechers': 0,
        'infohash': ih, 'description': safe_text(description or 'Uploaded model weights.', 500),
        'fileId': upload_id, 'fileName': name, 'bytes': nbytes, 'sha256': digest,
        'uploadedAt': now(), 'uploader': safe_text(uploader or 'anonymous', 40) or 'anonymous',
        'torrentFile': '/api/torrent/'+ih,
    }
    with UPLOAD_LOCK:
        STATE['models'].insert(0, model)
        STATE['events'].insert(0, {'kind':'upload-received','id':model['id'],'infohash':ih,'at':now()})
        persist()
    return model
class ChunkReader:
    def __init__(self, rfile, remaining): self.rfile=rfile; self.remaining=remaining; self.buf=b''
    def read(self, size=-1):
        if size is None or size < 0: size=1024*1024
        while len(self.buf)<size and self.remaining[0]>0:
            chunk=self.rfile.read(min(1024*1024, self.remaining[0]))
            if not chunk: raise ValueError('Unexpected end of body')
            self.remaining[0]-=len(chunk); self.buf+=chunk
        out=self.buf[:size]; self.buf=self.buf[size:]; return out
class Handler(BaseHTTPRequestHandler):
 server_version='MidasLocal/0.2'
 def log_message(self,fmt,*args): print(f'{self.address_string()} {fmt%args}')
 def send_json(self,code,obj):
  raw=json.dumps(obj,ensure_ascii=False).encode(); self.send_response(code); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Cache-Control','no-store'); self.send_header('Content-Length',str(len(raw))); self.end_headers(); self.wfile.write(raw)
 def body(self):
  n=int(self.headers.get('Content-Length','0'))
  if n>1000000: raise ValueError('Request too large')
  return json.loads(self.rfile.read(n) or b'{}')
 def do_GET(self):
  u=urlparse(self.path); p=unquote(u.path)
  if p.startswith('/api/'):
   with LOCK:
    if p=='/api/health': return self.send_json(200,{'ok':True,'mode':'local-only','seeding':False,'at':now()})
    mf=re.fullmatch(r'/api/file/([a-f0-9]{14})',p)
    if mf:
      for model in STATE['models']:
        if model['id']==mf.group(1) and model.get('fileId'):
          f=UPLOADS/model['fileId']/model['fileName']
          if f.is_file():
            name=model['fileName']
            self.send_response(200); self.send_header('Content-Type','application/octet-stream'); self.send_header('Content-Disposition',f"attachment; filename=\"{name}\""); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Cache-Control','private, max-age=0, must-revalidate'); self.send_header('Content-Length',str(f.stat().st_size)); self.end_headers()
            with f.open('rb') as src: shutil.copyfileobj(src, self.wfile, 1024*1024)
            return
      return self.send_json(404,{'error':'File not found'})
    if p=='/api/catalog': return self.send_json(200,{'models':STATE['models']})
    if p=='/api/posts': return self.send_json(200,{'posts':STATE['posts']})
    if p=='/api/admin': return self.send_json(200,{'models':len(STATE['models']),'posts':len(STATE['posts']),'settings':STATE['settings'],'events':STATE['events'][:10],'torrentClient':False,'vpnCheck':'not configured'})
    m=re.fullmatch(r'/api/torrent/([a-f0-9]{40})',p)
    if m:
     f=TORRENTS/(m.group(1)+'.torrent')
     if f.exists():
      b=f.read_bytes(); self.send_response(200); self.send_header('Content-Type','application/x-bittorrent'); self.send_header('Content-Disposition',f'attachment; filename="{f.name}"'); self.send_header('Content-Length',str(len(b))); self.end_headers(); return self.wfile.write(b)
    return self.send_json(404,{'error':'Not found'})
  rel='index.html' if p=='/' else p.lstrip('/')
  target=(STATIC/rel).resolve()
  if STATIC.resolve() not in target.parents and target!=STATIC.resolve(): return self.send_error(403)
  if target.is_dir(): target=target/'index.html'
  if not target.is_file(): return self.send_error(404)
  raw=target.read_bytes(); ctype='text/html; charset=utf-8' if target.suffix=='.html' else 'text/css; charset=utf-8' if target.suffix=='.css' else 'application/javascript; charset=utf-8' if target.suffix=='.js' else 'application/octet-stream'
  self.send_response(200); self.send_header('Content-Type',ctype); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; img-src 'self' data:"); self.send_header('Content-Length',str(len(raw))); self.end_headers(); self.wfile.write(raw)
 def do_POST(self):
  p=urlparse(self.path).path
  if p=='/api/upload':
   n=int(self.headers.get('Content-Length','0') or 0)
   if n<=0: return self.send_json(400,{'error':'Empty body'})
   if n>MAX_UPLOAD: return self.send_json(413,{'error':f'File exceeds the {MAX_UPLOAD/1024**3:.0f} GB limit'})
   remaining=[n]; reader=ChunkReader(self.rfile, remaining)
   try: model=upload_model(reader,self.headers.get('X-Filename',''),self.headers.get('X-License',''),self.headers.get('X-Source',''),self.headers.get('X-Description',''),self.headers.get('X-Uploader',''))
   except ValueError as e: return self.send_json(400,{'error':str(e)})
   return self.send_json(201,{'model':model})
  try: b=self.body()
  except Exception as e: return self.send_json(400,{'error':str(e)})
  with LOCK:
   if p=='/api/posts':
    text=safe_text(b.get('text'),1000)
    if not text: return self.send_json(400,{'error':'Text required'})
    post={'id':secrets.token_hex(7),'modelId':safe_text(b.get('modelId'),80),'handle':safe_text(b.get('handle') or 'anonymous',40),'text':text,'created':now()}; STATE['posts'].insert(0,post); persist(); return self.send_json(201,{'post':post})
   if p=='/api/models/register':
    if not all(b.get(k) for k in ('name','folder','license','source')): return self.send_json(400,{'error':'Name, folder, license and source required'})
    requested=Path(str(b['folder'])).expanduser().resolve()
    if MODELS.resolve() not in requested.parents: return self.send_json(403,{'error':'Folder must be inside data/models'})
    if not requested.is_dir(): return self.send_json(400,{'error':'Folder does not exist'})
    try: raw,ih,total,nfiles,npieces=build_torrent(requested)
    except Exception as e: return self.send_json(400,{'error':str(e)})
    (TORRENTS/(ih+'.torrent')).write_bytes(raw)
    model={'id':secrets.token_hex(7),'name':safe_text(b['name'],90),'family':safe_text(b.get('family') or 'Community upload',60),'params':safe_text(b.get('version') or 'unreported',80),'format':safe_text(b.get('format') or 'unknown',40),'license':safe_text(b['license'],200),'source':safe_text(b['source'],300),'status':'Local metadata only · review required','size':f'{total/1e9:.2f} GB','seeders':0,'leechers':0,'infohash':ih,'description':f'{nfiles} files · {npieces} pieces; no transfer has started.'}
    STATE['models'].insert(0,model); STATE['events'].insert(0,{'kind':'torrent-created','infohash':ih,'at':now()}); persist(); return self.send_json(201,{'model':model,'torrentFile':'/api/torrent/'+ih})
   if p=='/api/admin/settings':
    s=STATE['settings']; s.update({'seedingOptIn':bool(b.get('seedingOptIn')),'maxSeedGB':max(0,min(100000,int(b.get('maxSeedGB') or 0))),'seedDays':max(0,min(3650,int(b.get('seedDays') or 0)))}); persist(); return self.send_json(200,{'settings':s,'seedingStarted':False})
  return self.send_json(404,{'error':'Not found'})
if __name__=='__main__':
 host=os.environ.get('MIDAS_HOST','127.0.0.1'); port=int(os.environ.get('MIDAS_PORT','8787'))
 server=ThreadingHTTPServer((host,port),Handler); print(f'Project Midas Python server listening on http://{host}:{port}')
 try: server.serve_forever()
 except KeyboardInterrupt: pass
