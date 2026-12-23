"""Build and verify the independent V2.8.0 review archive."""
from __future__ import annotations

import hashlib
import http.server
import json
import pathlib
import socketserver
import subprocess
import tempfile
import threading
import zipfile

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "Tham-Uyen-V2.8.0-Final-Acceptance.zip"


def files():
    for name in ("index.html", "privacy.html", "manifest.webmanifest", "vercel.json", "README.md", "CHANGELOG.md", "docs/releases/V2.8.0-RELEASE-CANDIDATE.md"):
        yield ROOT / name
    for folder in ("css", "img", "js"):
        for path in sorted((ROOT / folder).rglob("*")):
            if path.is_file() and "graphify-out" not in path.parts:
                yield path
    for path in sorted((ROOT / "qa/automation").glob("v280-*")):
        if path.is_file():
            yield path
    for name in ("qa/automation/playwright-runtime.cjs", "qa/automation/package.json", "qa/automation/README-v280-review.md", "qa/automation/v272-final-gameplay.cjs"):
        yield ROOT / name
    yield from sorted((ROOT / "qa/fixtures/v272-final").glob("*.json"))
    for folder in ("qa/evidence/v280-rc", "qa/evidence/v280-acceptance"):
        for path in sorted((ROOT / folder).glob("*")):
            if path.is_file() and path.suffix.lower() in (".png", ".json"):
                yield path


def sha(data):
    return hashlib.sha256(data).hexdigest()


def build():
    chosen = {p.relative_to(ROOT).as_posix(): p for p in files()}
    manifest = {name: {"sha256": sha(p.read_bytes()), "bytes": p.stat().st_size} for name, p in chosen.items()}
    metadata = {"release": "v2.8.0-final-acceptance", "decision": "See docs/releases/V2.8.0-RELEASE-CANDIDATE.md for actual verified status", "fileCount": len(chosen), "files": manifest}
    with zipfile.ZipFile(OUTPUT, "w", compression=zipfile.ZIP_DEFLATED, compresslevel=8) as z:
        for name, p in sorted(chosen.items()):
            z.write(p, name)
        z.writestr("PACKAGE-MANIFEST.json", json.dumps(metadata, ensure_ascii=False, indent=2))
    with zipfile.ZipFile(OUTPUT) as z:
        bad = z.testzip()
        if bad:
            raise RuntimeError(f"ZIP CRC failed: {bad}")
        for name, info in manifest.items():
            data = z.read(name)
            if sha(data) != info["sha256"] or len(data) != info["bytes"]:
                raise RuntimeError(f"Manifest mismatch: {name}")
        with tempfile.TemporaryDirectory(prefix="tham-uyen-rc-") as tmp:
            z.extractall(tmp)
            base = pathlib.Path(tmp)
            class Handler(http.server.SimpleHTTPRequestHandler):
                def __init__(self, *args, **kwargs):
                    super().__init__(*args, directory=str(base), **kwargs)
                def log_message(self, *args):
                    pass
            class Server(socketserver.ThreadingTCPServer):
                allow_reuse_address = True
            with Server(("127.0.0.1", 0), Handler) as server:
                thread = threading.Thread(target=server.serve_forever, daemon=True)
                thread.start()
                url = f"http://127.0.0.1:{server.server_address[1]}/"
                result = subprocess.run(["node", str(base / "qa/automation/v280-package-smoke.cjs"), url], cwd=base, text=True, capture_output=True, timeout=90)
                server.shutdown()
                if result.returncode:
                    raise RuntimeError(f"Extraction browser smoke failed:\n{result.stdout}\n{result.stderr}")
                print(result.stdout.strip())
    print(json.dumps({"status": "PASS", "archive": str(OUTPUT), "files": len(chosen), "bytes": OUTPUT.stat().st_size, "sha256": sha(OUTPUT.read_bytes())}))


if __name__ == "__main__":
    build()
