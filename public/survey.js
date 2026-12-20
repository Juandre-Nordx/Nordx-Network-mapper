import {siteMap} from './site-map.js';
import {distance,measure,gaps,surveyScale} from './measure.js';
const el=id=>document.getElementById(id);
const saved=JSON.parse(el('survey').dataset.state);
let revision=saved?.revision||0;
let data;
const canvas=el('drawing'),ctx=canvas.getContext('2d');
const history=[],future=[];
const message=text=>el('message').textContent=text;
const number=id=>Number(el(id).value);
const radians=angle=>angle*Math.PI/180;
const editable=el('survey').dataset.edit==='true';
const tool=el('tool');
const empty=()=>({background:null,pin:null,metres:0,calibration:[],fence:[],cable:[],cameras:[],notes:[],strokes:[]});
let picking=false;
const map=siteMap({notify:message,key:el('survey').dataset.key,canvas,center:JSON.parse(el('survey').dataset.center),
 onError:text=>{
   if(picking){picking=false;background();render();}
   else if(data.pin){
     map.show(null,false);
     render();
   }
   message(text);
 },onPin:pin=>replaceSheet({pin})});
function replaceSheet(settings){
 const marked=data.pin||['calibration','fence','cable','cameras','strokes','notes'].some(k=>data[k].length);
 if(marked&&!confirm('Start a new drawing here? Saving it will replace the current survey. Undo restores the previous drawing before you leave.')){
   el('background').value=data.pin?'map':data.background||'';
   return;
 }
 checkpoint();
 data={...empty(),...settings};
 picking=false;
 tool.value='strokes';
 background();
 render();
}
function updateTool(){
 const mapped=!!data.pin;
 tool.querySelector('[value=pan]').hidden=!mapped;
 tool.querySelector('[value=calibration]').hidden=mapped;
 if(mapped&&tool.value==='calibration'||!mapped&&tool.value==='pan')tool.value='strokes';
 el('known').hidden=mapped||tool.value!=='calibration';
 el('camera').open=tool.value==='cameras';
 canvas.style.pointerEvents=mapped&&(!editable||tool.value==='pan')?'none':'auto';
 el('hint').textContent=editable?({
   pan:'Drag to move the map. Use the map controls to zoom.',
   strokes:'Drag to sketch. Lift your finger or mouse to finish a line.',
   notes:'Click anywhere on the drawing to add a numbered note.',
   calibration:'Select two points on a flat plan, then enter the known distance in metres.',
   fence:'Click corners in order. The last point connects to the first.',
   cable:'Click along the cable route to add bends.',
   cameras:'Set the camera details, then click to place it.'
 })[tool.value]:'Read-only survey';
}
function editNote(p,index){
 const dialog=el('noteDialog');
 dialog.returnValue='';
 el('noteText').value=p.text||'';
 dialog.onclose=()=>{
   const text=el('noteText').value.trim();
   if(dialog.returnValue!=='save'||!text)return;
   checkpoint();
   data.notes[index]={...p,text};
   render();
 };
 dialog.showModal();
}
function stroke(points){
 ctx.beginPath();
 for(const p of points)ctx.lineTo(p.x,p.y);
 ctx.lineJoin=ctx.lineCap='round';
 ctx.strokeStyle='#06283f';
 ctx.lineWidth=7;
 ctx.stroke();
 ctx.strokeStyle='#36e6fc';
 ctx.lineWidth=4;
 ctx.stroke();
}
function annotations(){
 data.strokes.forEach(stroke);
 if(data.pin){
   ctx.fillStyle='#e11d48';
   ctx.beginPath();
   ctx.arc(600,380,14,0,Math.PI*2);
   ctx.moveTo(588,386);ctx.lineTo(600,400);ctx.lineTo(612,386);
   ctx.fill();
   ctx.fillStyle='white';
   ctx.beginPath();ctx.arc(600,380,5,0,Math.PI*2);ctx.fill();
 }
 const list=el('noteList');
 list.replaceChildren();
 if(data.notes.length){
   const heading=document.createElement('h2');
   heading.textContent='Site notes';
   list.append(heading);
 }
 data.notes.forEach((note,i)=>{
   ctx.save();
   ctx.beginPath();
   ctx.arc(note.x,note.y,17,0,2*Math.PI);
   ctx.fillStyle='#ffdb55';ctx.fill();
   ctx.strokeStyle='#172e42';ctx.lineWidth=2;ctx.stroke();
   ctx.fillStyle='#172e42';ctx.font='bold 17px sans-serif';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(i+1,note.x,note.y);
   ctx.restore();
   const row=document.createElement('div');
   row.className='survey-actions card';
   const text=document.createElement('p');
   text.textContent=(i+1)+'. '+note.text;
   row.append(text);
   if(editable){
     const edit=document.createElement('button'),remove=document.createElement('button');
     edit.textContent='Edit';
     edit.onclick=()=>editNote(note,i);
     remove.textContent='Delete';
     remove.onclick=()=>{checkpoint();data.notes.splice(i,1);render();};
     row.append(edit,remove);
   }
   list.append(row);
 });
}
function position(e){
 const rect=canvas.getBoundingClientRect();
 return {x:Math.round(Math.min(1200,Math.max(0,(e.clientX-rect.left-canvas.clientLeft)*1200/canvas.clientWidth))),
   y:Math.round(Math.min(800,Math.max(0,(e.clientY-rect.top-canvas.clientTop)*800/canvas.clientHeight)))};
}
data={...empty(),...saved?.drawing};
let photo;
function background(){
 photo=null;
 el('background').value=data.pin?'map':data.background||'';
 el('metres').value=data.metres||'';
 el('toolbar').hidden=picking;
 el('locator').hidden=!picking;
 el('saveSurvey')?.toggleAttribute('hidden',picking);
 if(editable){
   el('recenter').hidden=picking||!data.pin;
   el('cancelMap').hidden=!picking;
   el('pickMap').hidden=picking;
   el('pinInfo').textContent=data.pin?data.pin.lat.toFixed(6)+', '+data.pin.lng.toFixed(6):'';
 }
 map.show(data.pin,picking);
 updateTool();
 if(data.background){
   const image=new Image();
   image.onload=()=>{if(image===photo)render();};
   image.onerror=()=>message('Background unavailable');
   photo=image;
   image.src='/uploads/'+data.background;
 }
}
function path(points,color,closed=false){
 ctx.beginPath();
 for(const p of points)ctx.lineTo(p.x,p.y);
 if(closed)ctx.closePath();
 ctx.strokeStyle=color;
 ctx.lineWidth=4;
 ctx.stroke();
 ctx.fillStyle=color;
 for(const p of points)ctx.fillRect(p.x-4,p.y-4,8,8);
}
function render(){
 const {calibration,fence,cable,cameras,metres}=data;
 ctx.clearRect(0,0,1200,800);
 if(photo?.naturalWidth){
   const ratio=Math.min(1200/photo.naturalWidth,800/photo.naturalHeight);
   ctx.drawImage(photo,0,0,photo.naturalWidth*ratio,photo.naturalHeight*ratio);
 }else if(!data.pin||el("map").hidden){
   ctx.fillStyle='#e3edf2';
   for(let x=0;x<1200;x+=40)ctx.fillRect(x,0,1,800);
   for(let y=0;y<800;y+=40)ctx.fillRect(0,y,1200,1);
 }
 path(calibration,'#475569');
 path(fence,'#0769b1',true);
 path(cable,'#da8500');
 el('metrics').textContent=tool.value==='calibration'?'Select two points and enter metres':'Sketch · measurements off until calibrated';
 el('schedule').replaceChildren();
 const scale=surveyScale(data);
 if(!scale){annotations();return;}
 for(const c of cameras){
   const start=radians(c.heading-c.angle/2),end=radians(c.heading+c.angle/2);
   ctx.beginPath();
   ctx.arc(c.x,c.y,c.range/scale,start,end);
   ctx.arc(c.x,c.y,c.near/scale,end,start,true);
   ctx.closePath();
   ctx.fillStyle=c.kind==='Thermal'?'#e0703544':'#06b7b744';
   ctx.fill();
   ctx.fillStyle='#10263d';
   ctx.font='bold 17px sans-serif';
   ctx.fillText(c.label,c.x,c.y);
   const row=document.createElement('p');
   row.textContent=[c.label,c.kind,c.basis,c.near+'–'+c.range+' m',c.heading+'° / '+c.angle+'°'].join(' · ');
   el('schedule').append(row);
 }
 const boundary=measure(fence,scale,true);
 const gap=gaps(fence,cameras,scale);
 ctx.fillStyle='#d92b45';
 for(const p of gap.missing)ctx.fillRect(p.x-2,p.y-2,4,4);
 annotations();
 el('metrics').textContent=(data.pin?'Map estimate · ':'Calibrated · ')+scale.toPrecision(4)+' m/px · Cable '+measure(cable,scale).length.toFixed(1)+' m'+
  (fence.length>=3?' · Perimeter '+boundary.length.toFixed(1)+' m · Area '+boundary.area.toFixed(1)+' m² · Possible gaps '+gap.metres.toFixed(1)+' m':' · Fence incomplete');
}
function checkpoint(){
 history.push(structuredClone(data));
 if(history.length>40)history.shift();
 future.length=0;
 message('Unsaved changes');
}
function restore(from,to){
 if(!from.length)return;
 to.push(data);
 data=from.pop();
 el('metres').value=data.metres;
 background();
 render();
 message('Unsaved changes');
}
background();
el('metres').value=data.metres||'';
render();
if(editable){
 el('undo').onclick=()=>restore(history,future);
 el('redo').onclick=()=>restore(future,history);
 tool.onchange=()=>{updateTool();render();};
 el('pickMap').onclick=()=>{picking=true;message('');background();};
 el('recenter').onclick=()=>{background();render();};
 el('cancelMap').onclick=()=>{picking=false;background();render();};
 el('metres').oninput=()=>{data.metres=number('metres');message('Unsaved changes');render();};
 el('background').onchange=()=>replaceSheet({background:number('background')||null});
 let line=null;
 canvas.onpointerdown=e=>{
   if(tool.value!=='strokes'||!e.isPrimary||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);
   line=[position(e)];
 };
 canvas.onpointermove=e=>{
   if(!line||!e.isPrimary)return;
   const p=position(e);
   if(distance(line.at(-1),p)<2)return;
   stroke([line.at(-1),p]);
   line.push(p);
 };
 canvas.onpointercancel=()=>{line=null;render();};
 canvas.onpointerup=e=>{
   if(!line||!e.isPrimary)return;
   if(line.length>2000||data.strokes.length>=200||data.strokes.reduce((n,s)=>n+s.length,line.length)>3500)
     message('Sketch limit reached. Undo a line or draw a shorter stroke.');
   else if(line.length>1){checkpoint();data.strokes.push(line);}
   line=null;
   render();
 };
 canvas.onclick=e=>{
   const tool=el('tool').value;
   if(tool==='strokes'||tool==='pan')return;
   const p=position(e);
   if(tool==='notes'){
     if(data.notes.length>=100)return message('Maximum 100 notes.');
     return editNote(p,data.notes.length);
   }
   if(tool==='cameras'){
     Object.assign(p,{label:el('label').value.trim(),kind:el('kind').value,basis:el('basis').value,
       heading:number('heading'),angle:number('angle'),near:number('near'),range:number('range')});
     if(!p.label||p.heading<0||p.heading>360||p.angle<=0||p.angle>360||p.near<0||p.near>=p.range||p.range>10000)
       return message('Check camera name, angles and range.');
   }
   checkpoint();
   if(tool==='calibration'&&data.calibration.length===2)data.calibration=[];
   data[tool].push(p);
   render();
 };
 el('saveSurvey').onclick=async()=>{
   if(data.calibration.length&&!surveyScale(data))return message('Finish the two-point calibration and enter metres, or undo the points.');
   if(data.fence.length&&data.fence.length<3)return message('Add at least three perimeter points.');
   if(!data.calibration.length)data.metres=0;
   const payload=JSON.stringify({drawing:data,revision});
   if(new Blob([payload]).size>250*1024)return message('Survey too large. Shorten the notes or sketch before saving.');
   el('saveSurvey').disabled=true;
   try{
     const response=await fetch(location.pathname,{method:'POST',headers:{'Content-Type':'application/json',
       'x-csrf-token':document.querySelector('meta[name=csrf-token]').content},body:payload});
     if(!response.ok||response.redirected)return message(response.status===409?'Conflict. Reload before editing.':'Save failed. Check calibration, fence and session.');
     const unchanged=payload===JSON.stringify({drawing:data,revision});
     revision=(await response.json()).revision;
     message(unchanged?'Saved revision '+revision:'Newer edits unsaved');
   }catch{message('Network error. Changes may be unsaved.');}
   finally{el('saveSurvey').disabled=false;}
 };
}
