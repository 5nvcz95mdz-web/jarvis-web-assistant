#!/usr/bin/env python3
"""Ouvre la page livrée dans Firefox (protocole WebDriver BiDi, sans dépendance) et vérifie qu'une partie démarre.
   xvfb-run -a -s "-screen 0 1280x800x24 +extension GLX" python3 firefox.py <chemin de firefox> <page.html> <image.png> [réglage=valeur …]   réglages de about:config, ex. privacy.resistFingerprinting=true"""
import sys, os, json, time, subprocess, tempfile, socket, base64, struct, shutil
ff, page, image, regl = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4:]
prof = tempfile.mkdtemp(prefix='ff-', dir=os.environ.get('TMPDIR')); port = 9300 + os.getpid() % 600
with open(prof + '/user.js', 'w') as f:
    for k, v in {'browser.shell.checkDefaultBrowser': 'false', 'datareporting.policy.dataSubmissionEnabled': 'false', 'toolkit.telemetry.enabled': 'false', 'browser.aboutwelcome.enabled': 'false', 'webgl.force-enabled': 'true', 'app.update.enabled': 'false', 'media.autoplay.default': '0', 'remote.active-protocols': '1', **dict(r.split('=', 1) for r in regl)}.items():
        f.write(f'user_pref("{k}", {v});\n')
p = subprocess.Popen([ff, *(['--headless'] if os.environ.get('SANSECRAN') else []), '--no-remote', '--profile', prof, '--remote-debugging-port', str(port), '--width', '800', '--height', '450'], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, env={**os.environ, 'HOME': prof, 'MOZ_WEBRENDER': '0'})
t0 = time.time(); dit = lambda *a: print(f'{time.time() - t0:6.1f} s', *a, flush=True)
class WS:
    def __init__(s, port, chemin):
        for _ in range(100):
            try: s.s = socket.create_connection(('127.0.0.1', port), 5); break
            except OSError: time.sleep(.2)
        s.s.sendall(f'GET {chemin} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {base64.b64encode(os.urandom(16)).decode()}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode()); s.b = b''
        while b'\r\n\r\n' not in s.b: s.b += s.s.recv(4096)
        tete, s.b = s.b.split(b'\r\n\r\n', 1); assert b'101' in tete.split(b'\r\n')[0], tete; s.n = 0; s.s.settimeout(60)
    def lire(s, n):
        while len(s.b) < n:
            d = s.s.recv(65536); assert d, 'fermé'; s.b += d
        r, s.b = s.b[:n], s.b[n:]; return r
    def recevoir(s):
        m = b''
        while True:
            a, b = s.lire(2); l = b & 127
            if l == 126: l = struct.unpack('>H', s.lire(2))[0]
            elif l == 127: l = struct.unpack('>Q', s.lire(8))[0]
            d = s.lire(l)
            if a & 15 in (0, 1): m += d
            if a & 128 and a & 15 in (0, 1): return json.loads(m)
    def envoyer(s, methode, **par):
        s.n += 1; d = json.dumps({'id': s.n, 'method': methode, 'params': par}).encode(); k = os.urandom(4); l = len(d)
        s.s.sendall(bytes([129]) + (bytes([128 | l]) if l < 126 else bytes([254]) + struct.pack('>H', l) if l < 65536 else bytes([255]) + struct.pack('>Q', l)) + k + bytes(c ^ k[i & 3] for i, c in enumerate(d)))
        while True:
            m = s.recevoir()
            if m.get('id') == s.n:
                if m.get('type') == 'error': raise RuntimeError(m.get('message', m))
                return m['result']
            if m.get('method') == 'log.entryAdded' and m['params'].get('level') in ('error', 'warn'): dit('[' + m['params']['level'] + ']', str(m['params'].get('text'))[:300])
try:
    w = WS(port, '/session'); w.envoyer('session.new', capabilities={}); w.envoyer('session.subscribe', events=['log.entryAdded']); c = w.envoyer('browsingContext.getTree')['contexts'][0]['context']
    w.envoyer('browsingContext.setViewport', context=c, viewport={'width': 800, 'height': 450}); w.envoyer('browsingContext.navigate', context=c, url='file://' + os.path.abspath(page), wait='complete'); dit('page chargée')
    js = lambda e: w.envoyer('script.evaluate', expression='JSON.stringify((() => {' + e + '})() ?? null)', target={'context': c}, awaitPromise=False)['result'].get('value')
    ETAT = "const g = globalThis.GENESIS; return { mode: g?.mode, erreur: g?.erreur, image: g?.jeu?.N?._n_numero?.() ?? 0, accueil: (document.querySelector('.accueil:not([hidden])')?.innerText ?? '').replace(/\\s+/g, ' ').slice(0, 220), carte: g?.moteur?.r?.getContext?.()?.getParameter(7937) };"
    def attendre(test, n=80):
        for _ in range(n):
            e = json.loads(js(ETAT) or 'null') or {}
            if test(e): break
            time.sleep(.5)
        dit(e); return e
    e = attendre(lambda e: 'Commencer' in e.get('accueil', '') or 'Reprendre' in e.get('accueil', '') or e.get('erreur'))
    if any(m in e.get('accueil', '') for m in ('Commencer', 'Reprendre')):
        js("document.querySelector('button.grand').click(); return 1;"); a = attendre(lambda e: e.get('mode') == 'jeu'); time.sleep(6); b = attendre(lambda e: True); dit('AVANCE DE', b.get('image', 0) - a.get('image', 0), 'images')
    if os.environ.get('ETAT'):
        js("const s = atob('" + base64.b64encode(open(os.environ['ETAT'], 'rb').read()).decode() + "'), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return GENESIS.jeu.reprendre(o);"); time.sleep(5); js('GENESIS.entrees.t = 128; return 1'); time.sleep(1.2); js('GENESIS.entrees.t = 0; return 1'); time.sleep(1.5)
        dit(js("const g = GENESIS; return { etat: g.etat, carte: g.geo.cle, pos: g.pos?.toArray().map(v => +v.toFixed(1)), dessin: g.fautesGL, noir: g.noir, erreur: g.erreur, ms: Math.round(1000 * g.moyen), qualite: g.qualite, noyau: g.jeu.sorte, stock: g.stock }"))
    open(image, 'wb').write(base64.b64decode(w.envoyer('browsingContext.captureScreenshot', context=c)['data'])); dit('image', image)
except Exception as x: dit('ÉCHEC', type(x).__name__, str(x)[:500])
finally: p.terminate(); p.wait(10); shutil.rmtree(prof, ignore_errors=True)
