import {z} from 'zod';

const positive=z.number().positive().max(1e7);
const percent=z.number().min(0).max(100);
const series=z.string().max(3000).transform(s=>s.split(',').map(Number)).pipe(z.array(positive).min(1).max(500));
const schema=z.object({
 rates:series,watts:series,days:positive,hours:positive.max(24),activity:percent,overhead:percent,
 drive:positive,parity:z.number().int().min(0).max(2),budget:positive,port:positive,reserve:percent,
 live:z.number().min(0).max(1e7),remote:z.number().min(0).max(1e7),uplink:positive,
 length:positive,extra:z.number().min(0).max(1e7),waste:percent,reel:positive,
 load:positive,volts:positive,ampHours:positive,efficiency:percent.positive(),depth:percent.positive(),
 runtime:positive,sun:positive.max(24),loss:percent.max(99),autonomy:positive,
 distance:positive,frequency:positive,transmit:z.number().min(-100).max(100),
 gain:z.number().min(-100).max(200),attenuation:z.number().min(0).max(200),
 sensitivity:z.number().min(-200).max(0),fade:percent,
 pixels:positive.int(),angle:positive.lt(180),range:positive
});
export const groups={
 'Recording':{rates:['Camera Mb/s, comma-separated','4,4,4,4'],days:['Retention days',30],hours:['Hours/day',24],
 activity:['Recording activity %',100],overhead:['Storage overhead %',10],drive:['Drive TB',8],parity:['Parity disks (0–2)',0]},
 'Power and traffic':{watts:['Device peak W, comma-separated','12,12,12,12'],budget:['PoE budget W',100],port:['Per port W',30],
 reserve:['Power and link reserve %',20],live:['Live Mb/s',0],remote:['Remote Mb/s',0],uplink:['Uplink Mb/s',100]},
 'Cable':{length:['Measured m',100],extra:['Risers and loops m',10],waste:['Waste %',10],reel:['Reel m',305]},
 'Backup and solar':{load:['Continuous W',100],volts:['Battery V',24],ampHours:['Installed Ah',100],efficiency:['Inverter efficiency %',90],
 depth:['Usable depth %',80],runtime:['Target hours',8],sun:['Peak sun hours',5],loss:['Solar loss %',20],autonomy:['Autonomy days',1]},
 'Wireless':{distance:['Distance km',1],frequency:['Frequency GHz',5],transmit:['Transmit dBm',20],
 gain:['Combined antenna gain dBi',30],attenuation:['Cable losses dB',2],sensitivity:['Sensitivity dBm',-75],fade:['Required fade margin dB',15]},
 'Visible camera · rectilinear':{pixels:['Horizontal pixels',1920],angle:['Horizontal field ° (<180)',90],range:['Target distance m',20]}
};
export const inputs=Object.assign({},...Object.values(groups));
export const example=Object.fromEntries(Object.entries(inputs).map(([k,v])=>[k,v[1]]));
const sum=values=>values.reduce((a,b)=>a+b,0);
export function estimate(values){
 const v=schema.parse(values);
 const recording=sum(v.rates);
 const daily=recording*3600*v.hours/8/1e6*v.activity/100*(1+v.overhead/100);
 const usable=daily*v.days;
 const drives=Math.max(v.parity?v.parity+2:0,Math.ceil(usable/v.drive)+v.parity);
 const demand=sum(v.watts), spare=v.budget*(1-v.reserve/100)-demand;
 const traffic=recording+v.live+v.remote;
 const metres=(v.length+v.extra)*(1+v.waste/100);
 const fraction=v.depth*v.efficiency/10000;
 const energy=v.volts*v.ampHours;
 const loss=92.45+20*Math.log10(v.distance*v.frequency);
 const received=v.transmit+v.gain-v.attenuation-loss;
 const density=v.pixels/(2*Math.tan(v.angle*Math.PI/360));
 return {
  Recording:{'Peak Mb/s':recording,'Daily TB':daily,'Usable TB':usable,'Usable TiB':usable*1e12/2**40,
   'Drives':drives,'Raw TB':drives*v.drive,'Estimated days':daily?(drives-v.parity)*v.drive/daily:'No recording'},
  'Power and traffic':{'PoE W':demand,'Spare after reserve W':spare,'Overloaded ports':v.watts.flatMap((w,i)=>w>v.port?[i+1]:[]).join(', ')||'None',
   'Combined Mb/s':traffic,'Uplink %':traffic/v.uplink*100,'Link reserve':traffic>v.uplink*(1-v.reserve/100)?'Insufficient':'Within budget'},
  Cable:{'Required m':metres,'Reels':Math.ceil(metres/v.reel-1e-10)},
  'Backup and solar':{'Nominal Wh':energy,'Usable AC Wh':energy*fraction,'Runtime h':energy*fraction/v.load,
   'Target Ah':v.load*v.runtime/v.volts/fraction,'Daily Wh':24*v.load,'Array W':24*v.load/v.sun/(1-v.loss/100)/(v.efficiency/100),
   'Autonomy Ah':24*v.load*v.autonomy/v.volts/fraction},
  Wireless:{'Free-space loss dB':loss,'Received dBm':received,'Midpoint Fresnel radius m':Math.sqrt(0.299792458/v.frequency*v.distance*1000/4),
   'Excess margin dB':received-v.sensitivity-v.fade},
  'Visible camera · rectilinear':{'Pixels/m':density/v.range,'Detect m':density/25,'Observe m':density/62.5,'Recognise m':density/125,'Identify m':density/250}
 };
}
