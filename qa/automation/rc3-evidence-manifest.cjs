'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os'),cp=require('node:child_process');
const root=path.resolve(__dirname,'../..');
const commit=JSON.parse(fs.readFileSync(path.join(root,'qa/golden/v2.5.1/draft-rules.json'),'utf8')).sourceCommit;
const currentHead=cp.execFileSync('git',['-c','safe.directory=E:/New folder/AAAAA/tu-tien-ky','rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();
const records=[
  ['rc2 natural first verifier','qa/evidence/production-acceptance/rc2-natural-play-60min-resume/result.json','FAIL_VERIFIER_SAVE_SAME'],
  ['rc2 natural final','qa/evidence/production-acceptance/rc2-natural-play-60min-reverified/result.json','PASS'],
  ['rc2 natural final checks','qa/evidence/production-acceptance/rc2-natural-play-60min-reverified/verification.json','PASS'],
  ['rc1 strict differences','qa/evidence/production-acceptance/rc1-golden/differences.json','FAIL_HISTORICAL_STRICT'],
  ['rc1 classification','qa/evidence/production-acceptance/rc1-golden/classification.json','REVIEWED'],
  ['rc11 event origin','qa/evidence/production-acceptance/rc1-golden/event-origin.json','PASS'],
  ['rc11 source origin','qa/evidence/production-acceptance/rc1-golden/protected-source-origin.json','PASS'],
  ['rc11 resolution','qa/evidence/production-acceptance/rc11-golden/resolution.json','REVIEWED'],
  ['rc11 resolution rows','qa/evidence/production-acceptance/rc11-golden/resolution.csv','REVIEWED_39'],
  ['rc11 source review','qa/evidence/production-acceptance/rc11-golden/source-review.csv','REVIEWED_10'],
  ['rc11 candidate row summary','qa/RC1.1-GOLDEN-RESOLUTION.csv','REVIEWED_39'],
  ['rc11 candidate source summary','qa/RC1.1-SOURCE-REVIEW.csv','REVIEWED_10'],
  ['rc12 draft verification','qa/evidence/production-acceptance/rc12-golden/verification.json','DRAFT_VERIFIED_NOT_FROZEN'],
  ['rc31 full node HTTP','qa/evidence/production-acceptance/regression/full-node-rc31-final.tap','FAIL_202_OF_214'],
  ['rc31 targeted HTTP','qa/evidence/production-acceptance/regression/targeted-node-rc31.tap','FAIL_16_OF_21'],
  ['rc31 targeted HTTP queue 128','qa/evidence/production-acceptance/regression/targeted-node-http-backlog-rc31.tap','PASS_21_OF_21'],
  ['rc31 targeted file','qa/evidence/production-acceptance/regression/targeted-node-file-rc31.tap','PARTIAL_19_OF_21'],
  ['rc31 world p9 file','qa/evidence/production-acceptance/regression/world-p9-file-rc31.tap','PASS_2_OF_2'],
  ['rc31 full node file','qa/evidence/production-acceptance/regression/full-node-rc31-file.tap','NOT_RUN'],
  ['rc31 full node HTTP queue 128','qa/evidence/production-acceptance/regression/full-node-rc31-http-backlog.tap','PASS_214_OF_214'],
  ['rc31 phase0','qa/evidence/production-acceptance/rc31-final-phase0/summary.json','PASS_219_OF_219'],
  ['rc31 browser matrix raw','qa/evidence/production-acceptance/rc31-browser-matrix/results.json','PARTIAL_6_PASS_4_BROWSER_LAUNCH_FAIL'],
  ['rc31 browser matrix classified','qa/evidence/production-acceptance/rc31-browser-matrix/summary.json','PARTIAL_6_PASS_4_BLOCKED'],
  ['rc31 browser matrix complete','qa/evidence/production-acceptance/rc31-browser-matrix-complete/results.json','PASS_10_OF_10'],
  ['rc31 Firefox mobile screenshot','qa/evidence/production-acceptance/rc31-browser-matrix-complete/Firefox-390x844.png','PASS_VISUAL_SAMPLE'],
  ['rc31 WebKit mobile screenshot','qa/evidence/production-acceptance/rc31-browser-matrix-complete/WebKit-390x844.png','PASS_VISUAL_SAMPLE'],
  ['rc31 Chromium mobile screenshot','qa/evidence/production-acceptance/rc31-browser-matrix/Chromium-390x844.png','PASS_VISUAL_SAMPLE'],
  ['rc31 Chrome desktop screenshot','qa/evidence/production-acceptance/rc31-browser-matrix/Chrome-1280x800.png','PASS_VISUAL_SAMPLE'],
  ['rc31 single writer','qa/evidence/production-acceptance/rc31-single-writer/single-writer.json','PASS_3_OF_3'],
  ['rc31 asset paths','qa/evidence/production-acceptance/rc3-assets/results.json','PASS'],
  ['rc31 rights literal','qa/evidence/production-acceptance/rc31-rights-audit.json','FAIL_13_SHA'],
  ['rc31 rights line ending analysis','qa/evidence/production-acceptance/rc31-rights-audit-explained.json','PASS_CONTENT_112'],
  ['rc31 JavaScript syntax','qa/evidence/production-acceptance/rc31-syntax.json','PASS_61'],
  ['rc3 historical audit','qa/evidence/production-acceptance/rc3-historical-audit.json','REVIEWED_53_ORIGINAL_MISSING'],
  ['rc3 balance proposal probe','qa/evidence/production-acceptance/rc3-balance-proposal-probe.json','PASS_5_OF_5_PROPOSAL_NOT_FROZEN'],
  ['rc33 balance 4800 lives','qa/evidence/production-acceptance/rc33-balance/v251-paired-4800.json','PASS_6_OF_6'],
  ['rc33 balance exact replay','qa/evidence/production-acceptance/rc33-balance/v251-paired-4800-replay.json','PASS_EXACT_REPLAY'],
  ['rc33 V242 invariants','qa/evidence/production-acceptance/rc33-balance/invariants-v242.log','PASS'],
  ['rc33 golden pre-freeze','qa/evidence/production-acceptance/rc33-golden-replay-pre-freeze/verification.json','PASS_APPROVED_TARGETS_NOT_FROZEN'],
  ['rc33 golden frozen','qa/evidence/production-acceptance/rc33-golden-frozen/verification.json','PASS_FROZEN_6000_ATTEMPTS']
];
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const archivePath=path.resolve(root,'..','tu-tien-ky-rc3-raw-70ce8b8-20261208-v2.zip');
if(!fs.existsSync(archivePath))throw new Error('RC3 archive missing: '+archivePath);
const verification=JSON.parse(cp.execFileSync('python',['-c',
  "import zipfile,pathlib,sys,hashlib,json; root=pathlib.Path(sys.argv[2]); a=pathlib.Path(sys.argv[1]); z=zipfile.ZipFile(a); expected={p.relative_to(root).as_posix():p for p in (root/'qa/evidence/production-acceptance').rglob('*') if p.is_file()}; names=set(z.namelist()); bad=[n for n,p in expected.items() if n in names and hashlib.sha256(z.read(n)).digest()!=hashlib.sha256(p.read_bytes()).digest()]; print(json.dumps({'entries':len(names),'currentFiles':len(expected),'missing':len(set(expected)-names),'extra':len(names-set(expected)),'memberHashMismatch':len(bad),'crcBad':z.testzip()}))",
  archivePath,root],{cwd:root,encoding:'utf8'}));
if(verification.missing||verification.extra||verification.memberHashMismatch||verification.crcBad||verification.entries!==verification.currentFiles)throw new Error('RC3 archive verification failed: '+JSON.stringify(verification));
const archive={path:archivePath,sha256:sha(fs.readFileSync(archivePath)),bytes:fs.statSync(archivePath).size,verifiedAt:new Date().toISOString(),verification,candidateGitScope:false};
const files=records.map(([name,localPath,result])=>{const abs=path.join(root,localPath),exists=fs.existsSync(abs),archived=exists&&localPath.startsWith('qa/evidence/production-acceptance/');return {name,localPath,result:exists?result:'NOT_RUN',commit,environment:{platform:process.platform,arch:process.arch,node:process.version,os:os.release(),server:'127.0.0.1:8765 where HTTP is specified'},timestamp:exists?fs.statSync(abs).mtime.toISOString():null,archivePath:archived?archivePath:null,archiveMemberPath:archived?localPath:null,archiveStatus:archived?'VERIFIED':'NOT_ARCHIVED',sha256:exists?sha(fs.readFileSync(abs)):null,bytes:exists?fs.statSync(abs).size:null}});
const report=fs.readFileSync(path.join(root,'qa/GAME-PRODUCTION-ACCEPTANCE-REPORT.md'),'utf8');
const links=[...report.matchAll(/evidence\/production-acceptance\/[^)\s`]+/g)].map(m=>m[0].replace(/[',.]+$/,''));
const missingHistoricalEvidence=[...new Set(links)].filter(p=>!fs.existsSync(path.join(root,'qa',p))).sort();
const localArchives=['PRODUCTION-HARDENING-PLAN.zip','qa/evidence/hardening-p5/single-writer-post-overlay.zip']
  .filter(p=>fs.existsSync(path.join(root,p))).map(localPath=>{const abs=path.join(root,localPath);return {localPath,sha256:sha(fs.readFileSync(abs)),bytes:fs.statSync(abs).size,contentsStatus:'ENTRY_NAMES_AUDITED_ONLY',candidateGitScope:false}});
const previewCheckpoint={candidateCommit:'21861c7f58e111b7423a9e788dff86416c250824',deploymentId:'dpl_GqdnCg4TNHTs8kCrzqZqtZPUSyJf',immutableUrl:'https://tu-tien-3eqhpkwd5-lam-ngo.vercel.app/',environment:'Preview; Vercel SSO protected; no Production domain',evidenceType:'Vercel get_deployment metadata and authenticated CUA browser observations in this chat; no raw RC4 file archived',archiveStatus:'NOT_ARCHIVED',gates:{rc41:'PASS_READY_EXACT_CANDIDATE_SHA',rc42:'PARTIAL_HTTPS_VERSION_VISIBLE_ASSETS_ZERO_CONSOLE_ERRORS_CACHE_HEADERS_NOT_RUN',rc43:'PARTIAL_RELOAD_AND_TWO_TAB_WRITER_TRANSFER_PASS_MIGRATION_OFFLINE_NOT_RUN',rc44:'PARTIAL_SMOKE_PASS_ROLLBACK_COMPATIBILITY_NOT_RUN'},limitation:'Direct unauthenticated HTTP returned SSO 302. Auto-review rejected temporary share-link creation because it could bypass Preview access protection; no bypass was created.'};
const manifest={manifestVersion:3,generatedAt:new Date().toISOString(),timezone:'Asia/Bangkok',sourceCommit:commit,sourceBranch:'dev/v2.5.1-world-exploration',manifestGenerationHead:currentHead,candidateCommit:previewCheckpoint.candidateCommit,archiveStatus:'VERIFIED_OUTSIDE_REPOSITORY',archive,files,localArchives,missingHistoricalEvidence,previewCheckpoint,note:'Raw RC3 evidence is archived outside the repository. The 53 historical originals remain absent; related fresh evidence is not reconstruction. RC4 UI observations are not members of the RC3 archive.'};
fs.writeFileSync(path.join(root,'qa/RC3-EVIDENCE-MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({records:files.length,present:files.filter(x=>x.sha256).length,missingHistorical:missingHistoricalEvidence.length}));
