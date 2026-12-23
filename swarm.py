#!/usr/bin/env python3
"""Project Midas swarm control: live BitTorrent seed/leech sessions via libtorrent.

Runs on 127.0.0.1:8790 by default; the web server proxies /api/swarm to it.
Requires a Python environment with libtorrent 2.x (see README).
Sessions are in-memory: restarting this service stops all torrent handles.
"""
import json, os, shutil, sys, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT=Path(__file__).resolve().parent
DATA=ROOT/'data'; TORRENTS=DATA/'torrents'; SEEDS=DATA/'seeds'; LECH=DATA/'leech'; STATE=DATA/'swarm.json'
for d in (TORRENTS,SEEDS,LECH): d.mkdir(parents=True,exist_ok=True)
PORT=int(os.environ.get('SWARM_PORT','8790'))
try:
    import libtorrent as lt
except Exception as e:
    lt=None; LT_ERR=str(e)

MEM={}  # infohash -> {'handle','action','save_path','started'}
PERSIST=DATA/'swarm_sessions.json'

def save_meta():
    tmp=PERSIST.with_suffix('.tmp')
    tmp.write_text(json.dumps({'sessions':{k:{kk:vv for kk,vv in v.items() if kk!='handle'} for k,v in MEM.items()}},indent=2))
    tmp.replace(PERSIST)

def status_json(ih, entry):
    try: s=entry['handle'].status()
    except Exception as e: return {'infohash':ih,'state':'unknown','progress':0,'seeds':0,'peers':0,'download_speed':0,'upload_speed':0,'seeding':False,'paused':False,'error':str(e)}
    return {'infohash':ih,'state':str(s.state),'progress':round(s.progress,6),'seeds':s.num_seeds,'peers':s.num_peers,'download_speed':s.download_rate,'upload_speed':s.upload_rate,'seeding':bool(s.seeding),'paused':bool(s.paused),'action':entry.get('action','')}

class Handler(BaseHTTPRequestHandler):
    server_version='MidasSwarm'; sys_version=''
    def log_message(self,fmt,*args): print(f'{self.address_string()} {fmt%args}')
    def send_json(self,code,obj):
        raw=json.dumps(obj).encode(); self.send_response(code); self.send_header('Content-Type','application/json; charset=utf-8'); self.send_header('Content-Length',str(len(raw))); self.send_header('Cache-Control','no-store'); self.end_headers(); self.wfile.write(raw)
    def do_GET(self):
        p=urlparse(self.path).path
        if p=='/health': return self.send_json(200,{'ok':True,'libtorrent':lt is not None,'port':PORT})
        if p=='/api/swarm':
            if lt is None: return self.send_json(503,{'error':'libtorrent unavailable: '+LT_ERR})
            return self.send_json(200,{'sessions':[status_json(ih,e) for ih,e in MEM.items()],'count':len(MEM)})
        return self.send_json(404,{'error':'Not found'})
    def do_POST(self):
        p=urlparse(self.path).path
        if lt is None: return self.send_json(503,{'error':'libtorrent unavailable: '+LT_ERR})
        n=int(self.headers.get('Content-Length','0') or 0)
        try: body=json.loads(self.rfile.read(n) or b'{}')
        except Exception: return self.send_json(400,{'error':'Invalid JSON'})
        action=p.rsplit('/',1)[-1]
        if action not in ('seed','leech'): return self.send_json(404,{'error':'Not found'})
        target=str(body.get('torrent') or body.get('infohash') or '')
        if not target: return self.send_json(400,{'error':'torrent or infohash required'})
        cand=TORRENTS/(Path(target).name if (target.endswith('.torrent') or '/' in target or '\\' in target) else target+'.torrent')
        if not cand.exists(): return self.send_json(404,{'error':'Torrent not found in data/torrents'})
        try:
            info=lt.torrent_info(str(cand)); ih=str(info.info_hash())
        except Exception as e:
            return self.send_json(400,{'error':f'Invalid torrent: {e}'})
        if ih in MEM: return self.send_json(409,{'error':'Session already active','infohash':ih})
        save_path=str((SEEDS if action=='seed' else LECH)/ih)
        Path(save_path).mkdir(parents=True,exist_ok=True)
        ses=lt.session(); ses.listen_on(6881,6881); ses.start_dht()
        h=ses.add_torrent({'ti':info,'save_path':save_path})
        if action=='seed' and body.get('source'):
            srcp=Path(str(body['source']))
            if srcp.exists(): shutil.copytree(srcp, save_path, dirs_exist_ok=True)
        MEM[ih]={'handle':h,'action':action,'save_path':save_path,'started':time.time()}
        save_meta()
        return self.send_json(201,{'infohash':ih,'action':action,'save_path':save_path})
    def do_DELETE(self):
        ih=unquote(urlparse(self.path).path.rsplit('/',1)[-1])
        if len(ih)!=40: return self.send_json(400,{'error':'Invalid infohash'})
        if ih not in MEM: return self.send_json(404,{'error':'Session not found'})
        try: MEM[ih]['handle'].erase()
        except Exception: pass
        del MEM[ih]; save_meta()
        return self.send_json(200,{'deleted':ih})

if __name__=='__main__':
    if lt is None:
        print('libtorrent is not available in this interpreter.',file=sys.stderr); sys.exit(1)
    print(f'Midas swarm control listening on http://127.0.0.1:{PORT}')
    ThreadingHTTPServer(('127.0.0.1',PORT),Handler).serve_forever()
