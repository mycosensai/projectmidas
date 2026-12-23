#!/usr/bin/env python3
"""Project Midas local-first catalog API and static server."""
from __future__ import annotations
import hashlib, hmac, json, os, re, secrets, shutil, threading, time
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, unquote, parse_qs

ROOT=Path(__file__).resolve().parent
DATA=Path(os.environ.get('MIDAS_DATA_DIR', ROOT/'data')).expanduser().resolve(); MODELS=DATA/'models'; TORRENTS=DATA/'torrents'; UPLOADS=DATA/'uploads'; STATIC=ROOT/'web'
for d in (DATA,MODELS,TORRENTS,UPLOADS): d.mkdir(parents=True,exist_ok=True)
MAX_UPLOAD=int(os.environ.get('MIDAS_MAX_UPLOAD_GB','8'))*(1024**3)
QUOTA_LIMIT=int(os.environ.get('MIDAS_UPLOAD_PER_HOUR','12'))
QUOTA_COUNTS={}
ALLOWED_EXT={'.gguf':['GGUF'],'.safetensors':['safetensors'],'.onnx':['ONNX'],'.ort':['ONNX Runtime'],'.h5':['HDF5'],'.hdf5':['HDF5'],'.keras':['Keras'],'.tflite':['TFLite'],'.mlmodel':['Core ML'],'.xml':['OpenVINO'],'.npy':['NumPy array'],'.npz':['NumPy archive']}
ADMIN_TOKEN=os.environ.get('MIDAS_ADMIN_TOKEN','').strip()
SWARM_URL=os.environ.get('MIDAS_SWARM_URL','http://127.0.0.1:8790')
class Refused(ValueError):
 def __init__(self,msg,code=415): super().__init__(msg); self.code=code
DB=DATA/'midas.json'; LOCK=threading.RLock(); UPLOAD_LOCK=threading.Lock()
SEED={'settings':{'seedingOptIn':False,'maxSeedGB':0,'seedDays':0},'models':[
 {'id':'midas-demo-7b','name':'Midas Demo 7B','family':'Dense transformer','params':'7B','format':'GGUF','license':'Apache-2.0','source':'Example entry · not verified','status':'Demo · no weights','size':'4.1 GB','seeders':0,'leechers':0,'infohash':'','description':'Sample entry only. No weights or download link.'},
 {'id':'midas-vision-base','name':'Open Vision Base','family':'Vision language','params':'3B','format':'safetensors','license':'Review required','source':'Example entry · no upstream verified','status':'Review required','size':'2.7 GB','seeders':0,'leechers':0,'infohash':'','description':'Placeholder. Confirm the upstream source and license before listing.'},
 {'id':'midas-embed-small','name':'Community Embed Small','family':'Embedding','params':'0.5B','format':'safetensors','license':'MIT','source':'Example entry · not verified','status':'Demo · no weights','size':'0.9 GB','seeders':0,'leechers':0,'infohash':'','description':'Example record only; not a verified model distribution.'}], 'registry':[], 'posts':[{'id':'welcome','modelId':'midas-demo-7b','handle':'anonymous','text':'Welcome to the local prototype. Share provenance and redistribution terms.','created':'2026-01-01T00:00:00Z'}], 'events':[]}
def persist():
 tmp=DB.with_suffix('.json.tmp'); tmp.write_text(json.dumps(STATE,indent=2),encoding='utf-8')
 if DB.exists():
  try: shutil.copy2(DB, DB.with_suffix('.json.bak'))
  except OSError: pass
 os.replace(tmp, DB)
