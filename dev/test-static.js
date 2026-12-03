'use strict';
// Static rules for the FUTURE Event Engine files. The legacy js/events.js is intentionally NOT covered:
// legacy gameplay (calmMind, healPill, restTrack, breakthrough) keeps its S.fails behavior.
// Approved restrictions: the new engine never reads or writes S.fails, never kills, never touches breakthrough/realm/reincarnation.
const fs=require('fs'),path=require('path');
const ROOT=path.resolve(__dirname,'..');
const RULES=[['S.fails / fails (never read or write)',/\bfails\b/],['die(',/\bdie\s*\(/],['breakthrough(',/\bbreakthrough\s*\(/],['reborn(',/\breborn\s*\(/],
  ['tribulation(',/\btribulation\s*\(/],['calmMind / restTrack',/\b(calmMind|restTrack)\b/],['assigns S.dead',/\bS\.dead\s*=[^=]/],['assigns S.realm',/\bS\.realm\s*[-+*\/]?=[^=]/]];
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'').replace(/(^|[^:'"])\/\/.*$/gm,'$1');
const scan=code=>RULES.filter(([n,re])=>re.test(strip(code))).map(r=>r[0]);
let pass=0,fail=0;const ok=(n,c,x)=>{c?pass++:fail++;console.log('  ['+(c?'OK':'FAIL')+'] '+n+(x?'  '+x:''))};
console.log('1. The rule engine itself (self-test with in-memory samples: it must catch violations and not cry wolf)');
ok('catches "S.fails--"',scan('function f(){S.fails--}').indexOf(RULES[0][0])>=0);
ok('catches a read: "if(S.fails>0)"',scan('if(S.fails>0){}').length>0);
ok('catches die(), breakthrough(), reborn(), tribulation(), calmMind, restTrack',['die("x")','breakthrough()','reborn()','tribulation()','calmMind()','restTrack(1)'].every(c=>scan(c).length>0));
ok('catches assignments to S.dead and S.realm (including +=)',scan('S.dead=true').length>0&&scan('S.realm+=1').length>0&&scan('S.realm = 3').length>0);
ok('does NOT flag harmless look-alikes: failsafe, S.dead===true, S.realm>=3, S.realm===3, text in comments',
  scan('const failsafe=1;if(S.dead===true&&S.realm>=3&&S.realm===3){}').length===0&&scan('// S.fails die() breakthrough()\n/* reborn() */ var x=1').length===0);
console.log('2. Files covered');
const files=fs.readdirSync(path.join(ROOT,'js')).filter(f=>/^(event-.*|events-.*|status|chains)\.js$/.test(f));
console.log('  engine files present today: '+(files.length?files.join(', '):'none (the Event Engine is not implemented in Phase 0, so this lint is armed but has nothing to scan yet)'));
files.forEach(f=>{const v=scan(fs.readFileSync(path.join(ROOT,'js',f),'utf8'));ok(f+' respects the restrictions',v.length===0,v.join('; '))});
ok('the legacy js/events.js is deliberately excluded from this lint',!files.includes('events.js'));
console.log('\nstatic tests: '+pass+' passed, '+fail+' failed');process.exit(fail?1:0);
