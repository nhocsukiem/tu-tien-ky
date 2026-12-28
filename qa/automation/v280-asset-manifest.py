"""Refresh checksums for shipped V2.8.0 art, including approved Đạo Đồ WebPs."""
import hashlib, json
from pathlib import Path

repo = Path(__file__).resolve().parents[2]
source = json.loads((repo / 'img/v280/manifest.json').read_text(encoding='utf-8'))
assets = []
approved_paths = {'path-sword': 'kiem-tu.webp', 'path-body': 'the-tu.webp',
                  'path-magic': 'phap-tu.webp', 'path-pill': 'dan-tu.webp'}
for entry in source['assets']:
    approved = entry['assetId'] in approved_paths
    file = repo / 'img/v280' / (approved_paths[entry['assetId']] if approved else Path(entry['file']).name)
    dimensions = [600, 400] if approved else [entry['width'], entry['height']]
    assets.append({'assetId': entry['assetId'], 'featureId': entry['featureId'],
                   'category': entry['category'], 'file': 'img/v280/' + file.name,
                   'width': dimensions[0], 'height': dimensions[1],
                   'bytes': file.stat().st_size, 'sha256': hashlib.sha256(file.read_bytes()).hexdigest()})
(repo / 'img/v280/manifest.json').write_text(json.dumps({'version': source['version'], 'assets': assets}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'{len(assets)} optimized assets; {sum(a["bytes"] for a in assets)} bytes')
