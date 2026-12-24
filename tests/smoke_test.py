import hashlib, json, os, socket, subprocess, sys, tempfile, time, unittest, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]

# --- minimal bencode codec, used to validate generated metainfo independently ---
def _bencode(obj):
 if isinstance(obj,bool): raise TypeError('bool')
 if isinstance(obj,int): return f'i{obj}e'.encode()
 if isinstance(obj,str): obj=obj.encode('utf-8')
 if isinstance(obj,bytes): return str(len(obj)).encode()+b':'+obj
 if isinstance(obj,list): return b'l'+b''.join(_bencode(i) for i in obj)+b'e'
 if isinstance(obj,dict):
  items=sorted((k if isinstance(k,bytes) else k.encode(), v) for k,v in obj.items())
  return b'd'+b''.join(_bencode(k)+_bencode(v) for k,v in items)+b'e'
 raise TypeError(type(obj))

def _bdecode(raw):
 def dec(i):
  tag=raw[i:i+1]
  if tag==b'i':
   end=raw.index(b'e',i); return int(raw[i+1:end]),end+1
  if tag==b'l':
   i+=1; out=[]
   while raw[i:i+1]!=b'e':
    v,i=dec(i); out.append(v)
   return out,i+1
  if tag==b'd':
   i+=1; out={}
   while raw[i:i+1]!=b'e':
    k,i=dec(i); v,i=dec(i); out[k]=v
   return out,i+1
  colon=raw.index(b':',i); n=int(raw[i:colon]); return raw[colon+1:colon+1+n],colon+1+n
 v,i=dec(0)
 if i!=len(raw): raise ValueError('trailing bytes in bencoded data')
 return v

# --- BEP 52 hashing re-implemented from the spec for cross-checking ---
BLOCK=16384; PIECE=262144; ZERO=b'\0'*32
def _merkle(leaves):
 while len(leaves)>1: leaves=[hashlib.sha256(leaves[i]+leaves[i+1]).digest() for i in range(0,len(leaves),2)]
 return leaves[0]
def _pow2(n):
 p=1
 while p<n: p<<=1
 return p
def _v2_pieces(data):
 "Return (file merkle root, list of per-piece subtree roots) per BEP 52."
 bpp=PIECE//BLOCK; roots=[]; first=True
 for start in range(0,len(data),PIECE):
  chunk=data[start:start+PIECE]
  leaves=[hashlib.sha256(chunk[i:i+BLOCK]).digest() for i in range(0,len(chunk),BLOCK)]
  short=len(chunk)<PIECE
  need=(_pow2(len(leaves)) if first else bpp) if short else len(leaves)
  leaves+= [ZERO]*(need-len(leaves))
  roots.append(_merkle(leaves)); first=False
 pad_piece=_merkle([ZERO]*bpp)
 return _merkle(roots+[pad_piece]*(_pow2(len(roots))-len(roots))), roots
def _v1_pieces(data):
 return [hashlib.sha1(data[i:i+PIECE]).digest() for i in range(0,len(data),PIECE)]
def _v1_pieces_padded(data):
 padded=data+b'\0'*((-len(data))%PIECE)
 return [hashlib.sha1(padded[i:i+PIECE]).digest() for i in range(0,len(padded),PIECE)]

