#!/usr/bin/env python3
"""Project Midas swarm control: live BitTorrent seed/leech sessions via libtorrent.

Runs on 127.0.0.1:8790 by default (SWARM_PORT overrides); the web server proxies
/api/swarm to it. Requires a Python with libtorrent 2.x, e.g.:

    "$LOCALAPPDATA/hermes/cache/scratch/bt313/Scripts/python.exe" swarm.py

Endpoints:
    GET    /health                    service + libtorrent state
    GET    /api/swarm                 live sessions with real libtorrent state
    GET    /api/swarm/status          alias of /api/swarm
    GET    /api/swarm/torrent/<ih>    raw .torrent bytes
    POST   /api/swarm/seed            {source[, torrent|name]} or {torrent|infohash} -> 201
    POST   /api/swarm/leech           {torrent|infohash|torrent_b64[, peers]}        -> 201
    POST   /api/swarm/stop            {infohash}                                     -> 200
    DELETE /api/swarm/<infohash>      stop one session                               -> 200

Design notes:
  * One libtorrent session lives for the whole process. Creating a session per
    request (the old behaviour) destroyed it when the handler returned, so every
    torrent_handle became invalid and /api/swarm reported state "unknown".
  * Seeding from a source folder also writes a v1 .torrent into data/torrents, so
    a leecher can resolve the same infohash (the old code left no torrent file,
    which is why POST /api/swarm/leech returned 404 while /seed worked).
  * Env: SWARM_PORT (HTTP), SWARM_DATA (state dir), SWARM_LISTEN_PORT (BitTorrent
    listen port; a free loopback port is picked when unset).
Sessions are in-memory: restarting this service stops all torrent handles.
"""
import base64, binascii, hashlib, json, os, shutil, socket, sys, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse, unquote

ROOT = Path(__file__).resolve().parent
DATA = Path(os.environ.get('SWARM_DATA') or (ROOT / 'data')).resolve()
TORRENTS = DATA / 'torrents'; SEEDS = DATA / 'seeds'; LECH = DATA / 'leech'
for d in (TORRENTS, SEEDS, LECH):
    d.mkdir(parents=True, exist_ok=True)
PORT = int(os.environ.get('SWARM_PORT', '8790'))
LISTEN_PORT = int(os.environ.get('SWARM_LISTEN_PORT', '0') or 0)
PERSIST = DATA / 'swarm_sessions.json'
MAX_PIECE = 4 * 1024 * 1024
MIN_PIECE = 16 * 1024

try:
    import libtorrent as lt
    LT_VER = getattr(lt, '__version__', 'x')
    LT_ERR = ''
except Exception as e:  # pragma: no cover - depends on interpreter
    lt = None
    LT_VER = ''
    LT_ERR = str(e)

MEM = {}                 # infohash -> {'handle','action','save_path','started','source'}
LOCK = threading.RLock()
_SESSION = None
_SESSION_PORT = 0


def free_port():
    s = socket.socket()
    try:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]
    finally:
        s.close()


def get_session():
    """One libtorrent session per process, kept alive for the lifetime of the server."""
    global _SESSION, _SESSION_PORT
    with LOCK:
        if _SESSION is None:
            lp = LISTEN_PORT or free_port()
            _SESSION = lt.session({
                'listen_interfaces': f'127.0.0.1:{lp}',
                'enable_dht': True,
                'enable_lsd': True,
                'enable_upnp': False,
                'enable_natpmp': False,
            })
            _SESSION_PORT = _SESSION.listen_port() or lp
        return _SESSION


def listen_port():
    if _SESSION is None and lt is not None:
        get_session()
    return _SESSION_PORT


