import {distance,measure,gaps} from './measure.js';
const el=id=>document.getElementById(id);
const saved=JSON.parse(el('survey').dataset.state);
let revision=saved?.revision||0;
let data=saved?.drawing||{background:null,metres:0,calibration:[],fence:[],cable:[],cameras:[]};
const canvas=el('drawing'),ctx=canvas.getContext('2d');
const history=[],future=[];
const message=text=>el('message').textContent=text;
const number=id=>Number(el(id).value);
const radians=angle=>angle*Math.PI/180;
let photo;
function background(){
 photo=null;
 el('background').value=data.background||'';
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
 }else{
   ctx.fillStyle='#e3edf2';
   for(let x=0;x<1200;x+=40)ctx.fillRect(x,0,1,800);
   for(let y=0;y<800;y+=40)ctx.fillRect(0,y,1200,1);
 }
 path(calibration,'#475569');
 path(fence,'#0769b1',true);
 path(cable,'#da8500');
 el('metrics').textContent='Uncalibrated · choose two distinct points and a known length';
 el('schedule').replaceChildren();
 if(calibration.length!==2||distance(...calibration)<1||!(metres>=0.01&&metres<=100000))return;
 const scale=metres/distance(...calibration);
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
 el('metrics').textContent='Calibrated · '+scale.toPrecision(4)+' m/px · Cable '+measure(cable,scale).length.toFixed(1)+' m'+
  (fence.length>=3?' · Perimeter '+boundary.length.toFixed(1)+' m · Area '+boundary.area.toFixed(1)+' m² · Possible gaps '+gap.metres.toFixed(1)+' m':' · Fence incomplete');
}
function checkpoint(){
 history.push(structuredClone(data));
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
if(el('survey').dataset.edit==='true'){
 el('undo').onclick=()=>restore(history,future);
 el('redo').onclick=()=>restore(future,history);
 el('tool').onchange=()=>el('camera').open=el('tool').value==='cameras';
 el('metres').oninput=()=>{data.metres=number('metres');message('Unsaved changes');render();};
 el('background').onchange=()=>{
   checkpoint();
   data.background=number('background')||null;
   data.calibration=[];
   background();
   render();
 };
 canvas.onclick=e=>{
   const tool=el('tool').value;
   const p={x:e.offsetX*1200/canvas.clientWidth,y:e.offsetY*800/canvas.clientHeight};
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
   const payload=JSON.stringify({drawing:data,revision});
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