class MidasSmoke(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.procs=[]
  cls.port=cls._free_port()
  cls.tmp=tempfile.TemporaryDirectory(prefix='midas-test-')
  cls.proc=cls._start(cls.port, cls.tmp.name, {'MIDAS_SWARM_URL':'http://127.0.0.1:9','MIDAS_UPLOAD_PER_HOUR':'200'})
  cls.base=f'http://127.0.0.1:{cls.port}'
 @staticmethod
 def _free_port():
  with socket.socket() as s: s.bind(('127.0.0.1',0)); return s.getsockname()[1]
 @classmethod
 def _start(cls, port, data_dir, extra=None):
  env=os.environ.copy(); env['MIDAS_PORT']=str(port); env['MIDAS_DATA_DIR']=data_dir; env.update(extra or {})
  proc=subprocess.Popen([sys.executable,str(ROOT/'server.py')],cwd=ROOT,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
  base=f'http://127.0.0.1:{port}'
  for _ in range(80):
   try:
    with urllib.request.urlopen(base+'/api/health',timeout=.4): break
   except Exception: time.sleep(.15)
  else:
   err=proc.stderr.read().decode('utf-8','replace') if proc.stderr else ''
   raise RuntimeError('Midas server did not start: ' + err[-800:])
  cls.procs.append(proc)
  return proc
 @classmethod
 def tearDownClass(cls):
  for proc in cls.procs:
   proc.terminate()
   try: proc.wait(timeout=5)
   except subprocess.TimeoutExpired: proc.kill()
  cls.tmp.cleanup()
 def get(self,path,timeout=5):
  try:
   with urllib.request.urlopen(self.base+path,timeout=timeout) as r: return r.status,r.headers,r.read()
  except urllib.error.HTTPError as e: return e.code,e.headers,e.read()
 def post(self,path,payload):
  req=urllib.request.Request(self.base+path,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'},method='POST')
  try:
   with urllib.request.urlopen(req,timeout=10) as r: return r.status,json.loads(r.read())
  except urllib.error.HTTPError as e: return e.code,json.loads(e.read())
 def post_raw(self, path, data, headers=None):
  req=urllib.request.Request(self.base+path, data=data, headers={'Content-Type':'application/octet-stream',**(headers or {})}, method='POST')
  try:
   with urllib.request.urlopen(req, timeout=30) as r: return r.status, json.loads(r.read())
  except urllib.error.HTTPError as e: return e.code, json.loads(e.read())
 def upload_files(self):
  return sorted(p.relative_to(Path(self.tmp.name)/'uploads').as_posix() for p in (Path(self.tmp.name)/'uploads').rglob('*'))
 def test_registry_offchain(self):
  status,data=self.post_raw('/api/upload', b'GGUF registry test', {'X-Filename':'reg.gguf','X-License':'MIT','X-Source':'https://example.test/reg'})
  self.assertEqual(status,201, data); mid=data['model']['id']
  st,r=self.post('/api/registry',{'modelId':mid,'ownerAddress':'0x'+'11'*20,'tokenName':'Model One'})
  self.assertEqual(st,201, r); self.assertTrue(r['record']['tokenId'].startswith('MIDAS-'))
  self.assertEqual(self.get('/api/registry')[0],200)
  self.assertEqual(self.post('/api/registry',{'modelId':mid,'ownerAddress':'not-an-address'})[0],400)
 def test_swarm_offline(self):
  status,headers,body=self.get('/api/swarm',timeout=20)
  self.assertEqual(status,503)
  payload=json.loads(body); self.assertIn('offline',payload['error'].lower())
  self.assertIn('hint',payload); self.assertEqual(payload['swarmUrl'],'http://127.0.0.1:9')
  req=urllib.request.Request(self.base+'/api/swarm/seed',data=json.dumps({'torrent':'x'}).encode(),headers={'Content-Type':'application/json'},method='POST')
  with self.assertRaises(urllib.error.HTTPError) as ctx: urllib.request.urlopen(req,timeout=20)
  self.assertEqual(ctx.exception.code,503)
  post=json.loads(ctx.exception.read()); ctx.exception.close()
  self.assertIn('offline',post['error'].lower()); self.assertIn('hint',post)
 def test_head_requests(self):
  for path in ('/','/catalog.html','/api/health','/api/stats'):
   req=urllib.request.Request(self.base+path, method='HEAD')
   with urllib.request.urlopen(req, timeout=3) as r: self.assertEqual(r.status,200, path)
 def test_long_filename_keeps_extension(self):
  name='x'*220+'.gguf'
  status,data=self.post_raw('/api/upload', b'GGUF' + os.urandom(16), {'X-Filename':name,'X-License':'MIT','X-Source':'https://example.test/long'})
  self.assertEqual(status,201, data); self.assertTrue(data['model']['fileName'].endswith('.gguf'))
 def test_pages_and_health(self):
  for p in ('/','/live.html','/catalog.html','/admin.html','/model.html','/upload.html','/assets/midas.css','/assets/midas.js','/assets/page-live.js'):
   with self.subTest(path=p): self.assertEqual(self.get(p)[0],200)
  health=json.loads(self.get('/api/health')[2])
  self.assertTrue(health['ok']); self.assertEqual(sorted(health['torrentModes']),['hybrid','v1','v2'])
 def test_untrusted_model_path_is_rejected(self):
  status,data=self.post('/api/models/register',{'name':'bad','folder':str(ROOT),'license':'MIT','source':'https://example.test'})
  self.assertEqual(status,403); self.assertIn('inside data/models',data['error'])
 def test_forum_post_roundtrip(self):
  status,data=self.post('/api/posts',{'handle':'smoke-test','modelId':'general','text':'Automated local smoke test.'})
  self.assertEqual(status,201); self.assertEqual(data['post']['text'],'Automated local smoke test.')
  self.assertEqual(self.get('/api/posts')[0],200)
 def test_upload_roundtrip(self):
  payload=b'GGUF' + b'FAKE-GGUF-HEADER\n' + os.urandom(4096)
  status,data=self.post_raw('/api/upload', payload, {'X-Filename':'smoke-model.gguf','X-License':'MIT','X-Source':'https://example.test/model','X-Description':'Smoke upload','X-Uploader':'tester'})
  self.assertEqual(status,201, data)
  m=data['model']
  self.assertEqual(m['format'],'GGUF'); self.assertEqual(m['bytes'],len(payload)); self.assertEqual(m['sha256'],hashlib.sha256(payload).hexdigest())
  st,headers,body=self.get('/api/file/'+m['id'])
  self.assertEqual(st,200); self.assertEqual(body,payload); self.assertEqual(headers.get_content_type(),'application/octet-stream')
 def test_upload_dedupe(self):
  payload=b'GGUF' + b'SAME-BYTES-FOR-DEDUPE\n'
  h={'X-Filename':'dedupe.gguf','X-License':'MIT','X-Source':'https://example.test/dedupe'}
  s1,d1=self.post_raw('/api/upload', payload, h); s2,d2=self.post_raw('/api/upload', payload, h)
  before=len(json.loads(self.get('/api/catalog')[2])['models'])
  self.assertEqual(s1,201); self.assertEqual(s2,200, d2)
  self.assertTrue(d2.get('duplicate')); self.assertEqual(d1['model']['id'], d2['model']['id'])
  after=len(json.loads(self.get('/api/catalog')[2])['models']); self.assertEqual(before, after)
 def test_rejects_bad_gguf_magic(self):
  before=self.upload_files()
  status,data=self.post_raw('/api/upload', b'NOT-A-GGUF' + os.urandom(64), {'X-Filename':'fake.gguf','X-License':'MIT','X-Source':'https://example.test'})
  self.assertEqual(status,400); self.assertIn('GGUF', data['error'])
  self.assertEqual(self.upload_files(), before, 'rejected upload must not leave files behind')
 def test_dotfile_name_rejected(self):
  before=self.upload_files()
  status,data=self.post_raw('/api/upload', b'GGUF'+os.urandom(32), {'X-Filename':'.gguf','X-License':'MIT','X-Source':'https://example.test'})
  self.assertIn(status,(400,415), data)
  self.assertEqual(self.upload_files(), before)
 def test_hdf5_tflite_keras_magic(self):
  cases=[('bad.h5',b'not an hdf5 container',400,'HDF5'),('bad.tflite',b'\0\0\0\0NOPE'+b'\0'*16,400,'TFLite'),('bad.keras',b'not-a-zip'+b'\0'*16,400,'zip')]
  for name,payload,code,needle in cases:
   with self.subTest(name=name):
    status,data=self.post_raw('/api/upload', payload, {'X-Filename':name,'X-License':'MIT','X-Source':'https://example.test'})
    self.assertEqual(status,code,data); self.assertIn(needle,data['error'])
  good=[('real.h5',b'\x89HDF\r\n\x1a\n'+b'\0'*64),('real.tflite',b'\0\0\0\0TFL3'+b'\0'*64),('real.keras',b'PK\x03\x04'+b'\0'*64)]
  for name,payload in good:
   with self.subTest(name=name):
    status,data=self.post_raw('/api/upload', payload, {'X-Filename':name,'X-License':'MIT','X-Source':'https://example.test'})
    self.assertEqual(status,201,data)
 def test_model_endpoint_and_search(self):
  payload=b'GGUF' + os.urandom(32)
  status,data=self.post_raw('/api/upload', payload, {'X-Filename':'search-me.gguf','X-License':'Apache-2.0','X-Source':'https://example.test/search'})
  self.assertEqual(status,201, data); mid=data['model']['id']
  self.assertEqual(self.get('/api/model/'+mid)[0],200)
  self.assertEqual(self.get('/api/model/deadbeefdead')[0],404)
  found=json.loads(self.get('/api/search?format=GGUF&limit=100')[2])
  self.assertGreaterEqual(found['total'],1); self.assertTrue(any(m['id']==mid for m in found['models']))
  self.assertEqual(self.get('/api/search?license=MIT')[0],200)
  self.assertEqual(self.get('/api/stats')[0],200)
 def test_upload_rejects_pickle_and_unknown_types(self):
  for name in ('model.pt','model.exe'):
   status,data=self.post_raw('/api/upload', b'x', {'X-Filename':name,'X-License':'MIT','X-Source':'https://example.test'})
   self.assertEqual(status,415, (name,data))
   msg=data['error'].lower(); self.assertTrue('refused' in msg or 'not accepted' in msg, msg)
 def test_local_model_registration_creates_torrent(self):
  model_dir=Path(self.tmp.name)/'models'/'smoke-model'; model_dir.mkdir(parents=True)
  (model_dir/'weights.txt').write_bytes(b'smoke payload\n')
  status,data=self.post('/api/models/register',{'name':'Smoke Model','folder':str(model_dir),'license':'MIT','source':'https://example.test/model','format':'txt'})
  self.assertEqual(status,201, data)
  self.assertEqual(data['model']['infohash'], data.get('torrentFile','').rsplit('/',1)[-1].removesuffix('.torrent'))
  status,headers,body=self.get('/api/torrent/'+data['model']['infohash'])
  self.assertEqual(status,200); self.assertEqual(headers.get_content_type(),'application/x-bittorrent'); self.assertGreater(len(body),0)
 def test_v1_torrent_default_metadata(self):
  payload=b'GGUF'+os.urandom(300000)
  status,data=self.post_raw('/api/upload', payload, {'X-Filename':'legacy.gguf','X-License':'MIT','X-Source':'https://example.test/legacy'})
  self.assertEqual(status,201, data); m=data['model']
  self.assertEqual(m['metaVersion'],1); self.assertEqual(m['torrentMode'],'v1'); self.assertEqual(len(m['infohash']),40)
  self.assertNotIn('merkleRoots',m); self.assertNotIn('infohashV2',m)
  status,headers,raw=self.get('/api/torrent/'+m['infohash'])
  self.assertEqual(status,200); info=_bdecode(raw)[b'info']
  self.assertEqual(info[b'name'],b'legacy'); self.assertEqual(info[b'piece length'],PIECE)
  self.assertNotIn(b'file tree',info); self.assertNotIn(b'meta version',info)
  self.assertEqual(hashlib.sha1(_bencode(info)).hexdigest(),m['infohash'])
  self.assertEqual(info[b'pieces'],b''.join(_v1_pieces(payload)))
  self.assertEqual(info[b'files'][0][b'length'],len(payload))
  self.assertEqual(info[b'files'][0][b'path'],[b'legacy.gguf'])
 def test_v2_torrent_metainfo(self):
  payload=b'GGUF'+os.urandom(700000)
  status,data=self.post_raw('/api/upload', payload, {'X-Filename':'v2-model.gguf','X-License':'MIT','X-Source':'https://example.test/v2','X-Torrent-Mode':'v2'})
  self.assertEqual(status,201, data); m=data['model']
  self.assertEqual(m['metaVersion'],2); self.assertEqual(m['torrentMode'],'v2')
  self.assertEqual(len(m['infohash']),64); self.assertEqual(m['infohash'],m['infohashV2']); self.assertNotIn('infohashV1',m)
  status,headers,raw=self.get('/api/torrent/'+m['infohash'])
  self.assertEqual(status,200); self.assertEqual(headers.get_content_type(),'application/x-bittorrent')
  meta=_bdecode(raw); info=meta[b'info']
  self.assertEqual(info[b'meta version'],2); self.assertEqual(info[b'name'],b'v2-model'); self.assertEqual(info[b'piece length'],PIECE)
  self.assertNotIn(b'pieces',info); self.assertNotIn(b'files',info)
  self.assertEqual(hashlib.sha256(_bencode(info)).hexdigest(),m['infohash'])
  entry=info[b'file tree'][b'v2-model.gguf'][b'']
  self.assertEqual(entry[b'length'],len(payload))
  root,pieces=_v2_pieces(payload)
  self.assertEqual(entry[b'pieces root'],root)
  self.assertEqual(len(entry[b'pieces root']),32)
  self.assertEqual(m['merkleRoots'],[{'path':'v2-model.gguf','root':root.hex(),'length':len(payload)}])
  self.assertGreater(len(payload),PIECE)
  self.assertIn(root,meta[b'piece layers'])
  self.assertEqual(meta[b'piece layers'][root],b''.join(pieces))
 def test_v2_small_file_single_block(self):
  payload=b'GGUF'+os.urandom(900)
  status,data=self.post_raw('/api/upload', payload, {'X-Filename':'tiny.gguf','X-License':'MIT','X-Source':'https://example.test/tiny','X-Torrent-Mode':'v2'})
  self.assertEqual(status,201,data); m=data['model']
  root,pieces=_v2_pieces(payload)
  self.assertEqual(len(pieces),1); self.assertEqual(m['merkleRoots'][0]['root'],root.hex())
  raw=self.get('/api/torrent/'+m['infohash'])[2]; meta=_bdecode(raw)
  self.assertEqual(meta[b'info'][b'file tree'][b'tiny.gguf'][b''][b'pieces root'],root)
  self.assertNotIn(b'piece layers',meta)
 def test_hybrid_torrent_metainfo(self):
  payload=b'GGUF'+os.urandom(400000)
  status,data=self.post_raw('/api/upload', payload, {'X-Filename':'hybrid-model.gguf','X-License':'MIT','X-Source':'https://example.test/hybrid','X-Torrent-Mode':'hybrid'})
  self.assertEqual(status,201, data); m=data['model']
  self.assertEqual(m['metaVersion'],2); self.assertEqual(m['torrentMode'],'hybrid')
  self.assertEqual(len(m['infohashV1']),40); self.assertEqual(len(m['infohashV2']),64); self.assertEqual(m['infohash'],m['infohashV2'])
  status,headers,raw=self.get('/api/torrent/'+m['infohashV2'])
  self.assertEqual(status,200)
  info=_bdecode(raw)[b'info']
  self.assertEqual(info[b'meta version'],2)
  for key in (b'pieces',b'files',b'file tree',b'name',b'piece length'):
   self.assertIn(key,info)
  self.assertEqual(hashlib.sha1(_bencode(info)).hexdigest(),m['infohashV1'])
  self.assertEqual(hashlib.sha256(_bencode(info)).hexdigest(),m['infohashV2'])
  self.assertEqual(info[b'pieces'],b''.join(_v1_pieces_padded(payload)))
  root,pieces=_v2_pieces(payload)
  self.assertEqual(info[b'file tree'][b'hybrid-model.gguf'][b''][b'pieces root'],root)
  files=info[b'files']
  self.assertEqual(files[0][b'length'],len(payload)); self.assertEqual(files[0][b'path'],[b'hybrid-model.gguf'])
  pad=(-len(payload))%PIECE
  self.assertEqual(files[1][b'attr'],b'p'); self.assertEqual(files[1][b'length'],pad); self.assertEqual(files[1][b'path'],[b'.pad',str(pad).encode()])
  self.assertEqual(sum(f[b'length'] for f in files)%PIECE,0)
  for ih in (m['infohashV1'],m['infohashV2']):
   st,hdrs,body=self.get('/api/torrent/'+ih)
   self.assertEqual(st,200); self.assertEqual(body,raw)
 def test_unknown_torrent_mode_rejected(self):
  before=self.upload_files()
  status,data=self.post_raw('/api/upload', b'GGUF'+os.urandom(32), {'X-Filename':'mode.gguf','X-License':'MIT','X-Source':'https://example.test','X-Torrent-Mode':'v9'})
  self.assertEqual(status,400); self.assertIn('torrent mode',data['error'].lower())
  self.assertEqual(self.upload_files(),before)
  model_dir=Path(self.tmp.name)/'models'/'mode-model'; model_dir.mkdir(parents=True)
  (model_dir/'w.txt').write_bytes(b'data')
  status,data=self.post('/api/models/register',{'name':'Mode','folder':str(model_dir),'license':'MIT','source':'https://example.test','torrent':'v9'})
  self.assertEqual(status,400); self.assertIn('torrent',data['error'].lower())
 def test_register_creates_v2_torrent(self):
  model_dir=Path(self.tmp.name)/'models'/'v2-register'; model_dir.mkdir(parents=True)
  (model_dir/'weights.bin').write_bytes(b'reg-v2'*5000)
  status,data=self.post('/api/models/register',{'name':'V2 Register','folder':str(model_dir),'license':'MIT','source':'https://example.test','torrent':'v2'})
  self.assertEqual(status,201,data); m=data['model']
  self.assertEqual(m['metaVersion'],2); self.assertEqual(len(m['infohash']),64)
  self.assertTrue(m['merkleRoots'])
  raw=self.get('/api/torrent/'+m['infohash'])[2]
  self.assertEqual(hashlib.sha256(_bencode(_bdecode(raw)[b'info'])).hexdigest(),m['infohash'])
 def test_admin_open_on_loopback(self):
  status,headers,body=self.get('/api/admin')
  self.assertEqual(status,200)
  self.assertIn('models',json.loads(body))
 def test_admin_requires_token_when_configured(self):
  port=self._free_port()
  proc=self._start(port, str(Path(self.tmp.name)/'admin'), {'MIDAS_ADMIN_TOKEN':'secret-token','MIDAS_SWARM_URL':'http://127.0.0.1:9'})
  base=f'http://127.0.0.1:{port}'
  try:
   with self.assertRaises(urllib.error.HTTPError) as ctx: urllib.request.urlopen(base+'/api/admin',timeout=5)
   self.assertEqual(ctx.exception.code,401); ctx.exception.close()
   with self.assertRaises(urllib.error.HTTPError) as ctx: urllib.request.urlopen(urllib.request.Request(base+'/api/admin',headers={'Authorization':'Bearer wrong'}),timeout=5)
   self.assertEqual(ctx.exception.code,401); ctx.exception.close()
   with urllib.request.urlopen(urllib.request.Request(base+'/api/admin',headers={'Authorization':'Bearer secret-token'}),timeout=5) as r:
    self.assertEqual(r.status,200); self.assertTrue(json.loads(r.read())['models']>=3)
   req=urllib.request.Request(base+'/api/admin/settings',data=json.dumps({'maxSeedGB':5}).encode(),headers={'Content-Type':'application/json'},method='POST')
   with self.assertRaises(urllib.error.HTTPError) as ctx: urllib.request.urlopen(req,timeout=5)
   self.assertEqual(ctx.exception.code,401); ctx.exception.close()
   req=urllib.request.Request(base+'/api/admin/settings',data=json.dumps({'maxSeedGB':5}).encode(),headers={'Content-Type':'application/json','Authorization':'Bearer secret-token'},method='POST')
   with urllib.request.urlopen(req,timeout=5) as r: self.assertEqual(r.status,200)
  finally:
   proc.terminate(); proc.wait(timeout=5)
 def test_negative_content_length_rejected(self):
  status=self.raw_status(b'POST /api/posts HTTP/1.1\r\nHost: x\r\nContent-Type: application/json\r\nContent-Length: -5\r\n\r\n')
  self.assertEqual(status,400)
  self.assertEqual(self.get('/api/health')[0],200)
 def test_null_byte_path_rejected(self):
  status=self.raw_status(b'GET /%00 HTTP/1.1\r\nHost: x\r\nConnection: close\r\n\r\n')
  self.assertEqual(status,400)
  self.assertEqual(self.get('/api/health')[0],200)
 def test_static_path_guard(self):
  for path in ('/../server.py','/%2e%2e/server.py','/assets/..%2f..%2fserver.py'):
   status=self.get(path)[0]
   self.assertIn(status,(403,404),(path,status))
 def raw_status(self, request, timeout=10):
  with socket.create_connection(('127.0.0.1',self.port), timeout=timeout) as s:
   s.sendall(request)
   data=b''
   while b'\r\n' not in data:
    chunk=s.recv(4096)
    if not chunk: break
    data+=chunk
  return int(data.split(b' ')[1]) if data.startswith(b'HTTP/') else 0
 def test_download_does_not_block_other_endpoints(self):
  payload=b'GGUF'+os.urandom(8*1024*1024)
  status,data=self.post_raw('/api/upload', payload, {'X-Filename':'big-model.gguf','X-License':'MIT','X-Source':'https://example.test/big'})
  self.assertEqual(status,201,data); mid=data['model']['id']
  s=socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_RCVBUF, 4096)
  try:
   s.settimeout(10); s.connect(('127.0.0.1',self.port))
   s.sendall(f'GET /api/file/{mid} HTTP/1.1\r\nHost: x\r\n\r\n'.encode())
   head=b''
   while b'\r\n\r\n' not in head:
    chunk=s.recv(256)
    if not chunk: break
    head+=chunk
   self.assertIn(b' 200 ',head.split(b'\r\n')[0]+b' ')
   started=time.time()
   status,response=self.post('/api/posts',{'text':'server stayed responsive during download','handle':'t'})
   self.assertEqual(status,201,response)
   self.assertLess(time.time()-started,5)
  finally:
   s.close()
 def test_concurrent_uploads_consistent(self):
  before=len(json.loads(self.get('/api/catalog')[2])['models'])
  payloads=[b'GGUF'+os.urandom(2048)+bytes([i]) for i in range(6)]
  def send(i): return self.post_raw('/api/upload', payloads[i], {'X-Filename':f'conc-{i}.gguf','X-License':'MIT','X-Source':'https://example.test/conc'})
  with ThreadPoolExecutor(max_workers=6) as pool: results=list(pool.map(send,range(6)))
  for i,(status,data) in enumerate(results): self.assertEqual(status,201,(i,data))
  ids={data['model']['id'] for _s,data in results}
  self.assertEqual(len(ids),6)
  catalog=json.loads(self.get('/api/catalog')[2])['models']
  self.assertEqual(len(catalog),before+6)
  self.assertTrue(ids.issubset({m['id'] for m in catalog}))
  state=json.loads((Path(self.tmp.name)/'midas.json').read_text(encoding='utf-8'))
  self.assertEqual(len(state['models']),len(catalog))
 def test_surrogate_text_sanitized(self):
  payload=json.dumps({'text':'before \ud800 after','handle':'t'}).encode('utf-8')
  req=urllib.request.Request(self.base+'/api/posts',data=payload,headers={'Content-Type':'application/json'},method='POST')
  with urllib.request.urlopen(req,timeout=10) as r:
   self.assertEqual(r.status,201); post=json.loads(r.read())['post']
  self.assertFalse(any(0xD800<=ord(c)<=0xDFFF for c in post['text']))
  self.assertIn('before',post['text'])
 def test_v2_failure_falls_back_to_v1(self):
  folder=Path(self.tmp.name)/'models'/'fallback-model'; folder.mkdir(parents=True)
  (folder/'weights.bin').write_bytes(b'fallback-weights'*50)
  code=("import server\n"
        "def boom(*a, **k): raise RuntimeError('simulated merkle failure')\n"
        "server._build_v2=boom\n"
        "rec,note=server.make_torrent(%r,'hybrid')\n"
        "print(rec['mode'], rec['metaVersion'], rec.get('fallbackFrom'), bool(note), len(rec['infoHash']))\n" % str(folder))
  env=dict(os.environ, MIDAS_DATA_DIR=str(Path(self.tmp.name)/'fallback-data'))
  out=subprocess.run([sys.executable,'-c',code],cwd=ROOT,env=env,capture_output=True,text=True,timeout=60)
  self.assertEqual(out.returncode,0,out.stderr)
  self.assertEqual(out.stdout.strip().splitlines()[-1],'v1 1 hybrid True 40')
 def test_corrupt_state_recovers(self):
  folder=Path(self.tmp.name)/'corrupt-state'; folder.mkdir(parents=True,exist_ok=True)
  (folder/'midas.json').write_text('{not valid json',encoding='utf-8')
  env=dict(os.environ, MIDAS_DATA_DIR=str(folder))
  out=subprocess.run([sys.executable,'-c','import server; print(len(server.STATE["models"]))'],cwd=ROOT,env=env,capture_output=True,text=True,timeout=60)
  self.assertEqual(out.returncode,0,out.stderr)
  self.assertEqual(out.stdout.strip().splitlines()[-1],'3')
  self.assertTrue((folder/'midas.json.corrupt').exists())
if __name__=='__main__': unittest.main(verbosity=2)
