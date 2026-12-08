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
  ['rc33 golden frozen','qa/evidence/production-acceptance/rc33-golden-frozen/verification.json','PASS_FROZEN_6000_ATTEMPTS'],
  ['rc4 protected Preview asset and cache audit','qa/evidence/production-acceptance/rc4-preview/remote-assets.json','PASS_109_UNIQUE_ASSETS'],
  ['rc4 protected Preview browser regression','qa/evidence/production-acceptance/rc4-preview/staging-regression.json','PASS_4_OF_4'],
  ['rc4 isolated rollback compatibility','qa/evidence/production-acceptance/rc4-preview/rollback-compat.json','PASS_SEMANTIC_32_FIELDS'],
  ['rc4 browser regression script','qa/evidence/production-acceptance/rc4-preview/staging-regression.cjs','REPRODUCIBLE_RAW_TOOL'],
  ['rc4 rollback script','qa/evidence/production-acceptance/rc4-preview/rollback-compat.cjs','REPRODUCIBLE_RAW_TOOL'],
  ['rc5 automated accessibility','qa/evidence/production-acceptance/rc5-accessibility/preview-a11y.json','PASS_AUTOMATED_WITH_CONTRAST_SCOPE'],
  ['rc5 accessibility screenshot','qa/evidence/production-acceptance/rc5-accessibility/world-keyboard.png','PASS_VISUAL_SAMPLE'],
  ['rc5 accessibility script','qa/evidence/production-acceptance/rc5-accessibility/preview-a11y.cjs','REPRODUCIBLE_RAW_TOOL'],
  ['rc5 archive script','qa/evidence/production-acceptance/rc5-accessibility/archive-rc5.py','REPRODUCIBLE_RAW_TOOL'],
  ['rc5 mobile first harness failure','qa/evidence/production-acceptance/rc5-mobile/results-initial.json','FAIL_HARNESS_LAZY_IMAGE_SCOPE'],
  ['rc5 mobile cinematic timing failure','qa/evidence/production-acceptance/rc5-mobile/results-cinematic-timing.json','PARTIAL_5_PASS_1_HARNESS_TIMING_FAIL'],
  ['rc5 mobile six-profile matrix','qa/evidence/production-acceptance/rc5-mobile/results.json','PASS_MOBILE_EMULATION_6_OF_6'],
  ['rc5 mobile new Preview smoke','qa/evidence/production-acceptance/rc5-mobile/results-new-preview.json','PASS_MOBILE_EMULATION_2_OF_2'],
  ['rc5 mobile active cinematic','qa/evidence/production-acceptance/rc5-mobile/cinematic-motion.json','PASS_2_OF_2'],
  ['rc5 synthetic visibility','qa/evidence/production-acceptance/rc5-mobile/background-foreground.json','PASS_2_OF_2_SYNTHETIC'],
  ['rc5 visibility first harness failure','qa/evidence/production-acceptance/rc5-mobile/background-foreground-initial.json','FAIL_HARNESS_KEY_DELETION'],
  ['rc5 complex contrast before fix','qa/evidence/production-acceptance/rc5-accessibility/complex-contrast-before-fix.json','FAIL_LIGHT_BADGE_3_97'],
  ['rc5 complex contrast new Preview','qa/evidence/production-acceptance/rc5-accessibility/complex-contrast.json','PASS_10_OF_10'],
  ['rc5 screen reader attempt','qa/evidence/production-acceptance/rc5-accessibility/screen-reader-attempt.json','BLOCKED_SPOKEN_OUTPUT_NOT_OBSERVABLE'],
  ['rc5 mobile QA script','qa/evidence/production-acceptance/rc5-mobile/mobile-emulation.cjs','REPRODUCIBLE_RAW_TOOL'],
  ['rc5 contrast QA script','qa/evidence/production-acceptance/rc5-accessibility/complex-contrast.cjs','REPRODUCIBLE_RAW_TOOL'],
  ['rc6 production first smoke harness','qa/evidence/production-acceptance/rc6-production/production-smoke-initial.json','PARTIAL_2_PASS_2_HARNESS_BLOCKED'],
  ['rc6 production second smoke harness','qa/evidence/production-acceptance/rc6-production/production-smoke-second.json','PARTIAL_3_PASS_1_HARNESS_DISABLED_CHOICE'],
  ['rc6 production final smoke','qa/evidence/production-acceptance/rc6-production/production-smoke.json','PASS_4_OF_4'],
  ['rc6 production asset and cache','qa/evidence/production-acceptance/rc6-production/production-assets.json','PASS_109_OF_109'],
  ['rc6 production controlled Dao Co','qa/evidence/production-acceptance/rc6-production/production-daoco.json','PASS_CONTROLLED_DAO_CO'],
  ['rc6 production deployment identity','qa/evidence/production-acceptance/rc6-production/release-identity.json','VERIFIED_ROLLBACK_AND_PRODUCTION_SHA'],
  ['rc6 production smoke script','qa/evidence/production-acceptance/rc6-production/production-smoke.cjs','REPRODUCIBLE_RAW_TOOL'],
  ['rc6 production asset script','qa/evidence/production-acceptance/rc6-production/production-assets.cjs','REPRODUCIBLE_RAW_TOOL'],
  ['rc6 production archive script','qa/evidence/production-acceptance/rc6-production/archive-rc6.py','REPRODUCIBLE_RAW_TOOL']
];
const sha=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const archivePath=path.resolve(root,'..','tu-tien-ky-v251-prod-165e400-20261208-v6.zip');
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
const previewCheckpoint={candidateCommit:'21861c7f58e111b7423a9e788dff86416c250824',deploymentId:'dpl_GqdnCg4TNHTs8kCrzqZqtZPUSyJf',immutableUrl:'https://tu-tien-3eqhpkwd5-lam-ngo.vercel.app/',environment:'Preview; Vercel SSO protected; no Production domain',evidenceType:'Vercel deployment metadata, authenticated CUA observations, origin-scoped OIDC requests and Playwright raw results',archiveStatus:'VERIFIED_IN_V5',gates:{rc41:'PASS_READY_EXACT_CANDIDATE_SHA',rc42:'PASS_HTTPS_VERSION_109_UNIQUE_ASSETS_CACHE_HEADERS_ZERO_TEST_ERRORS',rc43:'PASS_LEGACY_PARTIAL_V1_KEY_OFFLINE_RELOAD_TWO_TAB_WRITER',rc44:'PASS_SMOKE_AND_ISOLATED_V250_SAVE_COMPATIBILITY'},security:'CLI vercel curl unexpectedly generated one persistent Automation Protection Bypass secret. It was revoked immediately in Vercel UI; RC5 recheck count 0 and unauthenticated Preview request redirects 302 to SSO. No share link was created.',limits:'Rollback check used an isolated browser context with the existing V2.5.0 Production code and throwaway save; no Production deployment/configuration changed.'};
const rc5Checkpoint={candidateCommit:'180041702ce48d6ad2246a0bb77cd0b2307417cd',deploymentId:'dpl_Bxktfep8gRqBrcft3fJJRVtsZSXa',immutableUrl:'https://tu-tien-50uyx2eo2-lam-ngo.vercel.app/',checkpointHead:currentHead,gates:{rc51:'PASS_CSS_ONLY_DELTA_FROM_FROZEN_GOLDEN; NEW_PREVIEW_READY_EXACT_SHA',rc52:'PASS_MOBILE_EMULATION_6_OF_6_OLD_CANDIDATE_AND_2_OF_2_NEW_PREVIEW; PHYSICAL_NOT_RUN_ACCEPTED_LIMIT',rc53:'PASS_AUTOMATED_KEYBOARD_NAMES_REDUCED_MOTION_AND_COMPLEX_CONTRAST_10_OF_10; SCREEN_READER_BLOCKED_SPEECH_NOT_OBSERVABLE',rc54:'TECHNICAL_GO_AUTOMATED_SCOPE; PRODUCTION_NO_GO_PENDING_SCREEN_READER_DECISION_AND_PO'},security:'Vercel project SSO all_except_custom_domains; bypass enabled false, count 0; direct unauthenticated new immutable Preview request 302 to SSO with HSTS.',limits:'Mobile emulation is a Product Owner-approved release gate, not physical-device testing. Headless tab switching did not produce hidden visibility; a synthetic visibilitychange save/resume test passed 2/2. Narrator launched, but spoken output could not be captured or verified.'};
const productionCheckpoint={integratedMainCommit:'165e400edcf72a54a8a1d3bf7c06060759414c2d',candidateRuntimeCommit:rc5Checkpoint.candidateCommit,deploymentId:'dpl_2JM2aS9T2PEtifAY6rdCT5YtkETH',productionUrl:'https://tu-tien-ky-omega.vercel.app/',rollbackCommit:'cc828a578b95701ae4a0f536188da79d9cdaa1bb',rollbackDeploymentId:'dpl_5T8ELVpM8fh5yMnXHcp3Xtanw4a1',gates:{rc61:'PASS_CANDIDATE_CHECKPOINT_GOLDEN_RIGHTS_SECRETS_SCOPE',rc62:'PASS_FAST_FORWARD_MAIN_REMOTE_VERIFIED_RUNTIME_TREE_EQUALS_CANDIDATE',rc63:'PASS_GIT_PRODUCTION_READY_165E400_EXISTING_DOMAINS',rc64:'PASS_4_OF_4_BROWSER_SMOKE_109_OF_109_ASSETS_DAO_CO_CONTROLLED'},limits:'Production browser tests used disposable contexts only. Initial smoke harness attempts and final PASS retained. Final documentation-only commit may produce a later equivalent Production deployment; verify that deployment SHA and runtime tree before tag.'};
const manifest={manifestVersion:7,generatedAt:new Date().toISOString(),timezone:'Asia/Bangkok',sourceCommit:commit,sourceBranch:'main',manifestGenerationHead:currentHead,candidateCommit:rc5Checkpoint.candidateCommit,archiveStatus:'VERIFIED_OUTSIDE_REPOSITORY',archive,priorArchiveSha256:{v1:'773b979c97ca977f9cec7fe9a6cc1a07cdd5da101cbefdb0c83bcf36ac9197ff',v2:'7745fe2ddb497b2a0c70c9a5d716de848d1553c1876af76b025ea26d1dcf95a3',v3:'c3fab6e7e92e635a8835a98c00bf1bf218c3327ea16824c39582f3146ea3b307',v4:'f840cd5d1501e3c93b3614e2549ac0cd46b3c804b8e1d09bf6647d44d2a5c375',v5:'060185252a51e391d8a4d878e253b89b8d236845cf0d9e773d19636f6cc5e8e9'},files,localArchives,missingHistoricalEvidence,previewCheckpoint,rc5Checkpoint,productionCheckpoint,note:'Raw RC3–RC6 evidence is archived outside the repository. The 53 historical originals remain absent; related fresh evidence is not reconstruction. OIDC token, CLI project link and local env file are excluded.'};
fs.writeFileSync(path.join(root,'qa/RC3-EVIDENCE-MANIFEST.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify({records:files.length,present:files.filter(x=>x.sha256).length,missingHistorical:missingHistoricalEvidence.length}));
