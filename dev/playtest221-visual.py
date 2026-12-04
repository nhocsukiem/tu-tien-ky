"""Play same controls with real pointer input, in a disposable localhost browser."""
import json, os, runpy
from pathlib import Path
q=runpy.run_path(str(Path(__file__).with_name('browser-qa.py')))
cmd=q['command']; out=q['ROOT']/'art-review'/'v221'
tag=os.environ.get('TTK_CHECK','before')
def js(expr): return cmd('eval','--stdin',script=expr)['result']
try:
 cmd('open','http://127.0.0.1:8220/');cmd('set','viewport','1024','768')
 js("""window.clipAudit=[];for(const fn of ['write','writeText'])if(navigator.clipboard&&typeof navigator.clipboard[fn]==='function')Object.defineProperty(navigator.clipboard,fn,{value:async()=>{clipAudit.push(fn)}});document.addEventListener('copy',()=>clipAudit.push('copy'));const ec=document.execCommand.bind(document);document.execCommand=(name,...args)=>{if(name==='copy'){clipAudit.push('execCopy');return false}return ec(name,...args)};true""")
 cmd('fill','#nameIn','Thanh Vân');cmd('click','#rAuto');cmd('click','#rGo')
 js("S.paused=true;stopAuto();S.evT=9999;S.pT=9999;applyTheme('light');$('reduceFx').checked=true;render();true")
 stats=js("""(()=>{const el=$('bPlant'),s=getComputedStyle(el),r=el.querySelector('strong').getBoundingClientRect();return {button:el.clientWidth,labelWidth:r.width,labelHeight:r.height,lineHeight:s.lineHeight}})()""")
 cmd('screenshot',str(out/(tag+'-desktop.png')))
 js("fxCard({img:'dpOk',lines:['Đã vượt qua lôi kiếp.']});true")
 cmd('hover','#fxok')
 colors=js("""(()=>{const s=getComputedStyle($('fxok'));return [s.color,s.backgroundColor,s.backgroundImage]})()""")
 cmd('screenshot',str(out/(tag+'-continue.png')));cmd('click','#fxok')
 js("S.ee.pending='ee_explore_cave';S.ee.pendingActivity='explore';render();true")
 cmd('click','#evO button:first-child');js("if(!$('fx').hidden)fxClose();S.herb+=6;render();true")
 cmd('click','#bAlch');cmd('click','#cfy')
 assert js("clipAudit.length") == 0
 print(tag,stats,colors,'clipboard writes/copy events',js('clipAudit'),flush=True)
 cmd('set','viewport','375','812');js("applyTheme('dark');if(!$('fx').hidden)fxClose();true")
 cmd('click','#openGarden');cmd('screenshot',str(out/(tag+'-mobile-garden.png')))
finally: cmd('close')
