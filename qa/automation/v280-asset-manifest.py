"""Record optimized, shipped V2.8.0 art without including source PNGs."""
import hashlib, json
from pathlib import Path

repo = Path(__file__).resolve().parents[2]
source = json.loads((repo / 'prototype-v280/assets/v280/manifest.json').read_text(encoding='utf-8'))
assets = []
for entry in source['assets']:
    file = repo / 'img/v280' / (entry['assetId'] + '.jpg')
    assets.append({'assetId': entry['assetId'], 'featureId': entry['featureId'],
                   'category': entry['category'], 'file': 'img/v280/' + file.name,
                   'width': entry['gameDimensions'][0], 'height': entry['gameDimensions'][1],
                   'bytes': file.stat().st_size, 'sha256': hashlib.sha256(file.read_bytes()).hexdigest()})
(repo / 'img/v280/manifest.json').write_text(json.dumps({'version': 'V2.8.0-rc', 'assets': assets}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'{len(assets)} optimized assets; {sum(a["bytes"] for a in assets)} bytes')
