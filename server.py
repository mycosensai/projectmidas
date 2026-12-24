#!/usr/bin/env python3
"""Project Midas local-first catalog API and static server.

Torrent metadata modes (env MIDAS_TORRENT_MODE, per-request override accepted):
  v1      BEP 3 metainfo, SHA-1 pieces (legacy default, byte-compatible)
  v2      BEP 52 metainfo, SHA-256 merkle trees (64-hex infohash)
  hybrid  v1 + v2 in one metainfo (BEP 47 pad files, both infohashes)
If v2/hybrid generation fails, the builder falls back to v1 and the model
record notes it (torrentFallback). Metainfo is metadata only: it proves piece
integrity, not model provenance, safety, or availability.
"""
from __future__ import annotations
import hashlib, hmac, json, os, re, secrets, shutil, struct, threading, time, urllib.error, urllib.request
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
HOST=os.environ.get('MIDAS_HOST','127.0.0.1').strip()
ADMIN_TOKEN=os.environ.get('MIDAS_ADMIN_TOKEN','').strip()
# Admin endpoints are open only for a local-only listener without a token; a
# non-loopback bind without MIDAS_ADMIN_TOKEN locks them instead of exposing them.
ADMIN_OPEN=not ADMIN_TOKEN and HOST in {'127.0.0.1','localhost','::1','[::1]',''}
SWARM_URL=os.environ.get('MIDAS_SWARM_URL','http://127.0.0.1:8790').rstrip('/')
try: SWARM_TIMEOUT=max(0.5,float(os.environ.get('MIDAS_SWARM_TIMEOUT','2.5')))
except ValueError: SWARM_TIMEOUT=2.5
TORRENT_MODES=('v1','v2','hybrid')
def _torrent_mode_env():
 v=os.environ.get('MIDAS_TORRENT_MODE','v1').strip().lower()
 if v in TORRENT_MODES: return v
 print(f'MIDAS_TORRENT_MODE={v!r} is not one of {TORRENT_MODES}; using v1')
 return 'v1'
TORRENT_MODE=_torrent_mode_env()
BLOCK_LEN=16384; PIECE_LEN=262144; ZERO_HASH=bytes(32); MAX_FILES=50000; SWARM_BODY_LIMIT=262144
class Refused(ValueError):
 def __init__(self,msg,code=415): super().__init__(msg); self.code=code
DB=DATA/'midas.json'; LOCK=threading.RLock(); UPLOAD_LOCK=threading.Lock()
SEED={'settings':{'seedingOptIn':False,'maxSeedGB':0,'seedDays':0},'models':[
 {'id':'midas-demo-7b','name':'Midas Demo 7B','family':'Dense transformer','params':'7B','format':'GGUF','license':'Apache-2.0','source':'Example entry · not verified','status':'Demo · no weights','size':'4.1 GB','seeders':0,'leechers':0,'infohash':'','description':'Sample entry only. No weights or download link.'},
 {'id':'midas-vision-base','name':'Open Vision Base','family':'Vision language','params':'3B','format':'safetensors','license':'Review required','source':'Example entry · no upstream verified','status':'Review required','size':'2.7 GB','seeders':0,'leechers':0,'infohash':'','description':'Placeholder. Confirm the upstream source and license before listing.'},
 {'id':'midas-embed-small','name':'Community Embed Small','family':'Embedding','params':'0.5B','format':'safetensors','license':'MIT','source':'Example entry · not verified','status':'Demo · no weights','size':'0.9 GB','seeders':0,'leechers':0,'infohash':'','description':'Example record only; not a verified model distribution.'}], 'registry':[], 'posts':[{'id':'welcome','modelId':'midas-demo-7b','handle':'anonymous','text':'Welcome to the local prototype. Share provenance and redistribution terms.','created':'2026-01-01T00:00:00Z'}], 'events':[]}
def persist():
 tmp=DB.with_suffix(f'.json.{os.getpid()}.{threading.get_ident()}.tmp'); tmp.write_text(json.dumps(STATE,indent=2),encoding='utf-8')
 if DB.exists():
  try: shutil.copy2(DB, DB.with_suffix('.json.bak'))
  except OSError: pass
 os.replace(tmp, DB)