if not DB.exists(): DB.write_text(json.dumps(SEED,indent=2),encoding='utf-8')
STATE=json.loads(DB.read_text(encoding='utf-8'))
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
 stem,dot,ext=name.rpartition('.')[0],name.rpartition('.')[1],name.rpartition('.')[2]
 if not dot: stem,ext=name,''
 name=(stem[:160-len(ext)-1]+'.'+ext if ext else stem[:160])
 name=re.sub(r'[^A-Za-z0-9._-]', '_', name)[:160]
 if not name or name in ('.','..'): raise ValueError('Invalid filename')
 ext=Path(name).suffix.lower()
 if ext in {'.pt','.pth','.ckpt','.bin'}: raise Refused('Pickle-based checkpoints are refused for safety. Convert to safetensors/GGUF/ONNX first.')
 if ext not in ALLOWED_EXT: raise Refused(f'File type {ext or "(none)"} is not accepted. Allowed: '+', '.join(sorted(ALLOWED_EXT)))
 return name
def sha256_file(path: Path) -> str:
 h=hashlib.sha256()
 with path.open('rb') as f:
  for chunk in iter(lambda: f.read(1024*1024), b''): h.update(chunk)
 return h.hexdigest()
def validate_magic(path: Path, ext: str):
 if ext == '.gguf':
  with path.open('rb') as f: magic=f.read(4)
  if magic != b'GGUF': raise ValueError('File is not a valid GGUF (missing GGUF magic). Convert or re-export the model.')
 elif ext == '.safetensors':
  with path.open('rb') as f:
   head=f.read(8)
  if len(head) != 8: raise ValueError('Safetensors file is truncated.')
  import struct
  (n,) = struct.unpack('<Q', head)
  if n == 0 or n > 64*1024*1024: raise ValueError('Safetensors header size is invalid.')
  with path.open('rb') as f:
   f.seek(8); header=f.read(n)
  try: obj=json.loads(header)
  except Exception: raise ValueError('Safetensors header is not valid JSON.')
  if not isinstance(obj, dict) or not obj: raise ValueError('Safetensors header is empty.')
 elif ext == '.npy':
  with path.open('rb') as f: magic=f.read(6)
  if magic != b'\x93NUMPY': raise ValueError('File is not a valid NumPy .npy array.')
 elif ext == '.npz':
  with path.open('rb') as f: magic=f.read(4)
  if magic != b'PK\x03\x04': raise ValueError('File is not a valid NumPy .npz archive.')
def upload_model(source, filename: str, license_name: str, source_url: str, description: str, uploader: str) -> dict:
 name=safe_upload_name(filename); ext=Path(name).suffix.lower()
 upload_id=secrets.token_hex(8); folder=UPLOADS/upload_id; folder.mkdir(parents=True, exist_ok=False)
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
  validate_magic(dest, ext)
 except Exception:
  try: tmp.unlink(missing_ok=True)
  except OSError: pass
  try: folder.rmdir()
  except OSError: pass
  raise
 digest=h.hexdigest()
 with UPLOAD_LOCK:
  for existing in STATE['models']:
    if existing.get('sha256') == digest and existing.get('fileId'):
     shutil.rmtree(folder, ignore_errors=True)
     dup=dict(existing); dup['duplicateOf']='Previous upload with identical SHA-256'
     return dup
  raw_torrent, ih, nbytes, nfiles, npieces = build_torrent(folder)
  (TORRENTS/(ih+'.torrent')).write_bytes(raw_torrent)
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
def quota_ok(ip):
 now_ts=time.time()
 if len(QUOTA_COUNTS)>4096:
  for k,[start,_n] in list(QUOTA_COUNTS.items()):
   if now_ts-start>7200: QUOTA_COUNTS.pop(k,None)
 entry=QUOTA_COUNTS.get(ip)
 if not entry or now_ts-entry[0] > 3600: QUOTA_COUNTS[ip]=[now_ts,1]; return True
 if entry[1] >= QUOTA_LIMIT: return False
 entry[1]+=1; return True
