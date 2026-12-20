"""Optional browser acceptance run. Run from the repository root."""
import os
import secrets
import subprocess
from playwright.sync_api import sync_playwright

password = secrets.token_hex(24)
mock_maps = os.environ.get('NORDX_TEST_MAPS') == '1'
server = subprocess.Popen(['node', 'scripts/demo-server.js'], stdout=subprocess.PIPE,
                          env=dict(os.environ, DEMO_PASSWORD=password, GOOGLE_MAPS_BROWSER_KEY='intercepted-browser-test' if mock_maps else ''), text=True)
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
        page.goto(origin + '/projects/1/survey')
        page.select_option('#tool','calibration')
        page.fill('#metres','100')
        canvas = page.locator('#drawing')
        bounds = canvas.bounding_box()

        def point(x,y):
            canvas.click(position={'x':x*bounds['width']/1200,'y':y*bounds['height']/800})

        for tool, points in [('calibration',[(300,100),(900,100)]),
                             ('fence',[(300,100),(900,100),(900,700),(300,700)]),
                             ('cable',[(600,400),(300,400),(300,100)])]:
            page.select_option('#tool',tool)
            for x,y in points:
                point(x,y)
        page.select_option('#tool','cameras')
        for i,(x,y,kind,heading,angle) in enumerate([(300,100,'Thermal',0,45),(900,700,'Thermal',180,45),
                                                    (300,700,'PTZ',270,45),(900,100,'Panoramic',90,180)]):
            page.fill('#label',devices[i])
            page.select_option('#kind',kind)
            page.fill('#heading',str(heading))
            page.fill('#angle',str(angle))
            page.fill('#range','60')
            point(x,y)
        page.select_option('#tool','notes')
        point(500,300)
        page.fill('#noteText','Check gate clearance')
        page.click('#noteDialog button[value=save]')
        page.click('#undo')
        assert not page.locator('#noteList p').count()
        page.click('#redo')
        page.select_option('#tool','strokes')
        canvas.scroll_into_view_if_needed()
        box=canvas.bounding_box()
        page.mouse.move(box['x']+140,box['y']+180)
        page.mouse.down()
        page.mouse.move(box['x']+230,box['y']+260,steps=10)
        page.mouse.up()
        page.click('#saveSurvey')
        page.get_by_text('Saved revision 1').wait_for()
        page.reload()
        page.get_by_text('Calibrated ·',exact=False).first.wait_for()
        assert 'Check gate clearance' in page.inner_text('#noteList')
        assert page.eval_on_selector('#survey','el => JSON.parse(el.dataset.state).drawing.strokes.length')==1
        print(page.inner_text('#metrics'))
        assert '400.0 m' in page.inner_text('#metrics')
        assert page.locator('#schedule p').count()==4
        page.locator('#survey').screenshot(path='docs/screenshots/survey.png')
        delivery = '/projects/1/delivery'
        post(delivery+'/quotes',dict(expires='2099-01-01',terms='Simulation only. No commercial offer.'))
        post(delivery+'/quotes/1',dict(decision='Accepted',evidence='Simulated acceptance'))
        post(delivery+'/orders',dict(item=1,supplier='Demo',po='SIM-1',ordered=1,received=1,expected=''))
        assert page.goto(origin+delivery).ok
        for i in range(1,19):
            route='/projects/1/tasks/'+str(i)
            post(route+'/assign',dict(owner=1,due='2028-01-01'))
            form=page.request
            if i<=9:
                post(route,dict(state='Done',reason='Simulated installation',minutes=45))
            else:
                response=form.post(origin+route,data=dict(state='Done',minutes=30,reason='Simulation only',
                    checks=['Mounting and labels','Power and connectivity','Configuration and function','Evidence reviewed']),
                    headers={'x-csrf-token':token},max_redirects=0)
                assert response.status==302, response.text()
                post(delivery+'/assets',dict(device=i-9,serial='SIM-'+str(i),location='Demo site',
                     installed='2025-01-01',warranty='',due='2028-01-01'))
        assert page.goto(origin+delivery).ok
        assert 'SIM-18' in page.inner_text('main')
        pdf=page.request.get(origin+'/projects/1/handover')
        assert pdf.body().startswith(b'%PDF')
        print('Handover PDF bytes',len(pdf.body()))
        for route, shot in [('/projects/1','workspace'),('/projects','dashboard'),('/engineering','engineering')]:
            assert page.goto(origin + route).ok
            print(shot, page.evaluate('performance.getEntriesByType("navigation")[0].domContentLoadedEventEnd'))
            page.screenshot(path='docs/screenshots/'+shot+'.png')
        page.set_viewport_size({'width':390,'height':844})
        for route in ['/projects','/projects/1','/projects/1/edit','/engineering']:
            assert page.goto(origin + route).ok
            assert page.evaluate('document.documentElement.scrollWidth<=390'), route
        page.screenshot(path='docs/screenshots/mobile.png')
        if mock_maps:
            from map_smoke import check_map
            page.set_viewport_size({'width':1440,'height':960})
            check_map(page,origin)
        chrome.close()
finally:
    server.terminate()
    server.wait()
