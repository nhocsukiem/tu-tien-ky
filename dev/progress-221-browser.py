from pathlib import Path
import runpy
qa=runpy.run_path('dev/browser-qa.py')
cmd=qa['command'];check=qa['check'];out=Path('art-review/v221').resolve()
try:
 cmd('open','http://127.0.0.1:8220/?progress-221')
 cmd('set','viewport','1024','768')
 check('B1/S2 seclusion, actual delta, suspended clock',"""
 $('nameIn').value='Minh';$('rAuto').click();$('rGo').click();stopAuto();
 Object.assign(S,{realm:5,life:4000,m:5000,fails:1,demon:1,qi:168599,mult:1.7,restM:0,rolling:false,paused:false,ev:null,pT:1e6,evT:1e6,bdp:{2:3,5:1}});
 applyTheme('light');$('reduceFx').checked=false;render();
 const oldQi=S.qi; $('bYear10').click();
 check(fxBusy && S.fails===1 && S.demon===0,'rest state');
 check($('fxl').textContent.includes(fmtNum(oldQi)+' → '+fmtNum(S.qi)) && S.log[0].t.includes('Bế quan'),'receipt');
 const age0=S.m,q0=S.qi;await new Promise(r=>setTimeout(r,1100));check(S.m===age0&&S.qi===q0,'result timer');
 """)
 cmd('screenshot',str(out/'retreat-ledger.png'))
 check('B8 stale pill cancel, confirm and persisted grade',"""
 S.paused=true;fxClose();$('bBag').click();
 const details=[...$('bagl').querySelectorAll('details')].find(d=>d.textContent.includes('Bỏ đan hết công dụng'));
 details.open=true;details.querySelector('button').click();check(!$('cf').hidden,'confirm');$('cfn').click();check(S.bdp[2]===3,'cancel');
 details.querySelector('button').click();$('cfy').click();check(!S.bdp[2]&&S.bdp[5]===1 && !load().bdp[2],'discard');closeBag();
 """)
 check('S3 actual success result and acknowledgment remain paused',"""
 S.boost=1;S.insightRealm=S.realm;S.qi=need();S.paused=false;S.hurt=0;S.dead=false;S.tl=false;$('reduceFx').checked=true;render();
 const random=Math.random;Math.random=()=>0.01;try{$('bBreak').click();await new Promise(r=>setTimeout(r,250));}finally{Math.random=random}
 check(S.realm===6 && S.paused,'success');const m=S.m,q=S.qi;await new Promise(r=>setTimeout(r,1050));check(m===S.m&&q===S.qi,'result');
 if(!$('fx').hidden)$('fxok').click();await new Promise(r=>setTimeout(r,1050));check(m===S.m&&q===S.qi,'after closure');
 """)
 print(cmd('errors'))
finally:cmd('close')
