import {test} from 'node:test';
import assert from 'node:assert/strict';
import {example,estimate} from '../src/engineering.js';
import {totals} from '../src/costing.js';

test('storage, network headroom, port overload and optical density',()=>{
 const r=estimate({...example,overhead:0,watts:'31,50',uplink:18,parity:1});
 assert.equal(r.Recording['Daily TB'],0.1728);
 assert.equal(r.Recording.Drives,3);
 assert.equal(r['Power and traffic']['Spare after reserve W'],-1);
 assert.equal(r['Power and traffic']['Overloaded ports'],'1, 2');
 assert.equal(r['Power and traffic']['Link reserve'],'Insufficient');
 assert.ok(Math.abs(r['Visible camera · rectilinear']['Pixels/m']-48)<1e-6);
});
test('energy, reels and free space estimates reject impossible inputs',()=>{
 const r=estimate(example);
 assert.equal(r.Cable.Reels,1);
 assert.equal(r['Backup and solar']['Runtime h'],17.28);
 assert.ok(Math.abs(r.Wireless['Received dBm']+58.43)<0.01);
 for(const bad of [{angle:180},{rates:'4,'},{sun:0},{depth:0},{loss:100},{parity:-1}])assert.throws(()=>estimate({...example,...bad}));
});
test('solar farm subtotal excludes client equipment and keeps unknown costs visible',()=>{
 const items=['7500','7500','3800','850','3500','1200'].map(unit_cost=>({unit_cost,quantity:1}));
 items.push({supplied:true,quantity:1});
 const d={'Selling price ex VAT':'45000',vat:'15'};
 assert.equal(totals(items,d)['Priced subtotal ex VAT'],'R24350.00');
 assert.equal(totals(items,d)['Contract incl VAT'],'R51750.00');
 assert.equal(totals([...items,{quantity:1}],d)['Gross profit on entered lines'],undefined);
 assert.equal(totals([],{'Selling price ex VAT':'0.10',vat:'15'}).VAT,'R0.02');
});
