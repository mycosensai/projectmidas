#!/usr/bin/env python3
"""End-to-end proof for Project Midas swarm control (seed + leech over libtorrent).

Starts two swarm.py instances on free loopback ports using a libtorrent-enabled
Python, seeds a source folder from instance 1, leeches the same infohash on
instance 2, waits for completion, and verifies the downloaded SHA-256 for every
file matches the source.

Run:
    python3 tests/swarm_e2e.py
    SWARM_PYTHON="C:/path/to/python.exe" python3 tests/swarm_e2e.py

Exit codes: 0 = all checks passed, 1 = failure, 77 = skipped (no libtorrent python).
"""
import base64, hashlib, json, os, random, shutil, socket, subprocess, sys, tempfile, time
import urllib.error, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SWARM = ROOT / 'swarm.py'
CANDIDATES = [
    os.environ.get('SWARM_PYTHON'),
    str(Path(os.environ.get('LOCALAPPDATA', '')) / 'hermes/cache/scratch/bt313/Scripts/python.exe'),
    r'C:\Users\vdako\AppData\Local\hermes\cache\scratch\bt313\Scripts\python.exe',
    sys.executable,
]

PASSES = []


def ok(msg):
    PASSES.append(msg)
    print(f'  [ok] {msg}', flush=True)


def fail(msg, extra=''):
    print(f'  [FAIL] {msg}', flush=True)
    if extra:
        print(extra, flush=True)
    raise AssertionError(msg)


def free_port():
    with socket.socket() as s:
        s.bind(('127.0.0.1', 0))
        return s.getsockname()[1]


def lt_python():
    for cand in CANDIDATES:
        if not cand or not Path(cand).exists():
            continue
        try:
            r = subprocess.run([cand, '-c', 'import libtorrent as lt; print(lt.__version__)'],
                               capture_output=True, text=True, timeout=60)
        except Exception:
            continue
        if r.returncode == 0 and r.stdout.strip():
            return cand, r.stdout.strip()
    return None, ''


class Instance:
    def __init__(self, name, python):
        self.name = name
        self.python = python
        self.http_port = free_port()
        self.bt_port = free_port()
        self.data = Path(tempfile.mkdtemp(prefix=f'midas-{name}-'))
        self.log = self.data / 'swarm.log'
        self.proc = None
        self.base = f'http://127.0.0.1:{self.http_port}'

    def start(self):
        env = os.environ.copy()
        env['SWARM_PORT'] = str(self.http_port)
        env['SWARM_DATA'] = str(self.data / 'state')
        env['SWARM_LISTEN_PORT'] = str(self.bt_port)
        self._logf = open(self.log, 'wb')
        self.proc = subprocess.Popen([self.python, str(SWARM)], cwd=str(ROOT), env=env,
                                     stdout=self._logf, stderr=subprocess.STDOUT)
        deadline = time.time() + 45
        while time.time() < deadline:
            if self.proc.poll() is not None:
                return False
            try:
                st, body = self.req('GET', '/health', timeout=0.5)
                if st == 200 and body.get('libtorrent'):
                    ok(f'{self.name} up: http {self.http_port}, bt {body.get("listen_port")}, '
                       f'libtorrent {body.get("version")}')
                    return True
            except Exception:
                pass
            time.sleep(0.2)
        return False

    def log_text(self):
        try:
            self._logf.flush()
            return self.log.read_text('utf-8', 'replace')[-3000:]
        except Exception:
            return ''

    def req(self, method, path, payload=None, timeout=15):
        data = None
        headers = {}
        if payload is not None:
            data = json.dumps(payload).encode()
            headers['Content-Type'] = 'application/json'
        r = urllib.request.Request(self.base + path, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(r, timeout=timeout) as resp:
                raw = resp.read()
                ctype = resp.headers.get('Content-Type', '')
                return resp.status, (json.loads(raw) if 'json' in ctype else raw)
        except urllib.error.HTTPError as e:
            raw = e.read()
            try:
                return e.code, json.loads(raw)
            except Exception:
                return e.code, raw

    def sessions(self):
        st, body = self.req('GET', '/api/swarm')
        if st != 200:
            fail(f'{self.name}: GET /api/swarm returned {st}', str(body))
        return body

    def wait_state(self, ih, want, timeout):
        """Poll until the session reaches want(entry). Returns the last entry seen."""
        end = time.time() + timeout
        last = None
        while time.time() < end:
            body = self.sessions()
            last = next((s for s in body['sessions'] if s['infohash'] == ih), None)
            if last is not None and want(last):
                return last
            time.sleep(0.25)
        return last

    def stop(self):
        if self.proc and self.proc.poll() is None:
            self.proc.terminate()
            try:
                self.proc.wait(timeout=8)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                self.proc.wait(timeout=5)
        try:
            self._logf.close()
        except Exception:
            pass
        shutil.rmtree(self.data, ignore_errors=True)


def tree_digest(root):
    out = {}
    root = Path(root)
    for f in sorted(root.rglob('*')):
        if f.is_file():
            out[str(f.relative_to(root)).replace('\\', '/')] = hashlib.sha256(f.read_bytes()).hexdigest()
    return out


def make_source(folder, tag, big_bytes=262144):
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'model-card.txt').write_text(f'Midas swarm e2e {tag}\n')
    sub = folder / 'weights'
    sub.mkdir(exist_ok=True)
    (sub / 'block0.bin').write_bytes(random.Random(tag).randbytes(4096))
    (sub / 'block1.bin').write_bytes(random.Random(tag + 'b').randbytes(big_bytes))
    return folder


