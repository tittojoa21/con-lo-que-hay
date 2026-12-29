"""Genera las imágenes que se ven al compartir un link y los íconos de la app."""
import functools, http.server, io, os, pathlib, threading
from PIL import Image
from playwright.sync_api import sync_playwright

RAIZ = pathlib.Path(__file__).resolve().parent.parent
(RAIZ / 'img/trago').mkdir(parents=True, exist_ok=True)
manejador = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(RAIZ))
manejador.func.log_message = lambda *a: None
servidor = http.server.ThreadingHTTPServer(('127.0.0.1', 0), manejador)
threading.Thread(target=servidor.serve_forever, daemon=True).start()

MOLDE = '''<!doctype html><base href="/"><link rel="stylesheet" href="css/estilos.css"><style>
*{animation:none!important} body{width:1200px;height:630px;overflow:hidden;background:none;padding:0}
.og{width:1200px;height:630px;display:grid;grid-template-columns:1fr 470px;align-items:center;padding:0 40px 0 70px;color:var(--bordo-hondo);
 background:repeating-conic-gradient(from 0deg at 80% 55%,rgb(255 255 255/.24) 0 9deg,transparent 9deg 18deg),var(--c)}
.og h1{font-size:104px;line-height:.95}.og p{font:800 40px/1.1 var(--titulo);margin-top:34px}.og svg{height:570px}
.tapa{position:relative;width:1200px;height:630px;background:var(--bordo)}.tapa h1{position:absolute;left:0;right:0;top:44px;text-align:center;font-size:150px;line-height:1;color:var(--luz)}
.tapa .sol{width:1000px;height:1000px;margin-left:-500px;bottom:-500px}.fila2{position:absolute;bottom:-6px;left:90px;right:90px;display:flex;align-items:flex-end}.fila2 svg{flex:1;height:auto}
</style><body></body>'''

def guardar(pagina, destino, colores=64):
    img = Image.open(io.BytesIO(pagina.screenshot())).convert('RGB')
    img.quantize(colores, dither=Image.Dither.NONE).save(destino, optimize=True)

with sync_playwright() as p:
    ruta = os.environ.get('CHROME')
    nav = p.chromium.launch(executable_path=ruta) if ruta else p.chromium.launch()
    pag = nav.new_page(viewport={'width': 1200, 'height': 630})
    pag.goto(f'http://127.0.0.1:{servidor.server_port}/robots.txt')
    pag.set_content(MOLDE)
    ids = pag.evaluate('''async () => {
      window.D = await import('/js/datos.js'); window.V = await import('/js/dibujos.js');
      await Promise.all([document.fonts.load('800 40px Sansita')]); return D.RECETAS.map(r => r.id) }''')
    for i in ids:
        pag.evaluate('''id => { const r = D.RECETAS.find(x => x.id === id);
          document.body.innerHTML = `<div class="og ${r.sabor}"><div><h1>${r.nombre}</h1><p>Receta paso a paso</p></div>${V.vasoTerminado(r)}</div>` }''', i)
        guardar(pag, RAIZ / f'img/trago/{i}.png')
    pag.evaluate('''async () => { const h = await (await fetch('/index.html')).text();
      const sol = new DOMParser().parseFromString(h, 'text/html').querySelector('.sol').outerHTML;
      document.body.innerHTML = `<div class="tapa">${sol}<h1>Con lo que hay</h1><div class="fila2">${
        ['mojito', 'fernet-con-coca', 'daiquiri-frutilla', 'aperol-spritz', 'sandia-loca'].map(i => V.vasoTerminado(D.RECETAS.find(r => r.id === i))).join('')}</div></div>` }''')
    guardar(pag, RAIZ / 'img/portada.png', 128)
    icono = (RAIZ / 'favicon.svg').read_text().replace(' rx="12"', '', 1)
    for n in (180, 192, 512):
        pag.set_viewport_size({'width': n, 'height': n})
        pag.set_content(f'<style>*{{margin:0}}body{{background:#5a1233}}svg{{display:block;width:76vw;margin:12vw}}</style>{icono}')
        guardar(pag, RAIZ / f'img/icono-{n}.png')
    nav.close()
print(len(ids), 'imágenes')