def query_models(q='', format='', license='', status='', limit=20, offset=0):
 q=(q or '').strip().lower(); fmt=(format or '').strip().lower(); lic=(license or '').strip().lower(); stat=(status or '').strip().lower()
 limit=max(1,min(100,int(limit or 20))); offset=max(0,int(offset or 0))
 out=[]
 for m in STATE['models']:
  hay=' '.join(str(m.get(k,'')) for k in ('name','description','license','source','format','uploader')).lower()
  if q and q not in hay: continue
  if fmt and fmt not in str(m.get('format','')).lower(): continue
  if lic and lic != str(m.get('license','')).lower(): continue
  if stat and stat != str(m.get('status','')).lower(): continue
  out.append(m)
 return {'models':out[offset:offset+limit],'total':len(out),'limit':limit,'offset':offset}
class Handler(BaseHTTPRequestHandler):
 server_version='Midas'
 sys_version=''
 def log_message(self,fmt,*args): print(f'{self.address_string()} {fmt%args}')
 def common(self):
  self.send_header('X-Frame-Options','DENY'); self.send_header('Referrer-Policy','no-referrer'); self.send_header('Permissions-Policy','geolocation=(), camera=(), microphone=()'); self.send_header('Cross-Origin-Opener-Policy','same-origin')
 def send_json(self,code,obj):
  raw=json.dumps(obj,ensure_ascii=False).encode(); self.send_response(code); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Cache-Control','no-store'); self.send_header('Content-Length',str(len(raw))); self.common(); self.send_header('X-Content-Type-Options','nosniff'); self.end_headers(); self.wfile.write(raw)
 def body(self):
  n=int(self.headers.get('Content-Length','0'))
  if n>1000000: raise ValueError('Request too large')
  return json.loads(self.rfile.read(n) or b'{}')
 def admin_ok(self):
  if not ADMIN_TOKEN: return True
  return hmac.compare_digest(self.headers.get('Authorization',''),f'Bearer {ADMIN_TOKEN}') or hmac.compare_digest(self.headers.get('X-Midas-Token',''),ADMIN_TOKEN)
 def do_GET(self):
  u=urlparse(self.path); p=unquote(u.path)
  if p.startswith('/api/'):
   with LOCK:
    if p=='/api/health': return self.send_json(200,{'ok':True,'mode':'local-only','seeding':False,'at':now()})
    if p=='/api/stats': return self.send_json(200,{'models':len(STATE['models']),'uploads':sum(1 for m in STATE['models'] if m.get('fileId')),'posts':len(STATE['posts']),'totalBytes':sum(m.get('bytes',0) for m in STATE['models']),'seeders':sum(m.get('seeders',0) for m in STATE['models']),'leechers':sum(m.get('leechers',0) for m in STATE['models']),'settings':STATE['settings']})
    mf=re.fullmatch(r'/api/model/([a-f0-9]{14})',p)
    if mf:
     for m in STATE['models']:
      if m['id']==mf.group(1): return self.send_json(200,{'model':m})
     return self.send_json(404,{'error':'Model not found'})
    if p=='/api/catalog': return self.send_json(200,{'models':STATE['models']})
    qs=parse_qs(u.query)
    if p=='/api/search':
     try: return self.send_json(200,query_models(qs.get('q',[''])[0],qs.get('format',[''])[0],qs.get('license',[''])[0],qs.get('status',[''])[0],qs.get('limit',['20'])[0],qs.get('offset',['0'])[0]))
     except ValueError as e: return self.send_json(400,{'error':str(e)})
    if p=='/api/posts': return self.send_json(200,{'posts':STATE['posts']})
    if p=='/api/swarm':
     import urllib.request
     try:
      with urllib.request.urlopen(SWARM_URL+'/api/swarm',timeout=3) as r: return self.send_json(200,json.loads(r.read()))
     except Exception: return self.send_json(503,{'error':'Swarm service offline','hint':'Run: python3 swarm.py with a libtorrent-enabled interpreter'})
    if p=='/api/registry': return self.send_json(200,{'registry':STATE.get('registry',[])})
    mr=re.fullmatch(r'/api/registry/([A-Z0-9-]+)',p)
    if mr:
     for r in STATE.get('registry',[]):
      if r['tokenId']==mr.group(1): return self.send_json(200,{'record':r})
     return self.send_json(404,{'error':'Token not found'})
    if p=='/api/admin':
     if not self.admin_ok(): return self.send_json(401,{'error':'Admin token required'})
     return self.send_json(200,{'models':len(STATE['models']),'posts':len(STATE['posts']),'settings':STATE['settings'],'events':STATE['events'][:10],'torrentClient':False,'vpnCheck':'not configured'})
    mf=re.fullmatch(r'/api/file/([a-f0-9]{14})',p)
    if mf:
     for model in STATE['models']:
      if model['id']==mf.group(1) and model.get('fileId'):
       f=UPLOADS/model['fileId']/model['fileName']
       if f.is_file():
        name=model['fileName']
        self.send_response(200); self.send_header('Content-Type','application/octet-stream'); self.send_header('Content-Disposition',f"attachment; filename=\"{name}\""); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Cache-Control','private, max-age=0, must-revalidate'); self.send_header('Content-Length',str(f.stat().st_size)); self.common(); self.end_headers()
        with f.open('rb') as src: shutil.copyfileobj(src, self.wfile, 1024*1024)
        return
     return self.send_json(404,{'error':'File not found'})
    mt=re.fullmatch(r'/api/torrent/([a-f0-9]{40})',p)
    if mt:
     f=TORRENTS/(mt.group(1)+'.torrent')
     if f.exists():
      b=f.read_bytes(); self.send_response(200); self.send_header('Content-Type','application/x-bittorrent'); self.send_header('Content-Disposition',f'attachment; filename="{f.name}"'); self.send_header('Content-Length',str(len(b))); self.common(); self.end_headers(); return self.wfile.write(b)
    return self.send_json(404,{'error':'Not found'})
  rel='index.html' if p=='/' else p.lstrip('/')
  target=(STATIC/rel).resolve()
  if STATIC.resolve() not in target.parents and target!=STATIC.resolve(): return self.send_error(403)
  if target.is_dir(): target=target/'index.html'
  if not target.is_file():
   nf=STATIC/'404.html'
   if nf.is_file():
    raw=nf.read_bytes(); self.send_response(404); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(raw))); self.send_header('X-Content-Type-Options','nosniff'); self.end_headers(); return self.wfile.write(raw)
   return self.send_error(404)
  raw=target.read_bytes(); ctype='text/html; charset=utf-8' if target.suffix=='.html' else 'text/css; charset=utf-8' if target.suffix=='.css' else 'application/javascript; charset=utf-8' if target.suffix=='.js' else 'application/octet-stream'
  self.send_response(200); self.send_header('Content-Type',ctype); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; img-src 'self' data:"); self.send_header('Content-Length',str(len(raw))); self.common(); self.end_headers(); self.wfile.write(raw)
 def do_HEAD(self):
  p=urlparse(self.path).path
  if p=='/':
   p='/index.html'
  if p.startswith('/api/'):
   if p in ('/api/health','/api/stats','/api/catalog','/api/posts'):
    self.send_response(200); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length','0'); self.common(); self.end_headers(); return
   return self.send_json(404,{'error':'Not found'})
  target=(STATIC/p.lstrip('/')).resolve()
  if STATIC.resolve() not in target.parents and target!=STATIC.resolve(): return self.send_error(403)
  if target.is_dir(): target=target/'index.html'
  if not target.is_file():
   nf=STATIC/'404.html'
   if nf.is_file(): self.send_response(404); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(nf.stat().st_size)); self.end_headers(); return
   return self.send_error(404)
  self.send_response(200); self.send_header('Content-Type','text/html' if target.suffix=='.html' else 'application/octet-stream'); self.send_header('Content-Length',str(target.stat().st_size)); self.common(); self.end_headers()
 def do_POST(self):
  p=urlparse(self.path).path
  if p=='/api/upload':
   n=int(self.headers.get('Content-Length','0') or 0)
   if n<=0: return self.send_json(400,{'error':'Empty body'})
   if n>MAX_UPLOAD: return self.send_json(413,{'error':f'File exceeds the {MAX_UPLOAD/1024**3:.0f} GB limit'})
   if n > shutil.disk_usage(UPLOADS).free: return self.send_json(507,{'error':'Not enough disk space to accept this upload'})
   if not quota_ok(self.client_address[0]):
    self.send_response(429); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Retry-After','60'); self.send_header('Content-Length','0'); self.common(); self.end_headers(); return
   remaining=[n]; reader=ChunkReader(self.rfile, remaining)
   try: model=upload_model(reader,self.headers.get('X-Filename',''),self.headers.get('X-License',''),self.headers.get('X-Source',''),self.headers.get('X-Description',''),self.headers.get('X-Uploader',''))
   except Refused as e: return self.send_json(e.code,{'error':str(e)})
   except ValueError as e: return self.send_json(400,{'error':str(e)})
   code=200 if model.get('duplicateOf') else 201
   return self.send_json(code,{'model':model,'duplicate':bool(model.get('duplicateOf'))})
  if p.startswith('/api/swarm/') or p=='/api/swarm':
   import urllib.request
   try:
    n=int(self.headers.get('Content-Length','0') or 0); raw=self.rfile.read(n) if n else b'{}'
    req=urllib.request.Request(SWARM_URL+p,data=raw,headers={'Content-Type':'application/json'},method=self.command)
    with urllib.request.urlopen(req,timeout=10) as r: return self.send_json(r.status,json.loads(r.read()))
   except urllib.error.HTTPError as e:
    try: return self.send_json(e.code,json.loads(e.read()))
    except Exception: return self.send_json(e.code,{'error':'Swarm error'})
   except Exception: return self.send_json(503,{'error':'Swarm service offline'})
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
   if p=='/api/registry':
    owner=safe_text(b.get('ownerAddress'),42); modelId=safe_text(b.get('modelId'),80); name=safe_text(b.get('tokenName') or 'Midas Token',80)
    if not re.fullmatch(r'0x[0-9a-fA-F]{40}',owner): return self.send_json(400,{'error':'A 0x-prefixed 40-character EVM address is required'})
    model=next((m for m in STATE['models'] if m['id']==modelId),None)
    if not model: return self.send_json(400,{'error':'Model not found'})
    reg=STATE.setdefault('registry',[])
    tokenId='MIDAS-'+f"{len(reg)+1:04d}"
    rec={'tokenId':tokenId,'modelId':modelId,'ownerAddress':owner,'tokenName':name,'sha256':model.get('sha256') or None,'infohash':model.get('infohash') or None,'status':'off-chain registry entry — not a blockchain transaction','created':now()}
    reg.append(rec); persist(); return self.send_json(201,{'record':rec})
   if p=='/api/admin/settings':
    if not self.admin_ok(): return self.send_json(401,{'error':'Admin token required'})
    s=STATE['settings']; s.update({'seedingOptIn':bool(b.get('seedingOptIn')),'maxSeedGB':max(0,min(100000,int(b.get('maxSeedGB') or 0))),'seedDays':max(0,min(3650,int(b.get('seedDays') or 0)))}); persist(); return self.send_json(200,{'settings':s,'seedingStarted':False})
  return self.send_json(404,{'error':'Not found'})
if __name__=='__main__':
 host=os.environ.get('MIDAS_HOST','127.0.0.1'); port=int(os.environ.get('MIDAS_PORT','8787'))
 class Server(ThreadingHTTPServer): daemon_threads=True; allow_reuse_address=True
 server=Server((host,port),Handler); print(f'Project Midas Python server listening on http://{host}:{port}')
 try: server.serve_forever()
 except KeyboardInterrupt: pass