def load_state():
 """Load state, recovering from a corrupt store instead of crashing at import."""
 if not DB.exists(): DB.write_text(json.dumps(SEED,indent=2),encoding='utf-8'); return json.loads(json.dumps(SEED))
 try: state=json.loads(DB.read_text(encoding='utf-8'))
 except Exception:
  bak=DB.with_suffix('.json.bak')
  state=None
  if bak.exists():
   try: state=json.loads(bak.read_text(encoding='utf-8'))
   except Exception: state=None
  if state is None:
   try: shutil.copy2(DB, DB.with_suffix('.json.corrupt'))
   except OSError: pass
   print('data/midas.json is unreadable; preserved as .json.corrupt and reloaded from defaults/backup')
   state=json.loads(json.dumps(SEED))
 if not isinstance(state,dict): state=json.loads(json.dumps(SEED))
 for key,default in (('models',[]),('posts',[]),('events',[]),('registry',[]),('settings',dict(SEED['settings']))):
  if not isinstance(state.get(key),type(default)): state[key]=default
 return state
STATE=load_state()
def now(): return datetime.now(timezone.utc).isoformat()
def safe_text(v,n=200):
 s=str(v or '')
 if any(0xD800<=ord(ch)<=0xDFFF for ch in s): s=''.join(ch for ch in s if not 0xD800<=ord(ch)<=0xDFFF)
 s=re.sub(r'[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]','',s)
 return s.strip()[:n]
def as_bool(v): return v in (True,1,'1','true','True','yes','on')
def content_length(headers, limit=None):
 raw=headers.get('Content-Length')
 if raw is None: raise ValueError('Content-Length required')
 try: n=int(str(raw).strip())
 except ValueError: raise ValueError('Invalid Content-Length')
 if n < 0: raise ValueError('Invalid Content-Length')
 if limit is not None and n > limit: raise ValueError('Request too large')
 return n
def bencode(x):
 if isinstance(x,bool): raise TypeError('bencode does not support bool')
 if isinstance(x,int): return f'i{x}e'.encode()
 if isinstance(x,str): x=x.encode('utf-8')
 if isinstance(x,bytes): return str(len(x)).encode()+b':'+x
 if isinstance(x,(list,tuple)): return b'l'+b''.join(bencode(i) for i in x)+b'e'
 if isinstance(x,dict):
  items=sorted((k.encode('utf-8') if isinstance(k,str) else k, v) for k,v in x.items())
  return b'd'+b''.join(bencode(k)+bencode(v) for k,v in items)+b'e'
 raise TypeError(type(x))
def _merkle_root(leaves):
 while len(leaves)>1: leaves=[hashlib.sha256(leaves[i]+leaves[i+1]).digest() for i in range(0,len(leaves),2)]
 return leaves[0]
def _next_pow2(n):
 p=1
 while p<n: p<<=1
 return p
def _collect_files(folder:Path):
 out=[]
 for p in folder.rglob('*'):
  if p.is_symlink() or not p.is_file(): continue
  rel=p.relative_to(folder)
  if any(part.startswith('.') for part in rel.parts): continue
  out.append((p, rel.as_posix()))
 out.sort(key=lambda t: t[1].encode('utf-8'))
 if not out: raise ValueError('No files found under folder')
 if len(out)>MAX_FILES: raise ValueError('Folder contains too many files')
 return out
