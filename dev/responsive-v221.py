"""Targeted responsive dashboard tests with Chromium's native tab zoom."""
import argparse
import json
import runpy
import tempfile
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "dev" / "results" / "local" / "art-review" / "v221-responsive"
shared = runpy.run_path(str(ROOT / "dev" / "batch221-browser.py"))
VIEWPORTS = ((1920, 1080), (1600, 900), (1536, 864), (1366, 768),
             (1280, 720), (1024, 768), (768, 1024), (375, 812))
ZOOMS = (0.8, 0.9, 1, 1.1, 1.25, 1.5)
THEMES = ("light", "dark")


def zoom_extension(directory):
    extension = directory / "zoom"
    extension.mkdir()
    (extension / "manifest.json").write_text(json.dumps({
        "manifest_version": 3, "name": "Local responsive test zoom", "version": "1",
        "permissions": ["tabs"], "background": {"service_worker": "zoom.js"},
    }), encoding="utf-8")
    (extension / "zoom.js").write_text("chrome.runtime.onInstalled.addListener(()=>{});", encoding="utf-8")
    return extension


def set_view(page, worker, width, height, zoom, theme):
    page.set_viewport_size({"width": width, "height": height})
    assert worker.evaluate("""async zoom=>{
      const [tab]=await chrome.tabs.query({active:true});
      await chrome.tabs.setZoom(tab.id,zoom);
      return Math.abs((await chrome.tabs.getZoom(tab.id))-zoom)<.005;
    }""", zoom)
    page.wait_for_function("""size=>Math.abs(innerWidth-size[0])<=2 &&
      Math.abs(innerHeight-size[1])<=2""", arg=(width/zoom, height/zoom))
    page.evaluate("""theme=>{
      applyTheme(theme);
      scrollTo(0,0);
    }""", theme)
    assert page.evaluate("document.documentElement.dataset.theme") == theme


def fixture(page, state):
    page.evaluate("""state=>{
      stopAuto();
      clearTimeout(activityToastTimer);
      $('activityToast').textContent='';
      delete S.pillGrades;
      const dense=state==='dense', ascended=state==='ascended';
      Object.assign(S,{m:436,evT:1e8,pT:1e8,paused:true,name:'Nhat Truong',gender:'male',
        root:'Ngụy linh căn (Hỏa, Mộc, Kim, Thủy, Thổ)',tname:'Phàm thể',mult:.6,tl:false,
        realm:ascended?TOP:dense?4:0,life:ascended?99999:dense?2000:120,stone:dense?0:5,
        hurt:dense?2:0,demon:dense?2:0,fails:dense?2:0,heal:0,pill:1,herb:0,hqs:0,alch:0,boost:0,
        ascensionReviewed:ascended,insightRealm:null,bdp:{}});
      S.ee.items={mysterySeed:1,...(dense?{scrollFragment:1}:{})};
      S.qi=dense?need():280;
      S.log=Array.from({length:36},(_,i)=>({
        t:['Ngươi chuyển đến nơi linh khí dày đặc hơn, tu vi ổn định lại. +7 tu vi',
           'Ngươi vận công hấp thụ linh khí tinh thuần, tu vi tăng nhẹ. +10 tu vi',
           'Ngươi nhặt được 1 linh thạch bên đường.',
           'Nghe tin một tông môn nhỏ bị diệt môn, ngươi càng thêm cẩn trọng.'][i%4],c:'g'
      }));
      render();
      scrollTo(0,0);
    }""", state)


def measure(page):
    return page.evaluate("""()=>{
      const q=s=>document.querySelector(s), box=e=>e.getBoundingClientRect();
      const trial=q('#trialPanel'), left=q('.col-left'), right=q('.col-right');
      const grid=q('.layout-grid'), journal=q('.layout-grid .journal'), log=q('#log');
      const buttons=[...trial.querySelectorAll('button,a')].filter(e=>e.getClientRects().length);
      const selector=id=>{
        const select=q(id), label=q('label[for="'+select.id+'"]'), computed=getComputedStyle(select);
        const owner=select.closest('.panel-heading');
        return {label:label.textContent,labels:[...select.options].map(o=>o.textContent), values:[...select.options].map(o=>o.value),
          box:[box(select).width,box(select).height],
          style:['borderRadius','paddingLeft','paddingRight','borderColor','backgroundColor','color','fontFamily','fontSize']
            .map(key=>computed[key]),
          gap:box(select).left-box(label).right, y:box(select).top+box(select).height/2-box(label).top-box(label).height/2,
          heading:owner?.querySelector('h2')?.id||null};
      };
      return {
        css:[innerWidth,innerHeight], desktop:matchMedia('(min-width:860px)').matches,
        layoutOverflow:Math.max(document.documentElement.scrollWidth,grid.scrollWidth+box(grid).left)-innerWidth,
        pageOverflow:document.scrollingElement.scrollHeight-innerHeight,
        columns:[box(journal).bottom,box(trial).bottom,box(right).bottom,box(grid).bottom],
        panels:[left,right,trial].map(e=>[getComputedStyle(e).overflowY,e.scrollHeight-e.clientHeight]),
        internal:[...grid.querySelectorAll('*')].filter(e=>e.getClientRects().length &&
          /^(auto|scroll)$/.test(getComputedStyle(e).overflowY) && e.scrollHeight-e.clientHeight>1).map(e=>e.id||e.className),
        contained:buttons.every(e=>box(e).bottom<=box(trial).bottom+.5 && box(e).right<=box(trial).right+.5 && box(e).left>=box(trial).left-.5),
        buttons:buttons.map(e=>e.id), trialInView:box(trial).bottom<=innerHeight+1,
        journalScroll:log.scrollHeight-log.clientHeight,
        footerGap:box(q('.field-footer')).top-box(grid).bottom,
        selectors:[selector('#expeditionCount'),selector('#alchemyBatch')],
      };
    }""")


