import hashlib, json, os, socket, subprocess, sys, tempfile, time, unittest, urllib.error, urllib.request
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
class MidasSmoke(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  with socket.socket() as s: s.bind(('127.0.0.1',0)); cls.port=s.getsockname()[1]
  env=os.environ.copy(); env['MIDAS_PORT']=str(cls.port); cls.tmp=tempfile.TemporaryDirectory(prefix='midas-test-'); env['MIDAS_DATA_DIR']=cls.tmp.name; env['MIDAS_SWARM_URL']='http://127.0.0.1:9'
  cls.proc=subprocess.Popen([sys.executable,str(ROOT/'server.py')],cwd=ROOT,env=env,stdout=subprocess.DEVNULL,stderr=subprocess.PIPE)
  cls.base=f'http://127.0.0.1:{cls.port}'
  for _ in range(60):
   try:
    with urllib.request.urlopen(cls.base+'/api/health',timeout=.4): break
   except Exception: time.sleep(.15)
  else:
   err=cls.proc.stderr.read().decode('utf-8','replace') if cls.proc.stderr else ''
   raise RuntimeError('Midas server did not start: ' + err[-800:])
 @classmethod
 def tearDownClass(cls):
  cls.proc.terminate(); cls.proc.wait(timeout=5); cls.tmp.cleanup()
 def get(self,path):
  try:
   with urllib.request.urlopen(self.base+path,timeout=3) as r: return r.status,r.headers,r.read()
  except urllib.error.HTTPError as e: return e.code,e.headers,e.read()
 def post(self,path,payload):
  req=urllib.request.Request(self.base+path,data=json.dumps(payload).encode(),headers={'Content-Type':'application/json'},method='POST')
  try:
   with urllib.request.urlopen(req,timeout=3) as r: return r.status,json.loads(r.read())
  except urllib.error.HTTPError as e: return e.code,json.loads(e.read())
 def test_registry_offchain(self):
  status,data=self.post_raw('/api/upload', b'GGUF registry test', {'X-Filename':'reg.gguf','X-License':'MIT','X-Source':'https://example.test/reg'})
  self.assertEqual(status,201, data); mid=data['model']['id']
  st,r=self.post('/api/registry',{'modelId':mid,'ownerAddress':'0x'+'11'*20,'tokenName':'Model One'})
  self.assertEqual(st,201, r); self.assertTrue(r['record']['tokenId'].startswith('MIDAS-'))
  self.assertEqual(self.get('/api/registry')[0],200)
  self.assertEqual(self.post('/api/registry',{'modelId':mid,'ownerAddress':'not-an-address'})[0],400)
 def test_swarm_offline(self):
  self.assertEqual(self.get('/api/swarm')[0],503)
 def test_head_requests(self):
  for path in ('/','/catalog.html','/api/health','/api/stats'):
   req=urllib.request.Request(self.base+path, method='HEAD')
   with urllib.request.urlopen(req, timeout=3) as r: self.assertEqual(r.status,200, path)
 def test_long_filename_keeps_extension(self):
  name='x'*220+'.gguf'
  status,data=self.post_raw('/api/upload', b'GGUF' + os.urandom(16), {'X-Filename':name,'X-License':'MIT','X-Source':'https://example.test/long'})
  self.assertEqual(status,201, data); self.assertTrue(data['model']['fileName'].endswith('.gguf'))
 def test_pages_and_health(self):
  for p in ('/','/catalog.html','/admin.html','/model.html','/upload.html','/assets/midas.css','/assets/midas.js'):
   with self.subTest(path=p): self.assertEqual(self.get(p)[0],200)
  self.assertTrue(json.loads(self.get('/api/health')[2])['ok'])
 def test_untrusted_model_path_is_rejected(self):
  status,data=self.post('/api/models/register',{'name':'bad','folder':str(ROOT),'license':'MIT','source':'https://example.test'})
  self.assertEqual(status,403); self.assertIn('inside data/models',data['error'])
 def test_forum_post_roundtrip(self):
  status,data=self.post('/api/posts',{'handle':'smoke-test','modelId':'general','text':'Automated local smoke test.'})
  self.assertEqual(status,201); self.assertEqual(data['post']['text'],'Automated local smoke test.')
  self.assertEqual(self.get('/api/posts')[0],200)
 def post_raw(self, path, data, headers=None):
  req=urllib.request.Request(self.base+path, data=data, headers={'Content-Type':'application/octet-stream',**(headers or {})}, method='POST')
  try:
   with urllib.request.urlopen(req, timeout=10) as r: return r.status, json.loads(r.read())
  except urllib.error.HTTPError as e: return e.code, json.loads(e.read())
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
  status,data=self.post_raw('/api/upload', b'NOT-A-GGUF' + os.urandom(64), {'X-Filename':'fake.gguf','X-License':'MIT','X-Source':'https://example.test'})
  self.assertEqual(status,400); self.assertIn('GGUF', data['error'])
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
if __name__=='__main__': unittest.main(verbosity=2)
