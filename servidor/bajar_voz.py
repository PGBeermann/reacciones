"""Descarga el modelo de voz, verifica su huella y extrae solo lo necesario."""
import hashlib, io, os, tarfile, urllib.request
V = "es_MX-claude-high"
u = f"https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-piper-{V}.tar.bz2"
b = urllib.request.urlopen(u, timeout=300).read()
if hashlib.sha256(b).hexdigest() != "ec33fb689c248fe64810aab564cba97babf0f506672cfd404928d46e751a4721": raise SystemExit("El modelo de voz descargado no es el esperado")
t = tarfile.open(fileobj=io.BytesIO(b), mode="r:bz2"); os.makedirs("/m", exist_ok=True)
for n in (V + ".onnx", V + ".onnx.json"):
    open("/m/" + n, "wb").write(t.extractfile(f"vits-piper-{V}/{n}").read())