def _scan_file(path:Path, piece_len:int, v1_pad:bool):
 """Hash one file: v1 SHA-1 pieces (optionally zero-padded to the piece
 boundary) plus the BEP 52 merkle layer (16 KiB leaves, zero leaves beyond EOF)."""
 length=0; v1=[]; v2=[]; pad=0; blocks_per_piece=max(1,piece_len//BLOCK_LEN); first=True
 with path.open('rb') as f:
  while True:
   h1=hashlib.sha1(); leaves=[]; got=0
   while got<piece_len:
    chunk=f.read(min(BLOCK_LEN, piece_len-got))
    if not chunk: break
    got+=len(chunk); length+=len(chunk)
    if v1_pad: h1.update(chunk)
    leaves.append(hashlib.sha256(chunk).digest())
   if not leaves: break
   short=got<piece_len
   need=(_next_pow2(len(leaves)) if first else blocks_per_piece) if short else len(leaves)
   leaves.extend([ZERO_HASH]*(need-len(leaves)))
   v2.append(_merkle_root(leaves))
   if v1_pad:
    if short: h1.update(bytes(piece_len-got)); pad=piece_len-got
    v1.append(h1.digest())
   first=False
 root=None
 if length:
  pad_piece=_merkle_root([ZERO_HASH]*blocks_per_piece)
  root=_merkle_root(v2+[pad_piece]*(_next_pow2(len(v2))-len(v2)))
 return {'length':length,'v1':v1,'v2':v2,'root':root,'pad':pad}
def _tree_insert(tree:dict, rel:str, entry:dict):
 parts=rel.split('/'); node=tree
 for part in parts[:-1]:
  nxt=node.get(part)
  if not isinstance(nxt,dict): nxt={}; node[part]=nxt
  node=nxt
 node[parts[-1]]={'':entry}
def _build_v1(folder:Path, name:str):
 files=_collect_files(folder); hashes=[]; pending=bytearray(); total=0; entries=[]
 for p,rel in files:
  size=0
  with p.open('rb') as f:
   while True:
    chunk=f.read(1024*1024)
    if not chunk: break
    size+=len(chunk); total+=len(chunk); pending.extend(chunk)
    while len(pending)>=PIECE_LEN:
     hashes.append(hashlib.sha1(pending[:PIECE_LEN]).digest()); del pending[:PIECE_LEN]
  entries.append({'length':size,'path':rel.split('/')})
 if pending: hashes.append(hashlib.sha1(pending).digest())
 info={'name':name,'piece length':PIECE_LEN,'pieces':b''.join(hashes),'files':entries}
 raw=bencode({'info':info,'comment':'Project Midas local metadata; check license and source','created by':'Project Midas'})
 return {'raw':raw,'mode':'v1','metaVersion':1,'infoHash':hashlib.sha1(bencode(info)).hexdigest(),'infoHashV1':hashlib.sha1(bencode(info)).hexdigest(),'infoHashV2':None,'bytes':total,'fileCount':len(entries),'pieceCount':len(hashes),'merkleRoots':[]}
def _build_v2(folder:Path, name:str, hybrid:bool):
 files=_collect_files(folder); tree={}; layers={}; roots=[]; v1_pieces=[]; v1_files=[]; total=0; npieces=0
 for p,rel in files:
  r=_scan_file(p, PIECE_LEN, hybrid)
  total+=r['length']; npieces+=len(r['v2'])
  entry={'length':r['length']}
  if r['length']:
   entry['pieces root']=r['root']; roots.append({'path':rel,'root':r['root'].hex(),'length':r['length']})
   if r['length']>PIECE_LEN: layers[r['root']]=b''.join(r['v2'])
  _tree_insert(tree, rel, entry)
  if hybrid:
   v1_pieces.extend(r['v1'])
   v1_files.append({'length':r['length'],'path':rel.split('/')})
   if r['pad']: v1_files.append({'length':r['pad'],'path':['.pad',str(r['pad'])],'attr':'p'})
 info={'name':name,'piece length':PIECE_LEN,'file tree':tree,'meta version':2}
 if hybrid: info['pieces']=b''.join(v1_pieces); info['files']=v1_files
 meta={'info':info,'comment':'Project Midas local metadata; check license and source','created by':'Project Midas'}
 if layers: meta['piece layers']=layers
 raw=bencode(meta); v1=hashlib.sha1(bencode(info)).hexdigest(); v2=hashlib.sha256(bencode(info)).hexdigest()
 return {'raw':raw,'mode':'hybrid' if hybrid else 'v2','metaVersion':2,'infoHash':v2,'infoHashV1':v1 if hybrid else None,'infoHashV2':v2,'bytes':total,'fileCount':len(files),'pieceCount':npieces,'merkleRoots':roots}
def build_torrent(folder:Path, mode:str|None=None, name:str|None=None):
 mode=(mode or TORRENT_MODE or 'v1').strip().lower()
 if mode not in TORRENT_MODES: raise ValueError(f'Unknown torrent mode {mode!r}; expected one of '+', '.join(TORRENT_MODES))
 folder=Path(folder); label=(name or folder.name).strip() or folder.name
 return _build_v1(folder,label) if mode=='v1' else _build_v2(folder,label,mode=='hybrid')
def make_torrent(folder:Path, mode:str|None=None, name:str|None=None):
 """Build requested metainfo, falling back to v1 (with a recorded note) on failure."""
 mode=(mode or TORRENT_MODE or 'v1').strip().lower()
 try: return build_torrent(folder,mode,name), None
 except Exception as exc:
  if mode=='v1': raise
  rec=build_torrent(folder,'v1',name); rec['fallbackFrom']=mode
  return rec, f'{mode} torrent generation failed ({exc}); wrote v1 metadata instead'
def store_torrent(rec, v1_alias=False):
 primary=rec['infoHash']; (TORRENTS/(primary+'.torrent')).write_bytes(rec['raw'])
 v1=rec.get('infoHashV1')
 if v1 and v1!=primary and (v1_alias or rec['mode']=='hybrid'): (TORRENTS/(v1+'.torrent')).write_bytes(rec['raw'])
 return primary
def torrent_fields(rec):
 f={'infohash':rec['infoHash'],'metaVersion':rec['metaVersion'],'torrentMode':rec['mode'],'fileCount':rec['fileCount'],'pieces':rec['pieceCount']}
 if rec.get('infoHashV1'): f['infohashV1']=rec['infoHashV1']
 if rec.get('infoHashV2'): f['infohashV2']=rec['infoHashV2']
 roots=rec.get('merkleRoots') or []
 if roots:
  f['merkleRoots']=roots[:200]; f['merkleRootsTruncated']=len(roots)>200
 if rec.get('fallbackFrom'): f['torrentFallback']=rec['fallbackFrom']
 return f
def human_size(n):
 for unit in ('B','KB','MB','GB','TB'):
  if n < 1024 or unit == 'TB': return f'{n:.1f} {unit}' if unit != 'B' else f'{n} B'
  n /= 1024
def safe_upload_name(raw):
 name=Path(str(raw or '').replace('\\','/')).name.strip()
 if '\x00' in name: raise ValueError('Invalid filename')
 stem,dot,ext=name.rpartition('.')[0],name.rpartition('.')[1],name.rpartition('.')[2]
 if not dot: stem,ext=name,''
 if not stem.strip('.'): raise ValueError('Invalid filename')
 name=(stem[:160-len(ext)-1]+'.'+ext if ext else stem[:160])
 name=re.sub(r'[^A-Za-z0-9._-]', '_', name)[:160]
 if not name or name in ('.','..') or name.startswith('.'): raise ValueError('Invalid filename')
 ext=Path(name).suffix.lower()
 if ext in {'.pt','.pth','.ckpt','.bin'}: raise Refused('Pickle-based checkpoints are refused for safety. Convert to safetensors/GGUF/ONNX first.')
 if ext not in ALLOWED_EXT: raise Refused(f'File type {ext or "(none)"} is not accepted. Allowed: '+', '.join(sorted(ALLOWED_EXT)))
 return name
def sha256_file(path: Path) -> str:
 h=hashlib.sha256()
 with path.open('rb') as f:
  for chunk in iter(lambda: f.read(1024*1024), b''): h.update(chunk)
 return h.hexdigest()
HDF5_MAGIC=b'\x89HDF\r\n\x1a\n'
def validate_magic(path: Path, ext: str):
 if ext == '.gguf':
  with path.open('rb') as f: magic=f.read(4)
  if magic != b'GGUF': raise ValueError('File is not a valid GGUF (missing GGUF magic). Convert or re-export the model.')
 elif ext == '.safetensors':
  with path.open('rb') as f:
   head=f.read(8)
  if len(head) != 8: raise ValueError('Safetensors file is truncated.')
  (n,) = struct.unpack('<Q', head)
  if n == 0 or n > 64*1024*1024: raise ValueError('Safetensors header size is invalid.')
  with path.open('rb') as f:
   f.seek(8); header=f.read(n)
  try: obj=json.loads(header)
  except Exception: raise ValueError('Safetensors header is not valid JSON.')
  if not isinstance(obj, dict) or not obj: raise ValueError('Safetensors header is empty.')
 elif ext in ('.h5','.hdf5'):
  with path.open('rb') as f: magic=f.read(8)
  if magic != HDF5_MAGIC: raise ValueError('File is not a valid HDF5 container (missing HDF5 signature).')
 elif ext == '.keras':
  with path.open('rb') as f: magic=f.read(4)
  if magic != b'PK\x03\x04': raise ValueError('A .keras archive must be a zip container (Keras 3 format).')
 elif ext == '.tflite':
  with path.open('rb') as f:
   f.seek(4); magic=f.read(4)
  if magic != b'TFL3': raise ValueError('File is not a valid TFLite flatbuffer (missing TFL3 identifier).')
 elif ext == '.npy':
  with path.open('rb') as f: magic=f.read(6)
  if magic != b'\x93NUMPY': raise ValueError('File is not a valid NumPy .npy array.')
 elif ext == '.npz':
  with path.open('rb') as f: magic=f.read(4)
  if magic != b'PK\x03\x04': raise ValueError('File is not a valid NumPy .npz archive.')
 elif ext == '.xml':
  with path.open('rb') as f: head=f.read(512)
  head=head.lstrip(b'\xef\xbb\xbf \t\r\n')
  if not head.startswith(b'<'): raise ValueError('File is not a valid XML model description.')
def upload_model(source, filename: str, license_name: str, source_url: str, description: str, uploader: str, mode: str|None=None) -> dict:
 name=safe_upload_name(filename); ext=Path(name).suffix.lower()
 requested=(mode or TORRENT_MODE or 'v1').strip().lower()
 if requested not in TORRENT_MODES: raise ValueError(f'Unknown torrent mode {requested!r}; expected one of {", ".join(TORRENT_MODES)}')
 upload_id=secrets.token_hex(8); folder=UPLOADS/upload_id
 folder.mkdir(parents=True, exist_ok=False)
 dest=folder/name; tmp=folder/'.part'
 try:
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
   tmp.unlink(missing_ok=True); raise
  digest=h.hexdigest()
  with UPLOAD_LOCK:
   with LOCK:
    for existing in STATE['models']:
     if existing.get('sha256') == digest and existing.get('fileId'):
      shutil.rmtree(folder, ignore_errors=True)
      dup=dict(existing); dup['duplicateOf']='Previous upload with identical SHA-256'
      return dup
    rec, note=make_torrent(folder, requested, Path(name).stem[:90] or folder.name)
    ih=store_torrent(rec)
    model={
     'id': secrets.token_hex(7), 'name': Path(name).stem[:90] or 'Untitled model',
     'family':'Community upload', 'params':'—', 'format':ALLOWED_EXT[ext][0],
     'license': safe_text(license_name or 'Unspecified', 200),
     'source': safe_text(source_url or 'Direct upload', 300),
     'status':'Uploaded · unreviewed',
     'size': human_size(total), 'seeders': 0, 'leechers': 0,
     'infohash': ih, 'description': safe_text(description or 'Uploaded model weights.', 500),
     'fileId': upload_id, 'fileName': name, 'bytes': total, 'sha256': digest,
     'uploadedAt': now(), 'uploader': safe_text(uploader or 'anonymous', 40) or 'anonymous',
     'torrentFile': '/api/torrent/'+ih,
    }
    model.update(torrent_fields(rec))
    if note: model['torrentNote']=note
    STATE['models'].insert(0, model)
    STATE['events'].insert(0, {'kind':'upload-received','id':model['id'],'infohash':ih,'at':now()})
    persist()
  return model
 except Exception:
  shutil.rmtree(folder, ignore_errors=True)
  raise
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
  n=content_length(self.headers, 1000000)
  data=self.rfile.read(n)
  if len(data)!=n: raise ValueError('Truncated request body')
  try: return json.loads(data or b'{}')
  except ValueError: raise ValueError('Invalid JSON body')
 def admin_ok(self):
  if ADMIN_TOKEN:
   return hmac.compare_digest(self.headers.get('Authorization',''),f'Bearer {ADMIN_TOKEN}') or hmac.compare_digest(self.headers.get('X-Midas-Token',''),ADMIN_TOKEN)
  return ADMIN_OPEN
 def admin_denied(self):
  if ADMIN_TOKEN: return self.send_json(401,{'error':'Admin token required'})
  return self.send_json(403,{'error':'Admin endpoints are disabled: set MIDAS_ADMIN_TOKEN before listening on a non-loopback host','host':HOST})
 def swarm_get(self):
  try:
   with urllib.request.urlopen(SWARM_URL+'/api/swarm',timeout=SWARM_TIMEOUT) as r: raw=r.read()
  except urllib.error.HTTPError as e:
   try: payload=json.loads(e.read() or b'{}')
   except Exception: payload={'error':f'Swarm service returned HTTP {e.code}'}
   if not isinstance(payload,dict): payload={'error':f'Swarm service returned HTTP {e.code}'}
   payload.setdefault('swarmUrl',SWARM_URL)
   return self.send_json(e.code,payload)
  except Exception as e:
   return self.send_json(503,{'error':'Swarm service offline','swarmUrl':SWARM_URL,'reason':f'{type(e).__name__}: {e}'[:200],'hint':'Start it with: python swarm.py using the libtorrent-enabled interpreter; /api/swarm stays 503 until it answers'})
  try: return self.send_json(200,json.loads(raw or b'{}'))
  except ValueError: return self.send_json(502,{'error':'Swarm service returned invalid JSON','swarmUrl':SWARM_URL})
 def serve_model_file(self, mid):
  with LOCK:
   model=next((m for m in STATE['models'] if m.get('id')==mid and m.get('fileId')),None)
   name=model.get('fileName') if model else None
  if not model: return self.send_json(404,{'error':'File not found'})
  f=(UPLOADS/str(model['fileId'])/str(name))
  try:
   if f.resolve().parent != (UPLOADS/str(model['fileId'])).resolve() or not f.is_file(): raise OSError
   size=f.stat().st_size
  except OSError: return self.send_json(404,{'error':'File not found'})
  self.send_response(200); self.send_header('Content-Type','application/octet-stream'); self.send_header('Content-Disposition',f'attachment; filename="{name}"'); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Cache-Control','private, max-age=0, must-revalidate'); self.send_header('Content-Length',str(size)); self.common(); self.end_headers()
  try:
   with f.open('rb') as src: shutil.copyfileobj(src, self.wfile, 1024*1024)
  except (BrokenPipeError, ConnectionResetError, OSError): pass
 def serve_torrent(self, ih):
  f=TORRENTS/(ih+'.torrent')
  try: raw=f.read_bytes()
  except OSError: return self.send_json(404,{'error':'Not found'})
  self.send_response(200); self.send_header('Content-Type','application/x-bittorrent'); self.send_header('Content-Disposition',f'attachment; filename="{f.name}"'); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Content-Length',str(len(raw))); self.common(); self.end_headers(); self.wfile.write(raw)
 def resolve_static(self, rel):
  if not rel or '\x00' in rel: return None
  try: target=(STATIC/rel).resolve(); base=STATIC.resolve()
  except (OSError, ValueError, RuntimeError): return None
  if base not in target.parents and target!=base: return None
  if target.is_dir(): target=target/'index.html'
  return target if target.is_file() else None
 def do_GET(self):
  u=urlparse(self.path); p=unquote(u.path)
  if '\x00' in p: return self.send_error(400)
  if p.startswith('/api/'):
   if p=='/api/health': return self.send_json(200,{'ok':True,'mode':'local-only','seeding':False,'torrentModes':list(TORRENT_MODES),'defaultTorrentMode':TORRENT_MODE,'at':now()})
   if p=='/api/swarm': return self.swarm_get()
   mf=re.fullmatch(r'/api/file/([a-f0-9]{14})',p)
   if mf: return self.serve_model_file(mf.group(1))
   mt=re.fullmatch(r'/api/torrent/([a-f0-9]{40}|[a-f0-9]{64})',p)
   if mt: return self.serve_torrent(mt.group(1))
   with LOCK:
    if p=='/api/stats': return self.send_json(200,{'models':len(STATE['models']),'uploads':sum(1 for m in STATE['models'] if m.get('fileId')),'posts':len(STATE['posts']),'totalBytes':sum(m.get('bytes',0) for m in STATE['models']),'seeders':sum(m.get('seeders',0) for m in STATE['models']),'leechers':sum(m.get('leechers',0) for m in STATE['models']),'settings':STATE['settings']})
    mq=re.fullmatch(r'/api/model/([a-f0-9]{14})',p)
    if mq:
     for m in STATE['models']:
      if m['id']==mq.group(1): return self.send_json(200,{'model':m})
     return self.send_json(404,{'error':'Model not found'})
    if p=='/api/catalog': return self.send_json(200,{'models':STATE['models']})
    qs=parse_qs(u.query)
    if p=='/api/search':
     try: return self.send_json(200,query_models(qs.get('q',[''])[0],qs.get('format',[''])[0],qs.get('license',[''])[0],qs.get('status',[''])[0],qs.get('limit',['20'])[0],qs.get('offset',['0'])[0]))
     except ValueError as e: return self.send_json(400,{'error':str(e)})
    if p=='/api/posts': return self.send_json(200,{'posts':STATE['posts']})
    if p=='/api/registry': return self.send_json(200,{'registry':STATE.get('registry',[])})
    mr=re.fullmatch(r'/api/registry/([A-Z0-9-]+)',p)
    if mr:
     for r in STATE.get('registry',[]):
      if r['tokenId']==mr.group(1): return self.send_json(200,{'record':r})
     return self.send_json(404,{'error':'Token not found'})
    if p=='/api/admin':
     if not self.admin_ok(): return self.admin_denied()
     return self.send_json(200,{'models':len(STATE['models']),'posts':len(STATE['posts']),'settings':STATE['settings'],'events':STATE['events'][:10],'torrentClient':False,'vpnCheck':'not configured','torrentModes':list(TORRENT_MODES),'defaultTorrentMode':TORRENT_MODE})
   return self.send_json(404,{'error':'Not found'})
  rel='index.html' if p=='/' else p.lstrip('/')
  target=self.resolve_static(rel)
  if target is None:
   nf=STATIC/'404.html'
   if nf.is_file():
    raw=nf.read_bytes(); self.send_response(404); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(len(raw))); self.send_header('X-Content-Type-Options','nosniff'); self.end_headers(); return self.wfile.write(raw)
   return self.send_error(404)
  raw=target.read_bytes(); ctype='text/html; charset=utf-8' if target.suffix=='.html' else 'text/css; charset=utf-8' if target.suffix=='.css' else 'application/javascript; charset=utf-8' if target.suffix=='.js' else 'application/octet-stream'
  self.send_response(200); self.send_header('Content-Type',ctype); self.send_header('X-Content-Type-Options','nosniff'); self.send_header('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; img-src 'self' data:"); self.send_header('Content-Length',str(len(raw))); self.common(); self.end_headers(); self.wfile.write(raw)
 def do_HEAD(self):
  p=urlparse(self.path).path
  if p=='/': p='/index.html'
  if p.startswith('/api/'):
   if p in ('/api/health','/api/stats','/api/catalog','/api/posts'):
    self.send_response(200); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length','0'); self.common(); self.end_headers(); return
   return self.send_json(404,{'error':'Not found'})
  target=self.resolve_static(p.lstrip('/'))
  if target is None:
   nf=STATIC/'404.html'
   if nf.is_file(): self.send_response(404); self.send_header('Content-Type','text/html; charset=utf-8'); self.send_header('Content-Length',str(nf.stat().st_size)); self.end_headers(); return
   return self.send_error(404)
  self.send_response(200); self.send_header('Content-Type','text/html' if target.suffix=='.html' else 'application/octet-stream'); self.send_header('Content-Length',str(target.stat().st_size)); self.common(); self.end_headers()
 def do_DELETE(self):
  p=urlparse(self.path).path
  if p.startswith('/api/swarm/') or p=='/api/swarm':
   import urllib.request
   try:
    req=urllib.request.Request(SWARM_URL+p,data=None,headers={},method='DELETE')
    with urllib.request.urlopen(req,timeout=10) as r: return self.send_json(r.status,json.loads(r.read()))
   except urllib.error.HTTPError as e:
    try: return self.send_json(e.code,json.loads(e.read()))
    except Exception: return self.send_json(e.code,{'error':'Swarm error'})
   except Exception: return self.send_json(503,{'error':'Swarm service offline','hint':'Run swarm.py with a libtorrent-enabled interpreter'})
  return self.send_json(404,{'error':'Not found'})
 def do_POST(self):
  p=urlparse(self.path).path
  if p=='/api/upload':
   try: n=content_length(self.headers)
   except ValueError as e: return self.send_json(400,{'error':str(e)})
   if n<=0: return self.send_json(400,{'error':'Empty body'})
   if n>MAX_UPLOAD: return self.send_json(413,{'error':f'File exceeds the {MAX_UPLOAD/1024**3:.0f} GB limit'})
   if n > shutil.disk_usage(UPLOADS).free: return self.send_json(507,{'error':'Not enough disk space to accept this upload'})
   if not quota_ok(self.client_address[0]):
    self.send_response(429); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Retry-After','60'); self.send_header('Content-Length','0'); self.common(); self.end_headers(); return
   remaining=[n]; reader=ChunkReader(self.rfile, remaining)
   try: model=upload_model(reader,self.headers.get('X-Filename',''),self.headers.get('X-License',''),self.headers.get('X-Source',''),self.headers.get('X-Description',''),self.headers.get('X-Uploader',''),self.headers.get('X-Torrent-Mode',''))
   except Refused as e: return self.send_json(e.code,{'error':str(e)})
   except ValueError as e: return self.send_json(400,{'error':str(e)})
   code=200 if model.get('duplicateOf') else 201
   return self.send_json(code,{'model':model,'duplicate':bool(model.get('duplicateOf'))})
  if p.startswith('/api/swarm/') or p=='/api/swarm':
   try: n=content_length(self.headers, SWARM_BODY_LIMIT); raw=self.rfile.read(n) if n else b'{}'
   except ValueError as e: return self.send_json(400,{'error':str(e)})
   try:
    req=urllib.request.Request(SWARM_URL+p,data=raw,headers={'Content-Type':'application/json'},method=self.command)
    with urllib.request.urlopen(req,timeout=10) as r: return self.send_json(r.status,json.loads(r.read() or b'{}'))
   except urllib.error.HTTPError as e:
    try: payload=json.loads(e.read() or b'{}')
    except Exception: payload={'error':'Swarm error'}
    if not isinstance(payload,dict): payload={'error':'Swarm error'}
    payload.setdefault('swarmUrl',SWARM_URL)
    return self.send_json(e.code,payload)
   except Exception as e:
    return self.send_json(503,{'error':'Swarm service offline','swarmUrl':SWARM_URL,'reason':f'{type(e).__name__}: {e}'[:200],'hint':'Start it with: python swarm.py using the libtorrent-enabled interpreter; /api/swarm stays 503 until it answers'})
  try: b=self.body()
  except Exception as e: return self.send_json(400,{'error':str(e)})
  if not isinstance(b,dict): return self.send_json(400,{'error':'JSON object required'})
  with LOCK:
   if p=='/api/posts':
    text=safe_text(b.get('text'),1000)
    if not text: return self.send_json(400,{'error':'Text required'})
    post={'id':secrets.token_hex(7),'modelId':safe_text(b.get('modelId'),80),'handle':safe_text(b.get('handle') or 'anonymous',40),'text':text,'created':now()}; STATE['posts'].insert(0,post); persist(); return self.send_json(201,{'post':post})
   if p=='/api/models/register':
    if not all(b.get(k) for k in ('name','folder','license','source')): return self.send_json(400,{'error':'Name, folder, license and source required'})
    requested=(safe_text(b.get('torrent') or b.get('torrentMode') or '',12) or TORRENT_MODE).lower()
    if requested not in TORRENT_MODES: return self.send_json(400,{'error':'torrent must be one of '+', '.join(TORRENT_MODES)})
    folder=Path(str(b['folder'])).expanduser().resolve()
    if MODELS.resolve() not in folder.parents: return self.send_json(403,{'error':'Folder must be inside data/models'})
    if not folder.is_dir(): return self.send_json(400,{'error':'Folder does not exist'})
    try: rec,note=make_torrent(folder, requested, safe_text(b['name'],90))
    except Exception as e: return self.send_json(400,{'error':str(e)})
    ih=store_torrent(rec)
    model={'id':secrets.token_hex(7),'name':safe_text(b['name'],90),'family':safe_text(b.get('family') or 'Community upload',60),'params':safe_text(b.get('version') or 'unreported',80),'format':safe_text(b.get('format') or 'unknown',40),'license':safe_text(b['license'],200),'source':safe_text(b['source'],300),'status':'Local metadata only · review required','size':f'{rec["bytes"]/1e9:.2f} GB','seeders':0,'leechers':0,'infohash':ih,'description':f'{rec["fileCount"]} files · {rec["pieceCount"]} pieces; no transfer has started.'}
    model.update(torrent_fields(rec))
    if note: model['torrentNote']=note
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
    if not self.admin_ok(): return self.admin_denied()
    s=STATE['settings']; s.update({'seedingOptIn':as_bool(b.get('seedingOptIn')),'maxSeedGB':max(0,min(100000,int(b.get('maxSeedGB') or 0))),'seedDays':max(0,min(3650,int(b.get('seedDays') or 0)))}); persist(); return self.send_json(200,{'settings':s,'seedingStarted':False})
  return self.send_json(404,{'error':'Not found'})
if __name__=='__main__':
 port=int(os.environ.get('MIDAS_PORT','8787'))
 class Server(ThreadingHTTPServer): daemon_threads=True; allow_reuse_address=True
 server=Server((HOST,port),Handler); print(f'Project Midas Python server listening on http://{HOST}:{port} (torrent mode: {TORRENT_MODE})')
 try: server.serve_forever()
 except KeyboardInterrupt: pass