# ---------------------------------------------------------------- torrent files
def bencode(o):
    if isinstance(o, bool):
        return b'i' + (b'1' if o else b'0') + b'e'
    if isinstance(o, int):
        return b'i' + str(o).encode() + b'e'
    if isinstance(o, str):
        o = o.encode()
    if isinstance(o, bytes):
        return str(len(o)).encode() + b':' + o
    if isinstance(o, (list, tuple)):
        return b'l' + b''.join(bencode(x) for x in o) + b'e'
    if isinstance(o, dict):
        items = []
        for k in sorted(o):
            kb = k.encode() if isinstance(k, str) else k
            if not isinstance(kb, bytes):
                raise TypeError(f'bad key {k!r}')
            items.append(bencode(kb) + bencode(o[k]))
        return b'd' + b''.join(items) + b'e'
    raise TypeError(type(o))


def build_torrent(source, name=None):
    """Build a v1 .torrent for a folder. Returns (bytes, infohash, name).

    libtorrent's create_torrent() in this build emits v2/hybrid torrents it then
    refuses to re-read for nested folders, so the metainfo is bencoded here.
    """
    src = Path(source)
    files = []
    for f in sorted(src.rglob('*')):
        if f.is_file():
            files.append((str(f.relative_to(src)).replace('\\', '/'), f.stat().st_size))
    if not files:
        raise ValueError('source folder has no files')
    total = sum(sz for _, sz in files)
    piece = MIN_PIECE
    while piece < MAX_PIECE and total / piece > 2000:
        piece *= 2
    pieces = bytearray()
    buf = b''
    for rel, _ in files:
        buf += (src / rel).read_bytes()
    for i in range(0, len(buf), piece):
        pieces += hashlib.sha1(buf[i:i + piece]).digest()
    root = name or src.name
    info = {
        'name': root,
        'piece length': piece,
        'pieces': bytes(pieces),
        'files': [{'length': sz, 'path': rel.split('/')} for rel, sz in files],
    }
    meta = {'info': info, 'creation date': int(time.time()),
            'created by': 'Project Midas swarm.py'}
    raw = bencode(meta)
    return raw, hashlib.sha1(bencode(info)).hexdigest(), root


def torrent_ih(path):
    info = lt.torrent_info(str(path))
    return str(info.info_hash()), info


def find_torrent(target):
    """Resolve a torrent filename, path, or 40-hex infohash inside data/torrents."""
    t = (target or '').strip()
    if not t:
        return None
    if len(t) == 40 and all(c in '0123456789abcdefABCDEF' for c in t):
        direct = TORRENTS / (t.lower() + '.torrent')
        if direct.is_file():
            return direct
        for f in sorted(TORRENTS.glob('*.torrent')):
            try:
                if torrent_ih(f)[0].lower() == t.lower():
                    return f
            except Exception:
                continue
        return None
    p = Path(t)
    for cand in (TORRENTS / p.name, p, TORRENTS / (t + ('' if t.endswith('.torrent') else '.torrent'))):
        if cand.is_file() and cand.suffix == '.torrent':
            return cand
    return None


def save_torrent_bytes(raw):
    """Persist raw metainfo into data/torrents, return (path, infohash, info)."""
    for stale in TORRENTS.glob('.incoming-*.torrent'):
        stale.unlink(missing_ok=True)
    tmp = TORRENTS / f'.incoming-{os.getpid()}-{int(time.time() * 1000)}.torrent'
    tmp.write_bytes(raw)
    try:
        ih, info = torrent_ih(tmp)
    except Exception:
        tmp.unlink(missing_ok=True)
        raise
    final = TORRENTS / (ih + '.torrent')
    tmp.replace(final)
    return final, ih, info


# ------------------------------------------------------------------- sessions
def add_handle(info, action, ih, src=None):
    ses = get_session()
    save_path = (SEEDS if action == 'seed' else LECH) / ih
    save_path.mkdir(parents=True, exist_ok=True)
    if src is not None:
        shutil.copytree(Path(src), save_path / info.name(), dirs_exist_ok=True)
    atp = lt.add_torrent_params()
    atp.ti = info
    atp.save_path = str(save_path)
    atp.flags &= ~lt.torrent_flags.paused
    h = ses.add_torrent(atp)
    with LOCK:
        MEM[ih] = {'handle': h, 'action': action, 'save_path': str(save_path),
                   'started': time.time(), 'source': str(src) if src else ''}
    save_meta()
    return h, save_path


