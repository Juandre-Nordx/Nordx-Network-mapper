def check_map(page, origin):
    # Isolated Maps API substitute. No external requests or imagery.
    page.route("https://maps.googleapis.com/**",lambda route: route.fulfill(
        content_type='application/javascript',body="""
        class FakeMap {
          constructor(el,options){this.el=el;this.zoom=options.zoom;this.center=options.center;}
          setZoom(z){this.zoom=z;this.layer?.draw();}
          getZoom(){return this.zoom;}
          setCenter(p){this.center=p;}
          addListener(type,callback){
            this.el.onclick=()=>callback({latLng:{toJSON:()=>this.center}});
          }
        }
        class OverlayView{
          static preventMapHitsAndGesturesFrom(){}
          setMap(map){
            if(!map){this.onRemove();return;}
            this.map=map;map.layer=this;window.testMap=map;
            this.onAdd();this.draw();
          }
          getPanes(){this.map.el.style.position='relative';return {overlayMouseTarget:this.map.el};}
          getProjection(){return {getWorldWidth:()=>256*2**this.map.zoom,
            fromLatLngToDivPixel:()=>({x:this.map.el.clientWidth/2,y:300})};}
        }
        window.google={maps:{Map:FakeMap,OverlayView,LatLng:class {},RenderingType:{RASTER:1}}};
        window.nordxMapsReady();
        """))
    page.on('pageerror', lambda e: print('PAGE ERROR',e))
    page.goto(origin+'/projects/1/survey')
    page.click('#pickMap')
    page.wait_for_function('!!window.google')
    page.fill('#coordinates','-26, 28')
    page.click('#goTo')
    page.once('dialog',lambda dialog: dialog.accept())
    page.click('#map')
    page.wait_for_selector('#map #drawing')
    assert 'Map estimate' in page.inner_text('#metrics')
    page.select_option('#tool','notes')
    page.locator('#drawing').click(position={'x':500,'y':300})
    page.fill('#noteText','Test pole')
    page.click('#noteDialog button[value=save]')
    page.evaluate('testMap.setZoom(17)')
    assert page.locator('#drawing').bounding_box()['width']==604
    page.click('#saveSurvey')
    page.get_by_text('Saved revision 2').wait_for()
    page.reload()
    page.wait_for_selector('#map #drawing')
    assert 'Test pole' in page.inner_text('#noteList')
    assert '-26.000000' in page.inner_text('#pinInfo')
    print('Simulated pin, zoom, note and reload passed')
