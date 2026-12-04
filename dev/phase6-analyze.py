"""Summarize reproducible Phase 6 gameplay simulation; Python stdlib only."""
import collections
import json
import statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
source = ROOT / 'dev/results/local/phase6-simulation.json'
data = json.loads(source.read_text(encoding='utf-8'))
rows = data['rows']
assert len(rows) >= 10000, 'Full simulation required before balance summary'
for row in rows:
    assert row['reached'] == len(row['milestones']), f"milestone count: {row['seed']}"
    assert 0 <= row['bonus'] <= .08 + 1e-12, f"bonus bounds: {row['seed']}"
    assert all(value >= 0 for value in row['counts'].values()), f"negative count: {row['seed']}"
    assert row['counts']['attempts'] == row['counts']['successes'] + row['counts']['failures'], f"attempt tally: {row['seed']}"
    assert row['quality'].get('trucCo', 'pham') in ('pham', 'dia', 'thien'), f"Truc Co grade: {row['seed']}"
    assert row['quality'].get('kimDan', 1) in range(1, 10), f"Kim Dan grade: {row['seed']}"
    assert row['quality'].get('nguyenAnh', 'nguy') in ('nguy', 'chan', 'tuPhu'), f"Nguyen Anh grade: {row['seed']}"
    assert all(earlier['age'] <= later['age'] for earlier, later in zip(row['milestones'], row['milestones'][1:])), f"age order: {row['seed']}"


def mean(values):
    values = list(values)
    return round(statistics.mean(values), 3) if values else None


def summarize(group):
    group = list(group)
    return {
        'n': len(group),
        'truc_co': sum(r['reached'] >= 1 for r in group),
        'kim_dan': sum(r['reached'] >= 2 for r in group),
        'nguyen_anh': sum(r['reached'] >= 3 for r in group),
        'premature_deaths': sum(r['premature'] for r in group),
        'age_truc_co_mean': mean(r['milestones'][0]['age'] for r in group if r['milestones']),
        'age_kim_dan_mean': mean(r['milestones'][1]['age'] for r in group if len(r['milestones']) >= 2),
        'age_nguyen_anh_mean': mean(r['milestones'][2]['age'] for r in group if len(r['milestones']) >= 3),
        'prep_months_mean': mean(r['counts']['prepMonths'] for r in group),
        'cult_months_mean': mean(r['counts']['cultMonths'] for r in group),
        'herbs_used_mean': mean(r['counts']['herbs'] for r in group),
        'stones_used_mean': mean(r['counts']['stones'] for r in group),
        'brews_mean': mean(r['counts']['brews'] for r in group),
        'pills_used_mean': mean(r['counts']['pillsUsed'] for r in group),
        'breakthrough_attempts': sum(r['counts']['attempts'] for r in group),
        'breakthrough_successes': sum(r['counts']['successes'] for r in group),
        'breakthrough_failures': sum(r['counts']['failures'] for r in group),
        'bonus_mean': mean(r['bonus'] for r in group),
        'opportunities_mean': mean(r['counts']['opportunities'] for r in group),
        'truc_co_quality': dict(sorted(collections.Counter(str(r['quality'].get('trucCo', 'unreached')) for r in group).items())),
        'kim_dan_grade': dict(sorted(collections.Counter(str(r['quality'].get('kimDan', 'unreached')) for r in group).items(), key=lambda item: (item[0] == 'unreached', int(item[0]) if item[0].isdigit() else 0))),
        'nguyen_anh_quality': dict(sorted(collections.Counter(str(r['quality'].get('nguyenAnh', 'unreached')) for r in group).items())),
    }


policies = sorted({r['policy'] for r in rows})
roots = ['nguy', 'chan', 'bien-di', 'thien']
summary = {
    'source': str(source.relative_to(ROOT)).replace('\\', '/'),
    'command': 'python dev/phase6-analyze.py',
    'lifetimes': len(rows),
    'by_policy': {p: summarize(r for r in rows if r['policy'] == p) for p in policies},
    'by_policy_root_lifespan': {
        f'{p}/{root}/{"tight" if tight else "normal"}': summarize(
            r for r in rows if r['policy'] == p and r['root'] == root and r['tight'] == tight
        ) for p in policies for root in roots for tight in [False, True]
    },
    'by_policy_root_legacy': {
        f'{p}/{root}/{legacy}': summarize(
            r for r in rows if r['policy'] == p and r['root'] == root and r['legacyStart'] == legacy
        ) for p in policies for root in roots for legacy in [0, 20]
    },
}
index = {(r['policy'], r['root'], r['tight'], r['seed']): r for r in rows}
for legacy in ['legacy-save', 'legacy-no-bonus']:
    differences = []
    for r in rows:
        if r['policy'] != 'fast':
            continue
        other = index[(legacy, r['root'], r['tight'], r['seed'])]
        if {k: v for k, v in r.items() if k != 'policy'} != {k: v for k, v in other.items() if k != 'policy'}:
            differences.append(r['seed'])
    summary[f'fast_vs_{legacy}_mismatches'] = differences[:20]
    summary[f'fast_vs_{legacy}_mismatch_count'] = len(differences)

output = ROOT / 'dev/results/local/phase6-summary.json'
output.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({
    'lifetimes': len(rows),
    'baseline_mismatches': {p: summary[f'fast_vs_{p}_mismatch_count'] for p in ['legacy-save', 'legacy-no-bonus']},
    'policies': {p: {k: summary['by_policy'][p][k] for k in ['nguyen_anh', 'premature_deaths', 'age_truc_co_mean', 'prep_months_mean', 'bonus_mean']} for p in policies},
}, ensure_ascii=False))
