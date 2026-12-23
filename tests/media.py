import http.server
import threading
from pathlib import Path
from urllib.parse import unquote
from playwright.sync_api import sync_playwright, expect

server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(locale='ja-JP')
    for width in (320,1366):
        page.set_viewport_size({'width':width,'height':850})
        page.goto('http://127.0.0.1:%d/docs/media/' % server.server_port)
        page.select_option('#angle','90')
        page.select_option('#shift','20')
        expect(page.locator('#coords')).to_contain_text('(20, 40)')
        page.click('#bench')
        expect(page.locator('#cost')).to_contain_text('ms')
        page.evaluate("""Object.defineProperty(navigator,'mediaDevices',{configurable:true,
          value:{getUserMedia:async()=>{throw Error('denied')}}})""")
        page.click('#camera')
        expect(page.locator('#status')).to_contain_text('許可なし')
        page.click('#start')
        page.keyboard.press('1')
        page.select_option('#mode','flat')
        page.click('#start')
        page.click('[value=B]')
        expect(page.locator('#totals')).to_contain_text('平行　1 / 1')
        expect(page.locator('#history li')).to_have_count(2)
        page.click('#clear')
        expect(page.locator('#history li')).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth')<=width
    editor=page.locator('a.go').get_attribute('href')
    url=unquote(editor.split('project_url=')[1])
    page.route(url+'*',lambda r:r.fulfill(path=Path('docs/media/light.sb3').resolve(),content_type='application/octet-stream'))
    page.goto(editor,wait_until='domcontentloaded',timeout=90000)
    page.wait_for_function("()=>window.vm?.runtime?.getSpriteTargetByName('灯り')",timeout=90000)
    page.evaluate('window.vm.greenFlag()')
    idle='()=>!window.vm.runtime.threads.some(t=>!t.updateMonitor)'
    page.wait_for_function(idle)
    for key,x,size in [('1',80,100),('2',40,50),('3',80,100),('',80,100),('',40,50)]:
        page.evaluate("""key=>{const vm=window.vm.runtime
            if(key) vm.startHats('event_whenkeypressed',{KEY_OPTION:key})
            else vm.startHats('event_whenthisspriteclicked',{},vm.getSpriteTargetByName('灯り'))
        }""",key)
        page.wait_for_function(idle)
        result=page.evaluate("()=>{const t=window.vm.runtime.getSpriteTargetByName('灯り');return [t.x,t.size]}")
        print(key,result,flush=True)
        assert result==[x,size]
    browser.close()