def drop(ih):
    with LOCK:
        entry = MEM.pop(ih, None)
    if not entry:
        return False
    try:
        entry['handle'].erase()
    except Exception:
        pass
    save_meta()
    return True


def save_meta():
    with LOCK:
        snap = {'sessions': {k: {kk: vv for kk, vv in v.items() if kk != 'handle'}
                             for k, v in MEM.items()}}
    tmp = PERSIST.with_suffix('.tmp')
    try:
        tmp.write_text(json.dumps(snap, indent=2))
        tmp.replace(PERSIST)
    except Exception:
        pass


def status_json(ih, entry):
    rec = {'infohash': ih, 'action': entry.get('action', ''), 'save_path': entry.get('save_path', ''),
           'started': entry.get('started'), 'name': '', 'state': 'unknown', 'progress': 0.0,
           'seeds': 0, 'peers': 0, 'connections': 0, 'download_speed': 0, 'upload_speed': 0,
           'downloaded': 0, 'total': 0, 'seeding': False, 'finished': False, 'paused': False,
           'error': ''}
    h = entry.get('handle')
    try:
        s = h.status()
    except Exception as e:
        rec['error'] = f'handle unavailable: {e}'
        return rec
    try:
        rec['state'] = str(s.state)
    except Exception:
        pass
    for attr, key, cast in (('progress', 'progress', float), ('num_seeds', 'seeds', int),
                            ('num_peers', 'peers', int), ('num_connections', 'connections', int),
                            ('download_rate', 'download_speed', int), ('upload_rate', 'upload_speed', int),
                            ('total_done', 'downloaded', int), ('total', 'total', int)):
        try:
            rec[key] = cast(getattr(s, attr))
        except Exception:
            pass
    rec['progress'] = round(rec['progress'], 6)
    try:
        rec['seeding'] = bool(getattr(s, 'is_seeding', False))
        rec['finished'] = bool(getattr(s, 'is_finished', False))
        rec['paused'] = bool(s.paused)
        rec['name'] = s.name or ''
    except Exception:
        pass
    try:
        ec = s.errc
        # errc is a success code object by default; only a non-zero value is an error.
        if ec is not None and ec.value() != 0:
            rec['error'] = ec.message()
    except Exception:
        pass
    return rec


def sessions_payload():
    with LOCK:
        items = list(MEM.items())
    return {'sessions': [status_json(ih, e) for ih, e in items], 'count': len(items),
            'listen_port': listen_port(), 'libtorrent': LT_VER, 'data_dir': str(DATA)}


# ------------------------------------------------------------------- handlers
def norm_peers(value):
    out = []
    if not value:
        return out
    if isinstance(value, str):
        value = [x for x in value.replace(';', ' ').replace(',', ' ').split() if x]
    if not isinstance(value, (list, tuple)):
        raise ValueError('peers must be a list')
    for item in value:
        if isinstance(item, dict):
            host, port = item.get('host') or item.get('ip'), item.get('port')
        elif isinstance(item, (list, tuple)) and len(item) == 2:
            host, port = item
        elif isinstance(item, str) and ':' in item:
            host, _, port = item.rpartition(':')
            host = host.strip('[]')
        else:
            raise ValueError(f'bad peer {item!r}; use "host:port"')
        if not host or not str(host).strip():
            raise ValueError(f'bad peer {item!r}: missing host')
        try:
            port = int(port)
        except Exception:
            raise ValueError(f'bad peer {item!r}: missing port')
        if not 1 <= port <= 65535:
            raise ValueError(f'bad peer {item!r}: port out of range')
        out.append((str(host).strip(), port))
    return out


