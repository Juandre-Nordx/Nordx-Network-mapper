"""Optional browser acceptance run. Run from the repository root."""
import os
import secrets
import subprocess
from playwright.sync_api import sync_playwright

password = secrets.token_hex(24)
server = subprocess.Popen(['node', 'scripts/demo-server.js'], stdout=subprocess.PIPE,
                          env=dict(os.environ, DEMO_PASSWORD=password), text=True)
try:
    origin = 'http://127.0.0.1:' + server.stdout.readline().strip()
    with sync_playwright() as browser:
        chrome = browser.chromium.launch(executable_path='/usr/bin/chromium')
        page = chrome.new_page(viewport={'width': 1440, 'height': 960})
        page.set_default_timeout(5000)
        page.goto(origin + '/login')
        page.fill('[name=email]', 'demo@example.test')
        page.fill('[name=password]', password)
        page.click('form[action="/login"] button')
        token = page.locator('meta[name=csrf-token]').get_attribute('content')

        def post(path, data):
            response = page.request.post(origin + path, form=data, headers={'x-csrf-token': token}, max_redirects=0)
            assert response.status == 302, (path, response.status, response.text()[:120])
            return response.headers['location']

        client = post('/clients', {'name': 'DEMO · Karoo Solar (fictional)'})
        site = post(client + '/sites', {'name': 'Solar farm · 100 m × 100 m'})
        devices = ['Thermal 01', 'Thermal 02', 'PTZ', '180° overview', 'PoE switch', '16-channel NVR',
                   'Router', 'Cabinet', 'Backup power']
        nodes = []
        for i, label in enumerate(devices):
            ip = '192.0.2.' + str(i + 1) if i < 7 else ''
            kind = 'camera' if i < 4 else ['switch', 'nvr', 'router', 'cabinet', 'power'][i-4]
            post(site + '/equipment', {'name': label, 'kind': kind, 'ip': ip})
            nodes.append(dict(id=str(i), label=label, type=kind, ip=ip, x=100+i%4*260, y=100+i//4*220))
        plan = post(site + '/plans', {'name': 'DEMO · Perimeter topology', 'kind': 'network', 'template': 'blank'})
        edges = [dict(**{'from': '4', 'to': str(i)}, masterPort='P'+str(i+1), slavePort='LAN', connectionType='cable')
                 for i in [0, 1, 2, 3, 5, 6]]
        result = page.request.post(origin + plan + '/diagram', data=dict(nodes=nodes, edges=edges),
                                   headers={'x-csrf-token': token})
        assert result.ok, result.text()
        page.goto(origin + site + '/projects/new')
        page.fill('[name=name]', 'Nordx Solar Farm Perimeter Security')
        page.select_option('[name=status]', label='Design in progress')
        page.fill('[name=type]', 'CCTV & network')
        page.fill('[name=scope]', 'Perimeter fencing, cable routes and CCTV. Coverage gaps require field review.')
        page.fill('[name="Selling price ex VAT"]', '45000')
        page.fill('[name=progress]', '20')
        page.select_option('[name=manager]', '1')
        for box in page.locator('input[type=checkbox]').all():
            box.check()
        page.click('button:text("Save project")')
        page.wait_for_url('**/projects/1')
        for label, price in zip(devices+['Consumables', 'Labour'], [7500,7500,'',3800,850,3500,'','','',1200,'']):
            post('/projects/1/items', dict(label=label, quantity=1, cost=str(price),
                 **({'supplied':'yes'} if label=='PTZ' else {})))
        for phase in ['Install', 'Commission', 'Install']:
            post('/projects/1/generate', {'phase': phase})
        page.reload()
        assert 'R24350.00' in page.inner_text('main')
        assert '18' in page.inner_text('#tasks')
        for route, shot in [('/projects/1','workspace'),('/projects','dashboard'),('/engineering','engineering')]:
            assert page.goto(origin + route).ok
            print(shot, page.evaluate('performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd'))
            page.screenshot(path='docs/screenshots/'+shot+'.png')
        page.set_viewport_size({'width':390,'height':844})
        for route in ['/projects','/projects/1','/projects/1/edit','/engineering']:
            assert page.goto(origin + route).ok
            assert page.evaluate('document.documentElement.scrollWidth<=390'), route
        page.screenshot(path='docs/screenshots/mobile.png')
        chrome.close()
finally:
    server.terminate()
    server.wait()
