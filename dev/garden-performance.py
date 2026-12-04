"""Measure bounded garden inventory growth and browser work in an isolated QA session."""
import runpy
import json
from pathlib import Path
qa = runpy.run_path(str(Path(__file__).with_name("browser-qa.py")))
cmd = qa["command"]
try:
    cmd("open", "http://127.0.0.1:8220/")
    result = cmd("eval", "--stdin", script="""(async()=>{
      const rows=[];
      const times=(f,n)=>{const out=[];for(let i=0;i<n;i++){const t=performance.now();f();out.push(performance.now()-t)}
        const sort=out.sort((a,b)=>a-b);return {median:sort[Math.floor(n*.5)],p95:sort[Math.ceil(n*.95)-1]}}
      $('nameIn').value='Perf';$('rAuto').click();$('rGo').click();S.paused=true;stopAuto();S.realm=8;
      $('openGarden').click();gardenTab=1;
      const d=LinhDuoc.sync(S);
      for(const count of [1,10000]){
        d.lots=[];S.herb=0;S.hqs=0;
        for(const sp of LinhDuoc.species)for(const age of [100,500,1000])
          for(const q of [0,1,2,3])for(const mut of [false,true])
            LinhDuoc.stock(S,sp.id,age*(sp.realm+1),q,mut,count);
        drawGarden();
        await Promise.all([...$('gardenBody').querySelectorAll('img')].map(im=>im.decode()));
        const stockCount=()=>document.querySelectorAll('#gardenBody details').length;
        if(stockCount()!==24||d.lots.length!==192||S.herb!==192*count)throw Error('lost stock or wrong initial page');
        for(let page=2;page<=8;page++){document.querySelector('.garden-list button').click();
          if(stockCount()!==page*24)throw Error('inaccessible lots on page '+page)}
        const query=document.querySelector('#gardenBody input[type=search]');query.value='Thanh Nguyên';query.dispatchEvent(new Event('input'));
        if(stockCount()!==24||document.querySelector('.garden-list button'))throw Error('filter failed');
        query.value='';query.dispatchEvent(new Event('input'));
        const raw=JSON.stringify(S);
        const jsonBytes=value=>new TextEncoder().encode(JSON.stringify(value)).length;
        const write=times(()=>{if(!save())throw Error('save failed')},31);
        const read=times(()=>{const s=load();if(!s||s.garden.lots.length!==192||s.herb!==192*count)throw Error('round trip')},31);
        const paint=times(()=>{drawGarden();$('gardenBody').getBoundingClientRect()},31);
        rows.push({items:S.herb,lots:d.lots.length,gardenUtf8:jsonBytes(d),wholeUtf8:jsonBytes(S),localStorageUtf16Bytes:raw.length*2,write,read,layout:paint});
      }
      return {rows,viewport:[innerWidth,innerHeight],userAgent:navigator.userAgent}
    })()""")["result"]
    output = Path(__file__).parent / "results/local/garden-browser-performance.json"
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(json.dumps(result, indent=2, ensure_ascii=False), encoding="utf-8")
    print(json.dumps(result, ensure_ascii=False))
finally:
    cmd("close")
