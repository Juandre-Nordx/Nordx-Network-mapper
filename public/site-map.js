// One north-up ground overlay. Its reference zoom stays fixed as the viewer zooms.
export function siteMap({key,canvas,center,onPin,onError,notify}){
 const container=document.getElementById('map');
 const sheet=document.getElementById('sheet');
 let map,overlay,loading,picking=false,version=0;
 function load(){
   if(!key)return Promise.reject(new Error('Google Maps is not configured.'));
   if(loading)return loading;
   loading=new Promise((resolve,reject)=>{
     const script=document.createElement('script');
     const fail=()=>reject(new Error('Google Maps failed to load. Check connectivity and the browser key.'));
     const timer=setTimeout(fail,20000);
     window.gm_authFailure=()=>{if(!container.hidden)onError('Google Maps rejected the browser key. Check its restrictions and billing.');};
     window.nordxMapsReady=()=>{clearTimeout(timer);resolve(window.google.maps);};
     script.onerror=fail;
     script.src='https://maps.googleapis.com/maps/api/js?loading=async&callback=nordxMapsReady&key='+encodeURIComponent(key);
     document.head.append(script);
   });
   return loading;
 }
 function reset(){
   version++;
   picking=false;
   overlay?.setMap(null);
   overlay=null;
   sheet.append(canvas);
   canvas.removeAttribute('style');
   container.hidden=true;
   sheet.hidden=false;
 }
 async function show(pin,choose){
   reset();
   if(!pin&&!choose)return;
   const request=version;
   picking=choose;
   container.hidden=false;
   sheet.hidden=true;
   try{
     const maps=await load();
     if(request!==version)return;
     const origin=pin?{lat:pin.lat,lng:pin.lng}:center||{lat:-28.48,lng:24.67};
     const zoom=pin?.zoom??(center?18:5);
     if(!map){
       map=new maps.Map(container,{center:origin,zoom,tilt:0,heading:0,mapTypeId:'hybrid',
         mapTypeControlOptions:{mapTypeIds:['roadmap','hybrid','satellite']},
         renderingType:maps.RenderingType.RASTER,streetViewControl:false,fullscreenControl:false,
         rotateControl:false,clickableIcons:false,gestureHandling:'greedy'});
       map.addListener('click',event=>{
         if(!picking||!event.latLng)return;
         const {lat,lng}=event.latLng.toJSON();
         if(map.getZoom()<15||Math.abs(lat)>85)return notify('Zoom in to the site before dropping a pin (level 15 or closer).');
         onPin({lat,lng,zoom:Math.min(22,Math.round(map.getZoom()))});
       });
     }
     map.setCenter(origin);
     map.setZoom(zoom);
     if(choose)return;
     const layer=new maps.OverlayView();
     layer.onAdd=()=>{
       layer.getPanes().overlayMouseTarget.append(canvas);
       maps.OverlayView.preventMapHitsAndGesturesFrom(canvas);
     };
     layer.draw=()=>{
       const projection=layer.getProjection();
       const pos=projection.fromLatLngToDivPixel(new maps.LatLng(origin));
       if(!pos)return;
       const factor=projection.getWorldWidth()/(256*2**zoom);
       Object.assign(canvas.style,{left:(pos.x-600*factor-2)+'px',top:(pos.y-400*factor-2)+'px',
         width:1200*factor+'px',height:800*factor+'px'});
     };
     layer.onRemove=()=>sheet.append(canvas);
     overlay=layer;
     layer.setMap(map);
   }catch(err){
     if(request===version)onError(err.message);
   }
 }
 function go(lat,lng){
   if(!picking)return;
   if(!map)return notify('Wait for the map to finish loading.');
   if(!Number.isFinite(lat)||!Number.isFinite(lng)||Math.abs(lat)>85||Math.abs(lng)>180)
     return notify('Enter a valid latitude and longitude.');
   map.setCenter({lat,lng});
   map.setZoom(18);
 }
 document.getElementById('goTo').onclick=()=>{
   const parts=document.getElementById('coordinates').value.split(',').map(s=>s.trim());
   if(parts.length!==2||parts.includes(''))return notify('Enter latitude, longitude.');
   go(...parts.map(Number));
 };
 document.getElementById('locate').onclick=()=>{
   if(!navigator.geolocation)return notify('Location unavailable. Enter coordinates instead.');
   navigator.geolocation.getCurrentPosition(({coords})=>go(coords.latitude,coords.longitude),
     ()=>notify('Location unavailable. Enter coordinates instead.'),{timeout:10000});
 };
 return {show};
}
