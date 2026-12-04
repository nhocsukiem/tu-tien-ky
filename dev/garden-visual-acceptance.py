"""Targeted recording of garden feedback and boundary previews, using a disposable Chrome profile."""
import base64
import itertools
import json
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import time
import urllib.request
import websocket

root = Path(__file__).resolve().parents[1]
out = root / "art-review/linh-duoc/acceptance"
out.mkdir(exist_ok=True)
profile = Path(tempfile.mkdtemp(prefix="ttk-garden-"))
chrome = Path(os.environ["ProgramFiles"]) / "Google/Chrome/Application/chrome.exe"
proc = subprocess.Popen([str(chrome), "--headless=new", "--no-first-run", "--disable-extensions",
                         "--remote-debugging-port=0", "--remote-allow-origins=http://localhost",
                         "--user-data-dir="+str(profile), "http://127.0.0.1:8220/"],
                         stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
seq = itertools.count(1)
try:
    for _ in range(100):
        try:
            port = (profile/"DevToolsActivePort").read_text().splitlines()[0]
            pages = json.load(urllib.request.urlopen("http://127.0.0.1:"+port+"/json/list"))
            target = next(p for p in pages if p["type"]=="page" and "8220" in p["url"])
            break
        except (OSError, StopIteration, IndexError):
            time.sleep(.1)
    ws = websocket.create_connection(target["webSocketDebuggerUrl"], origin="http://localhost", timeout=10)
    def cdp(method, **params):
        ident = next(seq)
        ws.send(json.dumps(dict(id=ident,method=method,params=params)))
        while True:
            reply = json.loads(ws.recv())
            if reply.get("id")==ident:
                assert "error" not in reply, reply
                return reply["result"]
    def js(source):
        r=cdp("Runtime.evaluate",expression=source,returnByValue=True,awaitPromise=True)
        assert "exceptionDetails" not in r,r
        return r["result"].get("value")
    def shot(name):
        data = cdp("Page.captureScreenshot",format="png")["data"]
        (out/(name+".png")).write_bytes(base64.b64decode(data))
    for _ in range(100):
        if js("typeof drawGarden==='function'"): break
        time.sleep(.1)
    js("""$('nameIn').value='Thanh Liên';$('rAuto').click();$('rGo').click();S.paused=true;stopAuto();
        $('openGarden').click();LinhDuoc.sow(S,0,'thanh-nguyen');""")
    for theme,width,height in [('dark',1366,850),('light',390,844)]:
        cdp('Emulation.setDeviceMetricsOverride',width=width,height=height,deviceScaleFactor=1,mobile=False)
        js(f"applyTheme('{theme}'); $('reduceFx').checked=false;")
        js("""if(!S.garden.plots[0])LinhDuoc.sow(S,0,'thanh-nguyen');
          S.garden.liquid=12;S.garden.plots[0].g=17;drawGarden();
          window.btn=p=>[...document.querySelectorAll('.garden-detail button')].find(b=>b.textContent.startsWith(p));
          """)
        assert '+1 tháng' in js("btn('Dưỡng').textContent")
        js("btn('Dưỡng').scrollIntoView({block:'nearest'});btn('Dưỡng').click();")
        js("document.querySelector('.garden-animation img').decode()")
        assert js("document.activeElement.textContent==='Bỏ qua' && document.querySelector('.garden-animation img').naturalWidth>0")
        time.sleep(.35)
        shot(theme+"-nurture")
        js("btn('Bỏ qua').click()")
        assert js("document.activeElement.matches('.plot[aria-pressed=true]')")
        assert js("btn('Đã đạt').disabled && !document.querySelector('.garden-detail').textContent.includes('Có thể chờ thêm')")
        js("btn('Thu hoạch').scrollIntoView({block:'nearest'});btn('Thu hoạch').click()")
        assert js("!!document.querySelector('.harvesting')")
        time.sleep(.35)
        shot(theme+"-harvest")
        time.sleep(1.3)
        assert js("!document.querySelector('.garden-animation') && document.activeElement.matches('.plot[aria-pressed=true]')")
        print("PASS",theme,"capped preview, nursery, skip, harvest, natural timeout, focus",flush=True)
    js("""S.garden.seeds['thanh-nguyen']=1;LinhDuoc.sow(S,0,'thanh-nguyen');
        $('reduceFx').checked=true;drawGarden();btn('Dưỡng').click()""")
    assert js("!document.querySelector('.garden-animation') && document.activeElement.matches('.plot[aria-pressed=true]')")
    print('PASS reduced effects and focus')
finally:
    proc.terminate()
    proc.wait(10)
    shutil.rmtree(profile,ignore_errors=True)