def main():
    python, version = lt_python()
    if not python:
        print('SKIP: no Python with libtorrent found. Set SWARM_PYTHON to one.', flush=True)
        print('checked: ' + ', '.join(str(c) for c in CANDIDATES if c), flush=True)
        return 77
    print(f'libtorrent {version} via {python}', flush=True)

    inst1 = Instance('seed', python)
    inst2 = Instance('leech', python)
    started = time.time()
    try:
        print('[1] starting two swarm.py instances', flush=True)
        if not inst1.start():
            fail('instance 1 failed to start', inst1.log_text())
        if not inst2.start():
            fail('instance 2 failed to start', inst2.log_text())

        print('[2] building source folders', flush=True)
        src = make_source(inst1.data / 'source-a', 'source-a')
        src_b = make_source(inst2.data / 'source-b', 'source-b', big_bytes=65536)
        src_tree = tree_digest(src)
        ok(f'source has {len(src_tree)} files, {sum((src / p).stat().st_size for p in src_tree)} bytes')

        print('[3] POST /api/swarm/seed on instance 1', flush=True)
        st, body = inst1.req('POST', '/api/swarm/seed', {'source': str(src), 'name': 'midas-e2e'})
        if st != 201:
            fail(f'seed returned {st}, expected 201', json.dumps(body, indent=2))
        ih = body['infohash']
        seed_listen = body['listen_port']
        ok(f'seed 201, infohash {ih}, listen_port {seed_listen}, torrent {body["torrent_file"]}')
        if not (Path(body['torrent_path']).is_file()):
            fail('seed did not write a .torrent file', json.dumps(body, indent=2))
        ok('seed wrote data/torrents/' + body['torrent_file'])

        print('[4] wait for instance 1 to report real seeding state', flush=True)
        entry = inst1.wait_state(ih, lambda s: s['state'] == 'seeding' and s['seeding'], 40)
        if not entry or entry['state'] == 'unknown':
            fail('seeder never reached state=seeding (status still unknown?)', inst1.log_text())
        ok(f'seeder state={entry["state"]} progress={entry["progress"]} seeds={entry["seeds"]} peers={entry["peers"]}')

        print('[5] GET /api/swarm/torrent/<infohash> from instance 1', flush=True)
        st, raw = inst1.req('GET', f'/api/swarm/torrent/{ih}')
        if st != 200 or not isinstance(raw, bytes) or not raw.startswith(b'd'):
            fail(f'torrent download returned {st}', repr(raw)[:400])
        ok(f'served {len(raw)} bytes of metainfo')

        print('[6] instance 2: POST /api/swarm/seed (route check on one clean instance)', flush=True)
        st2, b2 = inst2.req('POST', '/api/swarm/seed', {'source': str(src_b)})
        if st2 != 201:
            fail(f'seed on instance 2 returned {st2}, expected 201', json.dumps(b2, indent=2))
        ok(f'seed 201 on instance 2, infohash {b2["infohash"]}')
        inst2.req('POST', '/api/swarm/stop', {'infohash': b2['infohash']})

        print('[7] instance 2: POST /api/swarm/leech (same instance as step 6)', flush=True)
        st, body = inst2.req('POST', '/api/swarm/leech', {
            'torrent_b64': base64.b64encode(raw).decode(),
            'peers': [f'127.0.0.1:{seed_listen}'],
        })
        if st != 201:
            fail(f'leech returned {st}, expected 201', json.dumps(body, indent=2))
        ok(f'leech 201, save_path {body["save_path"]}, peers {body["peers"]}')

        print('[8] wait for download to complete', flush=True)
        entry = inst2.wait_state(ih, lambda s: s['progress'] >= 1.0 or s['finished'] or s['state'] == 'seeding', 90)
        if not entry:
            fail('leecher session never appeared in /api/swarm', inst2.log_text())
        if entry['progress'] < 1.0 and not entry['finished'] and entry['state'] != 'seeding':
            fail(f'download stalled at state={entry["state"]} progress={entry["progress"]} '
                 f'peers={entry["peers"]} error={entry["error"]}', inst2.log_text())
        ok(f'leecher state={entry["state"]} progress={entry["progress"]} '
           f'downloaded={entry["downloaded"]}/{entry["total"]}')

        print('[9] verify SHA-256 of every downloaded file', flush=True)
        content = Path(body['content_path'])
        deadline = time.time() + 20
        while time.time() < deadline:
            dl_tree = tree_digest(content) if content.exists() else {}
            if dl_tree and all((content / p).stat().st_size == (src / p).stat().st_size for p in src_tree):
                break
            time.sleep(0.25)
        if not content.exists():
            fail(f'download folder missing: {content}', inst2.log_text())
        dl_tree = tree_digest(content)
        for rel, digest in sorted(src_tree.items()):
            got = dl_tree.get(rel)
            if got is None:
                fail(f'missing downloaded file: {rel}', json.dumps(sorted(dl_tree), indent=2))
            if got != digest:
                fail(f'hash mismatch for {rel}: source {digest} != downloaded {got}')
            print(f'  {rel}\n    source {digest}\n    leech  {got}', flush=True)
        extra = sorted(set(dl_tree) - set(src_tree))
        if extra:
            fail(f'downloaded unexpected files: {extra}')
        ok(f'all {len(src_tree)} files match the source SHA-256')

        print('[10] regression: trailing-slash route must not 404', flush=True)
        st, body = inst1.req('POST', '/api/swarm/seed/', {'source': str(src), 'name': 'midas-e2e'})
        if st == 404:
            fail('POST /api/swarm/seed/ returned 404 (route bug back?)', json.dumps(body))
        if st != 409:
            fail(f'trailing-slash seed returned {st}, expected 409 (already active)', json.dumps(body))
        ok('POST /api/swarm/seed/ reached the handler (409 duplicate, not 404)')

        print('[11] regression: unknown torrent still 404s with a clear error', flush=True)
        st, body = inst2.req('POST', '/api/swarm/leech', {'torrent': 'does-not-exist'})
        if st != 404 or 'Torrent not found' not in json.dumps(body):
            fail(f'unknown torrent returned {st}', json.dumps(body))
        ok('unknown torrent -> 404 Torrent not found')

        print('[12] status endpoints report real state on both instances', flush=True)
        for inst in (inst1, inst2):
            st, body = inst.req('GET', '/api/swarm/status')
            if st != 200:
                fail(f'{inst.name}: /api/swarm/status returned {st}', json.dumps(body))
            for s in body['sessions']:
                if s['state'] == 'unknown':
                    fail(f'{inst.name}: session {s["infohash"]} still reports state unknown', json.dumps(s, indent=2))
            ok(f'{inst.name}: {body["count"]} session(s) with real state '
               f'({", ".join(s["state"] for s in body["sessions"])})')

        print('[13] filename-based seed + DELETE (the path the web page uses)', flush=True)
        st, body = inst1.req('DELETE', f'/api/swarm/{ih}')
        if st != 200:
            fail(f'DELETE /api/swarm/<ih> returned {st}', json.dumps(body))
        ok('DELETE stopped the seed session')
        st, body = inst1.req('POST', '/api/swarm/seed', {'torrent': f'{ih}.torrent'})
        if st != 201:
            fail(f'seed by torrent filename returned {st}, expected 201', json.dumps(body))
        ok(f'seed by filename 201, infohash {body["infohash"]}')
        entry = inst1.wait_state(ih, lambda s: s['state'] == 'seeding' and s['seeding'], 40)
        if not entry or entry['state'] == 'unknown':
            fail('re-seed by filename never reached state=seeding', inst1.log_text())
        ok(f're-seed state={entry["state"]} progress={entry["progress"]}')

        print(f'\nPASS: {len(PASSES)} checks in {time.time() - started:.1f}s', flush=True)
        return 0
    except AssertionError:
        print('\nFAILED', flush=True)
        print('--- instance seed log ---\n' + inst1.log_text(), flush=True)
        print('--- instance leech log ---\n' + inst2.log_text(), flush=True)
        return 1
    finally:
        for inst in (inst1, inst2):
            inst.stop()


if __name__ == '__main__':
    sys.exit(main())
