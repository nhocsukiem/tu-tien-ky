"""Verify the asset register against local Đạo Cơ files; Python stdlib only."""
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
register = root / 'docs/art/GAME_ASSET_REGISTER.csv'
with register.open(encoding='utf-8-sig', newline='') as stream:
    entries = list(csv.DictReader(stream))
dao = [entry for entry in entries if entry['Tệp'].startswith('img/dao-co/')]
missing = [entry['Tệp'] for entry in dao if not (root / entry['Tệp']).is_file()]
size_mismatch = [entry['Tệp'] for entry in dao if (root / entry['Tệp']).is_file()
                 and (root / entry['Tệp']).stat().st_size != int(entry['Byte'])]
unverified = [entry['Tệp'] for entry in entries if 'chưa xác minh' in entry['Quyền sử dụng'].lower()]
result = {
    'command': 'python dev/phase6-asset-audit.py',
    'registered_assets': len(entries), 'dao_co_assets': len(dao),
    'explicitly_unverified_rights': len(unverified),
    'dao_co_source_rights': 'User-provided PNGs; project use inferred, external redistribution unverified. Animated derivatives inherit source status.',
    'missing': missing, 'size_mismatch': size_mismatch,
}
out = root / 'dev/results/local/phase6-asset-audit.json'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({key: result[key] for key in ['registered_assets','dao_co_assets','explicitly_unverified_rights','missing','size_mismatch']}))
if missing or size_mismatch:
    raise SystemExit(1)
