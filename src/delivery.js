import {z} from 'zod';
import {totals} from './costing.js';

const id=z.coerce.number().int().positive().max(2147483647);
const text=z.string().trim().min(1).max(500);
const day=z.iso.date();
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Johannesburg'});
const optionalDate=z.union([day,z.literal('')]).transform(s=>s||null);

export function registerDelivery(app,{project,admin,rows,change}){
 const route='/projects/:id/delivery';
 const accepted=async p=>(await rows("SELECT * FROM quotations WHERE project_id=$1 AND decision='Accepted'",[p.id]))[0];
 const back=(res,p)=>res.redirect('/projects/'+p.id+'/delivery');
 app.get(route,admin,project,async(req,res)=>{
   const p=req.project;
   const quotes=await rows('SELECT * FROM quotations WHERE project_id=$1 ORDER BY id DESC',[p.id]);
   const deliveries=await rows('SELECT * FROM deliveries WHERE project_id=$1',[p.id]);
   const devices=await rows(`SELECT e.id,e.name,a.serial_number,a.service_due::text AS due,a.location
     FROM equipment e LEFT JOIN installed_assets a ON e.id=a.equipment_id
     WHERE e.site_id=$1 AND e.id=ANY($2::int[]) ORDER BY e.id`,[p.site_id,p.details.equipment]);
   res.render('delivery',{p,quotes,approved:quotes.find(q=>q.decision==='Accepted'),deliveries,devices,today:today()});
 });
 app.post(route+'/quotes',admin,project,async(req,res)=>{
   const p=req.project;
   const terms=text.parse(req.body.terms);
   const expires=day.parse(req.body.expires);
   if(!p.details['Selling price ex VAT']||expires<today()||await accepted(p))return res.status(400).send('Check contract amount, expiry and previous acceptance.');
   // Only client-facing fields belong in the printable snapshot.
   const summary=totals([],p.details);
   const snapshot={name:p.name,client:p.client,site:p.site,reference:p.reference,scope:p.details.scope,terms,
     sale:p.details['Selling price ex VAT'],rate:p.details.vat,tax:summary.VAT,total:summary['Contract incl VAT'],expiry:expires};
   const result=await change(req,`INSERT INTO quotations(project_id,expires,snapshot)
     SELECT p.id,$2,$3::jsonb || jsonb_build_object('items',
       (SELECT jsonb_agg(jsonb_build_object('id',i.id,'label',i.label,'quantity',i.quantity,'supplied',i.supplied) ORDER BY i.id)
        FROM project_items i WHERE i.project_id=p.id))
     FROM projects p WHERE p.id=$1 AND revision=$4 AND EXISTS(SELECT FROM project_items WHERE project_id=p.id)`,
     [p.id,expires,JSON.stringify(snapshot),p.revision],'Quotation issued');
   if(!result.length)return res.status(409).send('Add cost lines or reload the project.');
   back(res,p);
 });
 app.get(route+'/quotes/:quote',admin,project,async(req,res)=>{
   const [q]=await rows('SELECT * FROM quotations WHERE project_id=$1 AND id=$2',[req.project.id,id.parse(req.params.quote)]);
   if(!q)return res.sendStatus(404);
   res.render('quote',{q,s:q.snapshot});
 });
 app.post(route+'/quotes/:quote',admin,project,async(req,res)=>{
   const p=req.project;
   const decision=z.enum(['Accepted','Rejected']).parse(req.body.decision);
   const result=await change(req,`UPDATE quotations SET decision=$3,decided=now(),evidence=$4
     WHERE project_id=$1 AND id=$2 AND decision IS NULL AND expires>=$5
     AND id=(SELECT max(id) FROM quotations WHERE project_id=$1)`,
     [p.id,id.parse(req.params.quote),decision,text.parse(req.body.evidence),today()],'Quotation '+decision);
   if(!result.length)return res.sendStatus(409);
   back(res,p);
 });
 app.post(route+'/orders',admin,project,async(req,res)=>{
   const p=req.project;
   const v=z.object({item:id,supplier:text,po:text,ordered:id,received:z.coerce.number().int().nonnegative(),expected:optionalDate}).parse(req.body);
   const item=(await accepted(p))?.snapshot.items.find(i=>i.id===v.item&&!i.supplied);
   if(!item||v.ordered>item.quantity||v.received>v.ordered)return res.sendStatus(400);
   await change(req,`INSERT INTO deliveries(project_id,item_id,supplier,purchase_order,ordered,received,expected)
     VALUES($1,$2,$3,$4,$5,$6,$7) ON CONFLICT(item_id) DO UPDATE SET supplier=$3,purchase_order=$4,ordered=$5,received=$6,expected=$7`,
     [p.id,v.item,v.supplier,v.po,v.ordered,v.received,v.expected],'Delivery updated');
   back(res,p);
 });
 app.post(route+'/assets',admin,project,async(req,res)=>{
   const p=req.project;
   const v=z.object({device:id,serial:text,installed:day,warranty:optionalDate,due:day,location:text})
     .refine(a=>a.due>=a.installed&&(!a.warranty||a.warranty>=a.installed)&&a.installed<=today()).parse(req.body);
   if(!p.details.equipment.includes(v.device))return res.sendStatus(400);
   const result=await change(req,`INSERT INTO installed_assets(project_id,equipment_id,serial_number,installed,warranty,service_due,location)
     SELECT $1,$2,$3,$4,$5,$6,$7 WHERE EXISTS(SELECT FROM tasks WHERE project_id=$1 AND equipment_id=$2 AND phase='Commission' AND state='Done')`,
     [p.id,v.device,v.serial.toUpperCase(),v.installed,v.warranty,v.due,v.location],'Asset registered');
   if(!result.length)return res.status(409).send('Complete and review the commissioning task first.');
   back(res,p);
 });
}