def check(data, state, width, height, zoom):
    assert data["layoutOverflow"] <= 1, data
    assert data["contained"] and data["footerGap"] >= -1, data
    assert all(overflow == "visible" and extra <= 1 for overflow, extra in data["panels"]), data
    if state == "ascended":
        assert data["buttons"] == ["journeyRebirth"], data
        return
    assert {"bBreak", "bStone", "bHealS"} <= set(data["buttons"]), data
    if state == "dense":
        assert {"bInsight", "bStudy", "trialExplore", "trialAlchemy"} <= set(data["buttons"]), data
    if data["desktop"]:
        assert max(data["columns"][:3])-min(data["columns"][:3]) <= 1, data
        assert data["internal"] == ["log"] and data["journalScroll"] > 1, data
    else:
        assert not data["internal"] and data["pageOverflow"] > 0, data
    if state == "normal" and zoom == 1 and width >= 1024:
        assert data["trialInView"], data
    explore, brew = data["selectors"]
    assert brew["label"] == "Số lần" and explore["label"] == "Số lượt", data
    assert brew["labels"] == ["×1 lần", "×5 lần", "×10 lần"], data
    assert brew["values"] == explore["values"] == ["1", "5", "10"], data
    assert brew["box"] == explore["box"] and brew["style"] == explore["style"], data
    assert abs(brew["gap"]-explore["gap"]) < .5 and abs(brew["y"]) < 1 and abs(explore["y"]) < 1, data
    assert explore["heading"] == "exploreHeading" and brew["heading"] == "alchemyHeading", data
    assert brew["box"][1] >= (34 if data["desktop"] else 44) - .1, data


def picture(page, directory, name, mobile=False):
    page.locator("#expeditionCount").select_option("10")
    page.locator("#alchemyBatch").select_option("5")
    if mobile:
        for panel, suffix in (("#trialPanel", "trial"), ("#alchemyPanel", "alchemy")):
            page.locator(panel).screenshot(path=directory / f"{name}-{suffix}.png", animations="disabled")
    else:
        page.screenshot(path=directory / f"{name}.png", animations="disabled", full_page=True)


def main(before, directory):
    directory.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp, shared["serving"]() as url, sync_playwright() as pw:
        root = Path(tmp)
        extension = zoom_extension(root)
        with pw.chromium.launch_persistent_context(root / "profile", channel="chromium",
                args=[f"--load-extension={extension}", f"--disable-extensions-except={extension}"],
                reduced_motion="reduce") as context:
            worker = (context.service_workers or [context.wait_for_event("serviceworker")])[0]
            page = context.pages[0]
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
            page.goto(url)
            shared["start"](page)
            print("Chromium " + context.browser.version if context.browser else worker.url, flush=True)
            for theme in THEMES:
                for width, height in ((1920, 948), (1366, 768), (375, 812)):
                    set_view(page, worker, width, height, 1, theme)
                    fixture(page, "normal")
                    data = measure(page)
                    if not before:
                        check(data, "normal", width, height, 1)
                    print(("BEFORE" if before else "AFTER"), theme, width, height, data, flush=True)
                    picture(page, directory, f"{'before' if before else 'after'}-{theme}-{width}x{height}", width<600)
                if before:
                    continue
                for width, height in VIEWPORTS:
                    for zoom in ZOOMS:
                        set_view(page, worker, width, height, zoom, theme)
                        for state in ("normal", "dense"):
                            fixture(page, state)
                            try:
                                check(measure(page), state, width, height, zoom)
                            except AssertionError as error:
                                raise AssertionError((theme,width,height,zoom,state,error.args)) from error
                        assert not errors, errors
                        print(f"[PASS] {theme} {width}x{height} {zoom:.0%} normal/dense", flush=True)
                for width, height in ((1536, 864), (375, 812)):
                    set_view(page, worker, width, height, 1.25, theme)
                    fixture(page, "ascended")
                    check(measure(page), "ascended", width, height, 1.25)
                    print(f"[PASS] {theme} {width}x{height} 125% ascended", flush=True)
                for width, height in ((1536, 864), (375, 812)):
                    set_view(page, worker, width, height, 1, theme)
                    fixture(page, "normal")
                    page.locator("#bStone").evaluate("e=>e.scrollIntoView({block:'center'})")
                    assert page.locator("#bStone").evaluate("""e=>{
                      const r=e.getBoundingClientRect();
                      return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
                    }""")
                    shared["counts"](page, width)
                    print(f"[PASS] {theme} {width}x{height} reachable action and ×1/×5/×10", flush=True)
            assert not errors, errors


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--before", action="store_true", help="Capture the original layout")
    parser.add_argument("--art-dir", type=Path, default=ART)
    args = parser.parse_args()
    main(args.before, args.art_dir)