def do_seed(body):
    target = str(body.get('torrent') or body.get('infohash') or body.get('name') or '')
    src = body.get('source')
    srcp = Path(str(src)).expanduser().resolve() if src else None
    if srcp is not None and not srcp.is_dir():
        return 400, {'error': 'source folder not found', 'source': str(srcp)}
    path = find_torrent(target) if target else None
    created = False
    if path is None:
        if srcp is None:
            return 404, {'error': 'Torrent not found in data/torrents',
                         'hint': 'Pass "source": "<folder>" to create one, or a .torrent filename/infohash.'}
        try:
            raw, _, _ = build_torrent(srcp, body.get('name') or None)
        except ValueError as e:
            return 400, {'error': str(e)}
        path, ih, info = save_torrent_bytes(raw)
        created = True
    else:
        try:
            ih, info = torrent_ih(path)
        except Exception as e:
            return 400, {'error': f'Invalid torrent: {e}'}
    with LOCK:
        active = MEM.get(ih)
    if active:
        return 409, {'error': 'Session already active', 'infohash': ih,
                     'action': active.get('action'), 'hint': 'DELETE /api/swarm/<infohash> first.'}
    h, save_path = add_handle(info, 'seed', ih, srcp)
    payload = status_json(ih, MEM[ih])
    return 201, {'infohash': ih, 'action': 'seed', 'save_path': str(save_path),
                 'content_path': str(save_path / info.name()), 'torrent_file': path.name,
                 'torrent_path': str(path), 'created': created, 'listen_port': listen_port(),
                 'size': info.total_size(), 'files': info.num_files(), 'status': payload}


def do_leech(body):
    target = str(body.get('torrent') or body.get('infohash') or '')
    b64 = body.get('torrent_b64') or body.get('torrent_base64')
    path = None
    info = None
    ih = ''
    if b64:
        try:
            raw = base64.b64decode(str(b64), validate=True)
        except (binascii.Error, ValueError) as e:
            return 400, {'error': f'torrent_b64 is not valid base64: {e}'}
        try:
            path, ih, info = save_torrent_bytes(raw)
        except Exception as e:
            return 400, {'error': f'Invalid torrent: {e}'}
    else:
        path = find_torrent(target)
        if path is None:
            return 404, {'error': 'Torrent not found in data/torrents',
                         'hint': 'Pass "torrent_b64" or seed it here first so the .torrent exists.'}
        try:
            ih, info = torrent_ih(path)
        except Exception as e:
            return 400, {'error': f'Invalid torrent: {e}'}
    try:
        peers = norm_peers(body.get('peers'))
    except ValueError as e:
        return 400, {'error': str(e)}
    with LOCK:
        active = MEM.get(ih)
    if active:
        return 409, {'error': 'Session already active', 'infohash': ih,
                     'action': active.get('action'), 'hint': 'DELETE /api/swarm/<infohash> first.'}
    h, save_path = add_handle(info, 'leech', ih, None)
    for host, port in peers:
        try:
            h.connect_peer((host, port))
        except Exception as e:
            print(f'connect_peer {host}:{port} failed: {e}', file=sys.stderr)
    payload = status_json(ih, MEM[ih])
    return 201, {'infohash': ih, 'action': 'leech', 'save_path': str(save_path),
                 'content_path': str(save_path / info.name()), 'torrent_file': path.name,
                 'torrent_path': str(path), 'listen_port': listen_port(),
                 'peers': [f'{h_}:{p_}' for h_, p_ in peers],
                 'size': info.total_size(), 'files': info.num_files(), 'status': payload}


