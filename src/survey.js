import {z} from 'zod';
import {distance} from '../public/measure.js';

const point=z.object({x:z.number().min(0).max(1200),y:z.number().min(0).max(800)});
const camera=point.extend({
 label:z.string().trim().min(1).max(80),kind:z.enum(['Visible','Thermal','PTZ','Panoramic']),
 heading:z.number().min(0).max(360),angle:z.number().positive().max(360),
 near:z.number().nonnegative(),range:z.number().positive().max(10000),
 basis:z.enum(['Estimated','Manufacturer','Field tested'])
}).refine(c=>c.near<c.range);
export const drawing=z.object({
 background:z.number().int().positive().nullable(),
 calibration:z.array(point).length(2).refine(([a,b])=>distance(a,b)>=1),
 metres:z.number().min(0.01).max(100000),
 fence:z.array(point).max(150).refine(a=>!a.length||a.length>=3),
 cable:z.array(point).max(300),
 cameras:z.array(camera).max(80)
});

export function registerSurvey(app,{project,admin,rows,change}){
 app.get('/projects/:id/survey',project,async(req,res)=>{
   const p=req.project;
   const [survey]=await rows('SELECT * FROM surveys WHERE project_id=$1',[p.id]);
   const photos=await rows("SELECT id,original_name FROM uploads WHERE site_id=$1 AND mime IN ('image/png','image/jpeg')",[p.site_id]);
   res.render('survey',{p,survey,photos});
 });
 app.post('/projects/:id/survey',admin,project,async(req,res)=>{
   const data=drawing.parse(req.body.drawing);
   const revision=z.number().int().nonnegative().parse(req.body.revision);
   if(data.background&&!(await rows("SELECT id FROM uploads WHERE id=$1 AND site_id=$2 AND mime IN ('image/png','image/jpeg')",
     [data.background,req.project.site_id])).length)return res.sendStatus(400);
   const args=[req.project.id,JSON.stringify(data)];
   const result=await change(req,revision?
     'UPDATE surveys SET drawing=$2,revision=revision+1 WHERE project_id=$1 AND revision=$3':
     'INSERT INTO surveys(project_id,drawing) VALUES($1,$2) ON CONFLICT DO NOTHING',
     revision?[...args,revision]:args,'Survey saved');
   if(!result.length)return res.status(409).send('Drawing changed elsewhere. Reload before editing.');
   res.json({revision:revision+1});
 });
}
