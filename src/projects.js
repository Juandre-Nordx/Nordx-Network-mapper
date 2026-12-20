import {checks,handover} from './handover.js';
import {registerDelivery} from './delivery.js';
import {registerSurvey} from './survey.js';
import {estimate,example,groups} from './engineering.js';
import {z} from 'zod';
import {totals} from './costing.js';

const id=z.coerce.number().int().positive().max(2147483647);
const name=z.string().trim().min(1).max(160);
const note=z.string().trim().max(3000).default('');
const date=z.union([z.iso.date(),z.literal('')]).default('');
const money=z.string().regex(/^\d{1,11}(\.\d{1,2})?$/);
const priority=z.enum(['Low','Normal','High','Urgent']).default('Normal');
const list=z.preprocess(v=>v===undefined?[]:Array.isArray(v)?v:[v],z.array(id).max(500));
const fields={
 clients:['Trading name','Reference','Registration','VAT number','Billing address','Physical address','Contacts','Telephone','Email','Notes'],
 sites:['Reference','Contacts','Access instructions','Working hours','Infrastructure','Buildings and floors','Notes']
};
const budgets=['Estimated budget','Approved budget','Actual expenditure','Selling price ex VAT'];
const projectSchema=z.object({
 name,status:name.default('Enquiry'),type:note,description:note,scope:note,notes:note,
 start:date,deadline:date,priority,progress:z.coerce.number().int().min(0).max(100).default(0),
 manager:z.union([z.literal(''),id]).default(''),technicians:list,plans:list,uploads:list,equipment:list,
 vat:z.string().regex(/^(100|\d{1,2}(\.\d{1,2})?)$/).default('15'),
 ...Object.fromEntries(budgets.map(k=>[k,z.union([money,z.literal('')]).default('')]))
}).refine(v=>!v.start||!v.deadline||v.start<=v.deadline);

