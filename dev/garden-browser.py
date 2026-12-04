"""Verify production botanical art and the four garden views in an isolated browser."""
import runpy
from pathlib import Path
qa = runpy.run_path(str(Path(__file__).with_name("browser-qa.py")))
cmd, check, root = qa["command"], qa["check"], qa["ROOT"]
out = root / "art-review" / "linh-duoc"
out.mkdir(exist_ok=True)
try:
    cmd("--allow-file-access", "open", (root/"index.html").as_uri())
    check("game entry and garden", """
      $('nameIn').value='Linh'; $('rAuto').click(); $('rGo').click();
      S.paused=true; stopAuto(); $('openGarden').click();
      check(!$('gardenDialog').hidden,'open'); check(LinhDuoc.sow(S,0,'thanh-nguyen'),'seed');
      S.m+=6; drawGarden(); check(LinhDuoc.stage(S,0).ready,'mature');
      for(const sp of LinhDuoc.species){const im=new Image(); im.src=sp.art; await im.decode();
        check(im.naturalWidth===224 && im.naturalHeight===224,sp.name)}
    """)
    for theme,width in [('dark',1366),('light',390)]:
        cmd('set','viewport',str(width),'820')
        check("representative stocked garden", "if(!LinhDuoc.stage(S,0)){check(LinhDuoc.sow(S,0,'thanh-nguyen'),'second seed'); S.m+=8}\n          if(!S.garden.lots.length)LinhDuoc.stock(S,'hoa-linh-chi',500,2,false,1);\n          if(!S.garden.seeds['thanh-nguyen'])LinhDuoc.reward(S,'seed');\n          drawGarden()")
        for tab in range(4):
            check(f"{theme} view {tab}",f"""
              document.documentElement.dataset.theme='{theme}'; $('gardenTabs').children[{tab}].click();
              await Promise.all([...$('gardenDialog').querySelectorAll('img')].map(im=>im.decode()));
              check($('gardenTabs').children[{tab}].getAttribute('aria-pressed')==='true','tab');
              check(document.documentElement.scrollWidth<=innerWidth,'horizontal overflow')
            """)
            cmd('screenshot',str(out/f'{theme}-{tab}.png'))
        check(f"{theme} nurture and harvest effects", """
          gardenTab=0; gardenSlot=0;
          if(!LinhDuoc.stage(S,0)){check(LinhDuoc.sow(S,0,'thanh-nguyen'),'second seed'); S.m+=8}
          drawGarden();const act=prefix=>[...$('gardenBody').querySelectorAll('button')].find(b=>b.textContent.startsWith(prefix));
          act('Dưỡng ·').click();check(!!document.querySelector('.garden-animation.nurturing img'),'watering art');
          act('Bỏ qua').click();act('Thu hoạch').click();check(!!document.querySelector('.garden-animation.harvesting img'),'reward art');
          act('Bỏ qua').click();check(!LinhDuoc.stage(S,0),'harvest consumed plot');
        """)
    cmd('press','Escape')
    check("escape closes garden", "check($('gardenDialog').hidden,'closed')")
finally:
    cmd('close')
