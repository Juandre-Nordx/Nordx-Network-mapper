export const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function measure(points,scale,closed=false){
 let length=0,twiceArea=0;
 for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   if(closed||i+1<points.length)length+=distance(a,b);
   twiceArea+=a.x*b.y-b.x*a.y;
 }
 return {length:length*scale,area:closed?Math.abs(twiceArea)*scale**2/2:0};
}
export function visible(point,camera,scale){
 const d=distance(point,camera)*scale;
 if(d>camera.range||d<camera.near)return false;
 const bearing=Math.atan2(point.y-camera.y,point.x-camera.x)*180/Math.PI;
 return Math.abs((bearing-camera.heading+540)%360-180)<=camera.angle/2;
}
// Sample at segment midpoints and count the union, even with overlapping cameras.
export function gaps(points,cameras,scale){
 const missing=[];
 let metres=0;
 for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   const len=distance(a,b)*scale;
   const count=Math.min(200,Math.ceil(len));
   for(let j=0;j<count;j++){
     const f=(j+0.5)/count;
     const point={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f};
     if(!cameras.some(c=>visible(point,c,scale))){
       metres+=len/count;
       missing.push(point);
     }
   }
 }
 return {missing,metres};
}

// Local Web Mercator ground resolution at the site pin, for site-scale estimates only.
export function surveyScale(drawing){
 if(drawing.pin){
   const {lat,zoom}=drawing.pin;
   return 2*Math.PI*6378137*Math.cos(lat*Math.PI/180)/(256*2**zoom);
 }
 const {calibration,metres}=drawing;
 if(calibration.length!==2||!(metres>=0.01&&metres<=100000))return null;
 const span=distance(...calibration);
 return span>=1?metres/span:null;
}
