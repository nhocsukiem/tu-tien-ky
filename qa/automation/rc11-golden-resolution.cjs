'use strict';
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'),out=path.join(root,'qa/evidence/production-acceptance/rc11-golden');
fs.mkdirSync(out,{recursive:true});
const original=require('../evidence/production-acceptance/rc1-golden/classification.json');
const provenance=require('../evidence/production-acceptance/rc1-golden/fingerprint-origin-audit.json');
const protectedOrigin=require('../evidence/production-acceptance/rc1-golden/protected-source-origin.json');
const eventOrigin=require('../evidence/production-acceptance/rc1-golden/event-origin.json');
const independent=require('../../dev/golden/legacy-events-v231.json');
const diffs=require('../evidence/production-acceptance/rc1-golden/differences.json');
const git=(...args)=>cp.execFileSync('git',['-c',`safe.directory=${root.replaceAll('\\','/')}`,...args],{cwd:root,encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim();
const gitRaw=(...args)=>cp.execFileSync('git',['-c',`safe.directory=${root.replaceAll('\\','/')}`,...args],{cwd:root,stdio:['ignore','pipe','ignore']});
const sha256=data=>crypto.createHash('sha256').update(data).digest('hex');
if(sha256(gitRaw('show',`${independent.sourceCommit}:js/events.js`))!==independent.sourceSha256)
  throw new Error('independent event catalog source hash does not match Git');
const matrix=require('node:fs').readFileSync(path.join(root,'docs/releases/V2.5.1-EVENT-MATRIX.csv'),'utf8');
function get(obj,parts){return parts.reduce((value,key)=>value?.[key],obj)}
const details={
  'js/activity-cards.js':['Bế quan giảm modal không cần thiết; batch kiểm writer trước bước tiếp theo.','P5 interaction và P1.1 single-writer trong acceptance report.','Player sees brief activity feedback; stale tab cannot keep batch state.','Scope approved; final regression required'],
  'js/alchemy.js':['25% thêm một gốc từ realm 6; thông báo thăng hạng luyện đan.','V2.4.2-BALANCE-DECISIONS.md, phương án B+C; P5 feedback.','Late-game herb yield can rise by one; formula is already approved.','Approved historical change'],
  'js/assets.js':['Bảy IMG alias cho Đạo Cơ và World Exploration; không đổi bytes asset.','V2.5.1 event matrix và RC2 asset audit.','Scene imagery may change by event; no new asset in this RC.','Scope approved; final asset audit required'],
  'js/bag.js':['Byte-identical to introduction commit b4e6f20.','No new design decision.','No source change since baseline introduction.','Obsolete fingerprint metric'],
  'js/character.js':['newLife khởi tạo Đạo Cơ; stableGain cho trần phạt thường; nhãn số gọn.','V2.4.0 Dao Co release and V2.4.2 approved balance decisions.','Dao Co state and capped ordinary Qi loss; no RC formula change.','Approved historical change'],
  'js/confirm.js':['Byte-identical to introduction commit b4e6f20.','No new design decision.','No source change since baseline introduction.','Obsolete fingerprint metric'],
  'js/fx.js':['Thẻ kết quả transient và focus/accessibility cho Đạo Cơ.','V2.4.0 Dao Co release and P5 cinematic scope.','Visual result card changes; no balance rule change.','Historical scope change; final browser regression required'],
  'js/game.js':['V2.4–V2.5.1 integration: World Exploration, save guards, version and UI. Single MD5 cannot validate each behavior.','V2.5.1-ACCEPTANCE.md, production acceptance P1–P9.','Broad UI/save/event surface; final regression and candidate review required.','BLOCKED pending final regression and PO candidate scope'],
  'js/tribulation.js':['Fresh-session guard and Đạo Cơ result art/history.','P1.1 save integrity and V2.4.0 Dao Co release.','Stale tab stops tribulation; result card reports Dao Co quality.','Historical scope change; final browser regression required'],
  'js/ui-effects.js':['Byte-identical to introduction commit b4e6f20.','No new design decision.','No source change since baseline introduction.','Obsolete fingerprint metric']
};
const fileRows=provenance.rows.filter(r=>original.rows.some(x=>x.kind==='fingerprint'&&x.path===r.file&&x.sourceReview==='Unverified Difference')).map(r=>{
  const history=git('log','--format=%h %s','b4e6f20..HEAD','--',r.file).split(/\r?\n/).filter(Boolean);
  const [rootCause,approvedDesignDecision,playerImpact,classification]=details[r.file];
  return {file:r.file,historicalExpected:r.manifest,currentActual:r.current,atIntroduction:r.atIntroduction,rootCause,sourceCommit:history.length?history:['unchanged since b4e6f20'],approvedDesignDecision,playerImpact,classification,verificationEvidence:['rc1-golden/fingerprint-origin-audit.json',`git diff b4e6f20..HEAD -- ${r.file}`]};
});
const exact=original.rows.filter(r=>r.kind==='exact'&&r.classification==='Unverified Difference');
const protectedEffects={
  calmMind:['Tâm ma được tách khỏi số lần thất bại; tĩnh tâm giảm demon, không xóa fail.','Người chơi không thể xóa lượt thất bại chỉ bằng tĩnh tâm.'],
  restTrack:['Tĩnh dưỡng tích lũy cho demon; không còn giảm fails sau 120 tháng.','Hồi phục tâm ma giữ nguyên quy tắc ba lần thất bại.'],
  canBreak:['Bổ sung điều kiện tham ngộ từ realm 3.','Nút đột phá bị khóa nếu chưa tham ngộ.'],
  healPill:['Đan hồi thương đi qua DanDao dose/đan độc và có thể giảm thương theo bậc.','Hiệu quả thuốc phụ thuộc phẩm và đan độc thay vì luôn chữa hết.'],
  need:['Cho phép truyền state vào công thức need; biểu thức số học giữ nguyên.','Không thay ngưỡng tu vi cho cùng state.'],
  useStone:['Thêm loại nhật ký breakthrough vào lời ghi pháp trận.','Chỉ thay phân loại nhật ký, không đổi giá đá hay +10%.'],
  eatPill:['Tụ Linh Đan chuyển sang DanDao dose, phẩm và đan độc.','Lượng tu vi nhận có thể khác công thức 15% đời cũ theo thuốc/phẩm.']
};
const rows=exact.map(row=>{
  const common={path:row.path,historicalExpected:row.baseline,currentActual:row.current};
  if(row.path.startsWith('protectedSource.')){
    const name=row.path.split('.')[1],origin=protectedOrigin.rows.find(r=>r.name===name);
    if(!origin||!origin.introductionMatchesCurrent||origin.baselineMatchingCommits.length===0)throw new Error(`unresolved protected source ${name}`);
    return {...common,rootCause:`${protectedEffects[name][0]} Strict snapshot captured an older function; current hash already matched at b4e6f20.`,sourceCommit:origin.currentIntroducedBy,approvedDesignDecision:'Historical gameplay release before V2.3.1; no new RC rule decision. V2.5.1 candidate still requires final regression.',playerImpact:protectedEffects[name][1],classification:'Obsolete Test / Metric',verificationEvidence:['rc1-golden/protected-source-origin.json',`git show b4e6f20:${origin.file}`]};
  }
  if(/^(eventData|simpleEvents|passiveEvents)\./.test(row.path)){
    const [group,...parts]=row.path.split('.'),independentActual=get(independent[group],parts);
    if(independentActual!==row.current)throw new Error(`independent event baseline differs: ${row.path}`);
    const eventId=(group==='eventData'?'EV:':group==='simpleEvents'?'EVENTS:':'PASS:')+parts[0];
    if(!matrix.includes(eventId))throw new Error(`event matrix missing ${eventId}`);
    const origin=eventOrigin.rows.find(x=>x.path===row.path);
    if(!origin?.matchesV231At320ce7c||!origin.currentIntroducedBy)throw new Error(`event origin unresolved ${row.path}`);
    const textOnly=row.path.endsWith('.t');
    return {...common,rootCause:'Strict snapshot predates the separately preserved V2.3.1 event catalog; current value matches that catalog exactly.',sourceCommit:origin.currentIntroducedBy,approvedDesignDecision:`V2.5.1-EVENT-MATRIX.csv records ${eventId} as retained legacy event; no separate PO sign-off for this specific hash.`,playerImpact:textOnly?'Historical event wording changed; V2.5.1 players see the wording already present in V2.3.1.':'Historical event implementation changed before V2.3.1; no new RC effect change observed. Review function history for the earlier player impact.',classification:'Obsolete Test / Metric',verificationEvidence:['rc1-golden/event-origin.json','dev/golden/legacy-events-v231.json',`git show ${independent.sourceCommit}:js/events.js`,'docs/releases/V2.5.1-EVENT-MATRIX.csv']};
  }
  if(/^breakthrough\.realm[02]\./.test(row.path)){
    const pPath=row.path.replace(/\.yearsLostOnFailure\.n$/,'.success.p');
    const pRow=diffs.exact.find(x=>x.path===pPath),n=1200;
    const pooled=(pRow.gold+pRow.cur)/2;
    const z=Math.abs(pRow.gold-pRow.cur)/Math.sqrt(2*pooled*(1-pooled)/n);
    if(!Number.isFinite(z)||z>=5||diffs.statistical.some(x=>x.path.startsWith(row.path.split('.').slice(0,3).join('.'))))throw new Error(`breakthrough needs review ${row.path}`);
    return {...common,rootCause:'Strict comparison treats seeded binomial sample count and its derived failure count as exact despite shared RNG stream and order-dependent draws.',sourceCommit:'f9f54d5 (DanDao.breakthroughChance); 90b3872 (CHANCE)',approvedDesignDecision:'V2.3.0 breakthrough formula and V2.4.2 decision preserve existing chance; no new balance target approved.',playerImpact:'Observed sample difference is below 5σ; absolute success-rate target remains unapproved.',classification:'Obsolete Test / Metric',verificationEvidence:['rc1-golden/differences.json','dev/snapshot.js','js/dan-dao.js'],sampleZ:Number(z.toFixed(4))};
  }
  throw new Error(`unresolved row ${row.path}`);
});
if(rows.length!==39||fileRows.length!==10)throw new Error('unexpected review coverage');
const result={head:git('rev-parse','HEAD'),independentEventSource:{commit:independent.sourceCommit,sha256:independent.sourceSha256},rowCount:rows.length,fileCount:fileRows.length,rows,fileRows,decision:'Historical strict snapshot differences resolved as obsolete comparisons; no V2.5.1 balance baseline is frozen.'};
fs.writeFileSync(path.join(out,'resolution.json'),JSON.stringify(result,null,2));
const q=v=>'"'+String(v??'').replaceAll('"','""')+'"';
const columns=['path','historicalExpected','currentActual','rootCause','sourceCommit','approvedDesignDecision','playerImpact','classification','verificationEvidence'];
fs.writeFileSync(path.join(out,'resolution.csv'),[columns.join(','),...rows.map(r=>columns.map(k=>q(Array.isArray(r[k])?r[k].join('; '):r[k])).join(','))].join('\n'));
fs.writeFileSync(path.join(out,'source-review.csv'),['file',...columns.slice(1)].join(',')+'\n'+fileRows.map(r=>['file',...columns.slice(1)].map(k=>q(Array.isArray(r[k])?r[k].join('; '):r[k])).join(',')).join('\n'));
console.log(JSON.stringify({rows:rows.length,files:fileRows.length,classifications:rows.reduce((a,r)=>(a[r.classification]=(a[r.classification]||0)+1,a),{})}));
