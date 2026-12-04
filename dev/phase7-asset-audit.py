"""Audit the complete runtime image inventory with Python stdlib only."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
with (root / 'docs/art/GAME_ASSET_REGISTER.csv').open(encoding='utf-8-sig', newline='') as stream:
    rows = list(csv.DictReader(stream))
registered = {row['Tệp'].replace('\\', '/') for row in rows}
actual = {p.relative_to(root).as_posix() for p in (root / 'img').rglob('*') if p.is_file()}
missing = sorted(registered - actual)
unregistered = sorted(actual - registered)
size_mismatch = sorted(row['Tệp'] for row in rows
                       if row['Tệp'] in actual and
                       (root / row['Tệp']).stat().st_size != int(row['Byte']))
source_text = '\n'.join(p.read_text(encoding='utf-8', errors='replace')
                        for pattern in ('*.html', 'css/*.css', 'js/*.js')
                        for p in root.glob(pattern))
explicit_unused = sorted(asset for asset in actual if asset not in source_text)
large = sorted(({'path': asset, 'bytes': (root / asset).stat().st_size}
                for asset in actual if (root / asset).stat().st_size > 500_000),
               key=lambda row: -row['bytes'])
unverified = [row['Tệp'] for row in rows if 'chưa xác minh' in row['Quyền sử dụng'].lower()]
report = {
    'command': 'python dev/phase7-asset-audit.py',
    'actual_files': len(actual), 'registered_files': len(rows),
    'total_bytes': sum((root / asset).stat().st_size for asset in actual),
    'missing_registered': missing, 'unregistered': unregistered,
    'size_mismatch': size_mismatch,
    'not_explicitly_referenced': explicit_unused,
    'not_explicitly_referenced_note': 'Potentially used through runtime-composed paths or CSS; review manually before removal.',
    'over_500kb': large,
    'unverified_redistribution_rights': len(unverified),
}
out = root / 'dev/results/local/phase7-asset-audit.json'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False, indent=2))
if missing or unregistered or size_mismatch:
    raise SystemExit(1)