export function registerProjects(app,{db,admin,site,canClient}){
 app.get("/engineering",(req,res)=>{
   const values={...example};
   for(const [key,value] of Object.entries(example)){
     if(req.query[key]===undefined)continue;
     const raw=z.string().trim().min(1).parse(req.query[key]);
     values[key]=typeof value==="number"?Number(raw):raw;
   }
   res.render("engineering",{groups,values,results:estimate(values)});
 });
 const rows=async(sql,args=[])=>(await db.query(sql,args)).rows;
 const stages=async()=> (await rows('SELECT name FROM project_stages ORDER BY position,name')).map(s=>s.name);
 const base='SELECT p.*,s.name AS site,c.name AS client,c.id AS client_id FROM projects p JOIN sites s ON s.id=p.site_id JOIN clients c ON c.id=s.client_id';
 app.use((req,res,next)=>{
   res.locals.fields=fields;
   res.locals.budgets=budgets;
   res.locals.manage=req.user.role!=='technician';
   next();
 });
 for(const [table,keys] of Object.entries(fields)){
   app.post('/'+table+'/:id/profile',admin,async(req,res)=>{
     const key=id.parse(req.params.id);
     const coordinate=max=>z.union([z.literal(''),z.coerce.number().min(-max).max(max)]).default('');
     const profile=z.object({...Object.fromEntries(keys.map(k=>[k,note])),
       latitude:coordinate(90),longitude:coordinate(180),archived:z.literal('yes').optional()
     }).parse(req.body);
     const column=table==='clients'?'contact':'address';
     const result=await rows('UPDATE '+table+' SET name=$1, '+column+'=$2, profile=$3 WHERE id=$4 RETURNING id',
       [name.parse(req.body.name),note.parse(req.body[column]),JSON.stringify(profile),key]);
     if(!result.length)return res.status(409).send('Check task assignment and complete all commissioning checks for review.');
     res.redirect('/'+table+'/'+key);
   });
 }
 async function resources(siteId,clientId){
   return {
     plans:await rows('SELECT id,name FROM plans WHERE site_id=$1',[siteId]),
     equipment:await rows('SELECT id,name FROM equipment WHERE site_id=$1',[siteId]),
     uploads:await rows('SELECT id,original_name AS name FROM uploads WHERE site_id=$1',[siteId]),
     team:await rows("SELECT id,name FROM users WHERE is_active AND (role!='technician' OR id IN (SELECT user_id FROM client_access WHERE client_id=$1)) ORDER BY name",[clientId])
   };
 }
 async function project(req,res,next){
   const [p]=await rows(base+' WHERE p.id=$1',[id.parse(req.params.id)]);
   if(!p||!await canClient(req,p.client_id))return res.sendStatus(404);
   req.project=p;
   next();
 }
 // The change and all of its audit records commit in one statement.
 async function change(req,sql,args,action,key='project_id'){
   return rows('WITH changed AS ('+sql+' RETURNING *) INSERT INTO project_events(project_id,actor,action,snapshot) SELECT '+
     key+',$'+(args.length+1)+',$'+(args.length+2)+',to_jsonb(changed) FROM changed RETURNING project_id',
     [...args,req.user.id,action]);
 }
 registerDelivery(app,{project,admin,rows,change});
 registerSurvey(app,{project,admin,rows,change});
 app.get('/projects',async(req,res)=>{
   const filter=z.object({site:id.optional(),status:note,q:note}).parse(req.query);
   const projects=await rows(base.replace('p.*,',`p.*,
    (SELECT count(*)::int FROM tasks WHERE project_id=p.id AND state!='Done') AS outstanding,`)+`
    WHERE ($1 OR EXISTS(SELECT FROM client_access WHERE client_id=c.id AND user_id=$2))
    AND ($3::int IS NULL OR s.id=$3) AND ($4='' OR p.status=$4)
    AND strpos(lower(concat_ws(' ',p.reference,p.name,c.name,s.name,p.details->>'type')),lower($5))>0
    ORDER BY p.updated_at DESC`,[res.locals.manage,req.user.id,filter.site||null,filter.status,filter.q]);
   res.render('projects',{projects,filter,stages:await stages(),today:new Date().toLocaleDateString('sv-SE',{timeZone:'Africa/Johannesburg'})});
 });
 app.get('/sites/:id/projects/new',admin,site,async(req,res)=>{
   res.render('project-form',{p:{site_id:req.site.id,site:req.site.name,details:{}},stages:await stages(),
     assets:await resources(req.site.id,req.site.client_id)});
 });
 app.get('/projects/:id/edit',admin,project,async(req,res)=>{
   const p=req.project;
   res.render('project-form',{p,stages:await stages(),assets:await resources(p.site_id,p.client_id)});
 });
 async function save(req,res){
   const {name,status,...details}=projectSchema.parse(req.body);
   const siteId=req.site?.id??req.project.site_id;
   const assets=await resources(siteId,req.site?.client_id??req.project.client_id);
   if(!(await stages()).includes(status))return res.sendStatus(400);
   for(const [key,items] of Object.entries(assets)){
     const selected=key==='team'?[...details.technicians,details.manager].filter(Boolean):details[key];
     if(selected.some(value=>!items.some(i=>i.id===value)))return res.sendStatus(400);
   }
   if(status==='Completed'){
     if(!req.project)return res.status(409).send('Create the project before completing it.');
     const [open]=await rows(`SELECT 1 WHERE EXISTS(
       SELECT FROM tasks WHERE project_id=$1 AND state!='Done'
     ) OR EXISTS(
       SELECT FROM unnest($2::int[]) AS device(id)
       WHERE NOT EXISTS(SELECT FROM tasks WHERE project_id=$1 AND equipment_id=device.id
         AND phase='Commission' AND state='Done')
     )`,[req.project.id,details.equipment]);
     if(open)return res.status(409).send('Resolve open tasks and commission each linked device before completion.');
   }
   const args=[name,status,JSON.stringify(details)];
   const [record]=req.project?
     await change(req,'UPDATE projects SET name=$1,status=$2,details=$3,revision=revision+1,updated_at=now() WHERE id=$4 AND revision=$5',
       [...args,req.project.id,id.parse(req.body.revision)],'Project updated','id'):
     await change(req,'INSERT INTO projects(name,status,details,site_id) VALUES($1,$2,$3,$4)',[...args,siteId],'Project created','id');
   if(!record)return res.status(409).send('Another editor saved changes. Reload before editing.');
   res.redirect('/projects/'+record.project_id);
 }
 app.post('/sites/:id/projects',admin,site,save);
 app.post('/projects/:id',admin,project,save);
 app.get('/projects/:id/handover',admin,project,async(req,res)=>handover(rows,req.project,res));
 app.get('/projects/:id',project,async(req,res)=>{
   const p=req.project, assets=await resources(p.site_id,p.client_id);
   const tasks=await rows('SELECT t.*,u.name AS owner FROM tasks t LEFT JOIN users u ON u.id=t.owner_id WHERE project_id=$1 ORDER BY due,t.id',[p.id]);
   const history=await rows('SELECT e.action,e.occurred,u.name FROM project_events e JOIN users u ON e.actor=u.id WHERE project_id=$1 ORDER BY e.id DESC',[p.id]);
   const items=res.locals.manage?await rows('SELECT * FROM project_items WHERE project_id=$1 ORDER BY id',[p.id]):[];
   res.render('project',{p,assets,tasks,checks,history,items,summary:totals(items,p.details)});
 });
 app.post('/projects/:id/tasks',admin,project,async(req,res)=>{
   const p=req.project;
   const v=z.object({title:name,due:date,priority,owner:z.union([z.literal(''),id]).default('')}).parse(req.body);
   if(v.owner&&!(await resources(p.site_id,p.client_id)).team.some(u=>u.id===v.owner))return res.sendStatus(400);
   await change(req,'INSERT INTO tasks(project_id,title,due,priority,owner_id) VALUES($1,$2,$3,$4,$5)',[p.id,v.title,v.due||null,v.priority,v.owner||null],'Task added');
   res.redirect('/projects/'+p.id+'#tasks');
 });
 app.post('/projects/:id/generate',admin,project,async(req,res)=>{
   const p=req.project;
   const phase=z.enum(['Install','Commission']).parse(req.body.phase);
   await change(req,`INSERT INTO tasks(project_id,title,equipment_id,phase)
    SELECT $1,$2::text||' · '||name,id,$2 FROM equipment WHERE site_id=$3 AND id=ANY($4::int[])
    ON CONFLICT DO NOTHING`,[p.id,phase,p.site_id,p.details.equipment],phase+' task generated');
   res.redirect('/projects/'+p.id+'#tasks');
 });
 app.post('/projects/:id/tasks/:task/assign',admin,project,async(req,res)=>{
   const p=req.project;
   const owner=id.parse(req.body.owner);
   if(!(await resources(p.site_id,p.client_id)).team.some(u=>u.id===owner))return res.sendStatus(400);
   const result=await change(req,'UPDATE tasks SET owner_id=$1,due=$2 WHERE id=$3 AND project_id=$4',
     [owner,date.parse(req.body.due)||null,id.parse(req.params.task),p.id],'Task scheduled');
   if(!result.length)return res.sendStatus(404);
   res.redirect('/projects/'+p.id+'#tasks');
 });
 app.post('/projects/:id/tasks/:task',project,async(req,res)=>{
   const v=z.object({state:z.enum(['Open','In progress','Blocked','Review','Done']),reason:note,
     minutes:z.coerce.number().int().min(0).max(1000000)}).refine(t=>t.state!=='Blocked'||t.reason).parse(req.body);
   if(!res.locals.manage&&v.state==='Done')return res.sendStatus(403);
   const selected=z.preprocess(v=>v===undefined?[]:Array.isArray(v)?v:[v],z.array(z.enum(checks))).parse(req.body.checks);
   const complete=checks.every(key=>selected.includes(key));
   const result=await change(req,`UPDATE tasks SET state=$1,reason=$2,minutes=$3,checks=$8 WHERE project_id=$4 AND id=$5
     AND (phase IS DISTINCT FROM 'Commission' OR $1 NOT IN ('Done','Review') OR $9)
     AND ($6 OR (owner_id=$7 AND state!='Done'))`,[v.state,v.reason,v.minutes,req.project.id,id.parse(req.params.task),res.locals.manage,req.user.id,JSON.stringify(selected),complete],'Task '+v.state);
   if(!result.length)return res.status(409).send('Check task assignment and complete all commissioning checks for review.');
   res.redirect('/projects/'+req.project.id+'#tasks');
 });
 app.post('/projects/:id/items',admin,project,async(req,res)=>{
   const p=req.project;
   const v=z.object({label:name,quantity:id,cost:z.union([money,z.literal('')]),supplied:z.literal('yes').optional(),
    equipment:z.union([id,z.literal('')]).default('')}).parse(req.body);
   if(v.equipment&&!p.details.equipment.includes(v.equipment))return res.sendStatus(400);
   await change(req,'INSERT INTO project_items(project_id,label,quantity,unit_cost,supplied,equipment_id) VALUES($1,$2,$3,$4,$5,$6)',
    [p.id,v.label,v.quantity,v.supplied?null:v.cost||null,!!v.supplied,v.equipment||null],'Cost item added');
   res.redirect('/projects/'+p.id+'#cost');
 });
}
