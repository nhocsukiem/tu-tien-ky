"""Freeze the committed static runtime for the final V2.8 Staging preview."""
import hashlib
import json
import pathlib
import subprocess
from datetime import datetime, timezone

repo = pathlib.Path(__file__).resolve().parents[2]
handoff = repo / 'qa' / 'handoff-v280-final'
payload = handoff / 'payload'
git = ['git', '-c', f'safe.directory={repo.as_posix()}']
commit = subprocess.check_output(git + ['rev-parse', 'HEAD'], cwd=repo, text=True).strip()
parent = subprocess.check_output(git + ['rev-parse', 'HEAD^'], cwd=repo, text=True).strip()
if subprocess.check_output(git + ['status', '--porcelain', '--untracked-files=no'], cwd=repo, text=True).strip():
    raise SystemExit('Tracked source changed after commit')
if payload.exists():
    raise SystemExit(f'Payload already exists: {payload}')
payload.mkdir(parents=True)
tracked = subprocess.check_output(git + ['ls-files', '-z'], cwd=repo).decode('utf-8').split('\0')
runtime = sorted(p for p in tracked if p and (p in ('index.html', 'privacy.html', 'manifest.webmanifest', 'vercel.json') or p.startswith(('css/', 'js/', 'img/'))))
stamp = datetime.now(timezone.utc).isoformat()
candidate = 'v280-final-remediation-' + commit[:8]
rows = []
for name in runtime:
    data = (repo / name).read_bytes()
    target = payload / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(data)
    rows.append({'path': name, 'bytes': len(data), 'sha256': hashlib.sha256(data).hexdigest(),
                 'delivery': 'deployment-config' if name == 'vercel.json' else 'public-runtime'})
source = {'manifestVersion': 1, 'candidateId': candidate, 'commit': commit,
          'parentCommit': parent,
          'packagedAtUtc': stamp, 'trackedRuntimeFiles': len(rows), 'files': rows}
source_bytes = (json.dumps(source, ensure_ascii=False, indent=2) + '\n').encode()
(handoff / 'source-manifest.json').write_bytes(source_bytes)
source_sha = hashlib.sha256(source_bytes).hexdigest()
identity = {'candidateId': candidate, 'commit': commit, 'parentCommit': source['parentCommit'],
            'version': 'v2.8.0', 'sourceManifestSha256': source_sha, 'packagedAtUtc': stamp}
identity_bytes = (json.dumps(identity, ensure_ascii=False, indent=2) + '\n').encode()
(payload / 'remediation-build.json').write_bytes(identity_bytes)
rows.append({'path': 'remediation-build.json', 'bytes': len(identity_bytes),
             'sha256': hashlib.sha256(identity_bytes).hexdigest(), 'delivery': 'public-runtime'})
manifest = {'manifestVersion': 1, 'candidateId': candidate, 'commit': commit,
            'sourceManifestSha256': source_sha, 'publicRuntimeFiles': sum(r['delivery'] == 'public-runtime' for r in rows),
            'deploymentConfigFiles': 1, 'files': sorted(rows, key=lambda r: r['path']),
            'buildTransformation': 'Committed static bytes copied directly; only remediation-build.json added.'}
(handoff / 'payload-manifest.json').write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps({'commit': commit, 'runtimeFiles': len(rows), 'payload': str(payload)}))
