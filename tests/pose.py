"""Run the lesson and check the pose in the published Editor."""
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
    for width in (375,1366):
        page.set_viewport_size({'width':width,'height':850})
        page.goto('http://127.0.0.1:%d/docs/pose/' % server.server_port)
        page.click('#run')
        expect(page.locator('#report')).to_contain_text('5/10')
        expect(page.locator('#examples p')).to_contain_text('10/10')
        page.check('#flip')
        page.click('#run')
        expect(page.locator('#examples tbody tr').first).to_contain_text('進 ×')
        page.uncheck('#flip')
        for mode,score in [('balanced',7),('rule',8)]:
            page.check('input[value='+mode+']')
            page.click('#run')
            expect(page.locator('#report')).to_contain_text(str(score)+'/10')
            expect(page.locator('#examples p')).to_contain_text('0/10')
        expect(page.locator('#reveal')).to_be_disabled()
        page.fill('#reason','見落としが1件')
        page.select_option('#pick','balanced')
        page.click('#reveal')
        expect(page.locator('#finalReport')).to_contain_text('5/6')
        expect(page.locator('#reveal')).to_be_disabled()
        assert page.evaluate('document.documentElement.scrollWidth')<=width
        page.click('#reset')
        expect(page.locator('#history')).to_be_empty()
        expect(page.locator('#reason')).to_have_value('')
    print('lesson OK',flush=True)
    editor=page.locator('a.button').get_attribute('href')
    url=unquote(editor.split('project_url=')[1])
    page.route(url+'*',lambda r:r.fulfill(path=Path('docs/pose/pose.sb3').resolve(),
                                         content_type='application/octet-stream'))
    page.goto(editor,wait_until='domcontentloaded',timeout=90000)
    page.wait_for_function("()=>window.vm?.runtime?.getTargetForStage()?.variables.方式",timeout=90000)
    page.evaluate('window.vm.greenFlag()')
    idle='()=>!window.vm.runtime.threads.some(t=>!t.updateMonitor)'
    page.wait_for_function(idle)
    for key,expected in [('1',[3,3,2,2]),('2',[4,2,1,3]),('3',[6,0,2,2]),('1',[3,3,2,2])]:
        page.evaluate("key=>{window.vm.runtime.startHats('event_whenkeypressed',{KEY_OPTION:key})}",key)
        page.wait_for_function(idle)
        actual=page.evaluate("()=>['待→待','待→進','進→待','進→進'].map(k=>window.vm.runtime.getTargetForStage().variables[k].value)")
        print(key,actual,flush=True)
        assert actual==expected
    browser.close()
