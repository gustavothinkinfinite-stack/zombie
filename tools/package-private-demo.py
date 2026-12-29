#!/usr/bin/env python3
"""Package a private static demo, without source docs, tests, player data or credentials."""
import argparse, hashlib, json, pathlib, re, zipfile
from html.parser import HTMLParser
from urllib.parse import urlsplit, unquote

ROOT=pathlib.Path(__file__).resolve().parents[1]
EXTS={".svg",".png",".jpg",".jpeg",".webp",".avif",".gif",".woff",".woff2",".ttf",".ogg",".mp3",".wav",".mp4",".webm"}
MANIFEST="MANIFEST_SHA256.json"
WIN=b'''@echo off\r\ncd /d "%~dp0"\r\nwhere py >nul 2>&1\r\nif %errorlevel%==0 (py -3 start_demo.py) else (python start_demo.py)\r\nif errorlevel 1 pause\r\n'''
LAUNCH='''from pathlib import Path
import http.server, webbrowser, os
os.chdir(Path(__file__).resolve().parent)
try:
    server=http.server.ThreadingHTTPServer(("127.0.0.1",4173),http.server.SimpleHTTPRequestHandler)
except OSError:
    print("El puerto local 4173 está ocupado. Cerrá la demo anterior y volvé a intentar.")
    raise SystemExit(1)
print("Crónicas de París: http://127.0.0.1:4173/ — cerrá esta ventana al terminar.")
webbrowser.open("http://127.0.0.1:4173/")
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
'''.encode('utf-8')
README='''# Crónicas de París — demo privada

Descomprimí todo el ZIP en una carpeta. En Windows, hacé doble clic en INICIAR_DEMO.bat.
Requiere Python 3. También podés abrir una terminal y ejecutar:
  python start_demo.py
El navegador abre http://127.0.0.1:4173/. Sólo tu computadora puede acceder al servidor.
La partida se guarda localmente; no se comparte con Hostinger. Conservá el mismo puerto
para continuar la partida local y utilizá Descargar partida antes de limpiar el navegador.
Esta copia es de desarrollo y no contiene datos de jugadores ni documentación interna.
No compartir sin autorización del propietario.
'''.encode('utf-8')
class Entry(HTMLParser):
    def __init__(self): super().__init__(); self.names=set()
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        url=a.get("src") if tag=="script" else a.get("href") if tag=="link" and "stylesheet" in a.get("rel","").split() else None
        if not url: return
        u=urlsplit(url)
        if u.scheme or u.netloc: raise ValueError("External executable/stylesheet not packaged: "+url)
        rel=pathlib.PurePosixPath(unquote(u.path))
        if rel.is_absolute() or ".." in rel.parts: raise ValueError("Unsafe entrypoint resource: "+url)
        if rel.suffix in {".js",".css"}: self.names.add(rel.as_posix())

