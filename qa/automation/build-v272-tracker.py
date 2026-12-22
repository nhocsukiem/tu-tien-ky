"""Keep independent QA decisions separate from this release's developer checks."""
import csv
from pathlib import Path

root = Path(__file__).resolve().parents[2]
source = root / 'qa/evidence/v272-release/independent-matrix.csv'
target = root / 'qa/V272-FINAL-QA-001-083.csv'

updates = {
    'QA-060': ('DEVELOPER VERIFIED FIXED', 'Actual event choice: one journal row and one qi reward in Chromium, WebKit, Chrome and Edge; quality-local.json'),
    'QA-076': ('DEVELOPER VERIFIED FIXED IN TESTED EVENT', 'Light-theme natural event definition triggered in browser; heading and labels visible; quality-local.json and screenshots'),
    'QA-079': ('DEVELOPER VERIFIED FIXED IN TESTED EVENT', 'Actual seclusion event definition, default/hover/focus/active probability contrast; quality-local.json'),
}
new = [
    ('QA-080', 'World save version error in English', 'DEVELOPER VERIFIED FIXED', 'Four browser channels; invalid import preserves both save slots; quality-local.json'),
    ('QA-081', 'Light-theme event probability contrast', 'DEVELOPER VERIFIED FIXED IN TESTED EVENT', 'Four browser channels; default/hover/focus/active probability labels >=4.5:1; quality-local.json'),
    ('QA-082', 'Selected seclusion speed unclear', 'DEVELOPER VERIFIED FIXED', 'Four browser channels; x1/x2/x5 unique visual and aria-pressed; quality-local.json'),
    ('QA-083', 'Disabled Start action unclear', 'DEVELOPER VERIFIED FIXED', 'Four browser channels at 320x568; disabled button and nearby reason visible; quality-local.json'),
]
with source.open(encoding='utf-8-sig', newline='') as handle:
    rows = list(csv.DictReader(handle))
assert len(rows) == 79
with target.open('w', encoding='utf-8', newline='') as handle:
    writer = csv.writer(handle, lineterminator='\n')
    writer.writerow(['ID', 'Summary', 'Independent status at acceptance', 'Developer final check', 'Evidence', 'Remaining limitation'])
    for row in rows:
        status, evidence = updates.get(row['ID'], ('NOT RERUN', row['Evidence']))
        limitation = 'Independent acceptance predates final code change' if row['ID'] in updates else ''
        writer.writerow([row['ID'], row['Summary'], row['Current status'], status, evidence, limitation])
    for issue_id, summary, status, evidence in new:
        writer.writerow([issue_id, summary, 'OPEN IN FOCUSED QA', status, evidence,
                         'Independent retest of final code not available'])
print(f'{target}: {len(rows) + len(new)} issues')
