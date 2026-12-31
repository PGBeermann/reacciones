"""Reacciones Químicas - Servicio de voz. Convierte texto en español a MP3 con una voz neuronal Piper.
Solo escucha en 127.0.0.1; nginx lo publica en /voz, limita las peticiones y guarda los audios en caché."""
import os, re, threading, unicodedata
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlsplit, parse_qs
import lameenc
from piper_tts import PiperVoice, SynthesisConfig

VOZ = PiperVoice.load(os.environ.get("VOZ_MODELO", "/opt/voz/es_MX-claude-high.onnx"))
AJUSTE = SynthesisConfig(length_scale=float(os.environ.get("VOZ_RITMO", "1.05")))
MAX = 420                                   # caracteres por frase
PERMITIDO = re.compile(r"^[A-Za-z0-9áéíóúüöñÁÉÍÓÚÜÖÑ¿?¡! .,;:'()-]+$")
CUPO = threading.BoundedSemaphore(int(os.environ.get("VOZ_HILOS", "2")))

# Nombres extranjeros: cómo suenan en su idioma, escritos con los fonemas (AFI) que esta voz pronuncia bien.
# Para agregar uno: "Nombre tal como está en el texto": "fonemas". El acento ˈ va antes de la vocal fuerte.
NOMBRES = {
    # alemán
    "Fritz": "fɾˈits", "Haber": "xˈaβeɾ", "Carl": "kˈaɾl", "Bosch": "bˈoʃ",
    "Döbereiner": "dˈobeɾˌaineɾ", "Lothar": "lˈoːtaɾ", "Meyer": "mˈaiɛɾ", "Albert Einstein": "ˈalbeɾt ˈaɪnʃtaɪn", "Einstein": "ˈaɪnʃtaɪn",
    "Lise": "lˈise", "Meitner": "mˈaitneɾ", "Darmstadt": "dˈaɾmʃtaːt", "Wilhelm": "bˈilxelm", "Röntgen": "rˈœntɡən", "Hesse": "xˈese",
    # francés
    "Chancourtois": "ʃankuɾtwˈa", "Marie": "maɾˈi", "Pierre": "pjˈer", "Curie": "kjuɾˈi",
    "Antoine": "antuˈan", "Lavoisier": "labwasjˈe", "Jean": "ʃˈan", "Perrin": "perˈan",
    # italiano
    "Amedeo": "amedˈeo", "Avogadro": "aβoɣˈaðɾo",
    # inglés
    "Thomson": "tˈomson", "Francis": "fɾˈansis", "Aston": "ˈaston",
    "Newlands": "njˈulands", "Henry": "xˈenɾi", "Moseley": "mˈousli", "Ernest": "ˈeɾnest", "Rutherford": "rˈaðeɾfoɾd", "Lawrence": "lˈoɾəns",
    "Glenn": "ɡlˈen", "Seaborg": "sˈiboɾɡ", "Berkeley": "bˈeɾkli", "Livermore": "lˈibeɾmoɾ", "Tennessee": "tenesˈi",
    # danés, sueco y ruso
    "Niels": "nˈils", "Bohr": "bˈoɾ", "Alfred": "ˈalfɾed", "Nobel": "nobˈel", "Dmitri": "dmˈitɾi", "Mendeléyev": "mendelˈejef",
    "Flerov": "flˈoɾof", "Yuri": "jˈuɾi", "Oganesián": "oɡanesjˈan",
}
RE_NOMBRES = re.compile(r"\b(" + "|".join(sorted(map(re.escape, NOMBRES), key=len, reverse=True)) + r")\b")
_fonemas, MARCA, RE_MARCA = VOZ.phonemize, "Chuchupo", re.compile(r"[ˌˈ]?tʃ[ˌˈ]?utʃ[ˌˈ]?upo")
def fonemas(texto):
    """Pone una palabra de relleno en lugar de cada nombre, para que la frase conserve su ritmo, y luego la cambia por los fonemas del nombre."""
    n = [NOMBRES[x] for x in RE_NOMBRES.findall(texto)]
    if not n: return _fonemas(texto)
    f = ["".join(x) for x in _fonemas(RE_NOMBRES.sub(MARCA, texto))]
    if sum(len(RE_MARCA.findall(x)) for x in f) != len(n): return _fonemas(texto)      # ante la duda, lectura normal
    n = iter(n)
    return [list(RE_MARCA.sub(lambda m: unicodedata.normalize("NFD", next(n)), x)) for x in f]
VOZ.phonemize = fonemas

def mp3(texto):
    cod, salida = None, bytearray()
    for t in VOZ.synthesize(texto, syn_config=AJUSTE):
        if cod is None:
            cod = lameenc.Encoder(); cod.set_bit_rate(56); cod.set_in_sample_rate(t.sample_rate)
            cod.set_channels(t.sample_channels); cod.set_quality(5); cod.silence()
        salida += cod.encode(t.audio_int16_bytes)
        salida += cod.encode(b"\0\0" * int(t.sample_rate * .16))      # pausa entre frases
    return bytes(salida + cod.flush()) if cod else b""

class Peticion(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    def responde(self, estado, cuerpo=b"", tipo="text/plain; charset=utf-8", cache="no-store"):
        self.send_response(estado); self.send_header("Content-Type", tipo); self.send_header("Content-Length", str(len(cuerpo)))
        self.send_header("Cache-Control", cache); self.end_headers(); self.wfile.write(cuerpo)
    def do_GET(self):
        u = urlsplit(self.path)
        if u.path == "/voz/estado": return self.responde(200, b"ok")
        t = " ".join((parse_qs(u.query).get("t") or [""])[0].split())
        if u.path != "/voz" or not t or len(t) > MAX or not PERMITIDO.match(t): return self.responde(400, b"texto no valido")
        if not CUPO.acquire(timeout=8): return self.responde(503, b"ocupado")
        try: a = mp3(t)
        except Exception as e: print("error de voz:", e, flush=True); a = b""
        finally: CUPO.release()
        if not a: return self.responde(500, b"sin audio")
        self.responde(200, a, "audio/mpeg", "public, max-age=2592000, immutable")
    def log_message(self, *a): pass

if __name__ == "__main__":
    mp3("Listo.")                            # deja el modelo caliente
    print("Voz lista", flush=True)
    ThreadingHTTPServer(("127.0.0.1", int(os.environ.get("VOZ_PUERTO", "8090"))), Peticion).serve_forever()