def digest(b): return hashlib.sha256(b).hexdigest()
def collect(revision):
    names={"index.html"}
    p=Entry();p.feed((ROOT/"index.html").read_text(encoding="utf8")); names.update(p.names)
    # The demo preserves editable original JavaScript sources as well as
    # generated entry bundles; they are not extra browser requests.
    manifest=ROOT/"entry-bundles.json"
    if manifest.is_file():
        entry=json.loads(manifest.read_text(encoding="utf8"))
        groups=entry["groups"]
        if entry["schema"]!=1 or {g["file"] for g in groups}!={n for n in p.names if n.endswith(".js")}:
            raise ValueError("Mismatched bundle entrypoint manifest")
        sources=[n for g in groups for n in g["sources"]]
        if len(sources)!=len(set(sources)) or any(not re.fullmatch(r"vtm-[a-z0-9-]+\.js",n) or n.startswith("vtm-bundle-") for n in sources):
            raise ValueError("Unsafe or duplicate bundle source")
        names.add("entry-bundles.json"); names.update(sources)
    # Keep original PNG sources in GitHub; the runtime-only demo can use the
    # matching WebP when the entrypoint scripts/styles do not reference PNG.
    runtime_text="\n".join((ROOT/n).read_text(encoding="utf8") for n in sorted(names))
    excluded=[]
    for folder in ("assets","art-prototype"):
        for f in (ROOT/folder).rglob("*"):
            if f.is_file() and f.suffix.lower() in EXTS:
                name=f.relative_to(ROOT).as_posix()
                if name.startswith(("art-prototype/characters/avatar-prototype/","art-prototype/characters/avatar-rig-source/","art-prototype/urban-source/","art-prototype/interiors/study-concepts/","art-prototype/interiors/study-source/","art-prototype/interiors/venue-source/","art-prototype/interiors/shop-source/","art-prototype/civilian-source/")):
                    if "avatar-prototype/" in runtime_text or "avatar-rig-source/" in runtime_text or "urban-source/" in runtime_text or "study-concepts/" in runtime_text or "study-source/" in runtime_text or "venue-source/" in runtime_text or "shop-source/" in runtime_text or "civilian-source/" in runtime_text: raise ValueError("Prototype unexpectedly referenced at runtime: "+name)
                    excluded.append(name)
                    continue
                if folder=="art-prototype" and f.suffix.lower()==".png" and (f.with_suffix(".webp").is_file() or f.name=="four-direction-concept.png") and f.name not in runtime_text:
                    excluded.append(name)
                    continue
                names.add(name)
    data={}
    for name in sorted(names):
        f=(ROOT/name).resolve()
        if ROOT not in f.parents or not f.is_file():raise ValueError("Missing/unsafe asset: "+name)
        data[name]=f.read_bytes()
    data.update({"INICIAR_DEMO.bat":WIN,"start_demo.py":LAUNCH,"LEEME.txt":README})
    record={"revision":revision,"scope":"static demo only; no player storage or private documentation","excludedSourceDuplicates":sorted(excluded),"files":{k:{"sha256":digest(v),"bytes":len(v)} for k,v in sorted(data.items())}}
    data[MANIFEST]=(json.dumps(record,ensure_ascii=False,sort_keys=True,indent=2)+"\n").encode()
    return data

def create(output,revision):
    data=collect(revision)
    with zipfile.ZipFile(output,"w",compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
        for n,b in sorted(data.items()):
            info=zipfile.ZipInfo(n,date_time=(1980,1,1,0,0,0));info.external_attr=0o100644<<16
            z.writestr(info,b,compress_type=zipfile.ZIP_DEFLATED,compresslevel=9)
    output.with_suffix(output.suffix+".sha256").write_text(digest(output.read_bytes())+"  "+output.name+"\n")
    verify(output,None)
    print("Private demo ZIP",len(data),"files",output.stat().st_size,"bytes",digest(output.read_bytes()))

def verify(zpath,extract):
    with zipfile.ZipFile(zpath) as z:
        names=z.namelist();assert len(set(names))==len(names)
        manifest=json.loads(z.read(MANIFEST))
        assert set(names)==set(manifest["files"])|{MANIFEST}
        for n in names:
            rel=pathlib.PurePosixPath(n)
            assert not rel.is_absolute() and ".." not in rel.parts
            assert not any(part.startswith(".") for part in rel.parts)
            assert rel.parts[0] not in {"docs","tests","tools"}
            if n==MANIFEST:continue
            b=z.read(n);record=manifest["files"][n]
            assert len(b)==record["bytes"] and digest(b)==record["sha256"],n
        if extract:
            extract.mkdir(parents=True,exist_ok=True)
            if any(extract.iterdir()):raise ValueError("Extraction directory must be empty")
            for name in names:
                dst=extract/name;dst.parent.mkdir(parents=True,exist_ok=True);dst.write_bytes(z.read(name))
        print("Verified manifest",manifest["revision"],len(names),"files")

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--output",type=pathlib.Path);parser.add_argument("--revision",default="development")
    parser.add_argument("--verify",type=pathlib.Path);parser.add_argument("--extract",type=pathlib.Path)
    a=parser.parse_args()
    if a.output:create(a.output,a.revision)
    elif a.verify:verify(a.verify,a.extract)
    else:parser.error("provide --output or --verify")
if __name__=="__main__":main()
