#!/usr/bin/env python3
"""Ouvre la page livrée dans WebKit (le moteur de Safari, iPhone et iPad compris) et vérifie qu'une partie démarre.
   xvfb-run -a python3 webkit.py <page.html> <image.png> [largeur hauteur] [secondes de jeu]"""
import sys, json, os, time, base64
import gi
gi.require_version('Gtk', '3.0'); gi.require_version('WebKit2', '4.1')
from gi.repository import Gtk, WebKit2, GLib
page, image = os.path.abspath(sys.argv[1]), sys.argv[2]
L, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (800, 450)
duree = float(sys.argv[5]) if len(sys.argv) > 5 else 6
t0 = time.time(); dit = lambda *a: print(f'{time.time() - t0:6.1f} s', *a, flush=True)
f = Gtk.OffscreenWindow() if os.environ.get('HORS') else Gtk.Window(); f.set_default_size(L, H)
r = WebKit2.Settings(); r.set_enable_webgl(True); r.set_enable_write_console_messages_to_stdout(True); r.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.ALWAYS); r.set_allow_file_access_from_file_urls(False)
v = WebKit2.WebView.new_with_settings(r); f.add(v); f.show_all()
def js(code, suite):
    def fini(w, res):
        try: suite(json.loads(w.evaluate_javascript_finish(res).to_string()))
        except Exception as e: suite({'exception': str(e)[:400]})
    v.evaluate_javascript('(() => { try { return JSON.stringify((() => {' + code + '})() ?? null); } catch (e) { return JSON.stringify({ exception: String(e.stack ?? e).slice(0, 400) }); } })()', -1, None, None, None, fini)
ETAT = "const g = globalThis.GENESIS; return { mode: g?.mode, etat: g?.etat, erreur: g?.erreur, image: g?.jeu?.N?._n_numero?.() ?? 0, accueil: (document.querySelector('.accueil:not([hidden])')?.innerText ?? '').replace(/\\s+/g, ' ').slice(0, 220), qualite: g?.qualite, carte: (() => { try { const c = document.createElement('canvas').getContext('webgl2'), x = c?.getExtension('WEBGL_debug_renderer_info'); return c ? c.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : c.RENDERER) : 'pas de WebGL 2'; } catch (e) { return String(e); } })() };"
def photo(suite):
    def fini(w, res):
        try: w.get_snapshot_finish(res).write_to_png(image); dit('image', image)
        except Exception as e: dit('image impossible', e)
        suite()
    v.get_snapshot(WebKit2.SnapshotRegion.VISIBLE, WebKit2.SnapshotOptions.NONE, None, fini)
def attendre(test, puis, n=[0]):
    def lire(e):
        n[0] += 1
        if test(e): dit(e); puis(e)
        elif n[0] > 60: dit('TROP LONG', e); photo(Gtk.main_quit)
        else: GLib.timeout_add(500, lambda: js(ETAT, lire) and False)
    js(ETAT, lire)
def partie(e):
    if 'Commencer' not in e.get('accueil', '') and 'Reprendre' not in e.get('accueil', ''): return photo(Gtk.main_quit)
    js("document.querySelector('button.grand').click(); return 1;", lambda _: attendre(lambda e: e.get('mode') == 'jeu', joue))
def joue(e): GLib.timeout_add(int(duree * 1000), lambda: js(ETAT, lambda a: (dit(a), dit('AVANCE DE', a.get('image', 0) - e.get('image', 0), 'images'), reprendre() if os.environ.get('ETAT') else photo(Gtk.main_quit))) and False)
SUITE = "const g = GENESIS; return { etat: g.etat, carte: g.geo.cle, pos: g.pos?.toArray().map(v => +v.toFixed(1)), dessin: g.fautesGL, noir: g.noir, erreur: g.erreur, ms: Math.round(1000 * g.moyen), qualite: g.qualite, noyau: g.jeu.sorte, stock: g.stock };"
def plus_tard(ms, f): GLib.timeout_add(ms, lambda: f() and False)
def reprendre(): js("const s = atob('" + base64.b64encode(open(os.environ['ETAT'], 'rb').read()).decode() + "'), o = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) o[i] = s.charCodeAt(i); return GENESIS.jeu.reprendre(o);", lambda _: plus_tard(5000, lambda: js('GENESIS.entrees.t = 128; return 1;', lambda _: plus_tard(1200, lambda: js('GENESIS.entrees.t = 0; return 1;', lambda _: plus_tard(1500, lambda: js(SUITE, lambda a: (dit(a), photo(Gtk.main_quit)))))))))
def charge(w, ev):
    if ev == WebKit2.LoadEvent.FINISHED: dit('page chargée'); attendre(lambda e: 'Commencer' in e.get('accueil', '') or 'Reprendre' in e.get('accueil', '') or e.get('erreur'), partie)
v.connect('load-changed', charge); v.connect('web-process-terminated', lambda w, q: (dit('PROCESSUS ARRÊTÉ', q), Gtk.main_quit()))
v.load_uri('file://' + page); GLib.timeout_add_seconds(int(os.environ.get('D', '75')), Gtk.main_quit); Gtk.main()