class Handler(BaseHTTPRequestHandler):
    server_version = 'MidasSwarm'; sys_version = ''

    def log_message(self, fmt, *args):
        print(f'{self.address_string()} {fmt % args}', flush=True)

    def send_json(self, code, obj):
        raw = json.dumps(obj).encode()
        self.send_response(code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(raw)))
        self.send_header('Cache-Control', 'no-store')
        self.end_headers()
        self.wfile.write(raw)

    def parts(self):
        return [p for p in urlparse(self.path).path.split('/') if p]

    def do_GET(self):
        parts = self.parts()
        if parts == ['health']:
            return self.send_json(200, {'ok': True, 'libtorrent': lt is not None,
                                        'version': LT_VER, 'error': LT_ERR, 'port': PORT,
                                        'listen_port': listen_port(), 'data_dir': str(DATA),
                                        'sessions': len(MEM)})
        if parts in (['api', 'swarm'], ['api', 'swarm', 'status']):
            if lt is None:
                return self.send_json(503, {'error': 'libtorrent unavailable: ' + LT_ERR})
            return self.send_json(200, sessions_payload())
        if len(parts) == 4 and parts[:3] == ['api', 'swarm', 'torrent']:
            ih = unquote(parts[3])
            path = find_torrent(ih)
            if path is None:
                return self.send_json(404, {'error': 'Torrent not found'})
            raw = path.read_bytes()
            self.send_response(200)
            self.send_header('Content-Type', 'application/x-bittorrent')
            self.send_header('Content-Disposition', f'attachment; filename="{path.name}"')
            self.send_header('Content-Length', str(len(raw)))
            self.end_headers()
            return self.wfile.write(raw)
        return self.send_json(404, {'error': 'Not found', 'path': urlparse(self.path).path})

    def do_POST(self):
        parts = self.parts()
        action = parts[-1] if parts else ''
        if action not in ('seed', 'leech', 'stop'):
            return self.send_json(404, {'error': 'Not found', 'path': urlparse(self.path).path})
        if len(parts) > 2 and parts[:2] != ['api', 'swarm']:
            return self.send_json(404, {'error': 'Not found', 'path': urlparse(self.path).path})
        if lt is None:
            return self.send_json(503, {'error': 'libtorrent unavailable: ' + LT_ERR})
        n = int(self.headers.get('Content-Length', '0') or 0)
        try:
            body = json.loads(self.rfile.read(n) or b'{}') if n else {}
        except Exception:
            return self.send_json(400, {'error': 'Invalid JSON'})
        if not isinstance(body, dict):
            return self.send_json(400, {'error': 'JSON object required'})
        try:
            code, obj = {'seed': do_seed, 'leech': do_leech, 'stop': do_stop}[action](body)
        except Exception as e:  # never surface a 500 without a JSON body
            import traceback
            traceback.print_exc()
            return self.send_json(500, {'error': f'{type(e).__name__}: {e}'})
        return self.send_json(code, obj)

    def do_DELETE(self):
        ih = unquote(self.parts()[-1] if self.parts() else '')
        if len(ih) not in (40, 64) or any(c not in '0123456789abcdefABCDEF' for c in ih):
            return self.send_json(400, {'error': 'Invalid infohash'})
        if not drop(ih):
            return self.send_json(404, {'error': 'Session not found', 'infohash': ih})
        return self.send_json(200, {'deleted': ih})


def do_stop(body):
    ih = str(body.get('infohash') or body.get('torrent') or '').strip().lower()
    if not ih:
        return 400, {'error': 'infohash required'}
    with LOCK:
        match = ih if ih in MEM else next((k for k in MEM if k.startswith(ih)), None)
    if not match:
        return 404, {'error': 'Session not found', 'infohash': ih}
    drop(match)
    return 200, {'deleted': match}


if __name__ == '__main__':
    if lt is None:
        print('libtorrent is not available in this interpreter: ' + LT_ERR, file=sys.stderr)
        sys.exit(1)
    get_session()
    print(f'Midas swarm control listening on http://127.0.0.1:{PORT} '
          f'(bt listen {listen_port()}, data {DATA}, libtorrent {LT_VER})', flush=True)
    ThreadingHTTPServer(('127.0.0.1', PORT), Handler).serve_forever()
