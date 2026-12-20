import PDFDocument from 'pdfkit';
import {measure,surveyScale} from '../public/measure.js';

export const checks=['Mounting and labels','Power and connectivity','Configuration and function','Evidence reviewed'];
export async function handover(rows,p,res){
 const equipment=await rows(`SELECT e.id,e.name,e.ip,a.serial_number,a.location,a.warranty::text AS warranty,a.service_due::text AS due,
   t.state,t.checks FROM equipment e LEFT JOIN installed_assets a ON a.equipment_id=e.id
   LEFT JOIN tasks t ON t.project_id=$1 AND t.equipment_id=e.id AND t.phase='Commission'
   WHERE e.site_id=$2 AND e.id=ANY($3::int[]) ORDER BY e.id`,[p.id,p.site_id,p.details.equipment]);
 const [survey]=await rows('SELECT drawing,revision FROM surveys WHERE project_id=$1',[p.id]);
 const [pending]=await rows("SELECT count(*)::int AS count FROM tasks WHERE project_id=$1 AND state!='Done'",[p.id]);
 const incomplete=pending.count||!equipment.length||equipment.some(i=>!i.serial_number||i.state!=='Done');
 const doc=new PDFDocument({size:'A4',margin:48,bufferPages:true,info:{Title:p.reference+' handover'}});
 res.type('pdf').set('Content-Disposition','inline; filename="'+p.reference+'.pdf"');
 doc.pipe(res);
 const heading=text=>doc.moveDown().font('Helvetica-Bold').fontSize(16).fillColor('#075985').text(text).moveDown(0.4);
 const line=text=>doc.font('Helvetica').fontSize(11).fillColor('#10263d').text(text).moveDown(0.35);
 doc.fontSize(12).text('NORDX   /   HANDOVER REVIEW     •     '+p.reference+'     /     PROJECT REV '+p.revision);
 heading(p.name);
 line(p.client+'  /  '+p.site);
 line(incomplete?'DRAFT - open work, missing assets or incomplete commissioning':'Review copy - verify before signing');
 line('Outstanding tasks: '+pending.count);
 heading('Scope');
 line(p.details.scope||'No scope supplied');
 if(survey){
   const d=survey.drawing;
   const scale=surveyScale(d);

   heading('Survey estimates / revision '+survey.revision);
   if(!scale)line('Uncalibrated drawing. Measurements unavailable.');
   else {
     const boundary=measure(d.fence,scale,true);
     if(d.pin)line('Map estimate at '+d.pin.lat+', '+d.pin.lng);
     line('Route: '+measure(d.cable,scale).length.toFixed(1)+' m');
     if(d.fence.length)line('Boundary: '+boundary.length.toFixed(1)+' m    Area: '+boundary.area.toFixed(1)+' m²');
     for(const c of d.cameras)line(c.label+' / '+c.kind+' / '+c.basis+' range '+c.range+' m');
     line('Coverage is not certified. Verify field performance separately.');
   }
 }
 heading('Equipment and commissioning');
 for(const i of equipment){
   if(doc.y>690)doc.addPage();
   line('#'+i.id+'   '+i.name+'   '+i.ip+'   '+(i.serial_number||'Unregistered'));
   line((i.location||'Location pending')+'   /   Warranty: '+(i.warranty||'unknown')+'   /   Service: '+(i.due||'pending'));
   line('Commissioning: '+(i.state||'Not started')+'   '+(i.checks||[]).join(', '));
 }
 if(doc.y>665)doc.addPage();
 heading('Review acknowledgement');
 line('Name ______________________   Signature ______________________   Date ___________');
 const {count}=doc.bufferedPageRange();
 for(let i=0;i<count;i++){
   doc.switchToPage(i);
   doc.fontSize(9).text('NORDX   /   '+p.reference+'     •     '+(i+1)+' / '+count,48,770,{lineBreak:false});
 }
 doc.end();
}
