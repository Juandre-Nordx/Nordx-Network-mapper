import test from 'node:test';
import assert from 'node:assert/strict';
import {drawing} from '../src/survey.js';
import {surveyScale} from '../public/measure.js';

const a={x:0,y:0},b={x:100,y:0};
const sketch={background:null,metres:0,calibration:[],fence:[],cable:[],cameras:[],
 notes:[{...a,text:'  Gate  '}],strokes:[[a,b]]};
const pin={lat:-26.2041,lng:28.0473,zoom:18};
test('sketch and legacy drawings preserve calibration semantics',()=>{
 const blank=drawing.parse(sketch);
 assert.equal(blank.notes[0].text,'Gate');
 assert.equal(surveyScale(blank),null);
 const legacy=drawing.parse({...sketch,notes:undefined,strokes:undefined,calibration:[a,b],metres:20});
 assert.deepEqual(legacy.strokes,[]);
 assert.equal(surveyScale(legacy),0.2);
});
test('map ground resolution depends on pin latitude and drawing zoom',()=>{
 const d=drawing.parse({...sketch,pin});
 assert.ok(Math.abs(surveyScale(d)-0.535)<0.002);
 assert.equal(surveyScale({...d,pin:{...pin,zoom:19}}),surveyScale(d)/2);
 for(const invalid of [{background:1},{metres:5},{calibration:[a,b]},{pin:{...pin,zoom:8}},
   {pin:{...pin,lat:90}},{notes:[{...a,text:'  '}]},{strokes:[[a,{x:1300,y:0}]]}]){
   assert.throws(()=>drawing.parse({...d,...invalid}));
 }
});
